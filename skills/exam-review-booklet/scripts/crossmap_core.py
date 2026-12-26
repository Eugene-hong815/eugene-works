#!/usr/bin/env python3
"""资料原子化结构化层：资料登记、章节/节归属、维度深度、主题锚点与原子定位。

被 crossmap.py 使用；只读 atoms/blocks/slide_blocks 与可选登记表，不修改输入。
"""
from __future__ import annotations

import re
from collections import Counter, defaultdict
from pathlib import Path

DIMENSION_ORDER = [
    "definition", "feature", "classification", "condition", "process",
    "formula", "metric", "case", "compare", "summary", "concept",
]
DIMENSION_LABEL = {
    "definition": "概念定义", "feature": "特征原则", "classification": "分类构成",
    "condition": "条件边界", "process": "流程步骤", "formula": "公式计算",
    "metric": "指标口径", "case": "案例应用", "compare": "对比辨析",
    "summary": "总结回顾", "concept": "其他概念",
}
DEPTH = {
    "definition": 1, "concept": 1, "feature": 2, "classification": 2,
    "condition": 3, "process": 3, "formula": 4, "metric": 4,
    "case": 5, "compare": 6, "summary": 7,
}
DEPTH_LABEL = {
    1: "概念定义", 2: "特征分类", 3: "条件流程", 4: "公式度量",
    5: "案例应用", 6: "对比辨析", 7: "总结回顾",
}
CHAPTER_RE = re.compile(
    r"^\s*(?:第\s*[0-9一二三四五六七八九十百零〇]+\s*[章讲篇单元模块部分]"
    r"|专题\s*[0-9一二三四五六七八九十]+|模块\s*[0-9一二三四五六七八九十]+"
    r"|Chapter\s*\d+|Part\s*\d+|Lecture\s*\d+|(?:导论|绪论|前言|引言))\s*(?:[：:、.．\s].*)?$",
    re.IGNORECASE,
)
SECTION_RE = re.compile(
    r"^\s*(?:[一二三四五六七八九十]+[、.．]|[（(][一二三四五六七八九十]+[）)]"
    r"|\d+(?:\.\d+){1,2}\s*[、.．]?\s*\S+|\d+[、.．]\s*\S+)"
)
GENERIC_TITLES = {"概念", "案例", "例题", "习题", "练习", "总结", "小结", "目录", "导入", "思考", "回顾", "作业"}
ROLE_HINTS = [
    (("范围", "考纲", "大纲", "syllabus", "outline"), "范围"),
    (("真题", "试卷", "exam", "past", "quiz"), "真题"),
    (("课件", "lecture", "slide", "专题", "ppt", "课程"), "课件"),
    (("教材", "textbook"), "教材"),
    (("讲义", "handout"), "讲义"),
    (("笔记", "note", "整理"), "笔记"),
    (("作业", "homework", "exercise"), "作业"),
    (("录音", "转写", "transcript", "audio"), "录音转写"),
    (("板书", "board"), "板书"),
]
DEFAULT_PRIORITY = {"范围": 1, "考纲": 1, "真题": 2, "课件": 3, "讲义": 4, "教材": 4,
                    "笔记": 5, "作业": 5, "录音转写": 6, "板书": 6, "其他": 7}


def clean(value: object, limit: int = 0) -> str:
    s = re.sub(r"[\t\r\n\v\f]+", " ", str(value or "")).strip()
    return s[:limit] if limit else s


_NORM_PREFIX_RE = re.compile(
    r"^(?:"
    r"第\s*[0-9一二三四五六七八九十百零〇]+\s*(?:章|节|讲|篇|单元|模块|部分|专题)"
    r"|专题\s*[0-9一二三四五六七八九十]+"
    r"|模块\s*[0-9一二三四五六七八九十]+"
    r"|Chapter\s*\d+|Part\s*\d+|Lecture\s*\d+"
    r"|\d+(?:\.\d+)+"
    r"|\d+(?=\s*[、.．\s])"
    r"|[一二三四五六七八九十]+(?=[、.．])"
    r")",
    re.IGNORECASE,
)


def norm_label(text: str) -> str:
    raw = str(text or "").strip()
    s = raw
    for _ in range(5):
        m = _NORM_PREFIX_RE.match(s)
        if not m:
            break
        s = s[m.end():].lstrip(" \t:：、.．-—")
    s = re.sub(r"[\s《》“”\"'·•—\-：:，,。.、；;（）()]+", "", s)
    if not s and raw:
        s = re.sub(r"[\s《》“”\"'·•—\-：:，,。.、；;（）()]+", "", raw)
    return s.casefold()


def _chapter_key(title: str) -> str:
    """提取章节编号键（用于识别同一编号的重复页眉，避免同章被不同后缀切成多章）。"""
    t = clean(title)
    m = re.match(r"^第\s*([0-9一二三四五六七八九十百零〇]+)\s*(章|讲|篇|单元)", t)
    if m:
        return f"第{m.group(1)}{m.group(2)}"
    m = re.match(r"^(专题|模块)\s*([0-9一二三四五六七八九十]+)", t)
    if m:
        return f"{m.group(1)}{m.group(2)}"
    m = re.match(r"^(Chapter|Part|Lecture)\s*(\d+)", t, re.IGNORECASE)
    if m:
        return f"{m.group(1).upper()}{m.group(2)}"
    return ""


def infer_role(name: str) -> str:
    low = name.casefold()
    for keys, role in ROLE_HINTS:
        if any(k in low for k in keys):
            return role
    return "课件"


def load_materials(path: str | Path | None, sources: list[str], subject: str) -> tuple[dict, dict, list[str]]:
    """返回 materials: material_id -> info；source_map: source -> material_id；warnings。"""
    warnings: list[str] = []
    materials: dict[str, dict] = {}
    rules: list[dict] = []
    if path:
        p = Path(path).expanduser().resolve()
        if not p.exists():
            raise ValueError(f"materials 登记表不存在：{p}")
        lines = [ln for ln in p.read_text(encoding="utf-8-sig").splitlines()
                 if ln.strip() and not ln.lstrip().startswith("#")]
        if not lines:
            raise ValueError("materials 登记表为空")
        header = [c.strip().lower() for c in lines[0].split("\t")]
        for req in ("material_id", "match"):
            if req not in header:
                raise ValueError(f"materials 登记表缺少列：{req}")
        for no, line in enumerate(lines[1:], start=2):
            vals = line.split("\t")
            row = {h: (vals[i].strip() if i < len(vals) else "") for i, h in enumerate(header)}
            mid = row.get("material_id", "")
            if not mid:
                raise ValueError(f"materials 第 {no} 行 material_id 为空")
            role = row.get("role") or "其他"
            prio = row.get("priority") or ""
            try:
                prio_n = int(prio)
            except ValueError:
                prio_n = DEFAULT_PRIORITY.get(role, 7)
            info = materials.setdefault(mid, {
                "material_id": mid, "subject": row.get("subject") or subject,
                "title": row.get("title") or mid, "role": role, "priority": prio_n,
                "sources": [], "note": row.get("note", ""),
            })
            rules.append({"material_id": mid, "match": row.get("match", ""), "order": no})
    source_map: dict[str, str] = {}
    for src in sorted(set(sources)):
        matched = []
        for r in rules:
            alts = [x.strip().casefold() for x in r["match"].split("|") if x.strip()]
            if any(a and a in src.casefold() for a in alts):
                matched.append((max(len(a) for a in alts), r["order"], r["material_id"]))
        if matched:
            source_map[src] = sorted(matched, key=lambda x: (-x[0], x[1]))[0][2]
        else:
            base = Path(src).stem
            n = 1
            mid = f"AUTO-{n:02d}"
            while mid in materials:
                n += 1
                mid = f"AUTO-{n:02d}"
            role = infer_role(base)
            title = re.sub(r"__(pptx|pptm|pdf|docx|md|txt)$", "", base, flags=re.I) or base
            materials[mid] = {
                "material_id": mid, "subject": subject, "title": title, "role": role,
                "priority": DEFAULT_PRIORITY.get(role, 7), "sources": [src],
                "note": "自动登记（未匹配 materials.tsv）", "auto": True,
            }
            source_map[src] = mid
            if path:
                warnings.append(f"来源未匹配 materials.tsv，自动登记为 {mid}：{src}")
    for mid, info in materials.items():
        info["sources"] = sorted(s for s, m in source_map.items() if m == mid)
    return materials, source_map, warnings


def load_structure(path: str | Path | None, material_ids: set[str]) -> tuple[dict[str, list[dict]], list[str]]:
    rules: dict[str, list[dict]] = defaultdict(list)
    warnings: list[str] = []
    if not path:
        return rules, warnings
    p = Path(path).expanduser().resolve()
    if not p.exists():
        raise ValueError(f"structure 映射表不存在：{p}")
    lines = [ln for ln in p.read_text(encoding="utf-8-sig").splitlines()
             if ln.strip() and not ln.lstrip().startswith("#")]
    if not lines:
        return rules, warnings
    header = [c.strip().lower() for c in lines[0].split("\t")]
    for req in ("material_id", "chapter"):
        if req not in header:
            raise ValueError(f"structure 映射表缺少列：{req}")
    for no, line in enumerate(lines[1:], start=2):
        vals = line.split("\t")
        row = {h: (vals[i].strip() if i < len(vals) else "") for i, h in enumerate(header)}
        mid = row.get("material_id", "")
        if mid not in material_ids:
            warnings.append(f"structure 第 {no} 行 material_id 未登记：{mid}")
            continue
        try:
            start_slide = int(row.get("start_slide") or 0)
        except ValueError:
            start_slide = 0
        try:
            start_block = int(row.get("start_block") or 1)
        except ValueError:
            start_block = 1
        rules[mid].append({
            "start_slide": start_slide, "start_block": start_block, "order": no,
            "chapter": clean(row.get("chapter", ""), 80) or "（未分章）",
            "section": clean(row.get("section", ""), 80),
        })
    for mid in rules:
        rules[mid].sort(key=lambda r: (r["start_slide"], r["start_block"], r["order"]))
    return rules, warnings


def _chapter_heading(title: str) -> str:
    t = clean(title)
    return t[:60] if CHAPTER_RE.match(t) else ""


def _section_heading(title: str) -> str:
    t = clean(title)
    if len(t) > 50:
        return ""
    return t if SECTION_RE.match(t) and not CHAPTER_RE.match(t) else ""


def _auto_structure(blocks: list[dict], slide_info: dict[tuple[str, int], dict], material: dict) -> tuple[list[dict], dict]:
    """为同一 material 的有序 blocks 分配 chapter/section（自动启发式）。"""
    ch_heads: list[str] = []
    sec_heads: list[str] = []
    for b in blocks:
        si = slide_info.get((b["source"], b["slide"]), {})
        stitle = clean(si.get("title", ""))
        layout = si.get("layout_guess", "")
        btitle = clean(b.get("title", ""))
        first_on_slide = b["block_order"] == 1
        ch = sec = ""
        if layout == "section" and stitle:
            if _section_heading(stitle) and not _chapter_heading(stitle):
                sec = _section_heading(stitle)
            else:
                ch = _chapter_heading(stitle) or stitle[:60]
        if not ch:
            ch = _chapter_heading(btitle)
        if not ch and not sec and first_on_slide:
            ch = _chapter_heading(stitle)
        if not ch and not sec:
            sec = _section_heading(btitle)
        if not ch and not sec and first_on_slide:
            sec = _section_heading(stitle)
        ch_heads.append(ch)
        sec_heads.append(sec)
    has_ch = any(ch_heads)
    has_sec = any(sec_heads)
    current_ch = ""
    current_sec = ""
    ch_order: dict[str, int] = {}
    sec_order: dict[tuple[str, str], int] = {}
    sec_counter: dict[str, int] = defaultdict(int)
    ch_seq = 0
    rows: list[dict] = []
    for b, ch, sec in zip(blocks, ch_heads, sec_heads):
        si = slide_info.get((b["source"], b["slide"]), {})
        stitle = clean(si.get("title", ""))
        if ch:
            new_key = _chapter_key(ch)
            cur_key = _chapter_key(current_ch) if current_ch else ""
            if not (new_key and cur_key and new_key == cur_key and ch != current_ch):
                current_ch = ch
                current_sec = ""
        if not current_ch:
            current_ch = "（前置）" if has_ch else clean(material["title"], 60) or "全册"
        if current_ch not in ch_order:
            if current_ch == "（前置）":
                ch_order[current_ch] = 0
            else:
                ch_seq += 1
                ch_order[current_ch] = ch_seq
        if sec:
            current_sec = sec
        if not current_sec:
            if has_sec:
                current_sec = "（章首）"
            else:
                current_sec = stitle or clean(b.get("title", "")) or "（未分节）"
        key = (current_ch, current_sec)
        if key not in sec_order:
            sec_counter[current_ch] += 1
            sec_order[key] = sec_counter[current_ch]
        rows.append({"chapter": current_ch, "section": current_sec,
                     "chapter_order": ch_order[current_ch], "section_order": sec_order[key]})
    confidence = "high" if has_ch and has_sec else ("medium" if has_ch or has_sec else "low")
    meta = {"has_chapter_heading": has_ch, "has_section_heading": has_sec,
            "confidence": confidence, "source": "auto"}
    return rows, meta


def structure_blocks(blocks: list[dict], slide_info: dict, rules: dict[str, list[dict]],
                     material: dict) -> tuple[list[dict], dict]:
    mid = material["material_id"]
    manual = rules.get(mid) or []
    if manual:
        rows = []
        ch_order: dict[str, int] = {}
        sec_order: dict[tuple[str, str], int] = {}
        sec_counter: dict[str, int] = defaultdict(int)
        cur_ch = "（未分章）"
        cur_sec = ""
        for b in blocks:
            applicable = [r for r in manual
                          if b["slide"] > r["start_slide"]
                          or (b["slide"] == r["start_slide"] and b["block_order"] >= r["start_block"])]
            if applicable:
                r = applicable[-1]
                if r["chapter"] != cur_ch:
                    cur_ch = r["chapter"]
                    cur_sec = r["section"] or "（章首）"
                else:
                    cur_sec = r["section"] or cur_sec or "（章首）"
            ch_order.setdefault(cur_ch, len(ch_order) + 1)
            sec = cur_sec or "（未分节）"
            key = (cur_ch, sec)
            if key not in sec_order:
                sec_counter[cur_ch] += 1
                sec_order[key] = sec_counter[cur_ch]
            rows.append({"chapter": cur_ch, "section": sec,
                         "chapter_order": ch_order[cur_ch], "section_order": sec_order[key]})
        return rows, {"has_chapter_heading": True, "has_section_heading": any(r["section"] for r in manual),
                      "confidence": "high", "source": "manual"}
    rows, meta = _auto_structure(blocks, slide_info, material)
    meta["source"] = "auto"
    return rows, meta


def _kinds_set(value: str) -> set[str]:
    out = set()
    for part in str(value or "").split(";"):
        name = part.split(":", 1)[0].strip()
        if name:
            out.add(name)
    return out


def dimension_for(block: dict) -> str:
    title = clean(block.get("title", ""))
    text = clean(block.get("text", ""))
    role = block.get("role_hint", "")
    kinds = _kinds_set(block.get("kinds", ""))
    hay = title or text[:80]
    if role == "summary" or any(k in hay for k in ("小结", "总结", "回顾", "要点")):
        return "summary"
    if any(k in hay for k in ("对比", "比较", "区别", "联系", "异同", "辨析")):
        return "compare"
    if role == "case" or any(k in hay for k in ("案例", "例题", "应用", "习题", "练习", "计算题", "分析题")):
        return "case"
    if role == "formula" or "formula" in kinds or any(k in hay for k in ("公式", "计算", "模型", "方程", "推导")):
        return "formula"
    if any(k in hay for k in ("指标", "口径", "比例", "税率", "利率", "期限", "金额", "标准", "份额")):
        return "metric"
    if "table_row" in kinds or role == "table":
        if any(k in hay for k in ("分类", "类型", "种类", "构成", "组成", "要素", "结构")):
            return "classification"
        return "metric"
    if any(k in hay for k in ("分类", "类型", "种类", "构成", "组成", "要素", "层次", "结构", "框架")):
        return "classification"
    if any(k in hay for k in ("特征", "特点", "属性", "原则", "功能", "作用", "意义", "优点", "缺点", "局限", "风险")):
        return "feature"
    if any(k in hay for k in ("条件", "前提", "适用", "范围", "限制", "例外", "边界", "约束", "要求")):
        return "condition"
    if any(k in hay for k in ("步骤", "流程", "程序", "阶段", "过程", "方法", "路径", "实施", "操作")):
        return "process"
    if role == "definition" or "term" in kinds or any(k in hay for k in ("定义", "概念", "含义", "内涵", "界定", "是指", "称为")):
        return "definition"
    return "concept"


def load_blueprint_topics(path: str | Path | None) -> list[dict]:
    if not path:
        return []
    p = Path(path).expanduser().resolve()
    if not p.exists():
        raise ValueError(f"blueprint 不存在：{p}")
    lines = [ln for ln in p.read_text(encoding="utf-8-sig").splitlines()
             if ln.strip() and not ln.lstrip().startswith("#")]
    if not lines:
        return []
    header = [c.strip().lower() for c in lines[0].split("\t")]
    for req in ("id", "chapter", "topic", "key_terms"):
        if req not in header:
            raise ValueError(f"blueprint 缺少列：{req}")
    topics = []
    for line in lines[1:]:
        vals = line.split("\t")
        row = {h: (vals[i].strip() if i < len(vals) else "") for i, h in enumerate(header)}
        terms = [t.strip() for t in row.get("key_terms", "").split("|") if len(t.strip()) >= 2]
        if not row.get("id") or not terms:
            continue
        topics.append({"topic_id": row["id"], "chapter": row.get("chapter", ""),
                       "topic": row.get("topic", ""), "tier": row.get("tier", ""),
                       "terms": terms})
    return topics


def enrich(blocks: list[dict], atoms: list[dict], slide_info: dict, materials: dict,
           source_map: dict, rules: dict, topics: list[dict], warnings: list[str]) -> tuple[list[dict], list[dict], dict]:
    """返回 (enriched_blocks, atom_places, structure_summary)。"""
    grouped: dict[str, list[dict]] = defaultdict(list)
    for b in blocks:
        grouped[source_map.get(b.get("source", ""), "")].append(b)
    src_rank: dict[str, dict[str, int]] = {}
    for mid in materials:
        mid_sources = sorted({s for s, m in source_map.items() if m == mid})
        src_rank[mid] = {s: i for i, s in enumerate(mid_sources)}

    def _block_sort_key(b: dict) -> tuple:
        mid = source_map.get(b.get("source", ""), "")
        return (mid, src_rank.get(mid, {}).get(b.get("source", ""), 0),
                b["slide"], b["block_order"], b.get("block_id", ""))

    struct_meta: dict[str, dict] = {}
    for mid, mats in grouped.items():
        mats_sorted = sorted(mats, key=_block_sort_key)
        rows, meta = structure_blocks(mats_sorted, slide_info, rules, materials[mid])
        for b, r in zip(mats_sorted, rows):
            b["_struct"] = r
        struct_meta[mid] = meta
        if meta["confidence"] in ("low", "medium"):
            warnings.append(f"{mid}（{materials[mid]['title']}）结构自动识别置信度 {meta['confidence']}："
                            "建议提供 structure.tsv 明确章节/节")
        if meta["source"] == "manual":
            if any(r["chapter"] == "（未分章）" for r in rows):
                warnings.append(f"{mid}（{materials[mid]['title']}）首条 structure 规则之前有块未覆盖，已归入（未分章）；"
                                "如需纳入请补 start_slide=1, start_block=1 的前置映射行")
            if len(src_rank.get(mid, {})) > 1:
                warnings.append(f"{mid}（{materials[mid]['title']}）合并了 {len(src_rank[mid])} 个源文件，已按源文件顺序拼接；"
                                "structure.tsv 的 start_slide 按各文件页码匹配，跨文件页码重复时请核对映射")
    enriched: list[dict] = []
    for b in sorted(blocks, key=_block_sort_key):
        mid = source_map.get(b.get("source", ""), "")
        if not mid:
            continue
        mat = materials[mid]
        st = b.get("_struct") or {"chapter": "（未分章）", "section": "（未分节）", "chapter_order": 1, "section_order": 1}
        dim = dimension_for(b)
        text = clean(b.get("text", ""))
        title = clean(b.get("title", "")) or text[:60]
        hay = f"{title} {text}".casefold()
        hits: dict[str, set[str]] = {}
        for tp in topics:
            matched = {t for t in tp["terms"] if t.casefold() in hay}
            if matched:
                hits[tp["topic_id"]] = matched
        meta = struct_meta.get(mid, {})
        is_struct = (b.get("role_hint", "") in ("cover", "section")
                     or (bool(CHAPTER_RE.match(title)) and len(text) <= len(title) + 20))
        row = {
            "material_id": mid, "subject": mat["subject"], "material_title": mat["title"],
            "material_role": mat["role"], "priority": mat["priority"],
            "source": b.get("source", ""), "slide": int(b["slide"]), "block_order": int(b["block_order"]),
            "block_id": b.get("block_id", ""), "locator": b.get("locator", ""),
            "block_title": title[:100], "role_hint": b.get("role_hint", ""),
            "review_bucket": b.get("review_bucket", ""),
            "chapter_order": st["chapter_order"], "chapter": st["chapter"],
            "section_order": st["section_order"], "section": st["section"],
            "dimension": dim, "depth_level": DEPTH[dim], "depth_label": DEPTH_LABEL[DEPTH[dim]],
            "atom_count": int(b.get("atom_count") or 0), "atom_ids": b.get("atom_ids", ""),
            "chars": int(b.get("chars") or len(text)), "structure_source": meta.get("source", "auto"),
            "structure_confidence": meta.get("confidence", "low"),
            "block_class": "structure" if is_struct else "content",
            "topics": ";".join(sorted(hits)), "text": text, "_hits": hits, "haystack": hay,
        }
        enriched.append(row)

    # 原子定位表：全部原子（含未入块的）都保留 material 信息
    block_by_atom: dict[str, dict] = {}
    for r in enriched:
        for aid in [x.strip() for x in r["atom_ids"].split(";") if x.strip()]:
            block_by_atom[aid] = r
    atom_places: list[dict] = []
    for a in atoms:
        aid = a.get("atom_id", "")
        src = a.get("source", "")
        mid = source_map.get(src, "")
        mat = materials.get(mid, {})
        b = block_by_atom.get(aid)
        atom_places.append({
            "atom_id": aid, "material_id": mid, "subject": mat.get("subject", ""),
            "material_title": mat.get("title", ""), "source": src,
            "locator": a.get("locator", ""), "kind": a.get("kind", ""),
            "block_id": b["block_id"] if b else "", "chapter": b["chapter"] if b else "",
            "section": b["section"] if b else "", "dimension": b["dimension"] if b else "",
            "depth_level": b["depth_level"] if b else "", "decision": a.get("decision", ""),
            "text": a.get("text", ""),
        })
    # 材料表中补 sources
    for mid, mat in materials.items():
        mat["sources"] = sorted({s for s, m in source_map.items() if m == mid})
    struct_summary = {
        "by_source": {mid: {"source": m["source"], "confidence": m["confidence"],
                            "chapters": struct_meta[mid]["has_chapter_heading"],
                            "sections": struct_meta[mid]["has_section_heading"]}
                      for mid, m in struct_meta.items()},
        "confidence_counts": dict(Counter(m["confidence"] for m in struct_meta.values())),
        "source_counts": dict(Counter(m["source"] for m in struct_meta.values())),
    }
    return enriched, atom_places, struct_summary
