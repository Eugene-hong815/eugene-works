#!/usr/bin/env python3
"""把 atoms.tsv 聚合为块级考点候选（blocks.tsv / slide_blocks.tsv）。

不判定必考、不删原子；把同一页的碎片原子归并成可核查的“块”，按页面风险、
重复候选与版式角色给出 review_bucket / needs_review，供人工抽读与下游覆盖核对。

用法：
  python blockify.py --atoms atoms.tsv --slides-tsv audit/slides.tsv --out blocks_out
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

BLOCK_COLS = [
    "block_id", "parent_id", "source", "audit_source", "slide", "block_order",
    "locator", "title", "role_hint", "review_bucket", "atom_count", "atom_ids",
    "kinds", "chars", "signals", "needs_review", "review_reason", "text",
]
SLIDE_COLS = [
    "slide_block_id", "source", "audit_source", "slide", "locator", "title",
    "layout_guess", "flags", "atom_count", "block_count", "block_ids",
    "dropped_atoms", "chars", "signals", "needs_review", "review_reason",
]
RISK_FLAGS = ["no_text", "image_only", "scan_risk", "formula_risk",
              "smartart_needs_render", "chart_visual"]
RISK_LAYOUTS = {"formula", "chart", "image_only"}
LOC_RE = re.compile(r"^(slide|page)\s+(\d+)\s*/")
RAW_SUFFIX_RE = re.compile(r"__(pptx|pptm|pdf|docx|md|txt)$", re.IGNORECASE)
FLAGS_RE = re.compile(r"(?:^|;)flags=(.*)$")


def _clean(value: object) -> str:
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _load_tsv(path: Path) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        header = handle.readline().rstrip("\r\n").split("\t")
        for raw in handle:
            if not raw.strip():
                continue
            vals = raw.rstrip("\r\n").split("\t")
            rows.append({name: (vals[i] if i < len(vals) else "") for i, name in enumerate(header)})
    return rows


def _write_tsv(path: Path, cols: list[str], rows: list[dict]) -> None:
    lines = ["\t".join(cols)]
    for row in rows:
        lines.append("\t".join(_clean(row.get(c, "")) for c in cols))
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def _src_key(source: str) -> str:
    stem = re.sub(r"[^\w\u4e00-\u9fff-]+", "_", Path(source).stem).strip("_")[:24] or "src"
    return f"{stem}-{hashlib.sha1(source.encode('utf-8')).hexdigest()[:5]}"


def _unit_slide(atom: dict[str, str]) -> tuple[str, int]:
    match = LOC_RE.match(str(atom.get("locator", "")).strip())
    if match:
        return match.group(1), int(match.group(2))
    return "text", 0


def _parse_signals(sig: str) -> tuple[str, set[str]]:
    layout = ""
    m = re.search(r"layout=([^;]*)", sig or "")
    if m:
        layout = m.group(1).strip()
    flags: set[str] = set()
    m = FLAGS_RE.search(sig or "")
    if m:
        flags = {x.strip() for x in m.group(1).split(";") if x.strip()}
    return layout, flags


def _raw_stem_hint(source: str) -> tuple[str, str]:
    stem = Path(source).stem
    match = RAW_SUFFIX_RE.search(stem)
    if match:
        return stem[:match.start()], match.group(1).lower()
    return stem, ""


def _resolve_audit(atom_source: str, audit_sources: list[str]) -> str:
    base, hint = _raw_stem_hint(atom_source)
    cands = []
    for src in audit_sources:
        if Path(src).stem.casefold() != base.casefold():
            continue
        ext = Path(src).suffix.lower().lstrip(".")
        if hint and ext != hint:
            continue
        cands.append(src)
    return cands[0] if len(cands) == 1 else ""


def _audit_maps(rows: list[dict[str, str]]):
    by_key: dict[tuple[str, int], dict[str, str]] = {}
    sources: list[str] = []
    for row in rows:
        src = row.get("source", "")
        if src and src not in sources:
            sources.append(src)
        try:
            slide = int(str(row.get("slide", "0")).strip())
        except ValueError:
            continue
        by_key[(src, slide)] = row
    return by_key, sources


def _segments(atoms: list[dict[str, str]]) -> list[list[dict[str, str]]]:
    segments: list[list[dict[str, str]]] = []
    cur: list[dict[str, str]] = []
    for atom in atoms:
        kind = atom.get("kind", "")
        starts = False
        if cur:
            if kind in {"heading", "question"}:
                starts = True
            elif kind in {"term", "rule", "formula"}:
                if len(cur) >= 2 or any(
                        len(x.get("text", "")) >= 8 and x.get("kind") not in {"number"}
                        for x in cur):
                    starts = True
            elif kind == "table_row":
                if len(cur) >= 2 and any(x.get("kind") != "table_row" for x in cur):
                    starts = True
        if starts:
            segments.append(cur)
            cur = []
        cur.append(atom)
    if cur:
        segments.append(cur)
    return segments


def _role(layout: str, title: str, kinds: Counter, has_question: bool) -> str:
    if layout in {"cover", "section", "objectives", "summary"}:
        return layout
    if layout in {"formula", "chart"} or kinds.get("formula"):
        return "formula"
    if layout == "image_only":
        return "visual"
    if layout == "case" or has_question:
        return "case"
    if layout == "table" or kinds.get("table_row", 0) >= 1:
        return "table"
    if kinds.get("term") or kinds.get("rule") or any(
            w in title for w in ("定义", "概念", "含义", "特征", "原则", "功能", "作用", "分类")):
        return "definition"
    return "concept"


def _kinds_text(kinds: Counter) -> str:
    return ";".join(f"{k}:{v}" for k, v in sorted(kinds.items(), key=lambda x: (-x[1], x[0])))


def blockify(atoms_tsv: str | Path, out_dir: str | Path,
             slides_tsv: str | Path | None = None) -> dict:
    atoms_path = Path(atoms_tsv).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not atoms_path.exists():
        raise ValueError(f"atoms 文件不存在：{atoms_path}")
    if out == atoms_path or out == atoms_path.parent or atoms_path.is_relative_to(out):
        raise ValueError("输出目录不能是 atoms 文件本身、其所在目录或上级目录")
    atoms = _load_tsv(atoms_path)
    if not atoms:
        raise ValueError("atoms.tsv 为空")

    audit_rows: list[dict[str, str]] = []
    if slides_tsv:
        tsv_path = Path(slides_tsv).expanduser().resolve()
        if not tsv_path.exists():
            raise ValueError(f"slides.tsv 不存在：{tsv_path}")
        audit_rows = _load_tsv(tsv_path)
    audit_by_key, audit_sources = _audit_maps(audit_rows)

    groups: dict[tuple[str, str, int], list[dict[str, str]]] = defaultdict(list)
    order: list[tuple[str, str, int]] = []
    for atom in atoms:
        unit, slide = _unit_slide(atom)
        key = (atom.get("source", ""), unit, slide)
        if key not in groups:
            order.append(key)
        groups[key].append(atom)

    source_audit: dict[str, str] = {}
    warnings: list[str] = []
    for source in sorted({k[0] for k in order}):
        resolved = _resolve_audit(source, audit_sources) if audit_sources else ""
        source_audit[source] = resolved
        if audit_rows and not resolved:
            base = _raw_stem_hint(source)[0]
            if any(Path(s).stem.casefold() == base.casefold() for s in audit_sources):
                warnings.append(f"{source}: 同名多格式审计来源不唯一，未并入 audit 行，仅用原子内信号")
            else:
                warnings.append(f"{source}: 审计中没有匹配来源，按原子内信号聚合")

    audit_keys: set[tuple[str, int]] = set()
    slide_rows: list[dict] = []
    block_rows: list[dict] = []
    seen_slide_ids: set[str] = set()
    audit_only_added = 0

    for source, unit, slide in order:
        audit_source = source_audit.get(source, "")
        audit_row = audit_by_key.get((audit_source, slide)) if audit_source else None
        if audit_row:
            audit_keys.add((audit_source, slide))
        prefix = "s" if unit == "slide" else ("p" if unit == "page" else "t")
        base_id = f"{_src_key(source)}-{prefix}{slide:03d}"
        slide_block_id = base_id
        suffix_no = 2
        while slide_block_id in seen_slide_ids:
            slide_block_id = f"{base_id}-{suffix_no}"
            suffix_no += 1
        seen_slide_ids.add(slide_block_id)
        slide_atoms = groups[(source, unit, slide)]
        first_sig = next((a.get("slide_signals", "") for a in slide_atoms if a.get("slide_signals")), "")
        layout, sig_flags = _parse_signals(first_sig)
        flags: set[str] = set(sig_flags)
        if audit_row:
            layout = audit_row.get("layout_guess", "") or layout
            flags |= {x.strip() for x in str(audit_row.get("flags", "")).split(";") if x.strip()}
            title = _clean(audit_row.get("title", ""))[:120]
        else:
            title = ""
        if not title:
            title = _clean(slide_atoms[0].get("text", ""))[:120] if slide_atoms else ""
        signals = first_sig
        if audit_row and not signals:
            parts = [p for p in (audit_row.get("signals", ""),) if p]
            if layout:
                parts.append(f"layout={layout}")
            if flags:
                parts.append("flags=" + ";".join(sorted(flags)))
            signals = ";".join(parts)

        kept: list[dict[str, str]] = []
        dropped = 0
        for atom in slide_atoms:
            if atom.get("decision", "") == "drop_candidate":
                dropped += 1
            else:
                kept.append(atom)
        segments = _segments(kept)
        block_ids: list[str] = []
        slide_chars = 0
        for order_no, segment in enumerate(segments, start=1):
            kinds = Counter(a.get("kind", "") for a in segment)
            merge_count = sum(1 for a in segment if a.get("decision") == "merge_candidate")
            has_question = bool(kinds.get("question"))
            role = _role(layout, title, kinds, has_question)
            seg_text = " ⏎ ".join(_clean(a.get("text", "")) for a in segment)
            chars = sum(len(_clean(a.get("text", ""))) for a in segment)
            slide_chars += chars
            reasons: list[str] = []
            risk_flags = [f for f in RISK_FLAGS if f in flags]
            if not kept:
                reasons.append("no_atoms")
            if "no_text" in flags:
                reasons.append("no_text")
            if risk_flags:
                reasons.append("flags=" + ",".join(risk_flags))
            if layout in RISK_LAYOUTS:
                reasons.append("layout=" + layout)
            if merge_count:
                reasons.append(f"merge_candidate={merge_count}")
            if audit_rows and not audit_row:
                reasons.append("audit_missing")
            if not kept:
                bucket = "empty_visual"
            elif risk_flags or layout in RISK_LAYOUTS:
                bucket = "visual_first"
            elif role in {"cover", "section"}:
                bucket = "nav"
            elif merge_count:
                bucket = "merge_check"
            elif role in {"summary", "objectives"}:
                bucket = "support"
            elif role == "case":
                bucket = "apply"
            else:
                bucket = "core"
            needs_review = int(bool(reasons))
            block_id = f"{slide_block_id}-b{order_no:02d}"
            block_ids.append(block_id)
            first_atom = segment[0]
            block_rows.append({
                "block_id": block_id, "parent_id": slide_block_id,
                "source": source, "audit_source": audit_source, "slide": slide,
                "block_order": order_no, "locator": first_atom.get("locator", ""),
                "title": _clean(first_atom.get("text", ""))[:100] or title,
                "role_hint": role, "review_bucket": bucket,
                "atom_count": len(segment),
                "atom_ids": ";".join(a.get("atom_id", "") for a in segment),
                "kinds": _kinds_text(kinds), "chars": chars,
                "signals": first_sig, "needs_review": needs_review,
                "review_reason": ";".join(dict.fromkeys(reasons)), "text": seg_text,
            })
        slide_reasons: list[str] = []
        risk_flags = [f for f in RISK_FLAGS if f in flags]
        if not kept:
            slide_reasons.append("no_atoms")
        if "no_text" in flags:
            slide_reasons.append("no_text")
        if risk_flags:
            slide_reasons.append("flags=" + ",".join(risk_flags))
        if layout in RISK_LAYOUTS:
            slide_reasons.append("layout=" + layout)
        if audit_rows and not audit_row:
            slide_reasons.append("audit_missing")
        slide_rows.append({
            "slide_block_id": slide_block_id, "source": source,
            "audit_source": audit_source, "slide": slide, "locator": f"{unit} {slide}",
            "title": title, "layout_guess": layout, "flags": ";".join(sorted(flags)),
            "atom_count": len(kept), "block_count": len(segments),
            "block_ids": ";".join(block_ids), "dropped_atoms": dropped,
            "chars": slide_chars, "signals": signals,
            "needs_review": int(bool(slide_reasons)),
            "review_reason": ";".join(dict.fromkeys(slide_reasons)),
        })

    # 审计中有、原子中没有的页（例如空文本/纯图页），补为待渲染核查的页级块
    audit_to_raw = {src: raw for raw, src in source_audit.items() if src}
    ambiguous_bases = {
        _raw_stem_hint(k[0])[0].casefold()
        for k in order
        if audit_rows and not source_audit.get(k[0], "")
        and any(Path(s).stem.casefold() == _raw_stem_hint(k[0])[0].casefold() for s in audit_sources)
    }
    audit_ambiguous_sources = {
        s for s in audit_sources if Path(s).stem.casefold() in ambiguous_bases
    }
    for audit_source in audit_sources:
        if audit_source in audit_ambiguous_sources:
            continue
        raw_source = audit_to_raw.get(audit_source, audit_source)
        for row in [r for r in audit_rows if r.get("source") == audit_source]:
            try:
                slide = int(str(row.get("slide", "0")).strip())
            except ValueError:
                continue
            if (audit_source, slide) in audit_keys:
                continue
            layout = row.get("layout_guess", "")
            flags = {x.strip() for x in str(row.get("flags", "")).split(";") if x.strip()}
            risk_flags = [f for f in RISK_FLAGS if f in flags]
            reasons = ["no_atoms"]
            if "no_text" in flags:
                reasons.append("no_text")
            if risk_flags:
                reasons.append("flags=" + ",".join(risk_flags))
            if layout in RISK_LAYOUTS:
                reasons.append("layout=" + layout)
            prefix = "p" if audit_source.lower().endswith(".pdf") else "s"
            base_id = f"{_src_key(raw_source)}-{prefix}{slide:03d}"
            slide_block_id = base_id
            suffix_no = 2
            while slide_block_id in seen_slide_ids:
                slide_block_id = f"{base_id}-{suffix_no}"
                suffix_no += 1
            seen_slide_ids.add(slide_block_id)
            signals = row.get("signals", "")
            slide_rows.append({
                "slide_block_id": slide_block_id, "source": raw_source,
                "audit_source": audit_source, "slide": slide,
                "locator": f"{'page' if audit_source.lower().endswith('.pdf') else 'slide'} {slide}",
                "title": _clean(row.get("title", ""))[:120], "layout_guess": layout,
                "flags": ";".join(sorted(flags)), "atom_count": 0, "block_count": 0,
                "block_ids": "", "dropped_atoms": 0, "chars": 0, "signals": signals,
                "needs_review": int(bool(reasons)),
                "review_reason": ";".join(dict.fromkeys(reasons)),
            })
            audit_only_added += 1

    slide_rows.sort(key=lambda r: (str(r["source"]).casefold(), int(r["slide"])))
    block_rows.sort(key=lambda r: (str(r["source"]).casefold(), int(r["slide"]), int(r["block_order"])))
    out.mkdir(parents=True, exist_ok=True)
    _write_tsv(out / "blocks.tsv", BLOCK_COLS, block_rows)
    _write_tsv(out / "slide_blocks.tsv", SLIDE_COLS, slide_rows)
    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "atoms_tsv": str(atoms_path), "slides_tsv": str(slides_tsv) if slides_tsv else "",
        "out": str(out), "slides": len(slide_rows), "blocks": len(block_rows),
        "atoms": len(atoms), "atoms_in_blocks": sum(int(r["atom_count"]) for r in slide_rows),
        "dropped_atoms": sum(int(r["dropped_atoms"]) for r in slide_rows),
        "audit_only_slides": audit_only_added,
        "blocks_needing_review": sum(int(r["needs_review"]) for r in block_rows),
        "slides_needing_review": sum(int(r["needs_review"]) for r in slide_rows),
        "by_role": dict(Counter(r["role_hint"] for r in block_rows)),
        "by_bucket": dict(Counter(r["review_bucket"] for r in block_rows)),
        "warnings": warnings,
        "limitations": [
            "块级聚合是规则候选（页内按 heading/term/question/formula/table 边界切分），不等于官方考点",
            "needs_review 仅指向需目视/合并/补页风险，不改变原子的证据等级",
            "不自动删除或改写 atoms；drop_candidate 只在统计中计数",
        ],
    }
    (out / "block_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"summary": summary, "blocks": block_rows, "slides": slide_rows}


def main() -> int:
    parser = argparse.ArgumentParser(description="把 atoms.tsv 聚合为块级考点候选")
    parser.add_argument("--atoms", required=True, help="atomize.py 输出的 atoms.tsv")
    parser.add_argument("--slides-tsv", default=None, help="slide_audit.py 输出的 slides.tsv（可选）")
    parser.add_argument("--out", default="blocks_out", help="输出目录")
    args = parser.parse_args()
    try:
        result = blockify(args.atoms, args.out, slides_tsv=args.slides_tsv)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    s = result["summary"]
    print(f"已写入 {Path(args.out).resolve()} ：slides {s['slides']} 页 → blocks {s['blocks']} 块")
    print(f"原子 {s['atoms_in_blocks']} 条入块；需人工复核：块 {s['blocks_needing_review']} / 页 {s['slides_needing_review']}")
    print(f"角色：{s['by_role']}")
    print(f"复核桶：{s['by_bucket']}")
    for warn in s["warnings"]:
        print(f"[提示] {warn}")
    print("[边界] 块级聚合只是规则候选，不替代老师范围、真题与目视核对。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
