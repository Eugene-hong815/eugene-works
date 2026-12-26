#!/usr/bin/env python3
"""期末复习册正文扫描：禁用词、直引号、长破折号、硬编码页码、AI 标记、裸缩写候选。

用法：
  python scan_text.py --tex-dir source
  python scan_text.py --tex-dir source --json --out scan_report.txt
退出码 1 表示存在硬失败（直引号/禁用词/长破折号/硬编码索引页码）。
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_DIR = SCRIPT_DIR.parent
DEFAULT_PROFILE = SKILL_DIR / "assets" / "profile.yaml"
DEFAULT_BANNED = ["注意", "通常", "题目给什么", "不要", "其实", "本质上", "显然",
                  "一句话", "如考试", "以老师为准", "值得注意的是", "综上所述", "暂定",
                  "必考", "高频", "不是……而是……", "仅供参考", "非标准答案",
                  "若老师不同", "未用课件", "故事", "取舍过程"]
TEXT_CMD_SKIP = re.compile(
    r"\\(label|pageref|ref|href|includegraphics|input|setcourse|geometry|definecolor|"
    r"colorlet|setlength|renewcommand|newcommand|usepackage|documentclass|fancyfoot|"
    r"fancyhead|titleformat|titlespacing|hypersetup)\b[^\n]*")


def strip_comment(line: str) -> str:
    out, escaped = [], False
    for ch in line:
        if ch == "\\" and not escaped:
            escaped = True
            out.append(ch)
            continue
        if ch == "%" and not escaped:
            break
        out.append(ch)
        escaped = False
    return "".join(out)


def read_banned_from_profile(profile: Path) -> list[str] | None:
    if not profile.exists():
        return None
    try:
        text = profile.read_text(encoding="utf-8")
    except Exception:
        return None
    m = re.search(r"banned_words:\s*\n(?P<body>(?:\s+-\s+.*\n)+)", text)
    if not m:
        return None
    words = []
    for line in m.group("body").splitlines():
        w = re.sub(r"^\s+-\s+", "", line).strip().strip("'\"")
        if w:
            # 兼容旧版把裸“题目”当禁用词；它只是卷面结构词
            if w == "题目":
                w = "题目给什么"
            words.append(w)
    return words or None


def scanned_lines(tex_dir: Path):
    files = sorted(tex_dir.rglob("*.tex"))
    for path in files:
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except Exception:
            continue
        has_doc = any("\\begin{document}" in ln for ln in lines)
        in_body = not has_doc
        for no, raw in enumerate(lines, start=1):
            line = strip_comment(raw)
            if "\\begin{document}" in line:
                in_body = True
                continue
            if has_doc and not in_body:
                continue
            if not line.strip():
                continue
            # 仅检查正文：跳过导言/命令定义/索引锚点行
            if line.strip().startswith(("\\newcommand", "\\renewcommand", "\\def", "\\tikzset", "\\setcounter")):
                continue
            yield path, no, line


EXAM_FORBIDDEN_TERMS = ["必背", "易错", "关键结果", "考前速记", "使用说明", "答题导航", "符号约定"]
EXAM_LABEL_RE = re.compile(r"(?:^|[\s；;。])(思路|拓展)\s*[：:]")
EXAM_BOX_RE = re.compile(r"\\begin\{(defblock|errblock|egblock|stepblock|formulacard|anchorblock|memobox|tcolorbox)\}")
EXAM_FIGURE_RE = re.compile(r"\\(fighere|includegraphics)\b")


def count_exam_figures_and_boxes(tex_dir: Path) -> tuple[int, int]:
    fig = box = 0
    for path in sorted(tex_dir.rglob("*.tex")):
        try:
            raw = [strip_comment(ln) for ln in path.read_text(encoding="utf-8").splitlines()]
        except Exception:
            continue
        lines = raw
        if path.name == "main.tex" and any("\\begin{document}" in ln for ln in raw):
            start = next(i for i, ln in enumerate(raw) if "\\begin{document}" in ln)
            lines = raw[start:]
        for ln in lines:
            if ln.lstrip().startswith(("\\newcommand", "\\renewcommand")):
                continue
            fig += len(EXAM_FIGURE_RE.findall(ln))
            box += len(EXAM_BOX_RE.findall(ln))
    return fig, box


def scan(tex_dir: Path, banned: list[str], mode: str = "auto") -> dict:
    straight, banned_hits, dash_hits, hard_pages = [], [], [], []
    ai_markers, source_lines = 0, 0
    abbrevs: dict[str, int] = {}
    numeric_tokens = 0
    exam_leaks: list[dict] = []
    for path, no, line in scanned_lines(tex_dir):
        rel = str(path.relative_to(tex_dir))
        if '"' in line:
            straight.append(f"{rel}:{no}")
        for w in banned:
            if w and w in line:
                banned_hits.append({"file": rel, "line": no, "word": w})
        if "——" in line:
            dash_hits.append(f"{rel}:{no}")
        if re.search(r"p\.\s*,?\s*\d+", line, flags=re.I):
            hard_pages.append(f"{rel}:{no}")
        ai_hits = re.findall(r"AI\s*(?:自造答案|自造|补充|变式)", line)
        source_hits = re.findall(r"(来源[:：]|材料原文|课件第|PPT\s*第)", line)
        ai_markers += len(ai_hits)
        source_lines += len(source_hits)
        if mode == "exam":
            for hit in source_hits:
                exam_leaks.append({"file": rel, "line": no, "type": "source_or_material", "text": hit})
            for hit in ai_hits:
                exam_leaks.append({"file": rel, "line": no, "type": "ai_label", "text": hit})
            for w in EXAM_FORBIDDEN_TERMS:
                if w in line:
                    exam_leaks.append({"file": rel, "line": no, "type": "study_aid", "text": w})
            for m in EXAM_LABEL_RE.finditer(line):
                exam_leaks.append({"file": rel, "line": no, "type": "study_aid",
                                   "text": m.group(0).strip()})
            if re.search(r"\\tableofcontents|\\maketitle|\\begin\{titlepage\}", line):
                exam_leaks.append({"file": rel, "line": no, "type": "cover_or_toc", "text": line.strip()[:40]})
        numeric_tokens += len(re.findall(r"\d+(?:\.\d+)?\s*(?:%|万|亿|元|天|年|月|日|倍)", line))
        cleaned = TEXT_CMD_SKIP.sub("", line)
        cleaned = re.sub(r"\\[A-Za-z]+(?:\[[^\]]*\])?(?:\{[^{}]*\})?", " ", cleaned)
        for tok in re.findall(r"\b[A-Z]{2,6}\b", cleaned):
            abbrevs[tok] = abbrevs.get(tok, 0) + 1
    exam_figures, exam_boxes = count_exam_figures_and_boxes(tex_dir) if mode == "exam" else (0, 0)
    if mode == "exam":
        if exam_figures > 1:
            exam_leaks.append({"file": "content.tex", "line": 0, "type": "figure_count", "text": f"{exam_figures} > 1"})
        if exam_boxes > 0:
            exam_leaks.append({"file": "content.tex", "line": 0, "type": "box_count", "text": str(exam_boxes)})
    hard_fail = bool(straight or banned_hits or dash_hits or hard_pages)
    if mode == "exam" and exam_leaks:
        hard_fail = True
    return {
        "tex_dir": str(tex_dir),
        "mode": mode,
        "straight_quotes": straight,
        "banned_words": banned_hits,
        "long_dash": dash_hits,
        "hardcoded_page_refs": hard_pages,
        "ai_markers": ai_markers,
        "source_lines": source_lines,
        "abbrev_candidates": dict(sorted(abbrevs.items(), key=lambda kv: (-kv[1], kv[0]))),
        "numeric_tokens": numeric_tokens,
        "exam_leaks": exam_leaks,
        "exam_figure_count": exam_figures,
        "exam_box_count": exam_boxes,
        "pass": not hard_fail,
    }


def format_report(r: dict) -> str:
    lines = [
        "=== Review Booklet Text Scan ===",
        f"tex_dir: {r['tex_dir']}",
        f"straight_quotes: {len(r['straight_quotes'])}",
        f"banned_words: {len(r['banned_words'])}",
        f"long_dash: {len(r['long_dash'])}",
        f"hardcoded_page_refs: {len(r['hardcoded_page_refs'])}",
        f"ai_markers: {r['ai_markers']}",
        f"source_lines: {r['source_lines']}",
        f"abbrev_candidates: {', '.join(list(r['abbrev_candidates'])[:20]) or '(none)'}",
        f"numeric_tokens: {r['numeric_tokens']}",
        f"mode: {r.get('mode', 'auto')}",
    ]
    if r.get("mode") == "exam":
        lines.append(f"exam_leaks: {len(r.get('exam_leaks', []))}  figures: {r.get('exam_figure_count', 0)}  boxes: {r.get('exam_box_count', 0)}")
        for x in r.get("exam_leaks", [])[:20]:
            lines.append(f"  exam leak [{x['type']}] {x['file']}:{x['line']}  {x['text']}")
    for b in r["banned_words"][:20]:
        lines.append(f"  banned {b['file']}:{b['line']}  {b['word']}")
    if r["straight_quotes"]:
        lines.append("  straight: " + ", ".join(r["straight_quotes"][:10]))
    if r["long_dash"]:
        lines.append("  dash: " + ", ".join(r["long_dash"][:10]))
    if r["hardcoded_page_refs"]:
        lines.append("  hardcoded: " + ", ".join(r["hardcoded_page_refs"][:10]))
    lines.append("OVERALL PASS" if r["pass"] else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="复习册正文扫描")
    ap.add_argument("--tex-dir", required=True)
    ap.add_argument("--profile", default=str(DEFAULT_PROFILE))
    ap.add_argument("--banned", default=None, help="额外禁用词，逗号分隔")
    ap.add_argument("--mode", choices=["auto", "recite", "closed", "open", "scope", "examples", "exam",
                                       "brief", "exercises", "exercises-blank", "predict", "predict-blank",
                                       "sprint", "errors", "flashcards"],
                    default="auto", help="exam 时检查来源行/AI标记/提示框/图数等考场版禁忌")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    tex_dir = Path(args.tex_dir).expanduser().resolve()
    if not tex_dir.exists():
        print(f"[ERROR] 目录不存在：{tex_dir}")
        return 2
    banned = read_banned_from_profile(Path(args.profile)) or DEFAULT_BANNED
    if args.banned:
        banned += [x.strip() for x in args.banned.split(",") if x.strip()]
    result = scan(tex_dir, banned, mode=args.mode)
    report = format_report(result)
    print(report)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    if args.out:
        Path(args.out).write_text(report, encoding="utf-8")
    return 0 if result["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
