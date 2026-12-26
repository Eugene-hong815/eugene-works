#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""用 ipa-dict（MIT）生成站点词表的英/美音标层。

数据源：https://github.com/open-dict-data/ipa-dict（data/en_UK.txt、data/en_US.txt，均为 MIT）
本地放在 research/ipa/，**不进仓库发布物**；生成物是 3991 全词 + 核心词书里额外补入的词的音标字符串。

用法：
  python scripts/build_word_ipa.py           # 重新生成 data/words-ipa.js
  python scripts/build_word_ipa.py --check   # 回归用：有源文件就逐字节比对，没有就只验结构
"""
import io
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS = os.path.join(ROOT, "data", "words-full.js")
CORE = os.path.join(ROOT, "data", "words-core.js")
OUT = os.path.join(ROOT, "data", "words-ipa.js")
SRC_UK = os.path.join(ROOT, "research", "ipa", "en_UK.txt")
SRC_US = os.path.join(ROOT, "research", "ipa", "en_US.txt")
HEADER = """/* 由 scripts/build_word_ipa.py 生成，不要手改。
   音标来自 ipa-dict（MIT，https://github.com/open-dict-data/ipa-dict），保留本站 3991 个词与核心词书额外补入的词。
   值为 [英音, 美音]，缺一个就留空字符串；词条没有音标时整个词不出现在这里。
   同一词有多个读音时只取第一条（如 read 只留 /ˈɹiːd/ 这一条），够用且不占版面。
   源文件在 research/ipa/，不进仓库发布物。 */
window.CET6_WORD_IPA = {
"""


def load_words():
    src = io.open(WORDS, encoding="utf-8").read()
    i = src.index("window.CET6_FULL_WORDS =")
    rows = json.loads(src[i + len("window.CET6_FULL_WORDS ="):].strip().rstrip(";"))
    words = [str(r[0]).lower() for r in rows]
    seen = set(words)
    core_src = io.open(CORE, encoding="utf-8").read()
    ci = core_src.index("window.CET6_CORE_WORDS =")
    core = json.loads(core_src[ci + len("window.CET6_CORE_WORDS ="):].strip().rstrip(";"))
    for row in core.get("words", []):
        w = str(row[0]).lower()
        if w and w not in seen:
            seen.add(w)
            words.append(w)
    return words


def load_ipa(path):
    out = {}
    for line in io.open(path, encoding="utf-8"):
        if "\t" not in line:
            continue
        w, ipa = line.rstrip("\n").split("\t", 1)
        w = w.strip().lower()
        ipa = ipa.strip().split(",")[0].strip()
        if w and ipa and w not in out:
            out[w] = ipa
    return out


def build():
    uk, us = load_ipa(SRC_UK), load_ipa(SRC_US)
    words = load_words()
    rows = []
    for w in words:
        a, b = uk.get(w, ""), us.get(w, "")
        if a or b:
            rows.append((w, a, b))
    body = "".join('  "%s": ["%s", "%s"]%s\n' % (w, a, b, "" if i == len(rows) - 1 else ",")
                   for i, (w, a, b) in enumerate(rows))
    return words, rows, HEADER + body + "};\n"


def check():
    if not os.path.exists(OUT):
        print("缺 data/words-ipa.js，请先跑 python scripts/build_word_ipa.py")
        return 1
    cur = io.open(OUT, encoding="utf-8").read()
    words, rows, want = build()
    if cur != want:
        print("音标层与源文件不一致：应为 %d 条，文件里是 %d 条；请重跑 build_word_ipa.py"
              % (len(rows), cur.count('\n  "')))
        return 1
    n_uk = sum(1 for _, a, _ in rows if a)
    n_us = sum(1 for _, _, b in rows if b)
    print("音标层一致：%d 词，英音 %d / 美音 %d（源：ipa-dict，MIT）" % (len(rows), n_uk, n_us))
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    if "--check" in sys.argv:
        raise SystemExit(check())
    words, rows, text = build()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    io.open(OUT, "w", encoding="utf-8", newline="\n").write(text)
    print("写入 data/words-ipa.js：%d 词（英音 %d / 美音 %d），源文件 %d+%d 条"
          % (len(rows), sum(1 for _, a, _ in rows if a), sum(1 for _, _, b in rows if b),
             len(load_ipa(SRC_UK)), len(load_ipa(SRC_US))))
