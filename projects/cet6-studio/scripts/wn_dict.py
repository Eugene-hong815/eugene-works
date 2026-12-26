"""Princeton WordNet 3.0 的 dict 文件解析器（只用 index.*/data.*，不依赖 nltk 的 lexnames）。

给 `scripts/build_word_relations.py` 提供四类关系：
  同义词  syn   = 与「主义项」同一 synset 的其他词条
  近义项  near  = 该词其他义项所在 synset 的词条（去掉与主义项重复的部分）
  派生词  drv   = 跨词性的 '+' 指针（WordNet 3.0 把派生关系存在 data 文件的 '+' 上，正反向都补全）
  反义词  ant   = '!' 指针（WordNet 逐词标注）

data.<pos> 行格式（WordNet 手册）：
  offset lex_filenum ss_type word_count (word p_num)* pointer_count
         (symbol target_offset target_pos source_target)* [verb_frames] | gloss
index.<pos> 行格式：head_word<TAB>synset_offset<TAB>...，同一词条的多个 offset 按常用度排列。
"""
from __future__ import annotations

import io
import os
import re
from collections import defaultdict

POS_FILES = {"noun": "n", "verb": "v", "adj": "a", "adv": "r"}
HYPER_SYMS = ("@", "#m")
SIMILAR_SYM = "+"
ANTONYM_SYM = "!"
DERIV_SYM = "\\"

_HEAD = re.compile(r"^(\d{8})\s+\d{2}\s+([nvar])\s+(\d{2})\s")


class WordNet:
    def __init__(self, dict_dir):
        self.dict_dir = dict_dir
        self.synsets = {}                        # (pos, offset) -> {"words": [...], "hyper": set()}
        self.sense_order = defaultdict(list)     # word -> [(pos, offset), ...] 按常用度
        self._ant = defaultdict(set)             # word -> {word}
        self._deriv = defaultdict(set)           # word -> {word}
        self._deriv_raw = []                     # (src_word, target_key, target_sense)
        self._sim_raw = []                       # (src_word, target_key, target_sense)
        self._similar = defaultdict(set)         # word -> {word}
        self._ant_raw = []
        for name, pos in POS_FILES.items():
            self._parse_index(os.path.join(dict_dir, "index.%s" % name), pos)
        for name, pos in POS_FILES.items():
            self._parse_data(os.path.join(dict_dir, "data.%s" % name), pos)
        self._finish_links()

    # ---------- index ----------
    def _parse_index(self, path, pos):
        if not os.path.exists(path):
            return
        # 行格式：head_word pos synset_cnt lex_filenum lex_type... (w_cnt sense_cnt offset)*
        # 一行里只有 offset 是 8 位数字；同一词条的 offset 已按常用度排列。
        with io.open(path, encoding="latin-1") as fp:
            for line in fp:
                if not line or line[0] in " \t":
                    continue
                parts = line.split()
                if len(parts) < 3 or parts[1] != pos:
                    continue
                try:
                    count = int(parts[2])
                except ValueError:
                    continue
                word = parts[0].lower().replace("_", " ")
                for offset in [int(x) for x in re.findall(r"\b\d{8}\b", line)][:count]:
                    self.sense_order[word].append((pos, offset))

    # ---------- data ----------
    def _parse_data(self, path, pos):
        with io.open(path, encoding="latin-1") as fp:
            for line in fp:
                if not line or not line[0].isdigit():
                    continue
                head = _HEAD.match(line)
                if not head:
                    continue
                offset = int(head.group(1))
                count = int(head.group(3))
                body = line[head.end():]
                words, rest = self._read_words(body, count)
                entry = {"words": words, "hyper": set()}
                self.synsets[(pos, offset)] = entry
                m = re.match(r"\s*(\d{3})", rest)
                if not m:
                    continue
                tokens = rest[m.end():].split("|")[0].split()
                for i in range(int(m.group(1))):
                    base = i * 4
                    if base + 3 >= len(tokens):
                        break
                    sym, toffset, tpos, src_tgt = tokens[base:base + 4]
                    if not re.match(r"^\d{8}$", toffset):
                        break
                    tkey = (tpos, int(toffset))
                    src = int(src_tgt[:2]) - 1 if src_tgt[:2].isdigit() else -1
                    tgt = int(src_tgt[2:]) - 1 if src_tgt[2:].isdigit() else -1
                    if sym in HYPER_SYMS:
                        entry["hyper"].add(tkey)
                    elif sym == SIMILAR_SYM and 0 <= src < len(words):
                        if tpos != pos:
                            # 跨词性：WordNet 3.0 把派生关系存在 '+' 上
                            self._deriv_raw.append((words[src], tkey, tgt))
                        else:
                            # 同词性：形容词卫星词的 "similar to"，是真正的近义标注
                            self._sim_raw.append((words[src], tkey, tgt))
                    elif sym == DERIV_SYM and 0 <= src < len(words):
                        self._deriv_raw.append((words[src], tkey, tgt))
                    elif sym == ANTONYM_SYM and 0 <= src < len(words):
                        self._ant_raw.append((words[src], tkey, tgt))

    def _read_words(self, body, count):
        out = []
        parts = body
        while len(out) < count and len(out) < 40:
            parts = parts.lstrip()
            m = re.match(r"^(\S+)\s+(\d+)\s*", parts)
            if not m:
                break
            out.append(m.group(1).lower().replace("_", " "))
            parts = parts[m.end():]
        return out, parts

    def _finish_links(self):
        # 反义：指针带 sense 下标，指到目标 synset 的具体词条
        for word, tkey, tgt in self._ant_raw:
            syn = self.synsets.get(tkey)
            if not syn or not syn["words"]:
                continue
            other = syn["words"][tgt] if 0 <= tgt < len(syn["words"]) else syn["words"][0]
            if other != word:
                self._ant[word].add(other)
                self._ant[other].add(word)
        # 派生：只配对到指针指定的那个义项词条，不吞下整个目标 synset（否则会把同 synset
        # 的无关词也算成派生词）；sense 下标缺失时退回目标 synset 的首词。
        for word, tkey, tgt in self._deriv_raw:
            syn = self.synsets.get(tkey)
            if not syn or not syn["words"]:
                continue
            other = syn["words"][tgt] if 0 <= tgt < len(syn["words"]) else syn["words"][0]
            if other != word:
                self._deriv[word].add(other)
                self._deriv[other].add(word)
        # similar to：形容词卫星词指向中心形容词，双向补齐
        for word, tkey, tgt in self._sim_raw:
            syn = self.synsets.get(tkey)
            if not syn or not syn["words"]:
                continue
            other = syn["words"][tgt] if 0 <= tgt < len(syn["words"]) else syn["words"][0]
            if other != word:
                self._similar[word].add(other)
                self._similar[other].add(word)

    # ---------- 查询 ----------
    def senses(self, word, pos=None):
        out = []
        seen = set()
        for key in self.sense_order.get(word.lower(), []):
            if key in seen or key not in self.synsets:
                continue
            if pos and key[0] != pos:
                continue
            seen.add(key)
            out.append(key)
        return out

    def _words_of(self, keys):
        out = []
        for key in keys:
            for other in self.synsets[key]["words"]:
                if other not in out:
                    out.append(other)
        return out

    def primary_synonyms(self, word, pos=None):
        keys = self.senses(word, pos)
        if not keys:
            return []
        return [w for w in self.synsets[keys[0]]["words"] if w != word]

    def other_sense_words(self, word, pos=None):
        keys = self.senses(word, pos)
        if len(keys) < 2:
            return []
        own = set()
        for key in keys[:1]:
            own.update(self.synsets[key]["words"])
        return [w for w in self._words_of(keys[1:]) if w != word and w not in own]

    def all_synonyms(self, word, pos=None):
        own = set()
        for key in self.senses(word, pos):
            own.update(self.synsets[key]["words"])
        return sorted(own - {word.lower()})

    def antonyms(self, word):
        return sorted(self._ant.get(word.lower(), set()))

    def derivatives(self, word):
        return sorted(self._deriv.get(word.lower(), set()))

    def similar(self, word):
        return sorted(self._similar.get(word.lower(), set()))
