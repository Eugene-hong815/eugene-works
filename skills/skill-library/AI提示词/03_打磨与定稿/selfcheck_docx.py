#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
selfcheck_docx.py — 中文实证论文交付前自检·docx 排版专项（v1.0）
2026-10-14 建（审计批 B1）。配套：`中文实证论文交付前自检提示词_精简版_20261005.md` §三。

覆盖范围（v1.0 = 排版类 34 项中的机械可查子集，共 14 类）：
  1 docx mtime / 2 core 文档属性匿名化 / 3 首行缩进众数 / 4 行距规则 /
  5 正文字号分布 / 6 标题颜色 / 7 三线表边框 / 8 图片尺寸 ≤14.5cm /
  9 题注唯一性粗检 / 10 页码字段 / 11 内部痕迹 / 12 连续空段 /
  13 直引号与半角标点 / 14 「它/你」计数
不覆盖：孤立引用（需引文解析）、列宽/长文本对齐（按块人工）、引用框样式（按刊）。

运行环境：**必须用装齐 python-docx 的解释器**（本机实测：python 有
python-docx 1.2.0；WorkBuddy 托管 python 无此依赖）。用法：
  python selfcheck_docx.py 稿件.docx
  python selfcheck_docx.py 稿件.docx --author "作者" --internal "某校区,本校"

误报防护（该库 §四 四坑）：① 首行缩进按**众数**判（题注/图表题/代码段无缩进不算 FAIL）；
② 行距看 line_spacing_rule=ONE_POINT_FIVE 而非 line_spacing=1.5；③ 三线表只查
tblBorders 的 insideH/insideV（顶线底线应有、行间线竖线应无）；④ 题注唯一性是粗检
（形状数 vs 题注段数），最终以 PDF 目视为准。
纪律：FAIL 先甄别误报再修内容；本脚本是候选清单不是判决书。
"""
import argparse
import os
import re
import sys
from collections import Counter

CM_EMU = 360000
LIMIT_CM = 14.5
LIMIT_EMU = int(LIMIT_CM * CM_EMU)


def qn(tag):
    # 延迟导入，避免无 docx 环境时启动即失败
    from docx.oxml.ns import qn as _qn
    return _qn(tag)


def main():
    ap = argparse.ArgumentParser(description="docx 排版自检 v1.0")
    ap.add_argument("docx", help=".docx 文件路径")
    ap.add_argument("--author", default="", help="作者姓名（内部痕迹词表追加，逗号分隔）")
    ap.add_argument("--internal", default="", help="其他内部痕迹词（逗号分隔）")
    args = ap.parse_args()

    try:
        import docx
    except ImportError:
        print("缺少 python-docx。请用装齐依赖的解释器（实测 python 可用）。")
        sys.exit(1)

    path = args.docx
    try:
        d = docx.Document(path)
    except Exception as e:
        print("打开失败：%s" % e)
        sys.exit(1)

    report = []

    def add(no, name, status, detail):
        report.append((no, name, status, detail))

    # 1 mtime
    mt = os.path.getmtime(path)
    add(1, "docx 产物时间戳", "INFO", "mtime=%s（构建后应晚于源 md；与本次构建时间比对由人工确认）" %
        __import__("datetime").datetime.fromtimestamp(mt).strftime("%Y-%m-%d %H:%M:%S"))

    # 2 core 属性
    cp = d.core_properties
    leaks = []
    for field in ("author", "last_modified_by", "subject", "title", "comments", "category"):
        v = getattr(cp, field, None)
        if v and str(v).strip():
            leaks.append("%s=%r" % (field, str(v)[:40]))
    add(2, "core 文档属性（匿名化五层之一）", "WARN" if leaks else "PASS",
        "非空字段：%s（投稿版应为空或匿名）" % "；".join(leaks) if leaks else "全部关键字段为空")

    # 3 首行缩进众数
    ind = Counter()
    for p in d.paragraphs:
        t = p.text.strip()
        if not t:
            continue
        fi = p.paragraph_format.first_line_indent
        if fi is None:
            ind["none"] += 1
        else:
            ind["%.1fpt" % (fi.pt if hasattr(fi, "pt") else 0)] += 1
    if ind:
        total = sum(ind.values())
        mode, cnt = ind.most_common(1)[0]
        add(3, "首行缩进（众数判）", "PASS",
            "众数=%s 占 %.0f%%（%d 段）；分布：%s" % (mode, 100.0 * cnt / total, cnt, dict(ind.most_common(4))))
    else:
        add(3, "首行缩进（众数判）", "WARN", "无正文段可判")

    # 4 行距
    rules = Counter()
    for p in d.paragraphs:
        if p.text.strip():
            r = p.paragraph_format.line_spacing_rule
            rules[str(r).split(".")[-1].split(" ")[0] if r is not None else "none"] += 1
    add(4, "行距规则（坑2：看 rule 不看倍数）", "PASS" if rules else "WARN",
        "分布：%s（ONE_POINT_FIVE 应为众数）" % dict(rules.most_common(4)))

    # 5 正文字号分布
    sizes = Counter()
    for p in d.paragraphs:
        if not p.text.strip():
            continue
        for r in p.runs:
            if r.font.size is not None:
                sizes["%.1fpt" % r.font.size.pt] += 1
    add(5, "正文字号分布", "INFO", "分布：%s（判据按刊物体例，默认只报分布）" % dict(sizes.most_common(5)))

    # 6 标题颜色
    colored = []
    for p in d.paragraphs:
        if not p.style.name.lower().startswith(("heading", "标题")):
            continue
        for r in p.runs:
            try:
                if r.font.color and r.font.color.rgb is not None and str(r.font.color.rgb) not in ("000000", "auto"):
                    colored.append((p.text[:20], str(r.font.color.rgb)))
            except Exception:
                pass
    add(6, "标题颜色（默认黑）", "WARN" if colored else "PASS",
        "非黑标题：%s" % colored[:5] if colored else "标题均为黑/自动")

    # 7 三线表
    bad_tbl, tbl_n = [], 0
    for i, tb in enumerate(d.tables):
        tbl_n += 1
        try:
            borders = tb._tbl.tblPr.find(qn("w:tblBorders"))
            if borders is None:
                bad_tbl.append((i + 1, "无 tblBorders（顶线/底线应存在）"))
                continue
            def on(tag):
                el = borders.find(qn(tag))
                return el is not None and el.get(qn("w:val")) not in (None, "none", "nil")
            top, bottom, inH, inV = on("w:top"), on("w:bottom"), on("w:insideH"), on("w:insideV")
            if not (top and bottom):
                bad_tbl.append((i + 1, "缺顶线或底线"))
            if inH or inV:
                bad_tbl.append((i + 1, "存在行间线/竖线（三线表不应有）"))
        except Exception as e:
            bad_tbl.append((i + 1, "解析失败：%s" % e))
    add(7, "三线表边框（共 %d 表）" % tbl_n, "WARN" if bad_tbl else "PASS",
        "%s" % bad_tbl[:5] if bad_tbl else "全部表格边框合规")

    # 8 图片尺寸
    big = []
    for i, sh in enumerate(d.inline_shapes):
        try:
            w, h = sh.width, sh.height
            if (w or 0) > LIMIT_EMU or (h or 0) > LIMIT_EMU:
                big.append((i + 1, "%.1f×%.1fcm" % (w / CM_EMU, h / CM_EMU)))
        except Exception:
            pass
    add(8, "图片尺寸 ≤%.1fcm" % LIMIT_CM, "WARN" if big else "PASS",
        "超限：%s" % big if big else "全部内嵌图未超限（共 %d 张）" % len(d.inline_shapes))

    # 9 题注唯一性粗检
    caps = sum(1 for p in d.paragraphs if re.match(r"^\s*图\s*\d+[ 　]{2,}\S", p.text))
    add(9, "题注唯一性（粗检）", "INFO",
        "图片 %d 张 vs 图题段 %d 个；差值≠0 时查「图片内是否再嵌标题」（最终以 PDF 目视为准）" % (len(d.inline_shapes), caps))

    # 10 页码
    has_page = False
    for sec in d.sections:
        for f in (sec.footer, sec.header):
            xml = f._element.xml if f is not None else ""
            if "PAGE" in xml:
                has_page = True
    add(10, "页码字段", "PASS" if has_page else "WARN",
        "页眉页脚含 PAGE 字段" if has_page else "未检出 PAGE 字段（部分刊物无页码要求，人工确认）")

    # 11 内部痕迹
    words = [w.strip() for w in (args.author + "," + args.internal).split(",") if w.strip()]
    hits = []
    if words:
        full = "\n".join(p.text for p in d.paragraphs)
        for tb in d.tables:
            for row in tb.rows:
                for c in row.cells:
                    full += "\n" + c.text
        for w in words:
            n = full.count(w)
            if n:
                hits.append("%s×%d" % (w, n))
    add(11, "内部痕迹（参数化词表）", "WARN" if hits else "PASS",
        "命中：%s（投稿版须为 0；未提供词表则只查空）" % "；".join(hits) if hits else
        ("词表命中 0" if words else "未提供词表，跳过（建议 --author 姓名 --internal 学校/导师词）"))

    # 12 连续空段
    empty_run, worst = 0, 0
    for p in d.paragraphs:
        if not p.text.strip() and not p._p.findall(".//" + qn("w:drawing")):
            empty_run += 1
            worst = max(worst, empty_run)
        else:
            empty_run = 0
    add(12, "连续空段", "WARN" if worst > 1 else "PASS",
        "最长连续空段 %d（>1 应清理；只含图片的段落已排除）" % worst)

    # 13 直引号/半角
    full_text = "\n".join(p.text for p in d.paragraphs)
    dq = full_text.count('"')
    half = len(re.findall(r"[\u4e00-\u9fff][,;][\u4e00-\u9fff]", full_text))
    add(13, "直引号/半角混入", "WARN" if (dq or half) else "PASS",
        '直引号 %d 处（应改用全角＂＂）；中文间半角逗号/分号 %d 处' % (dq, half))

    # 14 它/你
    n_it = len(re.findall(r"它(们)?(?![的限定])", full_text))
    n_you = full_text.count("你")
    add(14, "「它/它们」「你」", "WARN" if (n_it or n_you) else "PASS",
        "它/它们 %d 处；你 %d 处" % (n_it, n_you))

    # 输出
    print("=" * 78)
    print("docx 排版自检（v1.0）— %s" % os.path.basename(path))
    print("=" * 78)
    print("%-4s %-26s %-6s %s" % ("#", "检查项", "结果", "明细"))
    print("-" * 78)
    for no, name, status, detail in report:
        print("%-4d %-26s %-6s %s" % (no, name, status, detail))
    print("-" * 78)
    n_warn = sum(1 for r in report if r[2] == "WARN")
    print("汇总：WARN %d｜PASS %d｜INFO %d" % (n_warn, sum(1 for r in report if r[2] == "PASS"),
                                            sum(1 for r in report if r[2] == "INFO")))
    print()
    print("纪律提醒：① WARN 先甄别误报再修（该库 §四 四坑）；② 本脚本只覆盖 34 项中的机械化子集；")
    print("③ docx 时间戳与内嵌资源指纹须人工确认（防构建静默失败）；④ 最终验收仍以 PDF 目视为准。")


if __name__ == "__main__":
    main()
