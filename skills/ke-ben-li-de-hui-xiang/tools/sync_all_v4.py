#!/usr/bin/env python3
"""v4 全量同步：把 07/08 的每个条目（含外国历史简表）都写进世界书。

修复 v3 脚本两个问题：
1. 字段切片偏移一位，导致所有新卡"出处/可用/阅读指令/禁忌"掉首字；
2. 只同步精选条目，素材库 115 条里有 67 条没有触发入口。

本脚本幂等：重复运行得到相同结果。保留常驻卡、危机卡与 C-FAKE，
其余 C-* 条目按素材库全量重建。
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSON_PATH = ROOT / "03_世界书条目.json"
LIB = ROOT / "07_典故与思想资源库.md"
STORY = ROOT / "08_故事典故全谱.md"

FIELDS = ("出处", "原文大意", "原本", "可用", "阅读指令", "禁忌", "译法", "见")


def parse_blocks(path):
    """解析 ### 条目。返回 {ID: (标题, {字段: 值})}。"""
    text = path.read_text(encoding="utf-8")
    out = {}
    for part in re.split(r"\n### ", text)[1:]:
        lines = part.splitlines()
        m = re.match(r"([A-Z]+)(\d{2,3})\s*(.*)", lines[0].strip())
        if not m:
            continue
        key = m.group(1) + m.group(2)
        fields = {}
        for line in lines[1:]:
            if line.startswith("## "):
                break
            stripped = line.strip()
            fm = re.match(r"^-\s*([^：]{1,8})：(.*)$", stripped)
            if fm and fm.group(1) in FIELDS:
                fields.setdefault(fm.group(1), fm.group(2).strip())
        out[key] = (m.group(3).strip(), fields)
    return out


def parse_y_table(path):
    """解析 08 的 F 组外国历史简表。"""
    out = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\|\s*Y\d{2}\s*\|", line):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 5:
            continue
        eid, material, usable, instruction, taboo = cols[:5]
        out[eid] = (material, {
            "出处": f"外国历史简表｜{material}",
            "可用": usable,
            "阅读指令": instruction,
            "禁忌": taboo,
        })
    return out


def make_keys(eid, title, fields):
    parts = [p.strip() for p in re.split(r"[·，,、\s]+", title) if p.strip()]
    usable = [x.strip() for x in re.split(r"[、,，]+", fields.get("可用", "")) if x.strip()]
    keys = []
    for k in parts[:4] + usable[:3]:
        if k and k not in keys and not k.startswith("`"):
            keys.append(k)
    if len(keys) < 2:
        keys += [eid, title[:8]] if title else [eid, "典故"]
    return keys[:7], usable[3:7]


def build_content(eid, title, fields):
    lines = [f"【{eid} {title}】"]
    for name in ("出处", "原文大意", "原本", "可用", "阅读指令", "禁忌", "译法", "见"):
        if name in fields and fields[name]:
            lines.append(f"{name}：{fields[name]}")
    return "\n".join(lines)


def make_entry(eid, title, fields, kind):
    keys, secondary = make_keys(eid, title, fields)
    return {
        "id": f"C-{eid}",
        "comment": f"{kind}｜{title}",
        "keys": keys,
        "secondary_keys": secondary,
        "trigger": "keyword",
        "priority": 45,
        "token_budget_hint": 320,
        "enabled": True,
        "recursive": False,
        "position": 0,
        "insertion_mode": "keyword",
        "case_sensitive": False,
        "content": build_content(eid, title, fields),
    }


def main():
    philo = parse_blocks(LIB)
    stories = parse_blocks(STORY)
    y_table = parse_y_table(STORY)

    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    kept = [e for e in data["entries"]
            if not e["id"].startswith("C-") or e["id"] == "C-FAKE"]
    existing_ids = {e["id"] for e in kept}

    rebuilt = []
    failures = []
    for eid, (title, fields) in sorted({**philo, **stories, **y_table}.items()):
        if f"C-{eid}" in existing_ids:
            failures.append(f"{eid} 与常驻卡撞号")
            continue
        missing = [f for f in ("出处", "阅读指令", "禁忌") if not fields.get(f)]
        if missing:
            failures.append(f"{eid} 缺字段：{'/'.join(missing)}")
            continue
        rebuilt.append(make_entry(eid, title, fields, "外国历史" if eid.startswith("Y")
                                  else "典故思想故事"))

    data["entries"] = kept + rebuilt
    JSON_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"素材库条目：07={len(philo)}，08={len(stories)}，外国历史表={len(y_table)}")
    print(f"重建 C 卡 {len(rebuilt)} 条；保留常驻/危机/伪名言 {len(kept)} 条；总计 {len(data['entries'])} 条")
    if failures:
        print("未能重建：", "；".join(failures))
        raise SystemExit(1)


if __name__ == "__main__":
    main()
