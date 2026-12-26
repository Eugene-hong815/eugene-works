#!/usr/bin/env python3
"""把 raw/ 提取文本拆成候选原子（atoms.tsv），供选题、重组与覆盖核对。

原子是候选层：一行/句/表行/题/公式一个候选，不代表已判定必考。
可选 --slides-tsv 把 slide_audit.py 的红字/加粗/备注/布局线索并入原子。
决策列 decision：pending / merge_candidate（重复）/ drop_candidate（页脚致谢等）。

用法：
  python atomize.py --raw-dir raw --out atoms.tsv --slides-tsv audit/slides.tsv
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ATOM_COLS = [
    "atom_id", "source", "locator", "kind", "text", "chars",
    "slide_signals", "dup_of", "decision", "note",
]
SUPPORTED_RAW = {".txt", ".md"}
MATH_RE = re.compile(r"[=＝≈≠≤≥×÷√∑∫]|\\(?:frac|sum|int|le|ge|times)|[A-Za-zΔ][A-Za-z0-9_]*\s*[\^_]\s*\d")
QUESTION_RE = re.compile(
    r"^(?:例\s*\d*[：:.\s]|例\s*[一二三四五六七八九十]|例题|思考题|练习题?|习题|计算题|简答题|"
    r"论述题|材料分析|案例分析|案例讨论|名词解释|选择题|判断题|辨析题|证明题|问[：:]|"
    r"试述|简述|试分析|已知.+求)"
)
BOILER_RE = re.compile(
    r"^(?:谢谢聆听|谢谢观看|感谢聆听|Thank\s*you.*|Q\s*&\s*A|单击此处.*)$",
    re.IGNORECASE,
)
TERM_RE = re.compile(r"(?:是指|定义为|定义[：:]|称为|简称|指的是)")
RULE_RE = re.compile(
    r"(?:必须|应当|不得|只能|仅当|前提条件|例外情形|基本原则|主要步骤|分为.{0,8}类|"
    r"特征(?:是|有|包括)|优点(?:是|有|包括)|缺点(?:是|有|包括)|区别(?:在于|是)|联系(?:在于|是))"
)
NUMBER_RE = re.compile(
    r"\d+(?:\.\d+)?\s*(?:%|％|元|万元|亿元|万美元|年|月|日|天|个|人|次|倍|件|股)"
)
HEAD_MARK_RE = re.compile(r"^\[标题\s+\d+\]\s*(.*)$")
PARA_MARK_RE = re.compile(r"^\[para\s+(\d+)\]\s*(.*)$")
SECTION_MARK_RE = re.compile(r"^\[(slide|page)\s+(\d+)\]\s*(?:（[^）]*）)?\s*$")
TABLE_MARK_RE = re.compile(r"^\[表\s+\d+\]\s*$")


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", str(text)).strip()


def _dedupe_key(text: str) -> str:
    return re.sub(r"[^\w\u4e00-\u9fff]+", "", text.lower())


def _split_long(text: str, max_chars: int) -> list[str]:
    if len(text) <= max_chars:
        return [text]
    parts = [p.strip() for p in re.split(r"(?<=[。！？；;])", text) if p.strip()]
    return parts if len(parts) > 1 else [text]


def _kind(text: str, force_heading: bool = False) -> str:
    if force_heading:
        return "heading"
    if BOILER_RE.match(text):
        return "boilerplate"
    if re.match(r"^备注[：:]", text):
        return "note"
    if "需从原素材裁切" in text or text.startswith("图表："):
        return "figure_note"
    if " | " in text and len([c for c in text.split("|") if c.strip()]) >= 2:
        return "table_row"
    if QUESTION_RE.match(text) or (re.search(r"[？?]\s*$", text) and len(text) >= 6):
        return "question"
    if len(text) <= 30 and (re.match(r"^第.+[章节讲部分]\s*$", text)
                            or re.match(r"^[一二三四五六七八九十]+、[^。？?]{2,24}$", text)):
        return "heading"
    if MATH_RE.search(text):
        return "formula"
    if NUMBER_RE.search(text) or re.fullmatch(r"\d+(?:\.\d+)?", text):
        return "number"
    if TERM_RE.search(text):
        return "term"
    if RULE_RE.search(text) and len(text) <= 160:
        return "rule"
    if re.match(r"^[^：:，。]{2,18}[：:]", text):
        return "term"
    return "text"


def _profile_defaults(profile: Path | None) -> tuple[int, bool]:
    max_chars, dedupe = 110, True
    if profile is None:
        return max_chars, dedupe
    try:
        import yaml
        data = yaml.safe_load(profile.read_text(encoding="utf-8")) or {}
        intake = data.get("intake") or {}
        max_chars = int(intake.get("atom_max_chars", max_chars))
        dedupe = bool(intake.get("atom_dedupe", dedupe))
    except Exception:
        pass
    return max_chars, dedupe


def _load_slide_signals(path: Path | None) -> tuple[dict[tuple[str, str, int], str], int]:
    if path is None:
        return {}, 0
    rows: list[dict[str, str]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        header = handle.readline().rstrip("\r\n").split("\t")
        for raw in handle:
            if not raw.strip():
                continue
            vals = raw.rstrip("\r\n").split("\t")
            row = {name: (vals[i] if i < len(vals) else "") for i, name in enumerate(header)}
            rows.append(row)
    entries: list[tuple[tuple[str, str, int], str, str]] = []
    key_sources: dict[tuple[str, str, int], set[str]] = {}
    for row in rows:
        source = row.get("source", "")
        src_path = Path(source)
        stem = src_path.stem
        kind = "page" if src_path.suffix.lower() == ".pdf" else "slide"
        try:
            num = int(str(row.get("slide", "0")).strip())
        except ValueError:
            continue
        parts = [p for p in (row.get("signals", ""),) if p]
        layout = row.get("layout_guess", "")
        if layout:
            parts.append(f"layout={layout}")
        flags = row.get("flags", "")
        if flags:
            parts.append(f"flags={flags}")
        key = (stem, kind, num)
        key_sources.setdefault(key, set()).add(source)
        entries.append((key, source, ";".join(parts)))
    mapping: dict[tuple[str, str, int], str] = {}
    ambiguous = 0
    for key, _source, value in entries:
        if len(key_sources.get(key, set())) != 1:
            ambiguous += 1
            continue
        mapping[key] = value
    return mapping, ambiguous


def _source_key(rel: str) -> str:
    stem = re.sub(r"[^\w\u4e00-\u9fff-]+", "_", Path(rel).stem).strip("_")[:26] or "src"
    return f"{stem}-{hashlib.sha1(rel.encode('utf-8')).hexdigest()[:5]}"


def _write_atoms(path: Path, rows: list[dict]) -> None:
    lines = ["\t".join(ATOM_COLS)]
    for row in rows:
        vals = [re.sub(r"[\t\r\n]+", " ", str(row.get(col, ""))).strip() for col in ATOM_COLS]
        lines.append("\t".join(vals))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def atomize(raw_dir: str | Path, out: str | Path, slides_tsv: str | Path | None = None,
            max_chars: int | None = None, split: bool = True,
            dedupe: bool | None = None, profile: str | Path | None = None) -> dict:
    raw = Path(raw_dir).expanduser().resolve()
    out_path = Path(out).expanduser().resolve()
    if not raw.exists():
        raise ValueError(f"原始文本目录不存在：{raw}")
    if raw.is_dir() and out_path == raw:
        raise ValueError("输出文件不能与 raw 目录同名")
    profile_path = Path(profile).expanduser() if profile else Path(__file__).resolve().parent.parent / "assets" / "profile.yaml"
    conf_max, conf_dedupe = _profile_defaults(profile_path)
    max_chars = int(max_chars if max_chars is not None else conf_max)
    dedupe = bool(conf_dedupe if dedupe is None else dedupe)
    if raw.is_file():
        files = [raw]
        root = raw.parent
    else:
        root = raw
        files = sorted(p for p in raw.rglob("*") if p.is_file() and p.suffix.lower() in SUPPORTED_RAW)
    if not files:
        raise ValueError("raw 目录中没有 .txt/.md 提取文本")
    signal_map, ambiguous = _load_slide_signals(Path(slides_tsv).expanduser().resolve() if slides_tsv else None)
    rows: list[dict] = []
    seen: dict[str, str] = {}
    signal_joined = 0
    for path in files:
        rel = path.relative_to(root).as_posix() if raw.is_dir() else path.name
        src_key = _source_key(rel)
        try:
            content = path.read_text(encoding="utf-8-sig")
        except UnicodeDecodeError:
            content = path.read_text(encoding="gbk", errors="replace")
        slide_no: int | None = None
        page_no: int | None = None
        hidden_slide = False
        no_text_page = False
        block = 0
        first_line = content.splitlines()[0].strip() if content.splitlines() else ""
        origin_stem = Path(first_line[2:].strip()).stem if first_line.startswith("# ") and first_line[2:].strip() else path.stem

        def emit(text: str, locator: str, loc_key: str, force_heading: bool = False,
                 current_slide: int | None = None, current_page: int | None = None) -> None:
            nonlocal signal_joined
            text = _norm(text)
            if not text:
                return
            base_kind = _kind(text, force_heading=force_heading)
            can_split = split and not force_heading and base_kind in ("text", "rule", "term")
            fragments = _split_long(text, max_chars) if can_split else [text]
            for fi, frag in enumerate(fragments):
                frag = _norm(frag)
                if not frag:
                    continue
                atom_id = f"{src_key}-{loc_key}" + (f"-f{fi + 1}" if len(fragments) > 1 else "")
                notes: list[str] = []
                if len(fragments) > 1:
                    notes.append("split_long")
                if hidden_slide and current_slide is not None:
                    notes.append("hidden_slide")
                if no_text_page and current_page is not None:
                    notes.append("no_text_layer_page")
                sig = ""
                if signal_map:
                    if current_slide is not None:
                        sig = signal_map.get((origin_stem, "slide", current_slide), "")
                    elif current_page is not None:
                        sig = signal_map.get((origin_stem, "page", current_page), "")
                    if sig:
                        signal_joined += 1
                key = _dedupe_key(frag)
                dup_of = ""
                decision = "pending"
                if base_kind == "boilerplate":
                    decision = "drop_candidate"
                    notes.append("boilerplate")
                elif dedupe and len(key) >= 3 and base_kind not in ("heading",):
                    if key in seen:
                        dup_of = seen[key]
                        decision = "merge_candidate"
                        notes.append(f"same_text_as={dup_of}")
                    else:
                        seen[key] = atom_id
                rows.append({
                    "atom_id": atom_id, "source": rel, "locator": locator,
                    "kind": base_kind, "text": frag, "chars": len(frag),
                    "slide_signals": sig, "dup_of": dup_of,
                    "decision": decision, "note": ";".join(notes),
                })

        for idx, line in enumerate(content.splitlines()):
            line = line.rstrip()
            if idx == 0 and line.strip().startswith("# "):
                continue
            if not line.strip():
                continue
            match = SECTION_MARK_RE.match(line.strip())
            if match:
                kind, num = match.group(1), int(match.group(2))
                slide_no = num if kind == "slide" else None
                page_no = num if kind == "page" else None
                hidden_slide = ("隐藏页" in line) and slide_no is not None
                no_text_page = ("无文本层" in line or "需 OCR" in line) and page_no is not None
                block = 0
                continue
            match = HEAD_MARK_RE.match(line.strip())
            if match:
                marker = match.group(0).split("]")[0].lstrip("[").strip()
                emit(match.group(1), marker, f"h{idx + 1}", force_heading=True)
                continue
            match = PARA_MARK_RE.match(line.strip())
            if match:
                emit(match.group(2), f"para {match.group(1)}", f"pa{match.group(1)}")
                continue
            if TABLE_MARK_RE.match(line.strip()):
                continue
            block += 1
            if slide_no is not None:
                locator, loc_key = f"slide {slide_no} / block {block:02d}", f"s{slide_no}-b{block:02d}"
            elif page_no is not None:
                locator, loc_key = f"page {page_no} / block {block:02d}", f"p{page_no}-b{block:02d}"
            else:
                locator, loc_key = f"text / block {block:02d}", f"t-b{block:02d}"
            emit(line, locator, loc_key, current_slide=slide_no, current_page=page_no)
    _write_atoms(out_path, rows)
    summary = {
        "raw_dir": str(raw), "out": str(out_path), "max_chars": max_chars,
        "files": len(files), "atoms": len(rows),
        "by_kind": dict(Counter(r["kind"] for r in rows)),
        "by_decision": dict(Counter(r["decision"] for r in rows)),
        "duplicates": sum(1 for r in rows if r["dup_of"]),
        "boilerplate": sum(1 for r in rows if r["kind"] == "boilerplate"),
        "signal_joined": signal_joined,
        "signal_ambiguous_rows": ambiguous,
    }
    return {"rows": rows, "summary": summary}


def main() -> int:
    parser = argparse.ArgumentParser(description="把提取文本原子化为 atoms.tsv（候选层）")
    parser.add_argument("--raw-dir", required=True, help="extract_text.py 输出的 raw 目录/文件")
    parser.add_argument("--out", default="atoms.tsv", help="输出 atoms.tsv")
    parser.add_argument("--slides-tsv", default=None, help="slide_audit.py 输出的 slides.tsv（可选）")
    parser.add_argument("--max-chars", type=int, default=None, help="长句拆分阈值；缺省读 profile.intake.atom_max_chars")
    parser.add_argument("--no-split", action="store_true", help="长段落不拆分")
    parser.add_argument("--no-dedupe", action="store_true", help="不标记重复文本")
    parser.add_argument("--summary-json", default=None, help="写入原子化统计 JSON")
    args = parser.parse_args()
    try:
        result = atomize(args.raw_dir, args.out, slides_tsv=args.slides_tsv,
                         max_chars=args.max_chars, split=not args.no_split,
                         dedupe=False if args.no_dedupe else None)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    summary = result["summary"]
    print(f"已写入 {Path(args.out).resolve()} ：{summary['atoms']} 个原子，来自 {summary['files']} 个文件")
    print(f"类型：{summary['by_kind']}")
    print(f"决策：{summary['by_decision']}；并入课件信号 {summary['signal_joined']} 条")
    if args.summary_json:
        Path(args.summary_json).write_text(
            json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print("[边界] 原子为候选层；是否保留/合并/删减由范围证据与人工决策，不把重复或颜色当必考。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
