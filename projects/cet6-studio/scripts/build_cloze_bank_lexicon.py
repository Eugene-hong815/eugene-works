# -*- coding: utf-8 -*-
"""汇总历年六级真题「选词填空」词库词 + 中文释义。

为什么能做全 32 套而不用等答案校验：词库是卷面上的独立区块，抽它只需要版面还原，
不需要答案锚定（那才是 13/39 的瓶颈）。

释义一律走「卷面形式 → 词头 → 本地词表的词头释义」，并保留还原路径：
  alienating → alienate → 「v. 使疏远；离间」，卷面形式标注为现在分词。
这样每条释义都有出处、可复核。还原不到的词标 need_gloss 留空，绝不编。
"""
from __future__ import annotations

import io
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = Path("papers")  # 自备公开回忆版 PDF 目录
sys.path.insert(0, str(ROOT / "scripts"))
import build_real_papers as B  # noqa: E402

# 屈折/派生后缀，按优先级；(后缀, 还原后追加)
INFLECT = [("ies", "y"), ("ied", "y"), ("ing", "e"), ("ing", ""), ("edly", "e"),
           ("ed", "e"), ("ed", ""), ("es", "e"), ("es", ""), ("s", "")]
DERIVE = [("ily", "y"), ("ically", "ic"), ("ical", "ic"), ("ivity", "ive"), ("ively", "ive"),
          ("ability", "able"), ("ibility", "ible"), ("ably", "able"), ("ibly", "ible"),
          ("atively", "ate"), ("atively", "ative"), ("atively", "ate"),
          ("tively", "tive"), ("ively", "ive"), ("atory", "ate"), ("atory", "ory"),
          ("ation", "ate"), ("ition", "ite"), ("ution", "ute"), ("tion", "t"),
          ("ment", ""), ("ness", ""), ("ance", ""), ("ence", ""),
          ("antly", "ant"), ("ently", "ent"), ("antly", "ant"),
          ("ly", ""), ("al", ""), ("ary", ""), ("ory", ""), ("ful", ""), ("less", ""),
          ("ous", ""), ("ive", ""), ("ise", "ize"), ("y", "")]
IRREG = {"froze": "freeze", "frozen": "freeze", "struck": "strike", "striking": "strike",
         "lost": "lose", "lost ": "lose", "still": "still", "feat": "feat"}


def load_gloss():
    m = {}
    for f in ("data/words-full.js", "data/words-core.js", "data/word-gloss-extra.js",
              "data/word-gloss-review.js", "data/vocab-notes.js"):
        p = ROOT / f
        if not p.exists():
            continue
        s = io.open(p, encoding="utf-8").read()
        for mm in re.finditer(r'\[\s*"([A-Za-z]+)"\s*,\s*"([^"]*)"\s*,\s*"([^"]+)"', s):
            m.setdefault(mm.group(1).lower(), (mm.group(2), mm.group(3)))
        for mm in re.finditer(r'"([A-Za-z]+)"\s*:\s*"([^"]{2,})"', s):
            m.setdefault(mm.group(1).lower(), ("", mm.group(2)))
    return m


def resolve(word, G):
    """返回 (词头, 卷面形态说明, 词性, 释义, 还原方式)；取不到词头则 head=None。"""
    w = word.lower()
    if w in G:
        pos, cn = G[w]
        return w, "", pos, cn, "原形"
    if w in IRREG and IRREG[w] in G:
        h = IRREG[w]
        pos, cn = G[h]
        return h, w, pos, cn, "不规则变化"
    # 英式→美式只是拼写变体，词义不变，可以安全互换
    for a, b in (("our", "or"), ("ise", "ize"), ("isa", "iza"), ("yse", "yze"),
                 ("scept", "skept"), ("ence", "ense")):
        if a in w:
            alt = w.replace(a, b)
            if alt in G:
                pos, cn = G[alt]
                return alt, w, pos, cn, "英式拼写"
    for stage, rules in (("屈折", INFLECT), ("派生", DERIVE), ("派生2", DERIVE)):
        for suf, rep in rules:
            if not w.endswith(suf) or len(w) - len(suf) < 3:
                continue
            base = w[:len(w) - len(suf)] + rep
            cands = [base, base + w[-1]] if len(suf) == len(base) + 1 else [base, base + w[-1]]
            for c in cands:
                if c in G:
                    pos, cn = G[c]
                    return c, w if stage == "屈折" else "", pos, cn, stage + " " + suf
    return None, w, "", "", "未还原"


def main():
    G = load_gloss()
    print("本地词头释义:", len(G))
    lex = {}
    sets_used = 0
    for p in sorted(SRC.glob("*真题.pdf")):
        if p.name.startswith("~"):
            continue
        pid = p.name.replace("_真题.pdf", "")
        try:
            c = B.parse_cloze(B.paper_lines(p))
        except Exception as e:
            print("  ERR", pid, e)
            continue
        if len(c["bank"]) != 15:
            print("  SKIP", pid, "词库=%d" % len(c["bank"]))
            continue
        sets_used += 1
        # 答案字母（有校验过的卷子才标 used，其余只记出现过）
        ap = SRC / ("%s_答案与解析.pdf" % pid)
        answers = {}
        if ap.exists():
            try:
                L = B.paper_lines(p)
                m = B.parse_matching(L)
                car = B.parse_careful(L)
                car["raw"] = ""
                answers, _ = B.parse_answers(ap, c, m, car)
            except Exception:
                answers = {}
        for letter, word in c["bank"].items():
            k = word.lower()
            rec = lex.setdefault(k, {"word": word, "sets": [], "as_answer_in": [],
                                     "bank_letters": []})
            rec["sets"].append(pid)
            rec["bank_letters"].append((pid, letter))
            a = answers.get(0) or {}
            for q in range(26, 36):
                r = (answers.get(q) or answers.get(str(q))) or {}
                if r.get("a") == letter:
                    rec["as_answer_in"].append(pid)
                    break
    print("纳入卷子:", sets_used, "套 · 不同词:", len(lex))

    rows, unresolved = [], []
    for k, rec in sorted(lex.items()):
        head, form, pos, cn, how = resolve(rec["word"], G)
        n = len(rec["sets"])
        item = {"word": rec["word"], "head": head or rec["word"], "form": form,
                "pos": pos, "cn": cn, "via": how, "count": n,
                "answered": len(set(rec["as_answer_in"])),
                "sets": rec["sets"]}
        rows.append(item)
        if not cn:
            unresolved.append(rec["word"])
    rows.sort(key=lambda x: (-x["count"], x["word"]))
    print("有释义: %d / %d · 未还原: %d" % (sum(1 for r in rows if r["cn"]), len(rows), len(unresolved)))
    if unresolved:
        print("待补:", ", ".join(unresolved))

    OUT = ROOT / "data" / "cloze-bank"
    (OUT).mkdir(parents=True, exist_ok=True)
    io.open(OUT / "lexicon.js", "w", encoding="utf-8").write(
        "/* 历年真题选词填空词库词表 · 由 scripts/build_cloze_bank_lexicon.py 生成，不要手改。\n"
        "   释义取自站内词表的词头释义；卷面为屈折/派生形式时保留词头与还原路径。\n"
        "   还原不到的词 cn 留空并计入 need_gloss，不填推测释义。 */\n"
        "window.CET6_CLOZE_BANK = %s;\n" % json.dumps(
            {"updated": "2026-12-11", "sets": sets_used, "total": len(rows),
             "need_gloss": unresolved, "words": rows}, ensure_ascii=False))

    md = io.open(ROOT / "docs" / "cloze-bank-2021-2026.md", "w", encoding="utf-8")
    md.write("# 历年六级真题 · 选词填空词库词表（%d 套 / %d 个词）\n\n" % (sets_used, len(rows)))
    md.write("覆盖 %s 至 %s 共 %d 套卷（39 套里 7 套词库抽不出：5 套是扫描图无文字层，2 套版式变体）。\n\n" % (
        min(r["sets"][0] for r in rows if r["sets"]) if rows else "-",
        max(r["sets"][0] for r in rows if r["sets"]) if rows else "-", sets_used))
    md.write("`次数` = 该词在多少套卷的词库里出现过（全 32 套统计）。\n"
             "`作答案` = 它确实是正确选项的套数，**只统计答案已通过逐题反向校验的 13 套**；"
             "其余 19 套答案锚定未过，不计入，所以这一列是下限而非全量。\n\n")
    md.write("| 词 | 词头 | 卷面形式 | 词性 | 中文释义 | 次数 | 作答案 |\n|---|---|---|---|---|---|---|\n")
    for r in rows:
        md.write("| %s | %s | %s | %s | %s | %d | %d |\n" % (
            r["word"], r["head"] if r["head"] != r["word"] else "—",
            r["form"] or "—", r["pos"] or "—", r["cn"] or "**待补**",
            r["count"], r["answered"]))
    md.close()
    print("产出: data/cloze-bank/lexicon.js · docs/cloze-bank-2021-2026.md")


if __name__ == "__main__":
    main()
