#!/usr/bin/env python3
"""编译复习册：复制模板、前置 MiKTeX、两遍 XeLaTeX、日志门禁、交付校验。

前置约定：
  <project>/source/main.tex        编译入口（缺失时从模板复制）
  <project>/source/content.tex     正文（必需）
  <project>/source/review-common.sty
  <project>/source/figures/        图片

用法：
  python build_pdf.py --dir "财政学-review-20261120" --template open-loose
  python build_pdf.py --dir ... --template open --pages-limit 20 --deliver-name 复习册.pdf
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_DIR = SCRIPT_DIR.parent
TEMPLATE_DIR = SKILL_DIR / "assets" / "templates"
TEMPLATES = {
    "open-loose": "review-open-loose.tex",
    "open": "review-open.tex",
    "closed": "review-closed.tex",
    "recite": "review-recite.tex",
    "scope": "review-scope.tex",
    "examples": "review-examples.tex",
    "exam": "review-exam.tex",
    "brief": "review-brief.tex",
    "exercises": "review-exercises.tex",
    "exercises-blank": "review-exercises-blank.tex",
    "predict": "review-predict.tex",
    "predict-blank": "review-predict-blank.tex",
    "sprint": "review-sprint.tex",
    "errors": "review-errors.tex",
    "cards": "review-cards.tex",
}
MODE_BY_TEMPLATE = {"open-loose": "open", "open": "open", "closed": "closed",
                    "recite": "recite", "scope": "scope", "examples": "examples",
                    "exam": "exam", "brief": "brief", "exercises": "exercises",
                    "exercises-blank": "exercises-blank", "predict": "predict",
                    "predict-blank": "predict-blank", "sprint": "sprint",
                    "errors": "errors", "cards": "flashcards"}
DEFAULT_PAGE_LIMITS = {"recite": 18, "closed": 110, "open": 48,
                       "scope": 18, "examples": 36, "exam": 6,
                       "brief": 14, "exercises": 80, "exercises-blank": 48,
                       "predict": 24, "predict-blank": 16,
                       "sprint": 4, "errors": 30, "cards": 16}
BLANK_TEMPLATES = {"exercises-blank", "predict-blank"}
NO_BOOKMARK_TEMPLATES = {"cards", "exam", "scope"}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def source_fingerprint(source: Path) -> str:
    """用于判断目视状态是否仍对应当前源稿：只纳入 .tex/.sty/.bib 与 figures/。"""
    h = hashlib.sha256()
    for p in sorted(source.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(source).as_posix()
        if p.name in {"main.pdf", "delivery.json", "verify_report.txt"}:
            continue
        if p.suffix.lower() not in {".tex", ".sty", ".bib"} and "figures" not in p.parts:
            continue
        h.update(rel.encode("utf-8"))
        h.update(b"\0")
        h.update(p.read_bytes())
        h.update(b"\0")
    return h.hexdigest()


def find_xelatex() -> tuple[Path | None, str]:
    env_xelatex = os.environ.get("XELATEX", "").strip()
    if env_xelatex and Path(env_xelatex).exists():
        return Path(env_xelatex), "XELATEX"
    found = shutil.which("xelatex")
    if found:
        return Path(found), "PATH"
    local = os.environ.get("LOCALAPPDATA", "")
    candidates = []
    if local:
        candidates.append(Path(local) / "Programs" / "MiKTeX" / "miktex" / "bin" / "x64" / "xelatex.exe")
    candidates.append(Path("/Library/TeX/texbin/xelatex"))
    for cand in candidates:
        if cand.exists():
            return cand, "known-path"
    return None, "not-found"


def _normalized_template(text: str) -> str:
    """忽略 setcourse 的课程/模式参数与空白，判断 main.tex 是否仍为某模板。"""
    text = re.sub(r"\\setcourse\{[^{}]*\}\{[^{}]*\}", r"\\setcourse{课程名}{模式}", text)
    return re.sub(r"\s+", "", text)


def ensure_scaffold(project: Path, template: str, force_template: bool) -> tuple[Path, list[str]]:
    notes = []
    source = project / "source"
    source.mkdir(parents=True, exist_ok=True)
    (source / "figures").mkdir(exist_ok=True)
    template_path = TEMPLATE_DIR / TEMPLATES[template]
    if not template_path.exists():
        raise FileNotFoundError(f"模板不存在：{template_path}")
    main_tex = source / "main.tex"
    if force_template or not main_tex.exists():
        shutil.copyfile(template_path, main_tex)
        notes.append(f"已复制模板 {template_path.name} → source/main.tex")
    else:
        existing = main_tex.read_text(encoding="utf-8")
        if _normalized_template(existing) != _normalized_template(template_path.read_text(encoding="utf-8")):
            old_key = next((k for k, name in TEMPLATES.items() if k != template and
                            _normalized_template((TEMPLATE_DIR / name).read_text(encoding="utf-8")) == _normalized_template(existing)),
                           None)
            if old_key:
                shutil.copyfile(template_path, main_tex)
                notes.append(f"检测到未改动的旧模板 {old_key}，已切换为 {template}（setcourse 重置为模板默认）")
            else:
                notes.append(f"保留已有 main.tex（未发现模板改动）；按指定模板 {template} 参数编译；如需重置模板加 --force-template")
    for style_src in sorted(TEMPLATE_DIR.glob("*.sty")):
        style_dst = source / style_src.name
        if not style_dst.exists():
            shutil.copyfile(style_src, style_dst)
            notes.append(f"已复制 {style_src.name} → source/")
        elif style_dst.read_bytes() != style_src.read_bytes():
            shutil.copyfile(style_src, style_dst)
            notes.append(f"已更新 {style_src.name} → source/（与技能模板不一致）")
    return source, notes


def latex_escape(text: str) -> str:
    """转义课程名中的 LaTeX 特殊字符。"""
    mapping = {
        "\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$",
        "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    return "".join(mapping.get(ch, ch) for ch in text)


def infer_course(project: Path) -> str | None:
    project_yaml = project / "project.yaml"
    if project_yaml.exists():
        try:
            m = re.search(r"^course:\s*[\"']?([^\n\"']+)[\"']?\s*$",
                          project_yaml.read_text(encoding="utf-8"), re.M)
            if m and m.group(1).strip():
                return m.group(1).strip()
        except Exception:
            pass
    name = project.name
    if "-review-" in name:
        return name.split("-review-", 1)[0]
    return None


def patch_course(main_tex: Path, course: str, mode_label: str) -> None:
    """把模板里的 \\setcourse{...}{...} 替换成本次课程与模式。"""
    if not main_tex.exists():
        return
    text = main_tex.read_text(encoding="utf-8")
    pattern = re.compile(r"\\setcourse\{[^{}]*\}\{[^{}]*\}")
    replacement = f"\\setcourse{{{latex_escape(course)}}}{{{mode_label}}}"
    new_text, count = pattern.subn(lambda _m: replacement, text, count=1)
    if count:
        main_tex.write_text(new_text, encoding="utf-8")


def parse_log(log_text: str) -> dict:
    lines = log_text.splitlines()
    errors = [line.strip() for line in lines
              if line.startswith("!") or "LaTeX Error" in line
              or "Undefined control sequence" in line
              or re.search(r"(?:Package|Class) .+ Error", line)]
    missing = [line.strip() for line in lines if "Missing character" in line]
    overfull = [float(m.group(1)) for m in re.finditer(r"Overfull \\hbox \(([0-9.]+)pt too wide\)", log_text)]
    undefined_refs = [line.strip() for line in lines
                      if re.search(r"Reference .*? undefined", line)
                      or "There were undefined references" in line]
    return {
        "errors": errors,
        "missing_chars": missing,
        "overfull": overfull,
        "overfull_over_5pt": [x for x in overfull if x > 5.0],
        "undefined_refs": undefined_refs,
    }


def run_xelatex(xelatex: Path, source: Path, passes: int = 2) -> tuple[bool, str, list[str]]:
    env = os.environ.copy()
    env["PATH"] = str(xelatex.parent) + os.pathsep + env.get("PATH", "")
    env.setdefault("PYTHONUTF8", "1")
    cmd = [str(xelatex), "-interaction=nonstopmode", "-halt-on-error", "-file-line-error", "main.tex"]
    outputs = []
    ok = True
    for idx in range(passes):
        proc = subprocess.run(cmd, cwd=str(source), env=env,
                              capture_output=True, text=True,
                              encoding="utf-8", errors="replace")
        outputs.append(f"--- pass {idx + 1} (exit {proc.returncode}) ---\n{proc.stdout}\n")
        if proc.returncode != 0:
            ok = False
            break
    bundle = "\n".join(outputs)
    (source / "build_console.log").write_text(bundle, encoding="utf-8")
    return ok, bundle, outputs


def validate_deliver_name(name: str) -> str:
    """交付文件名必须是项目内单文件名，禁止路径/上级跳转。"""
    if not isinstance(name, str) or not name.strip():
        raise ValueError("交付文件名不能为空")
    if name in {".", ".."} or "/" in name or "\\" in name or Path(name).is_absolute() or Path(name).name != name:
        raise ValueError(f"交付文件名只能是不含路径的文件名：{name!r}")
    return name


def evaluate_gate(compile_ok: bool, parsed: dict, verify: dict | None,
                  pages_limit: int | None, skip_verify: bool = False) -> tuple[bool, list[str]]:
    """汇总编译/机检门禁；--skip-verify 仅调试，不计通过、不交付。"""
    reasons: list[str] = []
    if not compile_ok:
        reasons.append("编译失败或 PDF 未生成")
    if parsed.get("errors"):
        reasons.append(f"编译错误 {len(parsed['errors'])} 条")
    if parsed.get("missing_chars"):
        reasons.append(f"缺字 {len(parsed['missing_chars'])} 处")
    if parsed.get("overfull_over_5pt"):
        reasons.append(f"溢出 >5pt {len(parsed['overfull_over_5pt'])} 处")
    if parsed.get("undefined_refs"):
        reasons.append(f"未定义引用 {len(parsed['undefined_refs'])} 处")
    if verify and verify.get("pages") and pages_limit and verify["pages"] > pages_limit:
        reasons.append(f"页数 {verify['pages']} 超过上限 {pages_limit}")
    if verify and not verify.get("pass"):
        reasons.extend(verify.get("reasons", []))
    if skip_verify:
        reasons.append("--skip-verify 仅用于调试，跳过 PDF 机检时不允许交付")
    passed = not reasons and compile_ok and not skip_verify
    return passed, reasons


def main() -> int:
    parser = argparse.ArgumentParser(description="编译期末复习册 PDF")
    parser.add_argument("--dir", required=True, help="项目目录（含 source/）")
    parser.add_argument("--template", choices=sorted(TEMPLATES), default="recite")
    parser.add_argument("--force-template", action="store_true", help="覆盖 source/main.tex")
    parser.add_argument("--deliver-name", default=None, help="交付文件名；缺省 exam 自动命名，其余为 复习册.pdf")
    parser.add_argument("--course", default=None, help="课程名（写入页眉与 PDF 标题）")
    parser.add_argument("--mode-label", default=None, help="页眉模式文字；缺省按模板自动生成")
    parser.add_argument("--pages-limit", type=int, default=None, help="页数上限；缺省按模板预算（exam 6，open-loose 不限）")
    parser.add_argument("--skip-verify", action="store_true",
                        help="仅调试编译；不跑 PDF 机检且不复制交付文件（不计通过）")
    args = parser.parse_args()

    project = Path(args.dir).expanduser().resolve()
    project.mkdir(parents=True, exist_ok=True)
    try:
        source, notes = ensure_scaffold(project, args.template, args.force_template)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    for note in notes:
        print(f"[scaffold] {note}")

    content = source / "content.tex"
    main_text = (source / "main.tex").read_text(encoding="utf-8", errors="replace")
    needs_content = bool(re.search(r"\\input\s*\{content(?:\.tex)?\}", main_text))
    if needs_content and not content.exists():
        print(f"[ERROR] 缺少正文：{content}\n先写入 content.tex（可先放 2 页样张），再编译。")
        return 2

    course = args.course or infer_course(project)
    mode_label = args.mode_label or {
        "recite": "背诵速记版", "closed": "整体资料详解", "open": "开卷版",
        "open-loose": "开卷版", "scope": "范围版", "examples": "例题册",
        "exam": "试卷解答 · 考场版", "brief": "核心考点精简册",
        "exercises": "习题整理 · 答案详解版", "exercises-blank": "习题整理 · 无答案版",
        "predict": "预测练习 · 含答案与解析", "predict-blank": "预测练习 · 题面版",
        "sprint": "考前速查 · 冲刺册", "errors": "错题回访册",
        "cards": "闪卡打印版",
    }.get(args.template, "复习版")
    if args.deliver_name is None:
        stamp = datetime.now().strftime("%Y%m%d")
        auto_names = {
            "exam": f"{course or '课程'}_试卷解答_考场版_{stamp}.pdf",
            "brief": f"{course or '课程'}_核心考点精简册_{stamp}.pdf",
            "exercises": f"{course or '课程'}_习题整理_答案详解版_{stamp}.pdf",
            "exercises-blank": f"{course or '课程'}_习题整理_无答案版_{stamp}.pdf",
            "predict": f"{course or '课程'}_预测练习_含答案与解析_{stamp}.pdf",
            "predict-blank": f"{course or '课程'}_预测练习_题面版_{stamp}.pdf",
            "sprint": f"{course or '课程'}_考前速查_{stamp}.pdf",
            "errors": f"{course or '课程'}_错题回访册_{stamp}.pdf",
            "cards": f"{course or '课程'}_闪卡打印版_{stamp}.pdf",
        }
        args.deliver_name = auto_names.get(args.template, "复习册.pdf")
    try:
        args.deliver_name = validate_deliver_name(args.deliver_name)
    except ValueError as exc:
        print(f"[ERROR] {exc}")
        return 2
    if args.pages_limit is None and args.template in DEFAULT_PAGE_LIMITS:
        args.pages_limit = DEFAULT_PAGE_LIMITS[args.template]
    if course:
        patch_course(source / "main.tex", course, mode_label)
        print(f"[info] course={course} mode={mode_label}")
    src_fp = source_fingerprint(source)

    xelatex, xelatex_src = find_xelatex()
    if xelatex is None:
        print("[ERROR] 找不到 xelatex。请安装 MiKTeX，或把 MiKTeX bin 目录加入 PATH。")
        return 2
    print(f"[info] xelatex: {xelatex} ({xelatex_src})")

    ok, console, _ = run_xelatex(xelatex, source, passes=2)
    log_path = source / "main.log"
    log_text = log_path.read_text(encoding="utf-8", errors="replace") if log_path.exists() else ""
    parsed = parse_log(log_text)
    pdf_path = source / "main.pdf"

    compile_ok = ok and pdf_path.exists()
    print(f"[compile] exit_ok={ok} pdf_exists={pdf_path.exists()}")
    print(f"[compile] errors={len(parsed['errors'])} missing_chars={len(parsed['missing_chars'])} "
          f"overfull>5pt={len(parsed['overfull_over_5pt'])} undefined_refs={len(parsed['undefined_refs'])}")
    for line in parsed["errors"][:5]:
        print("  " + line)

    verify = None
    if not args.skip_verify and compile_ok:
        sys.path.insert(0, str(SCRIPT_DIR))
        try:
            from verify_pdf import run_checks, format_report  # type: ignore
            verify = run_checks(pdf_path, source,
                                palette="bw" if args.template == "scope" else "auto",
                                blank=args.template in BLANK_TEMPLATES,
                                design=True,
                                bookmarks_required=args.template not in NO_BOOKMARK_TEMPLATES)
            report_text = format_report(verify)
        except Exception as exc:  # noqa: BLE001
            verify = {"pass": False, "reasons": [f"机检脚本失败：{exc}"], "pages": None}
            report_text = f"=== Review Booklet Verify Report ===\n机检脚本失败：{exc}\nOVERALL FAIL\n"

    passed, reasons = evaluate_gate(compile_ok, parsed, verify, args.pages_limit,
                                    skip_verify=args.skip_verify)

    deliver = project / args.deliver_name
    digest = ""
    previous_deliverable = None
    if (project / "delivery.json").exists():
        try:
            previous_deliverable = (json.loads((project / "delivery.json").read_text(encoding="utf-8")) or {}).get("deliverable")
        except Exception:
            previous_deliverable = None
    if compile_ok and passed:
        shutil.copyfile(pdf_path, deliver)
        digest = sha256(deliver)
        if sha256(pdf_path) != digest:
            reasons.append("交付文件与编译产物 sha256 不一致")
            passed = False
            deliver.unlink(missing_ok=True)
            digest = ""
    elif compile_ok:
        print("[delivery] 机检未通过：不复制交付文件，查看 source/main.pdf。")

    visual_review = "not-run"
    stranger_test = "not-run"
    fresh_eyes = "not-run"
    delivery_path = project / "delivery.json"
    if delivery_path.exists():
        try:
            old = json.loads(delivery_path.read_text(encoding="utf-8"))
            if passed and old.get("source_fingerprint") == src_fp:
                visual_review = old.get("visual_review", visual_review)
                stranger_test = old.get("stranger_test", stranger_test)
                fresh_eyes = old.get("fresh_eyes", fresh_eyes)
        except Exception:
            pass

    page_count = (verify or {}).get("pages")
    delivery = {
        "course": course or project.name,
        "date": datetime.now().strftime("%Y-%m-%d"),
        "mode": MODE_BY_TEMPLATE.get(args.template, "open"),
        "template": args.template,
        "answer_variant": "blank" if args.template in BLANK_TEMPLATES else "answers",
        "pages": page_count,
        "source_fingerprint": src_fp,
        "source_files_modified": False,
        "deliverable": args.deliver_name if passed and digest else None,
        "sha256": digest,
        "machine_checks": {
            "compile": "pass" if compile_ok else "fail",
            "compile_errors": len(parsed["errors"]),
            "missing_chars": len(parsed["missing_chars"]),
            "overfull_over_5pt": len(parsed["overfull_over_5pt"]),
            "undefined_refs": len(parsed["undefined_refs"]),
            "pdf": (verify or {}).get("pass", "not-run"),
        },
        "visual_review": visual_review,
        "stranger_test": stranger_test,
        "fresh_eyes": fresh_eyes,
        "derived": [],
        "notes": notes,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
    }
    delivery_path.write_text(json.dumps(delivery, ensure_ascii=False, indent=2), encoding="utf-8")

    header = [
        "=== Review Booklet Verify Report ===",
        f"project: {project.name}",
        f"template: {args.template}",
        f"compile_errors: {len(parsed['errors'])}",
        f"missing_chars: {len(parsed['missing_chars'])}",
        f"overfull_over_5pt: {len(parsed['overfull_over_5pt'])}",
        f"undefined_ref_warnings: {len(parsed['undefined_refs'])}",
        f"sha256: {digest or '(no pdf)'}",
    ]
    if verify:
        body = report_text.splitlines()[1:]
        body = [line for line in body if not line.startswith("OVERALL ")]
    else:
        body = [f"pdf_checks: skipped ({'; '.join(reasons) or 'skip-verify'})"]
    report = "\n".join(header + body)
    if reasons:
        report += "\nFAILURES:\n" + "\n".join(f"- {r}" for r in reasons)
    report += "\n" + ("OVERALL PASS" if passed else "OVERALL FAIL") + "\n"
    (project / "verify_report.txt").write_text(report, encoding="utf-8")
    print(report)
    print(f"[delivery] {deliver if passed and digest else ('验机未通过，未交付；见 source/main.pdf' if compile_ok else '未生成')}")
    if not passed and previous_deliverable:
        print(f"[warn] 上一次交付文件仍在项目根目录（{previous_deliverable}），但已被本次构建标记失效；请勿按旧 PDF 交付。")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())