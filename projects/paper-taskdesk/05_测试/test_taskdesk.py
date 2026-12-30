#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Tests for the paper taskdesk."""
from __future__ import annotations

import importlib.util
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load_module(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


route = load_module("taskdesk_route_test", ROOT / "04_工具" / "route.py")
validate = load_module("taskdesk_validate_test", ROOT / "04_工具" / "validate_taskdesk.py")
invariants = load_module("taskdesk_invariants_test", ROOT / "04_工具" / "check_invariants.py")
skill_refs = load_module("taskdesk_skill_refs_test", ROOT / "04_工具" / "check_skill_refs.py")


class TestTaskdesk(unittest.TestCase):
    def test_validate_passes_clean(self):
        result = validate.validate(ROOT)
        self.assertEqual([], result["errors"])
        self.assertEqual([], result["warnings"])
        self.assertEqual(13, result["stats"]["cards"])
        cases = json.loads((ROOT / "05_测试" / "routing_cases.json").read_text(encoding="utf-8"))["cases"]
        self.assertEqual(len(cases), result["stats"]["routing_cases"])
        self.assertGreaterEqual(len(cases), 110)
        self.assertEqual(13, result["stats"]["skill_map_cards"])

    def test_all_cards_have_required_sections(self):
        for p in sorted((ROOT / "02_任务卡").glob("P*.md")):
            text = p.read_text(encoding="utf-8")
            for h in validate.REQUIRED_TOP_HEADINGS:
                self.assertEqual(1, text.count(h), f"{p.name} missing/duplicated {h}")

    def test_routing_cases(self):
        cards = route.load_cards()
        cases = json.loads((ROOT / "05_测试" / "routing_cases.json").read_text(encoding="utf-8"))["cases"]
        for c in cases:
            result = route.route(c["query"], cards)
            got = [x["id"] for x in (result["sequence"] or [result["primary"]])]
            self.assertEqual(c["expected"], got, c["query"])

    def test_default_is_readonly_scan(self):
        cards = route.load_cards()
        result = route.route("我有一篇论文，帮我看看", cards)
        self.assertEqual("P05", result["primary"]["id"])
        self.assertFalse(cards["P05"]["may_modify_manuscript"])

    def test_sequence_language_before_format(self):
        cards = route.load_cards()
        result = route.route("排版前先语言精修", cards)
        self.assertEqual(["P06", "P08"], [x["id"] for x in result["sequence"]])

    def test_state_next_card(self):
        cards = route.load_cards()
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "论文状态卡.md"
            p.write_text("| 下一卡 | P08 |\n", encoding="utf-8")
            result = route.route("继续", cards, str(p))
            self.assertEqual("P08", result["primary"]["id"])
            self.assertEqual("state", result["mode"])

    def test_p06_core_invariants(self):
        text = (ROOT / "02_任务卡" / "P06_语言精修.md").read_text(encoding="utf-8")
        for must in ("数字多重集", "引文条目", "主张强度", "四项硬验收", "最小改写"):
            self.assertIn(must, text)

    def test_validator_catches_missing_heading(self):
        with tempfile.TemporaryDirectory() as td:
            dst = Path(td) / "taskdesk"
            shutil.copytree(ROOT, dst)
            p = dst / "02_任务卡" / "P06_语言精修.md"
            p.write_text(p.read_text(encoding="utf-8").replace("## 7. 停止条件", "## 7. 停止"), encoding="utf-8")
            result = validate.validate(dst)
            self.assertFalse(result["ok"])
            self.assertTrue(any("停止条件" in e for e in result["errors"]))

    def test_validator_catches_router_gap(self):
        with tempfile.TemporaryDirectory() as td:
            dst = Path(td) / "taskdesk"
            shutil.copytree(ROOT, dst)
            p = dst / "01_环节路由.md"
            text = p.read_text(encoding="utf-8")
            text = text.replace("| P05 | 全文扫描 |", "| PX | 全文扫描 |")
            p.write_text(text, encoding="utf-8")
            result = validate.validate(dst)
            self.assertFalse(result["ok"])
            self.assertTrue(any("路由表缺少 P05" in e for e in result["errors"]))

    def test_no_unfinished_tokens(self):
        for p in sorted(ROOT.rglob("*.md")):
            text = p.read_text(encoding="utf-8")
            for bad in ("TODO", "TBD", "FIXME", "XXX"):
                self.assertNotIn(bad, text, f"{p}: {bad}")

    def test_route_json_shape(self):
        cards = route.load_cards()
        result = route.route("P06", cards)
        self.assertEqual("single", result["mode"])
        self.assertEqual("P06", result["primary"]["id"])

    def test_check_invariants_pilot_passes(self):
        base = ROOT / "06_报告" / "试点_受控样例"
        result = invariants.check(base / "02_受控压力样例_原文.md", base / "03_受控压力样例_精修.md")
        self.assertTrue(result["ok"])
        result2 = invariants.check(base / "02b_受控压力样例_仅正文.md", base / "03b_受控压力样例_仅正文_精修.md")
        self.assertTrue(result2["ok"])

    def test_check_invariants_detects_number_change(self):
        with tempfile.TemporaryDirectory() as td:
            a = Path(td) / "a.md"
            b = Path(td) / "b.md"
            a.write_text("样本 100 家，系数 0.25。", encoding="utf-8")
            b.write_text("样本 101 家，系数 0.25。", encoding="utf-8")
            result = invariants.check(a, b)
            self.assertFalse(result["ok"])
            self.assertIn("101", result["numbers"]["added"])

    def test_check_invariants_detects_citation_change(self):
        with tempfile.TemporaryDirectory() as td:
            a = Path(td) / "a.md"
            b = Path(td) / "b.md"
            a.write_text("已有研究[1]讨论了该问题。", encoding="utf-8")
            b.write_text("已有研究[2]讨论了该问题。", encoding="utf-8")
            result = invariants.check(a, b)
            self.assertFalse(result["ok"])
            self.assertFalse(result["citations"]["equal"])

    def test_every_card_has_skill_section(self):
        for p in sorted((ROOT / "02_任务卡").glob("P*.md")):
            text = p.read_text(encoding="utf-8")
            self.assertEqual(1, text.count("最新 Skill 接线"), p.name)
            self.assertIn("未安装时", text, p.name)

    def test_meta_skills_covered_by_skill_map(self):
        smap = json.loads((ROOT / "04_工具" / "skill_map.json").read_text(encoding="utf-8"))
        for p in sorted((ROOT / "02_任务卡").glob("P*.md")):
            meta = validate.load_meta(p)
            mapped = set(smap["cards"][meta["id"]]["primary"]) | set(smap["cards"][meta["id"]]["support"])
            self.assertTrue(set(meta["skills"]) <= mapped, (p.name, set(meta["skills"]) - mapped))

    def test_new_triggers_route(self):
        cards = route.load_cards()
        for q, exp in [("论文卡住了，逻辑链断了", "P02"), ("帮我模拟审稿", "P09"),
                       ("参考文献转 GB/T 7714", "P10"), ("组会汇报PPT", "P12")]:
            result = route.route(q, cards)
            self.assertEqual(exp, result["primary"]["id"], q)
            self.assertTrue(result["primary"].get("skills"), q)

    def test_skill_refs_map_consistency(self):
        result = skill_refs.check(ROOT, None)
        self.assertTrue(result["ok"], result["errors"])

    def test_validator_catches_missing_skill_section(self):
        with tempfile.TemporaryDirectory() as td:
            dst = Path(td) / "taskdesk"
            shutil.copytree(ROOT, dst)
            p = dst / "02_任务卡" / "P02_研究设计与识别.md"
            text = p.read_text(encoding="utf-8")
            start = text.index("## 11. 最新 Skill 接线")
            end = text.index("\n---\n", start)
            p.write_text(text[:start] + text[end:], encoding="utf-8")
            result = validate.validate(dst)
            self.assertFalse(result["ok"])
            self.assertTrue(any("最新 Skill 接线" in e for e in result["errors"]))

    def test_latest_skill_markers(self):
        p06 = (ROOT / "02_任务卡" / "P06_语言精修.md").read_text(encoding="utf-8")
        for must in ("econ-paper-polish", "cn-deai-polish", "language_polish_scan", "五层扫描"):
            self.assertIn(must, p06)
        p09 = (ROOT / "02_任务卡" / "P09_审计与终检.md").read_text(encoding="utf-8")
        for must in ("96 项自检", "38/10/28/24", "74.9", "复现证据契约", "每条质疑先打 1–5 分"):
            self.assertIn(must, p09)
        law = (ROOT / "90_公共铁律.md").read_text(encoding="utf-8")
        for must in ("AI 输入边界", "审稿质疑先打分", "cluster_guard", "披露≠解决"):
            self.assertIn(must, law)


if __name__ == "__main__":
    unittest.main(verbosity=2)