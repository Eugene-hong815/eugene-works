# -*- coding: utf-8 -*-
"""把 data/real-papers/*.js 转成阅读会话机直接能吃的三种形状，产出 data/paper-sets/*.js。

为什么不运行时转换：会话机断言「blanks.at 指向的句子真的含该空」「quiz.key 必须
在指定段落里原样命中」——这些校验必须在构建期做掉，否则脏数据会一路跑到界面上。

形状对齐 js/reading-drill.js 的读取端（与 data/reading-*.js 完全一致）：
  cloze    { id, title, words, meta, lines[], blanks[{id,at,ans,pos,why}], bank[{word,pos,cn,used}] }
  match    { id, title, words, meta, paragraphs[{L,text}], statements[{i,text,at,key,why}] }
  quiz     { meta, passages[{id,title,topic,words,paras[],questions[{q,opts,ans,at,key,kinds,why}]}] }
"""
from __future__ import annotations

import io
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "real-papers"
OUT = ROOT / "data" / "paper-sets"

LETTERS = "ABCDEFGH"


def sentences(text):
    """按句切分，保留空格记号；空段丢掉。"""
    text = re.sub(r"\{\{(\d{2})\}\}", r"__\1__", text)
    parts = re.split(r"(?<=[.!?”])\s+", text)
    return [p.strip() for p in parts if p.strip()]


def cn_lookup(word, gloss):
    return gloss.get(word.lower(), "")


def build_cloze(paper, gloss):
    c = paper["cloze"]
    ans_map = paper["answers"]
    lines = sentences(c["text"])
    blanks, problems = [], []
    for n in range(26, 36):
        mark = "__%d__" % n
        at = next((i for i, l in enumerate(lines) if mark in l), None)
        if at is None:
            problems.append("空 %d 定位失败" % n)
            continue
        rec = ans_map.get(str(n)) or {}
        letter = rec.get("a", "")
        word = c["bank"].get(letter, "")
        if not word:
            problems.append("空 %d 词库无 %s" % (n, letter))
            continue
        why = " ".join(x for x in [rec.get("slot", ""), rec.get("type", "")] if x)
        blanks.append({"id": n, "at": at, "ans": word, "pos": "",
                       "why": (why or "本空取自 %s 年 %s 套真题解析。" % (paper["sitting"], paper["set"]))[:200]})
    used = {b["ans"].lower() for b in blanks}
    bank = [{"word": c["bank"][k], "pos": "", "cn": cn_lookup(c["bank"][k], gloss),
             "used": c["bank"][k].lower() in used}
            for k in sorted(c["bank"].keys())]
    return {"id": "cloze-" + paper["id"], "title": "真题选词填空 · %s 第%s套" % (paper["sitting"], paper["set"]),
            "topic": "六级真题", "words": len(c["text"].split()),
            "meta": {"origin": "%s 第%s套 · 公开流传的考生回忆版整理（解析取自讲解册）" % (paper["sitting"], paper["set"]),
                     "rule": "15 选 10，每词限用一次；空格编号沿用原卷的 26–35。"},
            "lines": lines, "blanks": blanks, "bank": bank}, problems


def build_match(paper):
    m = paper["matching"]
    paras = [{"L": k, "text": m["paragraphs"][k]} for k in sorted(m["paragraphs"].keys())]
    statements, problems = [], []
    for n in range(36, 46):
        text = m["statements"].get(str(n)) or m["statements"].get(n)
        if not text:
            problems.append("陈述 %d 缺失" % n)
            continue
        rec = paper["answers"].get(str(n)) or {}
        letter = rec.get("a", "")
        if letter not in m["paragraphs"]:
            problems.append("匹配 %d 段落标号 %s 无效" % (n, letter))
            continue
        statements.append({"i": n - 35, "text": text, "at": letter,
                           "key": (rec.get("loc") or "")[:80],
                           "why": (rec.get("key") or "本条对应原卷第 %d 题。" % n)[:200]})
    return {"id": "match-" + paper["id"], "title": "真题信息匹配 · %s 第%s套" % (paper["sitting"], paper["set"]),
            "words": sum(len(p["text"].split()) for p in paras),
            "meta": {"origin": "%s 第%s套 · 考生回忆版整理，段落标号沿用原卷" % (paper["sitting"], paper["set"]),
                     "rule": "10 条陈述配 %d 个段落，段落可重复使用；题号 36–45。" % len(paras)},
            "paragraphs": paras, "statements": statements}, problems


def build_quiz(paper):
    qs = paper["careful"]
    pas = paper.get("carefulPassages") or []
    passages, problems = [], []
    for pi, pa in enumerate(pas):
        paras = sentences(pa.get("body", ""))
        if not paras:
            continue
        # 原卷固定：Passage One 管 46–50，Passage Two 管 51–55。
        # 早先每篇都遍历 46–55，两篇各拿满 10 题，题数看着「齐」其实是错的。
        lo = 46 + pi * 5
        questions = []
        for n in range(lo, lo + 5):
            d = qs.get(str(n)) or qs.get(n)
            if not d:
                continue
            opts = [d["opts"].get(LETTERS[i], "") for i in range(4)]
            if any(not o for o in opts):
                problems.append("Q%d 选项不全" % n)
                continue
            rec = paper["answers"].get(str(n)) or {}
            li = rec.get("a", "")
            if li not in LETTERS:
                problems.append("Q%d 答案 %s 非法" % (n, li))
                continue
            idx = LETTERS.index(li)
            key = (rec.get("loc") or "")[:80]
            at = next((i for i, p in enumerate(paras) if key and key.split(".")[0][:34].lower() in p.lower()), 0)
            questions.append({"q": d["stem"], "opts": opts, "ans": idx, "at": at,
                              "key": key, "kinds": [],
                              "why": (rec.get("key") or rec.get("type") or "本项为原卷 %d 题的正确选项。" % n)[:200]})
        if len(questions) != 5:
            problems.append("Passage%d 题数=%d" % (pi + 1, len(questions)))
        passages.append({"id": "quiz-%s-p%d" % (paper["id"], pi + 1),
                         "title": pa.get("title") or ("Passage %d" % (pi + 1)),
                         "topic": "六级真题 · %s" % paper["sitting"],
                         "words": sum(len(p.split()) for p in paras),
                         "paras": paras, "questions": questions})
    return {"meta": {"origin": "%s 第%s套 · 考生回忆版整理 · 仔细阅读" % (paper["sitting"], paper["set"]),
                     "rule": "题文同序，每题 4 个选项；题号 46–55。"},
            "passages": passages}, problems


def load_gloss():
    """bank 词的中文优先复用站内已有词表，查不到就留空，不编。"""
    g = {}
    try:
        sys.path.insert(0, str(ROOT / "scripts"))
        s = io.open(ROOT / "data" / "words-full.js", encoding="utf-8").read()
        for m in re.finditer(r'\[\s*"([a-zA-Z]+)"\s*,\s*"([^"]{2,60})"', s):
            g.setdefault(m.group(1).lower(), m.group(2))
    except Exception:
        pass
    return g


def main():
    files = sorted(SRC.glob("*.js"))
    if not files:
        print("没有真题数据，先跑 scripts/build_real_papers.py")
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    gloss = load_gloss()
    print("站内释义可复用 %d 词" % len(gloss))
    index, bad, wt_only, n_read = [], 0, 0, 0
    for f in files:
        raw = io.open(f, encoding="utf-8").read()
        paper = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        # 阅读不合格的套只发作文与翻译：错位的答案比没有答案更坏
        if not paper.get("readingReady"):
            w = paper.get("writing", "")
            t = paper.get("translation", "")
            mdl = paper.get("model", {})
            if len(w) < 50 or len(t) < 80 or len(mdl.get("transRef", "")) < 160:
                print("DROP %s -> 作文翻译内容也不齐" % f.name)
                bad += 1
                continue
            payload = {"id": paper["id"], "sitting": paper["sitting"], "set": paper["set"],
                       "readingReady": False, "sections": {"cloze": False, "match": False, "quiz": False},
                       "cloze": None, "match": None, "quiz": None,
                       "translation": t, "writing": w, "model": mdl, "problems": []}
            io.open(OUT / (f.name), "w", encoding="utf-8").write(
                "window.CET6_PAPER_SET = %s;\n" % json.dumps(payload, ensure_ascii=False))
            index.append({"id": paper["id"], "sitting": paper["sitting"], "set": paper["set"],
                          "reading": False, "warn": 0})
            wt_only += 1
            print("WT   %s  仅作文+翻译" % f.name)
            continue
        sec = paper.get("sections") or {"cloze": True, "match": True, "quiz": True}
        cloze, p1 = build_cloze(paper, gloss) if sec.get("cloze") else (None, [])
        match, p2 = build_match(paper) if sec.get("match") else (None, [])
        quiz, p3 = build_quiz(paper) if sec.get("quiz") else (None, [])
        probs = p1 + p2 + p3
        # 每节自带门槛：选词与仔细阅读缺一题就没法判那一节，必须 10 题齐；
        # 匹配段少 1–2 条仍是完整可练的题组，8 条起发。
        if cloze and len(cloze["blanks"]) != 10:
            probs.append("选词只凑到 %d 空" % len(cloze["blanks"])); cloze = None
        if match and len(match["statements"]) < 8:
            probs.append("匹配只凑到 %d 条" % len(match["statements"])); match = None
        if quiz and sum(len(x["questions"]) for x in quiz["passages"]) != 10:
            probs.append("细读只凑到 %d 题" % sum(len(x["questions"]) for x in quiz["passages"]))
            quiz = None
        if not (cloze or match or quiz):
            print("DROP %s -> %s" % (f.name, "; ".join(probs[:3]) or "三节都不齐"))
            bad += 1
            continue
        have = [k for k, v in (("cloze", cloze), ("match", match), ("quiz", quiz)) if v]
        payload = {"id": paper["id"], "sitting": paper["sitting"], "set": paper["set"],
                   "readingReady": True, "sections": {"cloze": bool(cloze), "match": bool(match),
                                                       "quiz": bool(quiz)},
                   "cloze": cloze, "match": match, "quiz": quiz,
                   "translation": paper.get("translation", ""), "writing": paper.get("writing", ""),
                   "model": paper.get("model", {}), "problems": probs}
        io.open(OUT / (f.name), "w", encoding="utf-8").write(
            "window.CET6_PAPER_SET = %s;\n" % json.dumps(payload, ensure_ascii=False))
        index.append({"id": paper["id"], "sitting": paper["sitting"], "set": paper["set"],
                      "reading": True, "sections": have, "warn": len(probs)})
        n_read += 1
        print("OK   %s  %s  警告%d" % (f.name, "+".join(have), len(probs)))
    io.open(OUT / "index.js", "w", encoding="utf-8").write(
        "window.CET6_PAPER_INDEX = %s;\n" % json.dumps(index, ensure_ascii=False))
    n_full = n_read
    print("\n产出 %d 套（阅读齐全 %d、仅作文翻译 %d、丢弃 %d），清单 -> data/paper-sets/index.js"
          % (len(index), n_full, wt_only, bad))
    return 0


if __name__ == "__main__":
    sys.exit(main())
