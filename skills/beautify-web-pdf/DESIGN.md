# DESIGN.md — 设计 Token 声明规范

**任何视觉改动前，先声明 token，再写 CSS。**
Token 是全页唯一的视觉真相来源；页面里不许出现"游离"的硬编码颜色、字号、间距。

## 一、为什么 token 先行

AI 生成页面难看的根因不是不会写 CSS，而是每个组件各自为政：标题一个字号、卡片一个圆角、按钮一个蓝色。统一 token 后，即使单个元素平平无奇，整体也会显得"成套"，这是高级感的第一来源。

## 二、Token 清单（按顺序声明）

### 1. 字体（Typography）
```
--font-display : 标题字体（衬线或有性格的无衬线，只用 1 套）
--font-body    : 正文字体（高可读性，只用 1 套）
--font-mono    : 代码/数字（可选）
--type-scale   : 字号阶梯，如 12/14/16/20/28/40/56/80（倍数 1.25~1.333）
--leading      : 行高，正文 1.6~1.75，标题 1.05~1.2
--tracking     : 字间距，标题略紧 (-0.02em)，全大写标签略松 (0.08em)
```
- 禁止把 Inter / Roboto 当 display 字体（见反模式清单）。
- 中文正文优先系统衬线/黑体栈，避免生硬西文字体直接套中文。

### 2. 色彩（Color）
```
--bg          : 页面底色
--surface     : 卡片/区块底色
--text        : 主文字
--text-muted  : 次要文字（与 bg 对比度 ≥ 4.5:1）
--border      : 描边色
--accent      : 强调色（全页最多 1~2 个）
--on-accent   : 强调色上的文字色
```
- 一个页面最多 1 个主强调色，可配 1 个中性色阶。
- 禁止紫蓝渐变（#7C3AED→#3B82F6 这类）。
- 所有文字/背景组合必须过 WCAG AA（正文 4.5:1，大字 3:1）。

### 3. 间距（Spacing）
```
--space-unit : 基准（通常 4px 或 8px）
--space-1..6 : 4/8/16/24/40/64/104（非线性，制造节奏）
--container  : 版心宽度（如 1120px / 1280px）
--gutter     : 栅格间距
```
- 所有 margin/padding 必须是 `--space-*` 的倍数，不许出现魔法数字。
- 版心全页统一，不许每个 section 各自缩进。

### 4. 形状与质感（Shape & Depth）
```
--radius      : 圆角（整套统一，如 4px 或 12px，不要混用）
--shadow      : 阴影（最多 1~2 级，避免层层堆叠）
--border-w    : 描边宽度
```

### 5. 动效（Motion）
```
--ease        : 缓动曲线（优先 cubic-bezier，不用 linear/ease 默认）
--dur-fast    : 120~180ms（微交互）
--dur-base    : 200~320ms（常规切换）
--dur-slow    : 400~600ms（大块转场，慎用）
```
- 动效只作用于 `transform` / `opacity`，避免触发布局抖动。
- 必须包 `@media (prefers-reduced-motion: reduce)` 降级。
- 每屏动效有配额：首屏 1 个主角动画 + 若干微交互，不要满屏都在动。

## 三、声明模板

新项目（无现成主题）用下面骨架起步，填完再写代码：

```css
:root {
  /* Typography */
  --font-display: "Noto Serif SC", Georgia, serif;
  --font-body: "PingFang SC", "Microsoft YaHei", sans-serif;
  --type-scale: 12, 14, 16, 20, 28, 40, 56, 80;
  --leading-body: 1.7;
  --leading-head: 1.15;
  --tracking-head: -0.02em;

  /* Color */
  --bg: #FAF8F5;
  --surface: #FFFFFF;
  --text: #1A1A1A;
  --text-muted: #6B6B6B;
  --border: #E5E2DC;
  --accent: #B45309;
  --on-accent: #FFFFFF;

  /* Spacing */
  --space-unit: 8px;
  --space-1: 8px; --space-2: 16px; --space-3: 24px;
  --space-4: 40px; --space-5: 64px; --space-6: 104px;
  --container: 1120px;

  /* Shape & Depth */
  --radius: 4px;
  --shadow: 0 1px 2px rgba(0,0,0,.06);
  --border-w: 1px;

  /* Motion */
  --ease: cubic-bezier(.22,1,.36,1);
  --dur-fast: 150ms; --dur-base: 280ms; --dur-slow: 480ms;
}
```

### 6. 数据色板（Dashboard / 图表专用）

```
--data-1..4     : 分类色（≤4），只用于区分项目/系列，不用于按钮和链接
--data-warm     : 分析型主系列（本期）
--data-coral    : 对比系列（去年同期）或负向指标
--data-olive    : 正向变化
--scrim         : 照片上的压暗层，保证其上文字 ≥4.5:1
--rail          : 深色导航底色（不等于暗色主题）
--grad-a/b/c    : 渐变面板三段，必须同色系、明度跨度 ≤25%
```

规则：
- **分类色不算强调色**，不受"一页一个强调色"限制，但必须有图例、必须能被色盲区分（实线/虚线、有/无填充）。
- 强调色仍然只有一个：按钮、选中态、进度条用它。
- 图表颜色从 `--data-*` 取，禁止在 SVG 里写裸 hex。

## 四、从主题库选 token

`themes/themes.css` 内置 16 套主题，每套是 `[data-theme="xxx"]` 下的完整 token 块。用法：

```html
<html data-theme="editorial-ink">
```

或把某套 `:root` 块整段复制到你的样式表顶部，再按需微调。选型建议见 `themes/README.md`。

Dashboard 走另一套：`dashboard/tokens.css` 的 4 套 `dash-*`，在同一结构上追加了玻璃、scrim、深色导航、数据色板等变量；选型与组合规则见 `dashboard/README.md`。

## 五、Token 与 PDF 的关系

PDF 导出复用同一套 token，只是追加打印层覆盖（见 `print/print.css`）：
- 打印时用 `--print-bg`（通常纯白）覆盖 `--bg` 以省墨
- 字号转 pt，版心转 mm/in
- 分页、页眉页脚走独立规则，不改设计 token 本身
