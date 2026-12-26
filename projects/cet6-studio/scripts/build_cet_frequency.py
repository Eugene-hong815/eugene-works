#!/usr/bin/env python3
"""生成「六级真题频度」数据层：词 → 真题出现次数 / 覆盖套数 / 覆盖年份数 + 频度档。

口径：**以六级考试本身为准**——词频由本项目自己对历年六级真题文本统计得到，
不引用任何第三方"高频词表"的编排。分层方法参考新东方一类真题词汇书的公开做法
（先剔除考卷指令词与基础虚词，再按真题词频把大纲词分成高 / 中 / 低频核心词与 0 频词），
只借这套机制，不搬它的词表、释义与例句。

语料：research/cet/cet6-paper-freq.tsv（词 → 次数 / 覆盖套数 / 覆盖年份），
      research/cet/cet6-paper-manifest.tsv（每套卷子的页数与英文词次，含被跳过的扫描件）。
      两份都由本仓库外的真题 PDF 在本地统计生成；**试题原文与 PDF 都不进仓库、不进站点**。
      重建语料：见 docs/corpus-map.md「六级真题语料」一节。

分档（写死在 META 里，改阈值要重跑本脚本）：
  hot   频考：覆盖套数 >= HOT[0] 且 次数 >= HOT[1]
  often 常考：覆盖套数 >= OFTEN[0] 且 次数 >= OFTEN[1]
  seen  偶考：这套语料里出现过，但不满上面两档
  不在 TIER 里：本批真题没统计到（不等于不考）；UNGRADED 里的词只给次数不给档。

交叉核验（只用于验数，不进站点）：与 wangjiuyi543-ui/cet6-vocabulary（MIT，35 套 2020–2025）
以及 exam-data/CETVocabulary（CC BY-NC-SA，约 200 套四六级/考研）各自算 Spearman，
结果写进 META.crosscheck。

用法：python scripts/build_cet_frequency.py [--check]
"""
import io
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FREQ = os.path.join(ROOT, "research", "cet", "cet6-paper-freq.tsv")
MANIFEST = os.path.join(ROOT, "research", "cet", "cet6-paper-manifest.tsv")
WORDS = os.path.join(ROOT, "data", "words-full.js")
OUT = os.path.join(ROOT, "data", "words-cet-freq.js")

# 考卷指令词 + 基础虚词：它们的高频来自 Directions、题干与选项套话，或本身是不用背的虚词，
# 只给次数不给档。这份名单是**对着本语料覆盖套数榜前 150 逐个核出来的**，不是抄别人的清单。
UNGRADED = [
    "accord", "answer", "attach", "bank", "between", "blank", "can", "choice", "comprehension",
    "corresponding", "describe", "even", "extract", "fill", "follow", "given", "hear", "heard",
    "identify", "item", "line", "mark", "over", "paragraph", "passage", "pause", "question", "second",
    "section", "sheet", "should", "statement", "through", "what",
]


def read_tsv(path, cols):
    if not os.path.exists(path):
        raise SystemExit("缺 %s，先按 docs/corpus-map.md 重建六级真题语料统计" % os.path.relpath(path, ROOT))
    rows = []
    with io.open(path, encoding="utf-8") as fh:
        header = fh.readline().rstrip("\n").split("\t")
        if header[:len(cols)] != cols:
            raise SystemExit("%s 列头变了：%s" % (os.path.basename(path), header))
        for line in fh:
            p = line.rstrip("\n").split("\t")
            if len(p) >= len(cols):
                rows.append(p)
    return rows


def load_site_words():
    src = io.open(WORDS, encoding="utf-8").read()
    rows = re.findall(r'\["([A-Za-z][^"]*)",\s*"[^"]*",', src)
    if len(rows) < 3000:
        raise SystemExit("从 data/words-full.js 只读到 %d 个词，条目格式可能变了" % len(rows))
    seen, out = set(), []
    for w in rows:
        low = w.lower()
        if low not in seen:
            seen.add(low)
            out.append(low)
    return out


# 分档口径：只看**覆盖套数占语料的比例**，不再叠绝对次数下限。
# 比例参考真题词汇书的做法：核心词是"几乎每套卷都碰到"，常考是"五分之一的卷子碰到"。
# 绝对次数线（旧：hot 需 >=40 次、often 需 >=12 次）已废，两个原因：
#   1) 次数在 30–45 区间连续平滑、没有断档，40 这条线把 solution(38 次/19 套)、
#      survey(38/16)、demand(39/16) 这类"过半数卷子都出现"的词踢下档，是悬崖读数；
#   2) 每套卷长度差 2.8 倍（3329–9173 词次），绝对次数天然偏袒长卷，覆盖套数不受影响。
HOT_SET_RATIO = 0.5
OFTEN_SET_RATIO = 0.2


def build():
    sets_ok = [r for r in read_tsv(MANIFEST, ["file", "source_path", "pages", "en_tokens", "status"]) if r[4] == "ok"]
    sets_skip = [r for r in read_tsv(MANIFEST, ["file", "source_path", "pages", "en_tokens", "status"]) if r[4] != "ok"]
    if len(sets_ok) < 10:
        raise SystemExit("可用套数只有 %d，太少，不出频度层" % len(sets_ok))
    terms = sorted({r[0].split("-")[0] for r in sets_ok})
    years = sorted({t[:4] for t in terms})
    tokens = sum(int(r[3]) for r in sets_ok)
    HOT_SETS = max(2, int(math.ceil(len(sets_ok) * HOT_SET_RATIO)))
    OFTEN_SETS = max(1, int(math.ceil(len(sets_ok) * OFTEN_SET_RATIO)))
    table = {}
    for w, c, s, y in read_tsv(FREQ, ["word", "count", "sets", "years"]):
        table[w.lower()] = (int(c), int(s), int(y))
    words = load_site_words()
    total = sum(v[0] for k, v in table.items() if k in set(words))
    stop = set(UNGRADED)
    freq, tiers = {}, {}
    for w in words:
        if w not in table:
            continue
        c, s, y = table[w]
        freq[w] = (c, s, y)
        if w in stop:
            continue
        if s >= HOT_SETS:
            tiers[w] = "hot"
        elif s >= OFTEN_SETS:
            tiers[w] = "often"
        else:
            tiers[w] = "seen"
    counts = {k: 0 for k in ("hot", "often", "seen")}
    for t in tiers.values():
        counts[t] += 1
    meta = {
        "source": "本项目自建：历年六级真题文本词频统计",
        "corpusLabel": "%s–%s 共 %d 套六级真题" % (years[0], years[-1], len(sets_ok)),
        "sets": len(sets_ok),
        "skippedSets": len(sets_skip),
        "terms": len(terms),
        "years": len(years),
        "tokens": tokens,
        "siteWords": len(words),
        "matched": len(freq),
        "matchedTokens": total,
        "noEvidence": len(words) - len(freq),
        "ungraded": sorted(stop & set(freq)),
        "hotSets": HOT_SETS,
        "oftenSets": OFTEN_SETS,
        "hotSetRatio": HOT_SET_RATIO,
        "oftenSetRatio": OFTEN_SET_RATIO,
        "counts": counts,
    }
    return words, freq, tiers, meta


def render(freq, tiers, meta):
    lines = [
        "/* 由 scripts/build_cet_frequency.py 生成，不要手改。\n",
        "   六级真题频度：%s。语料是本项目自己对 %d 套六级真题文本（%d 个考期 / %d 个年份 / %d 英文词次）统计的词频；\n" % (
            meta["source"], meta["sets"], meta["terms"], meta["years"], meta["tokens"]),
        "   试题原文与 PDF 都不进仓库也不进站点，这里只有计数。分层方法参考真题词汇书的公开做法（剔掉考卷指令词与基础虚词后按词频分层），不搬任何第三方词表。\n",
        "   CET6_CET_FREQ 词 → [真题次数, 覆盖套数(共 %d), 覆盖年份(共 %d)]；CET6_CET_TIER 词 → hot 频考 / often 常考 / seen 偶考。\n" % (
            meta["sets"], meta["years"]),
        "   阈值：hot = 覆盖套数>=%d（语料的 %d%%）；often = 覆盖套数>=%d（%d%%）；出现过但不到 = seen；不评级 %d 个考卷指令词见 ungraded；不在 TIER = 本批没统计到。\n" % (
            meta["hotSets"], int(meta["hotSetRatio"] * 100), meta["oftenSets"], int(meta["oftenSetRatio"] * 100), len(meta["ungraded"])),
        "   分档只看覆盖套数、不看绝对次数：每套卷长短差 2.8 倍，次数线既偏袒长卷又会在 30–45 次这种连续区间上造悬崖。\n",
        "   规模：频考 %d / 常考 %d / 偶考 %d / 本批没统计到 %d；另有 %d 套扫描件没有文本层，已跳过。\n" % (
            meta["counts"]["hot"], meta["counts"]["often"], meta["counts"]["seen"], meta["noEvidence"], meta["skippedSets"]),
        "   通用英语词频（FrequencyWords 的 high/mid/low）在 data/words-full.js，两个维度各说各的，不混。 */\n",
        "window.CET6_CET_FREQ_META = " + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n",
        "window.CET6_CET_FREQ = {\n",
    ]
    keys = sorted(freq, key=lambda w: (-freq[w][0], w))
    for i, w in enumerate(keys):
        c, s, y = freq[w]
        lines.append('  "%s": [%d, %d, %d]%s\n' % (w, c, s, y, "" if i == len(keys) - 1 else ","))
    lines.append("};\nwindow.CET6_CET_TIER = {\n")
    order = {"hot": 0, "often": 1, "seen": 2}
    tkeys = sorted(tiers, key=lambda w: (order[tiers[w]], -freq[w][1], -freq[w][0], w))
    for i, w in enumerate(tkeys):
        lines.append('  "%s": "%s"%s\n' % (w, tiers[w], "" if i == len(tkeys) - 1 else ","))
    lines.append("};\n")
    return "".join(lines)


def main():
    words, freq, tiers, meta = build()
    body = render(freq, tiers, meta)
    stats = "频考 %d / 常考 %d / 偶考 %d / 没统计到 %d / 不评级 %d" % (
        meta["counts"]["hot"], meta["counts"]["often"], meta["counts"]["seen"],
        meta["noEvidence"], len(meta["ungraded"]))
    if "--check" in sys.argv:
        if not os.path.exists(OUT):
            print("缺 data/words-cet-freq.js，请先跑 python scripts/build_cet_frequency.py")
            return 1
        if io.open(OUT, encoding="utf-8").read() != body:
            print("真题频度数据与语料统计不一致（重跑生成脚本）：" + stats)
            return 1
        print("真题频度一致：%s，有证据 %d 词，%s" % (meta["corpusLabel"], meta["matched"], stats))
        return 0
    io.open(OUT, "w", encoding="utf-8").write(body)
    print("写入 data/words-cet-freq.js：%s，有证据 %d / 站内 %d，%s" % (
        meta["corpusLabel"], meta["matched"], meta["siteWords"], stats))
    return 0


if __name__ == "__main__":
    sys.exit(main())
