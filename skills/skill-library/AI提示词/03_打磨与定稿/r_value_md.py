#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
r_value_md.py — 叙事配比 R 值计算（md 版）
2026-10-14 建（一档事项③）。配套：`反防御性写作与叙事配比提示词库_20261008.md` §二。

口径（§2.1）：R = 自我审查占比 / 贡献主体占比。
  R < 0.4   健康
  0.4–0.7  需显式声明理由
  >= 0.7   必须按四处置执行（该库 §2.3）

用法：
  python r_value_md.py 稿件.md
  python r_value_md.py 稿件.md --self-review "局限,稳健性,敏感性"
  python r_value_md.py 稿件.md --encoding utf-8

重要说明（先读再信结果）：
  1. 脚本只做「按 ## 切节 + 汉字计数 + 按节名启发式预分类」；
     「哪一节算自我审查」是语义判断，**以人工逐节确认为准**，启发式仅给初判。
  2. 默认预分类规则：节名含 局限/稳健性/敏感性/安慰剂/识别假设/不足/风险/方法论说明
     的节计为自我审查，其余计为贡献主体；讨论节默认算贡献主体（勿误伤）。
  3. 2026-10-14 用户裁定：防御性表达默认全部去除——R 值现在主要用于
     **验证去除效果**（去除后 R 应下降），不再是「高占比也健康」的免责依据。
  4. 无 --self-review 时输出含「预分类」列；指定关键词则按给定关键词硬分类。
"""
import argparse
import re
import sys

DEFAULT_SELF_REVIEW = ["局限", "稳健性", "敏感性", "安慰剂", "识别假设", "不足", "风险", "方法论说明"]
CJK = re.compile(r"[\u4e00-\u9fff]")


def split_sections(text):
    """按行首 ## 切节（忽略 ``` 代码块内的 # ）。返回 [(标题, 正文)]。"""
    lines = text.splitlines()
    sections = []
    cur_title = "（文首）"
    cur_buf = []
    in_code = False
    for ln in lines:
        if ln.strip().startswith("```"):
            in_code = not in_code
        if not in_code and re.match(r"^##\s+", ln):
            if cur_buf or cur_title != "（文首）":
                sections.append((cur_title, "\n".join(cur_buf)))
            cur_title = ln.lstrip("#").strip()
            cur_buf = []
        else:
            cur_buf.append(ln)
    if cur_buf:
        sections.append((cur_title, "\n".join(cur_buf)))
    return sections


def count_cjk(s):
    return len(CJK.findall(s))


def main():
    ap = argparse.ArgumentParser(description="R 值（叙事配比）md 版计算")
    ap.add_argument("md", help=" markdown 稿件路径")
    ap.add_argument("--self-review", default="", help="自我审查节名关键词，逗号分隔；留空用默认启发式")
    ap.add_argument("--encoding", default="utf-8")
    args = ap.parse_args()

    try:
        with open(args.md, "r", encoding=args.encoding) as f:
            text = f.read()
    except Exception as e:
        print("读取失败：%s" % e)
        sys.exit(1)

    keywords = [k.strip() for k in args.self_review.split(",") if k.strip()] or DEFAULT_SELF_REVIEW
    sections = split_sections(text)

    rows = []
    total = 0
    self_total = 0
    for title, body in sections:
        n = count_cjk(body)
        total += n
        hit = [k for k in keywords if k in title]
        is_self = bool(hit)
        if is_self:
            self_total += n
        rows.append((title, n, "自我审查" if is_self else "贡献主体", "/".join(hit) if hit else ""))

    contrib_total = total - self_total
    r = (self_total / contrib_total) if contrib_total > 0 else float("inf")

    print("=" * 72)
    print("R 值计算（md 版）— %s" % args.md)
    print("切节规则：行首 ## ；汉字计数；预分类关键词：%s" % "、".join(keywords))
    print("=" * 72)
    print("%-34s %8s %-8s %s" % ("节", "汉字数", "预分类", "命中词"))
    print("-" * 72)
    for title, n, cls, hit in rows:
        show = title if len(title) <= 32 else title[:31] + "…"
        print("%-34s %8d %-8s %s" % (show, n, cls, hit))
    print("-" * 72)
    print("总汉字数：%d｜自我审查：%d｜贡献主体：%d" % (total, self_total, contrib_total))
    if contrib_total > 0:
        print("R 值 = %d / %d = %.3f" % (self_total, contrib_total, r))
        if r < 0.4:
            verdict = "健康（<0.4）"
        elif r < 0.7:
            verdict = "偏重（0.4–0.7）——需显式声明理由"
        else:
            verdict = "失衡（>=0.7）——必须按该库 §2.3 四处置执行"
        print("判定：%s" % verdict)
        print()
        print("提醒：① 预分类是启发式，请逐节确认；② 2026-10-14 起防御性表达默认全部去除，")
        print("      R 值用于验证去除效果，不作高占比免责；③ 与「去 AI 四层框架」重点环节 B 联动使用。")
    else:
        print("贡献主体字数为 0，R 不可计算——检查切节或关键词设置。")


if __name__ == "__main__":
    main()
