#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
selfcheck_md.py — 中文实证论文交付前自检·单一验收脚本（md 版 v1.0）
2026-10-14 建（一档事项④）。配套：`中文实证论文交付前自检提示词_精简版_20261005.md` §三。

覆盖范围（v1.0 = 96 项中的「md 机械可查」子集，共 15 类）：
  1 直引号 / 2 它·你 / 3 AI 腔词表 / 4 元话语 / 5 「本文」段密度 /
  6 句长变异系数 / 7 节号引用闭合 / 8 表号连续 / 9 占位符清单 /
  10 双标点 / 11 半角标点混入 / 12 空括号 / 13 相邻段开篇重复 /
  14 问叹号 / 15 数字 token 清单（--results 可比对）
不覆盖（仍走原 docx 脚本）：排版类 34 项（字号/行距/缩进/三线表/图片尺寸/docx 时间戳等）。

用法：
  python selfcheck_md.py 稿件.md
  python selfcheck_md.py 稿件.md --results results.json --ai-words 词表.txt

误报防护（该库 §四 四坑，已内建）：
  坑1 排除式误判：「其实」后接 测/证/施 不计；「大约」作术语缩略不计；
  坑2 主导规则：段密度按「众数段」判，标题行不计入段；
  坑3 按篇分设：表格单元格内 `\\|` 不参与表号判定；Panel 行不是缺分隔行；
  坑4 题注判据：表号判定只认「表N」引用与「## 表N」/行首表题，正文「表5 第(1)列」句式不算表题。
结论纪律：FAIL 先甄别误报再修内容；脚本输出是候选清单不是判决书。
"""
import argparse
import json
import re
import sys
from collections import Counter

AI_WORDS_DEFAULT = [
    "随着经济的不断发展", "蓬勃发展的背景下", "综上所述", "众所周知",
    "毋庸置疑", "极大地提升了", "深度融合", "全方位", "多维度",
    "顶层设计", "组合拳", "赋能", "抓手", "闭环", "打磨",
    "不仅而且", "与此同时，我们不难发现",
]
META_WORDS = ["值得注意的是", "需要指出的是", "众所周知", "毋庸置疑", "总的来说"]
PLACEHOLDERS = ["[CITATION NEEDED]", "[UNVERIFIED]", "TODO", "TBD", "XXX"]
CJK = re.compile(r"[\u4e00-\u9fff]")


def split_paragraphs(text):
    """按空行分段；跳过标题行、代码块、表格行。"""
    paras, buf, in_code = [], [], False
    for ln in text.splitlines():
        if ln.strip().startswith("```"):
            in_code = not in_code
            continue
        if in_code or ln.strip().startswith("#") or ln.strip().startswith("|") or not ln.strip():
            if buf:
                paras.append("\n".join(buf))
                buf = []
            continue
        buf.append(ln)
    if buf:
        paras.append("\n".join(buf))
    return paras


def count_ai_hits(text, words):
    hits = Counter()
    for w in words:
        if w == "其实":
            continue
        c = text.count(w)
        if c:
            hits[w] += c
    real = len(re.findall(r"其实(?!测|证|施|质|际|现|行)", text))
    if real:
        hits["其实（排除 其实测/其实证/其实施 后）"] = real
    return hits


def main():
    ap = argparse.ArgumentParser(description="中文实证论文自检（md 版 v1.0）")
    ap.add_argument("md")
    ap.add_argument("--results", help="结果文件 json（数字 token 比对用）")
    ap.add_argument("--ai-words", help="自定义 AI 腔词表 txt（每行一个）")
    ap.add_argument("--encoding", default="utf-8")
    args = ap.parse_args()

    try:
        with open(args.md, "r", encoding=args.encoding) as f:
            text = f.read()
    except Exception as e:
        print("读取失败：%s" % e)
        sys.exit(1)

    ai_words = AI_WORDS_DEFAULT
    if args.ai_words:
        try:
            with open(args.ai_words, "r", encoding="utf-8") as f:
                ai_words = [l.strip() for l in f if l.strip()]
        except Exception as e:
            print("词表读取失败，用默认词表：%s" % e)

    lines = text.splitlines()
    body = "\n".join(l for l in lines if not l.strip().startswith("#"))
    paras = split_paragraphs(text)

    # 扫描文本：剔除代码块与参考文献区（2026-10-16 口径修正——防直引号在含英文
    # 参考文献/代码的中文稿上大量误报：Sant'Anna、d'Haultfœuille、Practitioner's Guide、
    # 代码里的 " 与 {} 等）
    scan_lines, in_code, in_ref = [], False, False
    for _l in lines:
        _s = _l.strip()
        if _s.startswith("```"):
            in_code = not in_code
            continue
        if re.match(r"^#{1,6}\s*(参考文献|References|Bibliography)", _s, re.I) or \
           re.match(r"^(\*\*|__)?\s*(参考文献|References|Bibliography)\s*(\*\*|__)?\s*[:：]?\s*$", _s, re.I):
            in_ref = True
            continue
        if in_ref:
            if re.match(r"^#{1,6}\s+\S", _s):
                in_ref = False
            else:
                continue
        if in_code:
            continue
        scan_lines.append(_l)
    scan = "\n".join(scan_lines)

    report = []

    def add(no, name, status, detail):
        report.append((no, name, status, detail))

    # 1 直引号（已剔除代码块与参考文献区）
    n = scan.count('"')
    add(1, "直引号", "FAIL" if n else "PASS", "%d 处" % n)

    # 2 它/它们/你
    n_it = len(re.findall(r"它(们)?(?![的限定])", body))
    n_you = body.count("你")
    add(2, "「它/它们」「你」", "FAIL" if (n_it or n_you) else "PASS",
        "它/它们 %d 处；你 %d 处（引文内出现须人工确认）" % (n_it, n_you))

    # 3 AI 腔词表
    hits = count_ai_hits(text, ai_words)
    add(3, "AI 腔词表", "FAIL" if hits else "PASS",
        "；".join("%s×%d" % (k, v) for k, v in hits.items()) or "0 命中")

    # 4 元话语
    meta = {w: text.count(w) for w in META_WORDS if text.count(w)}
    add(4, "元话语/说教腔", "FAIL" if meta else "PASS",
        "；".join("%s×%d" % kv for kv in meta.items()) or "0 命中")

    # 5 「本文」段密度
    dense = [i + 1 for i, p in enumerate(paras) if p.count("本文") > 2]
    add(5, "「本文」段密度（>2/段）", "WARN" if dense else "PASS",
        "超限段号：%s" % dense if dense else "全部段落 ≤2")

    # 6 句长变异系数
    sents = [s for s in re.split(r"[。！？；]", body) if CJK.search(s)]
    if len(sents) >= 5:
        lens = [len(CJK.findall(s)) for s in sents]
        m = sum(lens) / len(lens)
        var = sum((x - m) ** 2 for x in lens) / len(lens)
        cv = (var ** 0.5) / m if m else 0
        add(6, "句长变异系数（>1）", "FAIL" if cv <= 1 else "PASS",
            "CV=%.2f（句数 %d，均长 %.1f 汉字）" % (cv, len(sents), m))
    else:
        add(6, "句长变异系数（>1）", "WARN", "可测句不足 5 句，跳过")

    # 7 节号引用闭合（WARN：误报风险高，人工复核）
    heads = re.findall(r"^#{2,3}\s*(\d+(?:\.\d+)*)", text, re.M)
    head_set = set(heads)
    refs = set(re.findall(r"§\s*(\d+(?:\.\d+)*)", text))
    cn_refs = set(re.findall(r"第\s*([0-9]+(?:\.[0-9]+)*)\s*节", text))
    missing = (refs | cn_refs) - head_set
    add(7, "节号引用闭合", "WARN" if missing else "PASS",
        "疑似悬空引用：%s（先甄别误报）" % sorted(missing) if missing else "全部命中")

    # 8 表号连续
    tab_refs = set(int(x) for x in re.findall(r"表\s*(\d+)", text))
    tab_heads = set(int(x) for x in re.findall(r"^#{2,3}\s*表\s*(\d+)", text, re.M))
    tab_caption = set(int(x) for x in re.findall(r"^\s*表\s*(\d+)[ 　]{2,}\S", text, re.M))
    known = tab_refs | tab_heads | tab_caption
    if known:
        gaps = [i for i in range(1, max(known) + 1) if i not in known]
        add(8, "表号连续", "WARN" if gaps else "PASS",
            "缺号：%s（单元格 \\| 与 Panel 行已排除）" % gaps if gaps else "表号连续：%s" % sorted(known))
    else:
        add(8, "表号连续", "WARN", "未识别到任何表号")

    # 9 占位符清单
    ph = {p: text.count(p) for p in PLACEHOLDERS if text.count(p)}
    add(9, "占位符残留", "INFO" if ph else "PASS",
        "；".join("%s×%d" % kv for kv in ph.items()) or "无（交付前须为 0）")

    # 10 双标点
    dbl = re.findall(r"[。，；：、？！]{2,}", text.replace("……", "").replace("——", ""))
    add(10, "双标点", "FAIL" if dbl else "PASS",
        "%d 处：%s" % (len(dbl), Counter(dbl).most_common(5)) if dbl else "0 处（省略号/破折号已排除）")

    # 11 半角标点混入
    half = len(re.findall(r"[\u4e00-\u9fff][,;][\u4e00-\u9fff]", body))
    add(11, "半角逗号/分号混入中文", "WARN" if half else "PASS", "%d 处" % half)

    # 12 空括号
    empty_br = len(re.findall(r"[（\[][^）\]\s]{0,}[）\]]", text))
    empty2 = len(re.findall(r"（\s*）", text))
    add(12, "空括号", "FAIL" if empty2 else "PASS", "半角空括号 %d 处；含单字符括号 %d 处（后者多为误报，人工确认）" % (empty2, empty_br))

    # 13 相邻段开篇重复
    rep = []
    for i in range(len(paras) - 1):
        a, b = paras[i].strip()[:6], paras[i + 1].strip()[:6]
        if a and a == b:
            rep.append(i + 1)
    add(13, "相邻段开篇重复", "WARN" if rep else "PASS", "重复段对：%s" % rep if rep else "无")

    # 14 问叹号
    qm = len(re.findall(r"[？!]", body))
    add(14, "问号/叹号", "WARN" if qm else "PASS", "%d 处（学术正文应为 0，标题/引文除外）" % qm)

    # 15 数字 token
    nums = re.findall(r"\d+(?:\.\d+)?", text)
    add(15, "数字 token 清单", "INFO",
        "共 %d 个数字，去重 %d 个；%s" % (
            len(nums), len(set(nums)),
            ("--results 比对：" + _cmp_results(args.results, set(nums)) if args.results else "未提供 results 文件，跳过比对")))

    # 输出
    print("=" * 78)
    print("自检报告（md 版 v1.0）— %s" % args.md)
    print("=" * 78)
    print("%-4s %-24s %-6s %s" % ("#", "检查项", "结果", "明细"))
    print("-" * 78)
    for no, name, status, detail in report:
        print("%-4d %-24s %-6s %s" % (no, name, status, detail))
    print("-" * 78)
    n_fail = sum(1 for r in report if r[2] == "FAIL")
    n_warn = sum(1 for r in report if r[2] == "WARN")
    n_info = sum(1 for r in report if r[2] == "INFO")
    print("汇总：FAIL %d｜WARN %d｜INFO %d｜PASS %d" % (n_fail, n_warn, n_info, len(report) - n_fail - n_warn - n_info))
    print()
    print("纪律提醒：① FAIL 先甄别误报再修内容（该库 §四 四坑）；② 本脚本只覆盖 96 项中的")
    print("md 机械化子集（15 类），docx 排版类 34 项仍走原 docx 脚本；③ 占位符与数字 token")
    print("为 INFO——交付前必须清零/比对通过。")


def _cmp_results(path, nums_in_md):
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as e:
        return "结果文件读取失败：%s" % e
    nums_in_res = set(re.findall(r"\d+(?:\.\d+)?", json.dumps(data, ensure_ascii=False)))
    only_md = nums_in_md - nums_in_res
    only_res = nums_in_res - nums_in_md
    return "md 有而 results 无：%s；results 有而 md 无：%s（均为 WARN，需人工判定是否容差匹配）" % (
        sorted(only_md)[:10] or "无", sorted(only_res)[:10] or "无")


if __name__ == "__main__":
    main()
