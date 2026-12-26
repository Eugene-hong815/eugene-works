# -*- coding: utf-8 -*-
"""校验短语库数据层（data/phrase-notes.js）。

闸门：
  1. 6 个功能组、共 152 条；组 id 与标题唯一。
  2. 每条字段齐全：en / cn / use / example / exampleCn / chunks / tip。
  3. 短语全局唯一；英文与搭配里不混中文。
  4. chunks 为 2–3 条非空英文搭配或句框。
  5. tip 是一句中文提醒（至少含中文，长度合理）。
  6. 例句以大写字母开头、以句末标点结尾，并且真的用上该短语（允许词形变化）。
退出码：0 通过；1 有问题。
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "phrase-notes.js")
CJK = re.compile(r"[\u4e00-\u9fff]")
STOP = {
    "one's", "oneself", "someone", "something", "sb", "sth", "the", "with",
    "from", "into", "that", "this", "their", "your", "have", "been", "being",
    "about", "between", "through", "during", "without", "within", "upon",
    "toward", "towards", "more", "than", "what", "when", "where", "which",
}

NODE = r"""
global.window = {};
require(process.argv[1]);
process.stdout.write(JSON.stringify(window.CET6_PHRASE_NOTES));
"""


def load():
    out = subprocess.run(["node", "-e", NODE, DATA], capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        raise SystemExit("数据层加载失败：\n" + (out.stderr or "")[:800])
    return json.loads(out.stdout or "null")


def stem(word):
    w = re.sub(r"[^a-z]", "", word.lower())
    if len(w) > 5:
        return w[:6]
    if len(w) == 5:
        return w[:4]
    return w[:3]


def tokens_of(en):
    raw = re.sub(r"\([^)]*\)", " ", en.lower())
    raw = raw.replace("/", " ")
    words = re.findall(r"[a-z][a-z'-]*", raw)
    strong = [w for w in words if len(w) >= 4 and w not in STOP]
    if strong:
        return strong
    return [w for w in words if len(w) >= 3 and w not in STOP]


def main():
    d = load()
    errs = []
    if not isinstance(d, dict):
        print("FAIL 数据层没有导出 window.CET6_PHRASE_NOTES")
        return 1
    groups = d.get("groups") or []
    if len(groups) != 6:
        errs.append("功能组应为 6 个，实际 %d" % len(groups))
    ids, titles, ens = set(), set(), set()
    total = 0
    for g in groups:
        gid = g.get("id") or "?"
        title = g.get("title") or gid
        if gid in ids:
            errs.append("重复组 id: %s" % gid)
        ids.add(gid)
        if title in titles:
            errs.append("重复组标题: %s" % title)
        titles.add(title)
        if not str(g.get("hint") or "").strip():
            errs.append("%s 缺组提示 hint" % title)
        items = g.get("items") or []
        if not items:
            errs.append("%s 组没有条目" % title)
        for it in items:
            total += 1
            tag = it.get("en") or "?"
            for key in ("en", "cn", "use", "example", "exampleCn", "tip"):
                if not str(it.get(key) or "").strip():
                    errs.append("%s 缺字段 %s" % (tag, key))
            chunks = it.get("chunks")
            if not isinstance(chunks, list) or not (2 <= len(chunks) <= 3):
                errs.append("%s 的 chunks 应为 2–3 条" % tag)
            else:
                for c in chunks:
                    c = str(c or "").strip()
                    if not c:
                        errs.append("%s 有空搭配" % tag)
                    elif CJK.search(c):
                        errs.append("%s 的搭配混入中文: %s" % (tag, c))
                    elif not (3 <= len(c) <= 80):
                        errs.append("%s 的搭配长度异常: %s" % (tag, c))
                    if not re.search(r"[a-zA-Z]", c):
                        errs.append("%s 的搭配没有英文: %s" % (tag, c))
            tip = str(it.get("tip") or "").strip()
            if tip and not CJK.search(tip):
                errs.append("%s 的 tip 不是中文提醒" % tag)
            if tip and not (4 <= len(tip) <= 160):
                errs.append("%s 的 tip 长度异常" % tag)
            en = str(it.get("en") or "").strip().lower()
            if en in ens:
                errs.append("重复短语: %s" % en)
            ens.add(en)
            for field in ("en", "example"):
                if CJK.search(str(it.get(field) or "")):
                    errs.append("%s 的 %s 混入中文" % (tag, field))
            for field in ("cn", "exampleCn"):
                if not CJK.search(str(it.get(field) or "")):
                    errs.append("%s 的 %s 没有中文" % (tag, field))
            ex = str(it.get("example") or "").strip()
            if ex and not (ex[0].isupper() and ex[-1] in ".!?\""):
                errs.append("%s 例句首字母或句末标点不规范: %s" % (tag, ex[:40]))
            toks = tokens_of(en)
            low = ex.lower()
            if toks and not any(stem(w) in low for w in toks):
                errs.append("%s 例句没有用上短语（%s）" % (tag, ", ".join(toks[:4])))

    if total != 152:
        errs.append("短语总数应为 152，实际 %d" % total)
    print("功能组 %d 个 / 短语 %d 条 / 搭配 %d 条" % (
        len(groups), total, sum(len(it.get("chunks") or []) for g in groups for it in (g.get("items") or []))))
    if errs:
        print("FAIL %d 处：" % len(errs))
        for e in errs[:40]:
            print("  -", e)
        return 1
    print("PASS 短语库数据层校验通过")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
