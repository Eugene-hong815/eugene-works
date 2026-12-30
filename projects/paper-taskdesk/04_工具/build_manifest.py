#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Build or verify SHA256SUMS.txt for the taskdesk."""
from __future__ import annotations

import argparse
import hashlib
import sys
from pathlib import Path

EXCLUDE_DIRS = {"__pycache__", ".git"}
EXCLUDE_NAMES = {"SHA256SUMS.txt"}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def files(root: Path) -> list[Path]:
    out = []
    for p in sorted(root.rglob("*")):
        if p.is_dir():
            continue
        if any(part in EXCLUDE_DIRS for part in p.parts):
            continue
        if p.name in EXCLUDE_NAMES:
            continue
        if p.suffix == ".zip":
            continue
        out.append(p)
    return out


def build(root: Path) -> Path:
    target = root / "SHA256SUMS.txt"
    lines = [f"{sha256(p)}  {p.relative_to(root).as_posix()}" for p in files(root)]
    target.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    return target


def check(root: Path) -> int:
    target = root / "SHA256SUMS.txt"
    if not target.exists():
        print("MISSING SHA256SUMS.txt")
        return 1
    bad = 0
    seen = 0
    for line in target.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        digest, rel = line.split("  ", 1)
        p = root / rel
        seen += 1
        if not p.exists():
            print("MISSING", rel)
            bad += 1
            continue
        actual = sha256(p)
        if actual != digest:
            print("MISMATCH", rel, digest[:12], actual[:12])
            bad += 1
    print(f"checked={seen} bad={bad}")
    return 0 if bad == 0 else 1


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Build or check SHA256SUMS.txt")
    ap.add_argument("root", nargs="?", default=".")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    if args.check:
        return check(root)
    p = build(root)
    print("WROTE", p, "entries", len(p.read_text(encoding="utf-8").splitlines()))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())