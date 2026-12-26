#!/usr/bin/env python3
"""整项目审计：跨形态覆盖矩阵、构建/验收新鲜度、成对同步与蓝图缺口。

用法：
  python project_audit.py --dir "<项目根>" [--json] [--out audit_report.txt]
退出码 0 表示无 error；1 存在 error；2 路径错误。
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

import blueprint  # noqa: E402
import build_pdf  # noqa: E402
import examctl  # noqa: E402

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

PAIRS = {
    "exercises": ("exercises", "exercises-blank"),
    "predict": ("predict", "predict-blank"),
}


def _read_json(path: Path) -> dict | None:
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _rel(path: Path, root: Path) -> str:
    try:
        return path.relative_to(root).as_posix()
    except Exception:
        return str(path)


def _blueprint_summary(bp: Path) -> dict:
    if not bp.exists():
        return {"path": str(bp), "exists": False, "pass": False, "rows": 0,
                "problems": [], "warnings": [], "issue": "缺少 blueprint.tsv"}
    try:
        v = blueprint.validate(bp)
    except Exception as exc:  # noqa: BLE001
        return {"path": str(bp), "exists": True, "pass": False, "rows": 0,
                "problems": [f"蓝图校验异常：{exc}"], "warnings": []}
    return {
        "path": str(bp), "exists": True, "pass": v.get("pass", False),
        "rows": v.get("rows", 0), "tier_counts": v.get("tier_counts", {}),
        "outputs": v.get("outputs", {}), "problems": v.get("problems", []),
        "warnings": v.get("warnings", []),
    }


def _audit_entry(t: dict, root: Path, bp_info: dict, errors: list[str],
                 warnings: list[str]) -> dict:
    d = Path(t["dir"])
    mode = t["mode"]
    template = t["template"]
    src = d / "source"
    content = src / "content.tex"
    has_content = content.exists() and bool(content.read_text(encoding="utf-8", errors="replace").strip())
    flags = {"has_content": has_content, "delivery": False, "built_fresh": False,
             "pdf_ok": False, "acceptance": False, "accepted_fresh": False,
             "acceptance_old_schema": False}
    entry: dict = {
        "mode": mode, "template": template, "dir": _rel(d, root),
        "content_chars": len(content.read_text(encoding="utf-8", errors="replace")) if content.exists() else 0,
        "state": "todo", "issues": [], "warnings": [],
    }

    def err(msg: str) -> None:
        line = f"[{mode}] {msg}"
        entry["issues"].append(msg)
        errors.append(line)

    def warn(msg: str) -> None:
        entry["warnings"].append(msg)
        warnings.append(f"[{mode}] {msg}")

    delivery = _read_json(d / "delivery.json") if t["has_delivery"] else None
    delivery_path = d / "delivery.json"
    cur_fp = build_pdf.source_fingerprint(src) if src.is_dir() else ""
    if delivery_path.exists() and delivery is None:
        err("delivery.json 无法解析")
    if delivery is not None:
        flags["delivery"] = True
        if delivery.get("template") and template and delivery["template"] != template:
            err(f"delivery.template={delivery['template']} 与 project.template={template} 不一致")
        rec_fp = str(delivery.get("source_fingerprint") or "")
        fp_match = bool(rec_fp) and rec_fp == cur_fp
        entry["source_fingerprint_match"] = fp_match
        if not rec_fp:
            err("delivery.json 缺少 source_fingerprint")
        elif not fp_match:
            err("构建已过期：source/content.tex 等源稿在构建后发生变化，需重新 build")
        deliverable = delivery.get("deliverable")
        if not deliverable:
            mc = delivery.get("machine_checks") or {}
            err(f"无有效交付 PDF（deliverable=null；compile={mc.get('compile')} pdf={mc.get('pdf')}）")
        else:
            pdf = d / str(deliverable)
            entry["deliverable"] = str(deliverable)
            entry["pdf_exists"] = pdf.exists()
            if not pdf.exists():
                err(f"交付 PDF 不存在：{deliverable}")
            else:
                actual_sha = build_pdf.sha256(pdf)
                rec_sha = str(delivery.get("sha256") or "")
                if not rec_sha or actual_sha != rec_sha:
                    err(f"交付 PDF sha256 与 delivery.json 不一致：{deliverable}")
                else:
                    flags["pdf_ok"] = True
            entry["pages"] = delivery.get("pages")
            entry["sha256"] = str(delivery.get("sha256") or "")[:12]
        mc = delivery.get("machine_checks")
        if isinstance(mc, dict):
            if mc.get("compile") != "pass":
                err(f"delivery.machine_checks.compile={mc.get('compile')!r}")
            if mc.get("pdf") is not True:
                err("delivery.machine_checks.pdf 非 true")
        else:
            err("delivery.json 缺少 machine_checks")
        flags["built_fresh"] = fp_match and flags["pdf_ok"] and bool(deliverable)
        human_pending = [k for k in ("visual_review", "stranger_test", "fresh_eyes")
                         if str(delivery.get(k) or "not-run") in ("not-run", "", "None")]
        entry["human_pending"] = human_pending
        if human_pending:
            warn("人工验收未完成：" + "、".join(f"{k}=not-run" for k in human_pending))

        acc = _read_json(d / "acceptance" / "acceptance.json")
        if acc is None:
            warn("未运行 accept（缺少 acceptance/acceptance.json）")
        else:
            flags["acceptance"] = True
            acc_pass = acc.get("pass") is True
            entry["acceptance_pass"] = acc_pass
            if not acc_pass:
                failed = acc.get("failed_checks") or []
                err("验收未通过：" + ("、".join(map(str, failed)) if failed else "pass=false"))
            acc_fp = str(acc.get("source_fingerprint") or "")
            if acc_fp:
                if acc_fp != cur_fp:
                    err("验收已过期：acceptance.source_fingerprint 与当前源稿不一致，需重新 accept")
                flags["accepted_fresh"] = (acc_pass and acc_fp == cur_fp
                                           and flags["built_fresh"])
            else:
                flags["acceptance_old_schema"] = True
                d_gen = str(delivery.get("generated_at") or "")
                a_gen = str(acc.get("generated_at") or "")
                if d_gen and a_gen and a_gen < d_gen:
                    err("验收记录早于当前构建（旧版验收缺少 source_fingerprint），需重新 accept")
                else:
                    warn("验收记录为旧版（缺少 source_fingerprint），无法精确判定是否对应当前源稿")
                    flags["accepted_fresh"] = acc_pass and flags["built_fresh"]

    if has_content and bp_info.get("pass") and mode not in examctl.NO_BLUEPRINT:
        try:
            cov = blueprint.check_text(bp_info["path"], src, mode=mode)
            entry["blueprint"] = {"total": cov.get("total"), "covered": cov.get("covered"),
                                  "missing": cov.get("missing", []), "pass": cov.get("pass")}
            if not cov.get("pass"):
                detail = "、".join(cov.get("missing", [])[:10]) or "；".join(cov.get("problems", [])[:5])
                if flags["delivery"]:
                    err(f"蓝图覆盖未通过：{detail}")
                else:
                    warn(f"蓝图覆盖未通过（未构建）：{detail}")
        except Exception as exc:  # noqa: BLE001
            err(f"蓝图覆盖检查异常：{exc}")

    if not has_content:
        entry["state"] = "todo"
    elif not delivery:
        entry["state"] = "draft"
    elif not flags["built_fresh"]:
        entry["state"] = "needs-build"
    elif not flags["acceptance"]:
        entry["state"] = "needs-accept"
    elif not flags["accepted_fresh"]:
        entry["state"] = "needs-accept"
    else:
        entry["state"] = "accepted"
    entry["flags"] = flags
    return entry


def audit(root_dir: str | Path) -> dict:
    root = Path(root_dir).expanduser().resolve()
    if not root.is_dir():
        raise ValueError(f"目录不存在：{root}")
    root_meta = examctl._yaml_load(root / "project.yaml") if (root / "project.yaml").exists() else {}
    targets = examctl._collect_build_targets(root)
    errors: list[str] = []
    warnings: list[str] = []
    bp = root / "blueprint.tsv"
    bp_info = _blueprint_summary(bp)
    project_modes = [str(m) for m in (root_meta.get("modes") or [t["mode"] for t in targets])]
    non_bp_modes = [m for m in project_modes if m not in examctl.NO_BLUEPRINT]
    if not bp_info.get("exists"):
        if non_bp_modes:
            warnings.append("缺少 blueprint.tsv：无法核对跨册覆盖（可运行 examctl init 补建）")
    else:
        for p in bp_info.get("problems", []):
            errors.append(f"[blueprint] {p}")
        for w in bp_info.get("warnings", []):
            warnings.append(f"[blueprint] {w}")
    if not root_meta:
        warnings.append("缺少 project.yaml：按目录推断形态，建议运行 examctl init 补齐元数据")

    entries = [_audit_entry(t, root, bp_info, errors, warnings) for t in targets]
    entry_by_mode = {e["mode"]: e for e in entries}
    if len(project_modes) > 1:
        for m in project_modes:
            if not (root / m).is_dir():
                warnings.append(f"[project] project.yaml 声明了形态 {m}，但目录不存在")
    pairs_out: dict[str, dict] = {}
    for name, (ans_name, blank_name) in PAIRS.items():
        ans_dir, blank_dir = root / ans_name, root / blank_name
        if not ans_dir.is_dir() and not blank_dir.is_dir():
            continue
        info: dict = {"answers": ans_name, "blank": blank_name, "content": "missing",
                      "questions": "missing", "errors": [], "warnings": []}
        ans_content = ans_dir / "source" / "content.tex"
        blank_content = blank_dir / "source" / "content.tex"
        blank_built = bool(entry_by_mode.get(blank_name, {}).get("flags", {}).get("delivery"))
        if ans_content.exists():
            if not blank_content.exists() or not blank_content.read_text(encoding="utf-8", errors="replace").strip():
                info["content"] = "unsynced"
                msg = f"{blank_name}/source/content.tex 尚未由 {ans_name} 同步"
                info["warnings"].append(msg)
                warnings.append(f"[pair:{name}] {msg}")
            elif ans_content.read_bytes() != blank_content.read_bytes():
                info["content"] = "diff"
                msg = f"{ans_name} 与 {blank_name} 的 content.tex 不一致（运行 sync-blank）"
                info["errors"].append(msg)
                if blank_built:
                    errors.append(f"[pair:{name}] {msg}")
                else:
                    warnings.append(f"[pair:{name}] {msg}")
            else:
                info["content"] = "sync"
        ans_q = ans_dir / "questions.tsv"
        blank_q = blank_dir / "questions.tsv"
        if ans_q.exists():
            if not blank_q.exists():
                info["questions"] = "unsynced"
                warnings.append(f"[pair:{name}] {blank_name}/questions.tsv 缺失")
            elif ans_q.read_bytes() != blank_q.read_bytes():
                info["questions"] = "diff"
                msg = f"{ans_name} 与 {blank_name} 的 questions.tsv 不一致（运行 sync-blank）"
                info["warnings"].append(msg)
                if blank_built:
                    info["errors"].append(msg)
                    errors.append(f"[pair:{name}] {msg}")
                else:
                    warnings.append(f"[pair:{name}] {msg}")
            else:
                info["questions"] = "sync"
        pairs_out[name] = info

    outputs_declared = sorted((bp_info.get("outputs") or {}).keys()) if bp_info.get("exists") else []
    absent_outputs = [m for m in outputs_declared if m not in project_modes]
    # outputs 中声明的形态未必都要在项目建目录；只作提示，不计入 issues
    hints = []
    if absent_outputs:
        hints.append("蓝图 outputs 声明了当前项目未建的形态：" + "、".join(absent_outputs))
    counts = {s: sum(1 for e in entries if e["state"] == s) for s in (
        "todo", "draft", "needs-build", "needs-accept", "accepted")}
    result = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "project": str(root), "course": root_meta.get("course") or root.name,
        "project_modes": project_modes, "blueprint": bp_info,
        "entries": entries, "pairs": pairs_out,
        "counts": counts, "hints": hints,
        "errors": errors, "warnings": warnings, "pass": not errors,
    }
    return result


STATE_LABEL = {
    "todo": "未写", "draft": "待构建", "needs-build": "需重建",
    "needs-accept": "待验收", "accepted": "已验收",
}


def format_report(payload: dict) -> str:
    lines = ["=== Project Audit ===",
             f"project: {payload['project']}",
             f"course: {payload.get('course')}  modes: {', '.join(payload.get('project_modes') or [])}"]
    bp = payload.get("blueprint") or {}
    if bp.get("exists"):
        lines.append(f"blueprint: rows={bp.get('rows', 0)} pass={bp.get('pass')} "
                     f"tiers={bp.get('tier_counts', {})}")
    else:
        lines.append("blueprint: (missing)")
    c = payload.get("counts") or {}
    lines.append("states: " + "  ".join(f"{k}={v}" for k, v in c.items()))
    lines.append("")
    lines.append("形态矩阵：")
    for e in payload.get("entries", []):
        cov = e.get("blueprint")
        cov_txt = ""
        if cov:
            cov_txt = f"  cover={cov.get('covered')}/{cov.get('total')}"
        lines.append(f"  [{STATE_LABEL.get(e['state'], e['state']):<4}] {e['mode']:<16} "
                     f"template={e.get('template') or '-':<16} "
                     f"content={'有' if e.get('flags', {}).get('has_content') else '无'} "
                     f"pdf={'有' if e.get('flags', {}).get('pdf_ok') else '无'} "
                     f"fresh={e.get('flags', {}).get('accepted_fresh')}{cov_txt}")
        for issue in e.get("issues", []):
            lines.append(f"      [ERR] {issue}")
        for warn in e.get("warnings", []):
            lines.append(f"      [WARN] {warn}")
    if payload.get("pairs"):
        lines.append("双版本配对：")
        for name, p in payload["pairs"].items():
            lines.append(f"  {p['answers']} ↔ {p['blank']}: content={p['content']} questions={p['questions']}")
            for msg in p.get("errors", []):
                lines.append(f"      [ERR] {msg}")
            for msg in p.get("warnings", []):
                lines.append(f"      [WARN] {msg}")
    for hint in payload.get("hints", []):
        lines.append(f"  [HINT] {hint}")
    if payload.get("errors"):
        lines.append("")
        lines.append("ERRORS:")
        lines.extend(f"  - {x}" for x in payload["errors"])
    if payload.get("warnings"):
        lines.append("")
        lines.append("WARNINGS:")
        lines.extend(f"  - {x}" for x in payload["warnings"])
    lines.append("")
    lines.append("OVERALL PASS" if payload.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="整项目审计：覆盖矩阵、构建与验收新鲜度、双版本同步")
    ap.add_argument("--dir", required=True, help="项目根（多形态母项目或单册目录）")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--out", default=None, help="把文本报告写入文件")
    args = ap.parse_args()
    try:
        payload = audit(args.dir)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    report = format_report(payload)
    print(json.dumps(payload, ensure_ascii=False, indent=2) if args.json else report, end="")
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(report, encoding="utf-8", newline="\n")
    return 0 if payload["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
