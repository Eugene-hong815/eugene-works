#!/usr/bin/env python3
"""范围/章纲与考场题目覆盖核验。

scope.tsv：每行“条目<TAB>关键词1|关键词2”，任一关键词在正文出现即算覆盖。
exam_questions.tsv：列为 id/type/points/stem_key/answer_loc/status，
  stem_key 用 | 分隔关键词；要求关键词命中、status=done、分值可加总且字段齐全。
questions.tsv（习题/预测）：列为 id/type/stem_key/status，answer_key 可选；
  stem_key 用 | 分隔关键词（任一命中即算题面命中），status=done；
  答案详解版另核 answer_key（| 分隔，任一命中）；无答案版 --blank 跳过答案核对。

用法：
  python check_coverage.py --checklist scope.tsv --tex-dir source
  python check_coverage.py --checklist exam_questions.tsv --tex-dir source --out coverage_report.txt
退出码 1 表示存在未覆盖条目或账本问题。
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def _strip_comment(line: str) -> str:
    out, escaped = [], False
    for ch in line:
        if ch == "\\" and not escaped:
            escaped = True
            out.append(ch)
            continue
        if ch == "%" and not escaped:
            break
        out.append(ch)
        escaped = False
    return "".join(out)


def _body_lines(path: Path, text: str) -> list[str]:
    lines = text.splitlines()
    if path.name == "main.tex" and any("\\begin{document}" in ln for ln in lines):
        start = next(i for i, ln in enumerate(lines) if "\\begin{document}" in ln)
        lines = lines[start:]
    return [_strip_comment(ln) for ln in lines]


def load_tex(tex_dir: Path) -> str:
    parts = []
    for p in sorted(tex_dir.rglob("*.tex")):
        try:
            text = p.read_text(encoding="utf-8")
            parts.extend(_body_lines(p, text))
        except Exception:
            pass
    return "\n".join(parts)


def latex_plain(text: str) -> str:
    """去除 LaTeX 命令/花括号后的可匹配文本，允许关键词跨 \\textbf{...} 命中。"""
    plain = re.sub(r"\\[A-Za-z]+\*?(?:\[[^\]]*\])?", "", text)
    plain = plain.replace("{", "").replace("}", "").replace("\\", "")
    return plain


def _hit(kws: list[str], text: str, plain: str) -> str | None:
    return next((k for k in kws if k in text or k in plain), None)


def _data_lines(checklist: Path) -> list[tuple[int, str]]:
    rows = []
    for no, raw in enumerate(checklist.read_text(encoding="utf-8-sig").splitlines(), start=1):
        line = raw.strip()
        if line and not line.startswith("#"):
            rows.append((no, line))
    return rows


def is_exam_tsv(checklist: Path) -> bool:
    rows = _data_lines(checklist)
    if not rows:
        return False
    cols = [c.strip().lower() for c in rows[0][1].split("\t")]
    return "id" in cols and "status" in cols and "stem_key" in cols


def is_qa_tsv(checklist: Path) -> bool:
    rows = _data_lines(checklist)
    if not rows:
        return False
    cols = [c.strip().lower() for c in rows[0][1].split("\t")]
    return ("id" in cols and "type" in cols and "stem_key" in cols
            and "status" in cols and "points" not in cols and "answer_loc" not in cols)


def check_qa(checklist: Path, text: str, require_answers: bool = True) -> dict:
    plain = latex_plain(text)
    rows = _data_lines(checklist)
    header = [c.strip().lower() for c in rows[0][1].split("\t")] if rows else []
    problems, items, missing = [], [], []
    if not rows:
        return {"mode": "qa", "total": 0, "covered": 0, "missing": [], "items": [],
                "problems": ["账本为空"], "require_answers": require_answers, "pass": False}
    required = ("id", "type", "stem_key", "status")
    absent = [c for c in required if c not in header]
    if absent:
        problems.append("缺少列：" + "、".join(absent))
    seen = set()
    for no, line in rows[1:]:
        parts = line.split("\t")
        if len(parts) != len(header):
            problems.append(f"第 {no} 行：字段数 {len(parts)} ≠ 表头 {len(header)}")
        row = {name: (parts[i].strip() if i < len(parts) else "") for i, name in enumerate(header)}
        qid = row.get("id", "")
        status = row.get("status", "")
        kws = [k.strip() for k in row.get("stem_key", "").split("|") if k.strip()]
        ans_kws = [k.strip() for k in row.get("answer_key", "").split("|") if k.strip()]
        stem_hit = _hit(kws, text, plain)
        ans_hit = _hit(ans_kws, text, plain) if ans_kws else None
        if not qid:
            problems.append(f"第 {no} 行：id 为空")
        elif qid in seen:
            problems.append(f"{qid}：id 重复")
        seen.add(qid)
        if not row.get("type"):
            problems.append(f"{qid or f'第 {no} 行'}：type 为空")
        if not kws:
            problems.append(f"{qid or f'第 {no} 行'}：stem_key 为空")
        if status != "done":
            problems.append(f"{qid or f'第 {no} 行'}：status={status or '空'}（需 done）")
        if require_answers and "answer_key" in header and not ans_kws:
            problems.append(f"{qid or f'第 {no} 行'}：答案详解版缺少 answer_key")
        if not stem_hit:
            missing.append(qid or f"第 {no} 行")
        items.append({"id": qid, "type": row.get("type", ""), "stem_key": kws,
                      "stem_hit": stem_hit, "answer_key": ans_kws, "answer_hit": ans_hit,
                      "status": status})
    if require_answers:
        for it in items:
            if it["answer_key"] and not it["answer_hit"]:
                if it["stem_hit"] and (it["id"] or "?") not in missing:
                    missing.append(it["id"] or "?")
                problems.append(f"{it['id']}：answer_key 未命中")
    covered = sum(1 for it in items if it["stem_hit"] and (
        not require_answers or not it["answer_key"] or it["answer_hit"]))
    return {"mode": "qa", "total": len(items), "covered": covered,
            "missing": list(dict.fromkeys(missing)), "items": items, "problems": problems,
            "require_answers": require_answers, "pass": not missing and not problems}


def check_scope(checklist: Path, text: str) -> dict:
    plain = latex_plain(text)
    items, missing = [], []
    for _no, line in _data_lines(checklist):
        parts = line.split("\t")
        name = parts[0].strip()
        kws = [k.strip() for k in (parts[1] if len(parts) > 1 else name).split("|") if k.strip()]
        hit = _hit(kws, text, plain)
        items.append({"item": name, "keywords": kws, "hit": hit})
        if not hit:
            missing.append(name)
    return {"mode": "scope", "total": len(items), "covered": len(items) - len(missing),
            "missing": missing, "items": items, "problems": [], "pass": not missing}


def check_exam(checklist: Path, text: str, expected_points: float | None = None,
               expected_count: int | None = None) -> dict:
    plain = latex_plain(text)
    rows = _data_lines(checklist)
    header = [c.strip().lower() for c in rows[0][1].split("\t")] if rows else []
    required = ("id", "type", "points", "stem_key", "answer_loc", "status")
    problems = []
    if not rows:
        return {"mode": "exam", "total": 0, "covered": 0, "missing": [], "items": [],
                "problems": ["账本为空"], "points_total": 0.0,
                "expected_points": expected_points, "expected_count": expected_count, "pass": False}
    absent = [c for c in required if c not in header]
    if absent:
        problems.append("缺少列：" + "、".join(absent))
    items, missing, seen = [], [], set()
    points_total = 0.0
    for no, line in rows[1:]:
        parts = line.split("\t")
        if len(parts) != len(header):
            problems.append(f"第 {no} 行：字段数 {len(parts)} ≠ 表头 {len(header)}")
        row = {name: (parts[i].strip() if i < len(parts) else "") for i, name in enumerate(header)}
        qid = row.get("id", "")
        status = row.get("status", "")
        points_raw = row.get("points", "")
        kws = [k.strip() for k in row.get("stem_key", "").split("|") if k.strip()]
        hit = _hit(kws, text, plain)
        if not qid:
            problems.append(f"第 {no} 行：id 为空")
        elif qid in seen:
            problems.append(f"{qid}：id 重复")
        seen.add(qid)
        if not row.get("type"):
            problems.append(f"{qid or f'第 {no} 行'}：type 为空")
        if not kws:
            problems.append(f"{qid or f'第 {no} 行'}：stem_key 为空")
        try:
            pts = float(points_raw)
            points_total += pts
            if pts <= 0:
                problems.append(f"{qid or f'第 {no} 行'}：points 必须 > 0（{points_raw}）")
        except ValueError:
            pts = None
            problems.append(f"{qid or f'第 {no} 行'}：points 不是数字（{points_raw or '空'}）")
        if not row.get("answer_loc"):
            problems.append(f"{qid or f'第 {no} 行'}：answer_loc 为空")
        if status != "done":
            problems.append(f"{qid or f'第 {no} 行'}：status={status or '空'}（需 done）")
        items.append({"id": qid, "type": row.get("type", ""), "points": pts,
                      "keywords": kws, "hit": hit, "answer_loc": row.get("answer_loc", ""),
                      "status": status})
        if not hit:
            missing.append(qid or f"第 {no} 行")
    if expected_points is not None and abs(points_total - expected_points) > 1e-6:
        problems.append(f"总分 {points_total:g} ≠ 预期 {expected_points:g}")
    if expected_count is not None and len(items) != expected_count:
        problems.append(f"题目数 {len(items)} ≠ 预期 {expected_count}")
    return {"mode": "exam", "total": len(items), "covered": len(items) - len(missing),
            "missing": missing, "items": items, "problems": problems,
            "points_total": points_total,
            "expected_points": expected_points, "expected_count": expected_count,
            "pass": not missing and not problems}


def check(checklist: Path, tex_dir: Path, fmt: str = "auto",
          expected_points: float | None = None, expected_count: int | None = None,
          blank: bool = False) -> dict:
    text = load_tex(tex_dir)
    if fmt == "qa" or (fmt == "auto" and is_qa_tsv(checklist)):
        return check_qa(checklist, text, require_answers=not blank)
    exam = fmt == "exam" or (fmt == "auto" and is_exam_tsv(checklist))
    return (check_exam(checklist, text, expected_points=expected_points,
                       expected_count=expected_count) if exam
            else check_scope(checklist, text))


def format_scope(res: dict) -> str:
    lines = ["=== Review Booklet Coverage ===",
             f"covered: {res['covered']}/{res['total']}"]
    for it in res["items"]:
        mark = "OK " if it["hit"] else "MISS"
        lines.append(f"  [{mark}] {it['item']}  ({it['hit'] or '未命中'})")
    lines.append("OVERALL PASS" if res["pass"] else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def format_qa(res: dict) -> str:
    lines = ["=== Review Booklet Coverage (qa) ===",
             f"covered: {res['covered']}/{res['total']}",
             f"require_answers: {res.get('require_answers')}"]
    for it in res["items"]:
        mark = "OK " if it["stem_hit"] and (not res.get("require_answers") or not it["answer_key"] or it["answer_hit"]) else "MISS"
        ans = f" answer={it['answer_hit'] or '未命中'}" if res.get("require_answers") and it["answer_key"] else ""
        lines.append(f"  [{mark}] {it['id']} {it['type']} stem={it['stem_hit'] or '未命中'}{ans}")
    for problem in res["problems"]:
        lines.append(f"  [ISSUE] {problem}")
    lines.append("OVERALL PASS" if res["pass"] else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def format_exam(res: dict) -> str:
    lines = ["=== Review Booklet Coverage (exam) ===",
             f"covered: {res['covered']}/{res['total']}",
             f"points_total: {res['points_total']:g}"]
    if res.get("expected_points") is not None:
        lines.append(f"expected_points: {res['expected_points']:g}")
    if res.get("expected_count") is not None:
        lines.append(f"expected_count: {res['expected_count']}")
    for it in res["items"]:
        mark = "OK " if it["hit"] else "MISS"
        lines.append(f"  [{mark}] {it['id']} {it['type']} ({it['points'] if it['points'] is not None else '?'}分) "
                     f"status={it['status']} stem={it['hit'] or '未命中'}")
    for problem in res["problems"]:
        lines.append(f"  [ISSUE] {problem}")
    lines.append("OVERALL PASS" if res["pass"] else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="复习册范围/考场题目覆盖核验")
    ap.add_argument("--checklist", required=True, help="scope.tsv 或 exam_questions.tsv")
    ap.add_argument("--tex-dir", required=True)
    ap.add_argument("--format", choices=["auto", "scope", "exam", "qa"], default="auto")
    ap.add_argument("--blank", action="store_true",
                    help="无答案版：只核题面/状态，不核 answer_key")
    ap.add_argument("--expected-points", type=float, default=None,
                    help="考场账本应得总分（如 100）；与 points 合计不一致即失败")
    ap.add_argument("--expected-count", type=int, default=None,
                    help="考场账本应有多少题；与行数不一致即失败")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    res = check(Path(args.checklist), Path(args.tex_dir), fmt=args.format,
                expected_points=args.expected_points, expected_count=args.expected_count,
                blank=args.blank)
    report = (format_exam(res) if res["mode"] == "exam"
              else format_qa(res) if res["mode"] == "qa" else format_scope(res))
    print(report)
    if args.out:
        Path(args.out).write_text(report, encoding="utf-8")
    return 0 if res["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
