# exam-review-booklet v1.3.1

一个面向大学期末复习的 Agent Skill：把课件、老师范围/串讲、往年真题、作业与笔记，整理成可打印、可自测、可回访、可机检的一整套复习资料。

它不是“总结一下课件”的提示词，而是一条可复现的成书流水线：先建考点蓝图，再按形态写作，经过答案规范检查、无答案版泄题检查、PDF 版式与元数据检查，最后做交付一致性验收与整项目新鲜度审计。

## 核心能力

- **15 套模板 / 14 种形态**：覆盖从长期复习到考前最后一晚、从背诵到刷题到错题回访的完整闭环。
- **学习蓝图**：`blueprint.tsv` 是课程唯一考点主数据（章节、三档、证据、关键词、易混点、目标形态、来源）；跨册核对覆盖缺口，避免“每本各写各的”。
- **统一 CLI**：`examctl.py` 把初始化、体检、蓝图、检查、双版本同步、构建、验收、整项目审计、闪卡与进度面板收进一个入口；多形态项目支持 `sync-blank` / `build-all` / `accept-all` / `audit`。
- **章节/板块原子化与横纵对比**：`crossmap.py` 把块映射到资料→章节→节→块→原子五层结构，按 11 个维度与 7 级深度排序；支持同科多资料登记（`materials.tsv`）、手工章节映射（`structure.tsv`）、蓝图主题锚定，输出横向（跨资料/章内板块/跨章板块）与纵向（章内递进/跨章递进）对比块、逐项对比条目和覆盖矩阵。
- **整项目审计**：`examctl audit` 给出每个形态的状态矩阵、蓝图覆盖、构建与验收是否对应当前源稿（`source_fingerprint`）、双版本是否同步、PDF 存在与 sha256、人工验收缺口；`status` 也显示构建/验收新鲜度。
- **答案规范机检**：`answer_lint.py` 检查题号/题干/答案、选择题字母、简答分点上限、预测题 AI 标注与答案标签；选择题缺解析、主观题缺标签给警告。
- **无答案版闸门**：`review-qa.sty` 用 `\ans` / `\answeronly` / `\qaheadvar` / `\qanotevar` 从同一份正文生成有答案/无答案双版本；`verify_pdf --blank` 检查正文、元数据与书签，发现答案/解析/遮住答案/对照解析等词直接判失败。
- **PDF 设计基线**：统一语义色与组件、PDF 标题/主题/关键词/语言、多页册书签、低清图与贴边文字检查；章节标题默认不自动编号，避免与“一、”“第 3 章”“作业一”等手写编号重复。
- **材料与数字可追溯**：PPTX/PDF 识别与原子化、块级聚合、高风险页渲染、旧版 `.ppt` 只读转换与一致性核对、源材料 SHA-256 只读完整性、成稿数字回源与允许表。
- **交付可验收**：`build_pdf.py` 两遍 XeLaTeX + 日志门禁；`accept.py` 汇总扫描、蓝图、答案规范、覆盖账本、PDF、数值与 delivery 一致性；`selftest.py` 32 组工具自检。

## v1.3.1 自检修复与永久闸

1. **数据归属防撞**：自动登记生成的 `AUTO-xx` 改为循环查重，不再覆盖手工登记的同名 ID 或串改 `source_map`。
2. **多源文件不交错**：同一 `material_id` 合并多个源文件时按来源文件顺序逐文件拼接（不再把上下册按页码交错混排），`chapter_blocks.tsv` 输出顺序与结构判定顺序一致；多源手工 `start_slide` 给页码重复告警。
3. **手工映射不串节**：新规则切换 `chapter` 而 `section` 留空时从 `（章首）` 起算，不再沿用上一章节名；首条规则之前的块归入 `（未分章）` 并提示补前置映射；`chapter_order` 连续、`section_order` 章内从 1 递增。
4. **清洗与识别精度**：统一清洗 PPT 软换行控制字符 `\v`/`\f`（此前会混进章节/节名与 TSV）；`norm_label` 只剥编号前缀，不再把 `3D打印` 剥成 `d打印`、`2024年` 剥成 `年`，纯编号标题回退为非空归一名避免空键误并；同编号不同后缀的重复页眉不再另立新章。
5. **统计口径与输出保护**：`materials_map.tsv` 的 `blocks`/`atoms` 改为全部块/全部原子总数（含未入块原子），新增 `content_blocks` 列；三条求和恒等式纳入自检。`--out` 允许与输入文件同目录（保证输入只读），仅拒绝输出路径本身是文件或输入文件路径。
6. **永久测试闸**：`selftest.py` 扩至 **32 组**（新增 `test_crossmap_edges`、`test_doc_contract`）；文档字段表与代码列常量、版本一致性、文档引用路径存在性、SKILL frontmatter 规范全部纳入自检；测试内版本号统一引用 `examctl.VERSION`。


1. **章节/板块原子化**：新增 `crossmap_core.py` 与 `crossmap.py`；`chapter_blocks.tsv` 标注每个块的 `material_id/chapter/section/dimension/depth_level/topics/block_class`，`atom_places.tsv` 让每个原子回到五层定位。
2. **同科多资料对齐**：`materials.tsv` 登记学科、资料角色（课件/真题/范围/笔记…）与优先级；`match` 支持 `|` 多候选并允许同资料多文件；未登记来源自动成档并告警。
3. **章节/节双通道**：`structure.tsv` 支持按 `material_id + start_slide + start_block` 手工映射；未提供时按“第X章/专题/模块”“一、/1.1”自动推断，章节/节分别给出高/中/低置信度并在低置信度时提示补表。
4. **横向与纵向对比块**：自动生成 `compare_blocks.tsv` / `compare_items.tsv`：横向含跨资料、章内板块、跨章板块；纵向含章内递进（概念→特征→条件→公式→案例→对比→总结，标中间缺口层）与跨章递进（同术语/同名板块跨章复现）；同单位数字差异标 `conflict_flag` 并列出 `conflict_detail`。
5. **对比矩阵与流水线集成**：`compare_matrix.tsv` 给出考点×资料、章节×维度、资料×维度覆盖矩阵；`pipeline.py` 默认追加 `crossmap` 阶段（`--no-crossmap` 可关），`examctl crossmap` 可直接调用。

> 边界：章节/节/维度/深度与对比块全部是规则候选，不判定必考；`conflict_flag` 只表示同单位数字差异候选，需回原页核对；`matrix missing` 只表示规则未命中，不等于材料没有。详见 `references/28_资料原子化与横纵对比.md`。

## v1.2 更新

1. **整项目审计**：新增 `scripts/project_audit.py` 与 `examctl audit`；`acceptance.json` 写入当前 `source_fingerprint`，审计可区分“已验收/待验收/待构建/待写”与构建、验收过期。
2. **可重复初始化**：多形态项目再次 `init` 增补形态时合并 `modes`，保留原课程、日期与已有子项目元数据；单形态根目录拒绝直接改多形态或切模板，防止覆盖现有正文。
3. **构建脚手架修复**：`.sty` 同步按内容字节比较（不再依赖 mtime）；支持 `XELATEX` 环境变量；构建失败时提示旧交付文件仍存在但已失效；去掉用户目录硬编码路径。
4. **模板标题不自动编号**：`review-common.sty` 在 `\AtBeginDocument` 设 `secnumdepth=0`，全套模板默认不输出“1 一、单项选择题”“1 第3章”；章节标题按中文习惯手写，已有项目随 `.sty` 同步生效。
5. **数据质量与状态**：蓝图对过短/同行重复关键词、`Explicit` 缺 `source_loc` 给警告；`status` 标注交付“源稿=当前/已过期”与验收“当前/已过期/旧版”。

## 快速开始

```bash
# 1. 环境检查（Python ≥3.10、PyMuPDF、PyYAML、NumPy、XeLaTeX）
python scripts/examctl.py doctor

# 2. 初始化多形态项目（也可只做单册）
python scripts/examctl.py init \
  --dir "./workspace/demo-review" \
  --course "示例课程" \
  --modes closed,brief,recite,sprint,exercises,exercises-blank,errors,flashcards

# 3. 填 blueprint.tsv 并校验、生成复习路线
python scripts/examctl.py blueprint validate --file "./workspace/demo-review/blueprint.tsv"
python scripts/examctl.py blueprint outline \
  --file "./workspace/demo-review/blueprint.tsv" \
  --course "示例课程" --out "./workspace/demo-review/outline.md"

# 3b. （可选）同科多资料原子化与横纵对比：材料登记 → 章节映射 → 对比块与矩阵
python scripts/examctl.py crossmap \
  --atoms "./workspace/demo-review/pipeline/atoms/atoms.tsv" \
  --blocks "./workspace/demo-review/pipeline/blocks/blocks.tsv" \
  --slide-blocks "./workspace/demo-review/pipeline/blocks/slide_blocks.tsv" \
  --materials "./workspace/demo-review/materials.tsv" \
  --structure "./workspace/demo-review/structure.tsv" \
  --blueprint "./workspace/demo-review/blueprint.tsv" \
  --out "./workspace/demo-review/crossmap"

# 4. 在各形态 source/content.tex 写正文后：检查 → 同步双版本 → 批量构建 → 批量验收 → 审计
python scripts/examctl.py lint --dir "./workspace/demo-review"
python scripts/examctl.py sync-blank --dir "./workspace/demo-review"
python scripts/examctl.py build-all --dir "./workspace/demo-review"
python scripts/examctl.py accept-all --dir "./workspace/demo-review"
python scripts/examctl.py audit --dir "./workspace/demo-review"

# 5. 查看整套进度（含构建/验收新鲜度）
python scripts/examctl.py status --dir "./workspace/demo-review"
```

更完整的 5 分钟流程见 [QUICKSTART.md](QUICKSTART.md)，全部命令与排错见 `references/25_统一CLI与快速上手.md`。

## 形态矩阵

| 形态 | 用途 | 参考页数 | 核心要求 |
|---|---|---|---|
| `recite` | 合书背诵主本 | 10–15 | 数字表、必背条目、公式卡、对比表、默写清单 |
| `closed` | 全 PPT 整体资料详解 | 60–100 | 总目录/关键词索引/判断顺序；章末 3–5 行核心辨析 + 判断顺序 |
| `brief` | 每章一页核心考点精简册 | 4–12 | 每章 1 页、8–14 条、末尾一句总纲；无例题 |
| `sprint` | 考前速查冲刺册 | 1–4 | 只留公式、数字、判断顺序、易错点 |
| `open` / `open-loose` | 开卷速查（双栏省页 / 单栏宽松） | 30–40 / 不限 | 关键词索引、公式总表、步骤卡、可直接落笔 |
| `examples` | 计算/案例训练 | 20–30 | 方法 → 步骤 → 解答 → 提醒 |
| `scope` | 老师范围原文黑白卷面 | 8–15 | 题目 + `答：`；仅黑/灰/白 |
| `exam` | 现成试卷按题重答 | 3–6（100 分卷约 4） | 卷面无封面/目录/来源/提示框；最多 1 图 |
| `exercises` | 习题整理·答案详解版 | 30–60 | 原题、答案速查、答案与解析、易错/回查 |
| `exercises-blank` | 习题整理·无答案版 | 15–30 | 同题同序 + 作答虚线；PDF 无答案泄漏 |
| `predict` | 预测练习·含答案解析 | 8–16 | 命题蓝图、AI 自编预测题、答案速查、解析 |
| `predict-blank` | 预测练习·题面版 | 4–10 | 同套题面；无答案/解析/速查泄漏 |
| `errors` | 错题回访册 | 4–30 | 题干、错答、正解、错因、1/3/7/14 天回访 |
| `flashcards` | 闪卡（Anki TSV + 可打印卡片） | 打印 2–16；Anki 不限 | 一卡一问；`cards.tsv` → `flashcards_anki.tsv` + `review-cards.tex` |

默认：用户只说“复习/背诵”时先做 `recite`。完整路由见 [SKILL.md](SKILL.md) 与 `references/24_学习闭环与设计系统.md`。

## 学习闭环

```text
closed / brief → recite → exercises-blank / predict-blank → errors（1/3/7/14 天 + 考前）→ flashcards → sprint
```

- 蓝图负责“考什么、考到什么程度、去哪本册子”；覆盖检查按 `outputs` 核对。
- 自测用无答案版；错题进回访册；碎片时间用闪卡；考前只翻冲刺册。
- 目标不是把所有资料堆进一本，而是让每一页都有明确用途。

## 质量门与边界

**五层门禁**

1. **编译门**：0 错误、0 缺字、0 超 5pt 溢出、0 未解析引用、字体全嵌入、A4。
2. **内容门**：`scan_text`（禁用词/直引号/长破折号/硬编码页面）、`number_audit`（数字回源）、`blueprint`（考点覆盖）、`answer_lint`（答案规范）。
3. **双版本门**：`verify_pdf --blank`（正文 + 元数据 + 书签）、`check_coverage`（题面/答案关键词、状态）。
4. **设计门**：PDF 元数据（title/subject/keywords/lang）、多页册书签、低清图、贴边文字；页数预算与版面提示。
5. **交付与新鲜度门**：`accept.py` 汇总已运行项；PDF sha256、`source_fingerprint`、页数、机检记录与 `delivery.json` 一致；`audit` 检查验收记录与交付构建是否仍对应当前源稿、双版本是否同步。

**明确边界**

- 机检只证明结构、格式、回源与声明覆盖，不证明内容、答案与推导本身正确。
- 蓝图关键词是低召回基线；表述不同不命中时应改关键词或补正文，不把 `status` 改成 done 绕过。
- `answer_lint` 的题型分类和答案规范检查是启发式；主观题与解析仍需人工/独立复核。
- 当前 PDF 管线不生成 Tagged PDF；已覆盖标题、语言、书签、低清图与贴边检查，完整无障碍仍需人工核验阅读顺序与替代文本。
- 机检 PASS 不等于已逐页校对；目视与陌生人测试状态如实写入 `delivery.json`，`audit` 会将未做人工验收列为 warning。

## 安装

把整个 `exam-review-booklet/` 目录复制到客户端技能目录，例如：

```bash
cp -r exam-review-booklet ~/.agents/skills/
# 或
cp -r exam-review-booklet ~/.qoder-cn/skills/
```

Windows 可使用 `%USERPROFILE%\.agents\skills\exam-review-booklet\`。刷新技能列表后可直接说：

- “整理期末复习资料，先建学习蓝图，再做背诵速记和冲刺册”
- “把这套习题做成有答案/无答案双版本，并跑答案规范检查与整项目审计”
- “把课件里的常考边界做成 Anki 闪卡和可打印卡片”
- “只读题目重做这份试卷，做成 4 页考场版”

## 模板与脚本

**模板**（`assets/templates/`）

| 文件 | 作用 |
|---|---|
| `review-common.sty` | 设计系统：语义色、组件、元数据、可选 `\rvcover`；默认 `secnumdepth=0` |
| `review-recite.tex` | 背诵速记版 |
| `review-closed.tex` | 整体资料详解 |
| `review-brief.tex` | 每章一页精简册 |
| `review-sprint.tex` | 考前速查冲刺册 |
| `review-errors.tex` | 错题回访册 |
| `review-cards.tex` | 闪卡打印版 |
| `review-qa.sty` | 习题/预测双版本宏（`\ans` / `\answeronly` / `\qaheadvar` / `\qanotevar`） |
| `review-exercises.tex` / `review-exercises-blank.tex` | 习题：答案详解版 / 无答案版 |
| `review-predict.tex` / `review-predict-blank.tex` | 预测：含答案与解析 / 题面版 |
| `review-open.tex` / `review-open-loose.tex` | 开卷速查：双栏 / 单栏宽松 |
| `review-scope.tex` | 范围版（黑白卷面） |
| `review-examples.tex` | 例题册 |
| `review-exam.tex` | 考场答案版 |

**核心脚本**（`scripts/`）

| 文件 | 作用 |
|---|---|
| `examctl.py` | 统一入口：doctor/init/status/lint/sync-blank/build-all/accept-all/audit/blueprint/build/accept/flashcards/crossmap/guide |
| `blueprint.py` | 学习蓝图校验（含关键词质量警告）、路线 Markdown、成稿关键词覆盖 |
| `answer_lint.py` | 答案规范机检（结构/题型/点数/标签/预测标注） |
| `make_flashcards.py` | `cards.tsv` → Anki TSV + 可打印卡片 LaTeX |
| `project_audit.py` | 整项目审计：状态矩阵、蓝图覆盖、构建/验收新鲜度、双版本同步 |
| `crossmap.py` / `crossmap_core.py` | 资料原子化：章节/节归属、维度深度、跨资料对齐、横纵对比块与覆盖矩阵 |
| `build_pdf.py` | 模板脚手架 + 两遍 XeLaTeX + 日志门禁 + 设计/答案泄漏机检 + 交付 |
| `verify_pdf.py` | PDF 机检：A4/字体/溢出/孤立标题/墨量/黑白/`--blank`/`--design` |
| `accept.py` | 一键验收：扫描 + 答案规范 + 蓝图 + 覆盖 + PDF + 交付 + 数值溯源；写 `acceptance.json`（含源稿指纹） |
| `scan_text.py` | 正文扫描：禁用词/直引号/长破折号/硬编码页/考场禁忌 |
| `check_coverage.py` | 范围/考场/习题预测清单覆盖 |
| `number_audit.py` | 数字回源与允许表 |
| `selftest.py` | 32 组工具自检（改脚本后先跑） |

清点、提取、课件审计、旧版 `.ppt` 转换、块级聚合、待核页渲染、覆盖闭环、流水线、金标校准与源材料只读核对等脚本见 `references/15`–`22`。

## 文档索引

- `references/01`–`07`：材料、版式、题型、语言、课程专项、验收、长期偏好
- `references/08`–`09`：微调规则与变更记录
- `references/10`–`13`：外部机制调研与融合对照
- `references/14`–`22`：题型特化、PPT 识别、块级聚合、流水线、数字溯源、旧版转换、一键验收、源材料只读
- `references/23`–`28`：整体详解/精简/习题/预测、学习闭环与设计系统、统一 CLI、冲刺/错题/闪卡、调研依据、资料原子化与横纵对比

## 环境与依赖

- Python ≥3.10；`PyMuPDF`、`PyYAML`、`NumPy` 为必需；`Pillow`、`python-pptx` 建议安装。
- XeLaTeX（MiKTeX 或 TeX Live）与 Noto CJK 字体；找不到时可用 `XELATEX` 环境变量指定路径。
- LibreOffice 仅在旧版 `.ppt` 转换或高风险页渲染时需要。
- 运行 `python scripts/examctl.py doctor` 检查环境。

## 版本

当前 `1.3.1`（2026-12-26）。变更见 `references/09_变更记录.md`。
