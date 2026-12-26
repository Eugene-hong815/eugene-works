#!/usr/bin/env python3
"""资料原子化的章节/板块结构与横纵对比层。

输入：atoms.tsv、blocks.tsv，可选 slide_blocks.tsv、materials.tsv、structure.tsv、blueprint.tsv。
输出：materials_map.tsv、chapter_blocks.tsv、atom_places.tsv、compare_blocks.tsv、
      compare_items.tsv、compare_matrix.tsv、compare_summary.json、compare_report.txt。

定位：全部是候选对比块/定位层，不判定必考、不替代人工核对、不自动改写材料。

用法：
  python crossmap.py --atoms atoms.tsv --blocks blocks.tsv --out cross_out \
    --materials materials.tsv --structure structure.tsv --blueprint blueprint.tsv
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import crossmap_core as core  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

MATERIAL_COLS = ["material_id", "subject", "title", "role", "priority", "sources", "note", "blocks", "content_blocks", "atoms", "chapters", "sections"]
BLOCK_COLS = [
    "material_id", "subject", "material_title", "material_role", "priority",
    "source", "slide", "block_order", "block_id", "locator", "block_title",
    "role_hint", "review_bucket", "chapter_order", "chapter", "section_order", "section",
    "dimension", "depth_level", "depth_label", "topics", "atom_count", "atom_ids",
    "chars", "structure_source", "structure_confidence", "block_class", "text",
]
ATOM_COLS = [
    "atom_id", "material_id", "subject", "material_title", "source", "locator", "kind",
    "block_id", "chapter", "section", "dimension", "depth_level", "decision", "text",
]
COMPARE_COLS = [
    "compare_id", "axis", "scope", "anchor_type", "anchor", "dimension", "title", "basis",
    "item_count", "side_count", "items", "side_profile", "shared_terms", "conflict_flag",
    "conflict_detail", "gap_hint", "suggested_use", "confidence", "review",
    "source_materials", "source_blocks",
]
ITEM_COLS = [
    "compare_id", "item_order", "side_label", "material_id", "material_title", "material_role",
    "priority", "chapter", "section", "block_id", "dimension", "depth_level", "locator",
    "summary", "atom_ids",
]
MATRIX_COLS = [
    "matrix_kind", "row_key", "row_label", "col_key", "col_label", "block_count",
    "atom_count", "dimensions", "sample_block_ids", "status",
]
NUM_RE = re.compile(r"(\d+(?:\.\d+)?)\s*(%|％|万元|亿元|元|年|月|日|天|个|人|次|倍|课时|学分|分)")
SCOPE_ORDER = {"跨资料": 1, "章内板块": 2, "跨章板块": 3, "章内递进": 4, "跨章递进": 5}


def _load_tsv(path: str | Path) -> list[dict]:
    p = Path(path).expanduser().resolve()
    if not p.exists():
        raise ValueError(f"文件不存在：{p}")
    rows: list[dict] = []
    with p.open("r", encoding="utf-8-sig", newline="") as f:
        header = f.readline().rstrip("\r\n").split("\t")
        for raw in f:
            if not raw.strip() or raw.startswith("#"):
                continue
            vals = raw.rstrip("\r\n").split("\t")
            rows.append({h: (vals[i] if i < len(vals) else "") for i, h in enumerate(header)})
    return rows


def _write_tsv(path: Path, cols: list[str], rows: list[dict]) -> None:
    lines = ["\t".join(cols)]
    for row in rows:
        lines.append("\t".join(re.sub(r"[\t\r\n\v\f]+", " ", str(row.get(c, ""))).strip() for c in cols))
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def _to_int(v: object, default: int = 0) -> int:
    try:
        return int(str(v).strip())
    except (TypeError, ValueError):
        return default


def _select(items: list[dict], limit: int = 3, distinct_dim: bool = True) -> list[dict]:
    ordered = sorted(items, key=lambda b: (b["depth_level"], b["chapter_order"], b["section_order"],
                                           b["block_order"], b["block_id"]))
    if not distinct_dim:
        return ordered[:limit]
    out, seen = [], set()
    for b in ordered:
        if b["dimension"] not in seen:
            seen.add(b["dimension"])
            out.append(b)
        if len(out) >= limit:
            break
    for b in ordered:
        if len(out) >= limit:
            break
        if b not in out:
            out.append(b)
    return out[:limit]


def _num_units(text: str) -> dict[str, set[str]]:
    out: dict[str, set[str]] = defaultdict(set)
    for m in NUM_RE.finditer(str(text or "")):
        val = m.group(1).rstrip("0").rstrip(".") if "." in m.group(1) else m.group(1)
        unit = "%" if m.group(2) == "％" else m.group(2)
        out[unit].add(val)
    return out


def _conflict(items: list[dict]) -> tuple[bool, str]:
    maps = [_num_units(b.get("haystack", "")) for b in items]
    if len(maps) < 2:
        return False, ""
    common = set.intersection(*(set(m) for m in maps)) if maps else set()
    details = []
    for unit in sorted(common):
        sets = [m.get(unit, set()) for m in maps]
        if any(sets) and len(set().union(*sets)) > 1:
            parts = []
            for b, s in zip(items, sets):
                label = b.get("material_title") or b["material_id"]
                parts.append(f"{label}={','.join(sorted(s)) or '无'}{unit}")
            details.append(f"{unit}：" + "；".join(parts))
    return bool(details), "；".join(details[:2])


def _side_label(b: dict, scope: str) -> str:
    if scope == "跨资料":
        return f"{b['material_title']}({b['material_role']})"
    if scope in ("章内板块", "章内递进"):
        return b.get("section") or b.get("block_title") or b["block_id"]
    if scope in ("跨章板块", "跨章递进"):
        return b.get("chapter") or b["block_id"]
    return b["material_id"]


def build(atoms_tsv: str | Path, blocks_tsv: str | Path, out_dir: str | Path,
          slide_blocks_tsv: str | Path | None = None, materials_tsv: str | Path | None = None,
          structure_tsv: str | Path | None = None, blueprint_tsv: str | Path | None = None,
          subject: str = "本学科") -> dict:
    atoms_path = Path(atoms_tsv).expanduser().resolve()
    blocks_path = Path(blocks_tsv).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not atoms_path.exists() or not blocks_path.exists():
        raise ValueError("atoms.tsv 或 blocks.tsv 不存在")
    if out in (atoms_path, blocks_path) or (out.exists() and not out.is_dir()):
        raise ValueError("输出路径必须是目录，且不能与 atoms/blocks 输入文件路径相同")
    atoms = _load_tsv(atoms_path)
    blocks = _load_tsv(blocks_path)
    if not blocks:
        raise ValueError("blocks.tsv 为空")
    for b in blocks:
        b["slide"] = _to_int(b.get("slide"))
        b["block_order"] = _to_int(b.get("block_order"), 1)
    slide_info: dict[tuple[str, int], dict] = {}
    if slide_blocks_tsv:
        for row in _load_tsv(slide_blocks_tsv):
            slide_info[(row.get("source", ""), _to_int(row.get("slide")))] = row
    sources = sorted({b.get("source", "") for b in blocks} | {a.get("source", "") for a in atoms})
    materials, source_map, warnings = core.load_materials(materials_tsv, sources, subject)
    rules, swarn = core.load_structure(structure_tsv, set(materials))
    warnings += swarn
    topics = core.load_blueprint_topics(blueprint_tsv)
    topic_by_id = {t["topic_id"]: t for t in topics}
    enriched, atom_places, struct_summary = core.enrich(
        blocks, atoms, slide_info, materials, source_map, rules, topics, warnings)
    content = [b for b in enriched if b["block_class"] == "content"]

    compares: list[dict] = []
    items_out: list[dict] = []
    seen_cmp: set[tuple] = set()

    def add(axis: str, scope: str, anchor_type: str, anchor: str, dimension: str,
            title: str, items: list[dict], basis: str, confidence: str,
            shared_terms: str = "", gap_hint: str = "") -> None:
        uniq, seen_ids = [], set()
        for b in items:
            if b["block_id"] not in seen_ids:
                seen_ids.add(b["block_id"])
                uniq.append(b)
        if len(uniq) < 2:
            return
        key = (axis, scope, anchor_type, anchor, dimension, tuple(sorted(x["block_id"] for x in uniq)))
        if key in seen_cmp:
            return
        seen_cmp.add(key)
        conflict, detail = _conflict(uniq)
        dims = sorted({b["dimension"] for b in uniq}, key=core.DIMENSION_ORDER.index)
        dim_val = dims[0] if len(dims) == 1 else "综合"
        side_map: dict[str, list[str]] = {}
        for b in uniq:
            side = _side_label(b, scope)
            dlab = core.DIMENSION_LABEL.get(b["dimension"], b["dimension"])
            if dlab not in side_map.setdefault(side, []):
                side_map[side].append(dlab)
        side_profile = "；".join(f"{s}[{'/'.join(ds)}]" for s, ds in side_map.items())[:300]
        use = {
            "跨资料": "对齐同一主题在不同资料中的表述；冲突时先核对口径，再按材料优先级引用",
            "章内板块": "把本章同一维度的不同板块排成对比表",
            "跨章板块": "把各章同类板块并排比较，检查口径是否一致",
            "章内递进": "按概念→特征→条件→公式→案例→综合的顺序做递进讲解，补缺口层",
            "跨章递进": "检查同一主题在不同章节的递进或口径变化，标出先修关系",
        }.get(scope, "人工复核后用于对比表")
        compares.append({
            "axis": axis, "scope": scope, "anchor_type": anchor_type, "anchor": anchor,
            "dimension": dim_val, "title": title, "basis": basis,
            "item_count": len(uniq), "side_count": len(side_map),
            "items": ";".join(b["block_id"] for b in uniq), "side_profile": side_profile,
            "shared_terms": shared_terms, "conflict_flag": 1 if conflict else 0,
            "conflict_detail": detail, "gap_hint": gap_hint, "suggested_use": use,
            "confidence": confidence, "review": "required" if conflict else "optional",
            "source_materials": ";".join(sorted({b["material_id"] for b in uniq})),
            "source_blocks": ";".join(b["block_id"] for b in uniq),
            "_axis": axis, "_scope": scope, "_blocks": uniq, "_sort": (
                0 if axis == "横向" else 1, SCOPE_ORDER.get(scope, 9), anchor_type, anchor,
                dimension, tuple(b["block_id"] for b in uniq)),
        })

    # 1) 横向·跨资料：章节标题跨材料对齐
    by_norm_chapter: dict[tuple[str, str], dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for b in content:
        if b["chapter"] not in ("（前置）", "（未分章）"):
            by_norm_chapter[(b["subject"], core.norm_label(b["chapter"]))][b["material_id"]].append(b)
    for (subj, nkey), matmap in sorted(by_norm_chapter.items()):
        if len(matmap) < 2:
            continue
        first = next(iter(matmap.values()))[0]
        chosen = []
        for mid in sorted(matmap):
            chosen += _select(matmap[mid], 2)
        add("横向", "跨资料", "chapter", first["chapter"], "综合",
            f"横向·跨资料｜章节：{first['chapter']}", chosen,
            f"同一学科（{subj}）不同资料的同名章节对齐", "medium")

    # 2) 横向·跨资料：蓝图主题跨材料对齐
    if topics:
        for tp in sorted(topics, key=lambda t: t["topic_id"]):
            matched = [b for b in content if tp["topic_id"] in b["_hits"]]
            by_mat: dict[str, list[dict]] = defaultdict(list)
            for b in matched:
                by_mat[b["material_id"]].append(b)
            if len(by_mat) < 2:
                continue
            chosen = []
            for mid in sorted(by_mat):
                chosen += _select(by_mat[mid], 2)
            tc = Counter()
            for b in chosen:
                for term in b["_hits"].get(tp["topic_id"], set()):
                    tc[term] += 1
            shared = "|".join(t for t, n in tc.items() if n >= 2)
            add("横向", "跨资料", "blueprint_topic", f"{tp['topic_id']} {tp['topic']}", "综合",
                f"横向·跨资料｜考点：{tp['topic']}", chosen,
                f"蓝图 {tp['topic_id']} 的 key_terms 命中不同资料", "high", shared)

    # 3) 横向·跨资料：无蓝图或补充——跨资料重复板块标题
    by_norm_title: dict[tuple[str, str], dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for b in content:
        n = core.norm_label(b["block_title"])
        if len(n) >= 2 and n not in core.GENERIC_TITLES:
            by_norm_title[(b["subject"], n)][b["material_id"]].append(b)
    title_cands = [(k, v) for k, v in by_norm_title.items() if len(v) >= 2]
    title_cands.sort(key=lambda kv: (-len(kv[1]), kv[0]))
    for (subj, nkey), matmap in title_cands[:30]:
        first = next(iter(matmap.values()))[0]
        chosen = []
        for mid in sorted(matmap):
            chosen += _select(matmap[mid], 1, distinct_dim=False)
        add("横向", "跨资料", "repeated_block_title", first["block_title"], "综合",
            f"横向·跨资料｜同名板块：{first['block_title']}", chosen,
            "不同资料中出现同名板块标题（规则候选，需人工确认是否同一主题）", "low")

    # 4) 横向·章内板块：同一章内按维度比较不同板块/节
    by_chapter_dim: dict[tuple[str, str, str, str], list[dict]] = defaultdict(list)
    for b in content:
        by_chapter_dim[(b["subject"], b["material_id"], b["chapter"], b["dimension"])].append(b)
    for (subj, mid, chap, dim), bs in sorted(by_chapter_dim.items()):
        if len({b["block_id"] for b in bs}) < 2:
            continue
        chosen = _select(bs, 4, distinct_dim=False)
        # 优先进不同 section
        secs = {}
        for b in sorted(bs, key=lambda x: (x["section_order"], x["block_order"])):
            secs.setdefault(b["section"], b)
        chosen = list(secs.values())[:4]
        if len(chosen) < 2:
            chosen = _select(bs, 4, distinct_dim=False)
        first = chosen[0]
        add("横向", "章内板块", "chapter_dimension", chap, dim,
            f"横向·章内板块｜{first['material_title']}｜{chap}｜{core.DIMENSION_LABEL.get(dim, dim)}",
            chosen, f"同一章内 {core.DIMENSION_LABEL.get(dim, dim)} 维度的不同板块/节", "medium")

    # 5) 横向·跨章板块：同一资料内同一维度跨章节比较
    by_mat_dim: dict[tuple[str, str, str], dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for b in content:
        by_mat_dim[(b["subject"], b["material_id"], b["dimension"])][b["chapter"]].append(b)
    for (subj, mid, dim), chapmap in sorted(by_mat_dim.items()):
        if len(chapmap) < 2:
            continue
        chosen = []
        for chap in sorted(chapmap, key=lambda c: (chapmap[c][0]["chapter_order"], c)):
            chosen.append(sorted(chapmap[chap], key=lambda b: (b["block_order"], b["block_id"]))[0])
        first = chosen[0]
        add("横向", "跨章板块", "dimension", core.DIMENSION_LABEL.get(dim, dim), dim,
            f"横向·跨章板块｜{first['material_title']}｜{core.DIMENSION_LABEL.get(dim, dim)}",
            chosen[:6], f"同一资料内各章 {core.DIMENSION_LABEL.get(dim, dim)} 维度并排", "medium")

    # 6) 纵向·章内递进：章内按深度层级排列，提示中间层缺口
    by_chapter: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
    for b in content:
        by_chapter[(b["subject"], b["material_id"], b["chapter"])].append(b)
    for (subj, mid, chap), bs in sorted(by_chapter.items()):
        by_depth: dict[int, dict] = {}
        for b in sorted(bs, key=lambda x: (x["depth_level"], x["block_order"], x["block_id"])):
            by_depth.setdefault(b["depth_level"], b)
        if len(by_depth) < 2:
            continue
        depths = sorted(by_depth)
        items = [by_depth[d] for d in depths]
        gaps = [core.DEPTH_LABEL[d] for d in range(depths[0], depths[-1] + 1) if d not in by_depth]
        gap_hint = ("候选缺口层：" + "、".join(gaps)) if gaps else ""
        first = items[0]
        add("纵向", "章内递进", "chapter", chap, "综合",
            f"纵向·章内递进｜{first['material_title']}｜{chap}", items,
            "同一章内按定义→特征/分类→条件/流程→公式/度量→案例→对比总结的深度顺序排列",
            "medium", gap_hint=gap_hint)

    # 7) 纵向·跨章递进：蓝图术语/同名板块跨章出现
    seen_sets: set[tuple[str, ...]] = set()
    if topics:
        term_blocks: dict[str, list[dict]] = defaultdict(list)
        for tp in topics:
            for term in tp["terms"]:
                for b in content:
                    if term.casefold() in b["haystack"]:
                        term_blocks[term.casefold()].append(b)
        cands = sorted(term_blocks.items(), key=lambda kv: (-len({b["chapter"] for b in kv[1]}), kv[0]))
        for term, bs in cands[:40]:
            chapmap: dict[tuple[str, str, str, int], list[dict]] = defaultdict(list)
            for b in bs:
                chapmap[(b["subject"], b["material_id"], b["chapter"], b["chapter_order"])].append(b)
            if len(chapmap) < 2:
                continue
            chosen = []
            for key in sorted(chapmap, key=lambda k: (k[0], k[1], k[3], k[2])):
                chosen.append(sorted(chapmap[key], key=lambda b: (b["block_order"], b["block_id"]))[0])
            sig = tuple(sorted(b["block_id"] for b in chosen))
            if sig in seen_sets:
                continue
            seen_sets.add(sig)
            add("纵向", "跨章递进", "term", term, "综合",
                f"纵向·跨章递进｜{term}", chosen[:8],
                f"术语/关键词「{term}」在不同章节的出现（递进/复现候选）", "medium",
                shared_terms=term)
    else:
        chap_titles: dict[tuple[str, str], dict[tuple[str, str], list[dict]]] = defaultdict(lambda: defaultdict(list))
        for b in content:
            n = core.norm_label(b["block_title"])
            if len(n) >= 2 and n not in core.GENERIC_TITLES:
                chap_titles[(b["subject"], n)][(b["material_id"], b["chapter"])].append(b)
        cands = [(k, v) for k, v in chap_titles.items() if len(v) >= 2]
        cands.sort(key=lambda kv: (-len(kv[1]), kv[0]))
        for (subj, nkey), chapmap in cands[:20]:
            chosen = [sorted(bs, key=lambda b: (b["block_order"], b["block_id"]))[0]
                      for _, bs in sorted(chapmap.items(), key=lambda kv: (kv[1][0]["chapter_order"], kv[0][1]))]
            first = chosen[0]
            add("纵向", "跨章递进", "repeated_block_title", first["block_title"], "综合",
                f"纵向·跨章递进｜{first['block_title']}", chosen[:8],
                "同名板块在不同章节出现（规则候选）", "low")

    # 编号与 item 落地
    compares.sort(key=lambda c: c["_sort"])
    compare_rows: list[dict] = []
    seq = {"横向": 0, "纵向": 0}
    for c in compares:
        seq[c["axis"]] += 1
        cid = f"CMP-{'H' if c['axis'] == '横向' else 'V'}-{seq[c['axis']]:03d}"
        row = {k: c[k] for k in COMPARE_COLS if k in c}
        row["compare_id"] = cid
        compare_rows.append(row)
        for i, b in enumerate(c["_blocks"], start=1):
            summary = f"{b['block_title']}｜{b['text']}"[:180]
            items_out.append({
                "compare_id": cid, "item_order": i, "side_label": _side_label(b, c["scope"]),
                "material_id": b["material_id"], "material_title": b["material_title"],
                "material_role": b["material_role"], "priority": b["priority"],
                "chapter": b["chapter"], "section": b["section"], "block_id": b["block_id"],
                "dimension": b["dimension"], "depth_level": b["depth_level"],
                "locator": b["locator"], "summary": summary, "atom_ids": b["atom_ids"],
            })

    # 8) 对比矩阵
    matrix_rows: list[dict] = []
    mats_sorted = sorted(materials.values(), key=lambda m: (m["subject"], m["priority"], m["material_id"]))
    by_block_count = Counter(b["material_id"] for b in content)
    all_block_count = Counter(b["material_id"] for b in enriched)
    by_atom_count = Counter(a["material_id"] for a in atom_places)
    chapters_by_mat: dict[str, set[str]] = defaultdict(set)
    sections_by_mat: dict[str, set[tuple[str, str]]] = defaultdict(set)
    mat_dims: dict[str, set[str]] = defaultdict(set)
    for b in content:
        chapters_by_mat[b["material_id"]].add(b["chapter"])
        sections_by_mat[b["material_id"]].add((b["chapter"], b["section"]))
        mat_dims[b["material_id"]].add(b["dimension"])

    material_rows = []
    for m in mats_sorted:
        mid = m["material_id"]
        material_rows.append({
            "material_id": mid, "subject": m["subject"], "title": m["title"], "role": m["role"],
            "priority": m["priority"], "sources": ";".join(m["sources"]), "note": m.get("note", ""),
            "blocks": all_block_count[mid], "content_blocks": by_block_count[mid],
            "atoms": by_atom_count[mid],
            "chapters": len(chapters_by_mat[mid]), "sections": len(sections_by_mat[mid]),
        })

    def matrix_row(kind: str, rkey: str, rlabel: str, ckey: str, clabel: str,
                   blocks: list[dict], dims_label: str = "") -> dict:
        dims = sorted({b["dimension"] for b in blocks}, key=core.DIMENSION_ORDER.index)
        return {
            "matrix_kind": kind, "row_key": rkey, "row_label": rlabel, "col_key": ckey,
            "col_label": clabel, "block_count": len(blocks),
            "atom_count": sum(b["atom_count"] for b in blocks),
            "dimensions": dims_label or ";".join(core.DIMENSION_LABEL.get(d, d) for d in dims),
            "sample_block_ids": ";".join(b["block_id"] for b in blocks[:3]),
            "status": "covered" if blocks else "missing",
        }

    if topics:
        for tp in sorted(topics, key=lambda t: t["topic_id"]):
            for m in mats_sorted:
                blocks = [b for b in content if b["material_id"] == m["material_id"]
                          and tp["topic_id"] in b["_hits"]]
                matrix_rows.append(matrix_row(
                    "topic_x_material", tp["topic_id"], f"{tp['topic_id']} {tp['topic']}",
                    m["material_id"], f"{m['title']}({m['role']})", blocks))
    else:
        anchors: list[tuple[str, str]] = []
        for (subj, nkey), matmap in sorted(by_norm_chapter.items()):
            first = next(iter(matmap.values()))[0]
            anchors.append((f"{subj}::{nkey}", first["chapter"]))
        for akey, alabel in anchors:
            for m in mats_sorted:
                blocks = [b for b in content if b["material_id"] == m["material_id"]
                          and b["subject"] == akey.split("::", 1)[0]
                          and core.norm_label(b["chapter"]) == akey.split("::", 1)[1]]
                matrix_rows.append(matrix_row(
                    "chapter_x_material", akey, alabel, m["material_id"],
                    f"{m['title']}({m['role']})", blocks))

    chap_keys = []
    seen_ck = set()
    for b in content:
        ck = (b["subject"], b["material_id"], b["chapter_order"], b["chapter"])
        if ck not in seen_ck:
            seen_ck.add(ck)
            chap_keys.append(ck)
    for subj, mid, corder, chap in sorted(chap_keys):
        m = materials[mid]
        for dim in core.DIMENSION_ORDER:
            blocks = [b for b in content if b["material_id"] == mid and b["chapter"] == chap and b["dimension"] == dim]
            matrix_rows.append(matrix_row(
                "chapter_x_dimension", f"{mid}::{corder}::{chap}", f"{m['title']}｜{chap}",
                dim, core.DIMENSION_LABEL[dim], blocks, core.DIMENSION_LABEL[dim]))
    for m in mats_sorted:
        for dim in core.DIMENSION_ORDER:
            blocks = [b for b in content if b["material_id"] == m["material_id"] and b["dimension"] == dim]
            matrix_rows.append(matrix_row(
                "material_x_dimension", m["material_id"], f"{m['title']}({m['role']})",
                dim, core.DIMENSION_LABEL[dim], blocks))

    # 写文件
    out.mkdir(parents=True, exist_ok=True)
    _write_tsv(out / "materials_map.tsv", MATERIAL_COLS, material_rows)
    _write_tsv(out / "chapter_blocks.tsv", BLOCK_COLS, enriched)
    _write_tsv(out / "atom_places.tsv", ATOM_COLS, atom_places)
    _write_tsv(out / "compare_blocks.tsv", COMPARE_COLS, compare_rows)
    _write_tsv(out / "compare_items.tsv", ITEM_COLS, items_out)
    _write_tsv(out / "compare_matrix.tsv", MATRIX_COLS, matrix_rows)

    covered = sum(1 for r in matrix_rows if r["status"] == "covered")
    subj_values = sorted({m["subject"] for m in materials.values() if m.get("subject")})
    subject_out = "、".join(subj_values) if subj_values else subject
    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "subject": subject_out, "atoms_tsv": str(atoms_path), "blocks_tsv": str(blocks_path),
        "materials_tsv": str(Path(materials_tsv).expanduser().resolve()) if materials_tsv else "",
        "structure_tsv": str(Path(structure_tsv).expanduser().resolve()) if structure_tsv else "",
        "blueprint_tsv": str(Path(blueprint_tsv).expanduser().resolve()) if blueprint_tsv else "",
        "out": str(out),
        "materials": len(materials), "material_roles": dict(Counter(m["role"] for m in materials.values())),
        "blocks": len(enriched), "content_blocks": len(content),
        "structure_blocks": len(enriched) - len(content), "atoms": len(atom_places),
        "blocked_atoms": sum(1 for a in atom_places if a["block_id"]),
        "chapters": len(chap_keys),
        "sections": len({(b["material_id"], b["chapter"], b["section"]) for b in content}),
        "dimensions": dict(Counter(b["dimension"] for b in content)),
        "structure": struct_summary,
        "topics": len(topics),
        "compare_total": len(compare_rows),
        "compare_by_axis": dict(Counter(c["axis"] for c in compare_rows)),
        "compare_by_scope": dict(Counter(c["scope"] for c in compare_rows)),
        "compare_conflicts": sum(c["conflict_flag"] for c in compare_rows),
        "compare_items": len(items_out),
        "matrix_rows": len(matrix_rows),
        "matrix_covered": covered,
        "matrix_missing": len(matrix_rows) - covered,
        "warnings": warnings,
        "limitations": [
            "章节/节、维度与深度层级均为规则候选；自动结构低置信度时应提供 structure.tsv",
            "对比块是结构化的候选对比单元，不是自动结论；conflict_flag 只表示同单位数值差异候选，需回原页核对",
            "材料优先级用于排序提示，不代替老师范围/真题证据判断",
            "matrix 的 missing 只表示当前匹配规则未覆盖，不等于材料没有该内容",
        ],
    }
    (out / "compare_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    lines = [
        "=== 资料原子化与横纵对比 ===",
        f"subject: {subject_out}  materials: {len(materials)}  blocks: {len(content)} content + {len(enriched) - len(content)} structure  atoms: {len(atom_places)}",
        f"chapters: {summary['chapters']}  sections: {summary['sections']}  topics: {len(topics)}",
        f"structure: {struct_summary['source_counts']}  confidence={struct_summary['confidence_counts']}",
        f"dimensions: {json.dumps(summary['dimensions'], ensure_ascii=False)}",
        f"compare: total={len(compare_rows)} axis={summary['compare_by_axis']} scope={summary['compare_by_scope']} conflicts={summary['compare_conflicts']}",
        f"matrix: rows={len(matrix_rows)} covered={covered} missing={len(matrix_rows) - covered}",
        "",
        "材料：",
    ]
    for m in material_rows:
        lines.append(f"  {m['material_id']} [{m['role']} p{m['priority']}] {m['title']} "
                     f"blocks={m['blocks']}(内容块 {m['content_blocks']}) atoms={m['atoms']} "
                     f"chapters={m['chapters']} sections={m['sections']}")
    if warnings:
        lines += ["", "警告："] + [f"  [WARN] {w}" for w in warnings]
    lines += ["", "边界："] + [f"  - {x}" for x in summary["limitations"]]
    (out / "compare_report.txt").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    return summary


def main() -> int:
    ap = argparse.ArgumentParser(description="资料原子化：章节/板块结构、跨资料对齐与横纵对比块")
    ap.add_argument("--atoms", required=True)
    ap.add_argument("--blocks", required=True)
    ap.add_argument("--slide-blocks", default=None)
    ap.add_argument("--materials", default=None)
    ap.add_argument("--structure", default=None)
    ap.add_argument("--blueprint", default=None)
    ap.add_argument("--subject", default="本学科")
    ap.add_argument("--out", required=True)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    try:
        summary = build(args.atoms, args.blocks, args.out, args.slide_blocks,
                        args.materials, args.structure, args.blueprint, args.subject)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    if args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
    else:
        text = (Path(summary["out"]) / "compare_report.txt").read_text(encoding="utf-8")
        print(text, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
