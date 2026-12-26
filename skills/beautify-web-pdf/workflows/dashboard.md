# /beautify.dashboard <01-04> <path> — 做 Dashboard

**目标**：产出一个风格成套、交互可跑、数据可替换的工作台页面。

## 前置

先读 `START-HERE.md` 的四种风格表与五个选项。用户没指定风格时，**只问一个问题**：这屏给谁看、他每天在上面做哪一件事。不要一次抛五个问题。

## 步骤

### 1. 锁定输入

记录四件事，缺一项就问或给默认值：

| 项 | 默认 |
|---|---|
| 风格编号 | 由使用场景推断，并说明理由 |
| 密度 | 标准 |
| 配色预设 | 该风格默认 |
| 交互深度 | L2（单点联动） |
| 输出 | 目录式 HTML |

### 2. 读参考，不读记忆

- `dashboard/styles/0X-*.md`：栅格、组件规格、状态机、验收单
- `dashboard/demo/0X-*.html`：可跑的实现，直接对照数值
- `dashboard/prompts.md`：需要写提示词给别的模型时用

### 3. 先落 token

```html
<link rel="stylesheet" href="dashboard/tokens.css">
<link rel="stylesheet" href="dashboard/patterns.css">
<html data-theme="dash-clear">
```

改配色只改 token 块，不在组件里写颜色。密度调整改三处：`--pad`、栅格 `gap`、最大字号那一级。

### 4. 骨架先行

只写栅格分区 + 面板占位 + 真实标题，**不写内容细节**。渲染截图给用户看一次：

```bash
bash scripts/render.sh <file> /tmp/dash-skeleton
```

方向不对在这一步推翻，成本最低。

### 5. 填组件

按 `styles/0X` 的规格表逐项填。三个铁律：

- 一屏一个主角（一个大数字或一张大图）
- 面板层级 ≤2（面板里不再套卡片）
- 数字用 `--font-display` + `font-variant-numeric: tabular-nums`

### 6. 写交互（状态机，不是事件堆叠）

```js
const state = { /* 见 styles/0X 的状态表 */ };
function render(s) { /* 所有视图只从这里读 */ }
function setState(patch) { Object.assign(state, patch); render(state); }
```

必须交付：
- 默认态
- 恢复路径（再点一次 / Esc / 重置）
- `aria-pressed` 或 `aria-selected`
- 结果变化的 `aria-live="polite"`
- `prefers-reduced-motion` 下直切

### 7. 校验

```bash
python3 scripts/check.py <path> --allowlist dashboard/allowlist.txt
bash scripts/render.sh <file> /tmp/dash-final
```

截图至少三档：1440 / 768 / 320。320 只看是否横向溢出。

动效不要用 `requestAnimationFrame` 改样式来实现"画线"—— 后台标签页和 headless 环境不触发，线会直接消失。用 CSS `@keyframes` + `stroke-dashoffset`。

### 8. 交付

```markdown
| 项 | 值 |
|---|---|
| 风格 | 02 清透分析型（dash-clear） |
| 密度 | 标准 |
| 配色 | 暖黄 + 珊瑚（预设 A） |
| 交互 | L2：月度/季度切换，指标与图同步 |
| 数据 | 示例数据，已标 data-demo；替换点见 README 第六节 |
| 已知取舍 | 右栏留白较大，为突出主数字 |
```

## 禁止

- 混搭两套 token
- 跳过渲染直接交付
- 交互只有"设置"没有"恢复"
- 假数据不标注
- 一屏堆 6 张以上卡片却称之为"看板"
