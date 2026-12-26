#!/usr/bin/env python3
"""把闪卡 TSV 转成 Anki 可导入 TSV 与可打印卡片 LaTeX 源。

输入 TSV 表头至少含 front/back，可选 id/tags/source：
  front	back	tags	source
规则：一卡一问；front 不超过 100 字符，back 建议不超过 220 字符；front 不允许重复。
输出到 --out 目录：
  flashcards_anki.tsv       Anki 导入文件（Tab 分隔，带 #separator/#html/#notetype/#deck）
  source/content.tex        可打印卡片源（配 review-cards 模板）
  flashcards.json           统计与警告

用法：
  python make_flashcards.py --input cards.tsv --out <项目目录> --course "国际税收" --deck "国际税收::期末"
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

MAX_FRONT = 100
MAX_BACK = 220


def _rows(path: Path) -> tuple[list[str], list[tuple[int, dict[str, str]]]]:
    raw = path.read_text(encoding="utf-8-sig").splitlines()
    data = [(i, ln) for i, ln in enumerate(raw, start=1) if ln.strip() and not ln.lstrip().startswith("#")]
    if not data:
        return [], []
    header = [c.strip().lower() for c in data[0][1].split("\t")]
    rows = []
    for no, line in data[1:]:
        parts = line.split("\t")
        row = {name: (parts[i].strip() if i < len(parts) else "") for i, name in enumerate(header)}
        row["_field_count"] = str(len(parts))
        rows.append((no, row))
    return header, rows


def _tags(value: str) -> list[str]:
    parts = re.split(r"[,，\s]+", value.strip())
    tags = []
    for p in parts:
        p = re.sub(r"[^\w\u4e00-\u9fff:：\-]+", "_", p).strip("_")
        if p:
            tags.append(p.replace("：", "::"))
    return list(dict.fromkeys(tags))


def latex_escape(text: str) -> str:
    mapping = {
        "\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$",
        "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    return "".join(mapping.get(ch, ch) for ch in text).replace("\n", r"\\ ")


def anki_html(text: str) -> str:
    escaped = html.escape(text.strip())
    return escaped.replace("\n", "<br>")


def parse_cards(path: Path) -> tuple[list[dict], list[str], list[str]]:
    header, rows = _rows(path)
    problems, warnings = [], []
    if not header:
        return [], ["闪卡文件为空"], []
    for col in ("front", "back"):
        if col not in header:
            problems.append(f"缺少列：{col}")
    if problems:
        return [], problems, warnings
    cards, seen = [], {}
    min_cols = max(header.index("front"), header.index("back")) + 1
    for no, row in rows:
        ncols = int(row["_field_count"])
        if ncols < min_cols:
            problems.append(f"第 {no} 行：字段数 {ncols} < 最少 {min_cols}（front/back 必填）")
        elif ncols > len(header):
            problems.append(f"第 {no} 行：字段数 {ncols} > 表头 {len(header)}")
        front, back = row.get("front", ""), row.get("back", "")
        if not front:
            problems.append(f"第 {no} 行：front 为空")
            continue
        if not back:
            problems.append(f"第 {no} 行：back 为空")
            continue
        key = re.sub(r"\s+", "", front)
        if key in seen:
            problems.append(f"第 {no} 行：front 与第 {seen[key]} 行重复")
            continue
        seen[key] = no
        if len(front) > MAX_FRONT:
            warnings.append(f"第 {no} 行：front {len(front)} 字符 > {MAX_FRONT}，考虑拆分")
        if len(back) > MAX_BACK:
            warnings.append(f"第 {no} 行：back {len(back)} 字符 > {MAX_BACK}，一张卡只留一个考点")
        if len(re.findall(r"[?？]", front)) > 1:
            warnings.append(f"第 {no} 行：front 含多个问号，确认是否一卡一问")
        if re.search(r"简述|论述|试述|谈谈", front):
            warnings.append(f"第 {no} 行：front 像长问题，改为一个可核对的具体问题")
        tags = _tags(row.get("tags", ""))
        cards.append({
            "id": row.get("id") or f"C{len(cards) + 1:03d}",
            "front": front, "back": back, "tags": tags,
            "source": row.get("source", ""), "line": no,
        })
    if not cards and not problems:
        problems.append("没有可用闪卡")
    return cards, problems, warnings


def write_outputs(cards: list[dict], out_dir: Path, course: str,
                  deck: str, literal: bool = False) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    source = out_dir / "source"
    source.mkdir(exist_ok=True)
    deck_full = deck or f"{course}::期末"

    anki_lines = ["#separator:Tab", "#html:true", "#notetype:Basic", f"#deck:{deck_full}",
                  "#tags column:3"]
    for c in cards:
        tag_text = " ".join(c["tags"])
        anki_lines.append("\t".join([anki_html(c["front"]), anki_html(c["back"]), tag_text]))
    anki_path = out_dir / "flashcards_anki.tsv"
    anki_path.write_text("\n".join(anki_lines) + "\n", encoding="utf-8", newline="\n")

    tex = [
        "%% 由 make_flashcards.py 生成；可打印卡片（沿虚线对折遮住答案）",
        f"\\cardshead{{{latex_escape(course)} · 闪卡}}{{共 {len(cards)} 张 · 正面提问，对折遮住答案}}",
        r"\begin{tcbraster}[raster columns=2, raster column skip=4mm, raster row skip=4mm]",
    ]
    for c in cards:
        front = c["front"] if literal else latex_escape(c["front"])
        back = c["back"] if literal else latex_escape(c["back"])
        tag = "　".join([c["id"]] + c["tags"] + ([c["source"]] if c["source"] else []))
        tex.append(f"\\card{{{front}}}{{{back}}}{{{latex_escape(tag)}}}")
    tex += [r"\end{tcbraster}", ""]
    content_path = source / "content.tex"
    content_path.write_text("\n".join(tex), encoding="utf-8", newline="\n")

    summary = {
        "course": course, "deck": deck_full, "count": len(cards),
        "anki_tsv": str(anki_path), "content_tex": str(content_path),
        "tags": sorted({t for c in cards for t in c["tags"]}),
        "cards": cards,
    }
    (out_dir / "flashcards.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return summary


def main() -> int:
    ap = argparse.ArgumentParser(description="闪卡 TSV → Anki 导入 + 可打印卡片")
    ap.add_argument("--input", required=True, help="cards.tsv（front/back/tags/source）")
    ap.add_argument("--out", required=True, help="项目目录（写入 source/content.tex）")
    ap.add_argument("--course", default="课程")
    ap.add_argument("--deck", default="", help="Anki 牌组，如 国际税收::期末")
    ap.add_argument("--literal", action="store_true", help="把 front/back 当作 LaTeX 原文，不转义")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    inp = Path(args.input).expanduser().resolve()
    if not inp.exists():
        print(f"[ERROR] 输入不存在：{inp}")
        return 2
    cards, problems, warnings = parse_cards(inp)
    report = {"input": str(inp), "cards": len(cards), "problems": problems,
              "warnings": warnings, "pass": not problems}
    if problems:
        print(json.dumps(report, ensure_ascii=False, indent=2) if args.json else
              "=== Flashcards ===\n" + f"cards: {len(cards)}\n" +
              "\n".join(f"  [ISSUE] {p}" for p in problems) + "\nOVERALL FAIL\n", end="")
        return 1
    summary = write_outputs(cards, Path(args.out).expanduser().resolve(),
                            args.course, args.deck, literal=args.literal)
    summary["warnings"] = warnings
    summary["pass"] = True
    if args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
    else:
        print("=== Flashcards ===")
        print(f"cards: {len(cards)}  deck: {summary['deck']}")
        print(f"anki: {summary['anki_tsv']}")
        print(f"printable: {summary['content_tex']}")
        for w in warnings:
            print(f"  [WARN] {w}")
        print("OVERALL PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
