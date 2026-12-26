#!/usr/bin/env python3
"""v4 终检：结构、全量覆盖、字段首字完整、语义反转、数字一致、残留扫描。

v3 版只查"卡在不在"，漏掉了两张致命问题：
  · 同步脚本切片偏移，卡片内容全部掉首字（"不用来要求"变成"用来要求"）；
  · 素材库 115 条只有 48 条进世界书，覆盖不全却报"全部通过"。
本版把源文件当作真相源逐条回比。
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from sync_all_v4 import parse_blocks, parse_y_table  # noqa: E402

errors = []
notes = []

files = ["README.md", "01_主提示词_通用版.md", "02_场景素材库.md",
         "03_世界书条目.json", "04_教材篇目索引.md", "05_引用核对与易错表.md",
         "06_表达风格规范.md", "07_典故与思想资源库.md", "08_故事典故全谱.md",
         "skill/renqingwei-writing/SKILL.md",
         "skill/renqingwei-writing/references/01_模式清单.md",
         "skill/renqingwei-writing/references/02_前后对照.md",
         "skill/renqingwei-writing/references/03_来源与裁决.md",
         "research/GitHub_去AI味项目调研.md", "09_终检报告.md"]
for f in files:
    if not (ROOT / f).exists():
        errors.append(f"缺文件：{f}")

data = json.loads((ROOT / "03_世界书条目.json").read_text(encoding="utf-8"))
entries = data["entries"]
ids = [e["id"] for e in entries]
by_id = {e["id"]: e for e in entries}
notes.append(f"JSON 合法，条目数 {len(entries)}")
if len(ids) != len(set(ids)):
    errors.append("存在重复 id")

# 1. 危机优先级与要素
crisis = by_id.get("WB-CRISIS")
if not crisis:
    errors.append("缺 WB-CRISIS")
else:
    if crisis["priority"] < max(e["priority"] for e in entries):
        errors.append("危机条目优先级不是最高")
    for kw in ["12356", "安全"]:
        if kw not in crisis["content"]:
            errors.append(f"危机条目缺要素：{kw}")

# 2. 场景卡
scenes = [e for e in entries if re.fullmatch(r"WB-S\d{2}", e["id"])]
notes.append(f"场景卡 {len(scenes)} 张")
for e in scenes:
    for token in ["主材", "阅读指令", "动作", "禁忌"]:
        if token not in e["content"]:
            errors.append(f"{e['id']} 缺要素：{token}")
    if not e.get("keys"):
        errors.append(f"{e['id']} 无触发词")

# 3. 与素材库全量回比：覆盖 + 字段首字完整（防 v3 掉首字 bug 复发）
source = {}
source.update(parse_blocks(ROOT / "07_典故与思想资源库.md"))
source.update(parse_blocks(ROOT / "08_故事典故全谱.md"))
source.update(parse_y_table(ROOT / "08_故事典故全谱.md"))
notes.append(f"素材库真相源条目 {len(source)} 条")
for sid, (title, fields) in sorted(source.items()):
    eid = "C-" + sid
    if eid not in by_id:
        errors.append(f"素材库 {sid} 未进世界书")
        continue
    content = by_id[eid]["content"]
    for name, value in fields.items():
        if not value:
            continue
        line = next((l for l in content.splitlines() if l.startswith(name + "：")), None)
        if line is None:
            errors.append(f"{eid} content 缺字段：{name}")
            continue
        got = line[len(name) + 1:]
        # 只比对开头 8 个字符，容忍卡片后续被人工润色
        if value[:8] != got[:8]:
            errors.append(f"{eid} {name} 首字不符：源[{value[:8]}] 卡[{got[:8]}]")
    if not by_id[eid].get("keys"):
        errors.append(f"{eid} 无触发词")

# 4. 语义反转哨兵：禁忌/阅读指令掉"不"字会让安慰变成施压
for e in entries:
    if not e["id"].startswith("C-"):
        continue
    for line in e["content"].splitlines():
        if line.startswith("禁忌：") and len(line) < 6:
            errors.append(f"{e['id']} 禁忌字段过短，疑似缺字")
    if "禁忌：用来要求用户" in e["content"] or "禁忌：讲\"宇宙起源\"" in e["content"]:
        errors.append(f"{e['id']} 禁忌语义疑似反转")

classics = [e for e in entries if re.fullmatch(r"C-([MPWHGQTRJY]\d{2}|FAKE)", e["id"])]
notes.append(f"典故／思想／故事／外国历史卡 {len(classics)} 张")
for token in ["WB-STYLE", "WB-SOURCE", "C-FAKE", "C-W42", "C-R24", "C-J01", "C-G01", "C-Y08"]:
    if token not in ids:
        errors.append(f"缺关键条目：{token}")

# 5. 关键文件里的数字与真实计数一致
for f, needle in [("README.md", f"{len(entries)} 条"),
                  ("01_主提示词_通用版.md", f"共 {len(entries)} 条")]:
    text = (ROOT / f).read_text(encoding="utf-8")
    if needle not in text:
        errors.append(f"{f} 条目数未同步为 {len(entries)}")

# 6. 残留扫描
for f in files:
    if not f.endswith(".md"):
        continue
    text = (ROOT / f).read_text(encoding="utf-8")
    for m in re.finditer(r"[\u4e00-\u9fff][A-Za-z]{3,}|[A-Za-z]{3,}[\u4e00-\u9fff]", text):
        errors.append(f"{f} 中英混排残留：{m.group()}")
    for banned in ["AskUserQuestion", "dummy closer", '" nothing"']:
        if banned in text:
            errors.append(f"{f} 残留调试词：{banned}")

print("\n".join(notes))
if errors:
    print("\n失败：")
    print("\n".join(" - " + x for x in errors))
    raise SystemExit(1)
print("全部通过。")
