# 10 GitHub 同类项目与机制来源（2026-12-24）

检索口径：与“考试复习资料 / 学习指南 / 闪卡 / 自测 / AI 学习工作台”直接相关；按星数或近 3 个月活跃筛选；元数据取自 GitHub REST API，许可证来自各仓库。许可证为 `NOASSERTION`/无许可证的仓库只吸收机制，不复制文本、题目或代码。首轮完整调研见源目录 `_research/GitHub项目调研.md`；2026-12-24 二次调研（高星组 13 个 + 新项目 16 个）见 `13_GitHub二次调研_20261224.md`。

| # | 项目 | 星 | 最近推送 | 许可证 | 机制 |
|---|---|---:|---|---|---|
| 1 | [SYuan03/Skill-Anything](https://github.com/SYuan03/Skill-Anything) | 359 | 2026-12-22 | MIT | 任意源→12 节学习包；逐字引文核验；每章配额；六类题；Anki；间隔复习 |
| 2 | [sebastianhaba/book-to-course-skill](https://github.com/sebastianhaba/book-to-course-skill) | 94 | 2026-10-06 | MIT | 书→少步课+示例+章测+闪卡+进度文件 |
| 3 | [mingchen666/Reviva](https://github.com/mingchen666/Reviva) | 380 | 2026-12-20 | NOASSERTION | 材料—提问—产物—保存—回访闭环；错题与薄弱点 |
| 4 | [Donglai-Wang/scholar-board](https://github.com/Donglai-Wang/scholar-board) | 810 | 2026-12-11 | MIT | 错题本+错因+薄弱点；AI 写入前确认；本地数据 |
| 5 | [MODSetter/SurfSense](https://github.com/MODSetter/SurfSense) | 17569 | 2026-12-24 | Apache-2.0 | 文档问答强制引文；本地优先 |
| 6 | [mrsibe/KnowNote](https://github.com/mrsibe/KnowNote) | 1181 | 2026-10-02 | GPL-3.0 | 资料→可检索、可追溯知识库 |
| 7 | [run-llama/notebookllama](https://github.com/run-llama/notebookllama) | 1984 | 2026-03-02 | MIT | 源文档摘要与引用链 |
| 8 | [ad-si/Coding-Flashcards](https://github.com/ad-si/Coding-Flashcards) | 781 | 2026-12-14 | 无 | Markdown 闪卡→Anki/PDF；纯文本可版本管理 |
| 9 | [PromtEngineer/Anki_FlashCard_Generator](https://github.com/PromtEngineer/Anki_FlashCard_Generator) | 188 | 2023-06-17 | Apache-2.0 | 分块抽取；LLM 输出需格式校验与后处理 |
| 10 | [ctrlaltwill/LearnKit](https://github.com/ctrlaltwill/LearnKit) | 190 | 2026-12-22 | MIT | 笔记复习、测试模式、AI 出题/闪卡、离线可用 |
| 11 | [wilsonvs/CompTIA-Security-SY0-701](https://github.com/wilsonvs/CompTIA-Security-SY0-701) | 493 | 2026-08-07 | 无 | 考试快照→领域权重→分节索引→综合笔记→按弱项复习 |
| 12 | [idealclover/NJU-Review-Materials](https://github.com/idealclover/NJU-Review-Materials) | 856 | 2020-11-19 | NOASSERTION | 课程目录、格式约定、版权声明 |
| 13 | [andream7/cuit_sharing](https://github.com/andream7/cuit_sharing) | 508 | 2026-10-26 | MIT | 作业答案/历年卷/复习资料分类共享 |
| 14 | [charlesliucn/THUEE-exam-notes](https://github.com/charlesliucn/THUEE-exam-notes) | 242 | 2018-04-17 | MIT | 按专题组织复习提纲 |
| 15 | [cosme12/cheatsheet-maker](https://github.com/cosme12/cheatsheet-maker) | 122 | 2021-06-19 | MIT | 文本→速查表；打印导向 |
| 16 | [PragatiVerma18/MLH-Quizzet](https://github.com/PragatiVerma18/MLH-Quizzet) | 97 | 2026-02-20 | MIT | PDF 自动出题/组卷；需答案校验 |
| 17 | [bohr109/cs329z-learning-notes](https://github.com/bohr109/cs329z-learning-notes) | 882 | 2026-12-23 | CC-BY-4.0 | 按问题组织学习路径；“先回答再反馈”；标注课外补充 |

## 已吸收规则与落点

| 外部机制 | 落到本 skill 的规则 |
|---|---|
| 逐字引文核验（#1 #5 #6） | 关键内容带来源页；AI 答案标 `AI 自造答案` 并复算；`scan_text.py` 统计 AI 标记与来源行 |
| 每章配额覆盖（#1 #11） | 每章至少一个必背点、一张表/式、一个最小例；`check_coverage.py` 对范围清单逐项命中 |
| 主动回忆与间隔复习（#1 #2 #3 #4 #10） | 默写清单、自测答案分离、错题回访卡、`recite → 自测 → examples → 错题` 顺序 |
| 去重与材料清理（#1 #2 #8） | 副本 sha256 去重；跨节重复只留一处并 `\pageref`；重复题/卡在定稿前删 |
| 输入分块与输出校验（#9 #16） | 大材料分块提取；AI 生成题必须人工核答案；格式异常当错误修，不硬塞 |
| 本地优先与写入确认（#3 #4 #5 #6） | 源文件只读；新结果新目录；旧版归档；AI 写/改内容前说明 |
| 导航与弱项复习（#11 #12 #13 #17） | 章首页/索引/自动页码；按三档与错题分配时间，不平均用力 |

## 明确不吸收

- 网页应用、Electron、APK、Anki 插件、播客/PPT 自动生成（#1–#7 #10）：本 skill 交付类纸 PDF，不引入运行时应用。
- 音频转写、大规模爬取（#4 #5 #7）：超出期末复习边界；音频只收转写文本。
- FSRS 完整算法、GPA/升学规划（#4 #10）：与当前目标无关。
- 无许可证仓库的文本/代码（#8 #11 #12）：只取结构思路，不复制内容。
