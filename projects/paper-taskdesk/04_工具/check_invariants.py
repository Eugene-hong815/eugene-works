#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Compare number and citation tokens between two text files.

Usage:
    python 04_工具/check_invariants.py before.md after.md
    python 04_工具/check_invariants.py before.md after.md --json

This is a conservative mechanical check, not a semantic claim checker.
It catches deleted/added/changed Arabic numbers and bracketed citations.
"""
from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from pathlib import Path

NUM_RE = re.compile(r"(?<![\w.])[-+]?\d+(?:\.\d+)?(?:%|％)?")
CITE_RE = re.compile(r"\[\d+(?:\s*[-,–]\s*\d+)*\]")


def tokens(text: str) -> tuple[Counter, Counter]:
    text = text.replace("\r\n", "\n")
    nums = Counter(NUM_RE.findall(text))
    cites = Counter(CITE_RE.findall(text))
    return nums, cites


def diff(a: Counter, b: Counter) -> dict:
    return {
        "removed": dict(sorted((a - b).items())),
        "added": dict(sorted((b - a).items())),
        "equal": a == b,
    }


def check(before_path: Path, after_path: Path) -> dict:
    before = before_path.read_text(encoding="utf-8", errors="ignore")
    after = after_path.read_text(encoding="utf-8", errors="ignore")
    n1, c1 = tokens(before)
    n2, c2 = tokens(after)
    return {
        "before": str(before_path),
        "after": str(after_path),
        "numbers": diff(n1, n2),
        "citations": diff(c1, c2),
        "ok": n1 == n2 and c1 == c2,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="数字与引文零变动检查")
    ap.add_argument("before")
    ap.add_argument("after")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    result = check(Path(args.before), Path(args.after))
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print("numbers_equal:", result["numbers"]["equal"])
        print("citations_equal:", result["citations"]["equal"])
        for k in ("numbers", "citations"):
            if result[k]["removed"]:
                print(k, "removed:", result[k]["removed"])
            if result[k]["added"]:
                print(k, "added:", result[k]["added"])
        print("RESULT", "PASS" if result["ok"] else "FAIL")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())