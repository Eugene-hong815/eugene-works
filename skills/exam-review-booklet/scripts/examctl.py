#!/usr/bin/env python3
"""exam-review-booklet 统一入口：初始化、体检、蓝图、检查、构建、验收、闪卡。

用法：
  python examctl.py doctor
  python examctl.py init --dir "国际税收-20261226" --course "国际税收" --modes sprint,recite,exercises,predict
  python examctl.py status --dir "国际税收-20261226"
  python examctl.py blueprint outline --file blueprint.tsv --course "国际税收" --out outline.md
  python examctl.py lint --dir "国际税收-20261226"
  python examctl.py build --dir <册目录> --template sprint --course "国际税收"
  python examctl.py accept --dir <册目录>
  python examctl.py sync-blank --dir "国际税收-20261226"
  python examctl.py build-all --dir "国际税收-20261226"
  python examctl.py accept-all --dir "国际税收-20261226"
  python examctl.py audit --dir "国际税收-20261226"
  python examctl.py flashcards --input cards.tsv --out <册目录> --course "国际税收"
  python examctl.py guide
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from datetime import date
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)

SCRIPT_DIR = Path(__file__).resolve().parent
SKILL_DIR = SCRIPT_DIR.parent
TEMPLATE_DIR = SKILL_DIR / "assets" / "templates"
VERSION = "1.3.0"

MODE_TEMPLATE = {
    "recite": "recite", "closed": "closed", "brief": "brief", "sprint": "sprint",
    "open": "open", "open-loose": "open-loose", "examples": "examples",
    "scope": "scope", "exam": "exam", "exercises": "exercises",
    "exercises-blank": "exercises-blank", "predict": "predict",
    "predict-blank": "predict-blank", "errors": "errors", "flashcards": "cards",
}
QA_MODES = {"exercises", "exercises-blank", "predict", "predict-blank"}
NO_BLUEPRINT = {"exam", "scope", "errors", "flashcards"}
BLUEPRINT_HEADER = ["id", "chapter", "topic", "tier", "evidence", "exam_signal",
                    "key_terms", "misconception", "outputs", "source_loc"]
QUESTION_HEADER = ["id", "type", "stem_key", "answer_key", "status"]
CARDS_HEADER = ["id", "front", "back", "tags", "source"]
TEMPLATE_LABEL = {
    "recite": "背诵速记版", "closed": "整体资料详解", "brief": "核心考点精简册",
    "sprint": "考前速查·冲刺册", "open": "开卷速查", "open-loose": "开卷速查（宽松）",
    "examples": "例题册", "scope": "范围版", "exam": "考场答案版",
    "exercises": "习题整理·答案详解版", "exercises-blank": "习题整理·无答案版",
    "predict": "预测练习·含答案解析", "predict-blank": "预测练习·题面版",
    "errors": "错题回访册", "flashcards": "闪卡（Anki + 打印）",
}


def _yaml_load(path: Path) -> dict:
    if not path.exists():
        return {}
    try:
        import yaml  # type: ignore
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        data = {}
        for line in path.read_text(encoding="utf-8").splitlines():
            if ":" in line and not line.lstrip().startswith("#"):
                k, v = line.split(":", 1)
                data[k.strip()] = v.strip().strip("\"'")
        return data


def _q(value: str) -> str:
    return json.dumps(str(value), ensure_ascii=False)


def _write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


def _header_tsv(header: list[str], comment: str = "") -> str:
    lines = []
    if comment:
        for ln in comment.strip().splitlines():
            lines.append("# " + ln)
    lines.append("\t".join(header))
    return "\n".join(lines) + "\n"


def _template_files() -> list[str]:
    return sorted(p.name for p in TEMPLATE_DIR.glob("review-*.tex"))


def cmd_doctor(args: argparse.Namespace) -> int:
    import importlib.util
    report = {"python": sys.version.split()[0], "skill_dir": str(SKILL_DIR),
              "checks": [], "warnings": [], "pass": True}
    def add(name: str, ok: bool, detail: str, required: bool = True) -> None:
        report["checks"].append({"name": name, "ok": bool(ok), "detail": detail,
                                 "required": required})
        if not ok:
            if required:
                report["pass"] = False
            else:
                report["warnings"].append(f"{name}: {detail}")

    py_ok = sys.version_info >= (3, 10)
    add("python>=3.10", py_ok, report["python"])
    for mod, required in (("yaml", True), ("fitz", True), ("numpy", True),
                          ("PIL", False), ("pptx", False), ("pymupdf", False)):
        found = importlib.util.find_spec(mod) is not None
        detail = "已安装" if found else "未安装"
        # fitz 与 pymupdf 任一即可
        if mod == "fitz" and not found and importlib.util.find_spec("pymupdf") is not None:
            found = True
            detail = "pymupdf 已安装"
        if mod in ("fitz", "pymupdf") and importlib.util.find_spec("fitz") is not None:
            found = True
            detail = "fitz 已安装"
        if mod == "fitz" and found:
            add("PyMuPDF", True, detail)
        elif mod != "pymupdf" and mod != "fitz":
            add(mod, found, detail, required=required)
    try:
        import build_pdf
        xelatex, how = build_pdf.find_xelatex()
    except Exception as exc:  # noqa: BLE001
        xelatex, how = None, str(exc)
    add("xelatex", bool(xelatex), f"{xelatex} ({how})" if xelatex else how)
    templates = _template_files()
    add("templates", len(templates) >= 12, f"{len(templates)} 个模板")
    profile = SKILL_DIR / "assets" / "profile.yaml"
    pdata = _yaml_load(profile)
    add("profile.yaml", bool(pdata.get("version")), f"version={pdata.get('version', '?')}")
    try:
        import ppt_convert
        soffice = ppt_convert.find_soffice()
    except Exception:
        soffice = None
    add("LibreOffice(旧版ppt/渲染)", bool(soffice), str(soffice) if soffice else "未找到（仅旧版 .ppt 与渲染需要）",
        required=False)
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print("=== exam-review-booklet doctor ===")
        for c in report["checks"]:
            mark = "OK  " if c["ok"] else ("WARN" if not c["required"] else "FAIL")
            print(f"  [{mark}] {c['name']}: {c['detail']}")
        print("OVERALL PASS" if report["pass"] else "OVERALL FAIL")
    return 0 if report["pass"] else 1


def _init_one(root: Path, course: str, mode: str, today: str, force: bool,
              shared_blueprint: bool = False) -> tuple[Path, list[str]]:
    template = MODE_TEMPLATE[mode]
    notes: list[str] = []
    source = root / "source"
    (source / "figures").mkdir(parents=True, exist_ok=True)
    meta = {
        "skill": "exam-review-booklet", "version": VERSION, "course": course,
        "date": today, "mode": mode, "template": template,
        "blueprint": "../blueprint.tsv" if shared_blueprint else "blueprint.tsv",
    }
    if force or not (root / "project.yaml").exists():
        _write_text(root / "project.yaml",
                    "\n".join(f"{k}: {_q(v) if isinstance(v, str) else v}" for k, v in meta.items()) + "\n")
    if not shared_blueprint:
        bp = root / "blueprint.tsv"
        if force or not bp.exists():
            _write_text(bp, _header_tsv(BLUEPRINT_HEADER,
                        "学习蓝图：一知识点一行；tier=must/understand/basic；evidence=Explicit/Observed/Inferred；\n"
                        "key_terms 用 | 分隔；outputs 写目标形态（recite,closed,brief,sprint,exercises,predict 等）；\n"
                        "exam_signal 写证据或“材料未覆盖”，禁止写必考/高频/押题。\n"
                        "填完后运行：examctl blueprint validate --file blueprint.tsv"))
            notes.append("blueprint.tsv 表头已建立")
    if mode in {"exercises", "exercises-blank", "predict", "predict-blank"}:
        q = root / "questions.tsv"
        if force or not q.exists():
            _write_text(q, _header_tsv(QUESTION_HEADER,
                        "习题/预测覆盖账本：stem_key 与 answer_key 用 | 分隔；status=done 才算完成。"))
            notes.append("questions.tsv 表头已建立")
    if mode == "flashcards":
        c = root / "cards.tsv"
        if force or not c.exists():
            _write_text(c, _header_tsv(CARDS_HEADER,
                        "闪卡源：一卡一问；front 为问题/挖空，back 为答案；tags 用逗号或空格；source 写课件页码。"))
            notes.append("cards.tsv 表头已建立")
    return root, notes


def cmd_init(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    existing_meta = _yaml_load(root / "project.yaml") if (root / "project.yaml").exists() else {}
    existing_modes = existing_meta.get("modes")
    existing_modes = existing_modes if isinstance(existing_modes, list) else []
    single_layout = ""
    if existing_meta.get("mode") and not existing_modes:
        single_layout = str(existing_meta["mode"])
    elif (len(existing_modes) == 1 and (root / "source").is_dir()
          and not (root / str(existing_modes[0])).is_dir()):
        single_layout = str(existing_modes[0])
    modes = [m.strip() for m in args.modes.split(",") if m.strip()]
    bad = [m for m in modes if m not in MODE_TEMPLATE]
    if bad:
        print("[ERROR] 未知形态：" + "、".join(bad))
        print("可用形态：" + ", ".join(MODE_TEMPLATE))
        return 2
    if single_layout:
        if len(modes) != 1 or modes[0] != single_layout:
            print(f"[ERROR] {root} 是单形态项目（{single_layout}），不能在根目录直接改建为多形态或切换形态。")
            print("请另建项目目录做多形态；或在空目录用 examctl init --modes ... 初始化多形态项目。")
            return 2
    elif existing_modes:
        merged = list(existing_modes)
        for m in modes:
            if m not in merged:
                merged.append(m)
        modes = merged
    course = args.course or existing_meta.get("course") or root.name
    today = args.date or existing_meta.get("date") or date.today().isoformat()
    root.mkdir(parents=True, exist_ok=True)
    print(f"=== examctl init · {course} ===")
    if len(modes) == 1:
        mode = modes[0]
        build_dir, notes = _init_one(root, course, mode, today, args.force)
        # 单形态把 project.yaml 补全为多形态可读格式
        meta = {
            "skill": "exam-review-booklet", "version": VERSION, "course": course,
            "date": today, "modes": [mode], "primary_mode": mode,
            "blueprint": "blueprint.tsv", "template": MODE_TEMPLATE[mode],
        }
        _write_text(root / "project.yaml",
                    "\n".join(f"{k}: {_q(v) if isinstance(v, str) else v}" for k, v in meta.items()) + "\n")
        print(f"  项目根：{root}")
        print(f"  形态：{mode}（{TEMPLATE_LABEL.get(MODE_TEMPLATE[mode], MODE_TEMPLATE[mode])}）")
        for n in notes:
            print(f"  - {n}")
        print("\n下一步：")
        print(f"  1. 填 {root / 'blueprint.tsv'}（并可先运行 blueprint 校验）")
        print(f"  2. 写 {root / 'source' / 'content.tex'}（可先用 2 页样张）")
        print(f"  3. examctl build --dir \"{root}\" --template {MODE_TEMPLATE[mode]} --course \"{course}\"")
        print(f"  4. examctl accept --dir \"{root}\"")
    else:
        root_meta = {"skill": "exam-review-booklet", "version": VERSION, "course": course,
                     "date": today, "modes": modes, "primary_mode": modes[0],
                     "blueprint": "blueprint.tsv"}
        _write_text(root / "project.yaml",
                    "\n".join(f"{k}: {_q(v) if isinstance(v, str) else v}" for k, v in root_meta.items()) + "\n")
        bp = root / "blueprint.tsv"
        if args.force or not bp.exists():
            _write_text(bp, _header_tsv(BLUEPRINT_HEADER,
                        "学习蓝图：一知识点一行；tier=must/understand/basic；evidence=Explicit/Observed/Inferred；\n"
                        "key_terms 用 | 分隔；outputs 写目标形态（逗号分隔）；exam_signal 写证据或“材料未覆盖”。"))
        print(f"  母项目：{root}")
        print(f"  形态：{', '.join(modes)}")
        print("  - blueprint.tsv 表头已建立")
        for mode in modes:
            sub = root / mode
            had_meta = (sub / "project.yaml").exists()
            _, notes = _init_one(sub, course, mode, today, args.force, shared_blueprint=True)
            # 子目录标记父项目以发现母蓝图；已有子项目在非 force 时保留原元数据
            if args.force or not had_meta:
                meta = {"skill": "exam-review-booklet", "version": VERSION, "course": course,
                        "date": today, "mode": mode, "template": MODE_TEMPLATE[mode],
                        "parent_project": "..", "blueprint": "../blueprint.tsv"}
                _write_text(sub / "project.yaml",
                            "\n".join(f"{k}: {_q(v) if isinstance(v, str) else v}" for k, v in meta.items()) + "\n")
            print(f"  - {mode}/（模板 {MODE_TEMPLATE[mode]}）"
                  + ("（已有，保留）" if had_meta and not args.force else "")
                  + (f"：{'；'.join(notes)}" if notes else ""))
        print("\n下一步：填母项目 blueprint.tsv；各形态在各自子目录写 source/content.tex；")
        print(f"  examctl sync-blank --dir \"{root}\"  # 答案版正文/题单同步到空版")
        print(f"  examctl build-all --dir \"{root}\"   # 批量构建已写内容形态")
        print(f"  examctl accept-all --dir \"{root}\"  # 批量验收（自动读取母项目蓝图）")
        print("单个形态仍可用 examctl build/accept --dir \"<子目录>\"。")
    return 0


def _find_build_dirs(root: Path) -> list[Path]:
    pj = root / "project.yaml"
    meta = _yaml_load(pj) if pj.exists() else {}
    modes = meta.get("modes")
    if isinstance(modes, list) and len(modes) > 1:
        return [root / m for m in modes if (root / m).is_dir()]
    if (root / "source").is_dir() or (root / "delivery.json").exists():
        return [root]
    subs = [p for p in sorted(root.iterdir()) if p.is_dir() and (p / "source").is_dir()]
    return subs or [root]


def _dir_status(root: Path) -> dict:
    meta = _yaml_load(root / "project.yaml")
    mode = meta.get("mode") or "?"
    template = meta.get("template") or MODE_TEMPLATE.get(str(mode), "")
    info: dict = {"dir": str(root), "mode": mode, "template": template}
    bp = root / "blueprint.tsv"
    if not bp.exists() and (root.parent / "blueprint.tsv").exists():
        bp = root.parent / "blueprint.tsv"
    if bp.exists() and mode not in NO_BLUEPRINT:
        try:
            import blueprint
            v = blueprint.validate(bp)
            info["blueprint"] = {"path": str(bp), "rows": v.get("rows"), "pass": v.get("pass"),
                                 "problems": len(v.get("problems", []))}
        except Exception as exc:  # noqa: BLE001
            info["blueprint"] = {"path": str(bp), "error": str(exc)}
    for name in ("questions.tsv", "exam_questions.tsv", "scope.tsv", "cards.tsv"):
        f = root / name
        if f.exists():
            lines = [ln for ln in f.read_text(encoding="utf-8-sig").splitlines()
                     if ln.strip() and not ln.lstrip().startswith("#")]
            info[name] = max(0, len(lines) - 1)
    content = root / "source" / "content.tex"
    info["content_tex"] = content.exists()
    if content.exists():
        info["content_chars"] = len(content.read_text(encoding="utf-8", errors="replace"))
    pm = root / "pipeline_manifest.json"
    if pm.exists():
        try:
            pdata = json.loads(pm.read_text(encoding="utf-8"))
            info["pipeline"] = {"failed": pdata.get("failed"),
                                "stages": len(pdata.get("stages") or [])}
        except Exception:
            pass
    dj = root / "delivery.json"
    import build_pdf
    content_dir = root / "source"
    cur_fp = build_pdf.source_fingerprint(content_dir) if content_dir.is_dir() else ""
    delivery_gen = ""
    delivery_fp = ""
    if dj.exists():
        try:
            d = json.loads(dj.read_text(encoding="utf-8"))
            pdf = root / str(d.get("deliverable") or "")
            delivery_gen = str(d.get("generated_at") or "")
            delivery_fp = str(d.get("source_fingerprint") or "")
            fresh = bool(delivery_fp) and delivery_fp == cur_fp and pdf.exists()
            info["delivery"] = {"template": d.get("template"), "pages": d.get("pages"),
                                "pdf_exists": bool(d.get("deliverable")) and pdf.exists(),
                                "fresh": fresh,
                                "visual_review": d.get("visual_review"),
                                "sha256": (d.get("sha256") or "")[:12]}
        except Exception:
            info["delivery"] = {"error": "delivery.json 无法解析"}
    aj = root / "acceptance" / "acceptance.json"
    if aj.exists():
        try:
            a = json.loads(aj.read_text(encoding="utf-8"))
            acc_fp = str(a.get("source_fingerprint") or "")
            legacy = not bool(acc_fp)
            stale = False
            if not legacy:
                stale = acc_fp != cur_fp
            else:
                acc_gen = str(a.get("generated_at") or "")
                stale = bool(delivery_gen and acc_gen and acc_gen < delivery_gen)
            info["acceptance"] = {"pass": a.get("pass"), "failed": a.get("failed_checks", []),
                                  "fresh": (not stale) if not legacy else None,
                                  "legacy": legacy}
        except Exception:
            info["acceptance"] = {"error": "acceptance.json 无法解析"}
    return info


def cmd_status(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    if not root.exists():
        print(f"[ERROR] 目录不存在：{root}")
        return 2
    root_meta = _yaml_load(root / "project.yaml") if (root / "project.yaml").exists() else {}
    dirs = _find_build_dirs(root)
    rows = [_dir_status(d) for d in dirs]
    payload = {"project": str(root), "course": root_meta.get("course"), "dirs": rows}
    if args.json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0
    print(f"=== examctl status · {root_meta.get('course') or root.name} ===")
    if root_meta.get("modes"):
        print(f"modes: {', '.join(root_meta['modes'])}")
    for r in rows:
        print(f"\n[{r['mode']}] {r['dir']}")
        if "blueprint" in r:
            b = r["blueprint"]
            print(f"  blueprint: {b.get('rows', '?')} 条  pass={b.get('pass', 'error')}")
        for key in ("questions.tsv", "exam_questions.tsv", "scope.tsv", "cards.tsv"):
            if key in r:
                print(f"  {key}: {r[key]} 条")
        print(f"  content.tex: {'已写' if r.get('content_tex') else '未写'}"
              + (f"（{r.get('content_chars')} 字符）" if r.get("content_tex") else ""))
        if "pipeline" in r:
            print(f"  pipeline: stages={r['pipeline'].get('stages')} failed={r['pipeline'].get('failed')}")
        if "delivery" in r:
            d = r["delivery"]
            if "error" in d:
                print(f"  delivery: {d['error']}")
            else:
                fresh_txt = "当前" if d.get("fresh") else "已过期"
                print(f"  delivery: {d.get('template')} {d.get('pages')}页 PDF={'有' if d.get('pdf_exists') else '无'} "
                      f"源稿={fresh_txt} visual={d.get('visual_review')} sha={d.get('sha256')}")
        if "acceptance" in r:
            a = r["acceptance"]
            if "error" in a:
                print(f"  acceptance: {a['error']}")
            else:
                if a.get("legacy"):
                    fresh_txt = "旧版验收（无源稿指纹）"
                else:
                    fresh_txt = "当前" if a.get("fresh") else "已过期"
                print(f"  acceptance: pass={a.get('pass')} failed={a.get('failed')} 状态={fresh_txt}")
    return 0


def _dispatch(script: str, argv: list[str]) -> int:
    cmd = [sys.executable, str(SCRIPT_DIR / script), *argv]
    env = os.environ.copy()
    env.setdefault("PYTHONUTF8", "1")
    return subprocess.run(cmd, env=env).returncode


def cmd_lint(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    source = root / "source"
    if not source.is_dir():
        # 多形态母项目：对所有子目录分别 lint
        dirs = [d for d in _find_build_dirs(root) if (d / "source").is_dir()]
        if not dirs:
            print(f"[ERROR] 找不到 source/：{root}")
            return 2
        rc = 0
        for d in dirs:
            ns = argparse.Namespace(**vars(args)); ns.dir = str(d)
            rc = max(rc, cmd_lint(ns))
        return rc
    meta = _yaml_load(root / "project.yaml")
    template = args.template or meta.get("template") or "recite"
    mode = args.mode
    if mode == "auto":
        mode = {"cards": "flashcards"}.get(template, template)
    import scan_text
    import answer_lint
    import blueprint
    print(f"=== examctl lint · {root.name} [{mode}] ===")
    banned = scan_text.read_banned_from_profile(Path(scan_text.DEFAULT_PROFILE)) or scan_text.DEFAULT_BANNED
    scan_mode = "open" if mode == "open-loose" else mode
    if scan_mode not in ("recite", "closed", "open", "scope", "examples", "exam", "brief",
                         "exercises", "exercises-blank", "predict", "predict-blank",
                         "sprint", "errors", "flashcards"):
        scan_mode = "auto"
    sres = scan_text.scan(source, banned, mode=scan_mode)
    print(f"  [scan_text] {'PASS' if sres['pass'] else 'FAIL'}  "
          f"banned={len(sres['banned_words'])} quotes={len(sres['straight_quotes'])} "
          f"dash={len(sres['long_dash'])}")
    ok = sres["pass"]
    if mode in QA_MODES:
        ares = answer_lint.lint_dir(source, mode)
        print(f"  [answer_lint] {'PASS' if ares['pass'] else 'FAIL'}  "
              f"questions={ares['questions']} errors={len(ares['errors'])} warnings={len(ares['warnings'])}")
        for e in ares["errors"][:8]:
            print(f"    - {e['id']}: {e['message']}")
        ok = ok and ares["pass"]
    bp = Path(args.blueprint).expanduser().resolve() if args.blueprint else (
        root / "blueprint.tsv" if (root / "blueprint.tsv").exists()
        else (root.parent / "blueprint.tsv" if (root.parent / "project.yaml").exists() else None))
    if bp and bp.exists() and mode not in NO_BLUEPRINT:
        bres = blueprint.check_text(bp, source, mode=mode)
        print(f"  [blueprint] {'PASS' if bres['pass'] else 'FAIL'}  "
              f"covered={bres['covered']}/{bres['total']} missing={len(bres['missing'])}")
        for p in bres.get("problems", [])[:6]:
            print(f"    - {p}")
        ok = ok and bres["pass"]
    elif mode not in NO_BLUEPRINT and not bp:
        print("  [blueprint] 未提供 blueprint.tsv（建议先用 blueprint validate 建立）")
    print("OVERALL PASS" if ok else "OVERALL FAIL")
    return 0 if ok else 1


def _collect_build_targets(root: Path) -> list[dict]:
    root_meta = _yaml_load(root / "project.yaml") if (root / "project.yaml").exists() else {}
    rows: list[dict] = []
    for d in _find_build_dirs(root):
        meta = _yaml_load(d / "project.yaml") if (d / "project.yaml").exists() else {}
        mode = meta.get("mode") or root_meta.get("mode") or d.name
        template = meta.get("template") or root_meta.get("template") or MODE_TEMPLATE.get(str(mode), "")
        course = meta.get("course") or root_meta.get("course") or root.name
        src = d / "source"
        rows.append({
            "dir": str(d), "mode": str(mode), "template": str(template),
            "course": str(course),
            "has_source": (src / "content.tex").exists() or (src / "main.tex").exists(),
            "has_delivery": (d / "delivery.json").exists(),
        })
    return rows


def cmd_build_all(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    if not root.exists():
        print(f"[ERROR] 目录不存在：{root}")
        return 2
    targets = _collect_build_targets(root)
    if not targets:
        print(f"[ERROR] 未发现可构建的子目录：{root}")
        return 2
    print(f"=== examctl build-all · {root}（{len(targets)} 个形态）===")
    built: list[str] = []
    skipped: list[str] = []
    failed: list[str] = []
    for t in targets:
        mode = t["mode"]
        if not t["template"]:
            print(f"[{mode}] 缺少模板映射，跳过。")
            skipped.append(mode)
            continue
        if not t["has_source"]:
            print(f"[{mode}] 跳过：尚未写 source/content.tex。")
            skipped.append(mode)
            continue
        course = args.course or t["course"]
        argv = ["--dir", t["dir"], "--template", t["template"], "--course", course]
        print(f"[{mode}] 构建：{t['dir']}（模板 {t['template']}）")
        if args.dry_run:
            print("  dry-run: " + " ".join(["build_pdf.py", *argv]))
            continue
        rc = _dispatch("build_pdf.py", argv)
        if rc == 0:
            built.append(mode)
        else:
            failed.append(mode)
    if args.dry_run:
        print(f"dry-run：{len(targets)} 个目标，{len(skipped)} 个跳过。")
        return 0
    print(f"\nsummary: built={len(built)} skipped={len(skipped)} failed={len(failed)}")
    if failed:
        print("failed: " + ", ".join(failed))
    if not built and not failed:
        print("没有任何形态被构建（请先写 source/content.tex）。")
        return 1
    return 1 if failed else 0


def cmd_accept_all(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    if not root.exists():
        print(f"[ERROR] 目录不存在：{root}")
        return 2
    targets = [t for t in _collect_build_targets(root) if t["has_delivery"]]
    if not targets:
        print(f"[ERROR] 未发现已构建形态的 delivery.json：{root}")
        print("请先运行 examctl build-all --dir <项目根>。")
        return 2
    print(f"=== examctl accept-all · {root}（{len(targets)} 个已构建形态）===")
    passed: list[str] = []
    failed: list[str] = []
    for t in targets:
        argv = ["--dir", t["dir"]]
        if args.require_human:
            argv.append("--require-human")
        print(f"[{t['mode']}] 验收：{t['dir']}")
        rc = _dispatch("accept.py", argv)
        if rc == 0:
            passed.append(t["mode"])
        else:
            failed.append(t["mode"])
    print(f"\nsummary: passed={len(passed)} failed={len(failed)}")
    if failed:
        print("failed: " + ", ".join(failed))
    return 1 if failed else 0


def cmd_sync_blank(args: argparse.Namespace) -> int:
    root = Path(args.dir).expanduser().resolve()
    if not root.exists():
        print(f"[ERROR] 目录不存在：{root}")
        return 2
    pairs = {
        "exercises": ("exercises", "exercises-blank"),
        "predict": ("predict", "predict-blank"),
    }
    names = list(pairs) if args.pair == "all" else [args.pair]
    found = False
    changed = 0
    for name in names:
        ans_name, blank_name = pairs[name]
        ans_dir, blank_dir = root / ans_name, root / blank_name
        if not ans_dir.is_dir() or not blank_dir.is_dir():
            continue
        found = True
        for rel in ("source/content.tex", "questions.tsv"):
            src = ans_dir / rel
            dst = blank_dir / rel
            if not src.exists():
                continue
            new = src.read_bytes()
            old = dst.read_bytes() if dst.exists() else None
            if old == new:
                print(f"[{name}] 已一致：{rel}")
                continue
            if args.dry_run:
                print(f"[{name}] 将同步：{rel}（{ans_name} → {blank_name}）")
                continue
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(new)
            changed += 1
            print(f"[{name}] 已同步：{rel}（{ans_name} → {blank_name}）")
    if not found:
        print(f"[ERROR] 未找到成对目录（exercises/exercises-blank 或 predict/predict-blank）：{root}")
        return 2
    if args.dry_run:
        print("dry-run 完成，未写文件。")
    else:
        print(f"同步完成：更新 {changed} 个文件。")
    return 0


def cmd_guide(args: argparse.Namespace) -> int:
    print("""=== exam-review-booklet 形态选择 ===
背诵/合书回忆      → recite（10–15 页） + errors（错题回访）
完整 PPT/十章合集  → closed（60–100 页，章末仅核心辨析）
快速扫一遍          → brief（每章 1 页）或 sprint（考前 1–4 页）
开卷/考场检索       → open（30–40 页）
作业/习题 + 答案    → exercises（详解） + exercises-blank（无答案）
预测/自测卷         → predict（答案） + predict-blank（题面）
现成试卷按题重答     → exam（3–6 页）
老师范围原文        → scope（黑白卷面）
计算/案例训练见长    → examples
分散记忆            → flashcards（Anki TSV + 可打印卡片）

推荐学习闭环：
  closed/brief → recite → exercises-blank/predict-blank → errors（1/3/7/14 天回访）→ flashcards → sprint

常用命令：
  examctl doctor
  examctl init --dir "<课程>-<日期>" --course "<课程>" --modes sprint,recite,errors
  examctl blueprint validate --file blueprint.tsv
  examctl blueprint outline --file blueprint.tsv --course "<课程>" --out outline.md
  examctl lint --dir "<册目录>"
  examctl build --dir "<册目录>" --template <sprint|recite|closed|errors|...> --course "<课程>"
  examctl accept --dir "<册目录>"
  examctl sync-blank --dir "<项目根>"          # 同一正文/题单同步到无答案版（先答案版后空版）
  examctl build-all --dir "<项目根>"          # 一次构建所有已写内容的形态
  examctl accept-all --dir "<项目根>"         # 一次验收所有已构建形态
  examctl audit --dir "<项目根>"               # 整项目审计：覆盖矩阵、构建/验收新鲜度、双版本同步
  examctl status --dir "<项目根>"
  examctl flashcards --input cards.tsv --out "<闪卡目录>" --course "<课程>"
  examctl crossmap --atoms atoms.tsv --blocks blocks.tsv --out crossmap  # 资料原子化：章节/节归属＋横纵对比块与矩阵
""")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="exam-review-booklet 统一入口")
    sub = ap.add_subparsers(dest="cmd", required=True)
    pd = sub.add_parser("doctor", help="检查 Python 依赖、XeLaTeX、模板与配置")
    pd.add_argument("--json", action="store_true")
    pi = sub.add_parser("init", help="初始化单/多形态项目、project.yaml 与 blueprint.tsv")
    pi.add_argument("--dir", required=True)
    pi.add_argument("--course", default="")
    pi.add_argument("--modes", default="recite", help="逗号分隔；如 sprint,recite,errors,flashcards")
    pi.add_argument("--date", default="")
    pi.add_argument("--force", action="store_true", help="覆盖已有 project.yaml/blueprint.tsv/清单模板（不动 content.tex）")
    ps = sub.add_parser("status", help="查看项目进度：蓝图、清单、成稿、构建与验收")
    ps.add_argument("--dir", required=True)
    ps.add_argument("--json", action="store_true")
    pl = sub.add_parser("lint", help="构建前检查：正文扫描 + 答案规范 + 蓝图覆盖")
    pl.add_argument("--dir", required=True)
    pl.add_argument("--mode", default="auto")
    pl.add_argument("--template", default=None)
    pl.add_argument("--blueprint", default=None)
    psb = sub.add_parser("sync-blank", help="把答案版的 content.tex/questions.tsv 同步到无答案版")
    psb.add_argument("--dir", required=True, help="多形态项目根")
    psb.add_argument("--pair", choices=["all", "exercises", "predict"], default="all")
    psb.add_argument("--dry-run", action="store_true")
    pba = sub.add_parser("build-all", help="批量构建多形态项目（跳过未写内容的子目录）")
    pba.add_argument("--dir", required=True, help="项目根或单册目录")
    pba.add_argument("--course", default="")
    pba.add_argument("--dry-run", action="store_true")
    paa = sub.add_parser("accept-all", help="批量验收多形态项目中已构建的形态")
    paa.add_argument("--dir", required=True, help="项目根或单册目录")
    paa.add_argument("--require-human", action="store_true")
    pau = sub.add_parser("audit", help="整项目审计：蓝图覆盖、构建/验收新鲜度、双版本同步")
    pau.add_argument("--dir", required=True, help="项目根或单册目录")
    pau.add_argument("--json", action="store_true")
    pau.add_argument("--out", default=None, help="把审计文本报告写入文件")
    sub.add_parser("guide", help="打印形态选择与学习闭环")
    # 转发型子命令
    sub.add_parser("blueprint", add_help=False, help="转发 blueprint.py（validate/outline/check）")
    sub.add_parser("build", add_help=False, help="转发 build_pdf.py")
    sub.add_parser("accept", add_help=False, help="转发 accept.py")
    sub.add_parser("flashcards", add_help=False, help="转发 make_flashcards.py")
    sub.add_parser("crossmap", add_help=False, help="转发 crossmap.py（章节板块结构与横纵对比）")
    args, unknown = ap.parse_known_args()
    if args.cmd == "doctor":
        return cmd_doctor(args)
    if args.cmd == "init":
        return cmd_init(args)
    if args.cmd == "status":
        return cmd_status(args)
    if args.cmd == "lint":
        return cmd_lint(args)
    if args.cmd == "sync-blank":
        return cmd_sync_blank(args)
    if args.cmd == "build-all":
        return cmd_build_all(args)
    if args.cmd == "accept-all":
        return cmd_accept_all(args)
    if args.cmd == "audit":
        argv = ["--dir", args.dir]
        if args.json:
            argv.append("--json")
        if args.out:
            argv.extend(["--out", args.out])
        return _dispatch("project_audit.py", argv)
    if args.cmd == "guide":
        return cmd_guide(args)
    if args.cmd == "blueprint":
        return _dispatch("blueprint.py", unknown)
    if args.cmd == "build":
        return _dispatch("build_pdf.py", unknown)
    if args.cmd == "accept":
        return _dispatch("accept.py", unknown)
    if args.cmd == "flashcards":
        return _dispatch("make_flashcards.py", unknown)
    if args.cmd == "crossmap":
        return _dispatch("crossmap.py", unknown)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
