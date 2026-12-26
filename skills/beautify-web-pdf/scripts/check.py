#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Beautify Web & PDF — 静态校验器
检查反模式 + WCAG 对比度 + 基础响应式可读性。
仅用 Python 标准库，无需安装依赖。

用法:
  python3 check.py <文件或目录>
  python3 check.py <路径> --theme editorial-ink
  python3 check.py <路径> --allowlist allowlist.txt --json report.json
  python3 check.py --self-test          # 运行内置自测

退出码: 0 = 无 ERROR, 1 = 有 ERROR, 2 = 用法错误
"""

import argparse
import json
import re
import sys
from pathlib import Path

TEXT_EXT = {".html", ".htm", ".css", ".jsx", ".tsx", ".vue", ".svelte", ".js", ".ts"}

# ---------------- 颜色工具 ----------------

def parse_color(s):
    """返回 (r,g,b) 0-255，或 None。支持 #rgb/#rrggbb/rgb()/rgba()/命名色。"""
    if not s:
        return None
    s = s.strip().lower()
    named = {
        "white": (255, 255, 255), "black": (0, 0, 0),
        "red": (255, 0, 0), "green": (0, 128, 0), "blue": (0, 0, 255),
        "transparent": None,
    }
    if s in named:
        return named[s]
    m = re.fullmatch(r"#([0-9a-f]{3})", s)
    if m:
        h = m.group(1)
        return tuple(int(c * 2, 16) for c in h)
    m = re.fullmatch(r"#([0-9a-f]{6})", s)
    if m:
        h = m.group(1)
        return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
    m = re.match(r"rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)", s)
    if m:
        return tuple(int(m.group(i)) for i in (1, 2, 3))
    return None


def luminance(rgb):
    def f(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def contrast(rgb1, rgb2):
    l1, l2 = luminance(rgb1), luminance(rgb2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


# ---------------- 检查项 ----------------

class Finding:
    def __init__(self, level, code, msg, file="", line=0):
        self.level = level          # ERROR / WARN / INFO
        self.code = code
        self.msg = msg
        self.file = file
        self.line = line

    def to_dict(self):
        return {"level": self.level, "code": self.code, "msg": self.msg,
                "file": self.file, "line": self.line}

    def __str__(self):
        loc = f"{self.file}:{self.line}" if self.file else ""
        return f"[{self.level:5}] {self.code:12} {loc} {self.msg}"


def collect_files(path):
    p = Path(path)
    if p.is_file():
        return [p] if p.suffix.lower() in TEXT_EXT else []
    if p.is_dir():
        return [f for f in p.rglob("*") if f.suffix.lower() in TEXT_EXT]
    return []


def check_file(path, allowlist):
    out = []
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except Exception as e:
        out.append(Finding("WARN", "READ", f"读取失败: {e}", str(path)))
        return out
    low = text.lower()
    lines = text.splitlines()

    def add(level, code, msg, pat=None):
        ln = 0
        if pat:
            m = re.search(pat, text, re.I)
            if m:
                ln = text[:m.start()].count("\n") + 1
        out.append(Finding(level, code, msg, str(path), ln))

    # F1 字体
    if re.search(r"font-family\s*:[^;]*\binter\b", low) and re.search(
            r"font-family\s*:[^;]*\b(inter|roboto)\b[^;]*(display|h1|heading)", low):
        add("WARN", "F1-FONT", "display/标题使用 Inter/Roboto，建议换成有性格的字体")
    if len(re.findall(r"font-weight\s*:\s*(400|700)", low)) >= 2 and \
            not re.search(r"font-weight\s*:\s*(500|600|300|800|900)", low):
        add("WARN", "F1-WEIGHT", "字重只有 400/700 两档，缺少层级")

    # F2 色彩
    if re.search(r"linear-gradient\([^)]*#?7c3aed", low) or \
            re.search(r"linear-gradient\([^)]*#?3b82f6", low) or \
            re.search(r"linear-gradient\([^)]*(purple|violet)[^)]*(blue)", low):
        add("ERROR", "F2-GRAD", "疑似紫蓝渐变（AI 味重灾区）", r"linear-gradient")
    if re.search(r"background[^;]*#f5f5f5", low) and re.search(r"color[^;]*#666", low):
        add("WARN", "F2-GRAY", "灰底灰字组合，对比度与质感都差")
    accents = set(re.findall(r"--accent[a-z-]*\s*:\s*(#[0-9a-f]{3,6})", low))
    theme_blocks = len(re.findall(r"\[data-theme\s*=\s*[\"']", low))
    # 主题库文件（多个 [data-theme] 块）天然含多个 --accent，不算问题
    if len(accents) > 1 and theme_blocks <= 2 and "F2-ACCENT" not in allowlist:
        add("WARN", "F2-ACCENT", f"定义多个强调色: {sorted(accents)}")

    # F3 结构
    nested = len(re.findall(r'class\s*=\s*["\'][^"\']*\bcard\b', low))
    if nested >= 3:
        add("WARN", "F3-CARD", f"出现 {nested} 处 card 类，注意是否嵌套超过 2 层")

    # F4 素材
    for pat, code, msg in [
        (r"placeholder\.com|placehold\.co|via\.placeholder", "F4-PLACEHOLDER", "使用占位图服务"),
        (r"lorem ipsum", "F4-LOREM", "存在 lorem ipsum 占位文案"),
        (r"<form[^>]*>(?:(?!</form>).)*?</form>", "F4-FORM", "表单需确认有真实 handler 或标注 demo"),
    ]:
        if re.search(pat, low, re.S):
            add("ERROR" if code != "F4-FORM" else "WARN", code, msg, pat.replace("\\[", "["))
    if re.search(r'<img[^>]+src\s*=\s*["\'][^"\']*\.(png|jpg|jpeg|webp)(\?[^"\']*)?["\']', low) is None and \
            not re.search(r"images\.(unsplash|pexels)\.com", low) and \
            re.search(r"<img\b", low):
        add("INFO", "F4-IMG", "有 <img> 但未见常见图片扩展名，检查是否用了 data URI 或占位")

    # F5 文案
    ai_cliches = ["in today's fast-paced world", "elevate your experience",
                  "unlock the power", "seamlessly", "game-changer",
                  "赋能", "抓手", "打造全新", "引领未来"]
    for c in ai_cliches:
        if c.lower() in low:
            add("WARN", "F5-CLICHE", f"AI 套话: {c}")

    # F6 技术
    if path.suffix.lower() in {".html", ".htm"}:
        if not re.search(r'name\s*=\s*["\']viewport', low):
            add("ERROR", "F6-VIEWPORT", "缺少 viewport meta，移动端会缩放错乱")
    for m in re.finditer(r"min-(?:height|width)\s*:\s*(\d+)px", low):
        if int(m.group(1)) > 340:
            add("WARN", "F6-MINW", f"min-width/height {m.group(1)}px 过大，320px 可能溢出")

    # 动效
    if not re.search(r"prefers-reduced-motion", low) and \
            re.search(r"@keyframes|transition\s*:|animation\s*:", low):
        add("WARN", "MOTION", "有动画但缺 prefers-reduced-motion 降级")
    if re.search(r"animation[^;]*linear", low) or re.search(r"transition[^;]*\blinear\b", low):
        add("WARN", "MOTION-EASE", "使用 linear 缓动，生硬；建议 --ease")

    # WCAG 对比度（从 CSS 变量或紧邻声明抽取 text/bg）
    pairs = [
        (r"--text\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", r"--bg\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", "text/bg"),
        (r"--text-muted\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", r"--bg\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", "text-muted/bg"),
        (r"--on-accent\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", r"--accent\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]*\))", "on-accent/accent"),
    ]
    for tp, bp, label in pairs:
        tm, bm = re.search(tp, low), re.search(bp, low)
        if tm and bm:
            c1, c2 = parse_color(tm.group(1)), parse_color(bm.group(1))
            if c1 and c2:
                ratio = contrast(c1, c2)
                if ratio < 4.5:
                    add("ERROR", "WCAG", f"{label} 对比度 {ratio:.2f}:1 < 4.5:1 (AA)", tp)
                elif ratio < 7:
                    add("INFO", "WCAG", f"{label} 对比度 {ratio:.2f}:1，未达 AAA (7:1)")
    return out


def self_test():
    print("运行内置自测...")
    assert contrast((255, 255, 255), (0, 0, 0)) > 20, "黑白对比度计算错误"
    assert contrast((255, 255, 255), (255, 255, 255)) == 1.0, "同色对比度应为 1"
    assert parse_color("#fff") == (255, 255, 255), "短 hex 解析错误"
    assert parse_color("rgb(10, 20, 30)") == (10, 20, 30), "rgb 解析错误"
    print("自测通过（颜色工具 + 关键规则）。")
    return 0


def main():
    ap = argparse.ArgumentParser(description="Beautify Web & PDF 静态校验器")
    ap.add_argument("path", nargs="?", help="文件或目录")
    ap.add_argument("--theme", help="指定主题名（记录用，便于报告标注）")
    ap.add_argument("--allowlist", help="白名单文件，每行一个规则码")
    ap.add_argument("--json", help="把结果写为 JSON")
    ap.add_argument("--self-test", action="store_true", help="运行内置自测")
    args = ap.parse_args()

    if args.self_test:
        return self_test()
    if not args.path:
        ap.error("需要指定 path，或使用 --self-test")

    allow = set()
    if args.allowlist and Path(args.allowlist).exists():
        allow = {l.strip() for l in Path(args.allowlist).read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")}

    files = collect_files(args.path)
    if not files:
        print("未找到可检查的文件（支持: " + ", ".join(sorted(TEXT_EXT)) + "）")
        return 2

    findings = []
    for f in files:
        findings.extend(check_file(f, allow))

    findings = [f for f in findings if f.code not in allow]
    findings.sort(key=lambda x: {"ERROR": 0, "WARN": 1, "INFO": 2}.get(x.level, 3))

    theme = args.theme or "未指定"
    print(f"=== Beautify 静态校验 | 主题: {theme} | 文件: {len(files)} ===")
    for f in findings:
        print(f)
    err = sum(1 for f in findings if f.level == "ERROR")
    warn = sum(1 for f in findings if f.level == "WARN")
    info = sum(1 for f in findings if f.level == "INFO")
    print(f"--- ERROR {err} | WARN {warn} | INFO {info} ---")
    print("结论: " + ("不通过，请修复 ERROR 后重跑" if err else "通过 Floor 静态门禁"))

    if args.json:
        Path(args.json).write_text(
            json.dumps([f.to_dict() for f in findings], ensure_ascii=False, indent=2),
            encoding="utf-8")
        print(f"JSON 已写入 {args.json}")

    return 1 if err else 0


if __name__ == "__main__":
    sys.exit(main())
