# Dashboard 四风格

四套成体系的 AI Dashboard 视觉语言。共用一个 `tokens.css` + `patterns.css`，切换只改 `data-theme`。

## 一、索引

| # | `data-theme` | 风格 | 栅格 | 材质 | 适合 | 规格文件 |
|---|---|---|---|---|---|---|
| 01 | `dash-glass` | 通透协作型 | 12 栏 + 通栏时间轴 | 照片 + 毛玻璃（blur 22px） | 项目管理、团队协作 | `styles/01-glass-collab.md` |
| 02 | `dash-clear` | 清透分析型 | 224 / 自适应 / 316 三栏 | 纯色 + 1px 细线，无阴影 | 数据分析、运营管理 | `styles/02-clear-analytics.md` |
| 03 | `dash-editorial` | 编辑分栏型 | 1.6fr / 1fr 非对称 | 鼠尾草底 + 渐变详情面板 | 内容管理、创作平台 | `styles/03-editorial-split.md` |
| 04 | `dash-fitness` | 暖色运动风 | 232 / 自适应 / 330 + 深色导航 | 大图 + 26px 圆角白卡 | 运动健康、个人管理 | `styles/04-warm-fitness.md` |

demo：`demo/index.html`（四张实时缩略图）→ `demo/0X-*.html`（可直接跑的完整页）。

## 二、共同约束

| 项 | 规则 |
|---|---|
| Token 来源 | 只从 `tokens.css` 取；页面里禁止硬编码颜色（图表 SVG 除外，用 `--data-*`） |
| 字号阶梯 | 每套 8 级，从 11px 起；标题与数字用 `--font-display` + `tabular-nums` |
| 间距 | 只用 `--space-1..6`；同一页不出现两种"卡片间距" |
| 圆角 | 一套只有一个 `--radius`（04 另有 `--radius-sm`）；不许同页混 4px 与 20px |
| 阴影 | 01/04 有阴影，02/03 明确 `--shadow: none`。不要给 02/03 加阴影 |
| 动效 | 只动 `transform` / `opacity`；每屏 1 个主角动效 + 微交互；必须 `prefers-reduced-motion` 降级 |
| 对比度 | 正文 ≥4.5:1，大字 ≥3:1；玻璃/照片上必须加 `--scrim` |
| 响应式 | 320px 不横向溢出；表格/时间轴在窄屏改纵向堆叠 |

## 三、选项矩阵（实现层）

| 维度 | 取值 | 落点 |
|---|---|---|
| 密度 | 舒展 / 标准 / 紧凑 | `--pad`、`gap`、`--type-scale` 上限 |
| 配色 | 每套 3 预设（见 `START-HERE.md`） | `--accent`、`--data-*` |
| 明暗 | 01 固定深色；02/03/04 固定浅色 | 不建议单页反转，要暗色另建 token 块 |
| 交互 | L1 静态 / L2 单点 / L3 状态机 | 见下节状态机模板 |
| 输出 | 目录式 / 单文件 / PDF / 截图 | 见 `START-HERE.md` |

**密度怎么改**：不动栅格，先改三处 —— `--pad`（卡片内边距）、栅格 `gap`、以及最大字号那一级。改完必须重新截图，密度变化对留白的影响不能靠脑补。

## 四、组合规则（会直接影响"高不高级"）

1. **一屏一个主角**：每套只允许一个大数字或一张大图。01 的主数字是完成度 68%，02 是营收，03 是页数，04 是步数。
2. **玻璃不超过 4 块**（01）：顶栏 + 3 个信息块。第 5 块开始就变成"廉价的毛玻璃堆叠"。
3. **分类色 ≤4 且必须有图例**：`--data-1..4` 只用于区分项目/分类，不用于装饰；图例与色块一一对应。
4. **照片只当背景，不当内容**：照片上必须压 scrim；正文不许直接落在照片上，要落在面板或 scrim 上。
5. **深色导航 ≠ 暗色主题**（04）：左侧 rail 用 `--rail`，主区仍是浅色；两者交界处用圆角 + 间距过渡，不做硬拼接。
6. **留白要有节奏**：02 的留白是设计的一部分，不许用"再加一张卡片"填满；03 的非对称分栏不许拉成 50:50。
7. **不许假数据装真**：示例数据加 `data-demo`，页脚注明"示例数据"。

## 五、交互状态机模板（L3）

所有交互都用同一个模式，避免"点一下改一处 DOM"导致状态漂移：

```js
const state = {
  filter: 'all',        // 01: 'all' | 'high'
  period: 'month',      // 02: 'month' | 'quarter'
  selectedDate: null,   // 03: null | '11-16'
  water: 1200           // 04: number
};

function render(state) { /* 所有视图都从这里读，不读 DOM */ }
function setState(patch) { Object.assign(state, patch); render(state); }
```

| 风格 | state 字段 | 恢复路径 | aria |
|---|---|---|---|
| 01 | `filter` | 再点筛选按钮 / Esc | `aria-pressed` |
| 02 | `period` | 点回"月度" | `aria-pressed` |
| 03 | `selectedDate` | 再点同一日期 / Esc | `aria-pressed` |
| 04 | `water` | 取消弹层不改 state | dialog 焦点管理 + `role="status"` 提示 |

**必须做到**：默认态明确、恢复路径明确、屏幕阅读器能感知变化（`aria-live` 或按钮 `aria-pressed`）。

## 六、改数据

每个 demo 里都有 `data-demo` 标记：

- 01：时间轴 `.tl-body` 的 `data-progress` 与 `grid-column`（周次）
- 02：脚本顶部 `DATA` 对象（value / series / prev / labels / stats / insight）
- 03：脚本顶部 `DAYS` 对象 + `DEFAULT`
- 04：脚本顶部 `total` / `count` / `weekAvg`，以及 HTML 里的步数与记录

换完数据后跑一遍：

```bash
python3 scripts/check.py dashboard/demo --allowlist dashboard/allowlist.txt
bash scripts/render.sh dashboard/demo/index.html /tmp/dash-check
```

## 七、常见错误

| 症状 | 原因 | 改法 |
|---|---|---|
| 玻璃面板发灰、脏 | 背景照片太暗且没有亮部 | 提高照片 `opacity`，在背景加一处高光渐变 |
| 大数字没气势 | 用了正文字体 + 字重不足 | 换 `--font-display`，`letter-spacing:-.04em`，字重 500–600 |
| 三栏显得空 | 中栏只有图，没有次级信息 | 补一条 hairline 结构行（如渠道占比），不要加卡片 |
| 渐变面板俗气 | 用了紫蓝或高饱和双色 | 同色系 3 段（浅→中→暖灰），跨度 ≤25% 明度 |
| 暖色页面显廉价 | 圆角、阴影、色块三者同时过重 | 圆角大就减阴影；色块多就减饱和 |
| 交互点完回不去 | 只写了"设置"，没写"恢复" | 用 `setState({x: null})` + 默认 render |
