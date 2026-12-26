#!/usr/bin/env python3
"""按 slide_audit 标记只渲染必要幻灯片为 PNG（PPTX 经 LibreOffice 转 PDF，再 PyMuPDF 渲染）。

只读源文件；输出 renders/、render_manifest.tsv、render_audit.json。
默认只渲染高风险页（公式/图表/图片/扫描/SmartArt 待渲染）；--all 才全册渲染。

用法：
  python render_slides.py --input "课件目录" --from-audit audit/slides.tsv --out renders_out
  python render_slides.py --input "第1讲.pdf" --out renders_out --all
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

import ppt_convert

SUPPORTED = {".pptx", ".pptm", ".pdf"}
LEGACY = {".ppt"}
DEFAULT_FLAGS = {"image_only", "scan_risk", "formula_risk", "smartart_needs_render",
                 "chart_visual", "no_text"}
DEFAULT_LAYOUTS = {"formula", "chart", "image_only"}
MANIFEST_COLS = ["source", "slide", "reason", "dpi", "width", "height", "png", "method"]


def _clean(value: object) -> str:
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _safe_stem(name: str) -> str:
    cleaned = re.sub(r"[^\w\u4e00-\u9fff.-]+", "_", name).strip("._")
    return (cleaned or "deck")[:70]


def _load_audit(path: Path) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        header = handle.readline().rstrip("\r\n").split("\t")
        for raw in handle:
            if not raw.strip():
                continue
            vals = raw.rstrip("\r\n").split("\t")
            rows.append({name: (vals[i] if i < len(vals) else "") for i, name in enumerate(header)})
    return rows


def _select_reason(row: dict[str, str], flags: set[str], layouts: set[str]) -> str:
    row_flags = {x.strip() for x in str(row.get("flags", "")).split(";") if x.strip()}
    reasons = sorted(row_flags & flags)
    layout = str(row.get("layout_guess", "")).strip()
    if layout in layouts:
        reasons.append(f"layout={layout}")
    return ";".join(dict.fromkeys(reasons))


def render_pdf_pages(pdf_path: Path, out_dir: Path, deck_key: str,
                     selected: dict[int, str], dpi: int = 130) -> list[dict]:
    import pymupdf as fitz
    rows: list[dict] = []
    render_dir = out_dir / "renders"
    render_dir.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(pdf_path)
    try:
        for slide_no in sorted(selected):
            if slide_no < 1 or slide_no > doc.page_count:
                continue
            page = doc[slide_no - 1]
            pix = page.get_pixmap(matrix=fitz.Matrix(dpi / 72.0, dpi / 72.0), alpha=False)
            name = f"{deck_key}__s{slide_no:03d}.png"
            pix.save(str(render_dir / name))
            rows.append({
                "slide": slide_no, "reason": selected[slide_no], "dpi": dpi,
                "width": pix.width, "height": pix.height,
                "png": f"renders/{name}", "method": "pdf-direct",
            })
    finally:
        doc.close()
    return rows


def find_soffice() -> str | None:
    found = shutil.which("soffice") or shutil.which("libreoffice")
    if found:
        return found
    for candidate in (
        r"C:\Program Files\LibreOffice\program\soffice.exe",
        r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
    ):
        if Path(candidate).exists():
            return candidate
    return None


def convert_pptx_to_pdf(pptx_path: Path, tmp_dir: Path, soffice: str,
                        timeout: int = 300) -> tuple[Path | None, str]:
    cmd = [soffice, "--headless", "--convert-to", "pdf", "--outdir", str(tmp_dir), str(pptx_path)]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                              errors="replace", timeout=timeout)
    except Exception as exc:  # noqa: BLE001
        return None, f"LibreOffice 调用失败：{exc}"
    pdf = tmp_dir / f"{pptx_path.stem}.pdf"
    if proc.returncode != 0 or not pdf.exists():
        tail = (proc.stderr or proc.stdout or "").strip()[-300:]
        return None, f"PPTX 转 PDF 失败（exit={proc.returncode}）：{tail}"
    return pdf, ""


def _match_audit(rows: list[dict[str, str]], target: Path, root: Path | None,
                 rel_label: str | None = None) -> list[dict[str, str]]:
    rel = rel_label or (target.relative_to(root).as_posix() if root else target.name)
    exact = [r for r in rows if r.get("source", "") == rel]
    if exact:
        return exact
    label_path = Path(rel)
    by_name = [r for r in rows if Path(r.get("source", "")).name == label_path.name]
    if by_name:
        return by_name
    # stem 兜底只允许同扩展名，避免未审计的同 stem PDF 借用 PPTX 的审计行
    suffix = label_path.suffix.lower()
    return [r for r in rows
            if Path(r.get("source", "")).stem == label_path.stem
            and Path(str(r.get("source", ""))).suffix.lower() == suffix]


def render(input_path: str | Path, out_dir: str | Path, audit_tsv: str | Path | None = None,
           dpi: int = 130, all_pages: bool = False, flags: set[str] | None = None,
           layouts: set[str] | None = None, prefer: str = "pptx",
           timeout: int = 300, convert_ppt: bool = False) -> dict:
    source = Path(input_path).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not source.exists():
        raise ValueError(f"输入不存在：{source}")
    allowed = SUPPORTED | (LEGACY if convert_ppt else set())
    if source.is_file():
        if out == source or out == source.parent or source.is_relative_to(out):
            raise ValueError("输出目录必须与输入文件分开")
        root = None
        targets = [source] if source.suffix.lower() in allowed else []
    else:
        root = source
        if out == root or out.is_relative_to(root) or root.is_relative_to(out):
            raise ValueError("输出目录必须在输入目录之外")
        targets = sorted(p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in allowed)
    if not targets:
        raise ValueError("未找到可渲染的 .pptx/.pptm/.pdf 文件（旧版 .ppt 需 --convert-ppt 或先转 PDF）")
    flags = set(DEFAULT_FLAGS if flags is None else flags)
    layouts = set(DEFAULT_LAYOUTS if layouts is None else layouts)
    audit_rows = _load_audit(Path(audit_tsv).expanduser().resolve()) if audit_tsv else []
    out.mkdir(parents=True, exist_ok=True)
    soffice = find_soffice()
    warnings: list[str] = []
    manifest: list[dict] = []
    decks: list[dict] = []
    origin_of: dict[Path, Path] = {p: p for p in targets}
    if convert_ppt and any(p.suffix.lower() in LEGACY for p in targets):
        prep = ppt_convert.prepare_legacy(targets, out / "_converted", source_root=root)
        targets, origin_of = prep["work"], prep["origin"]
        warnings.extend(prep["warnings"])
    if not targets:
        raise ValueError("旧版 .ppt 转换失败，且没有可渲染的 .pptx/.pptm/.pdf 文件")
    target_labels: list[tuple[Path, str]] = []
    for p in targets:
        origin = origin_of.get(p, p)
        rel = origin.relative_to(root).as_posix() if root else origin.name
        target_labels.append((p, rel))
    # avoid same stem collisions in render filenames
    counts = Counter(_safe_stem(Path(rel).stem) for _, rel in target_labels)
    for target, rel in target_labels:
        digest = hashlib.sha1(rel.encode("utf-8")).hexdigest()[:6]
        deck_key = (f"{_safe_stem(Path(rel).stem)[:56]}_{digest}"
                    if counts[_safe_stem(Path(rel).stem)] > 1 else _safe_stem(Path(rel).stem))
        selected: dict[int, str] = {}
        expected_pages: int | None = None
        matching = _match_audit(audit_rows, target, root, rel_label=rel) if audit_rows else []
        if all_pages or not audit_tsv:
            if target.suffix.lower() == ".pdf":
                import pymupdf as fitz
                with fitz.open(target) as doc:
                    expected_pages = doc.page_count
            else:
                from pptx import Presentation
                expected_pages = len(Presentation(str(target)).slides)
            selected = {n: "all" for n in range(1, expected_pages + 1)}
        elif matching:
            for row in matching:
                try:
                    slide_no = int(str(row.get("slide", "0")).strip())
                except ValueError:
                    continue
                reason = _select_reason(row, flags, layouts)
                if reason:
                    selected[slide_no] = reason
            expected_pages = max((int(str(r.get("slide", "0"))) for r in matching), default=None)
        else:
            warnings.append(f"{rel}: 审计中没有匹配来源，已跳过")
            continue
        if not selected:
            decks.append({"source": rel, "selected": 0, "rendered": 0})
            continue
        rendered: list[dict] = []
        try:
            if target.suffix.lower() == ".pdf":
                rendered = render_pdf_pages(target, out, deck_key, selected, dpi)
            else:
                if not soffice:
                    warnings.append(f"{rel}: 未找到 LibreOffice/soffice，未渲染 PPTX")
                else:
                    with tempfile.TemporaryDirectory(prefix="erb_lo_") as td:
                        pdf, err = convert_pptx_to_pdf(target, Path(td), soffice, timeout=timeout)
                        if pdf is None:
                            warnings.append(f"{rel}: {err}")
                        else:
                            import pymupdf as fitz
                            with fitz.open(pdf) as doc:
                                page_count = doc.page_count
                            if expected_pages is not None and matching and page_count != expected_pages:
                                warnings.append(
                                    f"{rel}: 转换后 PDF {page_count} 页 ≠ 审计最大页 {expected_pages}，跳过以防错页")
                            elif expected_pages is not None and not matching and page_count != expected_pages:
                                warnings.append(
                                    f"{rel}: 转换后 PDF {page_count} 页 ≠ 原幻灯片 {expected_pages} 页，跳过以防错页")
                            else:
                                rendered = render_pdf_pages(pdf, out, deck_key, selected, dpi)
                                for row in rendered:
                                    row["method"] = "pptx->pdf"
            for row in rendered:
                row["source"] = rel
                manifest.append(row)
            decks.append({"source": rel, "selected": len(selected), "rendered": len(rendered)})
        except Exception as exc:  # noqa: BLE001
            warnings.append(f"{rel}: 渲染失败（{exc}）")
            decks.append({"source": rel, "selected": len(selected), "rendered": len(rendered)})
    manifest_path = out / "render_manifest.tsv"
    lines = ["\t".join(MANIFEST_COLS)]
    for row in manifest:
        lines.append("\t".join(_clean(row.get(c, "")) for c in MANIFEST_COLS))
    manifest_path.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "input": str(source), "output": str(out), "dpi": dpi,
        "all_pages": bool(all_pages),
        "flags": sorted(flags), "layouts": sorted(layouts),
        "counts": {"decks": len(decks), "selected": sum(d["selected"] for d in decks),
                   "rendered": len(manifest)},
        "by_reason": dict(Counter(r["reason"] for r in manifest)),
        "decks": decks, "warnings": warnings,
        "limitations": [
            "PPTX 渲染依赖本机 LibreOffice；页面映射按 1:1 页序，页数不一致时跳过并告警",
            "渲染页只作公式/图表/图片/SmartArt 人工核对依据，不自动提升证据等级",
            "未命中 flags/layouts 的普通概念页默认不渲染，可用 --all 全册渲染",
            "旧版 .ppt 需 --convert-ppt（依赖 LibreOffice，写 _converted/）或先转 PDF",
        ],
    }
    (out / "render_audit.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return payload


def main() -> int:
    ap = argparse.ArgumentParser(description="按审计结果只渲染必要幻灯片为 PNG")
    ap.add_argument("--input", required=True, help="PPTX/PDF 文件或目录")
    ap.add_argument("--out", default="render_out", help="渲染输出目录")
    ap.add_argument("--from-audit", default=None, help="slide_audit.py 的 slides.tsv")
    ap.add_argument("--dpi", type=int, default=130)
    ap.add_argument("--all", action="store_true", help="忽略审计筛选，全册渲染")
    ap.add_argument("--flags", default=None, help="逗号分隔的额外 flags，覆盖默认高风险 flags")
    ap.add_argument("--layouts", default=None, help="逗号分隔的额外 layouts，覆盖默认 layouts")
    ap.add_argument("--convert-ppt", action="store_true",
                    help="用 LibreOffice 把旧版 .ppt 转成 .pptx（写 out/_converted/）后渲染")
    args = ap.parse_args()
    flags = {x.strip() for x in args.flags.split(",") if x.strip()} if args.flags is not None else None
    layouts = {x.strip() for x in args.layouts.split(",") if x.strip()} if args.layouts is not None else None
    try:
        res = render(args.input, args.out, audit_tsv=args.from_audit, dpi=args.dpi,
                     all_pages=args.all, flags=flags, layouts=layouts,
                     convert_ppt=args.convert_ppt)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(f"已写入 {Path(args.out).resolve()} ：render_manifest.tsv / render_audit.json")
    print(f"选中 {res['counts']['selected']} 页，渲染 {res['counts']['rendered']} 页 → renders/")
    for warn in res["warnings"]:
        print(f"[提示] {warn}")
    print("[边界] 渲染页只作目视核对依据，不自动提升证据等级或宣称已校对。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())