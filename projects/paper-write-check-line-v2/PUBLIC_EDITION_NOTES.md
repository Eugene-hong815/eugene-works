# 公开版处理说明

本目录是《论文写作检查优化产线 v2.0》的公开版，从原始交付目录整理而来，保留全部方法、规则、技能包与认证材料。

## 做了哪些处理

- 本机绝对路径改为 `%USERPROFILE%`、`<prompt-skill 构建输出目录>` 或相对占位，去掉 Windows 用户名。
- 规则库与机读发现中的姓名、学号示例改为通用占位；涉及具体未发表论文的举例改为方法层面的表述。
- 技能包目录 `04_技能包_paper-write-check-line-v2/` **未改动任何字节**，`05_引擎认证报告/` 中的 39 文件 manifest 可逐文件复核。
- 原始会话记录、完整本地技能目录与旧版本目录不随包分发。

## 没有随包分发的内容

- 本地会话原文与阅读包原文（仅保留统计与 1,193 条规则）。
- 本地构建目录与插件缓存路径。
- 个人论文稿件、数据、投稿记录与任何身份字段。

## 复核方式

```bash
python - <<'PY'
import json, hashlib
from pathlib import Path
root = Path(".")
m = json.loads((root / "05_引擎认证报告" / "paper-write-check-line-v2-2026-12-30_131650-manifest.json").read_text(encoding="utf-8"))
bad = 0
for f in m["files"]:
    p = root / "04_技能包_paper-write-check-line-v2" / f["path"]
    if not p.exists() or hashlib.sha256(p.read_bytes()).hexdigest() != f["sha256"]:
        bad += 1
print("manifest files:", len(m["files"]), "bad:", bad)
PY
```
