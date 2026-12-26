#!/usr/bin/env python3
"""核对源材料在 inventory 之后是否保持不变（只读重算 SHA-256）。

inventory.py 现在为每个文件记录完整 sha256；本脚本读取 materials.json，
重新计算每个受管文件的 SHA-256，并列出修改/缺失/新增文件。
旧清单缺少完整 sha256 时直接判失败，要求重跑 inventory，不静默放行。

用法：
  python source_guard.py --inventory materials.json
  python source_guard.py --inventory materials.json --out source_guard.json
退出码 0=源材料未变；1=有修改/缺失/新增/旧清单缺全哈希；2=参数或读取错误。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def sha256_file(path: Path, chunk: int = 1 << 20) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(chunk), b""):
            h.update(block)
    return h.hexdigest()


def _rel_parts(rel: str) -> tuple[str, ...]:
    return tuple(p for p in rel.replace("\\", "/").split("/") if p)


def _scan_new_files(root: Path, tracked: set[str]) -> list[str]:
    new_files: list[str] = []
    if not root.is_dir():
        return new_files
    for p in sorted(root.rglob("*")):
        if not p.is_file():
            continue
        rel_path = p.relative_to(root)
        if any(part.startswith(".") for part in rel_path.parts):
            continue
        rel = rel_path.as_posix()
        if rel not in tracked:
            new_files.append(rel)
    return new_files


def verify_inventory(inventory_path: str | Path, root: str | Path | None = None,
                     check_new: bool = True) -> dict:
    inv_path = Path(inventory_path).expanduser().resolve()
    data = json.loads(inv_path.read_text(encoding="utf-8"))
    records = data.get("files")
    if not isinstance(records, list):
        raise ValueError("materials.json 缺少 files 列表")
    if root is None:
        root_str = data.get("root")
        if not root_str:
            raise ValueError("materials.json 无 root，且未提供 --root")
        root_path = Path(root_str).expanduser().resolve()
    else:
        root_path = Path(root).expanduser().resolve()
    modified: list[str] = []
    missing: list[str] = []
    missing_sha256: list[str] = []
    checked = 0
    tracked: set[str] = set()
    for rec in records:
        if not isinstance(rec, dict):
            continue
        rel = str(rec.get("rel") or "").replace("\\", "/")
        if not rel and rec.get("path"):
            try:
                rel = Path(str(rec["path"])).resolve().relative_to(root_path).as_posix()
            except Exception:
                rel = Path(str(rec["path"])).name
        tracked.add(rel)
        expected = str(rec.get("sha256") or "").strip()
        if not expected:
            missing_sha256.append(rel)
            continue
        path = root_path.joinpath(*_rel_parts(rel))
        if not path.exists() or not path.is_file():
            missing.append(rel)
            continue
        checked += 1
        actual = sha256_file(path)
        if actual != expected:
            modified.append(rel)
    new_files = _scan_new_files(root_path, tracked) if check_new else []
    problems: list[str] = []
    if missing_sha256:
        problems.append(f"清单缺少完整 sha256：{len(missing_sha256)} 个（请重跑 inventory）")
    if modified:
        problems.append(f"源材料被修改：{len(modified)} 个")
    if missing:
        problems.append(f"源材料缺失：{len(missing)} 个")
    if new_files:
        problems.append(f"源目录出现清单外新增文件：{len(new_files)} 个")
    return {
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "inventory": str(inv_path),
        "root": str(root_path),
        "checked": checked,
        "recorded": len(records),
        "modified": modified[:50],
        "missing": missing[:50],
        "missing_sha256": missing_sha256[:50],
        "new_files": new_files[:50],
        "modified_count": len(modified),
        "missing_count": len(missing),
        "missing_sha256_count": len(missing_sha256),
        "new_files_count": len(new_files),
        "problems": problems,
        "pass": not problems,
    }


def format_report(rep: dict) -> str:
    lines = [
        "=== Source Material Integrity ===",
        f"inventory: {rep.get('inventory')}",
        f"root: {rep.get('root')}",
        f"recorded: {rep.get('recorded')}  checked: {rep.get('checked')}",
        f"modified: {rep.get('modified_count')}  missing: {rep.get('missing_count')}  "
        f"new_files: {rep.get('new_files_count')}  missing_sha256: {rep.get('missing_sha256_count')}",
    ]
    for key in ("modified", "missing", "new_files", "missing_sha256"):
        vals = rep.get(key) or []
        for rel in vals[:10]:
            lines.append(f"  {key}: {rel}")
    for prob in rep.get("problems", []):
        lines.append(f"  [ISSUE] {prob}")
    lines.append("OVERALL PASS" if rep.get("pass") else "OVERALL FAIL")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="源材料只读完整性核对")
    ap.add_argument("--inventory", required=True, help="inventory.py 生成的 materials.json")
    ap.add_argument("--root", default=None, help="覆盖 materials.json 中的 root")
    ap.add_argument("--no-new-check", action="store_true", help="不检查清单外新增文件")
    ap.add_argument("--out", default=None, help="写出 JSON 报告")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    try:
        rep = verify_inventory(args.inventory, root=args.root, check_new=not args.no_new_check)
    except Exception as exc:  # noqa: BLE001
        print(f"[ERROR] {exc}")
        return 2
    report = format_report(rep)
    print(report)
    if args.json:
        print(json.dumps(rep, ensure_ascii=False, indent=2))
    if args.out:
        p = Path(args.out)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps(rep, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0 if rep.get("pass") else 1


if __name__ == "__main__":
    raise SystemExit(main())
