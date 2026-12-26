# 归档脚本，勿运行

这里的 `add_v2_entries.py`、`add_v3_entries.py` 是 v2/v3 时期的世界书同步脚本。
`add_v3_entries.py` 有两个已确认缺陷：

1. 字段切片偏移一位，生成卡片内容掉首字，部分"禁忌：不用来要求"反转成"用来要求"；
2. 只同步精选条目，素材库 152 条里有 75 条没有进入世界书。

**请使用 `tools/sync_all_v4.py` 与 `tools/validate_pack.py`。**
本目录仅为版本沿革留档。
