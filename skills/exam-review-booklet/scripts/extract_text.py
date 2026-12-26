#!/usr/bin/env python3
"""按页/按张提取 PDF、PPTX、DOCX、文本，保留定位，供清点与分级使用。

用法：
  python extract_text.py --input "材料目录" --out "输出目录/extracted"
  python extract_text.py --input "第05讲.pdf" --out extracted
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from pptx_utils import iter_shapes, smartart_texts
import legacy_parity
import ppt_convert

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SUPPORTED = {".pdf", ".pptx", ".pptm", ".docx", ".md", ".txt"}
PPTX_EXTS = {".pptx", ".pptm"}
PDF_EXTS = {".pdf"}


def prefer_targets(targets: list[Path], prefer: str = "pptx") -> tuple[list[Path], list[dict]]:
    """同 stem 同时存在 PPTX 与 PDF 时，只留主口径，避免课件/备份 PDF 双重计数。

    跨子目录按 stem 匹配（常见于 课件.pptx + PDF/课件.pdf）；若同 stem 有多个主格式
    文件（可能是不同目录下的不同课件），不自动跳过，交人工确认。
    """
    if prefer == "both":
        return targets, []
    primary, secondary = (PPTX_EXTS, PDF_EXTS) if prefer == "pptx" else (PDF_EXTS, PPTX_EXTS)
    groups: dict[str, list[Path]] = {}
    for path in targets:
        ext = path.suffix.lower()
        if ext in PPTX_EXTS | PDF_EXTS:
            groups.setdefault(path.stem.casefold(), []).append(path)
    skip: set[Path] = set()
    for group in groups.values():
        primaries = [p for p in group if p.suffix.lower() in primary]
        if len(primaries) == 1:
            skip.update(p for p in group if p.suffix.lower() in secondary)
    kept = [p for p in targets if p not in skip]
    skipped = [{
        "source": str(p), "status": "skipped",
        "note": f"同 stem 已有唯一主格式，按 --prefer {prefer} 跳过后备格式",
    } for p in targets if p in skip]
    return kept, skipped


def extract_pdf(path: Path) -> tuple[str, dict]:
    try:
        import pymupdf as fitz
    except Exception:
        import fitz  # type: ignore
    doc = fitz.open(path)
    if doc.needs_pass:
        doc.close()
        return "", {"error": "PDF 加密"}
    lines = [f"# {path.name}", ""]
    empty_pages = 0
    for i, page in enumerate(doc, start=1):
        text = page.get_text("text").strip()
        if not text:
            empty_pages += 1
            lines.append(f"[page {i}] （无文本层，需 OCR）")
        else:
            lines.append(f"[page {i}]")
            lines.append(text)
        lines.append("")
    pages = doc.page_count
    doc.close()
    info = {"pages": pages, "empty_pages": empty_pages}
    if empty_pages:
        info["note"] = f"{empty_pages}/{pages} 页无文本层，需 OCR"
    return "\n".join(lines), info


def _iter_pptx_shapes(shapes):
    for shape, _depth in iter_shapes(shapes):
        yield shape


def extract_pptx(path: Path) -> tuple[str, dict]:
    from pptx import Presentation
    prs = Presentation(str(path))
    lines = [f"# {path.name}", ""]
    for i, slide in enumerate(prs.slides, start=1):
        hidden = str(slide._element.get("show", "")).lower() in ("0", "false")
        lines.append(f"[slide {i}]" + ("（隐藏页）" if hidden else ""))
        for shape in _iter_pptx_shapes(slide.shapes):
            if getattr(shape, "has_text_frame", False) and shape.text_frame.text.strip():
                lines.append(shape.text_frame.text.strip())
            if getattr(shape, "has_table", False):
                for row in shape.table.rows:
                    cells = [cell.text.strip().replace("\n", " ") for cell in row.cells]
                    lines.append(" | ".join(cells))
            if getattr(shape, "has_chart", False):
                lines.append("（图表：需从原素材裁切，不重绘）")
        art_texts = smartart_texts(slide)
        if art_texts:
            for art_text in art_texts:
                lines.append(f"SmartArt：{art_text}")
        elif "relIds" in slide._element.xml:
            lines.append("（SmartArt：未解析文本，需渲染/目视核对）")
        try:
            notes = slide.notes_slide.notes_text_frame.text.strip()
            if notes:
                lines.append(f"备注：{notes}")
        except Exception:
            pass
        lines.append("")
    return "\n".join(lines), {"pages": len(prs.slides)}


def extract_docx(path: Path) -> tuple[str, dict]:
    from docx import Document
    doc = Document(str(path))
    lines = [f"# {path.name}", ""]
    for i, para in enumerate(doc.paragraphs, start=1):
        text = para.text.strip()
        if not text:
            continue
        style = (para.style.name or "").lower()
        prefix = f"[para {i}]"
        if "heading" in style or "标题" in style:
            prefix = f"[标题 {i}]"
        lines.append(f"{prefix} {text}")
    for ti, table in enumerate(doc.tables, start=1):
        lines.append(f"[表 {ti}]")
        for row in table.rows:
            lines.append(" | ".join(cell.text.strip().replace("\n", " ") for cell in row.cells))
        lines.append("")
    return "\n".join(lines), {"pages": len(doc.paragraphs), "tables": len(doc.tables)}


def extract_text_file(path: Path) -> tuple[str, dict]:
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        text = path.read_text(encoding="gbk")
    return f"# {path.name}\n\n{text}\n", {"chars": len(text)}


def target_path(path: Path, out_dir: Path, source_root: Path | None, used: set[Path]) -> Path:
    if source_root is not None and source_root.is_dir():
        rel = path.relative_to(source_root)
        target = out_dir / rel.parent / f"{path.stem}.txt"
    else:
        target = out_dir / f"{path.stem}.txt"
    if target in used:
        ext = path.suffix.lstrip(".").lower() or "src"
        target = target.with_name(f"{target.stem}__{ext}{target.suffix}")
    n = 2
    base = target
    while target in used:
        target = base.with_name(f"{base.stem}_{n}{base.suffix}")
        n += 1
    used.add(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    return target


def process(path: Path, out_dir: Path, source_root: Path | None = None,
            used: set[Path] | None = None, origin: Path | None = None,
            convert_note: str = "") -> dict:
    ext = path.suffix.lower()
    label_path = origin or path
    if ext not in SUPPORTED:
        return {"source": str(label_path), "status": "skipped", "note": "不支持的格式"}
    try:
        if ext == ".pdf":
            text, info = extract_pdf(path)
        elif ext in {".pptx", ".pptm"}:
            text, info = extract_pptx(path)
        elif ext == ".docx":
            text, info = extract_docx(path)
        else:
            text, info = extract_text_file(path)
    except Exception as exc:  # noqa: BLE001
        return {"source": str(path), "status": "error", "note": str(exc)}
    target = target_path(label_path, out_dir, source_root, used if used is not None else set())
    target.write_text(text, encoding="utf-8")
    result = {
        "source": str(label_path),
        "output": str(target),
        "status": "ok",
        "chars": len(text),
        **info,
    }
    if origin is not None and origin != path:
        result["converted_pptx"] = str(path)
        if convert_note:
            result["note"] = convert_note
    return result


def attach_backup_parity(manifest: list[dict], backup_map: dict[Path, Path],
                         min_mean: float = legacy_parity.DEFAULT_MIN_MEAN,
                         min_page: float = legacy_parity.DEFAULT_MIN_PAGE) -> list[dict]:
    """给已转换 .ppt 的提取结果附加 backup_pdf/backup_parity，返回完整报告。"""
    lookup = {Path(k).resolve(): Path(v) for k, v in backup_map.items()}
    reports: list[dict] = []
    for item in manifest:
        if item.get("status") != "ok" or not item.get("converted_pptx"):
            continue
        try:
            origin = Path(str(item.get("source", ""))).resolve()
        except Exception:
            continue
        backup = lookup.get(origin)
        if not backup:
            continue
        try:
            rep = legacy_parity.compare_files(item["converted_pptx"], backup,
                                              min_mean=min_mean, min_page=min_page)
        except Exception as exc:  # noqa: BLE001
            rep = {"status": "error", "error": str(exc),
                   "converted_pptx": item["converted_pptx"], "backup_pdf": str(backup)}
        item["backup_pdf"] = str(backup)
        item["backup_parity"] = legacy_parity.compact(rep)
        reports.append(rep)
    return reports


def main() -> int:
    parser = argparse.ArgumentParser(description="按页/按张提取材料文本")
    parser.add_argument("--input", required=True, help="文件或目录")
    parser.add_argument("--out", default="extracted", help="输出目录")
    parser.add_argument("--ext", default=None, help="只提取指定扩展名，逗号分隔，如 .pptx,.pdf")
    parser.add_argument("--prefer", choices=["pptx", "pdf", "both"], default="pptx",
                        help="同 stem 同时有 PPTX/PDF 时的主口径；默认 pptx，both 为都保留")
    parser.add_argument("--convert-ppt", action="store_true",
                        help="用 LibreOffice 把旧版 .ppt 转成 .pptx（写 raw/_converted/）后再提取")
    args = parser.parse_args()
    supported = SUPPORTED | (ppt_convert.LEGACY if args.convert_ppt else set())
    allowed = supported
    if args.ext:
        allowed = {x.strip().lower() if x.strip().startswith(".") else "." + x.strip().lower()
                   for x in args.ext.split(",") if x.strip()}
        allowed &= supported
        if not allowed:
            print(f"[ERROR] --ext 没有可支持的扩展名：{args.ext}")
            return 2

    source = Path(args.input).expanduser().resolve()
    out_dir = Path(args.out).expanduser().resolve()
    if not source.exists():
        print(f"[ERROR] 输入不存在：{source}")
        return 2

    def overlaps(a: Path, b: Path) -> bool:
        try:
            return a == b or a.is_relative_to(b) or b.is_relative_to(a)
        except ValueError:
            return False

    if overlaps(source, out_dir):
        print("[ERROR] 输出目录必须与输入材料分开（不能是输入目录本身、上级或子目录）。")
        return 2
    if source.is_file():
        if source.suffix.lower() == ".ppt" and not args.convert_ppt:
            print("[ERROR] 旧版 .ppt 需加 --convert-ppt（依赖 LibreOffice）或先另存为 .pptx/PDF。")
            return 2
        if source.suffix.lower() not in allowed:
            print(f"[ERROR] 文件类型未被 --ext 选中：{source.suffix}")
            return 2
        targets = [source]
    else:
        targets = sorted(
            p for p in source.rglob("*")
            if p.is_file() and p.suffix.lower() in allowed
        )
        if not args.convert_ppt:
            legacy = [p for p in source.rglob("*") if p.is_file() and p.suffix.lower() in ppt_convert.LEGACY]
            if legacy:
                print(f"[提示] 发现 {len(legacy)} 个旧版 .ppt 未提取；加 --convert-ppt 可自动转 .pptx")
    if not targets:
        print("[ERROR] 没有匹配的可提取文件。")
        return 2
    root = source if source.is_dir() else None
    prep_errors: list[dict] = []
    origin_of: dict[Path, Path] = {p: p for p in targets}
    notes: dict[Path, str] = {}
    backup_map: dict[Path, Path] = {}
    prep_skipped: list[dict] = []
    if args.convert_ppt:
        originals = list(targets)
        for p in originals:
            if p.suffix.lower() in ppt_convert.LEGACY:
                backup = legacy_parity.find_backup_pdf(p, originals)
                if backup is not None:
                    backup_map[p] = backup
        prep = ppt_convert.prepare_legacy(targets, out_dir / "_converted", source_root=root)
        targets, origin_of, notes = prep["work"], prep["origin"], prep["notes"]
        prep_errors = prep["errors"]
        prep_skipped = prep.get("skipped", [])
        for warning in prep["warnings"]:
            print(f"[提示] {warning}")
    targets, skipped = prefer_targets(targets, args.prefer)
    skipped_fixed = []
    for item in skipped:
        work_path = Path(item["source"])
        origin = origin_of.get(work_path, work_path)
        note = item["note"]
        if origin != work_path and origin in notes:
            note = f"{note}（原文件为旧版 .ppt，已转 .pptx）"
        skipped_fixed.append({"source": str(origin), "status": "skipped", "note": note})
    if not targets:
        print("[ERROR] 应用 --prefer 后没有可提取的文件。")
        return 2
    out_dir.mkdir(parents=True, exist_ok=True)
    used: set[Path] = set()
    manifest = []
    for path in targets:
        origin = origin_of.get(path)
        manifest.append(process(path, out_dir, source_root=root, used=used,
                                origin=origin if origin and origin != path else None,
                                convert_note=notes.get(origin, "") if origin else ""))
    manifest.extend(prep_errors)
    manifest.extend(prep_skipped)
    manifest.extend(skipped_fixed)
    if backup_map:
        parity_reports = attach_backup_parity(manifest, backup_map)
        if parity_reports:
            pdir = out_dir / "_converted"
            pdir.mkdir(parents=True, exist_ok=True)
            (pdir / "convert_parity.json").write_text(
                json.dumps(parity_reports, ensure_ascii=False, indent=2), encoding="utf-8")
            for item in manifest:
                par = item.get("backup_parity")
                if not par:
                    continue
                label = Path(str(item.get("source", ""))).name
                if par.get("status") == "match":
                    print(f"  [提示] {label}: 转换件与 PDF 后备一致"
                          f"（{par['pages_pptx']} 页，文本均值 {par['mean_similarity']:.3f}）")
                else:
                    print(f"  [提示] {label}: 转换件与 PDF 后备核对={par.get('status')}"
                          f"（页 {par.get('pages_pptx')}/{par.get('pages_pdf')}，"
                          f"均值 {par.get('mean_similarity')}；需人工核对）")
    manifest_path = out_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    ok = [item for item in manifest if item.get("status") == "ok"]
    print(f"提取 {len(ok)}/{len(manifest)} 个文件 → {out_dir}")
    for item in manifest:
        if item.get("status") != "ok":
            print(f"  [跳过/失败] {Path(item['source']).name}: {item.get('note', '')}")
    for item in ok:
        note = item.get("note")
        if note:
            print(f"  [提示] {Path(item['source']).name}: {note}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())