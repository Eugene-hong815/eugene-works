#!/usr/bin/env python3
"""交卷前一键验收：汇总正文扫描、覆盖、PDF 机检、数值溯源与交付一致性。

用法：
  python accept.py --project-dir "<册目录>"
  python accept.py --project-dir "<册目录>" --mode exam --expected-points 100 --expected-count 40
  python accept.py --project-dir "<册目录>" --raw raw_dir --checklist scope.tsv
退出码 0 表示所选机检项全部通过；1 表示有失败项；2 表示参数/路径错误。
交付一致性与人工状态属于验收记录，不把未做的目视写成已做。
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import answer_lint  # noqa: E402
import blueprint  # noqa: E402
import build_pdf  # noqa: E402
import check_coverage  # noqa: E402
import number_audit  # noqa: E402
import scan_text  # noqa: E402
import source_guard  # noqa: E402
import verify_pdf  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

MODES = ["auto", "recite", "closed", "open", "open-loose", "scope", "examples", "exam",
         "brief", "exercises", "exercises-blank", "predict", "predict-blank",
         "sprint", "errors", "flashcards"]
QA_MODES = {"exercises", "exercises-blank", "predict", "predict-blank"}
BLANK_MODES = {"exercises-blank", "predict-blank"}
BLUEPRINT_MODES = {"recite", "closed", "brief", "sprint", "open", "open-loose",
                   "examples", "exercises", "exercises-blank", "predict", "predict-blank"}
NO_BOOKMARK_MODES = {"flashcards", "exam", "scope"}
HUMAN_NOT_RUN = {"", "not-run", "none", "null", "未做", "未运行"}


def _read_json(path: Path) -> dict | None:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _not_run(value: object) -> bool:
    return str(value or "").strip().lower() in HUMAN_NOT_RUN


def _fmt_issue(prefix: str, items: list[str]) -> list[str]:
    return [f"[{prefix}] {x}" for x in items]


def _delivery_check(project: Path, tex_dir: Path, delivery: dict | None,
                    pdf: Path | None, actual_pages: int | None,
                    require_human: bool = False) -> dict:
    problems: list[str] = []
    warnings: list[str] = []
    detail: dict = {
        "delivery_json": str(project / "delivery.json"),
        "pdf": str(pdf) if pdf else None,
        "pdf_exists": bool(pdf and pdf.exists()),
        "deliverable": None,
        "pages_recorded": None,
        "pages_actual": actual_pages,
        "sha256_recorded": None,
        "sha256_actual": None,
        "sha256_match": False,
        "source_fingerprint_recorded": None,
        "source_fingerprint_current": None,
        "source_fingerprint_match": False,
        "machine_checks": None,
        "verify_report": str(project / "verify_report.txt"),
    }
    human = {"visual_review": "not-run", "stranger_test": "not-run", "fresh_eyes": "not-run"}
    if not delivery:
        problems.append("缺少 delivery.json 或无法解析")
        return {"status": "fail", "pass": False, "problems": problems, "warnings": warnings,
                "detail": detail, "human": human}

    required = ("course", "mode", "template", "pages", "deliverable", "sha256",
                "source_fingerprint", "machine_checks")
    missing = [k for k in required if delivery.get(k) in (None, "")]
    if missing:
        problems.append("delivery.json 缺少字段：" + "、".join(missing))
    if delivery.get("source_files_modified"):
        problems.append("source_files_modified 为真（原始材料被修改标记）")

    deliverable = delivery.get("deliverable")
    detail["deliverable"] = deliverable
    if not pdf:
        problems.append("无可验收 PDF：delivery.json 无 deliverable 且未传 --pdf")
    elif not pdf.exists():
        problems.append(f"交付 PDF 不存在：{pdf}")
    elif pdf.stat().st_size == 0:
        problems.append(f"交付 PDF 为空：{pdf}")

    if pdf and pdf.exists() and pdf.stat().st_size > 0:
        actual_sha = build_pdf.sha256(pdf)
        recorded_sha = str(delivery.get("sha256") or "")
        detail["sha256_actual"] = actual_sha
        detail["sha256_recorded"] = recorded_sha
        detail["sha256_match"] = bool(recorded_sha) and actual_sha == recorded_sha
        if recorded_sha and actual_sha != recorded_sha:
            problems.append("交付 PDF sha256 与 delivery.json 不一致")

    current_fp = build_pdf.source_fingerprint(tex_dir)
    recorded_fp = str(delivery.get("source_fingerprint") or "")
    detail["source_fingerprint_current"] = current_fp
    detail["source_fingerprint_recorded"] = recorded_fp
    detail["source_fingerprint_match"] = bool(recorded_fp) and current_fp == recorded_fp
    if recorded_fp and current_fp != recorded_fp:
        problems.append("source 指纹已变化：当前源稿不是本次交付时的版本，需重新 build_pdf")

    pages_recorded = delivery.get("pages")
    detail["pages_recorded"] = pages_recorded
    if isinstance(pages_recorded, (int, float)) and actual_pages is not None:
        if int(pages_recorded) != int(actual_pages):
            problems.append(f"delivery.json pages={pages_recorded} 与实际 PDF {actual_pages} 页不一致")

    mc = delivery.get("machine_checks")
    detail["machine_checks"] = mc
    if not isinstance(mc, dict):
        problems.append("delivery.json machine_checks 缺失或格式错误")
    else:
        if mc.get("compile") != "pass":
            problems.append(f"delivery.json machine_checks.compile={mc.get('compile')!r}（需 pass）")
        if mc.get("pdf") is not True:
            problems.append(f"delivery.json machine_checks.pdf={mc.get('pdf')!r}（需 true）")
        for key in ("compile_errors", "missing_chars", "overfull_over_5pt", "undefined_refs"):
            val = mc.get(key)
            if not isinstance(val, (int, float)):
                problems.append(f"delivery.json machine_checks.{key} 缺失或非数字")
            elif val != 0:
                problems.append(f"delivery.json machine_checks.{key}={val}（需 0）")

    report_path = project / "verify_report.txt"
    if not report_path.exists():
        problems.append("缺少 verify_report.txt")
    else:
        lines = [ln.strip() for ln in report_path.read_text(encoding="utf-8", errors="replace").splitlines()
                 if ln.strip()]
        if not lines or lines[-1] != "OVERALL PASS":
            problems.append("verify_report.txt 末行不是 OVERALL PASS")

    human = {
        "visual_review": str(delivery.get("visual_review", "not-run")),
        "stranger_test": str(delivery.get("stranger_test", "not-run")),
        "fresh_eyes": str(delivery.get("fresh_eyes", "not-run")),
    }
    if _not_run(human["visual_review"]):
        msg = "visual_review=not-run：尚未记录目视验收，不得写成已目视"
        if require_human:
            problems.append("visual_review 仍为 not-run（--require-human 要求已记录目视）")
        else:
            warnings.append(msg)
    if _not_run(human["fresh_eyes"]):
        warnings.append("fresh_eyes=not-run：未做独立上下文复核，已验证项仅为自查/机检")
    if _not_run(human["stranger_test"]):
        warnings.append("stranger_test=not-run：未做陌生人测试")

    return {"status": "pass" if not problems else "fail", "pass": not problems,
            "problems": problems, "warnings": warnings, "detail": detail, "human": human}


def _write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


def accept(project_dir: str | Path, mode: str = "auto", checklist: str | Path | None = None,
           expected_points: float | None = None, expected_count: int | None = None,
           pdf: str | Path | None = None, palette: str | None = None,
           layout_gap: float = 0.30, raw: list[str | Path] | None = None,
           number_allow: list[str | Path] | None = None,
           number_allow_template: str | Path | None = None,
           include_meta: bool = False, require_human: bool = False,
           out_dir: str | Path | None = None,
           pipeline_dir: str | Path | None = None,
           no_numbers: bool = False,
           blueprint_path: str | Path | None = None) -> dict:
    project = Path(project_dir).expanduser().resolve()
    if not project.is_dir():
        raise ValueError(f"项目目录不存在：{project}")
    tex_dir = project / "source"
    if not tex_dir.is_dir():
        raise ValueError(f"缺少 source/ 目录：{tex_dir}")
    out = Path(out_dir).expanduser().resolve() if out_dir else project / "acceptance"
    if out == tex_dir or out.is_relative_to(tex_dir) or tex_dir.is_relative_to(out):
        raise ValueError("验收输出目录必须与 source/ 分开（不能在 source 内或为其上级）")

    delivery = _read_json(project / "delivery.json")
    template = delivery.get("template") if delivery else None
    if mode == "auto" and template:
        mode = build_pdf.MODE_BY_TEMPLATE.get(template, "auto")
    if mode not in MODES:
        raise ValueError(f"未知 mode：{mode}")

    explicit_checklist = Path(checklist).expanduser().resolve() if checklist else None
    if explicit_checklist is not None:
        checklist_path = explicit_checklist
    elif mode == "exam" and (project / "exam_questions.tsv").exists():
        checklist_path = project / "exam_questions.tsv"
    elif mode == "scope" and (project / "scope.tsv").exists():
        checklist_path = project / "scope.tsv"
    elif mode in QA_MODES and (project / "questions.tsv").exists():
        checklist_path = project / "questions.tsv"
    else:
        checklist_path = None

    pdf_path: Path | None
    if pdf:
        pdf_path = Path(pdf).expanduser().resolve()
    elif delivery and delivery.get("deliverable"):
        cand = Path(str(delivery["deliverable"]))
        pdf_path = cand if cand.is_absolute() else project / cand
    else:
        pdf_path = None

    out.mkdir(parents=True, exist_ok=True)
    warnings: list[str] = []
    checks: dict = {}

    # 0) 可选：串联流水线产物（pipeline_manifest + 源材料完整性重算）
    pipeline_root: Path | None = None
    if pipeline_dir:
        pin = Path(pipeline_dir).expanduser().resolve()
        pman = pin if pin.is_file() else pin / "pipeline_manifest.json"
        pipeline_root = pman.parent
        pdata = _read_json(pman) if pman.exists() else None
        pproblems: list[str] = []
        stage_status: dict[str, int] = {}
        stages_n = 0
        if not pdata:
            pproblems.append(f"流水线清单缺失或无法解析：{pman}")
        else:
            if pdata.get("failed"):
                pproblems.append("pipeline_manifest.failed=true")
            stages = pdata.get("stages") if isinstance(pdata.get("stages"), list) else []
            stages_n = len(stages)
            for st in stages:
                if isinstance(st, dict):
                    key = str(st.get("status", "unknown"))
                    stage_status[key] = stage_status.get(key, 0) + 1
                    if st.get("status") == "failed":
                        pproblems.append(f"流水线阶段 {st.get('stage')} failed")
            psi = pdata.get("source_integrity")
            if not isinstance(psi, dict) or not psi:
                pproblems.append("pipeline manifest 缺少 source_integrity（旧版流水线需重跑）")
            elif not psi.get("pass"):
                pproblems.append("pipeline_manifest.source_integrity.pass=false")
        checks["pipeline"] = {
            "status": "pass" if not pproblems else "fail",
            "manifest": str(pman), "problems": pproblems,
            "summary": {"failed": (pdata or {}).get("failed"), "stages": stages_n,
                        "stage_status": stage_status,
                        "source_integrity_pass": ((pdata or {}).get("source_integrity") or {}).get("pass")},
        }

        inv = pipeline_root / "inventory" / "materials.json"
        if inv.exists():
            try:
                srep = source_guard.verify_inventory(inv)
                _write_text(out / "source_integrity.txt", source_guard.format_report(srep))
                checks["source_integrity"] = {
                    "status": "pass" if srep.get("pass") else "fail",
                    "report": "source_integrity.txt", "inventory": str(inv),
                    "problems": srep.get("problems", []),
                    "summary": {k: srep.get(k) for k in (
                        "pass", "checked", "recorded", "modified", "missing", "new_files",
                        "missing_sha256", "modified_count", "missing_count",
                        "new_files_count", "missing_sha256_count")},
                }
            except Exception as exc:  # noqa: BLE001
                checks["source_integrity"] = {
                    "status": "fail", "inventory": str(inv),
                    "problems": [f"源材料完整性核对失败：{exc}"],
                }
        else:
            psi = (pdata or {}).get("source_integrity") or {}
            ok = bool(psi.get("pass")) and psi.get("kind") == "single_file"
            checks["source_integrity"] = {
                "status": "pass" if ok else "fail",
                "problems": [] if ok else [
                    "缺少 inventory/materials.json 且 pipeline 无单文件完整性记录"
                    if not psi else "pipeline 源材料完整性未通过或不是单文件核对"],
                "summary": {k: psi.get(k) for k in (
                    "pass", "kind", "root", "checked", "modified_count", "missing_count",
                    "new_files_count", "missing_sha256_count")},
                "note": "单文件输入：以 pipeline manifest 运行前后哈希记录为准；验收时无法重放初始哈希"
                        if ok else "",
            }

    # 1) 正文扫描
    banned = scan_text.read_banned_from_profile(Path(scan_text.DEFAULT_PROFILE)) or scan_text.DEFAULT_BANNED
    scan_mode = "open" if mode == "open-loose" else mode
    scan_res = scan_text.scan(tex_dir, banned, mode=scan_mode)
    scan_report = scan_text.format_report(scan_res)
    _write_text(out / "scan_text.txt", scan_report)
    checks["scan_text"] = {
        "status": "pass" if scan_res.get("pass") else "fail",
        "report": "scan_text.txt",
        "summary": {
            "mode": scan_mode,
            "straight_quotes": len(scan_res.get("straight_quotes", [])),
            "banned_words": len(scan_res.get("banned_words", [])),
            "long_dash": len(scan_res.get("long_dash", [])),
            "hardcoded_page_refs": len(scan_res.get("hardcoded_page_refs", [])),
            "exam_leaks": len(scan_res.get("exam_leaks", [])),
            "pass": scan_res.get("pass"),
        },
    }

    # 1b) 答案规范（习题/预测）
    if mode in QA_MODES:
        al = answer_lint.lint_dir(tex_dir, mode)
        al_report = answer_lint.format_report(al)
        _write_text(out / "answer_lint.txt", al_report)
        checks["answer_lint"] = {
            "status": "pass" if al.get("pass") else "fail",
            "report": "answer_lint.txt",
            "summary": {"mode": al.get("mode"), "questions": al.get("questions", 0),
                        "errors": len(al.get("errors", [])),
                        "warnings": len(al.get("warnings", [])),
                        "pass": al.get("pass")},
            "problems": [f"{e['id']}：{e['message']}" for e in al.get("errors", [])][:20],
        }
        if al.get("warnings"):
            warnings.extend(f"answer_lint {w['id']}：{w['message']}" for w in al["warnings"][:10])

    # 1c) 学习蓝图（若项目或上层母项目提供 blueprint.tsv）
    bp_file: Path | None = None
    if blueprint_path:
        bp_file = Path(blueprint_path).expanduser().resolve()
        if not bp_file.exists():
            bp_file = None
    else:
        cand = project / "blueprint.tsv"
        if cand.exists():
            bp_file = cand
        elif (project.parent / "project.yaml").exists() and (project.parent / "blueprint.tsv").exists():
            bp_file = project.parent / "blueprint.tsv"
    if mode in BLUEPRINT_MODES and bp_file is not None:
        bp_res = blueprint.check_text(bp_file, tex_dir, mode=mode)
        bp_report = blueprint.format_check(bp_res)
        _write_text(out / "blueprint.txt", bp_report)
        checks["blueprint"] = {
            "status": "pass" if bp_res.get("pass") else "fail",
            "report": "blueprint.txt",
            "blueprint": str(bp_file),
            "summary": {"mode": bp_res.get("mode"), "total": bp_res.get("total"),
                        "covered": bp_res.get("covered"), "missing": len(bp_res.get("missing", [])),
                        "validation_pass": (bp_res.get("validation") or {}).get("pass"),
                        "pass": bp_res.get("pass")},
            "problems": list(bp_res.get("problems", []))[:20] +
                        ([f"key_terms 未命中：{'、'.join(bp_res.get('missing', [])[:20])}"]
                         if bp_res.get("missing") else []),
        }
        if bp_res.get("missing"):
            warnings.append("blueprint 覆盖缺口：" + "、".join(bp_res["missing"][:10]))
        for w in (bp_res.get("validation") or {}).get("warnings", []):
            warnings.append(f"blueprint：{w}")
    elif mode in BLUEPRINT_MODES and mode not in ("scope", "exam"):
        checks["blueprint"] = {"status": "skipped", "reason": "未提供 blueprint.tsv（建议用 examctl init 建立学习蓝图）"}

    # 2) 覆盖/考场账本
    if checklist_path is not None and checklist_path.exists():
        fmt = "exam" if mode == "exam" else ("qa" if mode in QA_MODES else "auto")
        try:
            cov = check_coverage.check(checklist_path, tex_dir, fmt=fmt,
                                       expected_points=expected_points,
                                       expected_count=expected_count,
                                       blank=mode in BLANK_MODES)
            cov_text = (check_coverage.format_exam(cov) if cov.get("mode") == "exam"
                        else check_coverage.format_qa(cov) if cov.get("mode") == "qa"
                        else check_coverage.format_scope(cov))
            _write_text(out / "coverage.txt", cov_text)
            cov_summary = {k: cov.get(k) for k in (
                "mode", "total", "covered", "missing", "problems", "points_total",
                "expected_points", "expected_count", "pass")}
            checks["coverage"] = {"status": "pass" if cov.get("pass") else "fail",
                                  "report": "coverage.txt",
                                  "checklist": str(checklist_path), "summary": cov_summary}
        except Exception as exc:  # noqa: BLE001
            _write_text(out / "coverage.txt", f"coverage error: {exc}\n")
            checks["coverage"] = {"status": "fail", "report": "coverage.txt",
                                  "checklist": str(checklist_path), "error": str(exc)}
    elif checklist_path is not None:
        _write_text(out / "coverage.txt", f"checklist 不存在：{checklist_path}\nOVERALL FAIL\n")
        checks["coverage"] = {"status": "fail", "report": "coverage.txt",
                              "checklist": str(checklist_path),
                              "summary": {"pass": False, "problems": ["checklist 不存在"]}}
    elif mode in ("scope", "exam") or mode in QA_MODES:
        need = "questions.tsv" if mode in QA_MODES else f"{mode}.tsv"
        _write_text(out / "coverage.txt", f"{mode} 验收需要清单（{need}）\nOVERALL FAIL\n")
        checks["coverage"] = {"status": "fail", "report": "coverage.txt",
                              "summary": {"pass": False, "problems": [f"缺少 {mode} 清单"]}}
    else:
        checks["coverage"] = {"status": "skipped", "reason": "未提供 --checklist"}
        if expected_points is not None or expected_count is not None:
            warnings.append("expected_points/expected_count 仅在 exam 账本覆盖检查时生效")

    # 3) PDF 机检
    actual_pages: int | None = None
    palette_use = palette or ("bw" if (mode == "scope" or template == "scope") else "auto")
    blank_use = mode in BLANK_MODES or template in ("exercises-blank", "predict-blank")
    if pdf_path and pdf_path.exists() and pdf_path.stat().st_size > 0:
        try:
            vres = verify_pdf.run_checks(pdf_path, tex_dir, palette=palette_use,
                                         layout_gap=layout_gap, blank=blank_use,
                                         design=True,
                                         bookmarks_required=(mode not in NO_BOOKMARK_MODES))
            actual_pages = vres.get("pages")
            _write_text(out / "verify_pdf.txt", verify_pdf.format_report(vres))
            checks["verify_pdf"] = {
                "status": "pass" if vres.get("pass") else "fail",
                "report": "verify_pdf.txt",
                "summary": {k: vres.get(k) for k in (
                    "pages", "palette", "pass", "reasons", "layout_hint_count",
                    "orphan_headings", "header_duplicates", "color_max",
                    "blank", "blank_leaks", "warnings")},
            }
            warnings.extend(f"verify_pdf：{w}" for w in vres.get("warnings", []))
        except Exception as exc:  # noqa: BLE001
            _write_text(out / "verify_pdf.txt", f"verify_pdf error: {exc}\nOVERALL FAIL\n")
            checks["verify_pdf"] = {"status": "fail", "report": "verify_pdf.txt", "error": str(exc)}
    else:
        reason = "未找到交付 PDF" if pdf_path is None else f"交付 PDF 不存在：{pdf_path}"
        _write_text(out / "verify_pdf.txt", f"{reason}\nOVERALL FAIL\n")
        checks["verify_pdf"] = {"status": "fail", "report": "verify_pdf.txt",
                                "summary": {"pass": False, "reasons": [reason]}}

    # 4) 交付一致性（在拿到实际页数之后）
    delivery_check = _delivery_check(project, tex_dir, delivery, pdf_path,
                                     actual_pages, require_human=require_human)
    checks["delivery"] = delivery_check
    warnings.extend(delivery_check.get("warnings", []))
    human = delivery_check.get("human", {})

    # 5) 可选数值溯源（给 --pipeline-dir 时自动取 <pipeline>/raw/，可用 --no-numbers 关闭）
    raw_list = [str(Path(x).expanduser().resolve()) for x in (raw or [])]
    raw_auto = False
    if not raw_list and pipeline_root is not None and not no_numbers:
        auto_raw = pipeline_root / "raw"
        if auto_raw.is_dir():
            raw_list = [str(auto_raw.resolve())]
            raw_auto = True
    allow_list = [str(Path(x).expanduser().resolve()) for x in (number_allow or [])]
    if raw_list:
        bad_raw = [p for p in raw_list if not Path(p).exists()]
        bad_allow = [p for p in allow_list if not Path(p).exists()]
        if bad_raw or bad_allow:
            problems = [f"源路径不存在：{p}" for p in bad_raw] + [f"允许表不存在：{p}" for p in bad_allow]
            _write_text(out / "number_audit" / "number_audit.txt",
                        "\n".join(problems) + "\nOVERALL FAIL\n")
            checks["number_audit"] = {"status": "fail", "report": "number_audit/number_audit.txt",
                                      "problems": problems}
        else:
            nout = out / "number_audit"
            tpl = Path(number_allow_template).expanduser().resolve() if number_allow_template else None
            try:
                nsum = number_audit.audit(tex_dir, raw_list, nout, allow=allow_list,
                                          include_meta=include_meta, allow_template=tpl)
                lines = [
                    "=== Review Booklet Number Audit ===",
                    f"tokens: {nsum['tokens']}  unique: {nsum['unique_tokens']}",
                    f"by_status: {nsum['by_status']}",
                    f"needs_review: {nsum['needs_review']}",
                    "unresolved: " + ("、".join(nsum["unresolved_tokens"][:30]) or "(none)"),
                    "OVERALL PASS" if nsum["pass"] else "OVERALL FAIL",
                ]
                _write_text(nout / "number_audit.txt", "\n".join(lines) + "\n")
                checks["number_audit"] = {
                    "status": "pass" if nsum.get("pass") else "fail",
                    "report": "number_audit/number_audit.txt",
                    "tsv": "number_audit/number_audit.tsv",
                    "json": "number_audit/number_audit.json",
                    "raw_source": "auto:pipeline/raw" if raw_auto else "explicit",
                    "summary": nsum,
                }
            except Exception as exc:  # noqa: BLE001
                _write_text(nout / "number_audit.txt", f"number_audit error: {exc}\nOVERALL FAIL\n")
                checks["number_audit"] = {"status": "fail", "report": "number_audit/number_audit.txt",
                                          "error": str(exc)}
    else:
        if no_numbers:
            reason = "已指定 --no-numbers"
        elif pipeline_root is not None:
            reason = "未提供 --raw 且流水线目录无 raw/"
        else:
            reason = "未提供 --raw（或 --pipeline-dir 自动取 raw）"
        checks["number_audit"] = {"status": "skipped", "reason": reason}

    if expected_points is not None or expected_count is not None:
        if checklist_path is None or not checklist_path.exists():
            warnings.append("已给 expected_points/expected_count 但无 checklist，预期值未参与检查")

    failed_checks = [name for name, c in checks.items() if c.get("status") not in ("pass", "skipped")]
    overall = not failed_checks
    generated = datetime.now().isoformat(timespec="seconds")
    result = {
        "generated_at": generated,
        "project": str(project),
        "mode": mode,
        "template": template,
        "blank": blank_use if pdf_path and pdf_path.exists() else (mode in BLANK_MODES),
        "pdf": str(pdf_path) if pdf_path else None,
        "out_dir": str(out),
        "source_fingerprint": build_pdf.source_fingerprint(tex_dir),
        "checks": checks,
        "human": human,
        "warnings": list(dict.fromkeys(warnings)),
        "failed_checks": failed_checks,
        "pass": overall,
        "boundaries": [
            "机检通过不等于内容正确或已目视；visual_review/stranger_test/fresh_eyes 仍以 delivery.json 记录为准",
            "verify_pdf 的页底空白只是提示，不参与 pass/fail",
            "number_audit 只核对数字是否回源，不验证公式/用法；未提供 --raw 时不运行；给 --pipeline-dir 时自动取流水线 raw/",
            "pipeline 检查只核对 pipeline_manifest 状态与源材料完整性；不证明 raw/ 提取或成稿语义正确",
            "source 指纹仅覆盖 .tex/.sty/.bib 与 figures/；原始材料只读由 --pipeline-dir 重算源清单核对",
        ],
    }

    lines = [
        "=== Review Booklet Acceptance ===",
        f"project: {project.name}",
        f"mode: {mode}  template: {template or '(unknown)'}",
        f"pdf: {pdf_path or '(none)'}",
        f"checklist: {checklist_path or '(none)'}",
        "",
        "--- checks ---",
    ]
    for name, c in checks.items():
        st = c.get("status", "?")
        extra = ""
        if name == "scan_text" and c.get("summary"):
            s = c["summary"]
            extra = (f"quotes={s.get('straight_quotes')} banned={s.get('banned_words')} "
                     f"dash={s.get('long_dash')} hard_pages={s.get('hardcoded_page_refs')} "
                     f"exam_leaks={s.get('exam_leaks')}")
        elif name == "answer_lint" and c.get("summary"):
            s = c["summary"]
            extra = (f"questions={s.get('questions')} errors={s.get('errors')} "
                     f"warnings={s.get('warnings')}")
        elif name == "blueprint" and c.get("summary"):
            s = c["summary"]
            extra = (f"covered={s.get('covered')}/{s.get('total')} "
                     f"missing={s.get('missing')} validation={s.get('validation_pass')}")
        elif name == "coverage" and c.get("summary"):
            s = c["summary"]
            extra = (f"{s.get('mode')} covered={s.get('covered')}/{s.get('total')} "
                     f"problems={len(s.get('problems') or [])} missing={len(s.get('missing') or [])}")
        elif name == "verify_pdf" and c.get("summary"):
            s = c["summary"]
            extra = (f"pages={s.get('pages')} palette={s.get('palette')} "
                     f"layout_hints={s.get('layout_hint_count')} blank_leaks={len(s.get('blank_leaks') or [])}")
        elif name == "pipeline" and c.get("summary"):
            s = c["summary"]
            extra = (f"failed={s.get('failed')} stages={s.get('stages')} "
                     f"statuses={s.get('stage_status')} src_ok={s.get('source_integrity_pass')}")
        elif name == "source_integrity" and c.get("summary"):
            s = c["summary"]
            extra = (f"checked={s.get('checked')}/{s.get('recorded')} "
                     f"modified={s.get('modified_count')} missing={s.get('missing_count')} "
                     f"new={s.get('new_files_count')} missing_sha256={s.get('missing_sha256_count')}")
        elif name == "number_audit" and c.get("summary"):
            s = c["summary"]
            src_note = f" ({c.get('raw_source')})" if c.get("raw_source") else ""
            extra = f"tokens={s.get('tokens')} needs_review={s.get('needs_review')}{src_note}"
        elif name == "delivery":
            d = c.get("detail", {})
            extra = (f"sha_match={d.get('sha256_match')} fp_match={d.get('source_fingerprint_match')} "
                     f"pages={d.get('pages_recorded')}/{d.get('pages_actual')}")
        elif c.get("status") == "skipped":
            extra = c.get("reason", "")
        lines.append(f"  [{st.upper():<7}] {name:<13} {extra}".rstrip())
        for prob in c.get("problems", [])[:8]:
            lines.append(f"      - {prob}")
    lines += ["", "--- human ---",
              f"visual_review: {human.get('visual_review', 'not-run')}",
              f"stranger_test: {human.get('stranger_test', 'not-run')}",
              f"fresh_eyes: {human.get('fresh_eyes', 'not-run')}"]
    if warnings:
        lines += ["", "--- warnings ---"] + [f"- {w}" for w in result["warnings"]]
    fail_lines = []
    for name in failed_checks:
        c = checks[name]
        for p in c.get("problems") or [c.get("error") or c.get("summary", {}).get("reasons", [])]:
            if p:
                fail_lines.append(f"[{name}] {p}")
    if fail_lines:
        lines += ["", "--- failures ---"] + [f"- {x}" for x in fail_lines]
    lines += ["", "--- reports ---",
              "scan_text.txt / coverage.txt / verify_pdf.txt / number_audit/number_audit.{tsv,json}"
              + (" / source_integrity.txt" if "source_integrity" in checks else ""),
              "", "OVERALL PASS" if overall else "OVERALL FAIL"]
    report_text = "\n".join(lines) + "\n"
    _write_text(out / "acceptance_report.txt", report_text)
    _write_text(out / "acceptance.json", json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    result["report_text"] = report_text
    return result


def main() -> int:
    ap = argparse.ArgumentParser(description="复习册交卷前一键验收")
    ap.add_argument("--project-dir", "--dir", dest="project_dir", required=True,
                    help="册目录（含 source/、delivery.json、PDF）")
    ap.add_argument("--mode", choices=MODES, default="auto",
                    help="扫描/验收形态；auto 时从 delivery.json 的 template 推断")
    ap.add_argument("--checklist", default=None, help="scope.tsv 或 exam_questions.tsv")
    ap.add_argument("--expected-points", type=float, default=None)
    ap.add_argument("--expected-count", type=int, default=None)
    ap.add_argument("--pdf", default=None, help="覆盖 delivery.json 的 deliverable")
    ap.add_argument("--palette", choices=["auto", "bw"], default=None)
    ap.add_argument("--layout-gap", type=float, default=0.30)
    ap.add_argument("--raw", action="append", default=None, help="源文本目录/文件；可重复")
    ap.add_argument("--number-allow", action="append", default=None, help="数值允许表；可重复")
    ap.add_argument("--number-allow-template", default=None, help="写出默认注释的允许表草稿")
    ap.add_argument("--include-meta", action="store_true")
    ap.add_argument("--require-human", action="store_true",
                    help="visual_review 仍为 not-run 时判失败")
    ap.add_argument("--out-dir", default=None, help="验收输出目录（默认 <项目>/acceptance）")
    ap.add_argument("--pipeline-dir", default=None,
                    help="流水线输出目录或 pipeline_manifest.json；核对 manifest/源完整性，并可用其 raw/ 做数值审计")
    ap.add_argument("--no-numbers", action="store_true",
                    help="配合 --pipeline-dir：不自动用流水线 raw/ 跑数值审计")
    ap.add_argument("--blueprint", default=None,
                    help="blueprint.tsv 路径；缺省自动找项目或母项目 blueprint.tsv")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    try:
        result = accept(
            args.project_dir, mode=args.mode, checklist=args.checklist,
            expected_points=args.expected_points, expected_count=args.expected_count,
            pdf=args.pdf, palette=args.palette, layout_gap=args.layout_gap,
            raw=args.raw, number_allow=args.number_allow,
            number_allow_template=args.number_allow_template,
            include_meta=args.include_meta, require_human=args.require_human,
            out_dir=args.out_dir, pipeline_dir=args.pipeline_dir,
            no_numbers=args.no_numbers, blueprint_path=args.blueprint,
        )
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    print(result["report_text"])
    if args.json:
        payload = {k: v for k, v in result.items() if k != "report_text"}
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    return 0 if result["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
