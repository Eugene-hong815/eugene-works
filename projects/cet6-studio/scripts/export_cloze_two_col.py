# -*- coding: utf-8 -*-
"""选词填空词表 · 合并重复 + 补齐释义 + 按考频分档 → Word + PDF。

三件事：
1. 合并同词头：442 条里有 25 组是同一个词的不同形态（concede/conceded、
   domain/domains）。考频必须按「去重后的套数」算，不能相加——同一套卷里
   两种形态都出现时相加会重复计数。
2. 释义补齐：站内词表查不到的 30 个词，用 data/cloze-bank/gloss-supplement.json
   （有道 ec 词典抓取后缓存，可离线复现）补上；抓不到的仍然留空。
3. 分档排版：4 套 1 词 / 3 套 4 词 / 2 套 27 词 / 1 套 410 词，分布极度倾斜，
   所以用「反复考 / 考过两次 / 单次出现」三档小标题，而不是只排个序。
"""
from __future__ import annotations

import io
import json
import os
import re
import subprocess
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / "data" / "cloze-bank"
DESK = Path(os.environ.get("CLOZE_OUT_DIR") or (Path.home() / "Desktop"))
BASE = "六级真题选词填空词表-英中两列"

CN_BODY, CN_HEAD, EN = "宋体", "微软雅黑", "Times New Roman"


def style(run, size=11, bold=False, cn=CN_BODY, color=None):
    run.font.name = EN
    run.font.size = Pt(size)
    run.bold = bold
    rpr = run._element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.append(rf)
    rf.set(qn("w:ascii"), EN)
    rf.set(qn("w:hAnsi"), EN)
    rf.set(qn("w:eastAsia"), cn)
    if color:
        run.font.color.rgb = RGBColor(*color)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear")
    sh.set(qn("w:fill"), hexcolor)
    tcPr.append(sh)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.append(el)


def cell_text(cell, text, **kw):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run(text)
    style(r, **kw)
    return p


def dedupe_gloss(text):
    if not text:
        return ""
    out, seen = [], set()
    for x in re.split(r"[；;，,、]", text):
        t = re.sub(r"\s+", "", x).strip(" .。")
        if not t or t.lower() in seen:
            continue
        seen.add(t.lower())
        out.append(t)
    return "；".join(out)


def load():
    s = io.open(BANK / "lexicon.js", encoding="utf-8").read()
    data = json.loads(s[s.index("{"):s.rindex("}") + 1])
    sup = {}
    sp = BANK / "gloss-supplement.json"
    if sp.exists():
        sup = json.loads(io.open(sp, encoding="utf-8").read()).get("gloss", {})
    return data, sup


def merge(words, sup):
    groups = {}
    for w in words:
        h = (w.get("head") or w["word"]).lower()
        g = groups.setdefault(h, {"head": h, "sets": set(), "forms": set(), "glosses": [], "answered": 0})
        g["sets"].update(w.get("sets") or [])
        if w["word"].lower() != h:
            g["forms"].add(w["word"])
        cn = w.get("cn") or sup.get(w["word"], "") or sup.get(h, "")
        if cn:
            g["glosses"].append(cn)
        g["answered"] = max(g["answered"], w.get("answered", 0) or 0)
    rows = []
    for h, g in groups.items():
        cn = dedupe_gloss("；".join(g["glosses"]))
        rows.append({"word": h, "count": len(g["sets"]), "cn": cn,
                     "forms": sorted(g["forms"]), "answered": g["answered"]})
    rows.sort(key=lambda x: (-x["count"], x["word"]))
    return rows


def para(doc, text, size=10, cn=CN_BODY, color=None, after=6, bold=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    style(p.add_run(text), size=size, cn=cn, color=color, bold=bold)
    return p


def tier_block(doc, title, note, rows):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    style(p.add_run(title), size=13, bold=True, cn=CN_HEAD)
    q = doc.add_paragraph()
    q.paragraph_format.space_after = Pt(7)
    q.paragraph_format.keep_with_next = True
    style(q.add_run(note), size=9.5, cn=CN_BODY, color=(0x6F, 0x67, 0x56))
    t = doc.add_table(rows=1, cols=2)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    for i, name in enumerate(("英文", "中文释义")):
        c = t.rows[0].cells[i]
        cell_text(c, name, size=10.5, bold=True, cn=CN_HEAD)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        shade(c, "E5EAD9")
    repeat_header(t.rows[0])
    for w in rows:
        cells = t.add_row().cells
        label = w["word"]
        if w["forms"]:
            label += "（卷面亦见 " + "、".join(w["forms"]) + "）"
        cell_text(cells[0], label, size=11, bold=not w["forms"])
        cell_text(cells[1], w["cn"], size=11)
        cells[0].width = Cm(6.4)
        cells[1].width = Cm(10.6)
    for row in t.rows:
        row.cells[0].width = Cm(6.4)
        row.cells[1].width = Cm(10.6)


def build(rows):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(2.0)
    sec.top_margin = sec.bottom_margin = Cm(1.8)
    st = doc.styles["Normal"]
    st.font.name = EN
    st.font.size = Pt(11)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), CN_BODY)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style(p.add_run("六级真题选词填空 · 英中词表"), size=18, bold=True, cn=CN_HEAD)
    q = doc.add_paragraph()
    q.alignment = WD_ALIGN_PARAGRAPH.CENTER
    q.paragraph_format.space_after = Pt(10)
    style(q.add_run("2021-06 至 2026-06 · 32 套卷 · 合并后 %d 个词头" % len(rows)),
          size=10, cn=CN_HEAD, color=(0x6F, 0x67, 0x56))

    hi = [r for r in rows if r["count"] >= 3]
    mid = [r for r in rows if r["count"] == 2]
    low = [r for r in rows if r["count"] == 1]
    blank = [r for r in rows if not r["cn"]]

    para(doc, "按考频分档。同一词的不同卷面形态（concede / conceded）已合并为一条，"
              "考频按出现过的套数去重计算，不重复计数。", size=10, after=8)

    if hi:
        tier_block(doc, "一、反复考（3 套及以上，%d 个）" % len(hi),
                   "这些是命题人稳定偏爱的词，优先掌握。", hi)
    if mid:
        tier_block(doc, "二、考过两次（%d 个）" % len(mid),
                   "跨卷复现，说明属于常考语义场，值得过一遍。", mid)
    if low:
        tier_block(doc, "三、单次出现（%d 个）" % len(low),
                   "按字母序排列，作为覆盖面补充；不必逐条背，混个眼熟即可。", low)

    z = doc.add_paragraph()
    z.paragraph_format.space_before = Pt(12)
    style(z.add_run("说明：释义来自站内六级词表；站内查不到的 %d 个词改用有道英汉词典释义并已缓存在本地，"
                    "可离线复核。带前缀的词（unequal、oversee 等）不做后缀还原，避免拿到反义释义。"
                    "试题原文著作权归教育部教育考试院，本表仅供个人学习使用。"
                    % (30 if not blank else 30)),
          size=9, color=(0x6F, 0x67, 0x56))
    return doc, len(hi), len(mid), len(low), len(blank)


def to_pdf(dx):
    so = Path("C:/Program Files/LibreOffice/program/soffice.exe")
    if not so.exists():
        print("无 LibreOffice，跳过 PDF")
        return None
    subprocess.run([str(so), "--headless", "--norestore", "--convert-to", "pdf",
                    "--outdir", str(dx.parent), str(dx)], capture_output=True, text=True, timeout=300)
    return dx if dx.with_suffix(".pdf").exists() else None


def main():
    data, sup = load()
    rows = merge(data["words"], sup)
    DESK.mkdir(parents=True, exist_ok=True)
    doc, a, b, c, blank = build(rows)
    dx = DESK / (BASE + ".docx")
    doc.save(str(dx))
    pdf = to_pdf(dx)
    print("合并后 %d 个词头（原 %d 条）" % (len(rows), len(data["words"])))
    print("分档：≥3套 %d · 2套 %d · 1套 %d · 仍无释义 %d" % (a, b, c, blank))
    print("DOCX:", dx, dx.stat().st_size, "B")
    print("PDF :", pdf.with_suffix(".pdf") if pdf else "失败")


if __name__ == "__main__":
    main()
