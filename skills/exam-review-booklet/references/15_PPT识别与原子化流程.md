# 15 PPT 识别与原子化精细处理

> 下游 v1.3：原子化之后的章节/节归属、同科多资料对齐与横纵对比见 `references/28_资料原子化与横纵对比.md`。

本文件解决“课件从哪读、怎么判断页的类型、怎样拆成可追溯原子、哪些只作线索”。原始课件只读；所有输出写到独立目录。

## 一、处理链与产物

```text
inventory.py                → materials.json（哈希、角色、可读性）
extract_text.py             → raw/*.txt（按页/按张保留定位；PPTX 递归组合形状）
slide_audit.py              → slides.tsv + ppt_audit.json + ppt_assets/
atomize.py                  → atoms.tsv（可选并入 slides.tsv 信号）
人工/模型按范围决策        → 章节、表格、题、背诵条目与覆盖账本
```

- `slide_audit.py --input <文件或目录> --out <审计目录> [--only pptx|pdf] [--no-assets]`
- `atomize.py --raw-dir <raw> --out atoms.tsv [--slides-tsv <审计目录>/slides.tsv] [--max-chars 110]`
- 输出目录必须在材料目录之外；同一课件同时有 PPTX 与 PDF 时，用 `--only` 选一种做主口径，另一种只作版式/渲染对照，避免重复计数。
- `extract_text.py --input <目录> --out raw --ext .pptx` 可在混合目录只提 PPTX，避免同名 PDF 再生成一份 raw。
- 原始课件不改写、不删页、不重排；派生文件另建目录。

### 产物字段

- `slides.tsv`：`source, slide, hidden, title, chars, text_shapes, tables, charts, images, groups, notes_chars, notes_excerpt, signals, layout_guess, flags, assets`。
- `ppt_audit.json`：`counts`（decks/slides/hidden/tables/charts/images/notes_slides/red_slides/bold_slides/highlight_slides/warm_fill_slides/image_only_or_scan/assets）、`by_layout`、`decks`、`warnings`、`limitations`。
- `atoms.tsv`：`atom_id, source, locator, kind, text, chars, slide_signals, dup_of, decision, note`。
- `ppt_assets/`：`*_img*.png/jpg`、`*_tbl*.tsv`、`*_chart*.tsv`；文件名带 deck_key 与 slide 序号，避免覆盖。

## 二、先判课件形态

| 形态 | 能稳定拿到 | 需要补做 | 处理 |
|---|---|---|---|
| 原生 `.pptx` | `slide_audit.py` 读 slide/shape/table/chart/notes/hidden；`extract_text.py` 递归组合形状，并尝试读 SmartArt 的 `diagramData` 文本 | 公式截图、复杂 SmartArt/图表视觉、动画页序 | 主流程；资产导出后逐项抽核；未解析的 SmartArt 需渲染 |
| `.pptm` | 同 PPTX；不执行宏 | 宏内容不作为材料依据 | 主流程；只读 |
| 旧版 `.ppt` | 不能直读 | 另存为 `.pptx` 或导出 PDF | 脚本提示 `旧版 .ppt`；转换后审计 |
| 课件 PDF | 页数、文本层、图片/绘图/表格计数 | 公式、图表、排版、表格结构 | `--only pdf`；扫描页标 `scan_risk` |
| 纯图片/扫描 PDF | 页数与图片数 | OCR、人工核符号 | 先转图看；符号记 `待核` |
| 带备注的课件 | 备注文本与字数 | 备注与正文是否冲突 | 备注为 `note` 原子；不默认替代正文 |
| 隐藏页/附录 | `hidden=1` | 老师是否纳入范围 | 不自动当考纲；标隐藏待判 |

组合形状（Group）内的文字、表格、图片必须递归读取；只读顶层形状会漏掉组合框文字。`extract_text.py` 已递归 `shape.shapes`，并通过 `diagramData` 关系尝试读取 SmartArt 文本；复杂 SmartArt（无该关系/非标准结构）仍可能漏读，须渲染或目视核对。隐藏页标 `[slide N]（隐藏页）`，扫描空页标 `[page N] （无文本层，需 OCR）`。

## 三、逐页识别策略

### 3.1 结构维度

- **标题**：优先标题占位符；无占位符取首个短文本；再空时对首页用文件名。标题写入 `title`，便于全册导航与同名页对齐。
- **页码/顺序**：以原课件幻灯片序号为准，不因隐藏页或致谢页重排；重组章节时保留 `slide` 定位。
- **布局猜测** `layout_guess`：`cover/agenda/objectives/concept/table/chart/formula/case/exercise/summary/image_only/section/end`。由标题关键词与结构信号启发式给出，必须结合原页复核。
- **隐藏页**：`hidden=1`，`flags` 含 `hidden`；不默认纳入必背，也不静默删除；在 `note` 或覆盖账本记处理理由。
- **重复页**：`drop_candidate` 只用于页码、致谢等模板噪音；重复正文标 `merge_candidate`，保留首条定位，不自动删。

### 3.2 文本与表格

- 每个文本框按形状顺序读取，保持段落；`chars` 统计非空白字符，用于识别空页/图片页。
- 表格逐行读取为 `table_row` 原子；导出 `*_tbl*.tsv`，保留列顺序。合并单元格可能重复值，跨页续表要在人工整理时补表头。
- 词语、公式、数字分开：含 `=`、`≈`、`≤`、`∑`、上下标等记 `formula`；带单位数字记 `number`；定义/规则记 `term/rule`；题干记 `question`。
- 仅致谢/模板占位句进入 `boilerplate`，默认 `drop_candidate`；**纯数字行不再自动判 boilerplate**（单行 1–3 位数字如 `500`/`12` 保留为 `number` 候选，避免误删真实数值）。页码由位置/重复频率/人工清理。

### 3.3 格式信号（只作导航线索）

`signals` 抓取：红字 run 数（`red`）、加粗 run 数（`bold`）、run 级高亮数（`hl`）、大字号 run 数（`large`）、暖色形状填充数（`fill`）与备注页数。使用规则：

| 信号 | 可说明 | 不能说明 |
|---|---|---|
| 红字/暖色填充 | 教师可能强调、易错或颜色主题 | 一定是考点；整套模板固定用红 |
| 加粗/大字号 | 标题层级或重点候选 | 全部是重点（很多模板全篇加粗） |
| `a:highlight` 高亮 | 明确的文字荧光标记 | 未标记文字不重要 |
| 备注 | 教师补充解释/提示 | 官方答案；备注可能过时 |
| 公式符号 | 需要公式卡/推导核对 | 公式正确或必考 |

信号只能用于**安排抽读顺序**；证据优先级仍是：老师逐条范围/口述 > 教学大纲能力目标 > 目录“不考”标注 > 往届真题 > PPT 信号 > 作业小测 > 课件正文 > 教材 > 推断。没有真题与分母，不写“必考/高频/考了几次”。

### 3.4 视觉与多媒体

- **公式/推导**：文本层出现算式也要看原页确认；`formula_risk` 仅提示。公式为图片或 OMML 未进入文本层时，按图片裁切/渲染核对，变量定义单独成原子。
- **图表**：`charts` 计数；能取到系列值时导出 `*_chart*.tsv`；取不到时标“图表需看原页”，不猜数据点。`layout_guess=chart` 仅结构提示。
- **图片**：导出到 `ppt_assets/*_img*.png` 便于裁切；保留原图与课堂批注，不重绘数据图。
- **SmartArt/组合图**：组合形状文字递归读取；SmartArt 仅在存在 `diagramData` 关系时尝试读取文本；视觉层级、箭头方向、对齐关系仍需看原页，解析不到时标 `smartart_needs_render` 并渲染/人工补。
- **无文本/扫描页**：`flags` 含 `no_text/image_only/scan_risk`，必须目视或 OCR；符号不确定记 `待核`。

### 3.5 按页型取用

| 页型 | 取什么 | 不取什么 |
|---|---|---|
| 封面/致谢 | 课程名、专题名、教师名（仅元数据） | 不进知识原子 |
| 目录/大纲 | 章节结构与顺序 | 不将目录条目重复算作正文 |
| 学习目标 | 掌握/理解/了解层级（范围线索） | 不直接当官方考纲 |
| 概念页 | 定义、条件、分类、对比、最小例 | 空洞背景与重复口号 |
| 公式页 | 公式、变量说明、适用条件、最小数值例 | 跳步推导、无单位数值 |
| 表格页 | 表头、行、单位、来源 | 重复表头、跨页残行 |
| 案例页 | 情境事实、设问、规则/理论对应 | 与考点无关的长故事 |
| 例题/练习页 | 题干、已知、问题；来源标“PPT 原题” | 把无答案题冒充官方答案 |
| 总结页 | 对比表、易混点、补充边界 | 与正文完全重复的复述 |
| 隐藏/附录 | 仅当老师范围/大纲纳入时取用 | 不默认背诵 |
| 图片/扫描页 | 人工识别的文字与图 | 不凭常识补符号/数字 |

## 四、原子化规则

### 4.1 五层定位

```text
材料（source） → 幻灯片/页（locator） → 块（block） → 原子（atom） → 章节/卡片/题
```

- 每个原子必须有 `atom_id/source/locator/kind/text`；不允许只留结论不留定位。
- `atom_id` 由 `source_key + 定位` 构成，同一 raw 下稳定；拆出的长句用 `-f1/-f2` 子编号。
- `atomize.py` 接收任意 `extract_text.py` 产出的 `raw/`（PPT/PDF/DOCX/MD/TXT）；对无幻灯片标记的试卷、范围、作业文本按 `page/para/text` 定位，仍保留来源。
- `locator` 形如 `slide 116 / block 03`、`page 22 / block 01`、`para 12`；来源行与覆盖账本沿用同一编号。

### 4.2 原子粒度

一个原子只放一个可独立判断/作答的意思，满足其一即可拆：

- 一个定义或一条规则；
- 一个公式（变量说明另立原子，但同 block 关联）；
- 一个带单位的数字/结论；
- 一个表格行（保留表头归属）；
- 一道题的题干；
- 一个备注提示或图注。

不要把同一公式的符号说明硬拆散到不同章节；长段落超过阈值（默认 110 字）按 `。！？；` 拆句，不按逗号切碎。题干、表格行、公式、数字、致谢页码不拆句。

### 4.3 `kind` 候选分类

| kind | 触发 | 下游用途 |
|---|---|---|
| `heading` | `[标题]` 标记、章节式短行 | 结构导航，不单独进背诵 |
| `term` | 是指/定义为/称为/简称/术语冒号 | 名词解释、定义块 |
| `rule` | 必须/应当/不得/前提/原则/步骤/特征等 | 条件、判定、易错 |
| `formula` | 等号、不等式、运算符号、上下标 | 公式卡、计算核对 |
| `number` | 带单位数字或纯数字 | 数字表、口径表 |
| `table_row` | ` | ` 分隔的多列 | 表格资产、对比表 |
| `question` | 例题/练习/问/末尾问号/已知求 | 例题册、自测、考场账本 |
| `note` | `备注：` | 补充解释，须与正文对照 |
| `figure_note` | 图表需裁切/重绘占位 | 图表资产清单 |
| `text` | 其余正文 | 待人工归类 |
| `boilerplate` | 谢谢/致谢、模板占位句（不含纯数字） | `drop_candidate` |

分类是规则启发式，不是语义结论；写进册子前按老师范围人工复核。

### 4.4 决策与去重

- `decision`：脚本输出 `pending`、`merge_candidate`、`drop_candidate`；人工可改为 `keep/merge/split/drop/defer` 并在 `note` 写依据。
- 精确重复：归一化空白/标点后相同，`dup_of` 指向首次出现；只标 `merge_candidate`，不自动删除。
- 近重复：同一公式不同写法、同一页重复标题、跨专题复习摘要，需人工比较后合并或保留变体。
- 标题与正文不因短文本被误当 boilerplate；只把致谢/模板句标 `drop_candidate`；纯数字保留为 `number` 候选，页码需人工/位置规则清理。
- 多个格式同名（PPTX+PDF）：`ppt_audit.json` 给出同名多格式提示；`atomize.py` 按“原始文件 stem + 类型（slide/page）+ 页号”并入信号，同一 stem 的 PDF/PPTX 可分别并入但正文仍会重复，建议选一种主口径；`signal_ambiguous_rows` 仅反映同类型同名冲突。
- 冲突口径：同一概念在不同页/不同材料给出不同数字或公式时，各自保留原子，`note` 记冲突，转入 `数值核对表.tsv`，按可复算口径处理。

### 4.5 信号并入

`atomize.py --slides-tsv slides.tsv` 按“来源文件 stem + 幻灯片号”并入 `slide_signals`，例如 `red=2;bold=4;layout=concept;flags=notes`。拼接只作抽读提示，不改变原子内容与证据等级。

## 五、从原子到资料

| 原子/组合 | 主要去向 | 处理 |
|---|---|---|
| `term`/`rule` + 同块公式 | `recite` 必背条目、`closed` 考点 | 压成“定义 + 条件 + 一句边界”，保留 locator |
| `formula` + `number` | 公式卡、数字与期限表 | 符号统一；有算例进 `examples`，不缩字号 |
| `table_row` | 对比表/口径表 | 表头唯一，单位入列；合并跨页重复表头 |
| `question` | `examples`/`exam_questions.tsv` | 标 PPT 原题；无答案标 AI 自造并复算 |
| `note` | 补充解释或口径冲突候选 | 与正文对照；冲突写一句说明 |
| `image_only/scan_risk` | 原图裁切/人工核对 | 符号、图注、坐标轴逐项目视 |
| `boilerplate` | 丢弃候补 | 不进入正文，保留记录可追溯 |

输出前用 `check_coverage.py` 核对范围/题账本；`scan_text.py` 查正文禁用词与考场禁忌；`verify_pdf.py` 查版式。原子账本不替代证据判断与目视验收。

## 六、精细检查清单（12 角度）

- [ ] 材料：哈希去重、角色明确、旧版 `.ppt` 已转换或有说明
- [ ] 格式：PPTX/PDF 选一种主口径；同名多格式未重复计数
- [ ] 结构：页序、标题、目录、学习目标、隐藏页均记录
- [ ] 文本：组合形状文字无漏读；空文本/图片页已标记
- [ ] 信号：红字/加粗/高亮/填充/备注只当线索，未写成必考
- [ ] 公式：符号、变量、条件、单位齐全；风险页已目视或标 `待核`
- [ ] 表格：行列、表头、单位、合并格核对；导出 TSV 已检查
- [ ] 图/图表：图片资源可用；图表数据不猜；不重绘原数据图
- [ ] 备注：与正文一致或已标冲突；不冒充官方答案
- [ ] 原子：一条一意思；`kind` 合理；长句拆句未切碎条件
- [ ] 去重：重复页/标题/摘要已标 `merge_candidate` 并人工决策
- [ ] 范围：老师范围/大纲/真题优先；PPT 颜色不替代证据等级

## 七、试跑记录（匿名示例课件）

- 输入：示例课件目录（只读）。
- PPTX 组：5 个，331 页；表格 31 个、图片/占位图片 3 个（修复前只认 1 个）；红字 39 页、加粗 327 页、暖色填充 3 页、备注 0 页；导出资源 34 个；`image_only_or_scan=2`；`layout_guess`：concept 213、section 27、table 25、objectives 24、summary 16、formula 12、case 9、cover 5。
- 同目录 `PDF/` 下 6 个 PDF：5 个与 PPTX 同名，专题 6 与旧版 `.ppt` 同名；用 `--only pptx` 后避免双份计数，`.ppt` 给转换提示。
- 组合形状修复效果：仅扫顶层文本框合计 22,692 个非空白字符；递归组合形状后 36,811 字符，补回 14,119 字符（约 38%），其中专题 2/3 分别补回 6,346/4,787 字符；补回来源是 Group 组合形状，不代表 SmartArt（本批课件未检出 `diagramData` 关系）。
- 提取与原子化（v0.4.1 修复后）：5 个 raw 共 14017+16596+17593+2296+3711 字符（含标记与备注）；`atoms.tsv` 4633 条，其中 text 3794、term 244、table_row 179、number 315、question 48、formula 36、rule 17、boilerplate 0；`merge_candidate` 947、`pending` 3686（原 168 条数字页不再被误判 drop；短文本去重阈值降为 3 字）。
- PDF 审计对照：6 个 PDF 共 351 页；同一专题 1 的 PDF 检出表格 11 个而 PPTX 为 3 个，说明 PDF 表格检测与页面结构存在差异，表格仍以 PPTX 导出 TSV + 原页目视复核为准。
- 结论：先审计再原子化可把 331 页压成可定位候选；颜色/加粗/布局仅为候选排序信号，仍需范围证据筛选后才能进背诵册。

## 八、限制与待核

- 动画顺序、切换、墨迹批注、教师课堂口述不在 PPTX 文本层；需老师范围/录音/板书补。
- 公式若为图片或 OMML，python-pptx 可能取不到文本；`formula_risk` 只是风险提示。
- 主题色、背景色与图片中的红字可能漏检（只读 run 颜色与部分填充）；反之模板红色会误报。
- 占位图片（PlaceholderPicture）已按 `shape.image` 识别；SmartArt 仅读 `diagramData`，存在 `relIds` 结构但无文本时标 `smartart_needs_render`，仍需渲染或人工核对。PDF 空页标记现保留页号并标 `no_text_layer_page`。
- PDF 只做轻量审计，不导出内嵌图；表格计数为启发式，需原页核对。
- `kind/layout_guess` 是规则候选；不把候选标签当作最终学科分类。
- 未做全册人工逐页校对时，`visual_review/fresh_eyes` 保持 `not-run`，不宣称已校对。

## 九、v0.5.0 承接：主格式/块级/渲染与覆盖

- 默认 `--prefer pptx` 后，示例目录（5 PPTX + `PDF/` 6 PDF + 1 旧 `.ppt`）提取 6 个文件、审计 6 个课件/351 页；5 个同名 PDF 跳过、专题6 PDF 保留、`.ppt` 给转换提示；`atomize.py` 得 4,910 原子、`signal_ambiguous_rows=0`。
- `blockify.py`：351 页 → 607 块；角色 concept 148/definition 192/formula 37/table 49/case 59/summary 28/objectives 61/section 26/cover 6/visual 1；复核桶 core 295/nav 30/merge_check 140/apply 34/visual_first 55/support 53；212 块、23 页 `needs_review`；4 个空页补为 audit-only 页级块，`audit_missing=0`。
- `render_slides.py`：专题1 选中 7 页（`no_text` 3、`formula_risk+formula` 2、图片页 2）→ LibreOffice 转 PDF → 130dpi PNG；页数不一致会整册跳过，渲染只作目视核对。
- `trace_coverage.py`：把 `blocks.tsv` 或 `atoms.tsv` 与 `scope.tsv`/`exam_questions.tsv` 及成稿做双向覆盖，详见 `16_块级聚合渲染与覆盖闭环.md`。

## v0.8.0 补充：旧版 `.ppt`

- `extract_text.py`/`slide_audit.py`/`render_slides.py`/`pipeline.py` 均加 `--convert-ppt`：经 LibreOffice 转存到各自输出目录 `_converted/<相对目录>/<stem>.pptx` 再处理；源 `.ppt` 不改，manifest/TSV 来源仍标原 `.ppt`。
- 默认行为保持：无 `--convert-ppt` 时旧版 `.ppt` 仍提示先转换。转换失败时保留错误/告警；同 stem PDF 仍可被 `--prefer pptx` 选中作为后备。
- 示例专题 6 `.ppt` 转换后审计 20 页/1 表，渲染 slide 20；详见 `19_旧版课件转换与版面提示.md`。

