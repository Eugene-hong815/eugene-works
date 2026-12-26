# -*- coding: utf-8 -*-
"""阅读语料门禁：三套语料的题量、空位、答案定位与干扰项标注必须逐条对得上。

核心不是数数，是「每题的证据真的在原文里」：
  选词填空的__(N)__要在声明的那一句里，且 15 个备选词只有 10 个被用到；
  信息匹配的 key 片段要能在答案段落里原样找到，并且故意有一段配两题；
  仔细阅读的 key 要能在证据段落里原样找到，四个选项都要有陷阱类型标注。
不引真题：三套都必须是本项目原创，标记 origin 含「原创」。
"""
from __future__ import annotations

import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAILS = []


def load(path):
    src = io.open(os.path.join(ROOT, path), encoding="utf-8").read()
    return src


def say(msg):
    print(msg, flush=True)


def fail(item, msg):
    FAILS.append(f"{item}: {msg}")


def check_cloze():
    src = load("data/reading-cloze.js")
    m = re.search(r"lines:\s*\[(.*?)\n  \],", src, re.S)
    lines = re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1)) if m else []
    if not lines:
        fail("cloze", "没解析到 lines")
        return
    ids = [int(x) for line in lines for x in re.findall(r"__\((\d+)\)__", line)]
    if ids != sorted(ids) or ids != list(range(1, 11)):
        fail("cloze", f"空位编号不连续：{ids}")

    blanks = re.findall(r"\{ id: (\d+), at: (\d+), ans: \"([a-z]+)\", pos: \"([^\"]+)\", why: \"(.+?)\" \}", src, re.S)
    if len(blanks) != 10:
        fail("cloze", f"blanks 只有 {len(blanks)} 条，应为 10")

    bank_block = re.search(r"bank: \[(.*?)\n  \],", src, re.S)
    bank = re.findall(r'\{ word: "([a-z]+)", pos: "([^"]+)", cn: "([^"]+)", used: (true|false) \}', bank_block.group(1)) if bank_block else []
    if len(bank) != 15:
        fail("cloze", f"备选词 {len(bank)} 个，应为 15")

    words = [b[0] for b in bank]
    used_true = [b[0] for b in bank if b[3] == "true"]
    answers = [b[2] for b in blanks]
    if len(set(words)) != len(words):
        fail("cloze", "备选词有重复")
    if any(a not in words for a in answers):
        fail("cloze", "有答案不在备选词表里：" + ", ".join(a for a in answers if a not in words))
    if sorted(answers) != sorted(used_true):
        fail("cloze", f"used 标记与答案对不上：答案 {sorted(answers)} · used {sorted(used_true)}")
    if len(set(answers)) != 10:
        fail("cloze", "有词被两个空复用，六级要求每词至多一次")
    if len(used_true) != 10:
        fail("cloze", f"标记 used 的词 {len(used_true)} 个，应 10 用 5 余")

    for bid, at, ans, pos, why in blanks:
        li = int(at)
        if li < 0 or li >= len(lines):
            fail("cloze", f"第 {bid} 空的 at={li} 越界（共 {len(lines)} 句）")
            continue
        if f"__({bid})__" not in lines[li]:
            fail("cloze", f"第 {bid} 空声明在句 {li}，但该句里没有这个空位")
        if len(why.strip()) < 12:
            fail("cloze", f"第 {bid} 空没有解释为什么只有它能填")
        if not pos.strip():
            fail("cloze", f"第 {bid} 空缺词性标注")

    # 形式互斥：空 1 后接 than（只能 rather），空 10 后接 of（只能 instead）
    l1, l10 = lines[0], lines[12]
    if not re.search(r"__\(1\)__\s*than", l1):
        fail("cloze", "第 1 空后面不是 than，rather 的形式线索没了")
    if not re.search(r"__\(10\)__\s*of", l10):
        fail("cloze", "第 10 空后面不是 of，instead 的形式线索没了")
    say(f"cloze: {len(lines)} 句 · {len(blanks)} 空 · 备选 {len(bank)}（用 {len(used_true)} / 余 {len(bank) - len(used_true)}）")


def check_match():
    src = load("data/reading-match.js")
    pb = re.search(r"paragraphs: \[(.*?)\n  \],", src, re.S)
    if not pb:
        fail("match", "没解析到 paragraphs")
        return {}
    paras = re.findall(r'\{\s*L: "([A-Z])",\s*\n\s*text: "(.*?)"\s*\n?\s*\}', pb.group(1), re.S)
    para_map = {L: re.sub(r"\s+", " ", t) for L, t in paras}
    letters = [L for L, _ in paras]
    if letters != [chr(ord("A") + i) for i in range(len(letters))]:
        fail("match", f"段落编号不连续：{letters}")
    if len(letters) < 10:
        fail("match", f"段落只有 {len(letters)} 段，六级长篇阅读应 10 段以上")

    sb = re.search(r"statements: \[(.*?)\n  \],", src, re.S)
    stmts = re.findall(r'\{ i: (\d+), text: "(.*?)", at: "([A-Z])", key: "(.*?)", why: "(.*?)" \}', sb.group(1), re.S) if sb else []
    if len(stmts) != 10:
        fail("match", f"陈述 {len(stmts)} 条，应为 10")
    if [int(s[0]) for s in stmts] != list(range(1, 11)):
        fail("match", "陈述编号不连续")

    used = {}
    for i, _text, at, key, why in stmts:
        if at not in para_map:
            fail("match", f"陈述 {i} 的答案段 {at} 不存在")
            continue
        used[at] = used.get(at, 0) + 1
        flat = key.replace('\\"', '"')
        if flat not in para_map[at]:
            fail("match", f"陈述 {i} 的证据片段在 {at} 段里找不到：{flat[:46]}")
        if len(why.strip()) < 8:
            fail("match", f"陈述 {i} 没说明是哪一类改写")

    twice = [L for L, n in used.items() if n >= 2]
    if len(twice) != 1:
        fail("match", f"应恰好有一段对应两条陈述（用来打掉「一个字母只能用一次」），实际 {twice}")
    unused = [L for L in letters if L not in used]
    if len(unused) > 1:
        fail("match", f"有 {len(unused)} 段完全没被用到，段落白写了：{unused}")
    say(f"match: {len(letters)} 段 · 10 条陈述 · 复用段 {twice} · 未用段 {unused}")


def check_quiz():
    src = load("data/reading-quiz.js")
    blocks = re.findall(r'\{\s*\n\s*id: "(quiz-[a-z]+)",', src)
    if len(blocks) != 2:
        fail("quiz", f"仔细阅读 {len(blocks)} 篇，应为 2")

    total_q = 0
    for pid in re.finditer(r'id: "(quiz-[a-z]+)",.*?paras: \[(.*?)\],\s*questions: \[(.*?)\]\s*\n\s*\}', src, re.S):
        name = pid.group(1)
        paras = re.findall(r'"((?:[^"\\]|\\.)*)"', pid.group(2))
        qs = re.findall(
            r'\{\s*\n?\s*q: "(.*?)",\s*\n\s*opts: \[(.*?)\],\s*\n\s*ans: (\d+), at: (\d+), key: "(.*?)",\s*\n\s*kinds: \[(.*?)\],\s*\n\s*why: "(.*?)"',
            pid.group(3), re.S)
        if len(qs) != 5:
            fail("quiz", f"{name} 有 {len(qs)} 题，应为 5")
        for q, opts, ans, at, key, kinds, why in qs:
            total_q += 1
            opt_list = re.findall(r'"((?:[^"\\]|\\.)*)"', opts)
            kind_list = re.findall(r'"((?:[^"\\]|\\.)*)"', kinds)
            if len(opt_list) != 4:
                fail("quiz", f"{name} 一题只有 {len(opt_list)} 个选项")
            if len(kind_list) != 4:
                fail("quiz", f"{name} kinds 有 {len(kind_list)} 条，应与四个选项一一对应")
            if not (0 <= int(ans) <= 3):
                fail("quiz", f"{name} ans={ans} 越界")
            ai = int(at)
            if ai < 0 or ai >= len(paras):
                fail("quiz", f"{name} 一题 at={ai} 越界（共 {len(paras)} 段）")
                continue
            flat = key.replace('\\"', '"')
            if flat not in paras[ai]:
                fail("quiz", f"{name} 一题的证据片段不在第 {ai + 1} 段：{flat[:52]}")
            if kind_list and "right" not in kind_list[int(ans)]:
                fail("quiz", f"{name} 一题 ans 位置的 kinds 不是 right：{kind_list}")
            if len(why.strip()) < 10:
                fail("quiz", f"{name} 一题缺解析")
    if total_q != 10:
        fail("quiz", f"仔细阅读共 {total_q} 题，应为 10")
    say(f"quiz: {len(blocks)} 篇 · {total_q} 题，逐题证据与四类干扰项标注齐")


def check_originality():
    for path in ("data/reading-cloze.js", "data/reading-match.js", "data/reading-quiz.js"):
        src = load(path)
        if "原创" not in src:
            fail("originality", f"{path} 没有标「本项目原创」")
        if "非真题" not in src and "不是真题" not in src:
            fail("originality", f"{path} 没有声明这不是真题")
    # 只查真正的搬运特征：真题指令语与带年月标号的真题集标题。
    # 「真题原文」四个字不能当禁字，我们自己的免责声明里就要写它。
    banned = ["Directions: For this part, you are allowed",
              "Section A 选词填空（2019", "pairpassages", "真题答案"]
    for path in ("data/reading-cloze.js", "data/reading-match.js", "data/reading-quiz.js"):
        src = load(path)
        for b in banned:
            if b in src:
                fail("originality", f"{path} 里出现了疑似搬运痕迹：{b}")


def main():
    check_cloze()
    check_match()
    check_quiz()
    check_originality()
    if FAILS:
        for f in FAILS:
            say("FAIL " + f)
        say(f"阅读语料门禁：{len(FAILS)} 项不合格")
        return 1
    say("PASS 阅读语料门禁：选词 10 空/15 选 5 余 · 匹配 10 段 10 题含一段两用 · 仔细 2 篇 5 题逐题定位 · 全原创")
    return 0


if __name__ == "__main__":
    sys.exit(main())
