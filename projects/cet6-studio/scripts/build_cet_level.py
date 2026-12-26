#!/usr/bin/env python3
"""从官方四六级词表（KyleBing/english-vocabulary，BSD-3-Clause）生成"四级基础 / 六级新增"标记。

词表来源：仓库里的 `3 四级-乱序.txt` 与 `4 六级-乱序.txt`，落在 research/cet/。
我们站内的 3991 词与六级词表逐词一致（3990 命中，剩一个合成词 tradeoff），
所以这里只需要标出哪些词同时属于四级——它们就是"四级基础"，其余是"六级新增"。

用法：python scripts/build_cet_level.py [--check]
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CET4 = os.path.join(ROOT, "research", "cet", "cet4.txt")
CET6 = os.path.join(ROOT, "research", "cet", "cet6.txt")
WORDS = os.path.join(ROOT, "data", "words-full.js")
OUT = os.path.join(ROOT, "data", "words-cet.js")


def read_words(path):
    """词表是 `word<TAB>词性 释义`，也可能带顿号分隔；只取第一列的词形。"""
    seen = []
    if not os.path.exists(path):
        return seen
    with io.open(path, encoding="utf-8", errors="replace") as fh:
        for line in fh:
            w = line.split("\t")[0].strip().lower()
            if not w:
                continue
            if not re.match(r"^[a-z][a-z' -]*$", w):
                continue
            if w not in seen:
                seen.append(w)
    return seen


def load_site_words():
    src = io.open(WORDS, encoding="utf-8").read()
    # 首字母可能大写（Buddhism / Roman / Thanksgiving 这类专有名词也在词表里）
    rows = re.findall(r'\["([A-Za-z][^"]*)",\s*"[^"]*",', src)
    if len(rows) < 3000:
        raise SystemExit("从 data/words-full.js 只读到 %d 个词，条目格式可能变了" % len(rows))
    return [w.lower() for w in rows]


def build():
    c4 = set(read_words(CET4))
    c6 = set(read_words(CET6))
    words = load_site_words()
    if not words:
        raise SystemExit("没有站内词表")
    base = [w for w in words if w in c4]
    only6 = [w for w in words if w not in c4]
    missing6 = [w for w in words if w not in c6]
    return words, base, only6, missing6, c6


def render(words, base, only6):
    c6_set = set(read_words(CET6))
    n_c6 = len([w for w in only6 if w in c6_set])
    n_out = len(only6) - n_c6
    head = ("/* 由 scripts/build_cet_level.py 生成，不要手改。\n"
            "   依据：KyleBing/english-vocabulary 的官方四级 / 六级词表（BSD-3-Clause，见 licenses/）。\n"
            "   同时出现在四级词表里的词 = 四级基础（%d 个）；六级表内的其余 = 六级新增（%d 个）；六级表外 %d 个。 */\n"
            % (len(base), n_c6, n_out))
    body = "window.CET6_CET_LEVEL = {\n"
    base_set = set(base)
    c6 = set(read_words(CET6))
    body += "".join(
        '  "%s": "%s",\n' % (w, "c4" if w in base_set else ("c6" if w in c6 else "out")) for w in words
    )
    body += "};\n"
    return head + body


def main():
    words, base, only6, missing6, c6 = build()
    body = render(words, base, only6)
    if "--check" in sys.argv:
        if not os.path.exists(OUT):
            print("缺 data/words-cet.js，请先跑 python scripts/build_cet_level.py")
            return 1
        cur = io.open(OUT, encoding="utf-8").read()
        if cur != body:
            print("四六级标记与词表不一致：站点 %d 词 / 四级基础 %d / 六级新增 %d" % (len(words), len(base), len(only6)))
            return 1
        print("四六级标记一致：%d 词，四级基础 %d，六级新增 %d，六级表外 %d"
              % (len(words), len(base), len(only6) - len(missing6), len(missing6)))
        return 0
    io.open(OUT, "w", encoding="utf-8").write(body)
    print("写入 data/words-cet.js：%d 词（四级基础 %d / 六级新增 %d），六级表外 %d"
          % (len(words), len(base), len(only6) - len(missing6), len(missing6)))
    if missing6:
        print("六级表外的词：", ", ".join(missing6[:8]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
