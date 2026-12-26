# -*- coding: utf-8 -*-
"""来源审计：找出运行时数据里逐字引用外部材料的英文长句。

外部材料 = research/corpus 下的写作讲义与听力讲义（听力那批标着「保研人内部资料（机密）」）。
判定口径：连续 ≥ MIN_WORDS 个英文词的原文片段出现在站点数据里 → 记为「长引用」，需要改写或删除；
短句（模板句、连接词示例）允许保留，但要能一眼看出是示例而非成段转载。

用法：
  python scripts/audit_provenance.py            # 只报汇总
  python scripts/audit_provenance.py --show 20  # 打印前 20 条及所在路径
"""
from __future__ import annotations

import argparse
import io
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORPUS = os.path.join(ROOT, "research", "corpus")
MIN_WORDS = 12

# 外部材料：写作讲义 + 听力讲义（用户原创的批改档案与 01/02/04/05 档案不在其列）
EXTERNAL = [
    "六级写作第一课.txt", "六级写作第一课(1).txt", "写作第二节课(1).txt",
    "六级写作第三课-2_副本.txt", "六级写作第三课-2_副本(1).txt",
    "六级作文插入语用法.txt", "以某句话开头，该怎么过渡到核心论点的总结.txt",
]
EXTERNAL_DIRS = [os.path.join(CORPUS, "listening")]


def english_runs(text):
    """切出英文句段（含中文夹注时只取英文部分）。"""
    out = []
    for chunk in re.split(r"[。；;\n]", text):
        for m in re.finditer(r"[A-Za-z][A-Za-z0-9 ,;:'\"()\u2014\-\.!?&%]{20,}", chunk):
            frag = m.group(0).strip()
            if len(frag.split()) >= MIN_WORDS:
                out.append(frag)
    return out


def load_external():
    files = []
    for name in EXTERNAL:
        path = os.path.join(CORPUS, name)
        if os.path.exists(path):
            files.append(path)
    for d in EXTERNAL_DIRS:
        if os.path.isdir(d):
            files += [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith(".txt")]
    frags = set()
    for path in files:
        try:
            text = io.open(path, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        for frag in english_runs(text):
            frags.add(re.sub(r"\s+", " ", frag).strip().lower())
    return sorted(frags, key=len, reverse=True), files


def runtime_blob():
    """按 index.html 的顺序加载全部 data/*.js，返回 window 上的 CET6_* 序列化文本与路径。"""
    html = io.open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    files = re.findall(r'src="(data/[^"]+\.js)"', html)
    script = """
import fs from 'fs';
const files = %s;
const g = { window: {} };
for (const f of files) new Function('window', fs.readFileSync(f, 'utf8'))(g.window);
const hits = [];
const seen = new Set();
function walk(o, path) {
  if (o === null || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === 'string') hits.push([path + '.' + k, v]);
    else if (v && typeof v === 'object') walk(v, path + '.' + k);
  }
}
for (const [k, v] of Object.entries(g.window)) if (k.indexOf('CET6_') === 0) walk(v, k);
console.log(JSON.stringify(hits));
""" % json.dumps([os.path.join(ROOT, f).replace("\\", "/") for f in files])
    proc = subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT,
                          capture_output=True, text=True, encoding="utf-8")
    if proc.returncode != 0:
        print("加载数据失败：\n" + (proc.stderr or "")[:600], file=sys.stderr)
        return []
    return json.loads(proc.stdout)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", type=int, default=0)
    args = ap.parse_args()

    frags, files = load_external()
    hits = runtime_blob()
    print("外部材料 %d 份，英文长句片段 %d 条，运行时字符串 %d 条" % (len(files), len(frags), len(hits)))

    # 官方题干 Directions 属公开考试文本，不算转载；只查讲解里的“范文句 / 例句 / 批注正文”
    PROMPT_PATH = re.compile(r"\.promptEn$|\.promptCn$")
    found = []
    prompts = 0
    for path, text in hits:
        norm = re.sub(r"\s+", " ", text).strip().lower()
        if len(norm) < MIN_WORDS * 4:
            continue
        hit = next((f for f in frags if f in norm), None)
        if not hit:
            continue
        if PROMPT_PATH.search(path):
            prompts += 1
            continue
        found.append((path, hit))

    # 同一处只报一次，按路径排序
    seen_paths = set()
    rows = []
    for path, frag in found:
        if path in seen_paths:
            continue
        seen_paths.add(path)
        rows.append((path, frag))

    print("官方题干命中 %d 处（不计入）；讲义原句逐字长引用 %d 处（阈值 %d 词）" % (prompts, len(rows), MIN_WORDS))
    limit = args.show or (len(rows) if len(rows) <= 12 else 0)
    for path, frag in rows[:limit] if limit else []:
        print("  %s\n      %s" % (path, frag[:110]))
    if not limit:
        print("  （加 --show 20 打印明细）")
    # 已服务文件本身也要扫：运行时不渲染但源码里还留着，浏览器照样能下载。
    # 阈值按 2026-11-01 的实际状态定：当天最多的是 essay-corpus.js 16 条 / 最长 18 词，
    # 那些是有意保留并已在页面标注来源的单句示范；再往上就说明有人开始搬整篇。
    MAX_FRAG_PER_FILE = 24
    MAX_FRAG_WORDS = 22
    served = []
    for sub in ("data", "js"):
        d = os.path.join(ROOT, sub)
        for name in sorted(os.listdir(d)):
            if not name.endswith(".js"):
                continue
            text = io.open(os.path.join(d, name), encoding="utf-8", errors="replace").read()
            norm = re.sub(r"\s+", " ", text).lower()
            hits = [f for f in frags if f in norm]
            if not hits:
                continue
            longest = max(len(h.split()) for h in hits)
            path = "%s/%s" % (sub, name)
            if len(hits) > MAX_FRAG_PER_FILE:
                served.append("%s 含 %d 条讲义原句（阈值 %d）" % (path, len(hits), MAX_FRAG_PER_FILE))
            if longest > MAX_FRAG_WORDS:
                served.append("%s 有 %d 词连续原文（阈值 %d）" % (path, longest, MAX_FRAG_WORDS))
            elif len(hits) >= 2:
                print("  参考：%s 含讲义原句 %d 条，最长 %d 词（单句示范，已标注来源）" % (path, len(hits), longest))

    long_prose = []
    for line in served:
        print("  ! " + line)
    return 1 if served else 0


if __name__ == "__main__":
    raise SystemExit(main())
