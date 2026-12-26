#!/usr/bin/env python3
"""交叉核验六级真题频度：自建统计 vs 两份独立来源 vs 站内材料计数。

自建统计是产品口径（data/words-cet-freq.js 的来源），另外两份只用来回答
"这套数字是不是真的"，不进站点、不参与分档：
  research/cet/cet6-freq-mit.tsv      wangjiuyi543-ui/cet6-vocabulary（MIT，2020–2025 共 35 套）
  research/cet/cet-freq-examdata.tsv  exam-data/CETVocabulary（CC BY-NC-SA，约 200 套四六级/考研/专四专八）
  data/words-full-exam.js             本仓库自带材料（翻译段落 / 作文题与范文 / 素材）

判据：与任一独立来源的 Spearman 低于 --min-rho（默认 0.45）就退出非 0——
真语料的词频排序不该跟谁都不像，那通常意味着抽取或分词出了问题。

用法：python scripts/check_cet_frequency_sources.py [--min-rho 0.45]
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MINE = os.path.join(ROOT, "research", "cet", "cet6-paper-freq.tsv")
MIT = os.path.join(ROOT, "research", "cet", "cet6-freq-mit.tsv")
EXAMDATA = os.path.join(ROOT, "research", "cet", "cet-freq-examdata.tsv")
LOCAL = os.path.join(ROOT, "data", "words-full.js")
LOCAL_EXAM = os.path.join(ROOT, "data", "words-full-exam.js")


def spearman(pairs):
    def ranks(vals):
        order = sorted(range(len(vals)), key=lambda i: vals[i])
        out = [0.0] * len(vals)
        i = 0
        while i < len(order):
            j = i
            while j + 1 < len(order) and vals[order[j + 1]] == vals[order[i]]:
                j += 1
            avg = (i + j) / 2.0 + 1
            for k in range(i, j + 1):
                out[order[k]] = avg
            i = j + 1
        return out
    if len(pairs) < 3:
        return None
    xs, ys = ranks([p[0] for p in pairs]), ranks([p[1] for p in pairs])
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    num = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    den = (sum((a - mx) ** 2 for a in xs) * sum((b - my) ** 2 for b in ys)) ** 0.5
    return num / den if den else None


def read_two_col(path):
    out = {}
    if not os.path.exists(path):
        return out
    with io.open(path, encoding="utf-8") as fh:
        fh.readline()
        for line in fh:
            p = line.rstrip("\n").split("\t")
            if len(p) < 2:
                continue
            try:
                out[p[0].strip().lower()] = int(p[1])
            except ValueError:
                continue
    return out


def main():
    min_rho = 0.45
    if "--min-rho" in sys.argv:
        min_rho = float(sys.argv[sys.argv.index("--min-rho") + 1])
    words = [w.lower() for w in re.findall(
        r'\["([A-Za-z][^"]*)",\s*"[^"]*",', io.open(LOCAL, encoding="utf-8").read())]
    mine = read_two_col(MINE)
    mit = read_two_col(MIT)
    ed = read_two_col(EXAMDATA)
    local_exam = {}
    if os.path.exists(LOCAL_EXAM):
        block = io.open(LOCAL_EXAM, encoding="utf-8").read().split("window.CET6_FULL_EXAM = {", 1)[-1].split("};", 1)[0]
        local_exam = {w.lower(): int(n) for w, n in re.findall(r'"([^"]+)":\s*(\d+)', block)}
    if not mine:
        print("缺自建统计 research/cet/cet6-paper-freq.tsv")
        return 1

    print("站内词表 %d 词" % len(words))
    report = []
    # 只有另外两份「真题语料」参与判据；站内材料是作文/翻译素材，样本小、题型偏，只报数不卡线。
    for name, other, gated in (("MIT 35 套", mit, True), ("exam-data 约 200 套", ed, True), ("站内材料", local_exam, False)):
        common = [w for w in words if w in mine and w in other]
        rho = spearman([(mine[w], other[w]) for w in common]) if len(common) >= 3 else None
        top_mine = set(sorted([w for w in words if w in mine], key=lambda w: -mine[w])[:300])
        top_other = set(sorted([w for w in words if w in other], key=lambda w: -other[w])[:300])
        cover = 100.0 * len([w for w in words if w in other]) / len(words)
        if gated:
            report.append((name, rho))
        print("  %-18s%s 覆盖 %d 词（%.1f%%）· 共同词 %d · Spearman %s · 前 300 名交集 %d" % (
            name, "（判据）" if gated else "（只报数）", len([w for w in words if w in other]), cover, len(common),
            ("%.3f" % rho) if rho is not None else "—", len(top_mine & top_other)))
    bad = [(n, r) for n, r in report if r is not None and r < min_rho]
    if bad:
        print("一致性低于 %.2f：%s —— 先查抽取与分词，别发布这份频度" % (min_rho, bad))
        return 1
    print("交叉核验通过（各来源 rho >= %.2f）" % min_rho)
    return 0


if __name__ == "__main__":
    sys.exit(main())
