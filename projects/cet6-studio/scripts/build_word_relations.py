"""生成 `data/words-relations.js`：六级全词的 同义 / 近义 / 派生 / 反义 关系层。

来源：Princeton WordNet 3.0（`research/wordnet/dict`，许可见 `licenses/wordnet-3.0.txt`）。
规则（都限定在本项目 3991 词表内，词表里没有的关系词一律不显示）：
  同义词 syn  = 该词「主义项」所在 synset 里的其他词条
  近义词 near = 该词「其他义项」所在 synset 里的词条，去掉与主义项重复的
  派生词 drv  = WordNet 跨词性派生指针（'+' / '\\'）两端配对到的词条
  反义词 ant  = WordNet 逐词反义指针 '!'
词性取词表里标注的第一个词性；排序按 高频→中频→低频→未收录，同档按字母。
上限 syn/near/drv 各 4 个、ant 2 个，宁缺毋滥。

用法：
  python scripts/build_word_relations.py            # 重新生成
  python scripts/build_word_relations.py --check    # 只比对，漂移则退出码非 0（回归用）
"""
from __future__ import annotations

import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wn_dict import WordNet  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DICT_DIR = os.path.join(ROOT, "research", "wordnet", "dict")
WORDS_JS = os.path.join(ROOT, "data", "words-full.js")
OUT_JS = os.path.join(ROOT, "data", "words-relations.js")

BAND_RANK = {"high": 0, "mid": 1, "low": 2, "zero": 3}
POS_TOKEN = {"n": "n", "v": "v", "vt": "v", "vi": "v", "adj": "a", "a": "a",
             "adv": "r", "ad": "r", "r": "r"}
CAPS = {"syn": 4, "near": 4, "drv": 4, "ant": 2}

HEADER = """/* 六级全词 · 词义关系层（同义 / 近义 / 派生 / 反义）
   来源：Princeton WordNet 3.0（许可全文见 licenses/wordnet-3.0.txt）。
   规则：同义词取该词主义项同一 synset 内的词条；近义词取其他义项的词条；
        派生词取 WordNet 跨词性派生指针两端；反义词取 WordNet 逐词反义标注。
        四个字段里的词都限定在本项目 3991 词表内，按 高频→中频→低频 排序，
        上限 4/4/4/2；没有就不出条目，卡片上那一栏也就不显示。
   由 scripts/build_word_relations.py 生成，请勿手工编辑；--check 会重算并比对。 */
"""


def load_words():
    text = io.open(WORDS_JS, encoding="utf-8").read()
    match = re.search(r"window\.CET6_FULL_WORDS = (\[.*?\]);", text, re.S)
    if not match:
        raise SystemExit("读不到 CET6_FULL_WORDS")
    rows = json.loads(match.group(1))
    out = {}
    for row in rows:
        word = str(row[0]).strip().lower()
        if word and word not in out:
            out[word] = {"pos": str(row[1] or ""), "band": str(row[3] or "zero")}
    return out


def primary_pos(tag):
    for token in re.split(r"[/&]\s*|\s+", tag or ""):
        mapped = POS_TOKEN.get(token.strip().lower().rstrip("."))
        if mapped:
            return mapped
    return None


def build(words):
    wn = WordNet(DICT_DIR)
    relations = {}
    stats = {k: 0 for k in CAPS}
    for word, meta in words.items():
        pos = primary_pos(meta["pos"])
        used = {word}
        entry = {}
        for kind in ("syn", "near"):
            if kind == "syn":
                raw = wn.primary_synonyms(word, pos)
            else:
                raw = wn.other_sense_words(word, pos) + wn.similar(word)
            # 词表标了词性就严格按该词性取义项；标不出来（prep/conj 之类）才不限词性
            if not raw and not pos:
                raw = (wn.primary_synonyms(word, None) if kind == "syn"
                       else wn.other_sense_words(word, None) + wn.similar(word))
            picks = [w for w in raw if w in words and w not in used]
            used.update(picks)
            entry[kind] = rank(picks, words)[:CAPS[kind]]
        drv = [w for w in wn.derivatives(word) if w in words and w not in used]
        used.update(drv)
        entry["drv"] = rank(drv, words)[:CAPS["drv"]]
        ant = [w for w in wn.antonyms(word) if w in words and w not in used]
        entry["ant"] = rank(ant, words)[:CAPS["ant"]]
        entry = {k: v for k, v in entry.items() if v}
        if entry:
            relations[word] = entry
            for k in entry:
                stats[k] += 1
    return relations, stats


def rank(items, words):
    return sorted(set(items), key=lambda w: (BAND_RANK.get(words[w]["band"], 9), w))


def render(relations):
    lines = [HEADER, "window.CET6_WORD_RELATIONS = {"]
    for word in sorted(relations):
        entry = relations[word]
        parts = ", ".join(
            "%s:[%s]" % (k, ", ".join(json.dumps(x, ensure_ascii=False) for x in entry[k]))
            for k in ("syn", "near", "drv", "ant") if entry.get(k)
        )
        lines.append("  %s: {%s}," % (json.dumps(word, ensure_ascii=False), parts))
    lines.append("};")
    lines.append("")
    return "\n".join(lines)


def main():
    check = "--check" in sys.argv
    words = load_words()
    relations, stats = build(words)
    text = render(relations)
    if check:
        if not os.path.exists(OUT_JS):
            raise SystemExit("--check: data/words-relations.js 不存在")
        old = io.open(OUT_JS, encoding="utf-8").read()
        if old.strip() != text.strip():
            print("--check: 词义关系层与重新生成的结果不一致，请重跑 build_word_relations.py")
            raise SystemExit(1)
        print("--check: 词义关系层一致（%d 条）" % len(relations))
        return
    with io.open(OUT_JS, "w", encoding="utf-8", newline="\n") as fp:
        fp.write(text)
    print("写出 %s：%d 个词有条目（全词 %d）" % (os.path.relpath(OUT_JS, ROOT), len(relations), len(words)))
    for k in ("syn", "near", "drv", "ant"):
        print("  %-4s 覆盖 %d 词 (%.0f%%)" % (k, stats[k], 100.0 * stats[k] / len(words)))
    bands = {}
    for word, entry in relations.items():
        band = words[word]["band"]
        bands[band] = bands.get(band, 0) + 1
    print("  分频段有条目：", " ".join("%s=%d" % (b, bands.get(b, 0)) for b in ("high", "mid", "low", "zero")))


if __name__ == "__main__":
    main()
