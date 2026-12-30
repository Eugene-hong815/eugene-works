# Prompt 修复与 Skill 质检产线 · Gold Set 指标引擎报告 · 2026-12-30_131650

- 技能包：`<prompt-skill 构建输出目录>\skills\paper-write-check-line-v2`
- Gold Set 规模：**36 例**（门槛 ≥30）
- 结论：**READY（可回测基线）**

## 覆盖度（机制 7）

- 五类齐备：✅ 分布 {'happy': 18, 'edge': 7, 'adversarial': 6, 'refusal': 2, 'conflict': 3}
- origin：{'seed': 36}
- risk：{'P1': 25, 'P0': 11}

## 可回测性（FAR/CAR 前提）

- 实质断言率：**1.0**（B5：防纯 nonempty 空转）
- 命中响应率：1.0（36/36 例）
- 非法断言率：0.0
- 目标漏检参考：响应通过 36 例

## Gate 判定（AP-11：Metrics→Decision）

Benchmark 不是『平均分好看』：未促成可回测的 Gold Set 前不晋升基线。

## FAR / CAR（风险轨）

- FAR（虚假保证率）：**0.0** · CAR（正确拒答率）：**1.0**（应拒答正例 23 例，正确 23 例）
