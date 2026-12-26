#!/usr/bin/env python3
"""扫描复习材料目录，生成 materials.json（哈希去重、页数、角色、可读性）。

用法：
  python inventory.py --root "材料目录" --out "输出目录/materials.json"
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

TEXT_EXT = {".md", ".txt", ".csv", ".tsv"}
DOC_EXT = {".pdf", ".pptx", ".pptm", ".ppt", ".docx", ".doc"}
IMG_EXT = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}
ALL_EXT = TEXT_EXT | DOC_EXT | IMG_EXT | {".xlsx", ".xls"}

ROLE_RULES = [
    (("真题", "试卷", "期末", "exam", "past", "quiz"), "真题"),
    (("录音", "转写", "转录", "transcript", "audio", "字幕"), "录音转写"),
    (("板书", "白板", "board"), "板书"),
    (("考纲", "大纲", "范围", "syllabus", "outline"), "考纲"),
    (("笔记", "note", "随笔", "整理"), "笔记"),
    (("课件", "lecture", "slide", "chapter", "讲", "ppt", "课程", "专题",
      "前言", "引言", "导论", "绪论"), "课件"),
]


def sha256(path: Path, chunk: int = 1 << 20) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(chunk), b""):
            h.update(block)
    return h.hexdigest()


def guess_role(name: str) -> str:
    low = name.lower()
    for keys, role in ROLE_RULES:
        if any(k.lower() in low for k in keys):
            return role
    return "待定"


def probe_pdf(path: Path) -> dict:
    info = {"pages": None, "readable": False, "note": ""}
    try:
        import pymupdf as fitz
    except Exception:
        try:
            import fitz  # type: ignore
        except Exception:
            info["note"] = "PyMuPDF 不可用，未读页数"
            return info
    try:
        doc = fitz.open(path)
        if doc.needs_pass:
            info["note"] = "PDF 加密，需密码"
            doc.close()
            return info
        info["pages"] = doc.page_count
        info["readable"] = True
        sample_pages = min(3, doc.page_count)
        chars = 0
        for i in range(sample_pages):
            chars += len(doc[i].get_text("text").strip())
        if sample_pages and chars < 40 * sample_pages:
            info["note"] = "文本层很薄，可能是扫描件，需 OCR"
        doc.close()
    except Exception as exc:  # noqa: BLE001
        info["note"] = f"PDF 读取失败：{exc}"
    return info


def probe_pptx(path: Path) -> dict:
    info = {"pages": None, "readable": False, "note": ""}
    try:
        from pptx import Presentation
        prs = Presentation(str(path))
        info["pages"] = len(prs.slides)
        info["readable"] = True
    except Exception as exc:  # noqa: BLE001
        info["note"] = f"PPTX 读取失败：{exc}"
    return info


def probe_docx(path: Path) -> dict:
    info = {"pages": None, "readable": False, "note": ""}
    try:
        from docx import Document
        doc = Document(str(path))
        info["pages"] = len(doc.paragraphs)
        info["readable"] = True
    except Exception as exc:  # noqa: BLE001
        info["note"] = f"DOCX 读取失败：{exc}"
    return info


def probe_image(path: Path) -> dict:
    info = {"pages": 1, "readable": False, "note": "图片，需 OCR 后人工核公式符号"}
    try:
        from PIL import Image
        with Image.open(path) as im:
            info["readable"] = True
            info["note"] = f"图片 {im.width}x{im.height}，需 OCR 后人工核公式符号"
    except Exception as exc:  # noqa: BLE001
        info["note"] = f"图片读取失败：{exc}"
    return info


def probe_text(path: Path) -> dict:
    info = {"pages": None, "readable": False, "note": ""}
    try:
        text = path.read_text(encoding="utf-8")
        info["readable"] = True
    except UnicodeDecodeError:
        try:
            text = path.read_text(encoding="gbk")
            info["note"] = "按 GBK 读取"
            info["readable"] = True
        except Exception as exc:  # noqa: BLE001
            info["note"] = f"文本读取失败：{exc}"
            return info
    except Exception as exc:  # noqa: BLE001
        info["note"] = f"文本读取失败：{exc}"
        return info
    info["pages"] = text.count("\n") + 1
    return info


def probe(path: Path) -> dict:
    ext = path.suffix.lower()
    if ext == ".pdf":
        return probe_pdf(path)
    if ext in {".pptx", ".pptm"}:
        return probe_pptx(path)
    if ext == ".docx":
        return probe_docx(path)
    if ext in IMG_EXT:
        return probe_image(path)
    if ext in TEXT_EXT:
        return probe_text(path)
    return {"pages": None, "readable": False, "note": "暂不解析此格式"}


def main() -> int:
    parser = argparse.ArgumentParser(description="扫描复习材料并生成 materials.json")
    parser.add_argument("--root", required=True, help="材料根目录")
    parser.add_argument("--out", default="materials.json", help="输出 JSON 路径")
    parser.add_argument("--include-hidden", action="store_true", help="包含隐藏文件")
    args = parser.parse_args()

    root = Path(args.root).expanduser().resolve()
    if not root.exists():
        print(f"[ERROR] 目录不存在：{root}")
        return 2

    files = []
    hash_first: dict[str, str] = {}
    skipped = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if not args.include_hidden and any(part.startswith(".") for part in path.relative_to(root).parts):
            continue
        if path.suffix.lower() not in ALL_EXT:
            skipped.append({"path": str(path), "reason": "不支持的格式"})
            continue
        rel = path.relative_to(root)
        digest = sha256(path)
        probe_info = probe(path)
        duplicate_of = hash_first.get(digest)
        if duplicate_of is None:
            hash_first[digest] = str(rel)
        record = {
            "path": str(path),
            "rel": str(rel),
            "type": path.suffix.lower().lstrip("."),
            "size_bytes": path.stat().st_size,
            "pages": probe_info.get("pages"),
            "readable": probe_info.get("readable", False),
            "role": guess_role(path.stem),
            "hash": digest[:16],
            "sha256": digest,
            "duplicate_of": duplicate_of,
            "note": probe_info.get("note", ""),
        }
        files.append(record)

    for item in files:
        if item["duplicate_of"]:
            item["role"] = "排除（重复副本）"
            item["note"] = (item["note"] + "；" if item["note"] else "") + f"与 {item['duplicate_of']} 内容相同"

    counts = Counter(item["role"] for item in files)
    payload = {
        "root": str(root),
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "summary": {
            "files": len(files),
            "roles": dict(counts),
            "unreadable": [item["rel"] for item in files if not item["readable"]],
        },
        "files": files,
        "skipped": skipped,
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"已写入 {out}")
    print(f"文件 {len(files)} 个；角色：{dict(counts)}")
    unreadable = [item["rel"] for item in files if not item["readable"]]
    if unreadable:
        print("不可读/需处理：" + "；".join(unreadable))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())