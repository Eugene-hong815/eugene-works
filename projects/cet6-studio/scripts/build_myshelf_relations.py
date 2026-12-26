"""生词本 · 词义关系层

来源：Princeton WordNet 3.0（`research/wordnet/dict`，许可见 `licenses/wordnet-3.0.txt`）。
规则与站内 `data/words-relations.js` 一致：
  同义 syn  = 主义项所在 synset 的其他词条
  近义 near = 其他义项所在 synset 的词条 + 相似义项
  派生 drv  = WordNet 跨词性派生指针（'+' / '\\'）
  反义 ant  = 逐词反义标注 '!'
与站内那一层不同的一点：候选词不限于本站 3991 词表，还包含本册的 159 个生词，
这样「comprise ↔ composition」这类派生关系在只收录了 159 词的生词本里也能看见。

输出：printables/myshelf/relations.json
用法：python scripts/build_myshelf_relations.py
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
WORDLIST = os.path.join(ROOT, "printables", "myshelf", "words.txt")
OUT = os.path.join(ROOT, "printables", "myshelf", "relations.json")

BAND_RANK = {"high": 0, "mid": 1, "low": 2, "zero": 3}
POS_TOKEN = {"n": "n", "v": "v", "vt": "v", "vi": "v", "adj": "a", "a": "a",
             "adv": "r", "ad": "r", "r": "r"}
CAPS = {"syn": 4, "near": 4, "drv": 4, "ant": 2}


def load_full_words():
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


def load_wordlist():
    text = io.open(WORDLIST, encoding="utf-8").read()
    return [w.strip().lower() for w in text.splitlines() if w.strip()]


def main():
    words = load_full_words()
    mine = load_wordlist()
    # 候选集合：本站全词表 + 本册生词
    for w in mine:
        words.setdefault(w, {"pos": "", "band": "zero"})

    wn = WordNet(DICT_DIR)
    relations = {}
    stats = {k: 0 for k in CAPS}
    for word in mine:
        meta = words.get(word, {"pos": "", "band": "zero"})
        pos = primary_pos(meta["pos"])
        used = {word}
        entry = {}
        for kind in ("syn", "near"):
            if kind == "syn":
                raw = wn.primary_synonyms(word, pos)
            else:
                raw = wn.other_sense_words(word, pos) + wn.similar(word)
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
    with io.open(OUT, "w", encoding="utf-8", newline="\n") as fp:
        json.dump(relations, fp, ensure_ascii=False, indent=1)
    print("写出 %s：%d / %d 个词有关系条目" % (os.path.relpath(OUT, ROOT), len(relations), len(mine)))
    for k in ("syn", "near", "drv", "ant"):
        print("  %-4s 覆盖 %d 词" % (k, stats[k]))


def rank(items, words):
    return sorted(set(items), key=lambda w: (BAND_RANK.get(words[w]["band"], 9), w))


if __name__ == "__main__":
    main()
