#!/usr/bin/env python3
"""课件幻灯片识别审计：PPTX/PDF 按页扫描信号、布局猜测并导出图片/表格。

只读取原课件；输出 slides.tsv、ppt_audit.json 与可选 ppt_assets/。
信号（红字/加粗/高亮/暖色填充/备注）只作定位线索，不代表考频或必考。

用法：
  python slide_audit.py --input "课件目录" --out "audit_out"
  python slide_audit.py --input "第1讲.pptx" --out "audit_out" --no-assets
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import io
import json
import re
import sys
from collections import Counter

from pptx_utils import iter_shapes as _iter_shapes, smartart_texts
import ppt_convert
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SUPPORTED = {".pptx", ".pptm", ".pdf"}
LEGACY = {".ppt"}
PPTX_EXTS = {".pptx", ".pptm"}
PDF_EXTS = {".pdf"}
SLIDE_COLS = [
    "source", "slide", "hidden", "title", "chars", "text_shapes", "tables",
    "charts", "images", "groups", "notes_chars", "notes_excerpt", "signals",
    "layout_guess", "flags", "assets",
]
MATH_RE = re.compile(r"[=＝≈≠≤≥×÷√∑∫]|\\(?:frac|sum|int|le|ge|times)|[A-Za-zΔ][A-Za-z0-9_]*\s*[\^_]\s*\d")


def _clean_cell(value: object) -> str:
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _safe_stem(name: str) -> str:
    cleaned = re.sub(r"[^\w\u4e00-\u9fff.-]+", "_", name).strip("._")
    return (cleaned or "deck")[:70]


def _prefer_same_stem(paths: list[Path], prefer: str) -> tuple[list[Path], list[Path]]:
    if prefer == "both":
        return list(paths), []
    primary, secondary = (PPTX_EXTS, PDF_EXTS) if prefer == "pptx" else (PDF_EXTS, PPTX_EXTS)
    groups: dict[str, list[Path]] = {}
    for path in paths:
        ext = path.suffix.lower()
        if ext in PPTX_EXTS | PDF_EXTS:
            groups.setdefault(path.stem.casefold(), []).append(path)
    skip: set[Path] = set()
    for group in groups.values():
        primaries = [p for p in group if p.suffix.lower() in primary]
        if len(primaries) == 1:
            skip.update(p for p in group if p.suffix.lower() in secondary)
    return [p for p in paths if p not in skip], [p for p in paths if p in skip]


def iter_shapes(shapes, depth: int = 0):
    yield from _iter_shapes(shapes, depth)


def _shape_image(shape):
    try:
        return shape.image
    except Exception:
        return None


def _font_color_hex(run) -> str | None:
    try:
        color = run.font.color
        if color is not None and color.type is not None:
            rgb = color.rgb
            if rgb is not None:
                return str(rgb).upper()
    except Exception:
        pass
    try:
        match = re.search(r'<a:srgbClr val="([0-9A-Fa-f]{6})"', run._r.xml)
        if match:
            return match.group(1).upper()
    except Exception:
        pass
    return None


def _is_red(hex_value: str | None) -> bool:
    if not hex_value or len(hex_value) != 6:
        return False
    try:
        r, g, b = (int(hex_value[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return False
    return r >= 130 and r - g >= 50 and r - b >= 50 and r >= 1.6 * max(g, b)


def _is_warm(hex_value: str | None) -> bool:
    if not hex_value or len(hex_value) != 6:
        return False
    try:
        r, g, b = (int(hex_value[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return False
    return r >= 170 and g >= 130 and b <= 130


def _run_signals(shape) -> dict:
    counts = {"red": 0, "bold": 0, "hl": 0, "large": 0}
    try:
        paragraphs = shape.text_frame.paragraphs
    except Exception:
        return counts
    for para in paragraphs:
        for run in para.runs:
            if not run.text.strip():
                continue
            xml = run._r.xml
            if _is_red(_font_color_hex(run)):
                counts["red"] += 1
            try:
                bold = run.font.bold
            except Exception:
                bold = None
            if bold is True or ' b="1"' in xml:
                counts["bold"] += 1
            if re.search(r"<a:highlight[\s>]", xml):
                counts["hl"] += 1
            try:
                size = run.font.size
                if size is not None and size.pt >= 24:
                    counts["large"] += 1
            except Exception:
                pass
    return counts


def _shape_fill_warm(shape) -> bool:
    try:
        fill = shape.fill
        if fill.type is None:
            return False
        rgb = fill.fore_color.rgb
        return _is_warm(str(rgb).upper().replace("#", "") if rgb is not None else None)
    except Exception:
        return False


def _guess_layout(title: str, text: str, chars: int, tables: int,
                  charts: int, images: int, slide_no: int) -> str:
    sample = f"{title} {text}"[:1600]

    def has(*keys: str) -> bool:
        return any(key.lower() in sample.lower() for key in keys)

    if has("谢谢聆听", "谢谢观看", "感谢聆听", "thank you", "q&a"):
        return "end"
    if slide_no == 1 and chars < 180 and tables == 0 and charts == 0:
        return "cover"
    if has("目录", "大纲", "agenda", "outline", "课程安排", "本讲结构", "本章结构"):
        return "agenda"
    if has("学习目标", "教学目标", "本章重点", "重点难点", "掌握", "理解", "了解"):
        return "objectives"
    if has("案例", "情景", "case", "案例分析", "案例讨论"):
        return "case"
    if has("例题", "练习", "习题", "思考题", "计算题", "讨论题", "问答题", "自测"):
        return "exercise"
    if has("小结", "总结", "回顾", "要点", "本章总结", "内容回顾"):
        return "summary"
    if tables > 0:
        return "table"
    if charts > 0:
        return "chart"
    if has("公式", "推导", "计算", "求解", "均衡", "面积", "弹性") or MATH_RE.search(text):
        return "formula"
    if images > 0 and chars < 25:
        return "image_only"
    if chars < 30 and tables == 0 and charts == 0 and images == 0:
        return "section"
    return "concept"


def _write_table_asset(shape, asset_dir: Path, deck_key: str, slide_no: int,
                       idx: int, names: list[str]) -> str:
    rows = []
    for row in shape.table.rows:
        rows.append("\t".join(_clean_cell(cell.text) for cell in row.cells))
    name = f"{deck_key}__s{slide_no:03d}_tbl{idx:02d}.tsv"
    (asset_dir / name).write_text("\n".join(rows) + "\n", encoding="utf-8")
    names.append(f"ppt_assets/{name}")
    return "tables"


def _chart_rows(chart) -> list[list[str]]:
    plots = list(chart.plots)
    if not plots:
        return []
    plot = plots[0]
    try:
        categories = [str(c) for c in list(plot.categories)]
    except Exception:
        categories = []
    series = list(plot.series)
    header = ["category"] + [str(s.name or f"series{i + 1}") for i, s in enumerate(series)]
    values = []
    for s in series:
        try:
            values.append(list(s.values))
        except Exception:
            values.append([])
    rows = [header]
    for ci in range(max(len(categories), max((len(v) for v in values), default=0))):
        row = [categories[ci] if ci < len(categories) else f"{ci + 1}"]
        for vals in values:
            val = vals[ci] if ci < len(vals) else None
            if val is None:
                row.append("")
            elif isinstance(val, (int, float)):
                row.append(f"{val:g}")
            else:
                row.append(str(val))
        rows.append(row)
    return rows


def _write_chart_asset(shape, asset_dir: Path, deck_key: str, slide_no: int,
                       idx: int, names: list[str]) -> bool:
    try:
        rows = _chart_rows(shape.chart)
    except Exception:
        return False
    if len(rows) <= 1:
        return False
    name = f"{deck_key}__s{slide_no:03d}_chart{idx:02d}.tsv"
    (asset_dir / name).write_text(
        "\n".join("\t".join(_clean_cell(c) for c in row) for row in rows) + "\n",
        encoding="utf-8",
    )
    names.append(f"ppt_assets/{name}")
    return True


def _write_image_asset(image, asset_dir: Path, deck_key: str, slide_no: int,
                       idx: int) -> str | None:
    try:
        ext = re.sub(r"[^a-z0-9]", "", str(image.ext or "bin").lower()) or "bin"
        name = f"{deck_key}__s{slide_no:03d}_img{idx:02d}.{ext}"
        (asset_dir / name).write_bytes(image.blob)
        return f"ppt_assets/{name}"
    except Exception:
        return None


def _note_text(slide) -> str:
    try:
        return slide.notes_slide.notes_text_frame.text.strip()
    except Exception:
        return ""


def analyze_pptx(path: Path, out_dir: Path, deck_key: str, assets: bool) -> tuple[list[dict], dict]:
    from pptx import Presentation

    prs = Presentation(str(path))
    asset_dir = out_dir / "ppt_assets"
    if assets:
        asset_dir.mkdir(parents=True, exist_ok=True)
    rows: list[dict] = []
    stats = {"source": str(path), "type": "pptx", "slides": 0, "hidden": 0,
             "tables": 0, "charts": 0, "images": 0, "notes_slides": 0, "assets": 0}
    for slide_no, slide in enumerate(prs.slides, start=1):
        hidden = str(slide._element.get("show", "")).lower() in ("0", "false")
        texts: list[str] = []
        title = ""
        table_count = chart_count = image_count = group_count = 0
        table_idx = chart_idx = image_idx = 0
        asset_names: list[str] = []
        signals = {"red": 0, "bold": 0, "hl": 0, "large": 0}
        warm_fills = 0
        table_chars = 0
        chart_unexported = False
        art_texts = smartart_texts(slide)
        smartart_marker = "relIds" in slide._element.xml
        for shape, depth in iter_shapes(slide.shapes):
            if depth == 0 and not title and getattr(shape, "is_placeholder", False):
                try:
                    ph = shape.placeholder_format
                    if ph.idx == 0 or "TITLE" in str(ph.type):
                        title = _clean_cell(shape.text_frame.text)[:120]
                except Exception:
                    pass
            if getattr(shape, "shapes", None) is not None:
                group_count += 1
            has_tf = getattr(shape, "has_text_frame", False)
            if has_tf:
                try:
                    text = shape.text_frame.text.strip()
                except Exception:
                    text = ""
                if text:
                    texts.append(text)
                    shape_sig = _run_signals(shape)
                    for key in signals:
                        signals[key] += shape_sig[key]
            if getattr(shape, "has_table", False):
                table_count += 1
                try:
                    table_chars += sum(len(_clean_cell(c.text)) for r in shape.table.rows for c in r.cells)
                except Exception:
                    pass
                if assets:
                    table_idx += 1
                    _write_table_asset(shape, asset_dir, deck_key, slide_no, table_idx, asset_names)
            if getattr(shape, "has_chart", False):
                chart_count += 1
                if assets:
                    chart_idx += 1
                    ok_chart = _write_chart_asset(shape, asset_dir, deck_key, slide_no,
                                                  chart_idx, asset_names)
                    if not ok_chart:
                        chart_unexported = True
            image_obj = _shape_image(shape)
            if image_obj is not None:
                image_count += 1
                if assets:
                    candidate = _write_image_asset(image_obj, asset_dir, deck_key,
                                                   slide_no, image_idx + 1)
                    if candidate:
                        image_idx += 1
                        asset_names.append(candidate)
            if _shape_fill_warm(shape):
                warm_fills += 1
        if art_texts:
            texts.extend(art_texts)
        if not title and texts:
            first = _clean_cell(texts[0].splitlines()[0])
            if len(first) <= 80:
                title = first
        notes = _note_text(slide)
        all_text = "\n".join(texts)
        chars = len(re.sub(r"\s+", "", all_text))
        if not title:
            title = _clean_cell(all_text[:80])
        if not title and slide_no == 1:
            title = path.stem
        layout = _guess_layout(title, all_text, chars + table_chars,
                               table_count, chart_count, image_count, slide_no)
        flags = []
        if hidden:
            flags.append("hidden")
        if chars + table_chars < 5 and table_count == 0 and chart_count == 0:
            flags.append("no_text")
        if image_count > 0 and chars + table_chars < 15 and table_count == 0 and chart_count == 0:
            flags.append("image_only")
        if notes:
            flags.append("notes")
        if group_count:
            flags.append("group")
        if art_texts or smartart_marker:
            flags.append("smartart")
        if smartart_marker and not art_texts:
            flags.append("smartart_needs_render")
        if chart_count and chart_unexported:
            flags.append("chart_visual")
        if MATH_RE.search(all_text):
            flags.append("formula_risk")
        sig_parts = [f"{k}={v}" for k, v in signals.items() if v]
        if warm_fills:
            sig_parts.append(f"fill={warm_fills}")
        row = {
            "source": str(path), "slide": slide_no, "hidden": int(hidden),
            "title": title, "chars": chars, "text_shapes": len(texts),
            "tables": table_count, "charts": chart_count, "images": image_count,
            "groups": group_count, "notes_chars": len(re.sub(r"\s+", "", notes)),
            "notes_excerpt": _clean_cell(notes)[:80],
            "signals": ";".join(sig_parts), "layout_guess": layout,
            "flags": ";".join(flags), "assets": ";".join(asset_names),
        }
        rows.append(row)
        stats["slides"] += 1
        stats["hidden"] += int(hidden)
        stats["tables"] += table_count
        stats["charts"] += chart_count
        stats["images"] += image_count
        stats["notes_slides"] += int(bool(notes))
        stats["assets"] += len(asset_names)
    if assets and any(row["assets"] for row in rows):
        asset_dir.mkdir(parents=True, exist_ok=True)
    stats["source"] = path.name
    return rows, stats


def analyze_pdf(path: Path) -> tuple[list[dict], dict]:
    try:
        import pymupdf as fitz
    except Exception:
        import fitz  # type: ignore

    doc = fitz.open(path)
    if doc.needs_pass:
        doc.close()
        raise ValueError("PDF 加密，需密码")
    rows: list[dict] = []
    stats = {"source": path.name, "type": "pdf_slides", "slides": 0, "hidden": 0,
             "tables": 0, "charts": 0, "images": 0, "notes_slides": 0, "assets": 0}
    total = doc.page_count
    for page_no in range(total):
        page = doc[page_no]
        text = page.get_text("text").strip()
        chars = len(re.sub(r"\s+", "", text))
        try:
            images = len(page.get_images(full=True))
        except Exception:
            images = 0
        try:
            drawings = len(page.get_drawings())
        except Exception:
            drawings = 0
        tables = 0
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                found = page.find_tables()
            tables = len(found.tables)
        except Exception:
            pass
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        title = _clean_cell(lines[0])[:80] if lines else ""
        if not title and page_no == 0:
            title = path.stem
        layout = _guess_layout(title, text, chars, tables, 0, images, page_no + 1)
        flags = []
        if chars < 5 and tables == 0:
            flags.append("no_text")
        if images > 0 and chars < 15 and tables == 0:
            flags.append("scan_risk")
        if MATH_RE.search(text):
            flags.append("formula_risk")
        signals = f"text={chars};img={images};draw={drawings};tbl={tables}"
        row = {
            "source": path.name, "slide": page_no + 1, "hidden": 0,
            "title": title, "chars": chars, "text_shapes": 0, "tables": tables,
            "charts": 0, "images": images, "groups": 0,
            "notes_chars": 0, "notes_excerpt": "", "signals": signals,
            "layout_guess": layout, "flags": ";".join(flags), "assets": "",
        }
        rows.append(row)
        stats["slides"] += 1
        stats["tables"] += tables
        stats["images"] += images
    doc.close()
    return rows, stats


def _write_tsv(path: Path, rows: list[dict]) -> None:
    lines = ["\t".join(SLIDE_COLS)]
    for row in rows:
        lines.append("\t".join(_clean_cell(row.get(col, "")) for col in SLIDE_COLS))
    path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def _profile_export_assets() -> bool:
    try:
        import yaml
        profile = Path(__file__).resolve().parent.parent / "assets" / "profile.yaml"
        data = yaml.safe_load(profile.read_text(encoding="utf-8")) or {}
        return bool((data.get("intake") or {}).get("export_ppt_assets", True))
    except Exception:
        return True


def _signal_count(row: dict, key: str) -> int:
    match = re.search(rf"(?:^|;){re.escape(key)}=(\d+)", str(row.get("signals", "")))
    return int(match.group(1)) if match else 0


def audit(input_path: str | Path, out_dir: str | Path, assets: bool | None = None,
          only: str = "all", prefer: str = "pptx", convert_ppt: bool = False) -> dict:
    if assets is None:
        assets = _profile_export_assets()
    source = Path(input_path).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not source.exists():
        raise ValueError(f"输入不存在：{source}")
    if source.is_file():
        if out == source or out == source.parent:
            raise ValueError("输出目录必须与输入文件分开")
        targets = [source]
        root = None
    else:
        root = source
        if out == root or root in out.parents:
            raise ValueError("输出目录不能位于输入材料目录内")
        targets = sorted(p for p in root.rglob("*") if p.is_file())
    out.mkdir(parents=True, exist_ok=True)
    def _allowed(p: Path) -> bool:
        ext = p.suffix.lower()
        if ext not in SUPPORTED:
            return False
        if only == "pptx":
            return ext in {".pptx", ".pptm"}
        if only == "pdf":
            return ext == ".pdf"
        return True

    warnings: list[str] = []
    origin_of: dict[Path, Path] = {p: p for p in targets}
    if convert_ppt and only != "pdf":
        prep = ppt_convert.prepare_legacy(targets, out / "_converted", source_root=root)
        targets, origin_of = prep["work"], prep["origin"]
        warnings.extend(prep["warnings"])
    eligible = [p for p in targets if _allowed(p)]
    prefer_skipped: list[Path] = []
    if only == "all":
        eligible, prefer_skipped = _prefer_same_stem(eligible, prefer)
    if not convert_ppt and only in ("all", "pptx"):
        for legacy in sorted(p for p in targets if p.suffix.lower() in LEGACY):
            warnings.append(f"{legacy.name}: 旧版 .ppt 不支持直读，请另存为 .pptx 或导出 PDF 后再审计")
    elif only == "pdf":
        for legacy in sorted(p for p in targets if p.suffix.lower() in LEGACY):
            warnings.append(f"{legacy.name}: --only pdf 已忽略旧版 .ppt，需先转 PDF 再审计")
    if not eligible:
        extra = ("；" + "；".join(warnings)) if warnings else ""
        raise ValueError("未找到可审计的 .pptx/.pptm/.pdf 课件" + extra)

    def _label(path: Path) -> str:
        origin = origin_of.get(path, path)
        return origin.relative_to(root).as_posix() if root else origin.name

    rels = {p: _label(p) for p in eligible}
    for skipped in prefer_skipped:
        warnings.append(
            f"{_label(skipped)}: 同 stem 同时存在主格式，按 --prefer {prefer} 跳过后备格式（需全量用 --prefer both）")
    stem_to_rels: dict[str, list[str]] = {}
    for p in eligible:
        stem_to_rels.setdefault(Path(rels[p]).stem, []).append(rels[p])
    for stem, group in sorted(stem_to_rels.items()):
        if len(group) > 1:
            warnings.append(
                f"同名多格式：{stem}（{', '.join(group)}）；分开计数，atomize 只接一种来源")
    stem_counts = Counter(_safe_stem(p.stem) for p in eligible)
    deck_keys: dict[Path, str] = {}
    for p in eligible:
        base = _safe_stem(p.stem)
        digest = hashlib.sha1(rels[p].encode("utf-8")).hexdigest()[:6]
        deck_keys[p] = f"{base[:56]}_{digest}" if stem_counts[base] > 1 else base
    all_rows: list[dict] = []
    deck_stats: list[dict] = []
    for p in eligible:
        try:
            if p.suffix.lower() in {".pptx", ".pptm"}:
                rows, stats = analyze_pptx(p, out, deck_keys[p], assets)
            else:
                rows, stats = analyze_pdf(p)
        except Exception as exc:  # noqa: BLE001
            warnings.append(f"{rels[p]}: 审计失败（{exc}）")
            continue
        for row in rows:
            row["source"] = rels[p]
        all_rows.extend(rows)
        stats["source"] = rels[p]
        if origin_of.get(p, p) != p:
            stats["converted_from_ppt"] = True
        deck_stats.append(stats)
    if not all_rows:
        raise ValueError("没有成功审计的幻灯片；" + "；".join(warnings))
    _write_tsv(out / "slides.tsv", all_rows)
    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "input": str(source),
        "output": str(out),
        "assets_exported": bool(assets),
        "counts": {
            "decks": len(deck_stats),
            "slides": len(all_rows),
            "hidden": sum(int(r["hidden"]) for r in all_rows),
            "tables": sum(int(r["tables"]) for r in all_rows),
            "charts": sum(int(r["charts"]) for r in all_rows),
            "images": sum(int(r["images"]) for r in all_rows),
            "notes_slides": sum(1 for r in all_rows if int(r["notes_chars"]) > 0),
            "red_slides": sum(1 for r in all_rows if _signal_count(r, "red") > 0),
            "bold_slides": sum(1 for r in all_rows if _signal_count(r, "bold") > 0),
            "highlight_slides": sum(1 for r in all_rows if _signal_count(r, "hl") > 0),
            "warm_fill_slides": sum(1 for r in all_rows if _signal_count(r, "fill") > 0),
            "image_only_or_scan": sum(
                1 for r in all_rows if "image_only" in r["flags"] or "scan_risk" in r["flags"]),
            "assets": sum(len([a for a in str(r["assets"]).split(";") if a]) for r in all_rows),
        },
        "by_layout": dict(Counter(r["layout_guess"] for r in all_rows)),
        "decks": deck_stats,
        "warnings": warnings,
        "limitations": [
            "红字/加粗/高亮/暖色填充/备注只是检索线索，不是考频或必考证据",
            "layout_guess 为关键词与结构启发式，需结合标题、原页图与老师范围复核",
            "PDF 只审计文本/图片/绘图/表格数量，不导出 PDF 内嵌图；公式与图表需看渲染页",
            "旧版 .ppt 默认需转 .pptx 或 PDF；--convert-ppt 经 LibreOffice 转存到 _converted/ 后审计",
            "图片型页面需看原页并人工核对符号",
        ],
    }
    (out / "ppt_audit.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return payload


def main() -> int:
    parser = argparse.ArgumentParser(description="课件幻灯片识别审计（只读源文件）")
    parser.add_argument("--input", required=True, help="PPTX/PPT/PDF 文件或课件目录")
    parser.add_argument("--out", default="slide_audit_out", help="审计输出目录")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--assets", dest="assets", action="store_true", help="导出图片/表格/图表 TSV")
    group.add_argument("--no-assets", dest="assets", action="store_false", help="不导出图片/表格/图表 TSV")
    parser.add_argument("--only", choices=["all", "pptx", "pdf"], default="all",
                        help="只审计某一种来源格式，避免同名课件重复计数")
    parser.add_argument("--prefer", choices=["pptx", "pdf", "both"], default="pptx",
                        help="同名 PPTX/PDF 同时存在时的主口径；默认 pptx，both 为都审计")
    parser.add_argument("--convert-ppt", action="store_true",
                        help="用 LibreOffice 把旧版 .ppt 转成 .pptx（写 out/_converted/）后再审计")
    parser.set_defaults(assets=None)
    args = parser.parse_args()
    assets = _profile_export_assets() if args.assets is None else args.assets
    try:
        result = audit(args.input, args.out, assets=assets, only=args.only, prefer=args.prefer,
                       convert_ppt=args.convert_ppt)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    counts = result["counts"]
    print(f"已写入 {Path(args.out).resolve()} ：slides.tsv / ppt_audit.json")
    print("课件 {decks} 个，幻灯片 {slides} 页；隐藏 {hidden}；表格 {tables}；图表 {charts}；"
          "图片 {images}；备注页 {notes_slides}".format(**counts))
    print("信号页：红字 {red_slides}、加粗 {bold_slides}、高亮 {highlight_slides}、"
          "暖色填充 {warm_fill_slides}；导出资源 {assets} 个".format(**counts))
    if counts["image_only_or_scan"]:
        print(f"需目视/OCR：{counts['image_only_or_scan']} 页无文本或仅图片")
    for item in result["warnings"]:
        print(f"[提示] {item}")
    print("[边界] 颜色/加粗/备注只是定位线索，不当作考频或必考。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
