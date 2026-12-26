#!/usr/bin/env python3
"""对交付 PDF 跑机检：页数/A4、未解析引用、直引号、字体嵌入、墨量、孤立标题、页眉重复编号、页底空白提示。

用法：
  python verify_pdf.py --pdf "复习册.pdf" --tex-dir source
  python verify_pdf.py --pdf "复习册.pdf" --tex-dir source --report verify_report.txt
退出码 1 表示机检未通过（不交付）。
"""
from __future__ import annotations

import argparse
import json
import re
import statistics
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

A4_W, A4_H = 595.28, 841.89
BLANK_LEAK_RE = re.compile(
    r"(答案速查|答案与解析|答案解析|参考答案|【答案】|正确答案|答案\s*[：:]|解析\s*[：:]|"
    r"易错\s*[：:]|回查|遮住答案|对照解析|查看答案|核对答案|答案见|翻到答案)"
)


def blank_text_leaks(text: str) -> list[str]:
    """无答案版 PDF 文本里不得出现的答案/解析/易错/回查标签。"""
    return sorted(set(m.group(1).strip() for m in BLANK_LEAK_RE.finditer(text or "")))


def blank_doc_leaks(doc, text: str) -> list[str]:
    """同时核正文、PDF 元数据与书签标题，避免答案词只藏在元数据/目录里。"""
    meta = doc.metadata or {}
    extra = " ".join(str(meta.get(k) or "") for k in ("title", "subject", "keywords"))
    try:
        toc_text = " ".join(str(row[1]) for row in doc.get_toc(simple=True) if len(row) > 1)
    except Exception:
        toc_text = ""
    return blank_text_leaks("\n".join([text or "", extra, toc_text]))


def _load_fitz():
    try:
        import pymupdf as fitz
        return fitz
    except Exception:
        import fitz  # type: ignore
        return fitz


def _load_numpy():
    try:
        import numpy as np
        return np
    except Exception:
        return None


def _strip_comment(line: str) -> str:
    """去掉未转义的 % 注释。"""
    out = []
    escaped = False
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


def count_straight_quotes(tex_dir: Path | None) -> int:
    if not tex_dir or not tex_dir.exists():
        return 0
    total = 0
    for pattern in ("*.tex",):
        for path in tex_dir.rglob(pattern):
            try:
                text = path.read_text(encoding="utf-8")
            except Exception:
                continue
            for line in text.splitlines():
                total += _strip_comment(line).count('"')
    return total


def header_duplicate_pages(doc) -> list[int]:
    """页眉里出现两个编号（如 6.3 3.3 标题）的页。"""
    bad = []
    pattern = re.compile(r"\b\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\S")
    for idx, page in enumerate(doc, start=1):
        h = page.rect.height
        try:
            blocks = page.get_text("dict")["blocks"]
        except Exception:
            continue
        parts = []
        for block in blocks:
            if block.get("type") != 0:
                continue
            for line in block["lines"]:
                if line["bbox"][1] < h * 0.10:
                    parts.append("".join(s["text"] for s in line["spans"]))
        header = " ".join(parts).strip()
        if header and pattern.search(header):
            bad.append(idx)
    return bad


def orphan_headings(doc, body_size: float) -> list[tuple[int, str]]:
    """页末孤立标题：页末内容行的字号明显大于正文且文字很短。"""
    found = []
    for idx, page in enumerate(doc, start=1):
        try:
            blocks = page.get_text("dict")["blocks"]
        except Exception:
            continue
        lines = []
        for block in blocks:
            if block.get("type") != 0:
                continue
            for line in block["lines"]:
                spans = line["spans"]
                if not spans:
                    continue
                text = "".join(s["text"] for s in spans).strip()
                if not text:
                    continue
                y1 = line["bbox"][3]
                if y1 > page.rect.height - 55:
                    continue  # 页脚
                size = max(s["size"] for s in spans)
                lines.append((y1, size, text))
        if not lines:
            continue
        lines.sort()
        y1, size, text = lines[-1]
        if size >= body_size * 1.25 and len(text) <= 40:
            found.append((idx, text[:30]))
    return found


def page_layout_hints(doc, gap_threshold: float = 0.30) -> list[dict]:
    """提示页底大段空白/无内容页：内容最低点距可用页底超过阈值（不参与 pass/fail）。"""
    if gap_threshold <= 0:
        return []
    hints: list[dict] = []
    for idx, page in enumerate(doc, start=1):
        h = page.rect.height
        usable_bottom = h * 0.95
        bottom = 0.0
        has_content = False
        try:
            blocks = page.get_text("dict")["blocks"]
        except Exception:
            blocks = []
        for block in blocks:
            if block.get("type") == 0:
                for line in block.get("lines", []):
                    text = "".join(s.get("text", "") for s in line.get("spans", [])).strip()
                    if not text:
                        continue
                    x0, y0, x1, y1 = line.get("bbox", (0, 0, 0, 0))
                    if y1 <= h * 0.07 or y0 >= usable_bottom:
                        continue
                    has_content = True
                    bottom = max(bottom, y1)
            else:
                r = block.get("bbox")
                if r:
                    x0, y0, x1, y1 = r
                    if y0 >= usable_bottom or y1 <= h * 0.07:
                        continue
                    has_content = True
                    bottom = max(bottom, y1)
        try:
            for drawing in page.get_drawings():
                r = drawing.get("rect")
                if not r:
                    continue
                if r.y1 <= h * 0.09 or r.y0 >= usable_bottom:
                    continue
                if r.height * r.width > page.rect.width * page.rect.height * 0.80:
                    continue  # 整页底色/背景框不算内容
                if r.height < 2 and r.y0 > h * 0.85:
                    continue  # 页脚横线等装饰
                has_content = True
                bottom = max(bottom, r.y1)
        except Exception:
            pass
        try:
            for info in page.get_image_info():
                r = info.get("bbox")
                if not r:
                    continue
                if r[1] >= usable_bottom or r[3] <= h * 0.07:
                    continue
                has_content = True
                bottom = max(bottom, r[3])
        except Exception:
            pass
        if not has_content:
            hints.append({"page": idx, "bottom_gap_pct": 100.0, "kind": "blank_or_header_footer_only"})
            continue
        gap = max(0.0, (usable_bottom - bottom) / h)
        if gap > gap_threshold:
            hints.append({"page": idx, "bottom_gap_pct": round(gap * 100, 1), "kind": "bottom_gap"})
    return hints


def design_checks(doc, pdf_path: Path, bookmarks_required: bool = True) -> dict:
    """设计/无障碍机检：元数据、书签、图片有效分辨率、贴边文字。"""
    problems: list[str] = []
    warnings: list[str] = []
    meta = {}
    try:
        meta = doc.metadata or {}
    except Exception:
        pass
    title = str(meta.get("title") or "").strip()
    subject = str(meta.get("subject") or "").strip()
    keywords = str(meta.get("keywords") or "").strip()
    lang = ""
    try:
        typ, val = doc.xref_get_key(doc.pdf_catalog(), "Lang")
        if typ != "null":
            lang = str(val).strip("()<> ")
    except Exception:
        pass
    if not title:
        problems.append("PDF 元数据缺少标题（检查模板 \\setcourse/\\hypersetup）")
    if not subject:
        warnings.append("PDF 元数据缺少 subject")
    if not keywords:
        warnings.append("PDF 元数据缺少 keywords")
    if not lang:
        warnings.append("PDF 元数据缺少语言 Lang（应为 zh-CN）")
    pages = doc.page_count
    toc_n = len(doc.get_toc() or [])
    if bookmarks_required and pages >= 5 and toc_n < 2:
        problems.append(f"多页册（{pages} 页）PDF 书签不足（{toc_n} 条），需有章节 \\section/\\bchapter 导航")
    low_res: list[dict] = []
    for idx, page in enumerate(doc, start=1):
        try:
            infos = page.get_image_info(xrefs=True)
        except Exception:
            infos = []
        for info in infos:
            bbox = info.get("bbox")
            iw, ih = info.get("width") or 0, info.get("height") or 0
            if not bbox or not iw or not ih:
                continue
            bw = (bbox[2] - bbox[0]) / 72.0
            bh = (bbox[3] - bbox[1]) / 72.0
            if bw <= 0 or bh <= 0:
                continue
            dpi = min(iw / bw, ih / bh)
            if dpi < 110:
                low_res.append({"page": idx, "dpi": round(dpi, 1),
                                "pixels": f"{int(iw)}x{int(ih)}"})
    if low_res:
        pages_txt = "、".join(str(x["page"]) for x in low_res[:8])
        warnings.append(f"低分辨率图片 {len(low_res)} 处（<110dpi，页 {pages_txt}）")
    edge_pages: list[int] = []
    margin = 10.0
    for idx, page in enumerate(doc, start=1):
        try:
            blocks = page.get_text("dict")["blocks"]
        except Exception:
            blocks = []
        for block in blocks:
            if block.get("type") != 0:
                continue
            x0, y0, x1, y1 = block.get("bbox", (0, 0, 0, 0))
            if x0 < margin or y0 < margin or x1 > page.rect.width - margin or y1 > page.rect.height - margin:
                edge_pages.append(idx)
                break
    if edge_pages:
        warnings.append("文字过近纸边（<10pt）：页 " + "、".join(map(str, edge_pages[:8])))
    return {
        "metadata": {"title": bool(title), "subject": bool(subject),
                     "keywords": bool(keywords), "lang": lang or None},
        "bookmarks": toc_n, "bookmarks_required": bookmarks_required,
        "low_res_images": low_res, "edge_text_pages": edge_pages,
        "problems": problems, "warnings": warnings,
    }


def colored_page_ratios(doc, fitz, np) -> list[float]:
    """每页彩色像素占比（%）；黑白打印版应接近 0。"""
    if np is None:
        return []
    ratios = []
    for page in doc:
        pix = page.get_pixmap(dpi=72, colorspace=fitz.csRGB)
        arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, 3).astype(np.int16)
        hi = arr.max(axis=2)
        lo = arr.min(axis=2)
        colored = (hi - lo > 24) & (hi > 60)
        ratios.append(float(colored.mean() * 100.0))
    return ratios


def run_checks(pdf_path: Path, tex_dir: Path | None = None,
               ink_warn: float = 45.0, ink_fail: float = 55.0,
               palette: str = "auto", layout_gap: float = 0.30,
               blank: bool = False, design: bool = False,
               bookmarks_required: bool = True) -> dict:
    fitz = _load_fitz()
    np = _load_numpy()
    doc = fitz.open(pdf_path)
    pages = doc.page_count
    if pages == 0:
        doc.close()
        return {"pdf": str(pdf_path), "pages": 0, "pass": False, "reasons": ["PDF 没有页面"]}

    w, h = doc[0].rect.width, doc[0].rect.height
    a4 = abs(w - A4_W) < 6 and abs(h - A4_H) < 6
    toc = doc.get_toc()
    text = "".join(page.get_text("text") for page in doc)
    unresolved = text.count("??")
    blank_leaks = blank_doc_leaks(doc, text) if blank else []

    color_ratios = colored_page_ratios(doc, fitz, np)
    inks = []
    if np is not None:
        for page in doc:
            pix = page.get_pixmap(dpi=100, colorspace=fitz.csGRAY)
            arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
            inks.append(float((arr < 245).mean() * 100.0))

    nonembedded = set()
    for page in doc:
        try:
            for font in page.get_fonts(full=True):
                ext = font[1] if len(font) > 1 else ""
                base = font[3] if len(font) > 3 else font[0]
                if ext in ("", "n/a", None):
                    nonembedded.add(str(base))
        except Exception:
            pass

    sizes = []
    for page in doc:
        try:
            for block in page.get_text("dict")["blocks"]:
                if block.get("type") != 0:
                    continue
                for line in block["lines"]:
                    for span in line["spans"]:
                        if span.get("text", "").strip():
                            sizes.append(float(span["size"]))
        except Exception:
            pass
    body_size = statistics.median(sizes) if sizes else 10.0

    orphans = orphan_headings(doc, body_size)
    dup_headers = header_duplicate_pages(doc)
    layout_hints = page_layout_hints(doc, layout_gap) if layout_gap > 0 else []
    design_res = design_checks(doc, pdf_path, bookmarks_required) if design else None
    doc.close()

    quotes = count_straight_quotes(tex_dir)
    ink_avg = round(sum(inks) / len(inks), 1) if inks else None
    ink_max = round(max(inks), 1) if inks else None
    ink_max_page = (inks.index(max(inks)) + 1) if inks else None
    color_max = round(max(color_ratios), 2) if color_ratios else None
    color_max_page = (color_ratios.index(max(color_ratios)) + 1) if color_ratios else None

    reasons = []
    if not a4:
        reasons.append(f"页面不是 A4（{w:.1f}x{h:.1f}）")
    if unresolved:
        reasons.append(f"未解析引用 {unresolved} 处")
    if quotes:
        reasons.append(f"源码直引号 {quotes} 处")
    if nonembedded:
        reasons.append(f"未嵌入字体：{'、'.join(sorted(nonembedded)[:5])}")
    if orphan_headings and len(orphans) > 3:
        reasons.append(f"页末孤立标题 {len(orphans)} 处（>3）")
    if dup_headers:
        reasons.append(f"页眉重复编号：第 {', '.join(map(str, dup_headers))} 页")
    if ink_max is not None and ink_max > ink_fail:
        reasons.append(f"墨覆盖率过高：第 {ink_max_page} 页 {ink_max}%（>{ink_fail}%）")
    if pages <= 0:
        reasons.append("页数为 0")
    if palette == "bw" and color_max is not None and color_max > 0.3:
        reasons.append(f"黑白打印版出现彩色像素：第 {color_max_page} 页 {color_max}%（>0.3%）")
    if blank and blank_leaks:
        reasons.append("无答案版泄漏答案/解析标记：" + "、".join(blank_leaks))
    warnings: list[str] = []
    if design_res:
        reasons.extend(design_res.get("problems", []))
        warnings.extend(design_res.get("warnings", []))

    result = {
        "pdf": str(pdf_path),
        "pages": pages,
        "page_size": f"{w:.1f}x{h:.1f}",
        "a4": a4,
        "bookmarks": len(toc),
        "unresolved_refs": unresolved,
        "straight_quotes": quotes,
        "fonts_nonembedded": sorted(nonembedded),
        "ink_avg": ink_avg,
        "ink_max": ink_max,
        "ink_max_page": ink_max_page,
        "orphan_headings": orphans,
        "header_duplicates": dup_headers,
        "body_font_size": round(body_size, 1),
        "palette": palette,
        "color_max": color_max,
        "color_max_page": color_max_page,
        "layout_gap_threshold": layout_gap,
        "layout_hints": layout_hints,
        "layout_hint_count": len(layout_hints),
        "blank": blank,
        "blank_leaks": blank_leaks,
        "design": design_res,
        "warnings": warnings,
        "pass": not reasons,
        "reasons": reasons,
    }
    return result


def format_report(result: dict) -> str:
    lines = [
        "=== Review Booklet Verify Report ===",
        f"pdf: {result['pdf']}",
        f"pages: {result['pages']}",
        f"page_size: {result.get('page_size', '?')}  (A4: {'yes' if result.get('a4') else 'no'})",
        f"bookmarks: {result.get('bookmarks', 0)}",
        f"unresolved_refs: {result.get('unresolved_refs', 0)}",
        f"straight_quotes: {result.get('straight_quotes', 0)}",
        f"fonts_nonembedded: {len(result.get('fonts_nonembedded', []))}",
        f"ink_coverage_avg: {result.get('ink_avg')}%",
        f"ink_coverage_max: {result.get('ink_max')}% (p.{result.get('ink_max_page')})",
        f"orphan_headings: {len(result.get('orphan_headings', []))}",
        f"header_duplicate_pages: {result.get('header_duplicates', [])}",
        f"palette: {result.get('palette', 'auto')}  color_max: {result.get('color_max')}% (p.{result.get('color_max_page')})",
        f"layout_hints: {result.get('layout_hint_count', 0)} (bottom gap > {int(result.get('layout_gap_threshold', 0.3) * 100)}%; hint only)",
        "visual_review: not-run (human check pending)",
    ]
    if result.get("blank"):
        leaks = result.get("blank_leaks", [])
        lines.insert(11, f"blank_leaks: {len(leaks)}" + (f" ({'、'.join(leaks)})" if leaks else ""))
    for hint in result.get("layout_hints", [])[:12]:
        lines.append(f"  layout hint p.{hint['page']}: {hint['bottom_gap_pct']}% ({hint['kind']})")
    for page_no, text in result.get("orphan_headings", []):
        lines.append(f"  orphan p.{page_no}: {text}")
    des = result.get("design")
    if des:
        md = des.get("metadata", {})
        lines.append(f"design_metadata: title={md.get('title')} subject={md.get('subject')} "
                     f"keywords={md.get('keywords')} lang={md.get('lang')}")
        lines.append(f"design_low_res_images: {len(des.get('low_res_images', []))}  "
                     f"edge_text_pages: {des.get('edge_text_pages', [])}")
    for w in result.get("warnings", [])[:12]:
        lines.append(f"  [WARN] {w}")
    if result.get("reasons"):
        lines.append("FAILURES:")
        lines.extend(f"- {r}" for r in result["reasons"])
    lines.append("OVERALL PASS" if result.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="复习册 PDF 机检")
    parser.add_argument("--pdf", required=True)
    parser.add_argument("--tex-dir", default=None)
    parser.add_argument("--report", default=None)
    parser.add_argument("--ink-warn", type=float, default=45.0)
    parser.add_argument("--ink-fail", type=float, default=55.0)
    parser.add_argument("--palette", choices=["auto", "bw"], default="auto",
                        help="bw 时检查是否只剩黑白灰（范围版黑白打印）")
    parser.add_argument("--layout-gap", type=float, default=0.30,
                        help="页底空白提示阈值（0-1；0 关闭；只提示不判失败）")
    parser.add_argument("--blank", action="store_true",
                        help="无答案版检查：PDF 出现答案/解析/易错/回查标记即失败")
    parser.add_argument("--design", action="store_true",
                        help="设计/无障碍检查：元数据、书签、低清图、贴边文字")
    parser.add_argument("--allow-no-bookmarks", action="store_true",
                        help="配合 --design：不要求多页册有书签（卡片/考场版等）")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    pdf = Path(args.pdf).expanduser().resolve()
    if not pdf.exists():
        print(f"[ERROR] PDF 不存在：{pdf}")
        return 2
    tex_dir = Path(args.tex_dir).expanduser().resolve() if args.tex_dir else pdf.parent
    result = run_checks(pdf, tex_dir, ink_warn=args.ink_warn, ink_fail=args.ink_fail,
                        palette=args.palette, layout_gap=args.layout_gap, blank=args.blank,
                        design=args.design, bookmarks_required=not args.allow_no_bookmarks)
    report = format_report(result)
    print(report)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    if args.report:
        Path(args.report).write_text(report, encoding="utf-8")
    return 0 if result["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())