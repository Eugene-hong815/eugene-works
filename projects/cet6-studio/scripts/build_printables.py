# -*- coding: utf-8 -*-
"""Build three A4 printable booklets from the app data and print them with Edge."""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from markupsafe import Markup, escape
from selenium import webdriver
from selenium.webdriver.edge.options import Options

ROOT = Path(__file__).resolve().parents[1]
PRINT = ROOT / "printables"
# 输出目录可用 PRINT_OUT 覆盖：PDF 被阅读器占用时，先出到别处再换名
OUT = Path(os.environ.get("PRINT_OUT") or (ROOT / "deliverables" / "print"))
TEMPLATES = PRINT / "templates"
OUT.mkdir(parents=True, exist_ok=True)

DATA = json.loads((PRINT / "data.json").read_text(encoding="utf-8"))
BOOST = json.loads((PRINT / "boost-extra.json").read_text(encoding="utf-8"))
ADV = json.loads((PRINT / "boost-advanced.json").read_text(encoding="utf-8"))
env = Environment(
    loader=FileSystemLoader(str(TEMPLATES)),
    autoescape=select_autoescape(["html", "xml"]),
    trim_blocks=True,
    lstrip_blocks=True,
)


def md(value):
    """数据层用 **粗体** 标记重点；先转义再包 strong，避免册子里印出裸星号。"""
    return Markup(re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escape(str(value))))


env.filters["md"] = md

WORDS = DATA["words"]
ESSAY = DATA["essay"]
TRANS = DATA["translation"]
PROMPT_MAP = {p["id"]: p for p in ESSAY["prompts"]}
TOPIC_MAP = {t["id"]: t["name"] for t in TRANS["topics"]}

word_pairs = [
    {"start": i + 1, "words": WORDS[i : i + 2]}
    for i in range(0, len(WORDS), 2)
]

# Essay: keep only the three compare groups from the sentence-upgrade chapter.
upgrade_groups: list[dict] = []
current = None
for block in ESSAY.get("sentenceUpgrade", []):
    if block.get("type") == "h":
        if current and current["items"]:
            upgrade_groups.append(current)
        current = {"title": block.get("text", ""), "items": []}
    elif block.get("type") == "compare" and current is not None:
        current["items"].extend(block.get("items", []))
if current and current["items"]:
    upgrade_groups.append(current)

# Translation topic groups.
def grouped(items, key, order):
    buckets = {}
    for item in items:
        buckets.setdefault(item.get(key, "other"), []).append(item)
    keys = [k for k in order if k in buckets] + [k for k in buckets if k not in order]
    return [{"name": TOPIC_MAP.get(k, k), "items": buckets[k]} for k in keys]

term_groups = grouped(TRANS["terms"], "cat", [t["id"] for t in TRANS["topics"]])
expression_groups = grouped(TRANS["expressions"], "topic", [t["id"] for t in TRANS["topics"]])
passage_expressions = {}
for p in TRANS["passages"]:
    seen = []
    for sentence in p.get("sentences", []):
        for phrase in sentence.get("expressions", []):
            if phrase not in seen:
                seen.append(phrase)
    passage_expressions[p["id"]] = seen[:10]


def render(volume: str, template: str, context: dict) -> str:
    context = dict(context)
    context.setdefault("volume", volume)
    content = env.get_template(template).render(**context)
    return env.get_template("base.html").render(
        page_title=context["page_title"],
        volume=volume,
        content=content,
    )


word_context = {
    "page_title": "六级冲刺台 · 单词随身册",
    "volume": "words",
    "volume_no": "01 / 07",
    "kicker": "VOCABULARY · 600 TARGET",
    "title": "单词<br><span class='thin'>随身册</span>",
    "en_title": "VOCABULARY FIELD NOTES",
    "description": "40 个精讲词、27 个写作高级词、58 条短语，以及同义替换和易混辨析。每个词保留核心义、搭配和例句，先认词，再放进作文句子里。",
    "meta_line": "67 词 · 58 短语",
    "words": WORDS,
    "word_pairs": word_pairs,
    "advanced_words": DATA["advancedWords"],
    "phrase_groups": DATA["phraseGroups"],
    "synonym_groups": DATA["synonymGroups"],
    "confusables": DATA["confusables"],
    "prompt_map": PROMPT_MAP,
}

essay_models_n = len(ESSAY.get("models", []))
essay_corrections_n = len(ESSAY.get("corrections", []))
essay_context = {
    "page_title": "六级冲刺台 · 作文随身册",
    "volume": "essay",
    "volume_no": "02 / 07",
    "kicker": "WRITING · 106.5 / 710",
    "title": "作文<br><span class='thin'>随身册</span>",
    "en_title": "WRITING FIELD NOTES",
    "description": "从评分、结构、题型、句型和素材，到 %d 篇批注范文、书信模板与 %d 题个人改错。按页复习，按周推进。" % (essay_models_n, essay_corrections_n),
    "meta_line": "44 句型 · 33 名言 · %d 范文" % essay_models_n,
    "model_count": essay_models_n,
    "correction_count": essay_corrections_n,
    "essay": ESSAY,
    "prompt_map": PROMPT_MAP,
    "upgrade_groups": upgrade_groups,
}

translation_context = {
    "page_title": "六级冲刺台 · 翻译随身册",
    "volume": "translation",
    "volume_no": "03 / 07",
    "kicker": "TRANSLATION · 106.5 / 710",
    "title": "翻译<br><span class='thin'>随身册</span>",
    "en_title": "TRANSLATION FIELD NOTES",
    "description": "%d 个经典句子、%d 个专有名词、%d 个高频表达、%d 段整段练习，以及一份翻译检查清单。"
                   % (len(TRANS.get("classics", [])), len(TRANS.get("terms", [])),
                      len(TRANS.get("expressions", [])), len(TRANS.get("passages", []))),
    "meta_line": "%d 句 · %d 术语 · %d 表达" % (len(TRANS.get("classics", [])),
                   len(TRANS.get("terms", [])), len(TRANS.get("expressions", []))),
    "translation": TRANS,
    "topic_map": TOPIC_MAP,
    "term_groups": term_groups,
    "expression_groups": expression_groups,
    "passage_expressions": passage_expressions,
}

HIGH = DATA.get("highWords", [])
for item in HIGH:
    item["badge"] = ("真题 %d" % item["exam"]) if item.get("exam") else ""
letter_groups = []
for item in HIGH:
    letter = item["word"][0].upper()
    if not letter_groups or letter_groups[-1]["label"] != letter:
        letter_groups.append({"label": letter, "words": []})
    letter_groups[-1]["words"].append(item)

high_context = {
    "page_title": "六级冲刺台 · 通用高频随身册",
    "volume": "highwords",
    "volume_no": "04 / 07",
    "kicker": "VOCABULARY · GENERAL FREQUENCY",
    "title": "通用高频<br><span class='thin'>随身册</span>",
    "en_title": "GENERAL HIGH-FREQUENCY WORD LIST",
    "description": "940 个通用高频词（FrequencyWords 语料排名前 5000），复核过的主释义加一句原创例句；带“真题 n”的是站内翻译与作文语料里实际出现过的词。要按六级考不考来背，看下一本《真题常考随身册》。",
    "meta_line": "940 词 · 复核释义 · 原创例句",
    "kicker_line": "VOCABULARY · GENERAL FREQUENCY 940",
    "book_title": "通用高频随身册",
    "lead": "940 个词来自完整六级词表里“通用英语最常用”的那一段——这一册回答的是“英语里常不常见”，不是“六级考不考”。每个词都给了复核过的主释义（词表原释义常把生僻义排在第一）、一句原创例句和它的中文，右上角数字是该词在站内真题语料里出现的次数。按字母扫完，再去背《真题常考》。",
    "steps": [
        {"no": "01", "title": "遮住中文", "body": "只看单词说出主释义；说不出的画一道竖线，第二天只看画线的。"},
        {"no": "02", "title": "读一句例句", "body": "主释义说不准时，先读例句再回看；例句是给自己用的，不是用来背的。"},
        {"no": "03", "title": "先攻带数字的", "body": "右上角有“真题 n”的 %d 个词，是站内翻译与作文语料里真出现过的，优先级最高。" % sum(1 for w in HIGH if w.get("exam"))},
    ],
    "note": "词形与原始释义来自 KyleBing/english-vocabulary（BSD-3-Clause），频段来自 hermitdave/FrequencyWords（MIT，高频 = 语料排名 ≤5000），这一册是**通用英语口径**；主释义为人工复核结果，例句为本册原创，不引用词典原句。六级真题口径见《真题常考随身册》。",
    "groups": letter_groups,
}

CORE = DATA.get("examCore", [])
CM = DATA.get("cetMeta", {}) or {}
c_hot = sum(1 for w in CORE if w.get("tier") == "hot")
c_often = sum(1 for w in CORE if w.get("tier") == "often")
c_new = sum(1 for w in CORE if w.get("lvl") == "c6")
CORE_N = len(CORE)
HOT_SETS = CM.get("hotSets", 0)
OFTEN_SETS = CM.get("oftenSets", 0)
SETS = CM.get("sets", 0)
CORPUS_LABEL = CM.get("corpusLabel", "这批六级真题")
tier_groups = []
for key, label in (
    ("hot", "频考 · 覆盖 %d/%d 套卷子" % (HOT_SETS, SETS)),
    ("often", "常考 · 覆盖 %d/%d 套卷子" % (OFTEN_SETS, SETS)),
):
    words = [w for w in CORE if w.get("tier") == key]
    if words:
        tier_groups.append({"label": label, "words": words})
examcore_context = {
    "page_title": "六级冲刺台 · 真题常考随身册",
    "volume": "examcore",
    "volume_no": "05 / 07",
    "kicker": "VOCABULARY · CET-6 EXAM FREQUENCY",
    "title": "真题常考<br><span class='thin'>随身册</span>",
    "en_title": "CET-6 EXAM-FREQUENCY CORE",
    "description": "%d 个词按 %s的词频挑出来：频考 %d、常考 %d。每个词标了真题次数与覆盖套数，★ 是六级新增词。" % (CORE_N, CORPUS_LABEL, c_hot, c_often),
    "meta_line": "%d 词 · 频考 %d · 常考 %d" % (CORE_N, c_hot, c_often),
    "kicker_line": "VOCABULARY · CET-6 EXAM FREQUENCY %d" % CORE_N,
    "book_title": "真题常考随身册",
    "lead": "这一册只回答一个问题：这个词在六级卷面上常不常见。语料是本项目自己对 %s文本的统计（%d 个考期 / %d 个英文词次），剔除考卷指令词与基础虚词后按覆盖套数分层——频考 = 在 %d 套以上出现过，常考 = 在 %d 套以上出现过；只看覆盖了几个考期，不看绝对次数，因为每套卷长短差到 2.8 倍。右上角“频考 · 62 次 / 24 套”是它在真题里的次数与覆盖套数，★ 表示这个词是六级新增（本册 %d 个）。" % (
        CORPUS_LABEL, CM.get("terms", 0), CM.get("tokens", 0), HOT_SETS, OFTEN_SETS, c_new),
    "steps": [
        {"no": "01", "title": "先扫频考", "body": "%d 个频考词过半数卷子都会碰到，先把这一档过到能一眼反应。" % c_hot},
        {"no": "02", "title": "再扫常考", "body": "%d 个常考词是五分之一的卷子会碰到的那批，同档里先排带 ★ 的六级新增，再按覆盖套数从高到低。" % c_often},
        {"no": "03", "title": "别忘了它是普通英文", "body": "真题文本就是普通英文，所以频考档里大多数是四级就学过的基础词；冲 600 分要把带 ★ 的 %d 个词单独盯住，其余当熟词过。" % c_new},
        {"no": "04", "title": "回站内查例句", "body": "册子里只有主释义；例句、搭配和发音回站内词卡看，卡上还有通用词频与四六级归属。"},
    ],
    "note": "语料：本项目自建，%s（试题原文与 PDF 不进仓库也不进站点，只保留计数）；分档阈值写在 data/words-cet-freq.js 的 META 里。词形与原始释义来自 KyleBing/english-vocabulary（BSD-3-Clause），主释义为人工复核结果，例句为本册原创。" % CORPUS_LABEL,
    "groups": tier_groups,
}

# ---------------------------------------------------------------------------
# 分板块复习手册：每个板块只留「考什么 → 怎么练 → 最该背下来的那一层 → 自检」。
# 全量清单（940 通用高频、470 真题常考、173 术语、10 篇范文）留在对应的随身册里，
# 这一册不重复抄，只给浓缩层和用法；听力此前没有任何离线册，信号词与速判在这里第一次出片。
# ---------------------------------------------------------------------------
HB_L = DATA.get("listening", {})
HB_TC = DATA.get("translationCore", {})
HB_TM = DATA.get("translationModels", [])
HB_SC = DATA.get("essaySelfCheck", {})
HB_B = DATA.get("essayBlocks", {})


def first_block(blocks, kind):
    return next((b for b in blocks if b.get("type") == kind), {})


scoring_b = HB_B.get("scoring", [])
plan_b = HB_B.get("plan", [])
roadmap_b = HB_B.get("roadmap", [])
rm_tables = [b for b in roadmap_b if b.get("type") == "table"]

# 作文：从 44 个句型里按功能挑 12 个，覆盖开头/观点/论证/让步/结尾各 2 句。
# 站内体检的禁用开头（With the rapid development of… 等）本身也躺在 patterns 里，
# 挑句时必须先剔掉，否则手册会一边列禁用清单、一边把禁用句当推荐句印。
BANNED_RES = [b.get("re", "") for b in HB_SC.get("banned", []) if b.get("re")]


def is_banned(text):
    low = str(text).lower()
    return any(r.lower() in low for r in BANNED_RES)


PATTERN_QUOTA = [("开头", 2), ("观点", 2), ("论证", 2), ("让步", 2), ("结尾", 2),
                 ("转折与让步", 1), ("条件与例外", 1)]
patterns_pick = []
patterns_skipped = 0
for func, quota in PATTERN_QUOTA:
    candidates = [p for p in ESSAY.get("patterns", []) if p.get("func") == func]
    clean = [p for p in candidates if not is_banned(p.get("en", ""))]
    patterns_skipped += len(candidates) - len(clean)
    patterns_pick.extend(clean[:quota])
if any(is_banned(p.get("en", "")) for p in patterns_pick):
    raise SystemExit("!! 手册推荐句里混进了禁用开头，检查 BANNED_RES 与 patterns 的交集")
if len(patterns_pick) != sum(q for _, q in PATTERN_QUOTA):
    raise SystemExit("!! 功能句配额没凑满（剔禁用后候选不足）：%d" % len(patterns_pick))

# 词汇：58 条短语每组取 6 条，凑 18 条够写一篇的量
phrase_pick = [{"title": g.get("title", ""), "hint": g.get("hint", ""),
                "items": (g.get("items", []) or [])[:6]} for g in DATA.get("phraseGroups", [])]

# 翻译：111 个 core 术语按四主题各取 10 个；48 个核心术语另列，64 个中文做自测
core_terms = [t for t in TRANS.get("terms", []) if t.get("core")]
term_pick = []
for topic in TRANS.get("topics", []):
    items = [t for t in core_terms if t.get("cat") == topic["id"]][:10]
    if items:
        term_pick.append({"name": topic["name"], "items": items})

# 听力：题量与权重直接按站内模考数据算，不手填
lex_meta = HB_L.get("examMeta", {}) or {}
weights = lex_meta.get("scoring", {}) or {}
SECTION_LABEL = {"conv": "长对话", "passage": "听力篇章", "talk": "讲座 / 讲话"}
section_rows = []
for key in ("conv", "passage", "talk"):
    ps = [p for p in HB_L.get("examPassages", []) if p.get("section") == key]
    qn = sum(p.get("questions", 0) for p in ps)
    w = weights.get(key, 0)
    section_rows.append({"name": SECTION_LABEL[key], "pieces": len(ps), "questions": qn,
                         "weight": w, "raw": qn * w})
audio_list = HB_L.get("audio", []) or []
audio_minutes = round(sum(a.get("seconds", 0) for a in audio_list) / 60, 1)
wpm_values = [a.get("wpm", 0) for a in audio_list if a.get("wpm")]
wpm_label = "%d–%d" % (round(min(wpm_values)), round(max(wpm_values))) if wpm_values else "大纲语速"
listen_question_n = sum(r["questions"] for r in section_rows)
listen_raw_full = sum(r["raw"] for r in section_rows)

# 作文素材全集：44 句型按功能分组（带例句）、完整句、连接词、名言、人物、主题包、题型套句、框架、替换、书信
PATTERN_ORDER = ["开头", "观点", "论证", "让步", "结尾", "转折与让步", "观点与对比",
                 "条件与例外", "递进与补充", "指代与解释"]
pattern_groups_full = []
for func in PATTERN_ORDER:
    items = [dict(p, banned=is_banned(p.get("en", ""))) for p in ESSAY.get("patterns", []) if p.get("func") == func]
    if items:
        pattern_groups_full.append({"func": func, "items": items})
banned_pattern_n = sum(len([p for p in g["items"] if p["banned"]]) for g in pattern_groups_full)
_tt = ESSAY.get("taskTypes", [])
_tm = ESSAY.get("typeMaterials", [])
if len(_tt) != len(_tm):
    raise SystemExit("!! 题型与题型素材数量不一致：%d vs %d" % (len(_tt), len(_tm)))
type_bundles = [{"t": t, "m": m} for t, m in zip(_tt, _tm)]
upgrade_insertions = next((b.get("items", []) for b in ESSAY.get("sentenceUpgrade", []) if b.get("type") == "insertions"), [])

# 翻译素材全集：术语 / 表达 / 18 经典句，按五个主题分组
def by_topic(items, key, label_key):
    out = []
    for topic in TRANS.get("topics", []):
        rows = [x for x in items if x.get(key) == topic["id"]]
        if rows:
            out.append({"name": topic["name"], "en": topic.get("en", ""), "rows": rows})
    return out


term_groups_full = by_topic(TRANS.get("terms", []), "cat", "name")
expr_groups_full = by_topic(TRANS.get("expressions", []), "topic", "name")
classic_groups_full = by_topic(TRANS.get("classics", []), "topic", "name")

handbook_context = {
    "page_title": "六级冲刺台 · 分板块复习手册",
    "volume": "handbook",
    "volume_no": "00 / 07",
    "kicker": "CET-6 · MODULE REVIEW SPINE",
    "title": "分板块<br><span class='thin'>复习手册</span>",
    "en_title": "MODULE-BY-MODULE REVIEW SPINE",
    "description": ("作文与翻译的素材、句型与例句全量收在这一册：%d 句型带例句、24 完整句、84 连接词、33 句名言、20 个人物、"
                    "8 个主题包、7 类题型套句、%d 术语、%d 表达带例句、%d 句经典带注释。词汇与听力只留浓缩层，复习板只留动作与自检。"
                    % (len(ESSAY.get("patterns", [])), len(TRANS.get("terms", [])), len(TRANS.get("expressions", [])), len(TRANS.get("classics", [])))),
    "meta_line": "作文 + 翻译素材全集 · 词汇听力浓缩",
    "essay": ESSAY,
    "translation": TRANS,
    "pattern_groups_full": pattern_groups_full,
    "pattern_n": len(ESSAY.get("patterns", [])),
    "phrase_all": ESSAY.get("phrases", []),
    "phrase_n": len(ESSAY.get("phrases", [])),
    "connector_groups": ESSAY.get("connectors", []),
    "connector_n": sum(len(g.get("items", [])) for g in ESSAY.get("connectors", [])),
    "quote_all": ESSAY.get("quotes", []),
    "quote_n": len(ESSAY.get("quotes", [])),
    "figure_all": ESSAY.get("figures", []),
    "figure_n": len(ESSAY.get("figures", [])),
    "theme_all": ESSAY.get("libraryThemes", []),
    "theme_n": len(ESSAY.get("libraryThemes", [])),
    "type_bundles": type_bundles,
    "type_n": len(type_bundles),
    "framework_all": ESSAY.get("frameworks", []),
    "pee_all": ESSAY.get("pee") or {},
    "swap_all": ESSAY.get("swaps", []),
    "upgrade_groups": upgrade_groups,
    "insertion_all": upgrade_insertions,
    "letters_all": ESSAY.get("letters") or {},
    "term_groups_full": term_groups_full,
    "term_n": len(TRANS.get("terms", [])),
    "expr_groups_full": expr_groups_full,
    "expr_n": len(TRANS.get("expressions", [])),
    "classic_groups_full": classic_groups_full,
    "classic_n": len(TRANS.get("classics", [])),
    # 总纲
    "score_rows": [
        ["写作", "15%", "106.5", "30 分钟 · 150–200 词", "站内：作文板块 + 作文随身册"],
        ["听力", "35%", "248.5", "25 题 · 长对话 8 / 篇章 7 / 讲座 10", "站内：听力三档 + 本册第 04 章"],
        ["阅读", "35%", "248.5", "选词填空 10 / 长篇匹配 10 / 仔细 10", "本站不设专项，按大纲口径列出供分配时间"],
        ["翻译", "15%", "106.5", "30 分钟 · 180–200 汉字", "站内：翻译板块 + 翻译随身册"],
    ],
    "time_tiers": [
        {"title": "20 分钟", "body": "抽背 10 个词 + 作文 1 节 / 翻译 1 句 / 听力 8 题，三选一。"},
        {"title": "40 分钟", "body": "20 个词 + 作文 1 节 + 翻译 1 句 + 听力一组。"},
        {"title": "60 分钟", "body": "20 个词 + 作文 1 节 + 限时写 1 篇或译 1 段。"},
    ],
    "volumes": [
        {"no": "01", "name": "单词随身册", "what": "%d 个精讲词 + %d 个写作高级词 + %d 条短语 + 同义替换 + 易混辨析" % (len(WORDS), len(DATA["advancedWords"]), sum(len(g.get("items", [])) for g in DATA.get("phraseGroups", []))), "use": "认词、放进作文句子"},
        {"no": "02", "name": "作文随身册", "what": "%d 篇批注范文、%d 题改错、题库索引与交卷检查；素材层已全量收进本册" % (essay_models_n, essay_corrections_n), "use": "限时写整篇、写完改"},
        {"no": "03", "name": "翻译随身册", "what": "%d 段整段练习（逐句批注）与 %d 篇经典译文精读；术语与表达已全量收进本册" % (len(TRANS.get("passages", [])), len(HB_TM)), "use": "整段限时译，逐句对照"},
        {"no": "04", "name": "通用高频随身册", "what": "%d 个通用高频词，复核释义 + 原创例句" % len(HIGH), "use": "回答“英语里常不常见”"},
        {"no": "05", "name": "真题常考随身册", "what": "%d 个词按真题覆盖套数分层：频考 %d / 常考 %d，★ %d 个六级新增" % (CORE_N, c_hot, c_often, c_new), "use": "回答“六级卷面上常不常见”"},
    ],
    # 词汇
    "freq_axes": [
        ["通用词频", "FrequencyWords 语料排名 ≤5000", "%d 词" % len(HIGH), "英语里常不常见", "通用高频随身册"],
        ["真题频度", "本项目自建：%s" % CORPUS_LABEL, "%d 词" % CORE_N, "六级卷面上常不常见", "真题常考随身册"],
    ],
    "core_stats": {"total": CORE_N, "hot": c_hot, "often": c_often, "new": c_new,
                   "sets": SETS, "hot_sets": HOT_SETS, "often_sets": OFTEN_SETS,
                   "corpus": CORPUS_LABEL, "site_words": CM.get("siteWords", 0),
                   "no_evidence": CM.get("noEvidence", 0)},
    "confusables": DATA.get("confusables", []),
    "synonym_groups": DATA.get("synonymGroups", []),
    "phrase_pick": phrase_pick,
    "phrase_total": sum(len(g.get("items", [])) for g in DATA.get("phraseGroups", [])),
    "matched": CM.get("matched", 0),
    # 作文
    "score_dims": first_block(scoring_b, "table").get("rows", []),
    "hard_five": first_block(scoring_b, "list").get("items", []),
    "band_rows": rm_tables[1].get("rows", []) if len(rm_tables) > 1 else [],
    "plan_four": first_block(plan_b, "list").get("items", []),
    "check_six": first_block(plan_b, "checklist").get("items", []),
    "patterns_pick": patterns_pick,
    "tag_layers": HB_SC.get("layers", []),
    "tag_count": len(HB_SC.get("tags", [])),
    "tag_groups": [{"key": l.get("key"), "name": l.get("name"), "note": l.get("note"),
                    "tags": [t for t in HB_SC.get("tags", []) if t.get("layer") == l.get("key")]}
                   for l in HB_SC.get("layers", [])],
    "banned": HB_SC.get("banned", []),
    "weeks": [{"phase": w.get("phase"), "date": w.get("date"), "title": w.get("title"),
               "goal": w.get("goal"), "standard": w.get("standard")}
              for w in first_block(roadmap_b, "roadmap").get("items", [])],
    "weekly_five": first_block(roadmap_b, "checklist").get("items", []),
    "week_grid": rm_tables[2].get("rows", []) if len(rm_tables) > 2 else [],
    "pee": ESSAY.get("pee") or {},
    # 翻译
    "trans_topics": TRANS.get("topics", []),
    "term_pick": term_pick,
    "core_cn": HB_TC.get("coreCn", []),
    "trans_errors": TRANS.get("errors", []),
    "trans_models": [{"title": m.get("title", ""), "learn": m.get("learn", ""),
                      "structure": m.get("structure", []),
                      "takeaway": (m.get("takeaways") or [""])[0]} for m in HB_TM],
    "trans_check": [
        "主谓一致吗？主语和谓语之间有没有插入成分干扰？",
        "时态和中文的时间词对得上吗？",
        "单数可数名词有冠词吗？a / an 按读音选了吗？",
        "专有名词首字母大写了吗？固定译名统一吗？",
        "有没有逐字直译、漏掉动词或介词的句子？",
        "句号、逗号、分号是否把长句切清楚了？",
        "中文里的“不仅……而且”“虽然……但是”是否只保留一个连接词？",
        "整段读一遍，有没有明显的中式英语？",
    ],
    # 听力
    "listen_signals": HB_L.get("signals", []),
    "listen_signal_n": sum(len(g.get("words", [])) for g in HB_L.get("signals", [])),
    "listen_moves": HB_L.get("moves", []),
    "listen_howto": HB_L.get("howto", []),
    "listen_pairs": HB_L.get("pairs", []),
    "listen_sections": section_rows,
    "listen_raw_full": listen_raw_full,
    "listen_talk_raw": next((r["raw"] for r in section_rows if r["name"] == SECTION_LABEL["talk"]), 0),
    "listen_question_n": listen_question_n,
    "listen_pieces": HB_L.get("examPassages", []),
    "listen_audio_n": len(audio_list),
    "listen_minutes": audio_minutes,
    "listen_wpm": wpm_label,
    "listen_modes": [
        {"name": "速判", "n": "%d 组" % len(HB_L.get("pairs", [])),
         "body": "三选一同义替换。两个错误项固定是「原词复现但意思错」和「意思对但对象错」。听完先看替换点说明，比多做五道新题有用。"},
        {"name": "逐句精听", "n": "%d 篇 · %s 分钟" % (len(audio_list), audio_minutes),
         "body": "真人语速 %s 词/分。单句循环、放慢、听写，再逐词标出漏写；漏写的词进生词，漏写的句子标生疏句。" % wpm_label},
        {"name": "整篇模考", "n": "%d 题" % listen_question_n,
         "body": "每篇只播一遍，播时不给原文。按大纲权重换算报告分：长对话与篇章每题 1 分，讲座每题 2 分，原始分 %d。" % listen_raw_full},
    ],
    # 复习板与考前
    "review_sources": [
        ["全词弱词", "六级全词里评为「模糊 / 不认识」的词", "按频段 × 三档堆叠条看哪一段最薄"],
        ["精讲错词", "线下 %d 词三遍拼写与选义答错的记录" % len(WORDS), "选义答对不清除计数，要拼写也对"],
        ["生词错词", "我的生词里三遍拼写与选义答错的记录", "自己加的词优先回炉"],
        ["翻译待回炉", "翻译抽背评为待回炉的句子", "按主题回到术语表和表达库"],
    ],
    "review_note": "错词来自三遍拼写和“没记住”评级；不设到期队列。错误标签来自限时写作的自动体检与手动记录，本周重复最多的标签就是下周唯一专项。",
    "last_days": [
        {"title": "考前 3 天", "body": "只做旧题：把写过的开头重写一遍，把改错册整本过一轮，把翻译核心术语遮住英文说一遍。不碰新模板。"},
        {"title": "考前 1 天", "body": "翻这本手册的四个自检清单（作文 6 项、翻译 8 项、听力 4 条、词汇三档），把禁用开头和 19 个标签再读一遍。"},
        {"title": "进场前", "body": "写作 30 分钟切四段：0–5 审题列提纲、5–23 写、23–27 查语法、27–30 数词数。宁可少一个高级词，不要多一个语法错。"},
    ],
}

# ---------------------------------------------------------------------------
# 生词本词典：用户自己记下来的 159 个生词（去重后 158 条），按六级真题频度排序。
# 数据由 scripts/build_myshelf_data.js 装配（站内音标/释义/频度 + WordNet 关系 +
# 人工撰写的义项、例句、搭配与提示）。
# ---------------------------------------------------------------------------
MYSHELF_JSON = PRINT / "myshelf" / "data.json"
MY = json.loads(MYSHELF_JSON.read_text(encoding="utf-8")) if MYSHELF_JSON.exists() else []


def short_cn(text, limit=9):
    """词表原释义常有「施压(压力)」这种带括号的串，括注去掉，只留前几个字。"""
    t = re.sub(r"[（(][^）)]*[）)]", "", str(text or ""))
    t = t.replace("；", "，").split("，")[0].strip()
    return t[:limit]


REL_LABEL = (("syn", "同义"), ("near", "近义"), ("drv", "派生"), ("ant", "反义"))

ms_entries = []
for i, e in enumerate(MY, 1):
    rel = e.get("relations") or {}
    rel_parts = []
    for key, label in REL_LABEL:
        items = rel.get(key) or []
        if not items:
            continue
        rel_parts.append('<span class="cat">%s</span>%s' % (
            label,
            "、".join('<b>%s</b>（%s）' % (x.get("word", ""), short_cn(x.get("cn"))) for x in items),
        ))
    senses = e.get("senses") or []
    ms_entries.append({
        "no": i,
        "word": e.get("word", ""),
        "pos_display": e.get("pos") or (senses[0].get("pos", "") if senses else ""),
        "ipa": e.get("ipa") or {},
        "senses": senses,
        "glossEn": e.get("glossEn", ""),
        "examples": e.get("examples") or [],
        "collocations": e.get("collocations") or [],
        "confusables": e.get("confusables") or [],
        "note": e.get("note", ""),
        "rel_text": Markup("　".join(rel_parts)),
        "tier": e.get("tier"),
        "tierLabel": e.get("tierLabel", ""),
        "sets": e.get("sets", 0),
        "level": e.get("level", ""),
        "bandLabel": e.get("bandLabel", ""),
    })

ms_pairs = [{"words": ms_entries[i:i + 2]} for i in range(0, len(ms_entries), 2)]

ms_letters = []
letter_map = {}
for e in ms_entries:
    letter = (e["word"][0] or "#").upper()
    letter_map.setdefault(letter, []).append({"word": e["word"], "no": e["no"]})
for letter in sorted(letter_map):
    ms_letters.append({"label": letter, "words": letter_map[letter]})

# 默写自测：按真题频度分成两栏，编号连续，方便回查
half = (len(ms_entries) + 1) // 2
test_groups = []
for gi, chunk in enumerate([ms_entries[:half], ms_entries[half:]]):
    if not chunk:
        continue
    test_groups.append({
        "title": "第 %03d–%03d 条" % (chunk[0]["no"], chunk[-1]["no"]),
        "rows": [{"cn": (w["senses"][0]["cn"] if w["senses"] else w["word"]),
                  "word": w["word"], "no": w["no"]} for w in chunk],
    })

ms_often = sum(1 for e in ms_entries if e["tier"] == "often")
ms_seen = sum(1 for e in ms_entries if e["tier"] == "seen")
ms_none = sum(1 for e in ms_entries if not e["tier"])
ms_c6 = sum(1 for e in ms_entries if e["level"] == "c6")
ms_c4 = sum(1 for e in ms_entries if e["level"] == "c4")
ms_rel_n = sum(1 for e in ms_entries if e["rel_text"])

myshelf_context = {
    "page_title": "六级冲刺台 · 生词本词典",
    "volume": "myshelf",
    "volume_no": "06 / 07",
    "kicker": "MY WORD LIST · PERSONAL DICTIONARY",
    "title": "生词本<br><span class='thin'>词典</span>",
    "en_title": "PERSONAL VOCABULARY DICTIONARY",
    "description": "你记下来的 %d 个生词，按六级真题频度排序。每条给音标、义项、英文释义、两条例句、常用搭配、"
                   "词义关系和一条辨析提示，末尾附默写自测页与速查表。" % len(ms_entries),
    "meta_line": "%d 词 · 词义关系 %d · 默写自测" % (len(ms_entries), ms_rel_n),
    "entries": ms_entries,
    "pairs": ms_pairs,
    "letters": ms_letters,
    "test_groups": test_groups,
    "total": len(ms_entries),
    "often": ms_often,
    "seen": ms_seen,
    "none": ms_none,
    "c6": ms_c6,
    "c4": ms_c4,
    "rel_n": ms_rel_n,
}

# 作文翻译专项（精简版）：36 条高级短语 + 30 组替换 + 名言人物 + 16 句式 + 应用与自测
usage_upgrades = DATA["usageEssay"]["upgrades"]

phrase_index = {}
for g in DATA["phraseGroups"]:
    for x in g.get("items", []):
        phrase_index[x["en"]] = x
for name, x in ADV["new_phrases"].items():
    phrase_index.setdefault(name, x)

phrase_groups = []
for g in ADV["phrase_groups"]:
    items = []
    for name in g["items"]:
        x = phrase_index.get(name)
        if x is None:
            raise SystemExit("boost phrase missing: " + name)
        items.append(x)
    phrase_groups.append({"title": g["title"], "hint": g["hint"], "items": items})
phrase_all = [x for g in phrase_groups for x in g["items"]]

upgrade_index = {u["from"]: u for u in usage_upgrades}
boost_upgrades = []
for name in ADV["upgrade_from"]:
    u = upgrade_index.get(name)
    if u is None:
        raise SystemExit("boost upgrade missing: " + name)
    boost_upgrades.append(u)


def pick_quote(needle):
    for q in DATA["essay"]["quotes"]:
        if needle in q.get("source", "") or needle in q.get("en", ""):
            return q
    raise SystemExit("boost quote missing: " + needle)


quotes = [pick_quote(n) for n in ADV["quote_sources"]]

figure_index = {f["id"]: f for f in DATA["essay"]["figures"]}
figures = []
for fid in ADV["figure_ids"]:
    f = figure_index.get(fid)
    if f is None:
        raise SystemExit("boost figure missing: " + fid)
    figures.append(f)


def pick_pattern(needle):
    for p in DATA["essay"]["patterns"]:
        if needle in p.get("en", ""):
            return p
    raise SystemExit("boost pattern missing: " + needle)


patterns = [pick_pattern(n) for n in ADV["pattern_contains"]]

essay_apps = []
for app in BOOST["essay"]:
    row = dict(app)
    row["pairs"] = app["pairs"][:3]
    essay_apps.append(row)
translation_apps = []
for app in BOOST["translation"]:
    row = dict(app)
    row["pairs"] = app["pairs"][:4]
    translation_apps.append(row)

test_phrases = phrase_all[::3][:10]
test_patterns = [patterns[i] for i in (0, 2, 4, 6, 8, 9, 10, 12, 14, 15)]
test_upgrades = boost_upgrades[::3][:10]
boost_tests = []
for x in test_phrases:
    boost_tests.append({
        "q": "把中文写成英文短语：%s（%s）" % (x["cn"], x.get("use", "")),
        "a": x["en"],
    })
for x in test_patterns:
    boost_tests.append({
        "q": "用「%s」翻译：%s" % (x["en"], x["exampleCn"]),
        "a": x["example"],
    })
for x in test_upgrades:
    boost_tests.append({
        "q": "用更书面的词替换：%s（%s）" % (x["from"], x["cn"]),
        "a": " / ".join(t["en"] for t in x["to"]),
    })

boost_context = {
    "page_title": "六级冲刺台 · 作文翻译专项",
    "volume": "boost",
    "volume_no": "专项加册",
    "kicker": "CET-6 · WRITING & TRANSLATION BOOSTER",
    "title": "作文翻译<br><span class='thin'>专项</span>",
    "en_title": "ADVANCED PHRASES, MODELS & PATTERNS",
    "description": "把「认得意思」推进到「写得出、译得准」：%d 条高级短语、%d 组有语气的替换、%d 句名言、"
                   "%d 个人物、%d 个高分句式；再用 8 个作文主题和 6 类翻译功能把素材放进句子，最后 %d 题自测收口。"
                   % (len(phrase_all), len(boost_upgrades), len(quotes), len(figures), len(patterns), len(boost_tests)),
    "meta_line": "%d 短语 · %d 替换 · %d 句式 · %d 题自测" % (
        len(phrase_all), len(boost_upgrades), len(patterns), len(boost_tests)),
    "intro": ADV["intro"],
    "phrase_groups": phrase_groups,
    "phrase_n": len(phrase_all),
    "upgrades": boost_upgrades,
    "upgrade_n": len(boost_upgrades),
    "quotes": quotes,
    "quote_n": len(quotes),
    "figures": figures,
    "figure_n": len(figures),
    "patterns": patterns,
    "pattern_n": len(patterns),
    "combo": ADV.get("combo", []),
    "pattern_redlines": ADV.get("pattern_redlines", []),
    "essay_apps": essay_apps,
    "translation_apps": translation_apps,
    "models": ADV["models"],
    "plan": ADV["plan"],
    "checklist": ADV["checklist"],
    "tests": boost_tests,
    "test_n": len(boost_tests),
}

def first_sentence(text: str) -> str:
    """复习版人物事迹只留第一句，避免同一页塞进整段传记。"""
    parts = re.split(r"(?<=[。！？])", str(text).strip())
    return parts[0] if parts and parts[0] else str(text).strip()


review_figures = [
    dict(f, fact=first_sentence(f.get("achievement", ""))) for f in figures
]
write_steps = next(
    (b.get("items", []) for b in DATA["essayBlocks"]["plan"] if b.get("type") == "list"),
    [],
)
write_checks = next(
    (b.get("items", []) for b in DATA["essayBlocks"]["plan"] if b.get("type") == "checklist"),
    [],
)
boost_review_context = dict(boost_context)
boost_review_context.update({
    "page_title": "六级冲刺台 · 作文翻译考前速览",
    "volume": "boostreview",
    "volume_no": "复习版",
    "review_figures": review_figures,
    "trans_exam": TRANS["meta"]["exam"].replace("30 分钟 · ", ""),
    "trans_errors": [TRANS["errors"][i] for i in (0, 1, 6, 8)],
    "write_steps": write_steps,
    "write_checks": write_checks,
})

jobs = [
    ("words", "words.html", word_context, "CET6-单词随身册.pdf"),
    ("essay", "essay.html", essay_context, "CET6-作文随身册.pdf"),
    ("translation", "translation.html", translation_context, "CET6-翻译随身册.pdf"),
    ("highwords", "highwords.html", high_context, "CET6-通用高频随身册.pdf"),
    ("examcore", "highwords.html", examcore_context, "CET6-真题常考随身册.pdf"),
    ("handbook", "handbook.html", handbook_context, "CET6-分板块复习手册.pdf"),
    ("myshelf", "myshelf.html", myshelf_context, "CET6-生词本词典.pdf"),
    ("boost", "boost.html", boost_context, "CET6-作文翻译专项.pdf"),
    ("boostreview", "boost-review.html", boost_review_context, "CET6-作文翻译考前速览.pdf"),
]

# 可选只出某几册：python scripts/build_printables.py handbook essay
SELECTED = set(sys.argv[1:])
if SELECTED:
    unknown = SELECTED - {v for v, _, _, _ in jobs}
    if unknown:
        raise SystemExit("unknown volume(s): %s; choose from %s" % (", ".join(sorted(unknown)), ", ".join(v for v, _, _, _ in jobs)))
    jobs = [j for j in jobs if j[0] in SELECTED]

for volume, template, context, filename in jobs:
    html = render(volume, template, context)
    path = PRINT / f"{volume}.html"
    path.write_text(html, encoding="utf-8")
    print("html", path, len(html))


def print_pdf(url: str, filename: str, footer_left: str):
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1440,2200")
    driver = webdriver.Edge(options=options)
    try:
        driver.execute_cdp_cmd("Network.setCacheDisabled", {"cacheDisabled": True})
        driver.get(url)
        time.sleep(0.8)
        footer = (
            '<div style="width:100%;padding:0 14mm;font-family:\'Microsoft YaHei\',sans-serif;'
            'font-size:7pt;color:#8d806c;display:flex;justify-content:space-between;align-items:center;">'
            f"<span>{footer_left}</span>"
            '<span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
        )
        result = driver.execute_cdp_cmd(
            "Page.printToPDF",
            {
                "printBackground": True,
                "paperWidth": 8.27,
                "paperHeight": 11.69,
                "marginTop": 0,
                "marginBottom": 0,
                "marginLeft": 0,
                "marginRight": 0,
                "displayHeaderFooter": True,
                "headerTemplate": "<span></span>",
                "footerTemplate": footer,
                "preferCSSPageSize": True,
                "scale": 1,
            },
        )
        target = OUT / filename
        target.write_bytes(base64.b64decode(result["data"]))
        print("pdf", target, target.stat().st_size)
    finally:
        driver.quit()


# The local server must be running at this address with the project root as its root.
base = "http://127.0.0.1:8767/printables"
for volume, template, context, filename in jobs:
    book = filename[len("CET6-"):-len(".pdf")]
    print_pdf(f"{base}/{volume}.html", filename, "六级冲刺台 · " + book)
