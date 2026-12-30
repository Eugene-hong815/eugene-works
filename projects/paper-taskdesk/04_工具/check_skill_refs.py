#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Check that skills referenced by the taskdesk exist in a skill directory.

Usage:
    python 04_工具/check_skill_refs.py .
    python 04_工具/check_skill_refs.py . --skills-dir "%USERPROFILE%\\.qoder-cn\\skills"
    python 04_工具/check_skill_refs.py . --skills-dir "<核心技能包>\\skills" --json
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

SKILL_TOKEN_RE = re.compile(
    r"\b(?:econ-paper-[a-z]+|paper-goal|paper-review-kit|lit-research-kit|cn-deai-polish|"
    r"course-report-studio|academic-deck-studio|academic_niceslides|deai-master|"
    r"mono-elsevier-review|econometrics|docx-format-normalize|pdfkit-py|paper-search|"
    r"paper-reader|paper-clinic|stata)\b"
)
DEFAULT_SKILL_DIRS = [
    Path.home() / ".qoder-cn" / "skills",
    Path.home() / ".agents" / "skills",
]


def load_map(root: Path) -> dict:
    return json.loads((root / "04_工具" / "skill_map.json").read_text(encoding="utf-8"))


def required_skills(mapping: dict) -> list[str]:
    names: set[str] = set()
    for card in mapping["cards"].values():
        names.update(card.get("primary", []))
        names.update(card.get("support", []))
    names.update(mapping.get("out_of_scope", {}).keys())
    return sorted(names)


def doc_tokens(root: Path) -> dict[str, list[str]]:
    found: dict[str, set[str]] = {}
    for p in sorted(root.rglob("*.md")):
        if p.name == "SHA256SUMS.txt":
            continue
        rel = p.relative_to(root).as_posix()
        for tok in SKILL_TOKEN_RE.findall(p.read_text(encoding="utf-8")):
            found.setdefault(tok, set()).add(rel)
    return {k: sorted(v) for k, v in sorted(found.items())}


def script_index(skills_dir: Path) -> set[str]:
    names: set[str] = set()
    for p in skills_dir.rglob("*.py"):
        names.add(p.stem)
    return names


def expand_dirs(skills_dirs: list[Path] | None) -> list[Path]:
    out: list[Path] = []
    seen: set[str] = set()
    for d in skills_dirs or []:
        for cand in (d, d.parent / "extras" / "plugin_skills"):
            key = str(cand)
            if cand.exists() and key not in seen:
                seen.add(key)
                out.append(cand)
    return out


def check(root: Path, skills_dir: Path | list[Path] | None) -> dict:
    if isinstance(skills_dir, (str, Path)):
        skills_dirs = [Path(skills_dir)]
    else:
        skills_dirs = [Path(x) for x in (skills_dir or [])]
    roots = expand_dirs(skills_dirs)
    mapping = load_map(root)
    req = required_skills(mapping)
    tokens = doc_tokens(root)
    result: dict = {
        "root": str(root),
        "skills_dir": [str(d) for d in roots],
        "required_skills": req,
        "errors": [],
        "warnings": [],
        "stats": {},
    }
    for name in req:
        if name not in tokens:
            result["warnings"].append(f"mapped skill never mentioned in taskdesk docs: {name}")
    for tok in tokens:
        if tok not in req:
            result["warnings"].append(f"doc mentions skill outside skill_map.json: {tok}")

    gates: set[str] = set()
    for card in mapping["cards"].values():
        gates.update(card.get("gates", []))

    if roots:
        available: set[str] = set()
        for d in roots:
            for child in d.iterdir():
                if child.is_dir() and not child.name.startswith("_"):
                    available.add(child.name)
        for name in req:
            if name not in available:
                result["errors"].append(f"required skill missing from skills dirs: {name}")
        scripts: set[str] = set()
        for d in roots:
            scripts |= script_index(d)
        for g in sorted(gates):
            if g not in scripts:
                result["errors"].append(f"gate script missing from skills dirs: {g}.py")
        result["stats"]["scripts_indexed"] = len(scripts)
        result["stats"]["available_skills"] = len(available)
    else:
        result["warnings"].append("SKILLS_DIR_UNAVAILABLE: skill existence not checked")
    result["stats"]["required_skills"] = len(req)
    result["stats"]["doc_skill_tokens"] = len(tokens)
    result["stats"]["gates"] = len(gates)
    result["ok"] = not result["errors"]
    return result


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Check taskdesk skill references against a skills dir")
    ap.add_argument("root", nargs="?", default=".")
    ap.add_argument("--skills-dir", action="append", help="skill dir (repeatable); sibling extras/plugin_skills is auto-added")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    root = Path(args.root).resolve()
    sdirs = [Path(s).resolve() for s in args.skills_dir] if args.skills_dir else [d for d in DEFAULT_SKILL_DIRS if d.exists()]
    result = check(root, sdirs)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        s = result["stats"]
        print(f"required_skills={s.get('required_skills')} doc_tokens={s.get('doc_skill_tokens')} "
              f"gates={s.get('gates')} errors={len(result['errors'])} warnings={len(result['warnings'])}")
        for e in result["errors"]:
            print("ERROR", e)
        for w in result["warnings"]:
            print("WARN ", w)
        print("RESULT", "PASS" if result["ok"] else "FAIL")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
