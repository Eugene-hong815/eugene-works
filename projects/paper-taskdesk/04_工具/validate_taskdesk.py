#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Validate the paper taskdesk structure, standalone contract, and routing cases."""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import sys
from pathlib import Path

EXPECTED_IDS = [f"P{i:02d}" for i in range(1, 14)]
REQUIRED_TOP_HEADINGS = [
    "## 0. 最小公共铁律",
    "## 1. 唯一目标",
    "## 2. 适用与不适用",
    "## 3. 输入与缺件处理",
    "## 4. 不变量",
    "## 5. 执行步骤",
    "## 6. 输出物与格式",
    "## 7. 停止条件",
    "## 8. 完成判据",
    "## 9. 交接摘要",
    "## 10. 本卡自检",
]
REQUIRED_SKILL_SECTION = "最新 Skill 接线"
VERSION_RE = re.compile(r"^1\.\d+\.\d+$")
META_RE = re.compile(r"<!--\s*TASKDESK_META\s*(\{.*?\})\s*-->", re.S)
CARD_REF_RE = re.compile(r"\bP(?:0[1-9]|1[0-3])\b")


def load_meta(path: Path) -> dict:
    m = META_RE.search(path.read_text(encoding="utf-8"))
    if not m:
        raise ValueError(f"missing TASKDESK_META: {path.name}")
    return json.loads(m.group(1))


def load_route_module(root: Path):
    route_path = root / "04_工具" / "route.py"
    spec = importlib.util.spec_from_file_location("taskdesk_route", route_path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    sys.modules["taskdesk_route"] = mod
    spec.loader.exec_module(mod)
    return mod


def validate(root: Path) -> dict:
    errors: list[str] = []
    warnings: list[str] = []
    stats: dict[str, int] = {}

    card_dir = root / "02_任务卡"
    card_files = sorted(card_dir.glob("P*.md"))
    ids = []
    cards = {}
    for p in card_files:
        try:
            meta = load_meta(p)
        except Exception as e:  # noqa: BLE001
            errors.append(f"{p.name}: {e}")
            continue
        cid = meta.get("id", "")
        ids.append(cid)
        cards[cid] = meta
        if not p.name.startswith(cid + "_"):
            errors.append(f"{p.name}: 文件名前缀与卡号 {cid} 不一致")
        expected_name = p.stem.split("_", 1)[1] if "_" in p.stem else ""
        if meta.get("name") != expected_name:
            errors.append(f"{p.name}: meta.name={meta.get('name')!r} 与文件名 {expected_name!r} 不一致")
        if not VERSION_RE.fullmatch(str(meta.get("version", ""))):
            errors.append(f"{p.name}: version 必须是 1.x.y 形式")
        skills = meta.get("skills")
        if not isinstance(skills, list) or not skills or not all(isinstance(s, str) and s for s in skills):
            errors.append(f"{p.name}: skills 必须是非空字符串数组")
        for key in ("triggers", "excludes", "outputs"):
            if not isinstance(meta.get(key), list) or not meta.get(key):
                errors.append(f"{p.name}: {key} 必须是非空数组")
        if meta.get("standalone") is not True:
            errors.append(f"{p.name}: standalone 必须为 true")
        if meta.get("may_modify_manuscript") not in (True, False):
            errors.append(f"{p.name}: may_modify_manuscript 必须是布尔值")

        text = p.read_text(encoding="utf-8")
        if text.count("```") % 2 != 0:
            errors.append(f"{p.name}: 代码围栏数量为奇数")
        if not text.endswith("\n"):
            errors.append(f"{p.name}: 文件末尾缺少换行")
        if len(text) < 3000:
            errors.append(f"{p.name}: 文件过短（{len(text)} 字符），可能未完整渲染")
        if text.count(REQUIRED_SKILL_SECTION) != 1:
            errors.append(f"{p.name}: 必须且只能有 1 节“{REQUIRED_SKILL_SECTION}”")
        for h in REQUIRED_TOP_HEADINGS:
            if text.count(h) != 1:
                errors.append(f"{p.name}: 标题 {h!r} 出现 {text.count(h)} 次，应为 1")
        if "数字零变动" not in text:
            errors.append(f"{p.name}: 缺少“数字零变动”")
        if "主张强度" not in text:
            errors.append(f"{p.name}: 缺少“主张强度”")
        if "引文" not in text:
            errors.append(f"{p.name}: 缺少“引文”")
        if meta.get("may_modify_manuscript") is False and "只读诊断" not in text:
            errors.append(f"{p.name}: 只读卡缺少“只读诊断”声明")
        for ref in sorted(set(CARD_REF_RE.findall(text))):
            if ref not in EXPECTED_IDS:
                errors.append(f"{p.name}: 引用不存在的卡号 {ref}")
        for bad in ("TODO", "TBD", "FIXME", "XXX"):
            if bad in text:
                errors.append(f"{p.name}: 出现未完成标记 {bad}")

    if sorted(ids) != EXPECTED_IDS:
        missing = sorted(set(EXPECTED_IDS) - set(ids))
        extra = sorted(set(ids) - set(EXPECTED_IDS))
        errors.append(f"卡号集合不匹配：missing={missing}, extra={extra}")
    stats["cards"] = len(ids)
    stats["card_chars"] = sum(len(p.read_text(encoding='utf-8')) for p in card_files)

    router = (root / "01_环节路由.md").read_text(encoding="utf-8")
    for cid in EXPECTED_IDS:
        if cid not in cards:
            errors.append(f"01_环节路由.md: 引用了不存在的 {cid}")
        elif f"| {cid} | {cards[cid]['name']} |" not in router:
            errors.append(f"01_环节路由.md: 路由表缺少 {cid}")
    for cid, meta in cards.items():
        if f"{cid}_{meta['name']}.md" not in router:
            warnings.append(f"01_环节路由.md: 未在正文中写出 {cid}_{meta['name']}.md 文件名")
    stats["router_ids"] = len(set(re.findall(r"\bP(?:0[1-9]|1[0-3])\b", router)))

    public = (root / "90_公共铁律.md").read_text(encoding="utf-8")
    if public.count("\n## ") < 20:
        errors.append("90_公共铁律.md: 章节数少于 20")
    for must in ("源文件只读", "数字零变动", "主张强度", "作者边界", "交接物", "状态语义",
                 "AI 输入边界", "质疑先打分", "STALE", "披露≠解决"):
        if must not in public:
            errors.append(f"90_公共铁律.md: 缺少 {must}")

    usage_path = root / "00_使用说明.md"
    usage = usage_path.read_text(encoding="utf-8") if usage_path.exists() else ""
    for must in ("2026-12-29", "v1.54", "v1.1"):
        if must not in usage:
            errors.append(f"00_使用说明.md: 缺少版本基线 {must}")

    state = (root / "03_状态与模板" / "91_状态与交接账本.md").read_text(encoding="utf-8")
    for must in ("source_sha256", "numbers_changed", "claims_strength_changed", "next_action"):
        if must not in state:
            errors.append(f"91_状态与交接账本.md: 交接字段缺少 {must}")

    # Routing cases must all pass against the deterministic router.
    cases_path = root / "05_测试" / "routing_cases.json"
    if not cases_path.exists():
        errors.append("缺少 05_测试/routing_cases.json")
    else:
        cases = json.loads(cases_path.read_text(encoding="utf-8")).get("cases", [])
        try:
            route_mod = load_route_module(root)
            route_cards = route_mod.load_cards()
            for c in cases:
                got = [x["id"] for x in (route_mod.route(c["query"], route_cards)["sequence"]
                                         or [route_mod.route(c["query"], route_cards)["primary"]])]
                if got != c["expected"]:
                    errors.append(f"路由失败：{c['query']!r} expected={c['expected']} got={got}")
        except Exception as e:  # noqa: BLE001
            errors.append(f"路由测试无法执行：{e}")
        stats["routing_cases"] = len(cases)

    smap_path = root / "04_工具" / "skill_map.json"
    if not smap_path.exists():
        errors.append("缺少 04_工具/skill_map.json")
    else:
        try:
            smap = json.loads(smap_path.read_text(encoding="utf-8"))
            mcards = smap.get("cards", {})
            if sorted(mcards) != EXPECTED_IDS:
                errors.append(f"skill_map 卡号不齐：{sorted(mcards)}")
            for cid in EXPECTED_IDS:
                mapped = set(mcards.get(cid, {}).get("primary", [])) | set(mcards.get(cid, {}).get("support", []))
                own = set(cards.get(cid, {}).get("skills", []) or [])
                if not own <= mapped:
                    errors.append(f"skill_map {cid} 未覆盖卡内 skills：{sorted(own - mapped)}")
            stats["skill_map_cards"] = len(mcards)
        except Exception as e:  # noqa: BLE001
            errors.append(f"skill_map.json 无法解析：{e}")

    stats["errors"] = len(errors)
    stats["warnings"] = len(warnings)
    return {"ok": not errors, "errors": errors, "warnings": warnings, "stats": stats}


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Validate paper taskdesk")
    ap.add_argument("root", nargs="?", default=".", help="taskdesk root")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--strict", action="store_true", help="warnings also fail")
    args = ap.parse_args(argv)
    result = validate(Path(args.root).resolve())
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"cards={result['stats'].get('cards')} chars={result['stats'].get('card_chars')} "
              f"routing_cases={result['stats'].get('routing_cases')} "
              f"errors={len(result['errors'])} warnings={len(result['warnings'])}")
        for e in result["errors"]:
            print("ERROR", e)
        for w in result["warnings"]:
            print("WARN ", w)
        print("RESULT", "PASS" if result["ok"] and not (args.strict and result["warnings"]) else "FAIL")
    return 0 if result["ok"] and not (args.strict and result["warnings"]) else 1


if __name__ == "__main__":
    raise SystemExit(main())