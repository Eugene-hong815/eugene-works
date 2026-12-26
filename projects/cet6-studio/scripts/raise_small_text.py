# -*- coding: utf-8 -*-
"""把全站 CSS 里低于 11.5px 的正文字号抬到可读下限，保留徽标数字。

规则：
  font-size: 9px / 9.5px / 10px        -> 11px   （标签、 uppercase 小标、行内徽记文字）
  font-size: 10.5px                    -> 11.5px （释义、例句译文、计数等说明文字）
  .ann-num（圆形序号徽标）             -> 10px   （受 17px 圆点尺寸约束）
只改字号，不动颜色、行高与布局声明。
"""
from __future__ import annotations

import io
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS_DIR = os.path.join(ROOT, "css")
SMALL = re.compile(r"font-size:\s*(9|9\.5|10|10\.5)px")
MAP = {"9": "11px", "9.5": "11px", "10": "11px", "10.5": "11.5px"}


def fix(text, name):
    changes = []

    def repl(m):
        raw = m.group(1)
        value = MAP[raw]
        changes.append((raw + "px", value))
        return "font-size: " + value

    # 逐行处理，便于给特殊选择器开例外
    out_lines = []
    for line in text.split("\n"):
        if ".ann-num" in line:
            out_lines.append(line.replace("font-size: 9px", "font-size: 10px"))
            continue
        out_lines.append(SMALL.sub(repl, line))
    return "\n".join(out_lines), changes


total = 0
for fname in sorted(os.listdir(CSS_DIR)):
    if not fname.endswith(".css"):
        continue
    path = os.path.join(CSS_DIR, fname)
    src = io.open(path, encoding="utf-8").read()
    dst, changes = fix(src, fname)
    if dst != src:
        io.open(path, "w", encoding="utf-8").write(dst)
        total += len(changes)
        from collections import Counter
        c = Counter(changes)
        print("%s: %d 处  %s" % (fname, len(changes), ", ".join("%s->%s x%d" % (k[0], k[1], v) for k, v in sorted(c.items()))), flush=True)
print("共 %d 处" % total)
