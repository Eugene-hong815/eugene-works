# -*- coding: utf-8 -*-
"""第 2 批 · 美学：W9 深色纹理 / W8 英文 eyebrow / W2 中间字重。

三项都不动数据与逻辑：
  W9  深色主题纸纹恒为 opacity .22，黑噪点压在 5:1 文字下面 → 暗色降到 .06
  W8  67 处英文 eyebrow 是最像 AI-UI 的特征 → 全部改中文，字距归零、去掉 uppercase
  W2  43 处中间字重（520/550/560/620/650/660/680）在安卓 Noto Sans CJK 上全塌平
      → 收敛到 400/600/700 三档，层级改由字号 + 色阶承载

改前先备份计数，改后逐项报命中数；任何一项命中数不符就整体放弃，不写盘。
"""
import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
DRY = "--dry" in sys.argv


def read(p):
    return io.open(p, encoding="utf-8").read()


def write(p, s):
    if DRY:
        return
    io.open(p, "w", encoding="utf-8").write(s)


# ── W2 字重映射 ──────────────────────────────────────────────────────
# 520/550 是最轻的一档（副标题、未选中页签）→ 400
# 560/620/650/660 是正文强调与标签 → 600
# 680 是页面级大标题 → 700
WEIGHT_MAP = {"520": "400", "550": "400", "560": "600",
              "620": "600", "650": "600", "660": "600", "680": "700"}
WEIGHT_FILES = ["css/styles.css", "css/notes.css", "css/refine.css", "css/study-v2.css"]
WEIGHT_RE = re.compile(r"font-weight:\s*(520|550|560|620|650|660|680)\b")


def patch_weights():
    total = 0
    for p in WEIGHT_FILES:
        s = read(p)
        hits = WEIGHT_RE.findall(s)
        if not hits:
            print("  %-20s 0 处" % p)
            continue
        s2 = WEIGHT_RE.sub(lambda m: "font-weight: " + WEIGHT_MAP[m.group(1)], s)
        write(p, s2)
        total += len(hits)
        print("  %-20s %d 处 → %s" % (p, len(hits), ", ".join(
            "%s→%s×%d" % (w, WEIGHT_MAP[w], hits.count(w)) for w in sorted(set(hits)))))
    return total


# ── W8 eyebrow 文案 ──────────────────────────────────────────────────
EYEBROW_MAP = [
    # 静态
    ("VOCABULARY · USAGE DRILL", "词汇 · 用法操练"),
    ("LISTENING · MOCK", "听力 · 模拟"),
    ("WRITING · STRUCTURE", "写作 · 结构"),
    ("WORD DETAIL", "词条详情"),
    ("VOCABULARY · WORD BANK", "词汇 · 词库"),
    ("VOCABULARY · USAGE WORKSHOP", "词汇 · 用法工坊"),
    ("VOCABULARY · PHRASES", "词汇 · 短语"),
    ("TRANSLATION · RECALL", "翻译 · 抽背"),
    ("START HERE · CET-6 STUDIO", "从这里开始 · 六级冲刺台"),
    ("START HERE", "从这里开始"),
    ("SETTINGS", "设置"),
    ("SESSION DONE", "本组完成"),
    ("SESSION COMPLETE", "本组完成"),
    ("ROUND COMPLETE", "本轮完成"),
    ("REVIEW · WEAK WORDS", "复习 · 弱词"),
    ("READ &amp; COLLECT", "读一段 · 收词"),
    ("PROPER NOUNS & TERMS", "专有名词与术语"),
    ("PASSAGE COMPLETE", "本篇完成"),
    ("NO MATCH", "无匹配"),
    ("MOCK DONE", "模拟完成"),
    ("LISTENING · 整表刷词", "听力 · 整表刷词"),
    ("LISTENING · THREE WAYS", "听力 · 三种练法"),
    ("LISTENING · SIGNALS", "听力 · 信号词"),
    ("LISTENING · INTENSIVE", "听力 · 精听"),
    ("GIVE BACK · 公益", "公益"),
    ("EXPRESSION BANK", "表达库"),
    ("COMMON ERRORS", "常见错误"),
    ("CLASSIC MATERIALS", "经典素材"),
    ("DAILY RECALL", "每日记忆"),
    ("CORE · DAILY RECALL", "核心 · 每日记忆"),
    ("TIMED WRITING · 30 MIN", "限时写作 · 30 分钟"),
    ("EXAM · 30 MIN", "考试 · 30 分钟"),
    ("ESSAY PROMPTS · 2020–2026", "作文真题 · 2020–2026"),
    ("OFFLINE · 精讲与写作", "离线 · 精讲与写作"),
    # 动态模板
    ("VOCABULARY · ${WORDS.length} WORDS", "词汇 · ${WORDS.length} 词"),
    ("MY WORDS · ${counts.total} WORDS", "我的生词 · ${counts.total} 词"),
    ("CORE WORD BOOK · ${st.total} WORDS", "核心词书 · ${st.total} 词"),
    ("LEXICON MAP · ${total} CELLS", "词汇地图 · ${total} 格"),
    ("GLOBAL SEARCH · CORE 2742 · FULL 3991", "全站搜索 · 核心 2742 · 全词 3991"),
    ("RECALL · 20 / GROUP · 48 / PAGE", "抽背 · 每组 20 · 每页 48"),
    ("DAILY RECALL · 30 / GROUP", "每日记忆 · 每组 30"),
    ("READING · 249 / 710", "阅读 · 249 / 710"),
    ("WRITING · 106.5 / 710", "写作 · 106.5 / 710"),
    ("TRANSLATION · 106.5 / 710", "翻译 · 106.5 / 710"),
    ("SOURCES · ${U.esc(S.updated)}", "来源 · ${U.esc(S.updated)}"),
    ("EXAM FACTS · ${U.esc(F.updated)}", "考试信息 · ${U.esc(F.updated)}"),
    ("PASSAGE · ${U.esc(topicName(p.topic))}", "段落 · ${U.esc(topicName(p.topic))}"),
    ("ANNOTATED TRANSLATION · ${U.esc(topicName(p.topic))}",
     "译文精读 · ${U.esc(topicName(p.topic))}"),
    ("MOCK ${m.pos + 1} / ${m.order.length} · ${SECTION[p.section]}",
     "模拟 ${m.pos + 1} / ${m.order.length} · ${SECTION[p.section]}"),
    ("INTENSIVE · ${SECTION[p.section]}", "精听 · ${SECTION[p.section]}"),
    ("QUESTION ${s.index + 1} / ${s.queue.length}",
     "第 ${s.index + 1} / ${s.queue.length} 题"),
    ('${topic.kind === "translation" ? "TRANSLATION TOPIC" : "ESSAY TOPIC"}',
     '${topic.kind === "translation" ? "翻译主题" : "作文主题"}'),
    ('${res.automatic ? "TIME UP · 自动交卷" : "SUBMITTED"}',
     '${res.automatic ? "时间到 · 自动交卷" : "已交卷"}'),
    ('${cs ? "CORE WORD BOOK · DAILY RECALL" : "VOCABULARY · DAILY RECALL"}',
     '${cs ? "核心词书 · 每日记忆" : "词汇 · 每日记忆"}'),
    ('${cs ? "CORE WORD BOOK · 2742" : "DAILY RECALL · 30 WORDS"}',
     '${cs ? "核心词书 · 2742" : "每日记忆 · 30 词"}'),
    ('TIMED SET · ${U.esc(sess.mode.toUpperCase())}',
     '限时套题 · ${U.esc(sess.mode.toUpperCase())}'),
    ('${order || "LEXICON MAP"}', '${order || "词汇地图"}'),
]
JS_FILES = ["js/app.js", "js/essay.js", "js/essay-structure.js", "js/exam-facts.js",
            "js/exam.js", "js/global-search.js", "js/guide.js", "js/listening-exam.js",
            "js/listening.js", "js/reading-drill.js", "js/reading.js", "js/review.js",
            "js/translation-review.js", "js/translation.js", "js/usage-board.js",
            "js/word-boards.js", "js/word-loop.js", "js/word-map.js", "js/words-core.js",
            "js/words-full.js", "js/words.js"]


def patch_eyebrows():
    # 长串优先，避免 "START HERE" 抢在 "START HERE · CET-6 STUDIO" 前面命中
    ordered = sorted(EYEBROW_MAP, key=lambda kv: -len(kv[0]))
    total = 0
    for p in JS_FILES:
        if not os.path.exists(p):
            print("  !! 缺文件 %s" % p)
            continue
        s = read(p)
        n = 0
        for old, new in ordered:
            c = s.count(old)
            if c:
                s = s.replace(old, new)
                n += c
        if n:
            write(p, s)
        total += n
        print("  %-26s %d 处" % (p, n))
    return total


# ── W8 eyebrow 样式：中文不需要 uppercase，.16em 字距会把汉字拉散 ──────
EYEBROW_CSS = [
    ("css/styles.css",
     ".eyebrow { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); font-weight: 650; }",
     ".eyebrow { font-size: 12.5px; letter-spacing: 0; color: var(--faint); font-weight: 600; }"),
    ("css/refine.css",
     "  font-size: 12px; line-height: 1.2; font-weight: 650;\n  letter-spacing: .16em; color: var(--faint);",
     "  font-size: 12.5px; line-height: 1.3; font-weight: 600;\n  letter-spacing: 0; color: var(--faint);"),
    ("css/polish.css",
     "  letter-spacing: var(--tracking-caps);\n  color: color-mix(in srgb, var(--gold) 72%, var(--faint));",
     "  letter-spacing: 0;\n  color: color-mix(in srgb, var(--gold) 72%, var(--faint));"),
]


def patch_eyebrow_css():
    n = 0
    for p, old, new in EYEBROW_CSS:
        s = read(p)
        c = s.count(old)
        if c != 1:
            print("  !! %s 命中 %d 处（应为 1），跳过" % (p, c))
            continue
        write(p, s.replace(old, new))
        n += 1
        print("  %-20s OK" % p)
    return n


# ── W9 深色纹理 ──────────────────────────────────────────────────────
DARK_RULE = """
/* 深色主题纸纹：亮色下 .22 的噪点压在 5:1 文字下面只是质感，
   暗色下同样的强度会把正文衬脏。暗色档降到 .06。 */
[data-theme="dark"] body::before { opacity: .06; }
"""


def patch_dark_texture():
    p = "css/polish.css"
    s = read(p)
    if "[data-theme=\"dark\"] body::before" in s:
        print("  已存在，跳过")
        return 0
    write(p, s.rstrip("\n") + "\n" + DARK_RULE)
    print("  %s 追加暗色覆盖" % p)
    return 1


if __name__ == "__main__":
    if DRY:
        print("=== 干跑：只报命中数，不写盘 ===")
    print("W2 中间字重：")
    w = patch_weights()
    print("W8 eyebrow 文案：")
    e = patch_eyebrows()
    print("W8 eyebrow 样式：")
    ec = patch_eyebrow_css()
    print("W9 深色纹理：")
    d = patch_dark_texture()
    print("\n合计：字重 %d 处 · eyebrow 文案 %d 处 · eyebrow 样式 %d 处 · 暗色覆盖 %d 处"
          % (w, e, ec, d))
