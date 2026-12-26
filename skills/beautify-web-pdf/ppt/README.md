# PPT Skill 选型（学术首选 + 9 个备选）

> 来源：一份第三方笔记的整理，仓库与定位按笔记原文记录。
> **未在本机逐个验证**：安装前请先看仓库 README、License、最近提交时间与是否需要 API Key。
> 这里只解决"做这类 PPT 该装哪个"，不替代对项目本身的评估。

## 零、首选：academic_niceslides（学术报告）

**凡是论文答辩、组会、会议/seminar、课程汇报——先走它，不要先翻下面的 9 个备选。**

| 项 | 内容 |
|---|---|
| 仓库 | `kingofwinter1994/academic_niceslides`（上游 `mamingatzu/academic_niceslides`） |
| 定位 | 把论文变成学术报告：语义源文件 + 引擎渲染 + 确定性 lint；17 种风格；HTML/PDF/PPTX |
| 本机安装 | `~/.qoder-cn/skills/academic_niceslides`（`.workbuddy`、`.agents` 同副本） |
| 入口 | `SKILL.md`；方法在 `PRESENTER.md`；本包流程见 `workflows/academic-deck.md` |
| 验收 | 引擎 `engine/lint.py` 全过 + 本包 `rules/academic-slides.md` A1–A12 |
| 不适用 | 商业路演、产品发布、营销海报、纯视觉作品集——走下面 9 个备选 |

它解决的是"AI 味"的根：源文件里没有眉题、超大数字、卡片、图标行这些字段；每个数字必须登记；论文原图只允许裁/遮/放大；lint 不过不许交付。**不要**为了好看去改 `engine/` 或风格 CSS；lint 失败改 `deck.json`。

本机运行（Windows）：

```bash
python <LIB>/engine/build.py <项目> --styles seal
python <LIB>/engine/lint.py <项目>
python <LIB>/engine/render.py <项目> seal
python <LIB>/engine/export_pptx.py <项目> --style seal
```

`<LIB>` = 上面的安装目录。浏览器用本机 Edge 即可（引擎已自动搜索）；不要依赖 `python3` 的 WindowsApps 别名。

## 一、备选：9 个 GitHub 项目

| Skill | 仓库 | 定位 | 最适合 |
|---|---|---|---|
| **CyberPPT** | `crazyykhllc-bit/CyberPPT` | 高精度 PPT 首选，先梳理资料再搭论证逻辑 | 研报、数据分析型汇报 |
| **GordenPPTSkill** | `GordenSun/GordenPPTSkill` | 信息密度高，复杂汇报也能扛 | 国企、机关、大厂汇报，要"气势" |
| **GordenSuperPPTSkills** | `GordenSun/GordenSuperPPTSkills` | 图片式 PPT，风格多、场景广 | 研报、产品介绍、品牌向材料 |
| **codex-ppt-skill** | `ningzimu/codex-ppt-skill` | 数据可视化 + 方案展示，可导出**可编辑** PPT | 打工人日常汇报、方案提报 |
| **html-ppt-skill** | `lewislulu/html-ppt-skill` | 先出图，再转成可编辑 PPT | 商务提案、工作汇报 |
| **dashi-ppt-skill** | `chuspeeism/dashi-ppt-skill` | 文档/主题直接起稿，图表模板齐全 | 第一次做 PPT、快速出初稿 |
| **guizang-ppt-skill** | `op7418/guizang-ppt-skill` | 高级审美路线，杂志感、瑞士版式 | Keynote 演讲、发布会、作品集 |
| **frontend-slides** | `zarazhangrui/frontend-slides` | 网页里直接演示，无需导出 | 产品介绍、项目分享、内部分享 |
| **ppt-master** | `hugohe3/ppt-master` | 图表和模板比较齐全 | 快速上手、常规汇报 |

## 二、按需求选（决策树）

```
输入是论文 / 答辩 / 组会 / 会议报告
  → academic_niceslides（首选，已装；流程见 workflows/academic-deck.md）

要"能改"的商业成品（甲方/领导会改字）
  → codex-ppt-skill（直接可编辑）或 html-ppt-skill（先出图再转）

要"撑得住"的汇报（国企 / 机关 / 大厂，信息密度大）
  → GordenPPTSkill

要做研报、要论证链（不是堆图）
  → CyberPPT（先梳理资料再搭逻辑）

要审美、要在台上讲（Keynote 感、杂志版式）
  → guizang-ppt-skill

要图片化、场景多（研报 / 产品介绍都要）
  → GordenSuperPPTSkills

要在浏览器里直接翻页演示
  → frontend-slides

第一次用、只想快点有个像样的初稿
  → dashi-ppt-skill 或 ppt-master
```

**不要同时装三个以上**：这些 skill 都带自己的版式规则与模板，同时启用会互相抢"排版话语权"，产出的 PPT 会一半杂志一半公文。

## 三、安装

笔记里给的方式（在 WorkBuddy / 豆老师里）：

1. 打开豆老师 → 选择「**工作任务**」→「**本地电脑**」
2. 输入：

```text
帮我安装 GitHub 上的 <仓库名> Skill 到技能库里
```

例如：

```text
帮我安装 GitHub 上的 op7418/guizang-ppt-skill Skill 到技能库里
```

安装后建议先跑一个最小样例（3 页：封面 / 一页内容 / 一页图表），确认：
- 生成的 PPT 能打开、能编辑；
- 中文字体没有变成方块；
- 图表数据能替换；
- 目录里没有残留的模板占位图。

手动安装（其他 agent 平台通用）：`git clone` 仓库，把含 `SKILL.md` 的目录放进 `~/.claude/skills/`、`~/.codex/skills/` 或项目内 `.cursor/skills/`，重启 agent。

## 四、与本包的关系

| 阶段 | 用谁 |
|---|---|
| 学术报告：答辩 / 组会 / 会议 / 课程汇报 | **`academic_niceslides`（首选，已装）** → 流程 `workflows/academic-deck.md`，验收 `rules/academic-slides.md` |
| 商业 / 汇报型 PPT：路演、产品发布、国企机关汇报 | 上面 9 个备选中选一个 |
| 生成网页 / Dashboard / PDF | 本包（`START-HERE.md`） |
| 终审：配色、对比度、AI 味、留白 | 本包 `rules/anti-slop.md`；学术 deck 另加 `rules/academic-slides.md` |

学术 deck 先由 `academic_niceslides` 的 lint 保证结构与数字，再由本包做视觉终审；商业 PPT 用备选 skill 快速成型，再用本包 Floor 六条挡掉"一看就是 AI 做的"问题。两类不要混用同一套版式规则。

## 五、安装前的检查清单

- [ ] 仓库有 `SKILL.md`（这是 skill 的入口，没有就不是 skill）
- [ ] License 允许你的使用场景（商用 / 内部 / 客户交付）
- [ ] 最近 6 个月有提交（模板类项目腐坏很快）
- [ ] README 说明了依赖（Python / Node / LibreOffice / 字体）
- [ ] 不需要你提供不可控的第三方 API Key
- [ ] 有示例产出图，且不是"效果图"而是真实导出

不满足两条以上，先别装，换下一个。
