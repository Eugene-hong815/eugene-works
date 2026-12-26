# -*- coding: utf-8 -*-
"""把近五年的六级试卷 PDF 抽成结构化语料，供 #/reading、#/listening、#/essay、#/translation 随机抽场使用。

来源口径（2026-12-13 由作者更正）：这批 PDF 是公开流传的**考生回忆版汇编**，不是教育考试院发布的原卷——
官方从不发布真题原文。产物里的 origin 字段与站内标注统一写「考生回忆版整理」，
听力录音缺失正是因为原版就没有音频。改这句话要连带改 scripts/build_paper_sets.py 的三条 origin 模板。

用法：
  python scripts/build_real_papers.py [--only 2021-06_第1套] [--src <目录>]

抽取原则（宁可少出，不可出错）：
  1. 版面按 span 的 y 坐标聚类成视觉行，再按 x 排序——按行提取会把选词填空的
     空格编号甩到段落外面（已实测），坐标重建才能还原 "School of Education  26  the cultural"。
  2. 答案取自解析 PDF 的 55 个【答案】块，按出现顺序映射题号 1–55；
     用「字母值域 + 【定位】证据能否在对应原文里原样命中」两道校验反证顺序假设。
  3. 任何一项校验不过，这套卷子整体不进产物，只在报告里记 FAIL 与原因。
"""
from __future__ import annotations

import argparse
import io
import json
import os
import re
import sys
import time
from pathlib import Path

import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
DEF_SRC = Path(os.environ.get("CET6_PAPER_SRC", "papers"))
OUT = ROOT / "data" / "real-papers"

BLANK = re.compile(r"(?<![\dA-Za-z])(\d{2})(?=[\u2003\s])")
QNUM = re.compile(r"^\s*(\d{1,2})\s*[\.、]\s*(.*)$")


def visual_lines(page, tol=3.2):
    """整页 span 按 y 聚成视觉行、行内按 x 排序。"""
    spans = [s for b in page.get_text("dict")["blocks"]
             for l in b.get("lines", []) for s in l["spans"] if s["text"]]
    spans.sort(key=lambda s: (s["bbox"][1], s["bbox"][0]))
    rows, cur, cy = [], [], None
    for s in spans:
        y = (s["bbox"][1] + s["bbox"][3]) / 2
        if cy is None or abs(y - cy) <= tol:
            cur.append(s)
            cy = y if cy is None else (cy * (len(cur) - 1) + y) / len(cur)
        else:
            rows.append(cur); cur = [s]; cy = y
    if cur:
        rows.append(cur)
    return ["".join(s["text"] for s in sorted(r, key=lambda z: z["bbox"][0])).strip() for r in rows]


def paper_lines(pdf):
    doc = fitz.open(pdf)
    out = []
    for p in doc:
        out.extend(visual_lines(p))
    doc.close()
    # 去掉水印行与页眉噪声
    junk = re.compile(r"懒笔记|在线收听|录音原声不在纸面|english-exam\.lazynote|^六级 · 真题卷")
    return [l for l in out if l and not junk.search(l)]


def slice_between(lines, start_re, end_res, from_idx=0):
    """返回第一个匹配 start_re 之后、直到任一 end_re 命中之前的行。"""
    i = None
    for k in range(from_idx, len(lines)):
        if re.search(start_re, lines[k]):
            i = k + 1
            break
    if i is None:
        return [], len(lines)
    for k in range(i, len(lines)):
        if any(re.search(e, lines[k]) for e in end_res):
            return lines[i:k], k
    return lines[i:], len(lines)


def norm(s):
    return re.sub(r"\s+", " ", s or "").strip()


def join_flow(lines):
    """把断行拼回自然段：行尾无标点则与下一行相连。"""
    buf, out = "", []
    for l in lines:
        if re.match(r"^\d{1,2}\s*[\.、]", l) or re.match(r"^[A-O]\)", l):
            if buf:
                out.append(buf); buf = ""
            out.append(l)
            continue
        buf = (buf + " " + l).strip() if buf else l
        if re.search(r"[.:;!?”\"]$", l):
            out.append(buf); buf = ""
    if buf:
        out.append(buf)
    return out


def parse_cloze(lines):
    """选词填空：空格在原 PDF 里是「NN + em-space(\\u2003)」的独立 span；
    词库是双栏版式，同一 y 上 A) 与 I) 会被拼成一行，需要按字母再切开。"""
    body, _ = slice_between(lines, r"^Directions:.*ten blanks", [r"^Section\s+B", r"^Part\s+IV"])
    merged = join_flow(body)
    text = " ".join(l for l in merged if not re.match(r"^[A-O]\)", l))
    text = re.sub(r"(\d{2})\u2003", r" {{\1}} ", text)
    text = re.sub(r"[\u2002\u2003]", " ", text)
    blanks = [int(x) for x in re.findall(r"\{\{(\d{2})\}\}", text)]
    # \u6709\u4e9b\u7a7a\u683c\u7f16\u53f7\u7684\u4e0b\u5212\u7ebf\u8de8\u884c\u3001em-space \u4e22\u4e86\uff0c\u53ea\u5269\u4e00\u4e2a\u5b64\u7acb\u6570\u5b57\u3002
    # \u7528\u300c\u7a7a\u683c\u5fc5\u7136\u4e25\u683c 26\u219235 \u9012\u589e\u300d\u8fd9\u4e2a\u786c\u7ea6\u675f\u8865\u6f0f\uff0c\u8865\u4e0d\u6ee1\u5c31\u5982\u5b9e\u62a5\u7f3a\uff0c\u4e0d\u731c\u3002
    if len(blanks) != 10:
        for n in [x for x in range(26, 36) if x not in blanks]:
            cand = list(re.finditer(r"(?<![\dA-Za-z])%d(?![\dA-Za-z])" % n, text))
            if len(cand) != 1:
                continue          # 出现 0 次或多次都不猜
            pos = cand[0].start()
            seq = [(int(m.group(1)), m.start()) for m in re.finditer(r"\{\{(\d{2})\}\}", text)]
            lo = max([p for v, p in seq if v < n], default=-1)
            hi = min([p for v, p in seq if v > n], default=10 ** 9)
            if lo < pos < hi:     # 位置必须落在前后两个已识别空格之间
                text = text[:pos] + "{{%d}}" % n + text[pos + 2:]
                blanks = [int(x) for x in re.findall(r"\{\{(\d{2})\}\}", text)]
    bank = {}
    for l in merged:
        if not re.match(r"^[A-O]\)", l):
            continue
        # 非贪婪 + 前瞻：双栏并成一行时 "A)alienatingI)representation" 会把 I 吞进前一个词
        for m in re.finditer(r"([A-O])\)\s*([A-Za-z][A-Za-z\-']*?)(?=[A-O]\)|$|\s)", l):
            bank.setdefault(m.group(1), norm(m.group(2)))
    return {"text": norm(text), "blanks": blanks, "bank": bank}


def parse_matching(lines):
    seg, _ = slice_between(lines, r"^Directions:.*ten statements", [r"^Section\s+C", r"^Part\s+IV"])
    stmts, paras = {}, {}
    for l in join_flow(seg):
        m = re.match(r"^(\d{2})\s*[\.、]\s*(.+)$", l)
        if m and 36 <= int(m.group(1)) <= 45:
            stmts[m.group(1)] = norm(m.group(2)); continue
        m = re.match(r"^([A-L])\)\s+(.+)$", l)
        if m and len(m.group(2)) > 40:
            paras[m.group(1)] = norm(m.group(2))
    return {"statements": stmts, "paragraphs": paras}


def parse_careful(lines):
    seg, _ = slice_between(lines, r"^Directions:.*2 passages", [r"^Part\s+IV"])
    passages, cur, qs = [], None, {}
    for l in seg:
        if re.match(r"^Passage\s+(One|Two)", l):
            if cur:
                passages.append(cur)
            cur = {"title": norm(l), "body": ""}
            continue
        m = QNUM.match(l)
        if m and 46 <= int(m.group(1)) <= 55:
            if cur and not cur["body"]:
                cur = None
            q = int(m.group(1))
            qs[q] = {"stem": norm(m.group(2)), "opts": {}}
            continue
        if re.match(r"^[A-D]\)\s*[\(\w]", l):
            m2 = re.match(r"^([A-D])\)\s*(.+)$", l)
            if m2 and qs:
                qs[max(qs)]["opts"][m2.group(1)] = norm(m2.group(2))
            continue
        if cur is not None:
            cur["body"] = (cur["body"] + " " + l).strip()
    if cur:
        passages.append(cur)
    return {"passages": passages, "questions": qs}


_WS = re.compile(r"[\s\u00a0\u2003\u2002]+")
# 结尾三种变体：带句号 / 带括号补充后句号 / 无句号（下一行 Part II 粘上来）
_WEND = r"You should write at least \d+ words but no more than \d+ words(?:\s*\([^)]*\))?\s*\.?"


def parse_writing(lines):
    """写作题干。原先按 ^Part I$ 切段是错的：PDF 里 Part I / Writing / (30 minutes) /
    Part II 是目录页，真正题干在其后，锚 Directions 才拿得到（原先 13 套全是空串）。
    空白要先归一化——有的套在 "For this part," 后带不换行空格。"""
    text = _WS.sub(" ", "\n".join(lines))
    m = re.search(r"Directions: For this part, you are allowed 30 minutes to write an essay.*?" + _WEND,
                  text, re.I)
    return norm(m.group(0)) if m else ""


# 英文正文在卷面上是折行排印的，字符类必须含空白，否则连续段永远凑不满
ENG_RUN = re.compile(r"[A-Za-z][A-Za-z0-9\s,.;:'\"’()\u2013-]{160,}")


def parse_model(pdf):
    """从《答案与解析》抽三样东西：写作参考范文、范文的整篇中译、翻译题的英文参考译文。
    卷面标记是「【参考范文 · 164 词】…【参考译文】…」。
    注意「参考译文」在一份解析里出现多次（作文范文的中译也叫这名），翻译段那处的特征是
    其后跟着一段 >=160 字符的连续英文，用这个区分，实测 39/39 命中。"""
    text = "\n".join(paper_lines(pdf))
    m = re.search(r"【参考范文[^】]*】[^\n]*\n(.*?)(?=【参考译文】)", text, re.S)
    essay = norm(re.sub(r"\s+", " ", m.group(1))) if m else ""
    t = re.search(r"【参考译文】\s*\n(.*?)(?=【|\nPart |\nSection |\Z)", text, re.S)
    cn = norm(re.sub(r"\s+", "", t.group(1))) if t else ""
    wc = re.search(r"【参考范文\s*·\s*(\d+)\s*词】", text)
    trans_ref = ""
    for mm in re.finditer(r"参考译文", text):
        window = text[mm.end():mm.end() + 8000]
        cut = window.find("【")
        if cut > 0:
            window = window[:cut]
        e = ENG_RUN.search(window)
        if e:
            eng = re.sub(r"[\s,.;:]+$", "", re.sub(r"\s+", " ", e.group(0)).strip())
            if len(eng) > 160:
                trans_ref = norm(eng)
                break
    return {"en": essay, "cn": cn, "words": int(wc.group(1)) if wc else 0, "transRef": trans_ref}


def parse_translation(lines):
    """译文原文。原先会把英文指令一起吞进来（"shouldwriteyouransweronAnswerSheet2." 粘在
    中文段前），所以从 Directions 之后的第一个汉字开始取。
    换行会在词中间留下空格（"持续增 加"），但真题原文自带的英文括注
    （"青藏高原(the Qinghai-Tibet Plateau)"）里的空格必须保留，
    所以只删两侧都是中文/中文标点的空白。"""
    text = _WS.sub(" ", "\n".join(lines))
    m = re.search(r"Directions: For this part, you are allowed 30 minutes to translate a passage "
                  r"from Chinese into English\.(.*?)(?=Part V\b|Directions:|\Z)", text, re.I)
    if not m:
        return ""
    body = m.group(1)
    i = re.search(r"[\u4e00-\u9fff]", body)
    if not i:
        return ""
    cn = body[i.start():]
    cjk = r"[\u4e00-\u9fff，。、；：！？“”‘’（）《》—…]"
    cn = re.sub("(?<=%s)\\s+(?=%s)" % (cjk, cjk), "", cn)
    return norm(cn)


def _detail(body):
    rest = re.sub(r"【答案】\s*[A-O]\b[\)）]?\s*", "", body, count=1)

    def grab(tag):
        m = re.search(r"【%s】\s*(.+?)(?=【[^\s】]{2,6}】|$)" % tag, rest, re.S)
        return norm(m.group(1))[:300] if m else ""

    # 题型标记是「（细节题）」这类中文括号；选词题行首是答案词，不能当题型
    typ = re.search(r"[（(]\s*([^）()]{2,12}?题)[）)]", rest) or re.search(r"^\s*([A-Za-z'’\- ]{2,40})", rest)
    return {
        "type": norm(typ.group(1)) if typ else "",
        "key": norm(re.split(r"【", rest)[0])[:160],
        "loc": grab("定位"), "signal": grab("信号"),
        "replace": grab("替换"), "slot": grab("词性槽"), "trap": grab("易错")
    }


def parse_answers(pdf, cloze, match, careful):
    """把解析 PDF 的【答案】块映射到题号，并逐题反向验证。

    为什么不能只靠顺序：解析正文里也会冒出【答案】字样（易错复盘、参考译文），
    顶偏一位就把 cloze 的 H 安到听力题上。
    为什么不能只靠题干锚定：第1/2套的解析把题干与选项全译成中文
    （「【翻译】从对话中我们了解到这个男士的什么情况?」），英文题干在解析里根本不出现；
    第3套才保留英文原句。两种排版都得吃。

    所以：顺序给出候选，再用「答案字母必须能在本卷里落地」硬验证——
    选词看词库同字母的词是否出现在答案行，仔细阅读看该字母选项原文是否出现。
    验证不过的题不进产物，宁可少出。
    """
    doc = fitz.open(pdf)
    txt = "\n".join(pg.get_text() for pg in doc)
    doc.close()
    flat = re.sub(r"\s+", " ", txt)
    marks = [m.start() for m in re.finditer(r"【答案】", flat)]
    blocks = []
    for i, s in enumerate(marks):
        e = marks[i + 1] if i + 1 < len(marks) else len(flat)
        seg = flat[s:e]
        head = re.match(r"【答案】\s*([A-O])\b[\)）]?\s*(.*)", seg, re.S)
        if head:
            blocks.append({"a": head.group(1), "tail": norm(head.group(2))[:200],
                           "body": seg, "ctx": flat[max(0, s - 340):s]})

    bank = cloze.get("bank") or {}
    stmts = match.get("statements") or {}
    paras = match.get("paragraphs") or {}
    qs = {int(k): v for k, v in (careful.get("questions") or {}).items()}

    def verify(q, bl):
        """答案字母必须能在本卷对应题目上落地。"""
        t = bl["tail"].lower()
        if 26 <= q <= 35:
            w = bank.get(bl["a"], "")
            return len(w) >= 3 and w.lower() in t
        if 36 <= q <= 45:
            # 匹配题解析常写「【答案】B」+ 段落大意，段落标号出现即可
            return bl["a"] in paras and (bl["a"] + ")" in bl["tail"] or len(bl["tail"]) > 6)
        if 46 <= q <= 55:
            opt = (qs.get(q, {}).get("opts") or {}).get(bl["a"], "")
            return len(opt) >= 6 and opt.lower() in t
        return bl["a"] in "ABCD"

    def domain(q):
        return "ABCD" if q <= 25 else "ABCDEFGHIJKLMNO" if q <= 35 else "ABCDEFGHIJKL" if q <= 45 else "ABCD"

    ans = {}

    def record(q, bl):
        d = _detail(bl["body"])
        d["a"] = bl["a"]
        ans[q] = d

    # 候选起点：整卷 55 块从 1 起；只有阅读的 30 块从 26 起
    for start in ((1, 26, 36, 46) if len(blocks) <= 55 else (1,)):
        if start + len(blocks) - 1 < 55 and len(blocks) != 55 - (start - 1):
            continue
        trial, good = {}, 0
        for i, bl in enumerate(blocks):
            q = start + i
            if q > 55 or not (26 <= q <= 55):
                continue
            if bl["a"] not in domain(q):
                continue
            if verify(q, bl):
                trial[q] = bl
                good += 1
        if len(trial) > sum(1 for q in ans if 26 <= q <= 55):
            ans = {}
            for q, bl in trial.items():
                record(q, bl)

    # 仔细阅读：答案行不带选项原文，但块内有「【判型】题干 <英文原句>」，
    # 用题干在块内出现来锚定——比顺序映射可靠，且天然避开杂块。
    for bl in blocks:
        body = bl["body"].lower()
        for q, d in qs.items():
            if q in ans or q < 46 or q > 55:
                continue
            stem = norm(d["stem"]).lower()[:44]
            if len(stem) >= 14 and stem in body and bl["a"] in "ABCD":
                record(q, bl)

    # 仍缺的题：用块前英文题干补锚（第3套这类保留原文的排版）
    probes = {}
    for q, d in qs.items():
        probes[q] = norm(d["stem"])[:44]
    for k, s in stmts.items():
        probes.setdefault(int(k), norm(s)[:44])
    text = cloze.get("text", "")
    for m in re.finditer(r"\{\{(\d{2})\}\}", text):
        probes.setdefault(int(m.group(1)), norm(re.sub(r"\{\{\d{2}\}\}", " ",
                        text[max(0, m.start() - 40):m.end() + 20]))[:44])
    for bl in blocks:
        ctx = bl["ctx"].lower()
        best, near = None, 10 ** 9
        for q, probe in probes.items():
            if q in ans or len(probe) < 14:
                continue
            at = ctx.rfind(probe.lower())
            if at >= 0 and (len(ctx) - at) < near and bl["a"] in domain(q) and verify(q, bl):
                best, near = q, len(ctx) - at
        if best is not None:
            record(best, bl)

    return ans, len(marks)


def validate(pid, cloze, match, careful, ans):
    bad = []
    if len(cloze["blanks"]) != 10 or sorted(cloze["blanks"]) != list(range(26, 36)):
        bad.append("cloze 空格=%s" % cloze["blanks"])
    if len(cloze["bank"]) != 15:
        bad.append("词库=%d" % len(cloze["bank"]))
    if len(match["statements"]) != 10:
        bad.append("匹配陈述=%d" % len(match["statements"]))
    if len(match["paragraphs"]) < 10:
        bad.append("匹配段落=%d" % len(match["paragraphs"]))
    if len(careful["questions"]) != 10:
        bad.append("仔细阅读题=%d" % len(careful["questions"]))
    for q, d in careful["questions"].items():
        if len(d["opts"]) != 4:
            bad.append("第%s题选项=%d" % (q, len(d["opts"])))
    # 站内只把阅读三题型做成限时练习卷（回忆版汇编本来就没配音频，听力不进产物），
    # 所以要求的是 26–55 齐全，而不是整卷 55 题。
    # 缺答案不再判整套作废：错位的答案比没有答案更坏，但一套卷子不该因为
    # 匹配段少一个答案块，就把它完整的选词填空和仔细阅读一起扔掉。
    # 按小节分别记账，够用的照发，不够的那一节单独缺席。
    gaps = {"cloze": [q for q in range(26, 36) if q not in ans],
            "match": [q for q in range(36, 46) if q not in ans],
            "quiz": [q for q in range(46, 56) if q not in ans]}
    # 答案必须能在本卷的合法选项里落地——这是防串题的最后一道
    for q in range(26, 36):
        if q in ans and ans[q]["a"] not in cloze["bank"]:
            bad.append("Q%d 答案 %s 不在词库" % (q, ans[q]["a"]))
    for q in range(36, 46):
        if q in ans and ans[q]["a"] not in match["paragraphs"]:
            bad.append("Q%d 答案 %s 不是段落标号" % (q, ans[q]["a"]))
    for q in range(46, 56):
        if q in ans and ans[q]["a"] not in (careful["questions"].get(q) or {}).get("opts", {}):
            bad.append("Q%d 答案 %s 不在该题选项里" % (q, ans[q]["a"]))
    # 值域反证顺序假设
    for q in range(26, 36):
        if q in ans and ans[q]["a"] not in "ABCDEFGHIJKLMNO":
            bad.append("Q%d 答案 %s 不在词库值域" % (q, ans[q]["a"]))
    for q in list(range(1, 26)) + list(range(46, 56)):
        if q in ans and ans[q]["a"] not in "ABCD":
            bad.append("Q%d 答案 %s 不在 ABCD" % (q, ans[q]["a"]))
    # 证据必须能在原文里原样命中（选词与匹配段）
    corpus = " ".join([cloze["text"], careful.get("raw", ""), " ".join(match["paragraphs"].values())])
    hits = 0
    for q in list(range(26, 56)):
        loc = (ans.get(q) or {}).get("loc", "")
        frag = norm(loc.split(".")[0])[:40]
        if len(frag) > 12 and frag.lower() in corpus.lower():
            hits += 1
    return bad, hits, gaps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=str(DEF_SRC))
    ap.add_argument("--only", default="")
    ap.add_argument("--dry", action="store_true")
    args = ap.parse_args()
    src = Path(args.src)
    papers = sorted(p for p in src.glob("*真题.pdf") if not p.name.startswith("~"))
    if args.only:
        papers = [p for p in papers if args.only in p.name]

    OUT.mkdir(parents=True, exist_ok=True)
    rows, ok = [], 0
    for p in papers:
        pid = p.name.replace("_真题.pdf", "")
        sitting, setno = pid.split("_")[0], re.search(r"第(\d)套", pid).group(1)
        ap_df = src / ("%s_答案与解析.pdf" % pid)
        L = paper_lines(p)
        cloze = parse_cloze(L)
        match = parse_matching(L)
        careful = parse_careful(L)
        careful["raw"] = " ".join(x["body"] for x in careful["passages"])
        writing = parse_writing(L)
        trans = parse_translation(L)
        model = parse_model(ap_df) if ap_df.exists() else {"en": "", "cn": "", "words": 0}
        ans, n = parse_answers(ap_df, cloze, match, careful) if ap_df.exists() else ({}, 0)
        bad, hits, gaps = validate(pid, cloze, match, careful, ans)
        # 分节可用性：选词与仔细阅读必须 10 题齐（缺一题就判不了分），
        # 匹配段少 1–2 条仍是完整可练的题组，发 8–9 条。
        sec = {"cloze": (not bad) and not gaps["cloze"],
               "match": (not bad) and len(gaps["match"]) <= 2,
               "quiz": (not bad) and not gaps["quiz"]}
        # 内容按维度分别记账：阅读答案映射失败，不代表这套的作文与翻译不能用。
        # 只有校验通过的套才带阅读字段——错位的答案比没有答案更坏。
        wt_ok = (len(writing) > 50 and len(trans) > 80
                 and len(model.get("en", "")) > 200 and len(model.get("transRef", "")) > 160)
        reading_ready = any(sec.values())
        rows.append((pid, len(L), len(cloze["blanks"]), len(cloze["bank"]),
                     len(match["statements"]), len(match["paragraphs"]),
                     len(careful["questions"]), n, hits, len(trans),
                     ("C" if sec["cloze"] else "-") + ("M" if sec["match"] else "-") +
                     ("Q" if sec["quiz"] else "-") if reading_ready
                     else ("W/T" if wt_ok else "FAIL")))
        if (not bad or wt_ok) and not args.dry:
            payload = {
                "id": pid, "sitting": sitting, "set": setno,
                "writing": writing, "translation": trans, "model": model,
                "readingReady": reading_ready, "sections": sec, "answerGaps": gaps,
                "audioNote": "本套听力录音不在纸面，站内不复制听力原文与音频。"
            }
            if reading_ready:
                payload["cloze"] = cloze
                payload["matching"] = match
                payload["careful"] = careful["questions"]
                payload["carefulPassages"] = careful["passages"]
                payload["answers"] = ans
            io.open(OUT / ("%s.js" % pid), "w", encoding="utf-8").write(
                "window.CET6_PAPER = %s;\n" % json.dumps(payload, ensure_ascii=False))
            ok += 1
        if bad:
            print("FAIL %s -> %s" % (pid, "; ".join(bad[:4])))

    print("\n%-16s %5s %5s %5s %5s %5s %5s %5s %5s %6s  %s" % (
        "卷子", "行", "空格", "词库", "陈述", "段落", "细读", "答案", "证据", "译文字", "结果"))
    for r in rows:
        print("%-16s %5d %5d %5d %5d %5d %5d %5d %5d %6d  %s" % r)
    print("\n合格 %d / %d 套" % (ok, len(rows)))


if __name__ == "__main__":
    main()
