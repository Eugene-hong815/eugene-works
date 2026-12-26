#!/usr/bin/env python3
"""数值溯源扫描：检查成稿 tex 里的带单位/小数/大整数能否在源材料中找到。

只读 tex 与源材料；输出 number_audit.tsv / number_audit.json。
不使用外部模型：结果只作“数字是否改过/是否需记入计算允许表”的提示，
匹配不到的数字不自动删除，须人工核对或加入 --allow。

用法：
  python number_audit.py --tex-dir source --source raw --out number_audit_out
  python number_audit.py --tex-dir source --source raw --allow calculated.tsv
允许表列：token<TAB>理由[<TAB>file[:line] 或 glob，多个用 ; 分隔]；省略作用域为全局。

"""
from __future__ import annotations

import argparse
import fnmatch
import json
import re
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))
import scan_text  # noqa: E402

AUDIT_COLS = ["token", "value", "unit", "file", "line", "status", "source_match", "excerpt"]
UNITS = ["%", "％", "万美元", "万元", "亿元", "美元", "欧元", "英镑", "日元", "元",
         "季度", "个月", "小时", "分钟", "年", "月", "日", "天", "周", "秒", "个", "人",
         "次", "倍", "件", "股", "分", "点", "条", "项", "种", "类", "步", "轮",
         "层", "级", "期", "万", "亿", "千", "百"]
UNIT_RE = "|".join(re.escape(u) for u in sorted(UNITS, key=len, reverse=True))
NUMBER = r"[-−]?\d+(?:,\d{3})*(?:\.\d+)?"
TOKEN_RE = re.compile(rf"(?P<num>{NUMBER})\s*(?P<unit>{UNIT_RE})")
DECIMAL_RE = re.compile(r"(?<![\d.])[-−]?\d+\.\d+(?![\d.])")
LARGE_INT_RE = re.compile(r"(?<![\d.])[-−]?\d{4,}(?![\d.])")
FULLWIDTH = str.maketrans("０１２３４５６７８９．％－", "0123456789.%−")
TEX_NOISE_RE = re.compile(
    r"\\(?:label|ref|pageref|eqref|cite|includegraphics|input|include|vspace|hspace|rule|"
    r"needspace|setlength|definecolor|colorlet|hypersetup|fontsize|linespread|setcounter|"
    r"begin|end|fighere|usepackage|documentclass|geometry|titleformat|titlespacing|fancyhead|"
    r"fancyfoot|renewcommand|newcommand)\*?(?:\[[^\]]*\])?(?:\{[^{}]*\}){0,4}")
RANGE_RE = re.compile(r"(?<=[\d%])\s*(?:--+|-|–|—|‑|−|~|～)\s*(?=\d)")
LINEBREAK_OPT_RE = re.compile(r"\\\\\s*\[[^\]]*\]")
DIM_FACTOR_RE = re.compile(
    r"[-+]?\d*\.?\d+\s*\\(?:linewidth|textwidth|columnwidth|paperwidth|"
    r"paperheight|textheight|baselineskip|lineheight|hsize)")
COL_SPEC_RE = re.compile(
    r"[pmb]\s*\{[^{}]*(?:\\(?:linewidth|textwidth|columnwidth|hsize|dimexpr))[^{}]*\}")
LAYOUT_KEY_RE = re.compile(
    r"\b(?:line\s+width|text\s+width|minimum\s+(?:width|height)|inner\s+sep|"
    r"outer\s+sep|rounded\s+corners|arc|length|width|height|scale|opacity|aspect|"
    r"leftmargin|rightmargin|itemsep|topsep|parsep|partopsep|labelsep|labelwidth|labelindent|"
    r"headsep|footskip|parindent|parskip|columnsep|rowsep|tabcolsep|arraystretch|domain|"
    r"trap\s+left|trap\s+right)\s*=\s*[-+]?\d*\.?\d+\s*"
    r"(?:pt|mm|cm|em|ex|bp|pc|sp|in)?")
HEADING_NUM_RE = re.compile(
    r"(\\(?:part|chapter|section|subsection|subsubsection|paragraph|subparagraph)\*?\s*\{)"
    r"\s*\d+(?:\.\d+)*\s*[.、:：]?\s+")
META_FILE_RE = re.compile(
    r"(?:^|/)(?:00_cover|cover|front[-_]?matter|titlepage)[^/]*\.tex$", re.IGNORECASE)


def _clean(value: object) -> str:
    return re.sub(r"[\t\r\n]+", " ", str(value)).strip()


def _normalize_text(text: str) -> str:
    text = text.translate(FULLWIDTH).replace("\u00a0", " ").replace("\\%", "%")
    return RANGE_RE.sub("–", text)


def _strip_tikz(line: str, in_tikz: bool) -> tuple[str, bool, bool]:
    """返回 (剩余文本, 新的 in_tikz, 是否整行跳过)。"""
    if "\\begin{tikzpicture}" not in line and not in_tikz:
        return line, False, False
    if "\\begin{tikzpicture}" in line:
        before, _, rest = line.partition("\\begin{tikzpicture}")
        if "\\end{tikzpicture}" in rest:
            after = rest.split("\\end{tikzpicture}", 1)[1]
            return before + " " + after, False, False
        return before, True, False
    if "\\end{tikzpicture}" in line:
        after = line.split("\\end{tikzpicture}", 1)[1]
        return after, False, False
    return "", True, True


def _strip_layout(line: str) -> str:
    line = LINEBREAK_OPT_RE.sub(" ", line)
    line = COL_SPEC_RE.sub(" ", line)
    line = DIM_FACTOR_RE.sub(" ", line)
    line = LAYOUT_KEY_RE.sub(" ", line)
    return HEADING_NUM_RE.sub(r"\1", line)


def _canon_number(num: str) -> str:
    num = num.replace(",", "").replace("−", "-")
    if "." in num:
        num = num.rstrip("0").rstrip(".")
    if num == "-0":
        num = "0"
    return num


def _canon_unit(unit: str) -> str:
    return "%" if unit == "％" else unit


def _canon_token(num: str, unit: str) -> str:
    return f"{_canon_number(num)}{_canon_unit(unit)}"


def _extract_numbers(text: str) -> list[dict]:
    """抽取文本中的带单位数字、小数和 >=4 位整数（不重叠）。"""
    clean = _normalize_text(text)
    found: list[dict] = []
    used: list[tuple[int, int]] = []

    def overlap(a: int, b: int) -> bool:
        return any(not (b <= x or a >= y) for x, y in used)

    for m in TOKEN_RE.finditer(clean):
        used.append((m.start(), m.end()))
        found.append({
            "start": m.start(), "raw": m.group(0), "value": _canon_number(m.group("num")),
            "unit": _canon_unit(m.group("unit")),
            "token": _canon_token(m.group("num"), m.group("unit")),
            "excerpt": _clean(clean[max(0, m.start() - 18):m.end() + 18]),
        })
    for m in DECIMAL_RE.finditer(clean):
        if overlap(m.start(), m.end()):
            continue
        used.append((m.start(), m.end()))
        found.append({
            "start": m.start(), "raw": m.group(0), "value": _canon_number(m.group(0)), "unit": "",
            "token": _canon_number(m.group(0)),
            "excerpt": _clean(clean[max(0, m.start() - 18):m.end() + 18]),
        })
    for m in LARGE_INT_RE.finditer(clean):
        if overlap(m.start(), m.end()):
            continue
        used.append((m.start(), m.end()))
        found.append({
            "start": m.start(), "raw": m.group(0), "value": _canon_number(m.group(0)), "unit": "",
            "token": _canon_number(m.group(0)),
            "excerpt": _clean(clean[max(0, m.start() - 18):m.end() + 18]),
        })
    found.sort(key=lambda item: item["start"])
    return found


def _read_source_texts(sources: list[str]) -> list[tuple[str, str]]:
    texts: list[tuple[str, str]] = []
    for raw in sources:
        path = Path(raw).expanduser().resolve()
        if not path.exists():
            raise ValueError(f"源材料路径不存在：{path}")
        paths = [path] if path.is_file() else sorted(p for p in path.rglob("*") if p.is_file())
        for p in paths:
            ext = p.suffix.lower()
            if ext in {".txt", ".md"}:
                try:
                    texts.append((str(p), p.read_text(encoding="utf-8-sig")))
                except UnicodeDecodeError:
                    texts.append((str(p), p.read_text(encoding="gbk", errors="replace")))
            elif ext == ".tsv" and path.is_file():
                try:
                    lines = p.read_text(encoding="utf-8-sig").splitlines()
                except Exception:
                    continue
                if not lines:
                    continue
                header = lines[0].split("\t")
                text_cols = [i for i, h in enumerate(header) if h.strip().lower() in {"text", "title", "note"}]
                buf = []
                for line in lines[1:]:
                    vals = line.split("\t")
                    if text_cols:
                        buf.extend(vals[i] for i in text_cols if i < len(vals))
                    else:
                        buf.append(line)
                texts.append((str(p), "\n".join(buf)))
    if not texts:
        raise ValueError("未找到可读源文本（支持 .txt/.md 目录，或显式传入 .tsv 文件）")
    return texts


def _load_allow(paths: list[str] | None) -> list[dict]:
    entries: list[dict] = []
    for raw in paths or []:
        p = Path(raw).expanduser().resolve()
        if not p.exists():
            raise ValueError(f"允许表不存在：{p}")
        text = p.read_text(encoding="utf-8-sig")
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            cols = line.split("\t")
            first = cols[0].strip()
            reason = cols[1].strip() if len(cols) > 1 else ""
            scopes = [x.strip() for x in (cols[2] if len(cols) > 2 else "").split(";") if x.strip()]
            base = {"token": "", "value": "", "reason": reason,
                    "scope_path": None, "scope_line": None}
            m = TOKEN_RE.match(_normalize_text(first))
            if m:
                base["token"] = _canon_token(m.group("num"), m.group("unit"))
            else:
                digits = re.search(NUMBER, _normalize_text(first))
                if digits:
                    base["value"] = _canon_number(digits.group(0))
                else:
                    base["token"] = first.casefold()
            for scope in scopes or ["*"]:
                item = dict(base)
                m2 = re.match(r"^(.*?)(?::(\d+))?$", scope.replace("\\", "/"))
                item["scope_path"] = m2.group(1) or "*"
                item["scope_line"] = int(m2.group(2)) if m2.group(2) else None
                entries.append(item)
    return entries


def _allow_hit(token: str, value: str, unit: str, rel: str, line: int,
               entries: list[dict]) -> dict | None:
    for entry in entries:
        kind_ok = (entry["token"] and entry["token"] == token) or (
            not entry["token"] and entry["value"] == value and not unit)
        if not kind_ok:
            continue
        if entry["scope_path"] not in (None, "*") and not fnmatch.fnmatch(rel, entry["scope_path"]):
            continue
        if entry["scope_line"] is not None and entry["scope_line"] != line:
            continue
        return entry
    return None


def audit(tex_dir: str | Path, sources: list[str], out_dir: str | Path,
          allow: list[str] | None = None, include_meta: bool = False,
          allow_template: str | Path | None = None) -> dict:
    tex_path = Path(tex_dir).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not tex_path.exists() or not tex_path.is_dir():
        raise ValueError(f"tex 目录不存在：{tex_path}")
    if out == tex_path or out.is_relative_to(tex_path) or tex_path.is_relative_to(out):
        raise ValueError("输出目录必须与 tex 目录分开（不能是 itself/上级/子目录）")
    source_texts = _read_source_texts(sources)
    source_tokens: dict[str, str] = {}
    source_values: dict[str, set[str]] = {}
    for path, text in source_texts:
        for item in _extract_numbers(text):
            token = item["token"]
            source_tokens.setdefault(token, f"{Path(path).name}: {item['excerpt'][:80]}")
            source_values.setdefault(item["value"], set()).add(item["unit"] or "纯数")
    allow_entries = _load_allow(allow)

    rows: list[dict] = []
    meta_skipped: list[str] = []
    tikz_skipped = 0
    in_tikz = False
    for path, no, raw_line in scan_text.scanned_lines(tex_path):
        rel = path.relative_to(tex_path).as_posix()
        if not include_meta and META_FILE_RE.search(rel):
            if rel not in meta_skipped:
                meta_skipped.append(rel)
            continue
        raw_line, in_tikz, skip_line = _strip_tikz(raw_line, in_tikz)
        if skip_line:
            tikz_skipped += 1
            continue
        line = _normalize_text(scan_text.strip_comment(raw_line))
        line = TEX_NOISE_RE.sub(" ", line)
        line = _strip_layout(line)
        for item in _extract_numbers(line):
            token, value = item["token"], item["value"]
            allowed = _allow_hit(token, value, item["unit"], rel, no, allow_entries)
            if allowed is not None:
                status = "allowlisted"
                source_match = "allowlist" + (f": {allowed['reason']}" if allowed["reason"] else "")
            elif token in source_tokens:
                status = "source_matched"
                source_match = source_tokens[token]
            elif (not item["unit"] and value.isdigit() and 1000 <= int(value) <= 2100
                  and f"{value}年" in source_tokens):
                status = "source_matched"
                source_match = "年份匹配: " + source_tokens[f"{value}年"]
            elif value in source_values:
                status = "source_numeric"
                source_match = "源中有同数值但单位： " + "/".join(sorted(source_values[value]))
            else:
                status = "not_in_source"
                source_match = ""
            rows.append({
                "token": token, "value": value, "unit": item["unit"],
                "file": rel, "line": no,
                "status": status, "source_match": source_match, "excerpt": item["excerpt"],
            })
    by_status = Counter(r["status"] for r in rows)
    unique = {r["token"] for r in rows}
    unresolved = [r for r in rows if r["status"] in {"not_in_source", "source_numeric"}]
    summary = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "tex_dir": str(tex_path), "sources": [str(Path(s).expanduser().resolve()) for s in sources],
        "allow": [str(Path(a).expanduser().resolve()) for a in (allow or [])],
        "allow_entries": len(allow_entries),
        "tokens": len(rows), "unique_tokens": len(unique),
        "by_status": dict(by_status),
        "needs_review": len(unresolved),
        "unresolved_tokens": sorted({r["token"] for r in unresolved}),
        "by_unit": dict(Counter(r["unit"] or "(小数/大整数)" for r in rows)),
        "meta_files_skipped": meta_skipped,
        "tikz_lines_skipped": tikz_skipped,
        "filters": ["排版选项(线宽/列宽/间距/坐标轴/绘图尺寸)", "tikzpicture 图形块", "标题前编号",
                    "数字区间写法归一", "封面/元信息文件跳过"],
        "pass": len(unresolved) == 0,
        "limitations": [
            "仅做规范化数字+单位的子串溯源；计算结果、同比/环比推导值、四舍五入值需写入 --allow 并写理由",
            "纯小的裸整数（1、2、3）通常不纳入，避免章节号/题号噪音；>=4 位整数与小数会纳入",
            "默认跳过 00_cover/cover/frontmatter/titlepage 等封面文件（--include-meta 可纳入）；标题前编号不审计",
            "默认跳过 tikzpicture 图形块；图中的数字标注需另行目视/图表核对",
            "源材料没写全或被扫描件/图片遮挡时会误报 not_in_source，需人工核对原页",
            "通过仅表示数字在本文源文本中出现过，不代表公式/用法正确",
            "裸 4 位年份（1000–2100）可用源中“YYYY年”匹配；日期写法差异不自动等同金额/数量",
        ],
    }
    out.mkdir(parents=True, exist_ok=True)
    lines = ["\t".join(AUDIT_COLS)]
    for row in rows:
        lines.append("\t".join(_clean(row.get(c, "")) for c in AUDIT_COLS))
    (out / "number_audit.tsv").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    (out / "number_audit.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    if allow_template:
        tpl = Path(allow_template).expanduser().resolve()
        tpl.parent.mkdir(parents=True, exist_ok=True)
        draft = [
            "# 数值允许表草稿（number_audit.py 生成；默认全部注释，直接传入不会放行任何数字）",
            "# 用法：逐项回源核对/复算，填写第 2 列理由，并去掉行首的 '# '；再用 --allow 传入。",
            "# token\t理由\t作用域（file:line；同 token 多处需分别去注释）",
        ]
        seen: set[tuple[str, str, int]] = set()
        for row in rows:
            if row["status"] not in {"source_numeric", "not_in_source"}:
                continue
            key = (row["token"], row["file"], int(row["line"]))
            if key in seen:
                continue
            seen.add(key)
            note = row["source_match"] if row["status"] == "source_numeric" else f"未在源文本找到（{row['status']}）"
            draft.append(f"# {row['token']}\t<待填理由；{note}>\t{row['file']}:{row['line']}")
        if len(draft) == 3:
            draft.append("# 无待核数字")
        tpl.write_text("\n".join(draft) + "\n", encoding="utf-8", newline="\n")
        summary["allow_template"] = str(tpl)
        (out / "number_audit.json").write_text(
            json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    return summary


def main() -> int:
    parser = argparse.ArgumentParser(description="数值溯源扫描（tex 数字与源材料对照）")
    parser.add_argument("--tex-dir", required=True)
    parser.add_argument("--source", action="append", required=True,
                        help="源文本目录/文件（.txt/.md，或显式 .tsv）；可重复")
    parser.add_argument("--allow", action="append", default=None,
                        help="允许表（token<TAB>理由<TAB>可选 file[:line]/glob 作用域）；可重复")
    parser.add_argument("--out", default="number_audit_out")
    parser.add_argument("--include-meta", action="store_true",
                        help="也审计 00_cover 等封面/元信息文件（默认跳过）")
    parser.add_argument("--write-allow-template", default=None,
                        help="把待核数字写成默认注释的允许表草稿（填理由并去掉 '# ' 后再用 --allow）")
    args = parser.parse_args()
    try:
        summary = audit(args.tex_dir, args.source, args.out, allow=args.allow,
                        include_meta=args.include_meta,
                        allow_template=args.write_allow_template)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(f"已写入 {Path(args.out).resolve()} ：number_audit.tsv / number_audit.json")
    print(f"数字 {summary['tokens']} 处 / {summary['unique_tokens']} 个不同 token；"
          f"状态 {summary['by_status']}；待核 {summary['needs_review']}")
    if summary["unresolved_tokens"]:
        print("待核 token：" + "、".join(summary["unresolved_tokens"][:30]))
    if summary.get("allow_template"):
        print(f"允许表草稿：{summary['allow_template']}（默认注释，填写理由并去掉 '# ' 后才生效）")
    for b in summary["limitations"]:
        print(f"[边界] {b}")
    return 0 if summary["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
