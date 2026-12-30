#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Create a distributable zip for the taskdesk and a .sha256 sidecar."""
from __future__ import annotations

import argparse
import hashlib
import zipfile
from pathlib import Path

EXCLUDE_DIRS = {"__pycache__", ".git"}
EXCLUDE_SUFFIXES = {".zip", ".pyc"}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="打包论文任务台")
    ap.add_argument("root", nargs="?", default=".")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    out = root.parent / f"{root.name}.zip"
    count = 0
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(root.rglob("*")):
            if p.is_dir():
                continue
            if any(part in EXCLUDE_DIRS for part in p.parts):
                continue
            if p.suffix.lower() in EXCLUDE_SUFFIXES:
                continue
            arc = Path(root.name) / p.relative_to(root)
            z.write(p, arc.as_posix())
            count += 1
    digest = sha256(out)
    sidecar = out.with_name(out.name + ".sha256")
    sidecar.write_text(f"{digest}  {out.name}\n", encoding="utf-8", newline="\n")
    print("ZIP", out)
    print("FILES", count)
    print("BYTES", out.stat().st_size)
    print("SHA256", digest)
    print("SIDECAR", sidecar)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())