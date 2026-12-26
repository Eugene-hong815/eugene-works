#!/usr/bin/env python3
"""从 07/08 素材库自动同步 v3 世界书条目，避免手工重复与漂移。"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSON = ROOT / "03_世界书条目.json"
LIB = ROOT / "07_典故与思想资源库.md"
STORY = ROOT / "08_故事典故全谱.md"


def parse(path):
    text = path.read_text(encoding="utf-8")
    out = {}
    for part in re.split(r"\n### ", text)[1:]:
        lines = part.splitlines()
        m = re.match(r"([GMQTRWYJ])(\d{2})\s+(.+)", lines[0].strip())
        if not m:
            continue
        key = m.group(1) + m.group(2)
        fields = {}
        for line in lines[1:]:
            for name in ["出处", "原文大意", "原本", "可用", "阅读指令", "禁忌", "译法"]:
                if line.startswith(f"- {name}："):
                    fields.setdefault(name, line[len(name) + 4:].strip())
        out[key] = (m.group(3), fields)
    return out


philo = parse(LIB)
stories = parse(STORY)
targets = []

# 哲学 W07–W42（W01–W06 已在包内）
for i in range(7, 43):
    targets.append((f"C-W{i:02d}", philo.get(f"W{i:02d}"), "外国哲学"))
# 故事精选：避开与既有 H/M 卡重复的条目
story_ids = ["G01", "G04", "Q01", "Q09", "T11", "T14", "T15",
             "J01", "J07", "R03", "R05", "R08", "R09", "R10",
             "R14", "R16", "R17", "R21", "R24"]
for sid in story_ids:
    targets.append((f"C-{sid}", stories.get(sid), "故事典故"))

data = json.loads(JSON.read_text(encoding="utf-8"))
existing = {e["id"] for e in data["entries"]}
added = []
skipped = []

for eid, item, kind in targets:
    if eid in existing:
        skipped.append(eid)
        continue
    if item is None:
        skipped.append(eid + "(缺源)")
        continue
    title, f = item
    if not all(k in f for k in ("出处", "阅读指令", "禁忌")):
        skipped.append(eid + "(要素缺)")
        continue
    parts = [p.strip() for p in title.split("·") if p.strip()]
    usable = [x.strip() for x in f.get("可用", "").split("、") if x.strip()]
    keys = parts[:4] + usable[:2]
    secondary = usable[2:6]
    content_lines = [f"【{eid[-3:]} {title}】"]
    content_lines.append("出处：" + f["出处"])
    if "原文大意" in f:
        content_lines.append("原文大意：" + f["原文大意"])
    elif "原本" in f:
        content_lines.append("原本：" + f["原本"])
    if "可用" in f:
        content_lines.append("可用：" + f["可用"])
    content_lines.append("阅读指令：" + f["阅读指令"])
    content_lines.append("禁忌：" + f["禁忌"])
    data["entries"].append({
        "id": eid,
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
        "content": "\n".join(content_lines),
    })
    added.append(eid)

JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("新增", len(added), "条；跳过", len(skipped), "条")
print("新增 id：", ",".join(added))
print("跳过：", ",".join(skipped) if skipped else "无")
print("总数：", len(data["entries"]))
