#!/usr/bin/env python3
"""把块级候选与 scope/exam 清单做覆盖闭环（源材料侧 + 成稿侧）。

只读 blocks.tsv/atoms.tsv、scope.tsv/exam_questions.tsv 与成稿 tex 目录；
输出 closure.tsv、unmapped_units.tsv、closure_summary.json。

用法：
  python trace_coverage.py --blocks blocks/blocks.tsv --checklist scope.tsv --tex-dir source --out closure
  python trace_coverage.py --atoms atoms.tsv --checklist exam_questions.tsv --out closure
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

CLOSURE_COLS = [
    "item", "type", "points", "keywords", "source_covered", "delivered",
    "delivered_locs", "matched_count", "matched_unit_ids", "matched_locs", "status",
]
UNMAPPED_COLS = ["unit_id", "source", "slide", "locator", "role_or_kind",
                 "chars", "review_bucket", "title_preview"]


def _clean(value: object) -> str:
    import re
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _load_tsv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        raise ValueError(f"文件不存在：{path}")
    rows: list[dict[str, str]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        header = handle.readline().rstrip("\r\n").split("\t")
        for raw in handle:
            if not raw.strip() or raw.startswith("#"):
                continue
            vals = raw.rstrip("\r\n").split("\t")
            rows.append({name: (vals[i] if i < len(vals) else "") for i, name in enumerate(header)})
    return rows


def _load_checklist(path: Path) -> tuple[list[dict], bool]:
    if not path.exists():
        raise ValueError(f"清单不存在：{path}")
    lines = [ln.strip() for ln in path.read_text(encoding="utf-8-sig").splitlines()
             if ln.strip() and not ln.strip().startswith("#")]
    if not lines:
        raise ValueError("清单为空")
    header = [c.strip().lower() for c in lines[0].split("\t")]
    is_exam = "id" in header and "status" in header and "stem_key" in header
    items: list[dict] = []
    if is_exam:
        for line in lines[1:]:
            parts = line.split("\t")
            row = {name: (parts[i].strip() if i < len(parts) else "") for i, name in enumerate(header)}
            kws = [k.strip() for k in row.get("stem_key", "").split("|") if k.strip()]
            items.append({
                "item": row.get("id", ""), "type": row.get("type", ""),
                "points": row.get("points", ""), "keywords": kws,
            })
    else:
        for line in lines:
            parts = line.split("\t")
            item = parts[0].strip()
            kws = [k.strip() for k in (parts[1] if len(parts) > 1 else item).split("|") if k.strip()]
            items.append({"item": item, "type": "scope", "points": "", "keywords": kws})
    return items, is_exam


def _unit_rows(tsv: Path, kind: str) -> list[dict]:
    rows = _load_tsv(tsv)
    units: list[dict] = []
    for row in rows:
        if kind == "blocks":
            unit_id = row.get("block_id", "")
            title = row.get("title", "")
            text = f"{title} {row.get('text', '')}"
            role = row.get("role_hint", "")
            bucket = row.get("review_bucket", "")
            locator = row.get("locator", "") or f"slide {row.get('slide', '')}"
        else:
            unit_id = row.get("atom_id", "")
            title = row.get("text", "")
            text = title
            role = row.get("kind", "")
            bucket = ""
            locator = row.get("locator", "")
        if not unit_id or not _clean(text):
            continue
        units.append({
            "unit_id": unit_id, "source": row.get("source", ""), "slide": row.get("slide", ""),
            "locator": locator, "role_or_kind": role, "chars": row.get("chars", len(text)),
            "review_bucket": bucket, "title_preview": _clean(title)[:100],
            "haystack": text.casefold(),
        })
    return units


def trace(units_tsv: str | Path, checklist: str | Path, out_dir: str | Path,
          unit_kind: str = "auto", tex_dir: str | Path | None = None) -> dict:
    units_path = Path(units_tsv).expanduser().resolve()
    checklist_path = Path(checklist).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if out == units_path or out == units_path.parent or units_path.is_relative_to(out):
        raise ValueError("输出目录不能是输入文件本身、其所在目录或上级目录")
    if unit_kind == "auto":
        header = []
        with units_path.open("r", encoding="utf-8-sig") as handle:
            header = handle.readline().rstrip("\r\n").split("\t")
        unit_kind = "blocks" if "block_id" in header else "atoms"
    units = _unit_rows(units_path, unit_kind)
    if not units:
        raise ValueError("没有可用单元（blocks/atoms 为空）")
    items, is_exam = _load_checklist(checklist_path)
    tex_lines: list[tuple[str, str]] = []
    if tex_dir:
        import check_coverage
        tex_path = Path(tex_dir).expanduser().resolve()
        if not tex_path.exists():
            raise ValueError(f"成稿目录不存在：{tex_path}")
        for tex_file in sorted(tex_path.rglob("*.tex")):
            try:
                lines = tex_file.read_text(encoding="utf-8").splitlines()
            except Exception:
                continue
            start = 0
            if tex_file.name == "main.tex" and any("\\begin{document}" in ln for ln in lines):
                start = next(i for i, ln in enumerate(lines) if "\\begin{document}" in ln)
            for i in range(start, len(lines)):
                clean = check_coverage._strip_comment(lines[i])
                if clean.strip():
                    loc = f"{tex_file.relative_to(tex_path).as_posix()}:{i + 1}"
                    tex_lines.append((loc, clean.casefold()))

    matched_ids: set[str] = set()
    closure_rows: list[dict] = []
    for item in items:
        matched: list[dict] = []
        for unit in units:
            if any(k.casefold() in unit["haystack"] for k in item["keywords"]):
                matched.append(unit)
                matched_ids.add(unit["unit_id"])
        source_covered = 1 if matched else 0
        delivered: str = ""
        delivered_locs: list[str] = []
        if tex_dir:
            for loc, line in tex_lines:
                if any(k.casefold() in line for k in item["keywords"]):
                    delivered_locs.append(loc)
                    if len(delivered_locs) >= 5:
                        break
            delivered = "1" if delivered_locs else "0"
        if not source_covered:
            status = "missing_in_source"
        elif tex_dir and delivered == "0":
            status = "not_delivered"
        elif tex_dir and delivered == "1":
            status = "delivered"
        else:
            status = "source_matched"
        closure_rows.append({
            "item": item["item"], "type": item["type"], "points": item["points"],
            "keywords": "|".join(item["keywords"]),
            "source_covered": source_covered, "delivered": delivered,
            "delivered_locs": ";".join(delivered_locs),
            "matched_count": len(matched),
            "matched_unit_ids": ";".join(u["unit_id"] for u in matched),
            "matched_locs": ";".join(dict.fromkeys(u["locator"] for u in matched))[:300],
            "status": status,
        })
    unmapped_rows = [{
        "unit_id": u["unit_id"], "source": u["source"], "slide": u["slide"],
        "locator": u["locator"], "role_or_kind": u["role_or_kind"], "chars": u["chars"],
        "review_bucket": u["review_bucket"], "title_preview": u["title_preview"],
    } for u in units if u["unit_id"] not in matched_ids]

    out.mkdir(parents=True, exist_ok=True)
    def write(name: str, cols: list[str], rows: list[dict]) -> None:
        lines = ["\t".join(cols)]
        for row in rows:
            lines.append("\t".join(_clean(row.get(c, "")) for c in cols))
        (out / name).write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    write("closure.tsv", CLOSURE_COLS, closure_rows)
    write("unmapped_units.tsv", UNMAPPED_COLS, unmapped_rows)

    by_status = dict(Counter(r["status"] for r in closure_rows))
    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "units_tsv": str(units_path), "unit_kind": unit_kind,
        "checklist": str(checklist_path), "checklist_kind": "exam" if is_exam else "scope",
        "tex_dir": str(Path(tex_dir).expanduser().resolve()) if tex_dir else "",
        "items": len(closure_rows), "units": len(units),
        "matched_units": len(matched_ids), "unmapped_units": len(unmapped_rows),
        "by_status": by_status,
        "pass": by_status.get("missing_in_source", 0) == 0
                and by_status.get("not_delivered", 0) == 0,
        "limitations": [
            "关键词子串匹配是低召回基线：同义表述、公式与图表符号可能漏配，需结合清单关键词质量复核",
            "matched_count 只表示关键词命中，不代表成稿论证充分或答案正确",
            "unmapped_units 是范围外候选提示，不等于无用或可删除",
        ],
    }
    (out / "closure_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="块级候选与范围/题目清单的覆盖闭环")
    parser.add_argument("--blocks", default=None, help="blockify.py 输出的 blocks.tsv")
    parser.add_argument("--atoms", default=None, help="atomize.py 输出的 atoms.tsv")
    parser.add_argument("--checklist", required=True, help="scope.tsv 或 exam_questions.tsv")
    parser.add_argument("--tex-dir", default=None, help="成稿 tex 目录（可选；提供则检查交付覆盖）")
    parser.add_argument("--out", default="closure_out", help="输出目录")
    args = parser.parse_args()
    units_path = args.blocks or args.atoms
    if not units_path:
        print("[ERROR] 需要 --blocks 或 --atoms")
        return 2
    try:
        summary = trace(units_path, args.checklist, args.out,
                        unit_kind="blocks" if args.blocks else "atoms", tex_dir=args.tex_dir)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(f"已写入 {Path(args.out).resolve()} ：closure.tsv / unmapped_units.tsv / closure_summary.json")
    print(f"清单 {summary['items']} 条；命中源单元 {summary['matched_units']}/{summary['units']}；"
          f"未映射 {summary['unmapped_units']}")
    print(f"状态：{summary['by_status']}")
    for item in summary.get("limitations", []):
        print(f"[边界] {item}")
    return 0 if summary["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
