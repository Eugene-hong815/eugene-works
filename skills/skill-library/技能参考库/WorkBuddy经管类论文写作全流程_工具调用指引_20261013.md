# WorkBuddy · 经管类论文写作全流程 · 工具调用指引（V3 · 2026-10-13）

> **取代**：`Skill库全景与经管论文写作全流程_20261013.md`（合并版，可删）
> **平台**：WorkBuddy（技能库 = `~/.workbuddy/skills/`）。Cherry Studio 侧的同名文件为《经管类论文写作全流程_工具调用指引_V2_20261013.md》，两套独立。
> **V3 增量**：**GitHub 检索下载并装入 10 个经管类技能**，嵌入对应阶段；新增 §六「本轮新增技能详解」与 §七「被拒绝的高星仓库及理由」。
> **与桌面提示词库的分工**：**提示词库管「怎么写、怎么写对」（纪律与措辞）**；**本文件管「用什么工具做」（执行与 venue 规范）**。
> **用法**：按阶段执行时，把对应那一行交给 Agent，说「**按 S5 执行**」。

---

## 〇、全流程一张图（与桌面提示词库 S1–S10 对齐）

```
S1 选题侦察 ──► S2 研究设计 ──► S3 数据体检 ──► S3.5 实证执行 ──► S4 搭骨架 ──► S5 行文优化
                                                                                        │
S10 返修改稿 ◄── S9 选刊投稿 ◄── S8 交付自检 ◄── S7 定稿修改 ◄── S6 打磨 ◄──────────────┘
```

**全程常驻**：`token-efficient-task-router`（省 token）、`grill-me`（需点名调用）
**V3 新增技能落点**：S1/S9 → `journal-skills-packs`；S2/S3.5 → `econometrics`、`auto-empirical-research-skills`；S3 → `tushare-finance`；S5 → `cn-econ-thesis`、`cn-top-econ-writing`、`thesis-skill-hub`；S6 图表 → `econ-table-figure-design`；S6 去 AI → `paper-expression-editor`、`humanizer-en`

---

## 一、逐阶段调用表

### S1 ｜选题侦察

| 项 | 内容 |
|:--|:--|
| **做什么** | 手上没题或题要换；判断问题值不值得做、能不能投得出去 |
| **技能·选题工具** | `econ-topic-scout`（自备数据字段级体检 + 五维度加权评分出选题清单） |
| **技能·选题调研** | 🆕 `thesis-skill-hub` → `skills/01-选题调研.md` |
| **技能·选题品味／该刊口味** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-topic-selection/SKILL.md`；中文刊走 `Chinese-SocialScience-Journal-Skills/skills/<slug>/SKILL.md` |
| **技能·可行性** | 🆕 `auto-empirical-research-skills` → `skills/09-…econ-ai-stuff`／`24-academic-research-skills`／`60-superpapers`／`66-empirical-research-skills` |
| **技能·选刊（初筛）** | 🆕 `journal-skills-packs` → `shared-resources/journal-selection/`（reach / match / safe 三档短名单 + 重投阶梯） |
| **桌面提示词库** | 《前沿选题侦察提示词库》＋《研究设计与选题提示词库》＋《经管类头部期刊论文写作与选题指南》§选题六来源 |
| **产出** | 选题评估表、目标刊短名单、重投阶梯 |
| **硬性纪律** | 处理组 ≥100 家先算稀疏度；冲击被用过 ≠ 不能做，判据是**结果变量维度是否已被占用**；无第二套证据的题慎重开题 |

### S2 ｜研究设计（动笔前，最关键一层）★

| 项 | 内容 |
|:--|:--|
| **做什么** | 设计能否支撑结论；识别是否站得住 |
| **技能·设计/识别（该刊）** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-research-design/`、`-study-design/`、`-empirical-design/`、`-identification`、`-methods/` |
| **★ 技能·估计器选型** | 🆕 **`econometrics`** — **17 个因果推断估计器**（OLS／PSM-IPW／IV-2SLS／DID／事件研究／RDD／模糊 RDD）＋ **方法选择指南**（`references/method_selection.md`）＋ **诊断清单**（`references/diagnostic_checklist.md`）＋ 结果解释模板；**含中文版 `SKILL.zh-CN.md`** |
| **技能·通用识别** | 🆕 `auto-empirical-research-skills` → `skills/10-causal-inference-mixtape`／`13-MixtapeTools`／`40-pyfixest`／`51-CausalPy`／`41-LSE 计量检查` |
| **桌面提示词库** | **《研究设计提示词库》全套体检**（数据体检／键交集／政策文号核验／稀疏度门槛／交错 DID 体检／回归前五道体检／检查 A–WW）＋《多口径结果变量与测量层复审提示词库》 |
| **产出** | 识别策略说明、功效计算、设计体检报告 |
| **硬性纪律** | ① 仅「双向 FE + 聚类 SE」不可作主识别；② 连续×连续已不可发表，必须 DID/RDD/事件研究其一；③ DID 须正面评估对照组外溢（SUTVA）；④ 少聚类须报功效与 MDE |

### S3 ｜数据体检与获取

| 项 | 内容 |
|:--|:--|
| **做什么** | 拿数据、对齐键、清洗；先定数据的可得性与口径 |
| **★ 技能·中国金融/宏观数据** | 🆕 **`tushare-finance`** — Tushare Pro **220+ 接口**：A股/港股/美股行情、财务报表、基金、期货、债券、**宏观（GDP/CPI）**；含 **220 份接口文档**（`reference/接口文档/`）+ `QUICK_REFERENCE.md` |
| **技能·工具链** | 🆕 `auto-empirical-research-skills` → `20-…python-econ-skill`／`58-econstack`／`57-edgartools` |
| **技能·表格** | 内置 `workbuddy-sheetagent`（分析清洗既有表） |
| **桌面提示词库** | 《数据采集与可得性检验提示词库》（先查本地盘 → 定构造口径 → 四道体检 → 可得性检验） |
| **产出** | 分析面板、变量字典、数据来源清单 |
| **硬性纪律** | **数字可溯源**；键交集先查再合并；**不得补做无法获得的数据**（缺项用显式占位 + 获取路径） |

### S3.5 ｜实证执行

| 项 | 内容 |
|:--|:--|
| **做什么** | 主回归、异质性、机制、稳健性 |
| **技能·执行** | `stata` / `stata-regression` / `stata-data-cleaning` / `stata-econ-workflow-publish`（**未启用**）｜Python 侧走 `auto-empirical-research-skills` → `skills/00.1`／`00.2`／`00.3`／`40-pyfixest` |
| **★ 技能·估计与解释** | 🆕 `econometrics` → `references/interpretation.md`（结果解释模板）、`references/applied_project_workflow.md`；示例可直接改：`examples/did_event_study_example.py`、`iv_example.py`、`rdd_fuzzy_example.py`、`psm_example.py` |
| **技能·该刊要求** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-data-analysis/`、`-robustness/` |
| **产出** | 结果 JSON、系数表、机制与稳健性证据 |
| **硬性纪律** | ① **方法升级不挑结果**；② **负结果显式告知**；③ 中介弃"三步法"，用 bootstrap；④ 三重交互补全低阶项 |

### S4 ｜搭骨架

| 项 | 内容 |
|:--|:--|
| **做什么** | 按该刊 house style 搭章节骨架与论证主线 |
| **技能·骨架** | 🆕 `thesis-skill-hub` → `skills/03-大纲生成.md`；🆕 `cn-top-econ-writing` → `references/argument-logic/01_argument_spine_cn.md`、`02_contribution_structure_cn.md` |
| **技能·结构模板** | `research-writing`（30 Prompt）｜`social-science-paper-writing` |
| **技能·该刊结构** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-writing-style/`、`-contribution-framing/` |
| **桌面提示词库** | 《实证论文骨架模板提示词库》 |
| **产出** | 章节骨架、论证主线、贡献三点式 |
| **硬性纪律** | 正文 2 万字上限，**新增必须等量删减**；创新点不夸大；三点式贡献须可被证据支撑 |

### S5 ｜行文优化（成稿写作）

| 项 | 内容 |
|:--|:--|
| **做什么** | 逐节写引言/文献/设计/结果/结论 |
| **★ 技能·中文经济学分节写作** | 🆕 **`cn-econ-thesis`** — 逐节写作：`sections/introduction｜literature｜theory｜design｜empirical｜conclusion｜abstract.md`；格式：`formatting/latex｜references｜style｜tables.md`；模板：`templates/preamble.tex`、`table_template.tex` |
| **★ 技能·中文顶刊写作** | 🆕 **`cn-top-econ-writing`** — `references/argument-logic/`（论证主线/贡献结构/摘要-引言逻辑/机制论证/结果与稳健性/表图与论证匹配/改稿删减检查）＋ `references/chinese-diction/`（句功能/搭配/好坏对照/**AI 翻译腔 lint**/各节句式）＋ `journal-styles/`（经济学季刊等中文刊体例） |
| **技能·分阶段工作流** | 🆕 `thesis-skill-hub` → `skills/00-风格学习` → `04-章节写作.md` |
| **技能·通用写作** | `research-writing`（30 Prompt）｜`research-writing-skill`｜`social-science-paper-writing`；🆕 `auto-empirical-research-skills` → `35-academic-writing`／`56-econ-writing`／`06-stats-paper-writing` |
| **技能·叙事立场** | `anti-defensive-writing`（＋`-en`） |
| **桌面提示词库** | **《论文写作优化提示词库》** ＋《经管类头部期刊论文写作与选题指南》句式模板 |
| **产出** | 各章节初稿 |
| **硬性纪律** | 正文 2 万字上限，**新增必须等量删减**；不写流水账；不主动示弱 |

### S6 ｜打磨（图表 · 格式 · 去 AI 味）★

| 项 | 内容 |
|:--|:--|
| **★ 技能·图表设计（新）** | 🆕 **`econ-table-figure-design`** — 三线表、主回归表、稳健性表、异质性与机制表、表注、图目录准入、事件研究/趋势/地图/分布图、配色与字体、**可出版导出检查** |
| **技能·该刊表图规范** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-tables-figures/`、`-templates/` |
| **★ 技能·中文去 AI（表达评阅）** | 🆕 **`paper-expression-editor`** — 去模板化改写 + `references/issue-taxonomy.md`（问题分类）、`journal-adaptation.md`（期刊适配）、**`meaning-audit.md`（改写是否改动原意）**、`fact-check.md`、`style-profile.md`、`review-checklist.md` |
| **★ 技能·英文去 AI（最主流）** | 🆕 **`humanizer-en`**（`blader/humanizer`，**56,267★**，MIT）— not-X-but-Y 对立、单行收尾、staged openers、三连排比、破折号滥用、夸大 claims、sales language |
| **技能·中文去 AI** | `humanizer`（unclecheng）｜`de-ai-flavor`｜`writing-anti-ai`｜`write`；🆕 `auto-empirical-research-skills` → `44–49`（含 `49-humanize-chinese`） |
| **技能·降重与痕迹消除** | 🆕 `thesis-skill-hub` → `skills/07-降重改写.md`、`08-AI痕迹消除.md` |
| **桌面提示词库** | 《论文打磨提示词库》（去 AI 幻觉与痕迹／口语化清理）＋《反防御性写作与叙事配比提示词库》＋《正文附录口径一致性与自改回扫提示词库》 |
| **产出** | 图表终稿、去痕稿 |
| **硬性纪律** | 改后做**四验**：数字 token、指代/AI 用语、标点形态（弯引号成对）、权威字数 ＋ PDF 目视；**任何替换动作执行后必跑回扫** |

### S7 ｜定稿修改

| 项 | 内容 |
|:--|:--|
| **做什么** | 体例转换、排版、词数精控；动一处都要防改坏 |
| **技能·体例与格式** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-templates/`；🆕 `cn-econ-thesis` → `formatting/references.md`、`formatting/style.md` |
| **技能·md→Word** | 内置 `workbuddy-docx`（Word 创作与美化）；备选 `docx-format-normalize`（**未启用**，只规范排版不改文字）、`minimax-docx`（未启用） |
| **技能·一致性审查** | 🆕 `thesis-skill-hub` → `skills/05-全文审查.md`、`06-一致性检查.md` |
| **桌面提示词库** | **《论文定稿修改提示词库》** ＋《正文附录口径一致性与自改回扫提示词库》 |
| **产出** | 送审版 docx、匿名版 docx |
| **硬性纪律** | ① **改前备份**；② 正文上标 `[n]` 与文后表**必须同步**，文后表按**引用先后**重排；③ docx 标题须带 `w:outlineLvl` 才有导航/自动目录 |

### S8 ｜交付自检

| 项 | 内容 |
|:--|:--|
| **做什么** | 投出之前最后一道；结构有增删后必须重跑 |
| **★ 技能·数值核查** | `econ-paper-number-audit`（正文每条数值回溯分析结果重算 + 段落级修订） |
| **技能·引文核验** | `citation-verification` ＋ `nature-ref-verifier`（逐字段多源交叉验证，支持 Zotero） |
| **技能·统计报告审查** | `nature-statistics`（聚类层级、MDE 报告、多重检验、图注统计） |
| **技能·结构自查** | `paper-self-review`；🆕 `auto-empirical-research-skills` → `28-paper-replicate-agent`、`62-citation-checker` |
| **技能·该刊就绪度** | 🆕 `journal-skills-packs` → `shared-resources/submission-readiness/readiness-checklist.md` |
| **桌面提示词库** | **《中文实证论文交付前自检提示词_精简版》**＋《结构与引用闭合性审计提示词库》＋《正文附录口径一致性与自改回扫提示词库》 |
| **产出** | 自检报告、修订记录 |
| **硬性纪律** | 引用闭合分四层——**节号层／表图层／渲染层／文件层**，缺一层就漏 |

### S9 ｜选刊投稿 ★

| 项 | 内容 |
|:--|:--|
| **做什么** | 投哪本、投前合规检查、投稿信、材料打包 |
| **★ 技能·选刊匹配** | 🆕 **`journal-skills-packs`** → `shared-resources/journal-selection/`（`journal-match.md` 三档短名单、`ladder.tsv` 重投阶梯、`venue-index.tsv`、`paper-profile.md`） |
| **技能·投稿要求** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-submission/`、`-review-process/`（含该刊常见意见） |
| **技能·中文刊 desk-reject 触发器** | 🆕 `journal-skills-packs` → `Chinese-SocialScience-Journal-Skills/skills/<slug>/SKILL.md`（103 本） |
| **技能·风格对标** | `top-journal-style-benchmark`（逐段对标顶刊范文）｜`nature-polishing`（英文润色） |
| **技能·期刊匹配（备选）** | `journal-match`（未启用）｜`awesome-journal-skills`（marketplace 格式速查，未启用） |
| **桌面提示词库** | 《选刊与投稿路径提示词库》→《选刊成本约束与稳冲保分档提示词库》→《审稿人视角定位与去记忆偏向性提示词库》→《投稿合规与格式质检提示词库》→《投稿前多轮自检与数字溯源提示词库》 |
| **产出** | 投稿信、匿名稿、Highlights、附件清单 |
| **硬性纪律** | ① **形式要件先核官网原文**（快照类不决策）；② **单投**；③ 与在审稿件的重叠须披露；④ 会议投稿前确认**是否主张版权/结集出版**；⑤ 候选含国际刊时**先核投稿费** |

### S10 ｜返修改稿

| 项 | 内容 |
|:--|:--|
| **做什么** | 拆解审稿意见、逐条回复、改稿 |
| **技能·回复（该刊）** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-rebuttal/`、`-referee-strategy/`、`-author-response/`；跨刊通用 → `shared-resources/submission-readiness/response-to-referees.md`、`simulated-referee.md` |
| **技能·表达复核** | 🆕 `paper-expression-editor` → `references/review-checklist.md` |
| **技能·通用写作** | `research-writing-skill`（rebuttal 与审稿回复）；🆕 `auto-empirical-research-skills` → `21-AI-research-feedback` |
| **技能·批判性自检** | `grill-me`（**需手动点名调用**） |
| **技能·复现件** | 🆕 `journal-skills-packs` → `<刊>-Skills/skills/<abbr>-replication-package/`、`-reproducibility/` |
| **桌面提示词库** | 《论文定稿修改提示词库》外部建议四步落地 ＋《实证论文迭代优化与投稿取证提示词库》 |
| **产出** | Response letter、修订版、改动对照表 |
| **硬性纪律** | 逐条回复不留空；不同意的意见要给出可检验的理由，不要只道歉 |

---

## 二、阶段 × 工具 速查矩阵

| 技能 \ 阶段 | S1 | S2 | S3 | S3.5 | S4 | S5 | S6 | S7 | S8 | S9 | S10 |
|:--|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| **🆕 journal-skills-packs** | ● | ● | | | ● | ● | ● | ● | ● | ● | ● |
| **🆕 auto-empirical-research-skills** | ● | ● | ● | ● | ● | ● | ● | | ● | ● | ● |
| **🆕 econometrics** | | ● | | ● | | | | | | | |
| **🆕 tushare-finance** | | | ● | | | | | | | | |
| **🆕 cn-econ-thesis** | | | | | ● | ● | ● | ● | | | |
| **🆕 cn-top-econ-writing** | | | | | ● | ● | | ● | | | |
| **🆕 thesis-skill-hub** | ● | | | | ● | ● | ● | ● | ● | | ● |
| **🆕 paper-expression-editor** | | | | | | | ● | ● | | | ● |
| **🆕 humanizer-en**（英） | | | | | | | ● | | | | |
| **🆕 econ-table-figure-design** | | | | | | | ● | ● | | | |
| econ-topic-scout | ● | | | | | | | | | | |
| research-writing（30P） | | | | | ● | ● | | | | | |
| research-writing-skill | | | | | | ● | | | | | ● |
| social-science-paper-writing | ● | ● | | | ● | ● | | | ● | | |
| anti-defensive-writing（+en） | | | | | | ● | ● | | | | |
| humanizer / de-ai-flavor / writing-anti-ai / write | | | | | | | ● | | | | |
| top-journal-style-benchmark | | | | | | ● | | | | ● | |
| nature-polishing | | | | | | ● | | | | ● | |
| citation-verification / nature-ref-verifier | | | | | | | | | ● | ● | |
| nature-statistics | | | | | | | | | ● | | |
| econ-paper-number-audit | | | | | | | | | ● | | |
| paper-self-review | | | | | | | | | ● | | |
| paper-quick-reader | ● | ● | | | | | | | | | |
| stata / stata-regression（未启用） | | | ● | ● | | | | | | | |
| grill-me | ● | ● | | | | | | | | | ● |
| token-efficient-task-router | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| **桌面提示词库** | 选题侦察 | 研究设计 | 数据体检 | — | 骨架模板 | 写作优化 | 打磨 | 定稿修改 | 交付自检 | 选刊投稿 | 迭代取证 |

---

## 三、四条现成配方

### 配方 A｜中文刊投稿（如《财政研究》《中南财经政法大学学报》《中国工业经济》）

```
S1  journal-skills-packs → Chinese-SocialScience-Journal-Skills/skills/<slug>/SKILL.md   ← 先看 desk-reject 触发器
    econ-topic-scout（数据可行性体检）+ thesis-skill-hub/01-选题调研
S2  econometrics（方法选择 + 诊断清单）+ 桌面《研究设计提示词库》全套体检
S3  tushare-finance 取数（数字可溯源）
S3.5 econometrics/examples/ 对应估计器改数重跑 + references/interpretation.md 写结果
S4  cn-top-econ-writing/references/argument-logic/01-02 定论证主线与贡献结构
S5  cn-econ-thesis 逐节写作 + cn-top-econ-writing/chinese-diction 校中文措辞 +《论文写作优化提示词库》
S6  econ-table-figure-design 出三线表/事件研究图 → paper-expression-editor（去模板化）+ thesis-skill-hub/07、08
S7  内置 workbuddy-docx 精修 → 体例转 GB/T 7714 → thesis-skill-hub/05-全文审查、06-一致性检查
S8  econ-paper-number-audit + citation-verification/nature-ref-verifier + 交付前自检提示词
S9  中文刊画像核对形式要件；journal-skills-packs/shared-resources/submission-readiness/
```
> ⚠️ 中文刊多为 **breadth 画像**（单文件）；本目录收录 103 本，**收录范围之外的刊需自行核官网**。

### 配方 B｜英文刊投稿（如 CER / JAE / EIAR / Energy Economics）

```
S1  journal-skills-packs → shared-resources/journal-selection/ → reach/match/safe
S2  econometrics + <刊>-Skills/skills/<abbr>-identification + -methods
S3.5 <刊>-data-analysis + -robustness；auto-empirical-research-skills/00.1–00.3（Python/Stata/R 全流程）
S4  <刊>-writing-style + -contribution-framing
S5  research-writing + econ-write（未启用时可用 research-writing-skill）
S6  econ-table-figure-design（-tables-figures 对齐）+ humanizer-en（56k★）+ AERS 44–48
S7  workbuddy-docx（Highlights、Cover Letter、匿名版）
S8  nature-statistics + nature-ref-verifier + paper-self-review
S9  <刊>-submission + submission-readiness/
S10 <刊>-rebuttal + -referee-strategy
```

### 配方 C｜快速改稿（已有稿，只做一轮打磨）

```
S6  paper-expression-editor（中文）或 humanizer-en（英文）→ econ-table-figure-design 校表图
S7  workbuddy-docx 精修 + 四验（数字 token／指代与 AI 用语／弯引号成对／权威字数）
S8  econ-paper-number-audit 数值回扫
```

### 配方 D｜计量方法补强（识别被质疑时）

```
S2/S3.5  econometrics → references/method_details.md 核对估计量假设
         → references/diagnostic_checklist.md 逐项过
         → examples/ 对应估计器示例改数重跑（did_event_study / iv / rdd_fuzzy / psm）
         → references/interpretation.md 把结果写成审稿人能接受的形式
         需要更全的方法库 → auto-empirical-research-skills → skills/10、13、39、40、51
```

---

## 四、与桌面提示词库的对应

> 提示词库根目录：`Desktop/AI提示词/`（总索引 `00_总索引_论文提示词库全流程使用指引.md`）

| 阶段 | 桌面提示词库 | 分工 |
|:--|:--|:--|
| S1 | 《前沿选题侦察提示词库》《研究设计与选题提示词库》 | 找题、定题、识别策略优先级（DID→RDD→事件研究） |
| S2 | **《研究设计提示词库》**（最大）＋《多口径结果变量与测量层复审提示词库》 | 数据体检→键交集→政策核验→识别升级；检查 A–WW |
| S3 | 《数据采集与可得性检验提示词库》 | 先查本地盘 → 四道体检 → 可得性检验 |
| S4 | 《实证论文骨架模板提示词库》 | 章节骨架 |
| S5 | **《论文写作优化提示词库》** ＋《经管类头部期刊论文写作与选题指南》 | 行文表达与段落结构 |
| S6 | **《论文打磨提示词库》** ＋《反防御性写作与叙事配比提示词库》 ＋《正文附录口径一致性与自改回扫提示词库》 | 流程与格式、去 AI 幻觉、篇章配比、口径一致 |
| S7 | **《论文定稿修改提示词库》** | 词数精控、数字溯源、矛盾审计、建议落地 |
| S8 | 《中文实证论文交付前自检提示词_精简版》《结构与引用闭合性审计提示词库》 | 四层引用闭合 + 自改回扫 |
| S9 | 《选刊与投稿路径提示词库》《选刊成本约束与稳冲保分档提示词库》《审稿人视角定位与去记忆偏向性提示词库》《投稿合规与格式质检提示词库》《投稿前多轮自检与数字溯源提示词库》 | 费用否决权先跑 → 定位 → 合规 → 数字溯源 |
| S10 | 《论文定稿修改提示词库》（外部建议四步落地）＋《实证论文迭代优化与投稿取证提示词库》 | 返修落地与取证 |

**分工原则**：**桌面提示词库管「怎么写、怎么写对」**（纪律与措辞），**WorkBuddy 技能管「用什么工具做」**（执行与 venue 规范）。
**⚠️ 开工前先过停止判定**：`03_打磨与定稿/停止优化准则提示词库` —— 回答"该不该继续做"，而不是"怎么做好"。

---

## 五、技能库现状（2026-10-13 V3 时点）

| 项 | 数量 |
|:--|:-:|
| 技能包合计 | **134** |
| 已启用 | **56**（含本轮新增 10） |
| 未启用 | **78** |
| 内置/插件（恒可用） | 约 25 |

详见《WorkBuddy技能库用途分类清单_20261013.md》。

---

## 六、本次新增技能详解（10 个）

> 检索条件：GitHub 关键词 + topic 检索，按星数排序，**逐仓库打开文件树核验内容**（不只看描述）。
> 全部核过 `archived=false / fork=false / pushed_at` 与许可；安全审计见 §八-5。

| # | 技能 | 仓库 | ★ | 最近推送 | 许可 | 装法 | 内容核验 |
|:-:|:--|:--|:-:|:--|:--|:--|:--|
| 1 | `auto-empirical-research-skills` | brycewang-stanford/Auto-Empirical-Research-Skills | 4,595 | 2026-10-12 | CC-BY-SA-4.0 | 整包（sparse） | 78 集合 / 1,169 个 SKILL.md / catalog 1107 条 / `scripts/find-skill.py` |
| 2 | `journal-skills-packs` | brycewang-stanford/Awesome-Journal-Skills | 1,248 | 2026-09-27 | MIT | 精选 34 刊族（sparse） | 470 个 SKILL.md + CATALOG.md + catalog.json + shared-resources |
| 3 | `cn-top-econ-writing` | juliaError/econ-TopJournal-writing-Skill | 206 | 2026-10-09 | NOASSERTION | 子目录 | argument-logic 8 + chinese-diction 7 + journal-styles |
| 4 | `thesis-skill-hub` | DQXCJ-a11y/thesis-skill-hub | 177 | 2026-03-16 | MIT | 根 SKILL.md（**已补 frontmatter**） | `skills/` 10 个阶段文件 |
| 5 | `tushare-finance` | StanleyChanH/Tushare-Finance-Skill-for-Claude-Code | 78 | 2026-10-12 | MIT | 根 SKILL.md（**不含 scripts/**） | SKILL.md + QUICK_REFERENCE + 220 份接口文档 |
| 6 | `econometrics` | xiaomihu1992/econometrics-skill | 40 | 2026-04-17 | MIT | 根 SKILL.md | 8 示例 + references 8 篇 + lib/ + 中文版 |
| 7 | `cn-econ-thesis` | ccsiaa/econ-writing-Chinese-thesis | 6 | 2026-08-02 | **无** | 根 SKILL.md | sections 7 节 + formatting 4 篇 + LaTeX 模板 2 |
| 8 | `paper-expression-editor` | M1kasaYU/paper-expression-editor-skill | 6 | 2026-10-05 | MIT | 子目录 | references 11 篇 + examples 4 篇 |
| 9 | `econ-table-figure-design` | juliaError/…（子技能） | 206 | 2026-10-09 | NOASSERTION | 子目录 | 表格 7 + 图形 8 + 配色/排版/导出检查 |
| 10 | `humanizer-en` | blader/humanizer | **56,267** | 2026-09-28 | MIT | 根 SKILL.md | SKILL.md + AGENTS.md；**改名以免与已装 `humanizer` 冲突** |

**装载方式**：`git clone --depth 1`；大仓走 `--filter=blob:none --sparse` + `git sparse-checkout set`（避开 R3 记录的大仓克隆中断）。
**卸载**：`rm -rf ~/.workbuddy/skills/<name>`。

---

## 七、被拒绝的高星仓库及理由

> 详见《WorkBuddy技能库用途分类清单_20261013.md §五》。要点：
> `K-Dense-AI/scientific-agent-skills`（48,598★，学科不符）｜`Imbad0202/academic-research-skills`（51,618★，已被 AERS 内置）｜`pedrohcgs/claude-code-my-workflow`（1,659★，是模板不是技能）｜`hanlulong/*`（658★/28★，R1 已装）｜`w95/andreworia` 金融技能（实务非学术）。
> **教训**：任何仓库都必须**打开文件树**再决定；并**先查本地是否已装同源技能**。

---

## 八、边界

1. `journal-skills-packs` 的 **470 个 SKILL.md 未逐一通读** —— 只核了顶层结构、CATALOG.md、共享资源与若干样例刊；阶段后缀语义来自命名与样例，**个别刊可能有差异**，用前先打开该刊 `-workflow` 或根 README。
2. 本目录是 Awesome-Journal-Skills 的**精选子集**（34 刊族 / 103 中文刊），**非全库 744 venue**；需要其它刊按 README 的 sparse-checkout 命令补取。
3. `ccsiaa/econ-writing-Chinese-thesis` **无 license 文件** —— 个人学习使用无碍，**若涉及发布或商用需先联系作者**。
4. `juliaError/econ-TopJournal-writing-Skill` 许可为 **NOASSERTION**（仓库内含 `ETHICAL_USE.md` 与 `NOTICE.md`，请遵其使用条款）。
5. `auto-empirical-research-skills` 的 **`69-Paper-WorkFlow` 是 git submodule**，sparse 克隆下为空；需要时单独 clone。
6. **安全审计**：R4 全库四类风险扫描 —— 代码执行／网络外发／混淆与凭证／**提示词注入（0 命中）**。唯一命中＝tushare `scripts/crawl_docs.py` 读 `TUSHARE_ACCOUNT`/`TUSHARE_PASSWORD` 环境变量 → **该目录未安装**。
7. `econometrics` 最近推送 2026-04-17，**在"较新"一条上偏弱**；选它是因为**经管主题命中度最高**（17 个因果推断估计器 + 中文版），属主题优先于时效的取舍。
8. 技能启用状态会变，**以当场查询为准**；本轮 10 个技能装完即为启用态。

---

## 九、⚠️ 改写类工具的高危提醒

`paper-expression-editor`、`humanizer-en`、`humanizer`、`de-ai-flavor` 等**改写/润色类**技能是**数值与事实被误改的高危环节**。纪律：

1. 改写后跑**数值完整性比对**（本项目用 `paper_v2\rw13_numdiff.py`）；
2. 复跑 **AI 痕迹指标**；
3. **四验**：数字 token／指代与 AI 用语／弯引号成对／权威字数；
4. `paper-expression-editor` 的 `references/meaning-audit.md` 正好对应「**改写不得改变原意**」这条 —— 用它做自检。

---

**—— 指引结束 ——**　配套文件：`WorkBuddy技能库用途分类清单_20261013.md`
