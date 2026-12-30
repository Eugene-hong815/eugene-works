# 把学习，做成趁手的工具

![Eugene 的作品集：学习工具与智能体技能](assets/banner.png)

这里收着八件我今年做的小东西：一个六级学习站、一套覆盖 14 种形态的期末复习资料整理 Skill、一套论文写作检查优化产线、一套论文任务台、一套安慰场景的智能体提示词包、一册校园歌墙宣传、一套网页 / PDF 美化 Skill，以及一份从 923MB 本地技能目录里筛出来的公开提示词库。

它们大多从一个很具体的使用场景开始：要考试了、要投一篇稿、要给一个网页收掉 AI 味、想把一首歌留在校园墙上。能直接用、能安装、能读源码，尽量不写空话。

**在线入口**：[作品集主页](https://eugene-hong815.github.io/eugene-works/) · [六级冲刺台（GitHub Pages 镜像）](https://eugene-hong815.github.io/eugene-works/cet6-studio/) · [六级冲刺台（原站）](https://cet6-studio-xjhyffqaiil.qoder.zone/)

---

## 目录

| 编号 | 作品 | 类型 | 一句话 | 入口 |
|---|---|---|---|---|
| 01 | [六级冲刺台 CET-6 Studio](#01-六级冲刺台-cet-6-studio) | 学习站点 | 3991 词分档、39 套真题、作文与翻译、原创仿写语料，免费无广告 | [源码](projects/cet6-studio) · [在线](https://cet6-studio-xjhyffqaiil.qoder.zone/) |
| 02 | [期末复习资料整理 Skill](#02-期末复习资料整理-skill-v131) | Agent Skill | 15 套模板 / 14 种形态 + 资料原子化与横纵对比 + 学习蓝图、答案机检与无答案版泄题闸门；从课件、范围到 PDF / Anki 全流程验收 | [源码](skills/exam-review-booklet) · [ZIP](releases/exam-review-booklet-v1.3.1-20261226.zip) |
| 03 | [课本里的回响](#03-课本里的回响-v40) | 智能体提示词包 | 难受时，从课本、典故、诸子与故事里取一条合适的材料，说清此刻为何成立 | [源码](skills/ke-ben-li-de-hui-xiang) · [ZIP](releases/ke-ben-li-de-hui-xiang-v4.0-public.zip) |
| 04 | [唯一·一首歌](#04-唯一一首歌-校园墙宣传) | 校园小站宣传 | 把今天最想递出去的那首歌留在校园墙上，9 张配图与长短两版文案 | [素材](projects/song-wall-campus-promo) · [ZIP](releases/song-wall-campus-promo-20261225.zip) |
| 05 | [beautify-web-pdf](#05-beautify-web-pdf-v12) | 设计 / 排版 Skill | 给 AI 生成的网页、PDF 与 Dashboard 去 AI 味，四套看板风格与学术 PPT 验收 | [源码](skills/beautify-web-pdf) · [ZIP](releases/beautify-web-pdf-v1.2.zip) |
| 06 | [论文提示词库](#06-论文提示词库公开精选版) | 提示词库 | 选题、设计、写作、打磨、投稿、汇报五阶段的 42 份提示词与方法文件 | [目录](skills/skill-library) · [ZIP](releases/skill-library-public-20261225.zip) |
| 07 | [论文写作检查优化产线 v2.0](#07-论文写作检查优化产线-v20) | 论文产线 / Prompt + Skill | 经管实证论文十阶段路由、L0–L4 验收门、1,193 条精读规则与 36 组认证用例 | [源码](projects/paper-write-check-line-v2) · [ZIP](releases/paper-write-check-line-v2-20261230.zip) |
| 08 | [论文任务台 v1.1](#08-论文任务台-v11) | 论文工作台 | 薄路由 + 13 张单环节任务卡 + 公共铁律 + 状态账本；117 条路由用例、20 项测试 | [源码](projects/paper-taskdesk) · [ZIP](releases/paper-taskdesk-v1.1-20261230.zip) |

![六级冲刺台](assets/cards/card-01-cet6.png)
![期末复习资料整理](assets/cards/card-02-exam.png)
![课本里的回响](assets/cards/card-03-keben.png)
![唯一·一首歌](assets/cards/card-04-songwall.png)
![beautify-web-pdf](assets/cards/card-05-beautify.png)
![论文提示词库](assets/cards/card-06-skills.png)
![论文写作检查优化产线](assets/cards/card-07-paper-line.png)
![论文任务台](assets/cards/card-08-taskdesk.png)

---

## 01 六级冲刺台 CET-6 Studio

> 一个非商业、免费、无广告、不用登录的六级复习台。电脑和手机都能开，可安装到主屏幕。

![六级冲刺台桌面词墙](projects/cet6-studio/docs/campus-share/desktop/02-word-map.png)

**里面有什么**

- **词汇**：3991 个六级全词，高频 / 中频 / 低频 / 未收录四档；词墙、词卡、每日记忆、三遍拼写、弱词复习与 30 天掌握曲线。另含线下整理 67 词、短语 152 条、生词本与导入导出。
- **阅读与听力**：39 套 2021-06 至 2026-06 的公开回忆版整理，含题面、选项与答案；另做了一套原创仿写语料：阅读 30 题、听力 7 篇 25 题，音频本地合成，不冒充真题录音。
- **作文**：范文批注、句型与例句、连接词、名言、人物例子、8 个主题素材包、7 类题型套句与书信模板。
- **翻译**：术语、高频表达、经典素材、整段练习、错误清单、6 篇译文精读，以及 2025.06 / 2026.06 话题段落。
- **打印**：8 本 A4 PDF，放在 `downloads/`，包括分板块复习手册、词汇、作文、翻译、通用高频、真题常考、生词本词典、作文翻译专项。
- **同步**：默认本机保存；设置同步码后可在设备间同步，云端只存同步码哈希与学习状态。同步后端在 `functions/`（Deno + Supabase），需自行部署；GitHub Pages 静态镜像不包含可用后端，其余功能不受影响。

**直接打开**

- 原站：<https://cet6-studio-xjhyffqaiil.qoder.zone/>
- GitHub Pages 镜像：<https://eugene-hong815.github.io/eugene-works/cet6-studio/>

**本地运行**

```bash
cd projects/cet6-studio
python -m http.server 8767
# 打开 http://127.0.0.1:8767/
```

需要重新构建发布目录时：`python scripts/build_dist.py`。

**目录速览**：`index.html`、`css/`、`js/`、`data/`、`audio/`、`icons/`、`downloads/`、`licenses/`、`functions/`、`scripts/`、`printables/`、`docs/campus-share/`。完整说明见 [projects/cet6-studio/README.md](projects/cet6-studio/README.md)。

**来源与版权**：本站为非商业个人复习工具。39 套题面为公开流传的考生回忆版整理，非官方发布，也不含真题音频与听力原文；参考译文由本项目自写并标「非官方」。词表、词频与 WordNet 许可文件在 `projects/cet6-studio/licenses/`。权利人如需下架或更正，请按站内「来源与版权」页方式联系。

---

## 02 期末复习资料整理 Skill v1.3.1

> 把课件、老师范围/串讲、往年真题、作业与笔记，变成可打印、可自测、可回访、可验收的一整套复习资料。先建学习蓝图，再按 14 种形态出书，全程可机检；v1.3 增加五层资料原子化、跨资料对齐与横纵对比块/矩阵；v1.3.1 完成全面自检修复与永久契约测试闸。

**里面有什么**

- **15 套模板 / 14 种形态**：背诵速记 `recite`、整体资料详解 `closed`、每章一页 `brief`、考前冲刺 `sprint`、错题回访 `errors`、Anki / 可打印闪卡 `flashcards`、开卷速查 `open` / `open-loose`、范围版 `scope`、例题册 `examples`、考场答案版 `exam`、习题双版本 `exercises` / `exercises-blank`、预测双版本 `predict` / `predict-blank`。每类有页数预算、结构与必须删掉的内容。
- **学习蓝图**：`blueprint.tsv` 是课程唯一考点主数据（章节、三档、证据级别、关键词、易混点、目标形态、来源）；`blueprint.py validate|outline|check` 校验并生成复习路线，`accept.py` 自动核对本册覆盖缺口。
- **学习闭环**：`closed/brief → recite → 无答案自测 → errors（1/3/7/14 天 + 考前）→ flashcards → sprint`，把“看一遍”改成“检索—回访—冲刺”。
- **单源双版本与泄题闸门**：同一份正文通过 `review-qa.sty` 的 `\ans` / `\answeronly` / `\qaheadvar` / `\qanotevar` 生成有答案 / 无答案（或含解析 / 题面）两版；`examctl sync-blank` 同步成对正文与题单；`verify_pdf --blank` 检查正文、PDF 元数据与书签，出现答案/解析/遮住答案/对照解析等词直接 FAIL。
- **答案与设计机检**：`answer_lint.py` 检查题号、题干、选项、分点上限、AI 标注与解析提示；`verify_pdf --design` 检查 PDF 元数据、多页册书签、低清图与贴边文字；`scan_text.py` 清除禁用词、直引号、长破折号与考场禁忌。
- **材料与数字可追溯**：PPTX/PDF 识别与原子化、旧版 `.ppt` 只读转换与同 stem 一致性核对、源材料 SHA-256 只读完整性、块级聚合、高风险页渲染、成稿数字回源与允许表。
- **章节/板块原子化与横纵对比（v1.3）**：`crossmap.py` 把块映射到“资料→章节→节→块→原子”五层；`materials.tsv` 登记同科多资料角色与优先级，`structure.tsv` 手工映射章节/节（缺省自动推断并告警）；按 11 个维度与 7 级深度输出 `chapter_blocks.tsv`、`atom_places.tsv`、`compare_blocks.tsv`、`compare_items.tsv`、`compare_matrix.tsv`。横向含跨资料/章内板块/跨章板块，纵向含章内递进/跨章递进；同单位数字差异仅作冲突候选（`conflict_flag=1`），须回原页核对。`pipeline.py` 默认追加 `crossmap` 阶段，`examctl crossmap` 可单跑。v1.3.1 加固：自动 ID 不覆盖手工登记、同资料多源文件按来源顺序拼接不交错页码、手工切章不串上一章节、软换行控制字符清洗、`materials_map` 总量/内容块分列并满足求和恒等式。
- **统一 CLI**：`examctl.py` 提供 `doctor / init / status / blueprint / lint / sync-blank / build / build-all / accept / accept-all / audit / flashcards / crossmap / guide`；重复 `init` 可增补形态且保留已有子项目内容；`accept.py` 汇总扫描、蓝图、答案规范、覆盖账本、PDF、数值与 delivery 一致性。
- **整项目审计**：`examctl audit` 输出每个形态的状态（未写 / 待构建 / 需重建 / 待验收 / 已验收）、蓝图覆盖、构建与验收是否仍对应当前源稿（`source_fingerprint`）、双版本同步与人工验收缺口。
- **模板与界面修复**：v1.2 起章节标题默认不自动编号（避免“1 一、单项选择题”“1 第 3 章”重复编号）；`.sty` 脚手架按内容同步；`XELATEX` 可指定编译器路径。

**安装**

把 `skills/exam-review-booklet/` 整个目录复制到你的客户端技能目录，例如：

```bash
# 任选其一
cp -r skills/exam-review-booklet ~/.agents/skills/
cp -r skills/exam-review-booklet ~/.qoder-cn/skills/
```

Windows 可使用 `%USERPROFILE%\.agents\skills\exam-review-booklet\`。重启或刷新技能列表后可直接说：“整理期末复习资料，先建学习蓝图，再做背诵速记和冲刺册”“把习题做成有答案 / 无答案双版本”“把课件里的易错点做成 Anki 闪卡”。也可直接下载 [v1.3.1 ZIP](releases/exam-review-booklet-v1.3.1-20261226.zip)（解压后得到 `exam-review-booklet/`）。

**快速试跑**

```bash
cd skills/exam-review-booklet
python scripts/selftest.py
python scripts/examctl.py doctor
python scripts/examctl.py init --dir "./workspace/demo-review" --course "示例课程" --modes sprint,recite,exercises,exercises-blank
python scripts/examctl.py audit --dir "./workspace/demo-review"
```

**质量记录与边界**

- 公开副本共 88 个文件，`SHA256SUMS.txt` 登记 87 条（不含清单本身）；文本统一 LF，解压后清单 87/87 核对通过、`selftest.py` **32/32 PASS**（含 `test_doc_contract` 字段表/版本/引用路径契约闸）。
- v1.3 新增验证：`test_crossmap` 覆盖跨资料/章内板块/跨章板块/章内递进/跨章递进、冲突候选、手工 `structure.tsv` 覆盖与无蓝图回退矩阵；真实 6 课件/351 页样本跑出 4,839 原子、608 块、36 章、176 个对比候选（横向 137 / 纵向 39）与 2 个冲突候选，自动结构对低置信度给出补表提示；另完成真实 6 课件全流水线带 `materials/structure/blueprint` e2e 验证（全部阶段 ok、源材料 SHA-256 完整性核对 pass）。
- 历史验证：v1.2 的 15 种形态中文示例项目一次跑通 `lint → sync-blank → build-all → accept-all → audit`，`build-all` **15/15**、`accept-all` **15/15**、审计无 error；无答案版 PDF 无答案/解析泄漏；版面抽检修正了标题重复编号。
- 机检不判断答案与推导本身正确；`answer_lint` 为启发式；`crossmap` 的章节/维度/深度/对比块均为规则候选，`conflict_flag` 只表示同单位数字差异候选，须回原页核对；PDF 管线未生成 Tagged PDF；目视与独立复核仍需人工完成。

完整说明见 [README.md](skills/exam-review-booklet/README.md)、`references/` 下的 28 份说明与 [QUICKSTART.md](skills/exam-review-booklet/QUICKSTART.md)。

---

## 03 课本里的回响 v4.0

> 平台无关的「世界书式」智能体提示词包。用户难受时，智能体从课本、神话典故、诸子、古今故事与外国思想里取一条合适的材料，用人话说清此刻为何成立，给一件今天能做的小事。

![课本里的回响](assets/cards/card-03-keben.png)

- **185 条结构化世界书条目**：常驻 8 条（含危机卡）、24 张课本处境卡，以及典故 / 思想 / 故事 / 外国历史 152 条。
- **五步协议**：安全分级 → 处境定位 → 选材 → 引用卡五段 → 自检。危机信号覆盖一切素材规则，热线使用国家卫健委部署的 12356。
- **四层素材源**：统编课本优先，其次神话典故、诸子史传与近现代故事、外国思想。L2 以上必须说清“不在课本里”；伪名言拦截。
- **去 AI 味但不伪装检测器**：只搬模式识别与编辑纪律，不搬“降低 AIGC 检测率”的目标；也不判断作者身份。
- **公开版边界**：保留 01–09 主文件、`skill/renqingwei-writing/`、维护脚本与调研报告，**移除 `research/raw/` 中 12 份第三方规则原文副本**，避免在未逐份核清许可证的情况下再分发原文；来源与裁决仍保留在调研报告中。
- **自检**：`python tools/validate_pack.py` 通过：JSON 185 条、场景卡 24 张、素材库真相源 152 条、典故 / 思想 / 故事卡 153 张。

压缩包下载：[ke-ben-li-de-hui-xiang-v4.0-public.zip](releases/ke-ben-li-de-hui-xiang-v4.0-public.zip)。原始本地版本「课本里的回响_智能体提示词包_v4.0_最终版.zip」保留未动；公开版另见 [说明](skills/ke-ben-li-de-hui-xiang/PUBLIC_EDITION_NOTES.md)。

---

## 04 唯一·一首歌 校园墙宣传

> 名字取自王力宏《唯一》。一个很轻的校园小站：写下今天最想递出去的那首歌，别人路过看见同曲或同声，可以换一首歌，或进一间只有两个人的房间聊半小时、最多二十句。

![唯一·一首歌](assets/cards/card-04-songwall.png)

- **站点**：<https://tongpin-xjhyffqaiil.qoder.zone/>（手机与桌面均可，18+）。
- **规则**：不播歌，点「循声」跳转网易云或 QQ 音乐；匿名临时名，无头像无资料页；歌墙每天零点清空；房间散场后言语收走；联系方式两边都愿意才交换。
- **素材**：`projects/song-wall-campus-promo/` 内含 9 张 PNG（入口、使用说明、歌墙、点唱卡、写一张、同频、房间、桌面歌墙、二维码）与 `宣传文案.txt`；文案含长版、短版、配图建议。截图里的歌名与人名是演示内容。
- **打包**：[song-wall-campus-promo-20261225.zip](releases/song-wall-campus-promo-20261225.zip)。

---

## 05 beautify-web-pdf v1.2

> 给 AI 生成的网页、PDF 和 Dashboard「去 AI 味」的 coding agent skill。

![beautify-web-pdf](assets/cards/card-05-beautify.png)

- **方法**：主题 token 先行 + 反模式清单 + 确定性校验 + 渲染比对闭环。
- **四套 Dashboard 风格**：通透协作型（毛玻璃 + 时间轴）、清透分析型（三栏、大数字、细线图）、编辑分栏型（杂志大标题 + 联动面板）、暖色运动风（大图 + 珊瑚橙 + 弹层记录）；每套都有 token、规格文档、可跑 demo 与提示词。
- **网页与打印**：16 套网页主题、打印模板、五种工作流（dashboard / audit / polish / redesign / export PDF）。
- **学术 PPT 优先标准**：`rules/academic-slides.md`（A1–A12 跨工具验收）与 `workflows/academic-deck.md`；商业 PPT 另有 9 个备选 Skill 的选型清单。
- **在线预览**：<https://eugene-hong815.github.io/eugene-works/beautify-dashboard/demo/index.html>（四套 demo 画廊）。
- **安装与校验**：把 `skills/beautify-web-pdf/` 复制到客户端技能目录；`scripts/check.py css/polish.css` 为确定性检查；`scripts/render.sh` 为渲染比对。压缩包：[beautify-web-pdf-v1.2.zip](releases/beautify-web-pdf-v1.2.zip)。

---

## 06 论文提示词库（公开精选版）

> 从本地 923MB 的 `Desktop/skill` 目录筛出来的可公开部分：选题、设计、写作、打磨、投稿、汇报五阶段的提示词与方法文档，外加一份技能库参考索引。

- **42 份提示词与方法文件**（39 个 Markdown + 3 个 Python 工具）：选题与研究设计、写作与骨架、打磨与定稿、投稿与返修、竞赛与汇报材料，以及全流程总索引。
- **参考索引**：WorkBuddy 技能库用途分类清单、经管类论文写作全流程工具调用索引。
- **公开版处理**：去除姓名、学号、个人邮箱、学校名称、本机绝对路径；不公开完整论文 Skill 套件 v1.45–v1.54 及其内部经验台账、个人论文稿件与数据；不公开 597MB 工具目录、221MB MCP 仓库与 1GB 级重复版本。原因见下方「发布边界」。
- **安装**：Markdown 直接当提示词阅读或粘进对话；Python 脚本可按文件头的用法说明运行。ZIP：[skill-library-public-20261225.zip](releases/skill-library-public-20261225.zip)。

---

## 07 论文写作检查优化产线 v2.0

> 面向经管实证论文的「写作 · 检查 · 优化」产品化产线：主提示词、1,193 条规则库、可安装技能包与 36 组认证用例。

![论文写作检查优化产线](assets/cards/card-07-paper-line.png)

- **主提示词**：485 行、约 29,000 字，把流程拆成 P0–P9 十阶段（接单路由 → 只读盘点 → 问题价值 → 识别设计 → 数据复现 → 写作结构 → 语言精修 → 表图版式 → 审计复检 → 投稿交付），配 L0–L4 五级验收门与门禁六态。
- **规则库**：1,193 条精读发现（new 739 / refine 447 / fix 7），按 11 类组织并带来源编号；另附每包价值前三（270 条）速读版与完整审计统计。
- **可安装技能**：`projects/paper-write-check-line-v2/04_技能包_paper-write-check-line-v2/` 含 `SKILL.md`（内嵌完整 v2.0 提示词）、权限声明、36 组用例与对应响应。
- **认证记录**：体系A 提示词认证 100/100（PASS）；体系B 技能认证 36/36 用例通过；Gold Set 36 例 READY（FAR 0.0 / CAR 1.0）；交付指纹 `56a4314db598`。技能包 39 个文件与 manifest 逐文件一致。
- **怎么用**：把 `01_主提示词_论文写作检查优化产线_v2.0.md` 整段粘贴给 AI，末尾补「本轮对象 + 本轮目标」；查细则看 `02_规则库_v2.0/`；固定调用则安装 `04_技能包_paper-write-check-line-v2/`。详见 `00_使用说明_先读我.md`。
- **公开版边界**：本机路径、姓名学号示例与个人论文举例已改为占位或方法表述；不公开原始会话、完整本地技能目录与插件缓存路径。技能包目录未改动，manifest 39/39 复核通过。完整 ZIP：[paper-write-check-line-v2-20261230.zip](releases/paper-write-check-line-v2-20261230.zip)。

---

## 08 论文任务台 v1.1

> 把论文全流程拆成「薄路由 + 单环节任务卡 + 公共铁律 + 状态账本」的提示词工作台，一次只让 AI 专注一个环节。

![论文任务台](assets/cards/card-08-taskdesk.png)

- **13 张单环节任务卡**：P01 选题与文献 → P13 通俗解释；每卡内嵌最小公共铁律、输入/输出、停止条件与「最新 Skill 接线」，未安装外部 Skill 时卡内步骤仍可独立完成。
- **薄路由与状态**：`01_环节路由.md` + `04_工具/route.py` 只选环节、不执行；`03_状态与模板/` 提供可跨轮交接的状态账本，避免依赖聊天记忆。
- **确定性工具与测试**：结构校验、数字/引文不变量检查、Skill 引用核对、清单与打包脚本；117 条路由用例、20 项单元/反向测试全部通过（`validate_taskdesk.py` 0 error / 0 warning）。
- **版本与校准**：v1.1（2026-12-30），按 2026-12-29 核心技能包（48 个核心技能，econ-paper 套件 v1.54、共享铁律 v3.15）校准；任务台仍是「人类可直接调用的前台单卡」，不替换套件。
- **公开版边界**：不公开真实论文片段、真实稿件读数与本地审计记录；仅保留构造的受控试点样例，路径统一为 `python` / 相对路径 / `%USERPROFILE%`，并重跑 20 项测试通过。完整 ZIP：[paper-taskdesk-v1.1-20261230.zip](releases/paper-taskdesk-v1.1-20261230.zip)。

---

## 发布边界与隐私

这份仓库是按「可以公开」重新打包的版本，不是本机文件夹的原样拷贝：

| 内容 | 原始体量 | 处理 |
|---|---|---|
| `Desktop/skill` | 约 923MB，混有 `tools/` 597MB、`MCP/` 221MB、多版本重复目录和第三方仓库 | 只保留 01–05 提示词库与参考索引的公开精选版（1.1MB）；脚本中的个人路径与身份字段已清除 |
| `CET6-Studio` | 含 89MB 本地研究草稿、个人作文批改样本与临时日志 | 只打包运行站点所需源码、数据、字体、下载册与校园墙截图；移除 `research/`、临时日志与个人档案；测试脚本中的真实姓名与学号改为测试占位；v116（2026-12-26）起公开页面与数据不再含个人邮箱，权利人反馈统一走 GitHub Issues，并清理了公开文档中的本机路径 |
| `课本里的回响` v4.0 | 含 12 份第三方规则原文副本 | 公开版保留主文件与调研报告，移除 `research/raw/`，避免未经逐份核验的原文再分发 |
| `exam-review-booklet` v1.2.0 | 含本机示例路径、个人 Python 路径、测试校名、`owner` 字段，以及个人课程档案、聊天记录与验证样例 | 公开副本：命令统一为 `python`，工作区改为 `./workspace/`，安装路径改为 `%USERPROFILE%` / `$HOME` 占位；测试校名改「示例大学」；`owner` 与 `05` / `07` 改为通用规则；验证记录与变更记录中的真实课程名、个人记录与聊天引用改为匿名示例；重写 Skill 描述、包内 README 与公开说明；重算 `SHA256SUMS.txt`（82 条）并重跑 29/29 自检；本地原包未动 |
| `exam-review-booklet` v1.3.0 | 新增资料原子化与横纵对比模块；本地文档含本机路径 / 真实课程名 / 测试校名 | 公开副本沿用 v1.2 脱敏口径：命令统一 `python`，工作区 `./workspace/示例课程-20261226`，测试校名「示例大学」，新增模块与示例全部使用“示例学科/示例课程”；重算 `SHA256SUMS.txt`（87 条），解压后 30/30 自检通过、敏感词扫描 0 命中；本地原包未动 |
| `exam-review-booklet` v1.3.1 | 在 v1.3 基础上做全面自检，本地测试夹具含测试校名 | 公开副本沿用 v1.3 脱敏口径（测试校名「示例大学」、工作区占位路径），全量文本 LF 归一；重算 87 条 `SHA256SUMS.txt`，解压与 Git blob 双向核对通过，32/32 自检通过、隐私词扫描 0 命中；本地原包未动 |
| `beautify-web-pdf` v1.2 | 原 ZIP 含本机技能目录示例、本机 Python 路径与一处校园路线示例 | 公开副本已改为 `~/.qoder-cn/skills/academic_niceslides`、`python` 与通用路线名；本地原始 ZIP 未动 |
| 校园歌墙宣传 | 5.0MB | 仅含公开分享用 PNG 与文案；文案中的站点与联系邮箱为站点公开联系渠道 |
| `论文写作检查优化产线` v2.0 | 本机会话/路径、姓名学号示例、技能包构建目录 | 公开版：本机路径改为 `%USERPROFILE%` / 占位，姓名学号与个人论文举例改为通用表述；技能包 39 个文件原样保留并通过 manifest 校验；原始会话、完整本地技能目录与插件缓存路径不随包分发；重算 95 条 `SHA256SUMS.txt` |
| `论文任务台` v1.1 | 含真实论文片段、稿件文件名/哈希、本机路径与内部回访报告 | 公开版：路径统一为 `python` / 相对路径 / `%USERPROFILE%`；移除 `试点_真实论文/`、`_src_历史_v1.0/` 与 3 份含真实论文读数的内部报告；仅保留受控构造样例并重跑 20 项测试通过；重算 `SHA256SUMS.txt`（42 条）并重建公开 ZIP |

**没有上传**的东西：GitHub token / 任何密钥、本机课程原件、个人成绩与申请材料、聊天记录、CET6 的 `research/corpus` 个人作文与笔记、论文未发表数据与稿件、完整 `Desktop/skill` 原始目录。

主页与 `gh-pages` 工作树只含公开内容；页脚访问计数由 [hits.sh](https://hits.sh/) 提供（仅加载一张计数图片，不运行第三方脚本、不设 Cookie），不收集个人身份信息。

---

## 许可证与第三方来源

- 本仓库中的原创代码与文字由作者创作，供学习、个人复习与交流使用；未单独附 MIT/Apache 许可证的目录，默认保留所有权利，转发或二次分发请先确认。
- 六级冲刺台内含的第三方词表、词频、WordNet 与 IPA 数据许可见 [projects/cet6-studio/licenses/](projects/cet6-studio/licenses/) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 39 套六级回忆版题面、参考译文与站内说明的来源与权利边界见站点内「来源与版权」页；`课本里的回响` 的 18 个 GitHub 项目调研见 `skills/ke-ben-li-de-hui-xiang/research/GitHub_去AI味项目调研.md`。
- 如你是权利人，认为某处内容不应公开，请在本仓库开 Issue 或按站点内方式联系，核实后删除或更正。

---

## 更新记录

| 日期 | 变更 |
|---|---|
| 2026-12-25 | 首次公开发布：6 件作品、ZIP 附件、作品卡与主页；CET6 重新构建并部署 GitHub Pages 镜像；公开版去除个人信息与第三方原文副本 |
| 2026-12-25 | 自检修复：纠正技能库残留邮箱片段；清理复习 Skill、美化 Skill 与提示词库中的示例用户名 / 校名 / 校园路线 / 本机路径；修正提示词库索引与文件计数；统一命令示例为 `python`、工作区示例为 `./workspace/`；移除课本包遗留 `__pycache__` 并重算校验和、重建相关 ZIP |
| 2026-12-25 | 移动端自检：主页 480px 以下标题改为两行自适应、区块说明改为均衡换行，避免窄屏孤字换行；重新构建 Pages |
| 2026-12-26 | `exam-review-booklet` 升级至 v1.1.0：重写 Skill 描述、包内 README 与作品 02 区说明；补齐 14 种形态、学习蓝图、统一 CLI 批处理、无答案版说明分叉与元数据泄题检查；公开副本脱敏（路径 / 用户名 / 测试校名 / 个人课程档案 / 聊天引用）；重算 81 条校验和，28/28 自检通过；替换 v1.1.0 ZIP 与作品卡 |
| 2026-12-26 | `exam-review-booklet` 升级至 v1.2.0：新增整项目审计 `examctl audit` 与 `source_fingerprint` 新鲜度检查；重复 `init` 合并形态并保护已有子项目；`.sty` 按内容同步、支持 `XELATEX`；修复全部模板标题重复编号；更新 README / QUICKSTART / 参考文档；重算 82 条校验和，29/29 自检与 15 形态 e2e 全通过；替换作品卡与 v1.2.0 ZIP |
| 2026-12-26 | 个人主页仓库自检与隐私收口：主页与 gh-pages 静态镜像同步 v1.2.0 作品卡与说明；六级冲刺台移除 `source-ledger.js`、构建产物与校园墙文案中的个人邮箱，反馈入口改为 GitHub Issues，缓存版本升至 v116；清理公开文档本机路径；重写历史以清除旧提交中的个人邮箱；全仓与 ZIP 复扫无姓名 / 学号 / 个人邮箱 / 本机用户路径 |
| 2026-12-26 | `exam-review-booklet` 升级至 v1.3.0：新增 `crossmap.py` / `crossmap_core.py`（资料→章节→节→块→原子五层、同科多资料登记与章节映射、11 维/7 层、横向与纵向对比块、逐项对比与覆盖矩阵）；`pipeline.py` 默认加 crossmap 阶段、`examctl` 加 `crossmap` 子命令；新增示例表与 `references/28`；公开副本脱敏后 87 条校验和、30/30 自检通过；替换 v1.3.0 ZIP 与主页作品卡 |
| 2026-12-26 | `exam-review-booklet` 升级至 v1.3.1（最后一版全面自检）：修复自动 `AUTO-xx` 覆盖手工登记、多源文件页码交错、手工切章串节、`\v`/`\f` 软换行混入章节名、`norm_label` 误剥数字与空键归并、输出目录过度限制等问题；`materials_map` 口径对齐并加 `content_blocks`；新增 `test_crossmap_edges` 与 `test_doc_contract` 永久闸（32/32 自检）；重算 87 条 LF 校验和与 v1.3.1 ZIP，同步作品卡与主页 |
| 2026-12-28 | 个人主页与仓库设置优化：修正 banner「22/22 自检」为 32/32；主页补齐 canonical、OG/Twitter 1200×630 分享图、JSON-LD、站点图标、manifest、sitemap、robots、404 页、跳转主内容、图片尺寸与懒加载；页脚接入 hits.sh 访问计数（无第三方脚本、无 Cookie）；新建个人 Profile README、补充资料与仓库 topics |
| 2026-12-30 | 新增作品 07「论文写作检查优化产线 v2.0」与作品 08「论文任务台 v1.1」：公开版脱敏（路径 / 姓名学号 / 真实论文片段）、校验和与 ZIP；主页与 README 升级为八件作品，重制 8 张作品卡、Banner 与 OG 封面，更新作品入口与 JSON-LD；Profile README 同步 |
