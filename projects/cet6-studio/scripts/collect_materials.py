# -*- coding: utf-8 -*-
"""素材采集台账：把「网上看到的备考素材」变成「能进产品、且追得到出处」的条目。

为什么要有这一层：直接往 data/*.js 里写素材，三个月后没人知道某条译法是
官方来的还是某个营销号编的。所有外部素材先进 research/materials/ledger.jsonl，
过完门禁、人工确认，再由 --promote 生成站内数据文件。

用法：
  python scripts/collect_materials.py --add entries.json      # 批量入台账（先校验）
  python scripts/collect_materials.py --audit                 # 全量审计，列出问题条目
  python scripts/collect_materials.py --stats                 # 按桶/平台/等级统计
  python scripts/collect_materials.py --promote reading       # 把已批准的某桶导出成 data/*.js

条目必填：bucket, item, gloss, source_url, platform, source_grade, collected_at
可选：note, verified(bool), decision(approved|hold|reject), reason
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import re
import sys
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(ROOT, "research", "materials", "ledger.jsonl")

BUCKETS = {"essay", "listening", "translation", "reading", "vocab", "exam-facts"}
PLATFORMS = {"官方", "媒体", "教研机构", "院校", "国际组织", "个人博主", "培训营销号", "内容农场", "站内原创"}
GRADES = {"A", "B", "C", "D"}   # A=官方/国际组织  B=媒体/院校/教研  C=个人博主  D=营销号或农场
DECISIONS = {"approved", "hold", "reject", None}

# 这些域名的内容一律不采信为权威，且常夹带搬运的真题全文
BLACKLIST = {
    "renrendoc.com", "m.renrendoc.com", "wordln.com", "book118.com",
    "doc88.com", "docin.com", "xdocs.oss",
}
# 真题原文特征：出现这些就说明条目是搬运整篇试题，直接拒
TRANSCRIPT_PATTERNS = [
    r"Directions:\s*For this part",
    r"Section\s+[A-D]\s*(Directions|.*新闻)",
    r"questions\s+\d+\s+are\s+based\s+on\s+(the\s+)?(passage|conversation|recording)",
]

REQUIRED = ("bucket", "item", "gloss", "source_url", "platform", "source_grade", "collected_at")


def grade_of(url, platform):
    """按域名与自述平台推一个默认等级，避免手工标错。"""
    host = (urlparse(url).hostname or "").lower()
    if host.endswith(".gov.cn") or host in {"neea.edu.cn", "cet.neea.edu.cn", "chinadaily.com.cn",
                                            "cn.chinadaily.com.cn", "language.chinadaily.com.cn",
                                            "epaper.gmw.cn", "xinhuanet.com", "www.gov.cn"}:
        return "A"
    if "unesco.org" in host:
        return "A"
    for b in BLACKLIST:
        if host.endswith(b):
            return "D"
    if "edu.cn" in host:
        return "B"
    if platform in ("媒体", "院校", "教研机构"):
        return "B"
    if platform == "个人博主":
        return "C"
    return "D"


def problems(entry):
    out = []
    for k in REQUIRED:
        if not str(entry.get(k) or "").strip():
            out.append(f"缺字段 {k}")
    if entry.get("bucket") not in BUCKETS:
        out.append(f"bucket 不在允许集合：{entry.get('bucket')}")
    if entry.get("platform") not in PLATFORMS:
        out.append(f"platform 不在允许集合：{entry.get('platform')}")
    if entry.get("decision") not in DECISIONS:
        out.append(f"decision 非法：{entry.get('decision')}")
    url = str(entry.get("source_url") or "")
    if url and not url.startswith("http"):
        out.append("source_url 不是 http(s)")
    host = (urlparse(url).hostname or "").lower()
    text = f"{entry.get('item','')} {entry.get('gloss','')}"
    for pat in TRANSCRIPT_PATTERNS:
        if re.search(pat, text, re.I):
            out.append("疑似真题原文搬运（试题指令语），不能进产品")

    # 「拒收」条目本身就是在记录别信什么，出处就是要写坏域名，
    # 所以域名黑名单与等级校验只约束可能进产品的那些。
    if entry.get("decision") == "reject":
        if not str(entry.get("reason") or "").strip():
            out.append("拒收必须写 reason，否则后来人不知道为什么排除")
        return out

    if any(host.endswith(b) for b in BLACKLIST):
        out.append(f"来源域名在黑名单（内容农场/真题搬运高发）：{host}")
    if entry.get("source_grade") not in GRADES:
        out.append("source_grade 应为 A/B/C/D")
    elif entry.get("source_grade") != grade_of(url, entry.get("platform", "")):
        out.append("source_grade 与域名推断不一致，需复核")
    if entry.get("decision") == "approved" and entry.get("source_grade") == "D":
        out.append("D 级来源不能直接批准")
    if entry.get("decision") == "approved" and not entry.get("verified"):
        out.append("批准前需要 verified=true（有人真的打开过出处核对）")
    return out


def key_of(entry):
    raw = f"{entry.get('bucket')}|{str(entry.get('item','')).strip().lower()}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def load():
    if not os.path.exists(LEDGER):
        return []
    rows = []
    for line in io.open(LEDGER, encoding="utf-8").read().splitlines():
        line = line.strip()
        if line:
            rows.append(json.loads(line))
    return rows


def save(rows):
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    body = "".join(json.dumps(r, ensure_ascii=False, sort_keys=True) + "\n" for r in rows)
    io.open(LEDGER, "w", encoding="utf-8", newline="").write(body)


def cmd_audit():
    rows = load()
    seen, bad, dup = {}, [], []
    for r in rows:
        k = key_of(r)
        if k in seen:
            dup.append(r.get("item"))
        seen[k] = r
        p = problems(r)
        if p:
            bad.append((r, p))
    print(f"台账条目 {len(rows)} · 批准 {sum(1 for r in rows if r.get('decision')=='approved')} "
          f"· 待定 {sum(1 for r in rows if r.get('decision')=='hold')} "
          f"· 拒收 {sum(1 for r in rows if r.get('decision')=='reject')}")
    for r, p in bad[:40]:
        print("FAIL", r.get("bucket"), str(r.get("item"))[:34], "->", "; ".join(p))
    if dup:
        print("重复条目：", dup[:10])
    print(("PASS 台账审计：无缺出处、无越级批准、无真题搬运特征"
           if not bad and not dup else f"FAIL 台账审计：{len(bad)} 条有问题，{len(dup)} 条重复"))
    return 0 if not bad and not dup else 1


def cmd_stats():
    rows = load()
    by_bucket, by_platform, by_grade = {}, {}, {}
    for r in rows:
        by_bucket[r.get("bucket")] = by_bucket.get(r.get("bucket"), 0) + 1
        by_platform[r.get("platform")] = by_platform.get(r.get("platform"), 0) + 1
        by_grade[r.get("source_grade")] = by_grade.get(r.get("source_grade"), 0) + 1
    for name, d in (("桶", by_bucket), ("平台", by_platform), ("等级", by_grade)):
        print(name, " · ".join(f"{k}:{v}" for k, v in sorted(d.items(), key=lambda x: -x[1])))
    return 0


def cmd_add(path):
    incoming = json.load(io.open(path, encoding="utf-8"))
    if not isinstance(incoming, list):
        incoming = [incoming]
    rows = load()
    index = {key_of(r) for r in rows}
    added, skipped, rejected = 0, 0, 0
    for e in incoming:
        p = problems(e)
        if p:
            rejected += 1
            print("REJECT", str(e.get("item"))[:34], "->", "; ".join(p))
            continue
        k = key_of(e)
        if k in index:
            skipped += 1
            continue
        e["key"] = k
        rows.append(e)
        index.add(k)
        added += 1
    save(rows)
    print(f"新增 {added} · 已存在跳过 {skipped} · 校验不合格拒收 {rejected}")
    return 0 if rejected == 0 else 1


def cmd_promote(bucket):
    """把某桶里已批准的条目导出成站内数据文件。"""
    rows = [r for r in load() if r.get("bucket") == bucket and r.get("decision") == "approved"]
    if not rows:
        print(f"FAIL {bucket} 桶没有已批准条目")
        return 1
    out = os.path.join(ROOT, "data", f"materials-{bucket}.js")
    var = "CET6_MATERIALS_" + re.sub(r"[^A-Z]", "_", bucket.upper())
    lines = [f"/* 由 scripts/collect_materials.py --promote {bucket} 生成，不要手改。",
             "   每条都带来源 URL 与等级；未通过台账审计的条目不会出现在这里。 */",
             f"window.{var} = ["]
    for r in sorted(rows, key=lambda x: (x.get("group", ""), x.get("item", ""))):
        item = {k: r[k] for k in ("item", "gloss", "group", "note", "platform", "source_url",
                                   "source_grade", "collected_at") if r.get(k)}
        lines.append("  " + json.dumps(item, ensure_ascii=False, sort_keys=True) + ",")
    lines.append("];")
    io.open(out, "w", encoding="utf-8", newline="\n").write("\n".join(lines) + "\n")
    print(f"PASS 导出 {out} · {len(rows)} 条")
    return 0


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--add", metavar="JSON")
    g.add_argument("--audit", action="store_true")
    g.add_argument("--stats", action="store_true")
    g.add_argument("--promote", choices=sorted(BUCKETS))
    a = ap.parse_args()
    if a.audit:
        return cmd_audit()
    if a.stats:
        return cmd_stats()
    if a.add:
        return cmd_add(a.add)
    return cmd_promote(a.promote)


if __name__ == "__main__":
    sys.exit(main())
