#!/usr/bin/env python3
"""一条命令串起课件/材料预处理链：清点→提取→审计→原子化→块级→结构对比(crossmap)→可选渲染/闭环/金标/数值核对。

只读输入材料；所有产物写入独立 --out 目录；每阶段日志写入 logs/<stage>.log，
统一清单 pipeline_manifest.json 与可读报告 pipeline_report.txt。

用法：
  python pipeline.py --input "材料目录" --out pipeline_out
  python pipeline.py --input "材料目录" --out pipeline_out --render --checklist scope.tsv --tex-dir source
  python pipeline.py --input "材料目录" --out pipeline_out --numbers --tex-dir source --number-allow number_allow.tsv
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

import source_guard

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCRIPT_DIR = Path(__file__).resolve().parent
PPTX_EXTS = {".pptx", ".pptm"}
PDF_EXTS = {".pdf"}
LEGACY_EXTS = {".ppt"}
DECK_EXTS = PPTX_EXTS | PDF_EXTS


def _parse_ext(value: str | None) -> set[str]:
    if not value:
        return set()
    return {x.strip().lower() if x.strip().startswith(".") else "." + x.strip().lower()
            for x in value.split(",") if x.strip()}


def _overlaps(a: Path, b: Path) -> bool:
    try:
        return a == b or a.is_relative_to(b) or b.is_relative_to(a)
    except ValueError:
        return False


def _find_decks(source: Path, ext_filter: set[str], include_legacy: bool = False) -> list[Path]:
    allowed = DECK_EXTS | (LEGACY_EXTS if include_legacy else set())
    if source.is_file():
        if source.suffix.lower() not in allowed:
            return []
        if ext_filter and source.suffix.lower() not in ext_filter:
            return []
        return [source]
    decks = [p for p in sorted(source.rglob("*")) if p.is_file() and p.suffix.lower() in allowed]
    if ext_filter:
        decks = [p for p in decks if p.suffix.lower() in ext_filter]
    return decks


def _audit_only(ext_filter: set[str]) -> str | None:
    if not ext_filter:
        return None
    has_pptx = bool(ext_filter & PPTX_EXTS)
    has_pdf = ".pdf" in ext_filter
    if has_pptx and not has_pdf:
        return "pptx"
    if has_pdf and not has_pptx:
        return "pdf"
    return None


def _read_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def _run_stage(name: str, script: str, args: list, logs_dir: Path,
               allowed=(0,), note: str = "") -> dict:
    cmd = [sys.executable, "-X", "utf8", str(SCRIPT_DIR / script)] + [str(a) for a in args]
    env = dict(os.environ)
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    start = time.perf_counter()
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                              errors="replace", env=env)
        rc, stdout, stderr = proc.returncode, proc.stdout or "", proc.stderr or ""
        status = "ok" if rc == 0 else ("findings" if rc in allowed else "failed")
    except Exception as exc:  # noqa: BLE001
        rc, stdout, stderr, status = -1, "", str(exc), "failed"
    elapsed = round(time.perf_counter() - start, 2)
    logs_dir.mkdir(parents=True, exist_ok=True)
    log_text = (f"$ {' '.join(cmd)}\n\n[exit] {rc}  [status] {status}  [elapsed] {elapsed}s\n\n"
                f"--- stdout ---\n{stdout}\n--- stderr ---\n{stderr}\n")
    (logs_dir / f"{name}.log").write_text(log_text, encoding="utf-8", newline="\n")
    warnings = [ln.strip() for ln in stdout.splitlines()
                if ln.strip().startswith("[提示]") or "[跳过/失败]" in ln]
    return {
        "stage": name, "script": script, "status": status, "exit_code": rc,
        "elapsed_s": elapsed, "note": note, "warnings": warnings,
        "log": f"logs/{name}.log",
    }


def _summaries(out: Path, active: set[str]) -> dict:
    result: dict = {}
    inv = _read_json(out / "inventory" / "materials.json")
    if inv and "inventory" in active:
        result["inventory"] = {
            "files": inv.get("summary", {}).get("files"),
            "roles": inv.get("summary", {}).get("roles"),
            "unreadable": inv.get("summary", {}).get("unreadable", []),
        }
    raw = _read_json(out / "raw" / "manifest.json")
    if isinstance(raw, list) and "extract_text" in active:
        result["extract"] = {
            "ok": sum(1 for m in raw if m.get("status") == "ok"),
            "skipped": sum(1 for m in raw if m.get("status") == "skipped"),
            "error": sum(1 for m in raw if m.get("status") == "error"),
        }
        parities = [m.get("backup_parity") for m in raw
                    if isinstance(m, dict) and m.get("backup_parity")]
        if parities:
            counts: dict[str, int] = {}
            for p in parities:
                key = str(p.get("status", "unknown"))
                counts[key] = counts.get(key, 0) + 1
            result["extract"]["backup_parity"] = counts
    audit = _read_json(out / "audit" / "ppt_audit.json")
    if audit and "slide_audit" in active:
        result["audit"] = {"counts": audit.get("counts", {}), "by_layout": audit.get("by_layout", {})}
    atoms = _read_json(out / "atoms" / "atoms_summary.json")
    if atoms and "atomize" in active:
        result["atomize"] = {k: atoms.get(k) for k in (
            "atoms", "by_kind", "by_decision", "signal_joined", "signal_ambiguous_rows")}
    blocks = _read_json(out / "blocks" / "block_summary.json")
    if blocks and "blockify" in active:
        result["blockify"] = {k: blocks.get(k) for k in (
            "slides", "blocks", "atoms_in_blocks", "dropped_atoms", "audit_only_slides",
            "blocks_needing_review", "slides_needing_review", "by_role", "by_bucket")}
    cross = _read_json(out / "crossmap" / "compare_summary.json")
    if cross and "crossmap" in active:
        result["crossmap"] = {k: cross.get(k) for k in (
            "subject", "materials", "content_blocks", "chapters", "sections", "topics",
            "compare_total", "compare_by_axis", "compare_by_scope", "compare_conflicts",
            "matrix_rows", "matrix_covered", "matrix_missing")}
    renders = _read_json(out / "renders" / "render_audit.json")
    if renders and "render_slides" in active:
        result["render"] = {"counts": renders.get("counts", {}), "warnings": renders.get("warnings", [])}
    closure = _read_json(out / "closure" / "closure_summary.json")
    if closure and "trace_coverage" in active:
        result["closure"] = {k: closure.get(k) for k in (
            "items", "units", "matched_units", "unmapped_units", "by_status", "pass")}
    gold = _read_json(out / "gold_eval" / "gold_summary.json")
    if gold and "gold_eval" in active:
        result["gold_eval"] = {k: gold.get(k) for k in (
            "items", "slides", "block_hits", "block_recall", "atom_hits", "atom_recall",
            "slides_all_hit", "misses", "pass")}
    nums = _read_json(out / "numbers" / "number_audit.json")
    if nums and "number_audit" in active:
        result["number_audit"] = {k: nums.get(k) for k in (
            "tokens", "unique_tokens", "by_status", "needs_review", "unresolved_tokens",
            "meta_files_skipped", "pass")}
    return result


def _write_reports(out: Path, payload: dict) -> None:
    (out / "pipeline_manifest.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [
        "=== exam-review-booklet Pipeline ===",
        f"input: {payload['input']}",
        f"output: {payload['output']}",
        f"prefer: {payload['prefer']}",
        "",
        "--- stages ---",
    ]
    for st in payload["stages"]:
        lines.append(f"{st['stage']:<16} {st['status']:<9} exit={st.get('exit_code', '-')} "
                     f"elapsed={st.get('elapsed_s', '-')}s {st.get('note', '')}")
    lines.append("")
    lines.append("--- summaries ---")
    lines.append(json.dumps(payload.get("summaries", {}), ensure_ascii=False, indent=2))
    si = payload.get("source_integrity")
    if si:
        lines.append("")
        lines.append("--- source integrity ---")
        lines.append(f"pass={si.get('pass')} kind={si.get('kind')} checked={si.get('checked')} "
                     f"modified={si.get('modified_count')} missing={si.get('missing_count')} "
                     f"new={si.get('new_files_count')} missing_sha256={si.get('missing_sha256_count')}")
        for prob in si.get("problems", [])[:10]:
            lines.append(f"- {prob}")
    warnings = payload.get("warnings", [])
    if warnings:
        lines.append("")
        lines.append("--- warnings ---")
        lines.extend(warnings)
    lines.append("")
    lines.append("--- boundaries ---")
    lines.extend(f"- {b}" for b in payload.get("boundaries", []))
    (out / "pipeline_report.txt").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def run_pipeline(input_path: str | Path, out_dir: str | Path, prefer: str = "pptx",
                 ext: str | None = None, no_assets: bool = False, render: bool = False,
                 render_all: bool = False, render_dpi: int = 130,
                 checklist: str | Path | None = None, tex_dir: str | Path | None = None,
                 gold: str | Path | None = None, numbers: bool = False,
                 number_allow: str | Path | None = None, convert_ppt: bool = False,
                 materials: str | Path | None = None, structure: str | Path | None = None,
                 blueprint: str | Path | None = None, subject: str = "本学科",
                 crossmap: bool = True) -> dict:
    source = Path(input_path).expanduser().resolve()
    out = Path(out_dir).expanduser().resolve()
    if not source.exists():
        raise ValueError(f"输入不存在：{source}")
    if _overlaps(source, out):
        raise ValueError("输出目录必须与输入材料完全分开（不能是输入本身、上级或子目录）")
    if numbers and not tex_dir:
        raise ValueError("--numbers 需要同时提供 --tex-dir 成稿目录")
    render = bool(render or render_all)
    ext_filter = _parse_ext(ext)
    out.mkdir(parents=True, exist_ok=True)
    source_snapshot = None
    if source.is_file():
        try:
            source_snapshot = {"path": str(source), "sha256": source_guard.sha256_file(source)}
        except Exception as exc:  # noqa: BLE001
            source_snapshot = {"path": str(source), "sha256": None, "error": str(exc)}
    logs_dir = out / "logs"
    stages: list[dict] = []
    warnings: list[str] = []

    def run(name: str, script: str, args: list, allowed=(0,), note: str = "") -> dict:
        st = _run_stage(name, script, args, logs_dir, allowed=allowed, note=note)
        stages.append(st)
        warnings.extend(st.get("warnings", []))
        print(f"[{st['status']}] {name} ({st['elapsed_s']}s) {st.get('note', '')}")
        if st["status"] == "failed":
            print(f"[ERROR] 阶段 {name} 失败，日志：{logs_dir / (name + '.log')}")
        return st

    # 1 inventory
    if source.is_dir():
        st = run("inventory", "inventory.py",
                 ["--root", source, "--out", out / "inventory" / "materials.json"])
        st["outputs"] = ["inventory/materials.json"]
    else:
        stages.append({"stage": "inventory", "status": "skipped", "exit_code": 0,
                       "elapsed_s": 0, "note": "单个文件输入，跳过材料清点", "outputs": []})
        print("[skipped] inventory (单个文件输入)")

    # 2 extract
    extract_args = ["--input", source, "--out", out / "raw", "--prefer", prefer]
    if ext:
        extract_args += ["--ext", ext]
    if convert_ppt:
        extract_args.append("--convert-ppt")
    st = run("extract_text", "extract_text.py", extract_args)
    st["outputs"] = ["raw/manifest.json"]
    if st["status"] == "failed":
        return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 3 audit
    decks = _find_decks(source, ext_filter, include_legacy=convert_ppt)
    slides_tsv = out / "audit" / "slides.tsv"
    if decks:
        audit_args = ["--input", source, "--out", out / "audit", "--prefer", prefer]
        if no_assets:
            audit_args.append("--no-assets")
        if convert_ppt:
            audit_args.append("--convert-ppt")
        only = _audit_only(ext_filter)
        if only:
            audit_args += ["--only", only]
        st = run("slide_audit", "slide_audit.py", audit_args)
        st["outputs"] = ["audit/slides.tsv", "audit/ppt_audit.json"]
        if st["status"] == "failed":
            return _finish(out, source, prefer, stages, warnings, source_snapshot)
    else:
        stages.append({"stage": "slide_audit", "status": "skipped", "exit_code": 0,
                       "elapsed_s": 0, "note": "未发现 .pptx/.pptm/.pdf 或 --ext 排除了课件格式",
                       "outputs": []})
        print("[skipped] slide_audit (未发现可审计课件)")

    # 4 atomize
    atoms_tsv = out / "atoms" / "atoms.tsv"
    atom_args = ["--raw-dir", out / "raw", "--out", atoms_tsv,
                 "--summary-json", out / "atoms" / "atoms_summary.json"]
    if slides_tsv.exists():
        atom_args += ["--slides-tsv", slides_tsv]
    st = run("atomize", "atomize.py", atom_args)
    st["outputs"] = ["atoms/atoms.tsv", "atoms/atoms_summary.json"]
    if st["status"] == "failed":
        return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 5 blockify
    blocks_tsv = out / "blocks" / "blocks.tsv"
    block_args = ["--atoms", atoms_tsv, "--out", out / "blocks"]
    if slides_tsv.exists():
        block_args += ["--slides-tsv", slides_tsv]
    st = run("blockify", "blockify.py", block_args)
    st["outputs"] = ["blocks/blocks.tsv", "blocks/slide_blocks.tsv", "blocks/block_summary.json"]
    if st["status"] == "failed":
        return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 5b crossmap: 章节/板块结构与横纵对比（默认运行，--no-crossmap 跳过）
    if crossmap:
        cross_args = ["--atoms", atoms_tsv, "--blocks", blocks_tsv, "--out", out / "crossmap"]
        slide_blocks = out / "blocks" / "slide_blocks.tsv"
        if slide_blocks.exists():
            cross_args += ["--slide-blocks", slide_blocks]
        if materials:
            cross_args += ["--materials", materials]
        if structure:
            cross_args += ["--structure", structure]
        if blueprint:
            cross_args += ["--blueprint", blueprint]
        if subject:
            cross_args += ["--subject", subject]
        st = run("crossmap", "crossmap.py", cross_args)
        st["outputs"] = ["crossmap/materials_map.tsv", "crossmap/chapter_blocks.tsv",
                         "crossmap/atom_places.tsv", "crossmap/compare_blocks.tsv",
                         "crossmap/compare_items.tsv", "crossmap/compare_matrix.tsv",
                         "crossmap/compare_summary.json", "crossmap/compare_report.txt"]
        if st["status"] == "failed":
            return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 6 optional render
    if render:
        if not slides_tsv.exists():
            stages.append({"stage": "render_slides", "status": "skipped", "exit_code": 0,
                           "elapsed_s": 0, "note": "无 slides.tsv，跳过渲染", "outputs": []})
            print("[skipped] render_slides (无 slides.tsv)")
        else:
            render_args = ["--input", source, "--from-audit", slides_tsv,
                           "--out", out / "renders", "--dpi", str(render_dpi)]
            if render_all:
                render_args.append("--all")
            if convert_ppt:
                render_args.append("--convert-ppt")
            st = run("render_slides", "render_slides.py", render_args)
            st["outputs"] = ["renders/render_manifest.tsv", "renders/render_audit.json"]
            if st["status"] == "failed":
                return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 7 optional coverage closure
    if checklist:
        if not blocks_tsv.exists():
            stages.append({"stage": "trace_coverage", "status": "skipped", "exit_code": 0,
                           "elapsed_s": 0, "note": "无 blocks.tsv，跳过覆盖闭环", "outputs": []})
        else:
            closure_args = ["--blocks", blocks_tsv, "--checklist", checklist,
                            "--out", out / "closure"]
            if tex_dir:
                closure_args += ["--tex-dir", tex_dir]
            st = run("trace_coverage", "trace_coverage.py", closure_args, allowed=(0, 1))
            st["outputs"] = ["closure/closure.tsv", "closure/unmapped_units.tsv",
                             "closure/closure_summary.json"]
            if st["status"] == "failed":
                return _finish(out, source, prefer, stages, warnings, source_snapshot)

    # 8 optional gold calibration
    if gold:
        if not blocks_tsv.exists():
            stages.append({"stage": "gold_eval", "status": "skipped", "exit_code": 0,
                           "elapsed_s": 0, "note": "无 blocks.tsv，跳过金标校准", "outputs": []})
        else:
            gold_args = ["--gold", gold, "--blocks", blocks_tsv, "--out", out / "gold_eval"]
            if atoms_tsv.exists():
                gold_args += ["--atoms", atoms_tsv]
            st = run("gold_eval", "gold_eval.py", gold_args, allowed=(0, 1))
            st["outputs"] = ["gold_eval/gold_eval.tsv", "gold_eval/gold_summary.json"]

    # 9 optional numeric provenance
    if numbers:
        number_args = ["--tex-dir", tex_dir, "--source", out / "raw", "--out", out / "numbers"]
        if number_allow:
            number_args += ["--allow", number_allow]
        st = run("number_audit", "number_audit.py", number_args, allowed=(0, 1))
        st["outputs"] = ["numbers/number_audit.tsv", "numbers/number_audit.json"]
        if st["status"] == "failed":
            return _finish(out, source, prefer, stages, warnings, source_snapshot)

    return _finish(out, source, prefer, stages, warnings, source_snapshot)


def _finish(out: Path, source: Path, prefer: str, stages: list[dict], warnings: list[str],
            source_snapshot: dict | None = None) -> dict:
    active = {s.get("stage", "") for s in stages if s.get("status") in ("ok", "findings")}
    stale = []
    for stage, rel in (("crossmap", "crossmap/compare_summary.json"),
                       ("render_slides", "renders/render_audit.json"),
                       ("trace_coverage", "closure/closure_summary.json"),
                       ("gold_eval", "gold_eval/gold_summary.json"),
                       ("number_audit", "numbers/number_audit.json")):
        if stage not in active and (out / rel).exists():
            stale.append(rel.split("/")[0])
    if stale:
        warnings = list(warnings) + [f"输出目录存在上次遗留产物（本次未运行对应阶段，未纳入汇总）：{'、'.join(stale)}"]

    inv_path = out / "inventory" / "materials.json"
    if inv_path.exists():
        try:
            source_integrity = source_guard.verify_inventory(inv_path)
            source_integrity["kind"] = "inventory"
        except Exception as exc:  # noqa: BLE001
            source_integrity = {
                "pass": False, "kind": "inventory", "inventory": str(inv_path),
                "root": str(source), "checked": 0, "modified": [], "missing": [],
                "new_files": [], "missing_sha256": [], "modified_count": 0,
                "missing_count": 0, "new_files_count": 0, "missing_sha256_count": 0,
                "problems": [f"完整性核对失败：{exc}"],
            }
    elif source.is_file():
        if source_snapshot and source_snapshot.get("sha256"):
            try:
                actual = source_guard.sha256_file(source)
                ok = actual == source_snapshot["sha256"]
                source_integrity = {
                    "pass": ok, "kind": "single_file", "root": str(source),
                    "checked": 1, "modified": [] if ok else [str(source)],
                    "missing": [], "new_files": [], "missing_sha256": [],
                    "modified_count": 0 if ok else 1, "missing_count": 0,
                    "new_files_count": 0, "missing_sha256_count": 0,
                    "problems": [] if ok else ["输入文件在流水线运行期间被修改"],
                }
            except Exception as exc:  # noqa: BLE001
                source_integrity = {
                    "pass": False, "kind": "single_file", "root": str(source),
                    "checked": 0, "modified": [], "missing": [], "new_files": [],
                    "missing_sha256": [], "modified_count": 0, "missing_count": 0,
                    "new_files_count": 0, "missing_sha256_count": 0,
                    "problems": [f"无法重读输入文件：{exc}"],
                }
        else:
            source_integrity = {
                "pass": False, "kind": "single_file", "root": str(source), "checked": 0,
                "modified": [], "missing": [], "new_files": [], "missing_sha256": [],
                "modified_count": 0, "missing_count": 0, "new_files_count": 0,
                "missing_sha256_count": 0,
                "problems": [f"无法取得初始文件哈希：{(source_snapshot or {}).get('error', 'unknown')}"],
            }
    else:
        source_integrity = {
            "pass": False, "kind": "unknown", "root": str(source), "inventory": str(inv_path),
            "checked": 0, "modified": [], "missing": [], "new_files": [], "missing_sha256": [],
            "modified_count": 0, "missing_count": 0, "new_files_count": 0,
            "missing_sha256_count": 0,
            "problems": ["缺少 inventory/materials.json，无法核对源材料完整性"],
        }
    if not source_integrity.get("pass"):
        warnings = list(warnings) + [
            "源材料完整性核对未通过：" + "；".join(source_integrity.get("problems") or ["unknown"])]

    payload = {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "input": str(source), "output": str(out), "prefer": prefer,
        "stages": stages,
        "summaries": _summaries(out, active),
        "source_integrity": source_integrity,
        "warnings": list(dict.fromkeys(warnings)),
        "failed": any(s.get("status") == "failed" for s in stages) or not source_integrity.get("pass"),
        "boundaries": [
            "各阶段只是文本/规则/关键词候选，颜色/信号/块级/覆盖结果不写成必考",
            "red/绿/蓝信号与渲染页只作抽读核对线索；未做全册人工校对",
            "trace_coverage / gold_eval / number_audit 返回 1 表示有缺口/漏配/待核数字，写入 findings 不算运行失败",
            "number_audit 只溯源数字是否在 raw 源文本出现，计算结果/生成性建议数需写 --number-allow；不判断用法正确",
            "PPTX 渲染/旧版 .ppt 转换依赖本机 LibreOffice；转换件写在各阶段输出目录的 _converted/，源文件不改；有同 stem PDF 时 extract_text 会写 backup_parity（仅页数/文本相似度核对，不等同逐页目视）",
            "convert-ppt 转换失败时若有同 stem PDF 会回退到 PDF；无 PDF 则会记录 error",
            "PDF 表格与公式图仍需原页核对",
            "source_integrity 在阶段结束后重算清单内源文件 SHA-256 并检查缺失/新增；只证明文件未变，不证明提取内容正确",
        ],
    }
    _write_reports(out, payload)
    return payload


def main() -> int:
    parser = argparse.ArgumentParser(description="一条命令串起材料预处理链")
    parser.add_argument("--input", required=True, help="材料目录或单个文件")
    parser.add_argument("--out", default="pipeline_out", help="输出目录（必须与输入分开）")
    parser.add_argument("--prefer", choices=["pptx", "pdf", "both"], default="pptx",
                        help="同 stem 同时有 PPTX/PDF 时的主口径，默认 pptx")
    parser.add_argument("--ext", default=None, help="只处理指定扩展名，传给 extract_text.py")
    parser.add_argument("--no-assets", action="store_true", help="不导出 PPT 图片/表格/图表资源")
    parser.add_argument("--render", action="store_true", help="按审计 flags 渲染高风险页 PNG")
    parser.add_argument("--render-all", action="store_true", help="配合 --render，全册渲染")
    parser.add_argument("--render-dpi", type=int, default=130)
    parser.add_argument("--checklist", default=None, help="scope.tsv 或 exam_questions.tsv")
    parser.add_argument("--tex-dir", default=None, help="成稿 tex 目录（配合 --checklist / --numbers）")
    parser.add_argument("--gold", default=None, help="小样本金标 gold.tsv（可选）")
    parser.add_argument("--numbers", action="store_true",
                        help="对 tex 成稿做数字溯源（需 --tex-dir；源取本次 raw/ 文本）")
    parser.add_argument("--number-allow", default=None,
                        help="数字允许表（token<TAB>理由<TAB>可选 file[:line] 作用域）")
    parser.add_argument("--convert-ppt", action="store_true",
                        help="用 LibreOffice 转存旧版 .ppt（写各阶段 _converted/）后提取/审计/渲染")
    parser.add_argument("--materials", default=None, help="资料登记表 materials.tsv（同科多资料原子化）")
    parser.add_argument("--structure", default=None, help="章节/节映射表 structure.tsv（可选）")
    parser.add_argument("--blueprint", default=None, help="蓝图 blueprint.tsv（用作主题对齐锚点）")
    parser.add_argument("--subject", default="本学科", help="未提供 materials.tsv 时的学科名")
    parser.add_argument("--no-crossmap", action="store_true", help="跳过资料原子化与横纵对比阶段")
    args = parser.parse_args()
    try:
        res = run_pipeline(args.input, args.out, prefer=args.prefer, ext=args.ext,
                           no_assets=args.no_assets, render=args.render,
                           render_all=args.render_all, render_dpi=args.render_dpi,
                           checklist=args.checklist, tex_dir=args.tex_dir, gold=args.gold,
                           numbers=args.numbers, number_allow=args.number_allow,
                           convert_ppt=args.convert_ppt, materials=args.materials,
                           structure=args.structure, blueprint=args.blueprint,
                           subject=args.subject, crossmap=not args.no_crossmap)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    out = Path(args.out).expanduser().resolve()
    print(f"已写入 {out} ：pipeline_manifest.json / pipeline_report.txt / logs/")
    print(f"阶段：{[(s['stage'], s['status']) for s in res['stages']]}")
    return 2 if res["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
