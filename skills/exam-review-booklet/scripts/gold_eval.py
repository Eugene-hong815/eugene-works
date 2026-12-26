#!/usr/bin/env python3
"""小样本金标校准：用人工自标的关键词检查块级/原子候选是否召回。

gold.tsv 列：source（可空或写 deck 名片段）、slide、concept、phrases（| 分隔）、note
输出 gold_eval.tsv、gold_summary.json；只衡量关键词召回，不衡量答案正确性。

用法：
  python gold_eval.py --gold gold.tsv --blocks blocks/blocks.tsv --atoms atoms/atoms.tsv --out gold_eval_out
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

EVAL_COLS = [
    "source", "slide", "concept", "phrases", "block_hit", "atom_hit",
    "block_ids", "atom_count", "atom_ids", "note",
]
PUNCT_RE = re.compile(r"[\s，。；：、！？,.!?;:()（）\[\]【】「」『』“”\"'’‘·—\-_/\\]+")
LOC_SLIDE_RE = re.compile(r"(?:slide|page)\s+(\d+)")


def _clean(value: object) -> str:
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _norm(text: str) -> str:
    return PUNCT_RE.sub("", str(text)).casefold()


def _load_tsv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        raise ValueError(f"文件不存在：{path}")
    rows: list[dict[str, str]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        header = handle.readline().rstrip("\r\n").split("\t")
        for raw in handle:
            if not raw.strip() or raw.lstrip().startswith("#"):
                continue
            vals = raw.rstrip("\r\n").split("\t")
            rows.append({name.strip(): (vals[i] if i < len(vals) else "") for i, name in enumerate(header)})
    return rows


def _slide_source_match(source_filter: str, row: dict[str, str]) -> bool:
    if not source_filter:
        return True
    needle = source_filter.casefold()
    return needle in str(row.get("source", "")).casefold() or needle in str(row.get("audit_source", "")).casefold()


def _load_gold(path: Path) -> list[dict]:
    raw = _load_tsv(path)
    if not raw:
        raise ValueError("gold.tsv 为空")
    required = {"slide", "concept", "phrases"}
    if not required <= set(raw[0]):
        raise ValueError("gold.tsv 需要列：source(可选)、slide、concept、phrases")
    items = []
    for no, row in enumerate(raw, start=2):
        try:
            slide = int(str(row.get("slide", "")).strip())
        except ValueError:
            raise ValueError(f"gold.tsv 第 {no} 行 slide 不是数字")
        phrases = [p.strip() for p in str(row.get("phrases", "")).split("|") if p.strip()]
        if not phrases:
            raise ValueError(f"gold.tsv 第 {no} 行 phrases 为空")
        items.append({
            "source": str(row.get("source", "")).strip(), "slide": slide,
            "concept": str(row.get("concept", "")).strip() or f"slide {slide}",
            "phrases": phrases, "note": str(row.get("note", "")).strip(),
        })
    return items


def _hit_phrases(phrases: list[str], haystack: str) -> list[str]:
    norm = _norm(haystack)
    return [p for p in phrases if _norm(p) and _norm(p) in norm]


def evaluate(gold: str | Path, blocks: str | Path, out_dir: str | Path,
             atoms: str | Path | None = None) -> dict:
    gold_path = Path(gold).expanduser().resolve()
    blocks_path = Path(blocks).expanduser().resolve()
    atoms_path = Path(atoms).expanduser().resolve() if atoms else None
    out = Path(out_dir).expanduser().resolve()
    for p in [gold_path, blocks_path] + ([atoms_path] if atoms_path else []):
        if out == p or out == p.parent or p.is_relative_to(out):
            raise ValueError("输出目录不能是输入文件本身、其所在目录或上级目录")
    items = _load_gold(gold_path)
    block_rows = _load_tsv(blocks_path)
    if not block_rows:
        raise ValueError("blocks.tsv 为空")
    atom_rows = _load_tsv(atoms_path) if atoms_path else []
    atom_available = atoms_path is not None

    blocks_by_slide: dict[int, list[dict[str, str]]] = {}
    for row in block_rows:
        try:
            slide = int(str(row.get("slide", "")).strip())
        except ValueError:
            continue
        blocks_by_slide.setdefault(slide, []).append(row)
    atoms_by_slide: dict[int, list[dict[str, str]]] = {}
    for row in atom_rows:
        match = LOC_SLIDE_RE.search(str(row.get("locator", "")))
        if not match:
            continue
        atoms_by_slide.setdefault(int(match.group(1)), []).append(row)

    eval_rows: list[dict] = []
    slide_groups: dict[tuple[str, int], list[dict]] = {}
    for item in items:
        cand_blocks = [b for b in blocks_by_slide.get(item["slide"], [])
                       if _slide_source_match(item["source"], b)]
        matched_blocks = []
        for block in cand_blocks:
            haystack = f"{block.get('title', '')} {block.get('text', '')}"
            if _hit_phrases(item["phrases"], haystack):
                matched_blocks.append(block)
        cand_atoms = [a for a in atoms_by_slide.get(item["slide"], [])
                      if _slide_source_match(item["source"], a)]
        matched_atoms = []
        for atom in cand_atoms:
            if _hit_phrases(item["phrases"], str(atom.get("text", ""))):
                matched_atoms.append(atom)
        block_hit = 1 if matched_blocks else 0
        atom_hit = 1 if matched_atoms else 0
        row = {
            "source": item["source"], "slide": item["slide"], "concept": item["concept"],
            "phrases": "|".join(item["phrases"]), "block_hit": block_hit,
            "atom_hit": atom_hit if atom_available else "",
            "block_ids": ";".join(str(b.get("block_id", "")) for b in matched_blocks),
            "atom_count": len(matched_atoms) if atom_available else "",
            "atom_ids": ";".join(str(a.get("atom_id", "")) for a in matched_atoms[:8]),
            "note": item["note"],
        }
        eval_rows.append(row)
        slide_groups.setdefault((item["source"], item["slide"]), []).append(row)

    total = len(eval_rows)
    block_hits = sum(int(r["block_hit"]) for r in eval_rows)
    atom_hits = sum(int(r["atom_hit"]) for r in eval_rows if r["atom_hit"] != "")
    slide_stats = []
    for (src, slide), rows in sorted(slide_groups.items(), key=lambda kv: (kv[0][0], kv[0][1])):
        hit = sum(int(r["block_hit"]) for r in rows)
        slide_stats.append({"source": src, "slide": slide, "items": len(rows), "block_hits": hit,
                            "all_hit": hit == len(rows)})
    misses = [{"source": r["source"], "slide": r["slide"], "concept": r["concept"],
               "phrases": r["phrases"]} for r in eval_rows if not r["block_hit"]]
    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "gold": str(gold_path), "blocks": str(blocks_path),
        "atoms": str(atoms_path) if atoms_path else "",
        "items": total, "slides": len(slide_stats),
        "block_hits": block_hits, "block_recall": round(block_hits / total, 4) if total else 0.0,
        "atom_hits": atom_hits if atom_available else None,
        "atom_recall": round(atom_hits / total, 4) if atom_available and total else None,
        "slides_all_hit": sum(1 for s in slide_stats if s["all_hit"]),
        "by_slide": slide_stats, "misses": misses,
        "pass": block_hits == total,
        "limitations": [
            "关键词子串/短语匹配为召回代理；未测人工判断的精确率与答案正确性",
            "金标为自标小样本，不是独立专家金标；结果只用于发现漏召回与回归",
            "同义表述、公式符号与跨页汇总可能漏配，misses 需人工核对是否为真漏",
        ],
    }
    out.mkdir(parents=True, exist_ok=True)
    lines = ["\t".join(EVAL_COLS)]
    for row in eval_rows:
        lines.append("\t".join(_clean(row.get(c, "")) for c in EVAL_COLS))
    (out / "gold_eval.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    (out / "gold_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="小样本金标召回校准（块/原子）")
    parser.add_argument("--gold", required=True, help="gold.tsv：source/slide/concept/phrases")
    parser.add_argument("--blocks", required=True, help="blockify.py 输出的 blocks.tsv")
    parser.add_argument("--atoms", default=None, help="可选 atoms.tsv")
    parser.add_argument("--out", default="gold_eval_out", help="输出目录")
    args = parser.parse_args()
    try:
        summary = evaluate(args.gold, args.blocks, args.out, atoms=args.atoms)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(f"已写入 {Path(args.out).resolve()} ：gold_eval.tsv / gold_summary.json")
    print(f"金标 {summary['items']} 条 / {summary['slides']} 页；块命中 {summary['block_hits']} "
          f"({summary['block_recall']:.0%})，叶子页全命中 {summary['slides_all_hit']}/{summary['slides']}")
    if summary["atom_recall"] is not None:
        print(f"原子命中 {summary['atom_hits']} ({summary['atom_recall']:.0%})")
    for miss in summary["misses"][:8]:
        print(f"[漏配] slide {miss['slide']} {miss['concept']} ({miss['phrases']})")
    print("[边界] 自标小样本召回校准，不是专家金标或准确率证明。")
    return 0 if summary["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
