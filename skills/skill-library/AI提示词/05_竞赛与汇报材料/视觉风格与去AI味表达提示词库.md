# 视觉风格与去 AI 味表达提示词库

> 浓缩自 2026-10 北京市大学生金融人工智能竞赛参赛材料制作（17 轮迭代）的**风格与表达**经验。
>
> **与本库其他文件的分工**
> - `竞赛与汇报材料工程化提示词库.md` → 管**工程**：数据注入、可复现性、自检脚本、打包流程
> - 本文件 → 管**风格**：视觉语言、版式模式、动画语言、文字去除 AI 味
> - 其余各库 → 管**学术论文**全流程
>
> 三者可独立使用，材料类任务建议「工程库 + 本库」配合。

---

> **触发话术**（2026-10-14 加 · Q5）：用户这样说 → 先跑本库
> 多库命中时，以总索引「总触发表」的仲裁规则为准（2026-10-14 D5）。
> - "材料有 AI 味" → 零、AI 味三源诊断
> - "视觉风格怎么定" → Liquid Glass 配方
> - "渐变描边怎么用" → 配方细节节
> - "版式千篇一律" → 版式异质化
> - "与工程库分工" → 工程库管准确/可复现，本库管风格

---

## 零、先诊断：AI 味来自哪里

材料出现"AI 味"时，**先定位是哪一类**，三类症状的解法完全不同：

| 症状 | 典型例子 | 根因 | 解法 |
|---|---|---|---|
| **定语堆叠缺主语** | "一个可核验的金融投研智能体" | 用形容词代替技术说明 | 补"基于 X / 面向 Y / 用于 Z"介词结构 |
| **大白话替代判断** | "问题不在文字，而在三件更基础的事" | 用口语转折代替因果陈述 | 改为"质量取决于 A、B、C，而非 D" |
| **版式一块三块四块** | 每个页面都是 3 个并排卡片 | 模型默认的"要点罗列"惯性 | 换成时间轴 / 链路 / 对照 / 仪表盘等异质版式 |

**这三类都不会触发任何报错，也不会被 layout/一致性检查发现，只能靠人眼看。**

---

## 一、Liquid Glass 视觉语言（iOS / iPad 风）

### 1.1 核心配方

```css
/* 毛玻璃面板 */
background: rgba(255,255,255,.72);
backdrop-filter: blur(14px) saturate(1.06);
border: 1px solid rgba(29,63,122,.15);
border-radius: 20px;                                  /* 椭圆化，无棱角 */
box-shadow: 0 8px 24px rgba(18,42,84,.07),            /* 外投影 */
            inset 0 1px 0 rgba(255,255,255,.95);      /* 顶部内高光——玻璃感的关键 */
```

**顶部内高光是最容易被漏掉的一行**。没有它，面板只是"半透明白块"，不是玻璃。

### 1.2 渐变描边（三层背景叠加）

```css
border: 1px solid transparent;
background-image:
  linear-gradient(115deg,transparent 36%,rgba(255,255,255,.55) 50%,transparent 64%), /* 流光 */
  linear-gradient(var(--fill),var(--fill)),                                          /* 填充 */
  linear-gradient(140deg,var(--ac1) 0%,var(--ac2) 48%,var(--ac3) 100%);              /* 渐变环 */
background-origin: border-box;
background-clip: border-box, padding-box, border-box;   /* 顺序不可颠倒 */
background-size: 300% 100%, 100% 100%, 100% 100%;
background-position: var(--sp,50%) 0%, 0 0, 0 0;
```

- **必须分三层写**，不能合用 `background` 简写——简写会覆盖 JS 设置的 `background-position`；
- 语义色用 CSS 变量参数化，警示框保持红系、结论框保持绿系：

```css
.box.key  {--ac1:#1d3f7a; --ac2:#5b86c4; --ac3:rgba(29,63,122,.18); --fill:rgba(226,236,250,.80)}
.box.warn {--ac1:#a32020; --ac2:#d17070; --ac3:rgba(163,32,20,.20);  --fill:rgba(253,238,238,.82)}
.box.good {--ac1:#2c7a55; --ac2:#6fb494; --ac3:rgba(44,122,85,.20);  --fill:rgba(234,247,240,.82)}
```

### 1.3 参数速查

| 项 | 值 |
|---|---|
| 面板圆角 | 20px（大容器 24px，标签 `999px` 胶囊） |
| 背景 | `linear-gradient(168deg,#f5f9fe,#e8f1fc,#f7fafd)` 浅蓝渐变 |
| 模糊 | `blur(14px) saturate(1.06)` |
| 阴影 | `0 8px 24px rgba(18,42,84,.07)` |
| 顶部光条 | 2.5–3px 渐变 + `box-shadow:0 0 14px` |
| 强调色 | 深蓝 `#1d3f7a` / 亮蓝 `#5b86c4` / 警示 `#a32020` / 结论 `#2c7a55` |

### 1.4 批量接管已有内联样式

项目里面板写成内联 `style="background:#fff"` 时，不必逐个改：

```css
/* 属性选择器批量接管 */
.scene [style*="background:#fff"],
.scene [style*="background: #fff"],
.scene [style*="background:rgba(255,255,255"]{
  background-color: rgba(255,255,255,.70)!important;
  backdrop-filter: blur(14px) saturate(1.06);
  border-color: rgba(29,63,122,.16)!important;
  border-radius: 22px!important;
}
/* 顶部流光 */
.scene [style*="background:#fff"]::before{ /* 渐变光条 */ }
```

**注意**：这条规则会**连 SVG 一起命中**。若 SVG 内有标识类元素（logo、水印），必须显式排除：

```css
.scene svg:not(.logo):not(.brand) line{ stroke: rgba(29,62,122,.075)!important; }
```

---

## 二、PDF 排版规范

| 项 | 值 | 备注 |
|---|---|---|
| `@page` | `A4; margin: 15mm 14mm 14mm 14mm` | 比默认 20mm 多约 1.5 页 |
| 封面高度 | **≤ 版心高度** | 15+14mm 页边距下约 252mm；写 297mm 会溢出并留大片空白 |
| 封面脚注 | `position:static` | 用绝对定位 + 自适应高度会压住数据卡 |
| 正文 | 10.2pt，行高 1.7，**黑体**（SimHei） | |
| 表格 | 8.4–8.5pt，**微软雅黑** | 正文用黑体时表格用雅黑更清晰 |
| 强调 | 楷体（KaiTi） | **行楷仅适合封面大字**，正文用会显潦草 |
| 表格圆角 | 20px，需 `border-collapse:separate` | |
| 图表容器 | 包一层 `.figcard`（20px 圆角玻璃） | 图注置于卡片内 |
| **SVG 内容超出 viewBox 会被裁** | 画完检查坐标最大值 ≤ viewBox | 架构图底部被裁最常见 |
| 颜色打印 | `-webkit-print-color-adjust:exact` | 否则半透明与渐变会被浏览器去色 |

**新增覆盖样式必须写在样式表末尾或加 `!important`**——中间插入会被后面的同名规则覆盖。

---

## 三、视频版式模式库（打破"一块三块四块"）

**核心原则：一页一个论点，版式跟着论点走。** 连续两页用同一种版式就会显得机械。

| # | 版式 | 适用论点 | 关键实现 |
|---|---|---|---|
| 1 | **横向流水线** | 系统的处理流程 | 胶囊节点 + 连接线 + 沿链移动的高光点 |
| 2 | **时间轴** | 阶段演进、进度安排 | 左侧竖线 + 圆点，逐项淡入 |
| 3 | **三栏对照** | 方案取舍、职责划分 | 左中右等宽卡片，顶部色条区分类别 |
| 4 | **仪表盘** | 关键指标、评测结果 | 数字递增 + 环形/条形进度 |
| 5 | **主图 + 侧栏** | 图表为主、结论为辅 | 左 60% 图，右 40% 结论框 |
| 6 | **终端实录** | 运行日志、代码 | 等宽字体逐行上滚，末行高亮 |
| 7 | **对照表** | 错误清单、逐题结果 | iOS 列表式表格 |
| 8 | **满屏引言** | 章节转场、结论 | 居中大字 + 渐隐 |

### 3.1 流水线（实况感的关键实现）

```javascript
const pos = ((u - START) / SPAN) * (stages.length - 1);   // 随场景时间推进
let flow = "";
for (let k = 0; k < stages.length; k++) {
  const act = k <= Math.floor(pos);
  if (k > 0) flow += '<div class="link" style="background:' + (act ? ACT_C : IDLE_C) + '"></div>';
  flow += '<div class="node" style="' + (act ? 'border-color:' + ACT_C : '') + '">' +
          stages[k][0] + '</div>';
}
const pPct = (clamp(pos, 0, stages.length - 1) / (stages.length - 1) * 100).toFixed(2);
flow += '<div class="flowdot" style="left:calc(' + pPct + '% - 5px)"></div>';
```

要点：
- **用字符串拼接，不要用嵌套模板字面量**（`${stages.map(() => \`...\`)}` 极易转义出错）；
- 节点 `flex:1 1 0; min-width:0` + 文字 `text-overflow:ellipsis`，否则最后一个节点溢出；
- 圆点用 `left:calc(%)` 而非 `transform:translateX()`，省一次测量。

### 3.2 数字递增

```javascript
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);            // 三次缓出
const cnt = (val, t0, t1, t) => Math.round(val * eo((t - t0) / (t1 - t0)));
```

### 3.3 表格去 AI 味：iOS 列表式

标准网格线（横竖全画）是最典型的 AI 表格特征。

```css
table{border-collapse:separate;border-spacing:0;background:transparent;
      border:1px solid rgba(29,63,122,.14);border-radius:22px;overflow:hidden}
th{background:rgba(29,63,122,.05)!important;border:none;padding:10pt 14pt}
td{border:none;border-top:1px solid rgba(29,63,122,.085)!important;padding:9pt 14pt}
```

**只保留行分隔线，去掉所有竖线**——这一步就能把"数据表"变成"系统列表"。

**表格内容必须清洗 markdown**：`md2txt = x => String(x).replace(/\*\*/g,'').replace(/`/g,'')`，否则草稿原文里的 `**加粗**` 会显示成星号。

**数值型真值补量纲**：

```javascript
const fmtTruth = (claim, t) => {
  if (typeof t !== 'number') return md2txt(t);
  const c = md2txt(claim), v = t.toFixed(2);
  if (c.includes('亿元')) return v + ' 亿元';
  if (c.includes('万元')) return (t * 10000).toFixed(0) + ' 万元';
  if (c.includes('%'))   return v + '%';
  return v;
};
```

---

## 四、动画语言

### 4.1 铁律：所有动效必须是时间 t 的纯函数

```javascript
function render(t) { /* 给定 t 出确定画面 */ }
```

**绝对不能用 CSS `animation` / `transition`**。逐帧渲染时 CSS 动画按**墙钟时间**推进，与帧序号无关——后果是抽帧质检结果随机、预览与成片不一致。

所有光效用 CSS 变量传递，由 JS 每帧赋值：

```javascript
el.querySelectorAll('.glass').forEach((n, i) => {
  const ph = ((t * 0.045 + i * 0.17) % 1 + 1) % 1;
  n.style.setProperty('--sp', (-60 + ph * 220).toFixed(1) + '%');
});
```

### 4.2 场景切换：交叉淡入必须重叠

```javascript
const fi = clamp((t - sc.s + 0.35) / 0.7, 0, 1);   // 提前 0.35s 起淡入
const fo = clamp((sc.e - t) / 0.5, 0, 1);
const op = Math.min(fi, fo);
```

若新页从 `t = sc.s` 才开始淡入、旧页到 `sc.e` 就淡出完毕，**边界处两页同时 opacity=0，出现空帧**。

### 4.3 纵深转场四件套

| 元素 | 实现 |
|---|---|
| 横向光带 | 30% 宽渐变带 `translateX(-62% → 162%)` |
| 纵向扫描带 | 88px 高柔光条 `top: -14% → 114%` |
| 网格闪现 | 36px 网格 `opacity = k*0.42` |
| 顶部扫描线 | 2px `scaleX(p)` |

其中 `k = 1 - |t - 边界| / 0.62` 为强度包络。

### 4.4 入场动效有布局代价

给场景加标题药丸、分隔线等装饰后，**必须重跑布局体检**。本项目曾因标题加内边距导致某场景溢出字幕带 15px。

---

## 五、去 AI 味表达对照表

| AI 味 | 改写 |
|---|---|
| 一个可核验的金融投研智能体 | **基于**确定性计算与可核验证据链**的**投研智能体 |
| 把数值交给代码，把语言交给模型 | **面向**投研流程，**用于**数据核对、诊断、建模与复核 |
| 问题不在文字，而在三件更基础的事 | 质量取决于 A、B、C 三个环节，**而非**文字组织的精细程度 |
| 其一，取数不准 | 其一，**取数环节的基准混淆** |
| 其二，口径不一致 | 其二，**口径处理缺失** |
| 其三，过程不可查 | 其三，**计算过程缺乏可追溯性** |
| 设计回应：把上述三点转化为… | **技术应对：**将三项要求转化为可验证的工程约束 |
| 创新不在模型选型，而在两处 | 技术增量集中于两项能力：使结论可被独立验证，使准确率可被外部口径否证 |
| 需说明的是，本项目未使用… | 下表所列数据集、代码与模型，本项目**均未使用** |
| 模型承担三类工作 | **承担三类工作**：……（去主语） |
| 系统分五层 | **架构分五层**：……（去主语） |

### 5.1 人称分工

| 场景 | 人称 |
|---|---|
| 团队归属（开场、结语） | 第一人称"我们" |
| 技术陈述 | **零主语 / 客观句式**（"承担…""架构分五层…""对…执行十项检查"） |
| 数字与事实 | 客观陈述，不加主语 |

### 5.2 学术语体三条

1. **书面动词替换口语动词**：给出→反算/识别，进行→执行，增长→上升；
2. **去自我佐证式引用**：不写"见 5.9 节""如上所述"支撑自己，改为可独立成立的陈述；
3. **去元叙述**：不写"让我们接下来说说主要目的""用三句话概括"这类描述自己将怎么讲的句子。

---

## 六、可直接粘贴的提示词

### 6.1 风格统一（PDF + 视频）

> 请将本文档/本视频统一为 Liquid Glass 视觉语言：
> ① 背景改为浅蓝渐变 `linear-gradient(168deg,#f5f9fe,#e8f1fc,#f7fafd)`；
> ② 所有面板（表格、卡片、提示框、图形容器）改为 `rgba(255,255,255,.72)` + `backdrop-filter:blur(14px)` + 1px 半透明描边 + 20px 圆角 + 双层阴影（外投影 + `inset 0 1px 0` 顶部高光）；
> ③ 顶部加 2.5px 渐变光条并带 glow；
> ④ 表格改为 iOS 列表式：仅保留行分隔线，去掉竖线，表头浅底无边框；
> ⑤ 警示/结论/说明三类提示框保持红/绿/灰语义色，但填充改为对应色系半透明玻璃；
> ⑥ 确认所有 SVG 内容坐标在 viewBox 内、封面高度不超过版心高度。

### 6.2 去 AI 味（表达层）

> 请对以下文字做去 AI 痕迹改写，**只改表达、不改任何数字与事实**：
> 1. **补主语**：定语堆叠的短语改为"基于 X / 面向 Y / 用于 Z"结构；
> 2. **去大白话**：口语转折（"不在…而在…"）改为因果陈述（"质量取决于 A、B、C"）；
> 3. **术语化**：小标题用术语（"取数不准"→"取数环节的基准混淆"），不用口语短语；
> 4. **书面动词**：给出→反算、进行→执行、增长→上升；
> 5. **删元叙述**：删除"让我们看看""用三句话概括""接下来分两部分"等描述讲述方式的句子；
> 6. **人称分工**：团队归属用"我们"，技术陈述改为零主语句；
> 7. 输出对照表（原句 → 改后句 → 改法类型）。

### 6.3 版式多样化

> 请检查这份材料的页面版式，若连续两页以上使用"若干并排卡片"的相同版式，请为每页改配更适合其论点的版式，可选：横向流水线、时间轴、三栏对照、仪表盘、主图+侧栏、终端实录、列表式表格、满屏引言。流水线与时间轴需带一个随时间推进的指示元素（光点/高亮）以体现过程感。

### 6.4 版面体检

> 请对生成的 HTML 做版面体检：① 任何元素 `scrollWidth` 超过视口宽度；② 连续 200px 以上无内容的区域；③ 文字与图片重叠；④ SVG 内容坐标是否超出 viewBox；⑤ 绝对定位元素是否与内容重叠。逐段截图并指出每张图的问题位置。

---

## 八、PDF 分页与字体统一

### 8.1 分页控制（缺了必然出问题）

**默认情况下浏览器会随意切断表格行。** 必须显式声明：

```css
h1,h2,h3{page-break-after:avoid;break-after:avoid-page;page-break-inside:avoid}
p{orphans:3;widows:3}                    /* 禁止孤行寡行 */
tr,li,dl,figcaption{page-break-inside:avoid;break-inside:avoid}
thead{display:table-header-group}          /* 跨页时表头自动重复 */
tfoot{display:table-footer-group}
table{page-break-inside:auto}              /* 表本身可断，但行不可断 */
.tcap{page-break-after:avoid}              /* 表题不与表分离 */
.box,.newbox,.figcard,.abstract{page-break-inside:avoid}  /* 板块整体不断 */
```

**用户诉求的两种处理**：同行不能拆开时，要么整块留白移到下一页（`break-inside:avoid`），要么压缩使其放进当前页剩余空间——**默认用前者**，后者容易把内容压变形。

### 8.2 板块留白（阴影/边框不与文字粘连）

```css
.box    {margin:7pt 0!important;  padding:10pt 13pt!important}
.newbox {margin:7pt 0!important;  padding:11pt 14pt 11pt 15pt!important}  /* 左侧多留，避开色条 */
.figcard{padding:13px 15px!important;margin:5pt 0 3pt!important}
```

### 8.3 字体统一：全篇只留两族

| 用途 | 字体 |
|---|---|
| 中文正文 / 标题 / 表格 / 提示框 | **Microsoft YaHei**（全篇唯一中文族） |
| 代码路径、字段 ID、日志名 | **Consolas** |

```css
body{font-family:"Microsoft YaHei","SimHei",sans-serif}
table,.box,.tcap,.figcap{font-family:inherit}   /* 全部继承，不再各写一遍 */
.mono,code{font-family:Consolas,"Courier New",monospace}
.kx{font-weight:700;color:#1b3a6d}               /* 强调用同族加粗，不用楷体 */
```

**反模式**：正文黑体 + 表格雅黑 + 强调楷体 + 代码 Consolas —— 四族混排，视觉上"字体格式很奇怪"。**强调不要另起字体族**，用字重或颜色区分。

### 8.4 封面数据卡按内容量定尺寸

4 个格子若每格只有 2–3 个字，做成整行大卡会显得空旷。**2×2 网格 + 紧凑内边距（6pt 9pt）+ 13pt 数字**更合适；卡片应放在信息块之后（先事实、后指标）。

### 8.5 PDF 自检脚本（可复用）

```python
import pymupdf
d = pymupdf.open("out.pdf"); H = d[0].rect.height
for i, p in enumerate(d):
    txt = p.get_text()
    if "None" in txt or "nan" in txt:
        print(f"p{i+1} 出现 None/nan —— 检查键名是否不匹配")
    bl = [b for b in p.get_text("blocks") if b[4].strip() and b[3] < H-28]
    fill = (max([b[3] for b in bl], default=0) - 29) / (H - 29*2 - 20) * 100
    if fill < 65:
        print(f"p{i+1} 填充率 {fill:.0f}% —— 分页可能有空洞")
```

两类必查项：**`None`/`nan` 残留**（键名不匹配会静默产生）与**填充率**（<65% 说明分页把内容推开了）。

**注意：只扫 HTML 源码看不出分页问题**，必须渲染成 PDF 后逐页量。

### 8.6 圆角避让：大圆角必须配大内边距（视频最容易踩）

**症状**：面板/表格已设 `border-radius:22px`，但内边距仍是原来的小值 → 首行首列文字被圆弧切掉半个字。

**规律**：**左右内边距 ≥ 圆角半径**，文字才会落在圆角的直线段内。

```css
.scene .box{padding:13px 28px!important}          /* 圆角 22 → 内边距 28 */
.scene table th:first-child,.scene table td:first-child{padding-left:28px!important}
.scene table th:last-child ,.scene table td:last-child {padding-right:28px!important}
.scene .flow .node{padding:10px 22px!important}  /* 胶囊 999px 需更大内边距 */
```

胶囊形（`border-radius:999px`）最严重——两端完全是圆弧，内边距至少要 20px。**先加大圆角、再回头补内边距**，否则文字一定被切。

### 8.7 整页背景：@page margin 必须归零

**症状**：正文区有浅蓝渐变，页边距一圈留白 —— 因为 `@page { margin: 15mm }` 时，**body 背景只绘制内容盒，页边距区不绘制**。

**唯一可靠解**：

```css
@page { size: A4; margin: 0; }        /* 页边距归零 */
html { background: linear-gradient(...) fixed;   /* 背景挂 html，且 fixed */
       -webkit-print-color-adjust: exact; }
body { background: transparent; padding: 15mm 14mm 14mm; box-sizing: border-box; }
```

- 背景必须挂 `html`，挂 `body` 只覆盖内容盒；
- `background-attachment: fixed` 让每页都显示完整渐变，否则渐变会被多页瓜分，每页只看到一段；
- `@page` 的 `margin: 0` 后，页脚（Chrome headerFooter）仍会渲染，但要确认未被裁切。

---

## 九、维护记录

- 2026-10-10 首版。来源：2026 年北京市大学生金融人工智能竞赛参赛材料制作（17 轮迭代）。
- 长期有效的三条：
  1. **AI 味有三类**（定语堆叠缺主语 / 大白话替代判断 / 版式一块三块四块），解法各不相同；
  2. **动效必须是 t 的纯函数**，CSS animation 会破坏逐帧渲染的可复现性；
  3. **装饰元素有布局代价**，每次加标题样式/分隔线/圆角都要重跑版面体检。
