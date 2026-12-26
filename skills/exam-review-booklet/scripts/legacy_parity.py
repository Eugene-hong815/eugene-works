#!/usr/bin/env python3
"""旧版 .ppt 转换件与同 stem PDF 后备的页数/文本一致性核对。

只读比较，不改写任何文件。用于旧版 .ppt 经 LibreOffice 转 .pptx 后，
检查是否掉页/错页或文本显著变化；无法替代逐页目视和公式/图片核对。

用法：
  python legacy_parity.py --pptx converted.pptx --pdf backup.pdf
  python legacy_parity.py --pptx converted.pptx --pdf backup.pdf --out parity.json
退出码 0=文本/页数一致；1=不一致/需复核/无法比较；2=参数或读取错误。
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

DEFAULT_MIN_MEAN = 0.85
DEFAULT_MIN_PAGE = 0.50
SLIDE_MARK = re.compile(r"^\[slide\s+(\d+)\]", re.M)
PAGE_MARK = re.compile(r"^\[page\s+(\d+)\]", re.M)
EMPTY_PAGE_NOTE = re.compile(r"[（(]无文本层[，,]?\s*需?\s*OCR[）)]")


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", "", EMPTY_PAGE_NOTE.sub("", text or ""))


def split_pages(text: str, kind: str = "slide") -> list[str]:
    mark = SLIDE_MARK if kind == "slide" else PAGE_MARK
    matches = list(mark.finditer(text or ""))
    if not matches:
        return [text or ""]
    out: list[str] = []
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        out.append(text[m.end():end])
    return out


def find_backup_pdf(ppt_path: str | Path, candidates: list[str | Path]) -> Path | None:
    ppt = Path(ppt_path)
    stem = ppt.stem.lower()
    hits = [Path(p) for p in candidates
            if Path(p).suffix.lower() == ".pdf" and Path(p).stem.lower() == stem]
    if not hits:
        return None
    hits.sort(key=lambda p: (p.parent != ppt.parent, len(str(p)), str(p)))
    return hits[0]


def compare_texts(slide_text: str, pdf_text: str, min_mean: float = DEFAULT_MIN_MEAN,
                  min_page: float = DEFAULT_MIN_PAGE) -> dict:
    slides = split_pages(slide_text, "slide")
    pages = split_pages(pdf_text, "page")
    n_pptx, n_pdf = len(slides), len(pages)
    page_count_match = n_pptx == n_pdf
    pdf_norm = normalize_text("".join(pages))
    pptx_norm = normalize_text("".join(slides))
    ratios: list[float] = []
    for a, b in zip(slides, pages):
        na, nb = normalize_text(a), normalize_text(b)
        if not na and not nb:
            ratio = 1.0
        elif not na or not nb:
            ratio = 0.0
        else:
            ratio = difflib.SequenceMatcher(None, na, nb).ratio()
        ratios.append(round(ratio, 4))
    mean_r = round(sum(ratios) / len(ratios), 4) if ratios else 0.0
    min_r = min(ratios) if ratios else 0.0
    low_pages = [i + 1 for i, r in enumerate(ratios) if r < min_page][:20]

    if not page_count_match:
        status = "mismatch"
    elif not pdf_norm:
        status = "text_unavailable"
    elif not pptx_norm:
        status = "review"
    elif mean_r >= min_mean and min_r >= min_page:
        status = "match"
    else:
        status = "review"
    return {
        "status": status,
        "pages_pptx": n_pptx,
        "pages_pdf": n_pdf,
        "page_count_match": page_count_match,
        "mean_similarity": mean_r,
        "min_similarity": min_r,
        "low_pages": low_pages,
        "thresholds": {"min_mean": min_mean, "min_page": min_page},
        "pptx_text_chars": len(pptx_norm),
        "pdf_text_chars": len(pdf_norm),
    }


def compact(report: dict) -> dict:
    keys = ("status", "pages_pptx", "pages_pdf", "page_count_match",
            "mean_similarity", "min_similarity", "low_pages")
    return {k: report.get(k) for k in keys}


def compare_files(pptx_path: str | Path, pdf_path: str | Path,
                  min_mean: float = DEFAULT_MIN_MEAN,
                  min_page: float = DEFAULT_MIN_PAGE) -> dict:
    # 延迟导入，避免 extract_text -> legacy_parity -> extract_text 循环
    import extract_text

    pptx = Path(pptx_path).expanduser().resolve()
    pdf = Path(pdf_path).expanduser().resolve()
    if not pptx.exists():
        raise FileNotFoundError(f"pptx 不存在：{pptx}")
    if not pdf.exists():
        raise FileNotFoundError(f"pdf 不存在：{pdf}")
    slide_text, pptx_meta = extract_text.extract_pptx(pptx)
    pdf_text, pdf_meta = extract_text.extract_pdf(pdf)
    rep = compare_texts(slide_text, pdf_text, min_mean=min_mean, min_page=min_page)
    rep.update({
        "converted_pptx": str(pptx),
        "backup_pdf": str(pdf),
        "pptx_meta": pptx_meta,
        "pdf_meta": pdf_meta,
    })
    return rep


def format_report(rep: dict) -> str:
    lines = [
        "=== Legacy Presentation Parity ===",
        f"status: {rep.get('status')}",
        f"pages: pptx={rep.get('pages_pptx')} pdf={rep.get('pages_pdf')} "
        f"match={rep.get('page_count_match')}",
        f"similarity: mean={rep.get('mean_similarity')} min={rep.get('min_similarity')}",
        f"low_pages: {rep.get('low_pages') or '(none)'}",
    ]
    if rep.get("converted_pptx"):
        lines.append(f"pptx: {rep['converted_pptx']}")
    if rep.get("backup_pdf"):
        lines.append(f"pdf: {rep['backup_pdf']}")
    lines.append("OVERALL PASS" if rep.get("status") == "match" else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="旧版 .ppt 转换件与 PDF 后备一致性核对")
    ap.add_argument("--pptx", required=True, help="转换后的 .pptx")
    ap.add_argument("--pdf", required=True, help="同 stem PDF 后备")
    ap.add_argument("--min-mean", type=float, default=DEFAULT_MIN_MEAN)
    ap.add_argument("--min-page", type=float, default=DEFAULT_MIN_PAGE)
    ap.add_argument("--out", default=None, help="写出 JSON 报告")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    try:
        rep = compare_files(args.pptx, args.pdf, min_mean=args.min_mean, min_page=args.min_page)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(format_report(rep))
    if args.json:
        print(json.dumps(rep, ensure_ascii=False, indent=2))
    if args.out:
        p = Path(args.out)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(rep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0 if rep.get("status") == "match" else 1


if __name__ == "__main__":
    raise SystemExit(main())
