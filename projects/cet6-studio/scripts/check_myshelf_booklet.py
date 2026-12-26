# -*- coding: utf-8 -*-
"""生词本词典 · 交付门禁

这本册子是用户自己的 159 个生词，内容靠四份数据合成：
  printables/myshelf/words.txt        生词原表（来自用户的 生词.docx）
  printables/myshelf/parts/part*.json 人工撰写的义项、例句、搭配、提示
  printables/myshelf/relations.json   WordNet 词义关系
  printables/myshelf/data.json        合并后的最终词条

门禁查六件事：
  1. 词条集合与生词原表一致（重复词明确报出，不静默吞掉）
  2. 每条都有音标、义项、英文释义、2 条例句（中英齐）、≥2 条搭配、提示
  3. 每条例句的英文句确实含这个词，例句全书不重复
  4. 词条按真题频度排序（频考→常考→偶考→未统计，同档六级新增优先）
  5. 渲染出的 HTML 里正文编号与索引编号一致
  6. PDF 存在、无孤页、每条词都在 PDF 正文里出现

用法：python scripts/check_myshelf_booklet.py    （有错退出码非 0）
"""
from __future__ import annotations

import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, "printables", "myshelf")
PDF = os.path.join(ROOT, "deliverables", "print", "CET6-生词本词典.pdf")
HTML = os.path.join(ROOT, "printables", "myshelf.html")

TIER_RANK = {"hot": 0, "often": 1, "seen": 2}


def read(path):
    with io.open(path, encoding="utf-8") as fh:
        return fh.read()


def stem(word):
    """例句自检用的宽松匹配：取 4 字母以上的前缀；不规则变化另列。"""
    return word[:4] if len(word) >= 4 else word


# 不规则变形：词干对不上，单独列出允许出现的形式
IRREGULAR = {
    "cling": ["clung", "clings", "cling"],
    "cling": ["clung", "clings"],
    "spread": ["spreads", "spreading"],
    "arise": ["arises", "arising", "arose"],
    "rise": ["rises", "rising", "rose"],
    "choose": ["chooses", "chose", "chosen"],
    "take": ["takes", "took", "taken"],
    "write": ["writes", "wrote", "written"],
    "lead": ["leads", "led", "leading"],
    "hear": ["hears", "heard", "hearing"],
    "bear": ["bears", "bore", "borne", "bearing"],
    "find": ["finds", "found", "finding"],
    "hold": ["holds", "held", "holding"],
    "keep": ["keeps", "kept", "keeping"],
    "leave": ["leaves", "left", "leaving"],
    "lose": ["loses", "lost", "losing"],
    "meet": ["meets", "met", "meeting"],
    "pay": ["pays", "paid", "paying"],
    "seek": ["seeks", "sought", "seeking"],
    "shake": ["shakes", "shook", "shaken"],
    "shrink": ["shrinks", "shrank", "shrunk"],
    "sink": ["sinks", "sank", "sunk"],
    "split": ["splits", "splitting"],
    "strive": ["strives", "strove"],
    "swear": ["swears", "swore", "sworn"],
    "tear": ["tears", "tore", "torn"],
    "throw": ["throws", "threw", "thrown"],
    "wear": ["wears", "wore", "worn"],
}


def main():
    problems = []

    words = [w.strip() for w in read(os.path.join(DIR, "words.txt")).splitlines() if w.strip()]
    uniq = []
    dupes = []
    for w in words:
        k = w.lower()
        if k in uniq:
            dupes.append(k)
        else:
            uniq.append(k)

    if not os.path.exists(os.path.join(DIR, "data.json")):
        print("!! 缺 printables/myshelf/data.json，先跑 node scripts/build_myshelf_data.js merge")
        return 1
    entries = json.loads(read(os.path.join(DIR, "data.json")))

    # 1. 词条集合
    got = [e["word"] for e in entries]
    missing = [w for w in uniq if w not in got]
    extra = [w for w in got if w not in uniq]
    if missing or extra:
        problems.append("词条集合与生词表不一致：缺 %s / 多 %s" % (missing[:4] or "无", extra[:4] or "无"))

    # 2. 字段完整
    for e in entries:
        w = e["word"]
        if not (e.get("ipa", {}).get("uk") or e.get("ipa", {}).get("us")):
            problems.append(w + "：缺音标")
        if not e.get("senses"):
            problems.append(w + "：缺中文义项")
        if not e.get("glossEn"):
            problems.append(w + "：缺英文释义")
        ex = e.get("examples") or []
        if len(ex) < 2:
            problems.append(w + "：例句不足 2 条")
        for x in ex:
            if not x.get("en") or not x.get("cn"):
                problems.append(w + "：例句缺英文或中文")
        if len(e.get("collocations") or []) < 2:
            problems.append(w + "：搭配不足 2 条")
        if not e.get("note"):
            problems.append(w + "：缺提示")

    # 3. 例句含本词 + 全书不重复
    seen_ex = {}
    for e in entries:
        st = stem(e["word"])
        allowed = IRREGULAR.get(e["word"], [])
        for x in e.get("examples") or []:
            en = x.get("en", "").lower()
            if st not in en and not any(a in en for a in allowed):
                problems.append("%s：例句里没有出现本词 → %s" % (e["word"], x.get("en", "")[:50]))
            if x.get("en") in seen_ex:
                problems.append("例句重复：%s 与 %s 用了同一句" % (e["word"], seen_ex[x["en"]]))
            else:
                seen_ex[x["en"]] = e["word"]

    # 4. 排序口径
    def key(e):
        tier = e.get("tier") or "none"
        t = TIER_RANK.get(tier, 3)
        lvl = {"c6": 0, "c4": 1}.get(e.get("level") or "", 2)
        return (t, lvl, -int(e.get("sets") or 0), -int(e.get("count") or 0))
    bad_order = []
    for a, b in zip(entries, entries[1:]):
        if key(a) > key(b):
            bad_order.append("%s→%s" % (a["word"], b["word"]))
    if bad_order:
        problems.append("词条没按真题频度排序：%s" % ("; ".join(bad_order[:4])))

    # 5. 渲染 HTML 的编号对齐
    if os.path.exists(HTML):
        html = read(HTML)
        body_nos = [int(x) for x in re.findall(r'<span class="ms-no">(\d+)</span>', html)]
        idx_nos = [int(x) for x in re.findall(r'<div class="index-row"><span class="num">(\d+)</span>', html)]
        if len(body_nos) != len(entries):
            problems.append("正文词条数 %d 与数据 %d 不符" % (len(body_nos), len(entries)))
        if body_nos != list(range(1, len(entries) + 1)):
            problems.append("正文编号不连续")
        if idx_nos[:len(entries)] != body_nos:
            problems.append("索引编号与正文编号不一致")
    else:
        problems.append("缺 printables/myshelf.html（先跑 build_printables.py myshelf）")

    # 6. PDF
    if not os.path.exists(PDF):
        problems.append("缺 PDF：%s" % os.path.relpath(PDF, ROOT))
    else:
        from pypdf import PdfReader
        doc = PdfReader(PDF)
        pages_text = [(page.extract_text() or "") for page in doc.pages]
        # 默写自测页是留白手写页，文本行数天然少，按「手写页」口径单独看。
        # 章节小标题有字距，PDF 里会被拆成 "S E L F - T E S T"，比对前先去掉空格。
        flat = [re.sub(r"\s+", "", t) for t in pages_text]
        write_from = next((i for i, t in enumerate(flat) if "SELF-TEST" in t), None)
        write_to = next((i for i, t in enumerate(flat) if "QUICKREFERENCE" in t), None)
        thin = []
        for i, text in enumerate(pages_text, 1):
            lines = [l for l in text.splitlines() if l.strip()]
            if i == 1:
                continue
            is_write_page = write_from is not None and write_to is not None and write_from <= i - 1 < write_to
            floor = 5 if is_write_page else 12
            if len(lines) < floor:
                thin.append("p%d=%d 行" % (i, len(lines)))
        if thin:
            problems.append("PDF 有近乎空白的孤页：%s" % "; ".join(thin[:4]))
        pdf_text = "\n".join(pages_text)
        absent = [e["word"] for e in entries if e["word"] not in pdf_text]
        if absent:
            problems.append("PDF 里少了这些词条：%s" % ("; ".join(absent[:6])))

    print("生词本：原表 %d 行、去重 %d 条、PDF %s 页" % (
        len(words), len(uniq),
        (os.path.basename(PDF) if os.path.exists(PDF) else "缺")))
    if dupes:
        print("生词本里重复记过的词：%s（词典按词条去重）" % "、".join(dupes))
    if problems:
        print("问题 %d 条：" % len(problems))
        for p in problems[:40]:
            print("  - " + p)
        return 1
    print("门禁全绿")
    return 0


if __name__ == "__main__":
    sys.exit(main())
