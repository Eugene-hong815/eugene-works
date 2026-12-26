#!/usr/bin/env python3
"""旧版 .ppt 转 .pptx 的只读转存辅助（LibreOffice headless）。

源文件不修改；转换件写到调用方指定的独立目录（如 out/_converted/...）。
无 LibreOffice 或转换失败时返回明确错误，由调用方决定是否回退到同 stem PDF。
"""
from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
from pathlib import Path

LEGACY = {".ppt"}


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


def display_path(path: Path, root: Path | None = None) -> str:
    if root is not None:
        try:
            return path.relative_to(root).as_posix()
        except ValueError:
            pass
    return path.name


def convert_destination(origin: Path, work_dir: Path, source_root: Path | None = None) -> Path:
    if source_root is not None and source_root.is_dir():
        try:
            rel = origin.relative_to(source_root)
            return work_dir / rel.parent / f"{origin.stem}.pptx"
        except ValueError:
            pass
    return work_dir / f"{origin.stem}.pptx"


def convert_one(ppt_path: Path, target: Path, timeout: int = 300,
                soffice: str | None = None) -> tuple[Path | None, str]:
    ppt_path = Path(ppt_path)
    target = Path(target)
    if not ppt_path.exists():
        return None, f"源文件不存在：{ppt_path}"
    if ppt_path.suffix.lower() not in LEGACY:
        return None, f"不是旧版 .ppt：{ppt_path}"
    if target.exists() and target.stat().st_size > 0 and target.stat().st_mtime_ns >= ppt_path.stat().st_mtime_ns:
        return target, ""
    binary = soffice or find_soffice()
    if not binary:
        return None, "未找到 LibreOffice/soffice，无法转换旧版 .ppt"
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="erb_ppt_") as td:
        out_dir = Path(td)
        cmd = [binary, "--headless", "--convert-to", "pptx", "--outdir", str(out_dir), str(ppt_path)]
        env = dict(os.environ)
        env.setdefault("HOME", str(Path.home()))
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                                  errors="replace", timeout=timeout, env=env)
        except Exception as exc:  # noqa: BLE001
            return None, f"LibreOffice 调用失败：{exc}"
        produced = out_dir / f"{ppt_path.stem}.pptx"
        if proc.returncode != 0 or not produced.exists():
            tail = (proc.stderr or proc.stdout or "").strip()[-240:]
            return None, f".ppt 转 .pptx 失败（exit={proc.returncode}）：{tail}"
        try:
            shutil.copy2(produced, target)
        except Exception as exc:  # noqa: BLE001
            return None, f"无法写入转换件：{exc}"
    return target, ""


def prepare_legacy(paths: list[Path], work_dir: Path, source_root: Path | None = None,
                   timeout: int = 300) -> dict:
    """把 .ppt 转存为 .pptx，返回 work/origin/notes/warnings/errors。

    - work: 后续处理路径（普通文件原样，成功转换的 .ppt 为其 .pptx 转换件）
    - origin: work 路径 -> 原文件路径
    - notes: 原文件 -> 转换说明
    - errors: 转换失败条目（manifest 风格）；失败时不把 .ppt 放入 work，
      使同 stem 的 PDF 后备仍可被 --prefer 选中。
    """
    work: list[Path] = []
    origin: dict[Path, Path] = {}
    notes: dict[Path, str] = {}
    warnings: list[str] = []
    errors: list[dict] = []
    skipped: list[dict] = []
    native_stems = {p.stem.casefold() for p in paths
                    if p.suffix.lower() in {".pptx", ".pptm"}}
    for p in paths:
        if p.suffix.lower() not in LEGACY:
            work.append(p)
            origin[p] = p
            continue
        if p.stem.casefold() in native_stems:
            label = display_path(p, source_root)
            note = "同 stem 已有原生 .pptx/.pptm，跳过旧版 .ppt（未转换，避免重复提取/审计）"
            warnings.append(f"{label}: 旧版 .ppt 已跳过：{note}")
            skipped.append({"source": str(p), "status": "skipped", "note": note})
            continue
        label = display_path(p, source_root)
        target = convert_destination(p, work_dir, source_root)
        converted, err = convert_one(p, target, timeout=timeout)
        if converted is None:
            errors.append({"source": str(p), "status": "error", "note": f"旧版 .ppt 转换失败：{err}"})
            warnings.append(f"{label}: 旧版 .ppt 转换失败：{err}")
            continue
        work.append(converted)
        origin[converted] = p
        notes[p] = f"旧版 .ppt 已转 .pptx 后处理（转换件 {converted.name}）"
        warnings.append(f"{label}: 旧版 .ppt 已转 .pptx 后处理")
    return {"work": work, "origin": origin, "notes": notes,
            "warnings": warnings, "errors": errors, "skipped": skipped}
