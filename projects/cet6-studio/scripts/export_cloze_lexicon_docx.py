# -*- coding: utf-8 -*-
"""把选词填空词库词表导出成可编辑的 Word 文档，放到桌面。

从 data/cloze-bank/lexicon.js 取结构化数据，而不是转 markdown：
表格列宽、中文字体、表头跨页重复这些都要精确控制。
"""
from __future__ import annotations

import json
import io
import os
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "cloze-bank" / "lexicon.js"
OUT = Path(os.environ.get("CLOZE_DOCX_OUT") or (Path.home() / "Desktop" / "六级真题选词填空词库词表.docx"))

CN = "微软雅黑"
CN_BODY = "宋体"
EN = "Times New Roman"


def set_font(run, size=10.5, bold=False, cn=CN_BODY, en=EN, color=None):
    run.font.name = en
    run.font.size = Pt(size)
    run.bold = bold
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.append(rfonts)
    rfonts.set(qn("w:eastAsia"), cn)
    if color:
        run.font.color.rgb = RGBColor(*color)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.append(el)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear")
    sh.set(qn("w:fill"), hexcolor)
    tcPr.append(sh)


def para(doc, text, size=10.5, bold=False, cn=CN_BODY, space_after=6, color=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    r = p.add_run(text)
    set_font(r, size=size, bold=bold, cn=cn, color=color)
    return p


def heading(doc, text, size=14):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    set_font(r, size=size, bold=True, cn=CN)
    return p


def build_table(doc, rows, widths):
    cols = ["词", "词头", "卷面形式", "词性", "中文释义", "次数", "作答案"]
    t = doc.add_table(rows=1, cols=len(cols))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    hdr = t.rows[0]
    for i, name in enumerate(cols):
        c = hdr.cells[i]
        c.text = ""
        r = c.paragraphs[0].add_run(name)
        set_font(r, size=10, bold=True, cn=CN)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        shade(c, "E5EAD9")
    repeat_header(hdr)
    for w in rows:
        cells = t.add_row().cells
        vals = [
            w["word"],
            w["head"] if w["head"] != w["word"] else "—",
            w.get("form") or "—",
            w.get("pos") or "—",
            w.get("cn") or "（待补）",
            str(w["count"]),
            str(w["answered"]),
        ]
        for i, v in enumerate(vals):
            cells[i].text = ""
            p = cells[i].paragraphs[0]
            r = p.add_run(v)
            is_cn_col = i == 4
            set_font(r, size=9.5, cn=CN_BODY if is_cn_col else CN_BODY,
                     color=(0x9A, 0x4F, 0x3B) if (is_cn_col and v == "（待补）") else None)
            if i in (5, 6):
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            if i == 0:
                r.bold = True
    for row in t.rows:
        for i, cell in enumerate(row.cells):
            cell.width = Cm(widths[i])
    return t


def main():
    s = io.open(SRC, encoding="utf-8").read()
    data = json.loads(s[s.index("{"):s.rindex("}") + 1])
    words = data["words"]
    hi = [w for w in words if w["count"] >= 2]
    need = data.get("need_gloss", [])

    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(1.8)
    sec.top_margin = sec.bottom_margin = Cm(1.9)

    st = doc.styles["Normal"]
    st.font.name = EN
    st.font.size = Pt(10.5)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), CN_BODY)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("六级真题 · 选词填空词库词表")
    set_font(r, size=20, bold=True, cn=CN)
    para(doc, "覆盖 %d 套卷（2021-06 至 2026-06）· 共 %d 个不同词 · %d 个已带释义" % (
        data["sets"], data["total"], data["total"] - len(need)),
        size=11, cn=CN, space_after=14, color=(0x6F, 0x67, 0x56))

    heading(doc, "这份表怎么用")
    for line in [
        "「次数」是该词在多少套卷的选词填空词库里出现过，按次数从高到低排——考得多的先背。",
        "「词头 / 卷面形式」：卷面上考的是屈折或派生形式时（如 alienating），这里给出原形 alienate，释义取原形释义。",
        "「作答案」是它确实作为正确选项出现过的套数。注意：这一列只统计答案已通过逐题反向校验的 13 套，"
        "其余 19 套答案锚定未通过、不计入，因此它是下限而不是全量。",
        "释义一律来自站内词表的词头释义，没有新写或推测的内容。带前缀的词（unequal、oversee 等）"
        "不做后缀还原，因为 unequal→equal 会得到反义释义，这类留空标注「待补」。",
        "39 套里有 7 套的词库抽不出来：5 套是扫描图片、没有文字层，2 套版式不同。它们不在本表覆盖范围内。",
    ]:
        para(doc, "· " + line, size=10, space_after=4)

    heading(doc, "一、高频词（考过 2 套及以上，共 %d 个）" % len(hi))
    para(doc, "这部分最值得先过：同一批词反复出现在不同年份的词库里，说明是命题人偏爱的考点。",
         size=10, space_after=8)
    build_table(doc, hi, [2.6, 2.6, 2.4, 1.6, 5.2, 1.2, 1.4])

    doc.add_page_break()
    heading(doc, "二、全量词表（按字母序，共 %d 个）" % data["total"])
    build_table(doc, sorted(words, key=lambda x: x["word"].lower()),
                [2.6, 2.6, 2.4, 1.6, 5.2, 1.2, 1.4])

    if need:
        heading(doc, "三、待补释义（%d 个）" % len(need))
        para(doc, "这些词不在站内六级词表里，多为通用词（ship、still、shadow、plight、feat 一类）"
                  "或带前缀的派生词。为避免给出推测性释义，此处留空，需要时再逐条核。",
             size=10, space_after=8)
        para(doc, "、".join(need), size=10, space_after=10)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(16)
    r = p.add_run("数据来源：2021-06 至 2026-06 六级考生回忆版汇编里选词填空部分的 15 词备选库（非官方发布文本）。"
                  "试题原文著作权归教育部教育考试院，本表整理仅供个人学习使用。")
    set_font(r, size=9, cn=CN_BODY, color=(0x6F, 0x67, 0x56))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(OUT))
    print("已写出:", OUT)
    print("高频 %d 词 · 全量 %d 词 · 待补 %d 词" % (len(hi), data["total"], len(need)))


if __name__ == "__main__":
    main()
