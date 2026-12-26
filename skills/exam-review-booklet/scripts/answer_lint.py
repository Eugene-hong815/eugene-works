#!/usr/bin/env python3
"""答案规范机检：结构、题型要点、字数、标签与预测题标注。

检查对象是 LaTeX 源（content.tex 等），不替代人工审题。
硬失败：qitem 重复、题干为空、缺 \\ans、答案为空、选择题首字母缺失或单选多字母、
简答分点 >5、预测题缺“AI 自编预测题”标注。
警告：名词/论述/计算篇幅或步骤异常、练习答案缺“参考答案/AI 自造答案”标注等。

用法：
  python answer_lint.py --tex-dir source --mode exercises
  python answer_lint.py --tex-dir source --mode predict --json
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

QITEM_RE = re.compile(r"\\qitem\s*\{([^{}]*)\}\s*\{([^{}]*)\}")
META_RE = re.compile(r"\\qmeta\s*\{([^{}]*)\}")
POINT_RE = re.compile(r"（[一二三四五六七八九十]）|\([1-5]\)|（[1-5]）|\\item\b")
MODE_MAP = {"exercises-blank": "exercises", "predict-blank": "predict"}


def strip_comments(text: str) -> str:
    out = []
    for line in text.splitlines():
        buf, escaped = [], False
        for ch in line:
            if ch == "\\" and not escaped:
                escaped = True
                buf.append(ch)
                continue
            if ch == "%" and not escaped:
                break
            buf.append(ch)
            escaped = False
        out.append("".join(buf))
    return "\n".join(out)


def _balanced(text: str, start: int) -> tuple[str, int] | None:
    """text[start] 为 '{'，返回配对花括号内容与结束位置（含 }）。"""
    if start >= len(text) or text[start] != "{":
        return None
    depth, i, buf = 0, start, []
    while i < len(text):
        ch = text[i]
        if ch == "\\" and i + 1 < len(text):
            buf.append(ch)
            buf.append(text[i + 1])
            i += 2
            continue
        if ch == "{":
            depth += 1
            if depth > 1:
                buf.append(ch)
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return "".join(buf), i + 1
            buf.append(ch)
        else:
            buf.append(ch)
        i += 1
    return None


def find_ans(block: str) -> list[tuple[int, str | None, str]]:
    """返回 [(起始位置, 可选行数, 答案内容)]。"""
    found = []
    for m in re.finditer(r"\\ans\b", block):
        i = m.end()
        lines = None
        while i < len(block) and block[i] in " \t\n":
            i += 1
        if i < len(block) and block[i] == "[":
            j = block.find("]", i)
            if j != -1:
                val = block[i + 1:j].strip()
                lines = int(val) if val.isdigit() else None
                i = j + 1
        while i < len(block) and block[i] in " \t\n":
            i += 1
        parsed = _balanced(block, i)
        if parsed:
            found.append((m.start(), lines, parsed[0]))
    return found


def clean_tex(text: str) -> str:
    s = re.sub(r"\\begin\{[^{}]+\}(?:\[[^\]]*\])?(?:\{[^{}]*\})?", " ", text)
    s = re.sub(r"\\end\{[^{}]+\}", " ", s)
    s = re.sub(r"\\[A-Za-z]+\*?(?:\[[^\]]*\])?", " ", s)
    s = s.replace("{", "").replace("}", "").replace("&", " ")
    s = s.replace("\\\\", " ").replace("~", " ")
    return re.sub(r"\s+", " ", s).strip()


def cjk_len(text: str) -> int:
    return len(re.findall(r"[\u4e00-\u9fff]", text))


def classify(title: str, meta: str, stem: str) -> str:
    key = f"{title} {meta}"
    joined = f"{key} {stem}"
    if re.search(r"分录|借[：:]|贷[：:]|会计处理", joined):
        return "journal_entry"
    if re.search(r"多选|多项选择", key):
        return "choice_multi"
    if re.search(r"单选|单项选择|选择题", key):
        return "choice"
    if re.search(r"(?:^|\s)A[\s\.、]+\S.*?(?:^|\s)B[\s\.、]+\S.*?(?:^|\s)C[\s\.、]+\S.*?(?:^|\s)D[\s\.、]+\S", stem, re.S):
        return "choice_multi" if "多选" in key else "choice"
    if re.search(r"判断|对错|正确的是|正确的是错误的是", key) or re.search(r"^判断", stem):
        return "true_false"
    if re.search(r"名词|概念|解释", key):
        return "term"
    if re.search(r"论述|试论|评述|谈谈|阐述", joined):
        return "essay"
    if re.search(r"简答|简述|比较|说明.*理由|为什么|简述", joined):
        return "short_answer"
    if re.search(r"计算|税额|应纳|抵扣|求.*额", joined):
        return "calculation"
    if re.search(r"案例|材料分析", key):
        return "case"
    return "generic"


def _remove_qmeta(text: str) -> tuple[str, str]:
    """移除 \\qmeta{...}，返回 (剩余文本, meta 内容)。"""
    metas = []
    out, pos = [], 0
    for m in re.finditer(r"\\qmeta\s*", text):
        if m.start() < pos:
            continue
        parsed = _balanced(text, m.end())
        if not parsed:
            continue
        out.append(text[pos:m.start()])
        metas.append(parsed[0])
        pos = parsed[1]
    out.append(text[pos:])
    return "".join(out), " ".join(metas)


def _qitem_spans(text: str) -> list[dict]:
    spans = []
    for m in re.finditer(r"\\qitem\b", text):
        i = m.end()
        while i < len(text) and text[i] in " \t\n":
            i += 1
        first = _balanced(text, i)
        if not first:
            continue
        j = first[1]
        while j < len(text) and text[j] in " \t\n":
            j += 1
        second = _balanced(text, j)
        if not second:
            continue
        spans.append({"start": m.start(), "end": second[1],
                      "qid": first[0].strip(), "title_raw": second[0].strip()})
    return spans


def _extract_blocks(text: str) -> list[dict]:
    spans = _qitem_spans(text)
    blocks = []
    for idx, sp in enumerate(spans):
        end = spans[idx + 1]["start"] if idx + 1 < len(spans) else len(text)
        full = text[sp["start"]:end]
        doc_end = full.find("\\end{document}")
        if doc_end != -1:
            full = full[:doc_end]
        body = text[sp["end"]:sp["start"] + len(full)]
        title_only, meta_title = _remove_qmeta(sp["title_raw"])
        title = clean_tex(title_only)
        body_no_meta, meta_body = _remove_qmeta(body)
        meta = " ".join(x for x in (meta_title, meta_body) if x)
        answers = find_ans(body_no_meta)
        ans_pos2 = answers[0][0] if answers else len(body_no_meta)
        stem_clean = clean_tex(body_no_meta[:ans_pos2])
        blocks.append({"qid": sp["qid"], "title": title, "meta": meta.strip(),
                       "stem": stem_clean,
                       "answers": [{"lines": a[1], "raw": a[2], "clean": clean_tex(a[2])}
                                   for a in answers],
                       "block_raw": full})
    return blocks


def lint_text(text: str, mode: str = "exercises") -> dict:
    mode_norm = MODE_MAP.get(mode, mode)
    text = strip_comments(text)
    blocks = _extract_blocks(text)
    errors: list[dict] = []
    warnings: list[dict] = []
    items: list[dict] = []
    seen: set[str] = set()
    for b in blocks:
        qid = b["qid"] or "?"
        err: list[str] = []
        warn: list[str] = []
        if not b["qid"]:
            err.append("qitem 编号为空")
        elif b["qid"] in seen:
            err.append("qitem 编号重复")
        seen.add(b["qid"])
        if not b["title"]:
            err.append("qitem 主题为空")
        if len(b["stem"]) < 4:
            err.append("题干为空或过短")
        if not b["answers"]:
            err.append("缺少 \\ans（答案版与无答案版共用源文件）")
        if len(b["answers"]) > 1:
            warn.append(f"同一题有 {len(b['answers'])} 个 \\ans，确认是否误拆")
        ans = b["answers"][0]["clean"] if b["answers"] else ""
        if b["answers"] and not ans:
            err.append("\\ans 内容为空")
        kind = classify(b["title"], b["meta"], b["stem"])
        if ans:
            if kind in ("choice", "choice_multi"):
                m = re.match(r"^[\s（(【\[]*(?:答案[：:]\s*)?([A-E]+)(?![A-Za-z])", ans)
                if not m:
                    err.append("选择题答案未以 A–E 字母开头")
                else:
                    letters = m.group(1)
                    if kind == "choice" and len(letters) != 1:
                        err.append(f"单选题答案含多个字母：{letters}")
                    if kind == "choice_multi" and len(letters) < 2:
                        warn.append(f"多选题答案仅 {letters}，确认题干是否应为单选")
                    if not re.search(r"解析|分析|理由|原因", ans):
                        warn.append("选择题答案未附解析/理由，检查是否只给了字母")
            elif kind == "short_answer":
                points = len(POINT_RE.findall(ans))
                if points > 5:
                    err.append(f"简答分点 {points} 个，超过上限 5")
                elif points == 0:
                    warn.append("简答未检测到（一）（二）或（1）（2）分点")
                if len(ans) > 900:
                    warn.append(f"简答过长（{len(ans)} 字符），检查是否超出每点 1–2 句")
            elif kind == "term":
                n = cjk_len(ans)
                if n < 25:
                    warn.append(f"名词解释偏短（约 {n} 字）")
                elif n > 160:
                    warn.append(f"名词解释偏长（约 {n} 字，目标 50–120）")
            elif kind == "essay":
                n = cjk_len(ans)
                if n < 80:
                    warn.append(f"论述偏短（约 {n} 字）")
                elif n > 1000:
                    warn.append(f"论述偏长（约 {n} 字），检查是否啰嗦")
            elif kind == "calculation":
                if "=" not in ans and "\\times" not in b["answers"][0]["raw"]:
                    warn.append("计算答案未见公式/等号，检查是否先公式后代入")
                if not re.search(r"(元|万元|亿元|%|％|件|个|人|天|月|年|倍|次)", ans):
                    warn.append("计算答案未见结果单位")
            elif kind == "journal_entry":
                if "借" not in ans or "贷" not in ans:
                    warn.append("分录答案未同时出现借贷两方")
        if mode_norm == "predict":
            if "AI 自编预测题" not in b["block_raw"]:
                err.append("预测题缺少“AI 自编预测题”标注")
            if re.search(r"必考|高频|押题", b["block_raw"]):
                err.append("预测题含必考/高频/押题表述")
        if mode_norm == "exercises" and ans and kind not in ("choice", "choice_multi", "true_false"):
            if "AI 自造答案" not in b["block_raw"] and "参考答案" not in b["block_raw"]:
                warn.append("主观题答案未标“参考答案”或“AI 自造答案”")
        detail = {"id": qid, "title": b["title"], "kind": kind,
                  "stem_chars": len(b["stem"]), "answer_chars": len(ans),
                  "answer_lines": b["answers"][0]["lines"] if b["answers"] else None,
                  "errors": err, "warnings": warn}
        items.append(detail)
        errors += [{"id": qid, "message": e} for e in err]
        warnings += [{"id": qid, "message": w} for w in warn]
    if not blocks:
        errors.append({"id": "-", "message": "未找到任何 \\qitem，确认正文使用习题/预测模板宏"})
    return {"mode": mode_norm, "questions": len(blocks), "items": items,
            "errors": errors, "warnings": warnings,
            "pass": not errors}


def load_tex_dir(tex_dir: str | Path) -> str:
    parts = []
    for path in sorted(Path(tex_dir).expanduser().resolve().rglob("*.tex")):
        try:
            text = path.read_text(encoding="utf-8")
        except Exception:
            continue
        if path.name == "main.tex" and "\\begin{document}" in text:
            text = text.split("\\begin{document}", 1)[1]
        parts.append(strip_comments(text))
    return "\n".join(parts)


def lint_dir(tex_dir: str | Path, mode: str = "exercises") -> dict:
    root = Path(tex_dir).expanduser().resolve()
    if not root.is_dir():
        return {"mode": mode, "questions": 0, "items": [], "errors": [
            {"id": "-", "message": f"目录不存在：{root}"}], "warnings": [], "pass": False}
    res = lint_text(load_tex_dir(root), mode)
    res["tex_dir"] = str(root)
    return res


def format_report(res: dict) -> str:
    lines = ["=== Review Booklet Answer Lint ===",
             f"tex_dir: {res.get('tex_dir', '(memory)')}",
             f"mode: {res.get('mode')}  questions: {res.get('questions', 0)}",
             f"errors: {len(res.get('errors', []))}  warnings: {len(res.get('warnings', []))}"]
    for it in res.get("items", []):
        flag = "ERR" if it["errors"] else ("WARN" if it["warnings"] else "OK")
        lines.append(f"  [{flag:<4}] {it['id']} {it['title']} ({it['kind']}; "
                     f"stem {it['stem_chars']} / ans {it['answer_chars']})")
        for e in it["errors"]:
            lines.append(f"      - {e}")
        for w in it["warnings"]:
            lines.append(f"      ~ {w}")
    lines.append("OVERALL PASS" if res.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="习题/预测答案规范机检")
    ap.add_argument("--tex-dir", required=True)
    ap.add_argument("--mode", choices=["auto", "exercises", "exercises-blank",
                                       "predict", "predict-blank"], default="exercises")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    mode = "exercises" if args.mode == "auto" else args.mode
    res = lint_dir(args.tex_dir, mode)
    report = format_report(res)
    print(json.dumps(res, ensure_ascii=False, indent=2) if args.json else report, end="")
    if args.out:
        Path(args.out).write_text(report, encoding="utf-8", newline="\n")
    return 0 if res["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
