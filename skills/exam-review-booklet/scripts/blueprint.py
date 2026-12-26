#!/usr/bin/env python3
"""学习蓝图（blueprint.tsv）：课程主数据与跨成品的覆盖校验。

列（TSV，首行表头）：
  id	chapter	topic	tier	evidence	exam_signal	key_terms	misconception	outputs	source_loc
- tier：must | understand | basic（必背 / 理解 / 了解）
- evidence：Explicit | Observed | Inferred
- key_terms：| 分隔，任一命中即算覆盖
- outputs：逗号或 | 分隔的形态名（recite/closed/brief/sprint/exercises/predict/...）
- exam_signal：材料证据或“材料未覆盖”；禁止写必考/高频/押题

用法：
  python blueprint.py validate --file blueprint.tsv
  python blueprint.py outline --file blueprint.tsv --course 国际税收 --out outline.md
  python blueprint.py check --file blueprint.tsv --tex-dir source --mode closed
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter, OrderedDict
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

HEADER = ["id", "chapter", "topic", "tier", "evidence", "exam_signal",
          "key_terms", "misconception", "outputs", "source_loc"]
REQUIRED = ["id", "chapter", "topic", "tier", "evidence", "key_terms", "outputs"]
TIERS = {"must", "understand", "basic"}
EVIDENCE = {"Explicit", "Observed", "Inferred"}
OUTPUTS = {"recite", "closed", "brief", "sprint", "open", "open-loose", "scope",
           "examples", "exam", "exercises", "exercises-blank", "predict",
           "predict-blank", "errors", "flashcards"}
FORBIDDEN_SIGNAL = ("必考", "高频", "押题")
DEFAULT_OUTPUTS = ["recite", "closed", "brief", "sprint", "exercises", "predict"]


def _rows(path: Path) -> tuple[list[str], list[tuple[int, dict[str, str]]]]:
    raw_lines = path.read_text(encoding="utf-8-sig").splitlines()
    data = [(i, ln) for i, ln in enumerate(raw_lines, start=1)
            if ln.strip() and not ln.lstrip().startswith("#")]
    if not data:
        return [], []
    header = [c.strip().lower() for c in data[0][1].split("\t")]
    rows = []
    for no, line in data[1:]:
        parts = line.split("\t")
        row = {name: (parts[i].strip() if i < len(parts) else "") for i, name in enumerate(header)}
        row["_line"] = str(no)
        row["_field_count"] = str(len(parts))
        rows.append((no, row))
    return header, rows


def _split_terms(value: str) -> list[str]:
    return [x.strip() for x in value.split("|") if x.strip()]


def _split_outputs(value: str) -> list[str]:
    return [x.strip() for x in value.replace("|", ",").split(",") if x.strip()]


def load(path: str | Path) -> dict:
    p = Path(path).expanduser().resolve()
    if not p.exists():
        return {"path": str(p), "header": [], "rows": [], "problems": [f"蓝图不存在：{p}"]}
    header, rows = _rows(p)
    return {"path": str(p), "header": header, "rows": rows, "problems": []}


def validate(path: str | Path) -> dict:
    data = load(path)
    header = data["header"]
    rows = data["rows"]
    problems: list[str] = list(data["problems"])
    warnings: list[str] = []
    if not header:
        problems.append("蓝图为空或缺少表头")
        return {"path": data["path"], "rows": 0, "problems": problems,
                "warnings": warnings, "tier_counts": {}, "chapters": [], "pass": False}
    missing_cols = [c for c in REQUIRED if c not in header]
    if missing_cols:
        problems.append("缺少列：" + "、".join(missing_cols))
    seen_ids: set[str] = set()
    seen_topic: dict[tuple[str, str], str] = {}
    term_owners: dict[str, set[str]] = {}
    tiers: Counter[str] = Counter()
    chapters: OrderedDict[str, int] = OrderedDict()
    outputs_seen: Counter[str] = Counter()
    for no, row in rows:
        qid = row.get("id", "")
        label = qid or f"第 {no} 行"
        if row.get("_field_count") != str(len(header)):
            problems.append(f"第 {no} 行：字段数 {row.get('_field_count')} ≠ 表头 {len(header)}")
        for col in REQUIRED:
            if not row.get(col, ""):
                problems.append(f"{label}：{col} 为空")
        if qid:
            if qid in seen_ids:
                problems.append(f"{label}：id 重复")
            seen_ids.add(qid)
        tier = row.get("tier", "")
        if tier:
            if tier not in TIERS:
                problems.append(f"{label}：tier={tier}（须 must/understand/basic）")
            else:
                tiers[tier] += 1
        ev = row.get("evidence", "")
        if ev and ev not in EVIDENCE:
            problems.append(f"{label}：evidence={ev}（须 Explicit/Observed/Inferred）")
        signal = row.get("exam_signal", "")
        if any(w in signal for w in FORBIDDEN_SIGNAL):
            problems.append(f"{label}：exam_signal 含禁用判断（必考/高频/押题），改为 Explicit/Observed/材料未覆盖")
        terms = _split_terms(row.get("key_terms", ""))
        if not terms:
            problems.append(f"{label}：key_terms 为空")
        else:
            dup_terms = sorted({t for t in terms if terms.count(t) > 1})
            if dup_terms:
                warnings.append(f"{label}：key_terms 重复项 {'、'.join(dup_terms)}")
            short_terms = [t for t in terms if len(t) <= 1]
            if short_terms:
                warnings.append(f"{label}：key_terms 含过短词 {'、'.join(short_terms)}（易假命中）")
        if ev == "Explicit" and not row.get("source_loc", ""):
            warnings.append(f"{label}：evidence=Explicit 但 source_loc 为空，补页码/文件定位")
        for term in terms:
            term_owners.setdefault(term, set()).add(label)
        outs = _split_outputs(row.get("outputs", ""))
        if not outs:
            problems.append(f"{label}：outputs 为空")
        for o in outs:
            if o not in OUTPUTS:
                problems.append(f"{label}：未知 outputs 形态 {o}")
            else:
                outputs_seen[o] += 1
        chapter = row.get("chapter", "")
        if chapter:
            chapters[chapter] = chapters.get(chapter, 0) + 1
        topic = row.get("topic", "")
        if chapter and topic:
            key = (chapter, topic)
            if key in seen_topic:
                problems.append(f"{label}：与 {seen_topic[key]} 的 chapter+topic 重复")
            else:
                seen_topic[key] = label
    shared = {t: sorted(v) for t, v in term_owners.items() if len(v) > 1}
    if shared:
        sample = "、".join(f"{t}（{'/'.join(v[:4])}）" for t, v in list(shared.items())[:5])
        warnings.append(f"关键词被多条共用（可能互相代命中）：{sample}")
    if not rows:
        problems.append("蓝图没有任何条目")
    total = sum(tiers.values())
    if total:
        ratios = {k: round(tiers.get(k, 0) / total, 2) for k in ("must", "understand", "basic")}
        if tiers.get("must", 0) == 0:
            warnings.append("must（必背）条目为 0：缺少核心必背点")
        if tiers.get("basic", 0) == 0:
            warnings.append("basic（了解）条目为 0：三档比例失真")
        if ratios["must"] > 0.7:
            warnings.append(f"must 占比 {ratios['must']:.0%} 过高，检查是否把理解/了解级都标成必背")
    else:
        ratios = {}
    return {"path": data["path"], "rows": len(rows), "problems": problems,
            "warnings": warnings, "tier_counts": dict(tiers), "tier_ratios": ratios,
            "chapters": list(chapters.items()), "outputs": dict(outputs_seen),
            "pass": not problems}


def _escape_md(text: str) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def outline_md(path: str | Path, course: str = "课程") -> str:
    data = load(path)
    header, rows = data["header"], data["rows"]

    def cell(row: dict, name: str) -> str:
        return row.get(name, "")

    if header:
        ordered_ids = [int(row["id"]) for _no, row in rows if row.get("id", "").isdigit()]
        if ordered_ids and len(ordered_ids) == len(rows):
            rows = sorted(rows, key=lambda x: int(x[1]["id"]))
    lines = [f"# {course} · 学习蓝图与复习路线", ""]
    if not rows:
        lines += ["（蓝图暂无条目；先填 blueprint.tsv 再生成。）", ""]
        return "\n".join(lines)
    tiers = Counter(row.get("tier", "") for _no, row in rows)
    lines += [
        f"- 条目：{len(rows)}　必背 {tiers.get('must', 0)}／理解 {tiers.get('understand', 0)}／了解 {tiers.get('basic', 0)}",
        "- 证据：Explicit = 老师明确；Observed = 真题/作业反复出现；Inferred = 推断（不得写成必考）",
        "",
        "## 章节路线",
        "",
    ]
    by_chapter: OrderedDict[str, list[dict]] = OrderedDict()
    for _no, row in rows:
        by_chapter.setdefault(row.get("chapter", "未分章"), []).append(row)
    for chapter, items in by_chapter.items():
        t = Counter(row.get("tier", "") for row in items)
        lines += [f"### 第 {chapter} 章　（{len(items)} 条：必背 {t.get('must', 0)}／理解 {t.get('understand', 0)}／了解 {t.get('basic', 0)}）", ""]
        lines.append("| 编号 | 考点 | 档位 | 依据 | 关键线索 | 易混点 | 对应形态 | 来源 |")
        lines.append("|---|---|---|---|---|---|---|---|")
        for row in items:
            lines.append("| {id} | {topic} | {tier} | {ev} | {key} | {mis} | {outs} | {src} |".format(
                id=_escape_md(cell(row, "id")), topic=_escape_md(cell(row, "topic")),
                tier=_escape_md(cell(row, "tier")), ev=_escape_md(cell(row, "evidence")),
                key=_escape_md(cell(row, "key_terms")), mis=_escape_md(cell(row, "misconception")),
                outs=_escape_md(cell(row, "outputs")), src=_escape_md(cell(row, "source_loc"))))
        lines.append("")
    lines += ["## 复习顺序", "",
              "1. 先读整体资料详解（closed）建立框架；时间不足直接看核心考点精简册（brief）。",
              "2. 用背诵速记版（recite）做闭卷回忆；再用无答案习题/预测题自测（exercises-blank / predict-blank）。",
              "3. 错题进入错题回访册（errors），按 1/3/7/14 天回访；高频定义与公式做成闪卡（flashcards）。",
              "4. 考前只看冲刺册（sprint）与错题回访册的已标记条目。", ""]
    return "\n".join(lines)


def _strip_tex_comments(text: str) -> str:
    out = []
    for line in text.splitlines():
        buf, escaped = [], False
        for ch in line:
            if ch == "\\" and not escaped:
                escaped = True
                buf.append(ch)
                continue
            if ch == "%" and not escaped:
                break
            buf.append(ch)
            escaped = False
        out.append("".join(buf))
    return "\n".join(out)


def load_tex_text(tex_dir: str | Path) -> str:
    root = Path(tex_dir).expanduser().resolve()
    parts = []
    for path in sorted(root.rglob("*.tex")):
        try:
            text = path.read_text(encoding="utf-8")
        except Exception:
            continue
        if path.name == "main.tex" and "\\begin{document}" in text:
            text = text.split("\\begin{document}", 1)[1]
        parts.append(_strip_tex_comments(text))
    return "\n".join(parts)


def check_text(path: str | Path, tex_dir: str | Path, mode: str | None = None) -> dict:
    v = validate(path)
    rows = load(path)["rows"]
    if not v["pass"]:
        return {"mode": mode, "total": 0, "covered": 0, "missing": [], "filtered": False,
                "validation": v, "pass": False}
    text = load_tex_text(tex_dir)
    target = mode
    if mode and mode.endswith("-blank"):
        target = mode[:-6]
    if mode == "open-loose":
        target = "open"
    items, missing = [], []
    for _no, row in rows:
        outs = _split_outputs(row.get("outputs", ""))
        wanted = {t for t in (target, mode) if t}
        if target and not (wanted & set(outs)):
            continue
        terms = _split_terms(row.get("key_terms", ""))
        hit = next((t for t in terms if t in text), None)
        items.append({"id": row.get("id", ""), "chapter": row.get("chapter", ""),
                      "topic": row.get("topic", ""), "tier": row.get("tier", ""),
                      "key_terms": terms, "hit": hit})
        if not hit:
            missing.append(row.get("id", ""))
    problems = list(v["problems"])
    if target and not items:
        problems.append(f"蓝图没有声明 outputs 包含 {target} 的条目")
    return {"mode": target or "all", "total": len(items), "covered": len(items) - len(missing),
            "missing": missing, "items": items, "filtered": bool(target),
            "validation": v, "problems": problems,
            "pass": not problems and not missing}


def format_validation(res: dict) -> str:
    lines = ["=== Study Blueprint Validate ===",
             f"file: {res.get('path')}",
             f"rows: {res.get('rows', 0)}",
             f"tiers: {res.get('tier_counts')}  ratios: {res.get('tier_ratios')}",
             f"chapters: {len(res.get('chapters', []))}  outputs: {res.get('outputs')}"]
    for w in res.get("warnings", []):
        lines.append(f"  [WARN] {w}")
    for p in res.get("problems", []):
        lines.append(f"  [ISSUE] {p}")
    lines.append("OVERALL PASS" if res.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def format_check(res: dict) -> str:
    lines = ["=== Study Blueprint Coverage ===",
             f"mode: {res.get('mode')}  covered: {res.get('covered', 0)}/{res.get('total', 0)}"]
    for it in res.get("items", [])[:120]:
        mark = "OK " if it["hit"] else "MISS"
        lines.append(f"  [{mark}] {it['id']} 第{it['chapter']}章 {it['topic']} ({it['tier']})  {it['hit'] or '未命中'}")
    if res.get("missing"):
        lines.append("missing: " + "、".join(res["missing"]))
    for p in res.get("problems", []):
        lines.append(f"  [ISSUE] {p}")
    for w in (res.get("validation") or {}).get("warnings", []):
        lines.append(f"  [WARN] {w}")
    lines.append("OVERALL PASS" if res.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="学习蓝图校验、路线生成与成稿覆盖")
    sub = ap.add_subparsers(dest="cmd", required=True)
    pv = sub.add_parser("validate")
    pv.add_argument("--file", required=True)
    pv.add_argument("--json", action="store_true")
    po = sub.add_parser("outline")
    po.add_argument("--file", required=True)
    po.add_argument("--course", default="课程")
    po.add_argument("--out", default=None)
    pc = sub.add_parser("check")
    pc.add_argument("--file", required=True)
    pc.add_argument("--tex-dir", required=True)
    pc.add_argument("--mode", default=None)
    pc.add_argument("--out", default=None)
    pc.add_argument("--json", action="store_true")
    args = ap.parse_args()
    if args.cmd == "validate":
        res = validate(args.file)
        print(json.dumps(res, ensure_ascii=False, indent=2) if args.json else format_validation(res), end="")
        return 0 if res["pass"] else 1
    if args.cmd == "outline":
        md = outline_md(args.file, course=args.course)
        if args.out:
            Path(args.out).write_text(md, encoding="utf-8", newline="\n")
            print(f"[outline] {args.out}")
        else:
            print(md)
        return 0
    res = check_text(args.file, args.tex_dir, mode=args.mode)
    report = format_check(res)
    print(json.dumps(res, ensure_ascii=False, indent=2) if args.json else report, end="")
    if args.out:
        Path(args.out).write_text(report, encoding="utf-8", newline="\n")
    return 0 if res["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
