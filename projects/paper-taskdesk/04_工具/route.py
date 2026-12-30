#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Deterministic router for the paper taskdesk.

Usage:
    python 04_工具/route.py "我想把这篇论文去 AI 味"
    python 04_工具/route.py "先全文扫描，再语言精修" --json
    python 04_工具/route.py "继续" --state "某篇/论文状态卡.md"

The router never edits a manuscript. It only selects one card (or an ordered
sequence) and explains the boundary.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CARD_DIR = ROOT / "02_任务卡"

META_RE = re.compile(r"<!--\s*TASKDESK_META\s*(\{.*?\})\s*-->", re.S)

# Ordered intent rules. More specific intents first.
# Each rule: id, patterns (any), blockers (if any pattern appears, skip rule)
RULES = [
    {
        "id": "P11",
        "patterns": ["审稿意见", "审稿人意见", "返修", "rebuttal", "responseletter", "response letter", "回复审稿", "修改说明", "majorrevision", "major revision", "被拒重投", "审稿人让", "审稿人要求", "意见怎么回"],
        "blockers": [],
    },
    {
        "id": "P10",
        "patterns": ["投哪本", "选刊", "录取概率", "投稿包", "coverletter", "cover letter", "投稿信", "版面费", "apc", "审稿周期", "冲稳保", "投稿准备", "期刊匹配", "投稿须知", "字数限制", "参考文献格式", "gbt7714", "gb/t7714", "gai声明", "标题页", "四件套"],
        "blockers": ["审稿意见", "返修"],
    },
    {
        "id": "P12",
        "patterns": ["答辩", "ppt", "幻灯片", "电梯稿", "海报", "追问预案", "讲述稿", "路演", "怎么讲", "presentation", "组会", "课堂展示"],
        "blockers": [],
    },
    {
        "id": "P13",
        "patterns": ["大白话", "通俗", "给同学讲", "科普", "一句话概括", "看不懂", "核心问题是什么", "我哪里最弱", "怎么算", "开放问题"],
        "blockers": ["改写", "润色"],
    },
    {
        "id": "P09",
        "patterns": ["投稿前检查", "终检", "审计", "能不能投", "可投吗", "数字对不上", "引文对不上", "复现包", "合规检查", "技术就绪", "预投稿", "模拟审稿", "deskreject", "打几分", "评分", "打分", "够不够顶刊", "敏感性", "复现契约", "五级证据", "96项"],
        "blockers": ["润色", "去ai", "语言精修", "改顺", "排版", "选刊", "查语言", "查格式", "格式检查"],
    },
    {
        "id": "P08",
        "patterns": ["排版", "字号", "行距", "页边距", "字体", "匿名版", "导出pdf", "页眉", "页脚", "页码", "体例", "模板", "查格式", "格式检查", "格式要求"],
        "blockers": ["选刊", "投稿包"],
    },
    {
        "id": "P07",
        "patterns": ["回归表", "三线表", "事件研究图", "系数图", "rd图", "表注", "图注", "阅读指令", "出表", "出图", "表图", "图表规格", "结果呈现"],
        "blockers": ["排版整篇", "选刊"],
    },
    {
        "id": "P05",
        "patterns": ["全文扫描", "挑刺", "哪里有问题", "审稿人视角", "逻辑不通", "论证不清", "读不动", "结构诊断", "全文体检", "从头到尾检查", "还有哪些问题", "薄弱点", "帮我看看", "全文检查"],
        "blockers": ["润色", "去ai", "语言精修", "改顺"],
    },
    {
        "id": "P06",
        "patterns": ["去ai", "ai腔", "ai味", "润色", "语言精修", "改顺", "口语化", "翻译腔", "重复句式", "啰嗦", "套话", "表达优化", "改得学术", "不是a而是b", "防御性写作", "行文不顺", "语言改", "查语言", "改语言", "语言检查", "中文语言精修", "英文语言精修", "报告单位", "跨节重复", "跨章节重复", "修订残留", "术语漂移", "a/b合并", "语言分流"],
        "blockers": ["排版", "选刊"],
    },
    {
        "id": "P01",
        "patterns": ["选题", "题目能不能做", "有没有新意", "会不会撞车", "撞车", "值不值得做", "换个题", "开题", "研究问题", "文献缺口", "最近邻", "最近文献", "查文献", "查doi", "精读", "读这篇", "文献检索", "paper-search"],
        "blockers": ["研究设计", "识别策略"],
    },
    {
        "id": "P02",
        "patterns": ["研究设计", "识别策略", "did", "双重差分", "事件研究", "rdd", "断点", "工具变量", "iv", "合成控制", "psm", "平行趋势", "内生性", "识别站", "证伪条件", "设计卡", "机制检验", "逻辑链", "论文卡住", "假设和机制", "设计要不要改", "命题图"],
        "blockers": ["数据清洗", "选刊"],
    },
    {
        "id": "P03",
        "patterns": ["数据够不够", "数据能不能跑", "键对不上", "匹配率", "样本量", "变量口径", "字段是什么意思", "缺失值", "缩尾", "样本流水账", "测量", "代理指标", "指标效度", "数据卡", "数据清洗", "数据"],
        "blockers": ["研究设计", "选刊"],
    },
    {
        "id": "P04",
        "patterns": ["搭骨架", "写初稿", "章节怎么排", "七段式", "引言怎么写", "摘要初稿", "假设怎么写", "文献综述", "结论怎么写", "初稿写不出来", "叙事合同", "章节功能图", "主张索引"],
        "blockers": ["润色", "去ai"],
    },
]

SKILL_HINTS = {
    "P01": ["econ-paper-topic", "lit-research-kit"],
    "P02": ["econ-paper-design", "econ-paper-graph"],
    "P03": ["econ-paper-data", "econometrics"],
    "P04": ["econ-paper-draft"],
    "P05": ["econ-paper-audit", "paper-clinic"],
    "P06": ["econ-paper-polish", "deai-master"],
    "P07": ["econ-paper-results"],
    "P08": ["econ-paper-typeset", "docx-format-normalize"],
    "P09": ["econ-paper-audit", "paper-review-kit"],
    "P10": ["econ-paper-submit", "paper-review-kit", "mono-elsevier-review"],
    "P11": ["econ-paper-submit", "paper-review-kit"],
    "P12": ["econ-paper-present", "academic-deck-studio"],
    "P13": ["econ-paper-explain"],
}


def norm(text: str) -> str:
    text = text.lower()
    text = text.replace("（", "(").replace("）", ")")
    text = re.sub(r"\s+", "", text)
    return text


def no_space(text: str) -> str:
    return re.sub(r"\s+", "", text.lower())


def load_cards() -> dict[str, dict]:
    cards = {}
    for p in sorted(CARD_DIR.glob("P*.md")):
        m = META_RE.search(p.read_text(encoding="utf-8"))
        if not m:
            raise ValueError(f"missing metadata: {p}")
        meta = json.loads(m.group(1))
        meta["_path"] = str(p)
        cards[meta["id"]] = meta
    return cards


def route_one(query: str, cards: dict[str, dict]) -> dict:
    q = no_space(query)
    # Explicit card id
    for cid in re.findall(r"p0[1-9]|p1[0-3]", q):
        cid = cid.upper()
        if cid in cards:
            return {"id": cid, "name": cards[cid]["name"], "reason": "用户显式指定卡号"}

    # Explicit card name (longest first to avoid "设计" matching before "研究设计")
    for cid, c in sorted(cards.items(), key=lambda kv: -len(kv[1]["name"])):
        if no_space(c["name"]) in q:
            return {"id": cid, "name": c["name"], "reason": "用户显式提到卡名"}

    for rule in RULES:
        if any(no_space(b) in q for b in rule.get("blockers", [])):
            continue
        hits = [p for p in rule["patterns"] if no_space(p) in q]
        if hits:
            cid = rule["id"]
            return {
                "id": cid,
                "name": cards[cid]["name"],
                "reason": f"命中意图词：{'、'.join(hits[:4])}",
            }

    return {"id": "P05", "name": cards["P05"]["name"], "reason": "未命中明确意图，默认只读全文扫描"}


def split_sequence(query: str) -> list[str]:
    """Split only when the user clearly asks for an ordered/multiple flow."""
    q = query.strip()
    if not re.search(r"先|然后|接着|之后|再(?!见)|最后|并且|同时|以及", q):
        # explicit multiple card ids also count
        ids = re.findall(r"P0[1-9]|P1[0-3]", q, flags=re.I)
        if len(set(x.upper() for x in ids)) >= 2:
            return [x.strip() for x in re.split(r"[，,、；;和及]", q) if x.strip()]
        return [q]
    parts = re.split(r"先|然后|接着|之后|最后|再(?!见)|并且|同时|以及|，|,|；|;", q)
    return [p.strip() for p in parts if len(p.strip()) >= 2]


def attach_hints(result: dict) -> dict:
    primary = result.get("primary")
    if primary:
        primary["skills"] = SKILL_HINTS.get(primary["id"], [])
    for item in result.get("sequence", []):
        item["skills"] = SKILL_HINTS.get(item["id"], [])
    return result


def route(query: str, cards: dict[str, dict], state: str | None = None) -> dict:
    q = no_space(query)
    # State-driven continuation
    if state and (q in {"继续", "下一步", "接下来", "继续推进"} or "继续" in q):
        sp = Path(state)
        if sp.exists():
            txt = sp.read_text(encoding="utf-8", errors="ignore")
            m = re.search(r"(?m)^\s*(?:\|\s*)?(?:下一卡|next_card)\s*(?:\||:：)\s*(?:\|\s*)?(P0[1-9]|P1[0-3])", txt, re.I)
            if m:
                cid = m.group(1).upper()
                if cid in cards:
                    return attach_hints({
                        "primary": {"id": cid, "name": cards[cid]["name"], "reason": "读取状态卡下一卡"},
                        "sequence": [],
                        "mode": "state",
                    })

    parts = split_sequence(query)
    if len(parts) == 1 and re.search(r"[，,；;]", query):
        # Multiple task fragments separated by punctuation.
        punct_parts = [p.strip() for p in re.split(r"[，,；;]", query) if len(p.strip()) >= 2]
        if len(punct_parts) >= 2:
            parts = punct_parts
    if len(parts) == 1:
        # If the user names two cards in one sentence without a connector,
        # route by their order of appearance.
        name_hits = []
        qn = no_space(query)
        for cid, c in cards.items():
            pos = qn.find(no_space(c["name"]))
            if pos >= 0:
                name_hits.append((pos, cid))
        if len(name_hits) >= 2:
            parts = [cards[cid]["name"] for _, cid in sorted(name_hits)]
    if len(parts) > 1:
        seq = []
        seen = set()
        for p in parts:
            r = route_one(p, cards)
            if r["id"] not in seen:
                seen.add(r["id"])
                seq.append(r)
        if len(seq) >= 2:
            # Dependency fix: "排版前先语言精修" means language before format.
            ids = [x["id"] for x in seq]
            if "P06" in ids and "P08" in ids and "排版前" in q:
                seq = sorted(seq, key=lambda x: {"P06": 0, "P08": 1}.get(x["id"], 9))
            return attach_hints({
                "primary": seq[0],
                "sequence": seq,
                "mode": "sequence",
            })
    r = route_one(query, cards)
    return attach_hints({"primary": r, "sequence": [], "mode": "single"})


def render_text(result: dict) -> str:
    p = result["primary"]
    lines = [
        "【路由判定】",
        f"主卡：{p['id']} {p['name']}",
        f"依据：{p['reason']}",
    ]
    if p.get("skills"):
        lines.append("可选最新 Skill：" + "、".join(p["skills"]) + "（仅已安装时调用；未安装按卡内步骤独立完成）")
    seq = result.get("sequence", [])
    if len(seq) > 1:
        lines.append("执行序列：" + " → ".join(f"{x['id']} {x['name']}" for x in seq))
        lines.append("说明：分轮执行，前一张卡不改稿时后一张卡才进入。")
    else:
        lines.append(f"下一步：把 02_任务卡/{p['id']}_{p['name']}.md 整份发给 AI，再附稿件与状态账本。")
    lines.append("边界：本路由不执行任务、不改稿；若输入不足，先只读诊断并标 PARTIAL。")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="论文任务台确定性路由器")
    ap.add_argument("query", help="用户原始请求")
    ap.add_argument("--json", action="store_true", help="输出 JSON")
    ap.add_argument("--state", help="论文状态卡路径；用于‘继续’")
    args = ap.parse_args(argv)
    cards = load_cards()
    result = route(args.query, cards, args.state)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(render_text(result))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())