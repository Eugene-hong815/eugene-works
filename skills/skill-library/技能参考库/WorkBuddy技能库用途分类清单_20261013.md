# WorkBuddy 技能库 · 用途分类清单（V3 · 2026-10-13）

> **取代**：`Skill库全景与经管论文写作全流程_20261013.md`（合并版，可删）
> **平台**：WorkBuddy（技能库 = `~/.workbuddy/skills/`）。Cherry Studio 侧的同名文件为《技能库用途分类清单_V2_20261013.md》，两套独立。
> **V3 增量**：**GitHub 检索下载并装入 10 个经管类技能**（第 4 轮，R4，见 §四）；技能包 124 → **134**；已启用 46 → **56**。
> **本文件用法**：要开/关技能时，把本文件（或某一节）交给 Agent，说「**把 §四 全部确认启用**」「**把 §十二 里的都关掉**」即可。

---

## 〇、给 Agent 的操作说明（必读）

| 事项 | 说明 |
|:--|:--|
| **技能位置** | `~/.workbuddy/skills/<文件夹名>/`（Windows：`%USERPROFILE%\.workbuddy\skills\`） |
| **启用/停用** | 对话左下角「+」菜单 → 技能设置 → 已安装页的开关 |
| **Agent 可做** | **停用**用户级已启用技能（我可直接执行）；**启用**需你在设置页点开关 |
| **生效时点** | 立即生效，无需重开对话 |
| **⚠️ 关不掉的** | 内置/插件技能（§十三）恒可用，开关无效 |
| **⚠️ 装外部技能前** | 先核验仓库（star / archived / fork / pushed_at / license）→ **打开文件树**看真实内容 → 安全审计 |
| **状态口径** | 「已启用」以技能设置「已安装」页为准；**目录里有包 ≠ 已启用** |

**批量操作口令模板**：
```
列出当前已启用/未启用的完整清单
把 §十二 里的都关掉
帮我把 econometrics、tushare-finance、cn-econ-thesis 打开（给出路径我自己点）
```

---

## 一、按用途分类总表

> 状态：**✅ 已启用** ｜ **⬜ 未启用** ｜ **🆕 本轮（R4）新装** ｜ **🔒 内置恒可用**

### A. 选题与研究设计
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **auto-empirical-research-skills** | `auto-empirical-research-skills` | 🆕 **实证研究总路由**（1,107 技能 / 78 集合）：因果推断、计量、复现、选题、写作、审稿回复、引文核查、去 AIGC | ✅🆕 |
| econ-topic-scout | `econ-topic-scout` | 经管选题：数据字段级体检 + 五维度加权评分出可执行选题清单 | ✅ |
| grill-me | `grill-me` | 逼问式打磨研究设计（**需手动点名调用**） | ✅ |
| journal-match | `journal-match` | 摘要匹配 CSSCI/SCI 期刊 + 查投稿要求 | ⬜ |
| awesome-journal-skills | `awesome-journal-skills` | 期刊投稿**格式速查**（来源：marketplace / bluebigman，与 §J 的 `journal-skills-packs` 不是同一个） | ⬜ |

### B. 论文写作与行文
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **cn-top-econ-writing** | `cn-top-econ-writing` | 🆕 **中文顶刊经济学写作**：面向《经济研究》《管理世界》《中国工业经济》《经济学（季刊）》，含**论证主线 / 贡献结构 / 摘要-引言的逻辑 / 机制论证 / 中文措辞 / 期刊体例**（`references/` 下 argument-logic 8 篇 + chinese-diction 7 篇 + journal-styles） | ✅🆕 |
| **cn-econ-thesis** | `cn-econ-thesis` | 🆕 **中文经济学（实证）论文逐节写作**：引言/文献/理论/设计/实证/结论/摘要 + LaTeX 与图表规范 | ✅🆕 |
| **thesis-skill-hub** | `thesis-skill-hub` | 🆕 **中文论文 10 阶段工作流**：风格学习→选题→文献→大纲→章节→全文审查→一致性→降重→AI痕迹→摘要结论 | ✅🆕 |
| research-writing | `research-writing-30p` | 科研论文写作助手，**30 个 Prompt 覆盖全流程** | ✅ |
| research-writing-skill | `research-writing-skill` | 中文优先：正文/摘要/引言/结果/rebuttal/LaTeX | ✅ |
| social-science-paper-writing | `social-science-paper-writing` | 社科论文起草/诊断/综述规划/因果主张核查 | ✅ |
| anti-defensive-writing | `anti-defensive-writing` | 反防御性写作（把论文当发布会，不主动示弱） | ✅ |
| anti-defensive-writing-en | `anti-defensive-writing-en` | 同上，英文版 | ✅ |
| academic-paper-writing | `academic-paper-writing` | 一键生成论文：十维深挖→三波调研→成稿（评分 ≥95 门禁） | ⬜ |
| academic-writing | `academic-writing` | 中文优先：开题/学位论文/批注 Word/答辩 PPT | ⬜ |
| chinese-academic-writing-assistant | `chinese-academic-writing-assistant` | 中文本科/硕士/课程论文提纲-起草-改写-审稿 | ⬜ |
| econ-write | `econ-write` | 经济学写作（综合 Cochrane/McCloskey 等 50+ 指南）｜来源 hanlulong/econ-writing-skill | ⬜ |
| econ-management-paper-polish | `econ-management-paper-polish` | **经管专属**：中英润色/翻译/期刊适配/审稿回复 | ⬜ |
| thesis-writing-structure | `thesis-writing-structure` | 学位论文结构（IMRaD/讨论四层/SPSS/Python/投稿） | ⬜ |
| jf-writing-skill | `jf-writing-skill` | 金融经济学期刊风格库校准（来源 `Ryyyyyyy233/JF-Writing-Skill`） | ⬜ |
| fbs-bookwriter | `fbs-bookwriter` | 长文档手稿（书/手册/白皮书/深度稿） | ⬜ |
| writing-dna-skill | `writing-dna-skill` | 从 20+ 文章蒸馏写作 DNA 并一致化写作 | ⬜ |
| writing-style-skill | `writing-style-skill` | 从你的修改中自学习写作风格模板 | ⬜ |

### C. 去 AI 痕 / 降重润色 ★
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **humanizer-en** | `humanizer-en` | 🆕 **英文去 AI 痕（最主流）**：`blader/humanizer`，56,267★，MIT。针对 not-X-but-Y 对立、单行收尾、staged openers、三连排比、破折号滥用、夸大 claims、sales language、AI 常用词、加粗标签 | ✅🆕 |
| **paper-expression-editor** | `paper-expression-editor` | 🆕 **中文论文去 AI 化表述 + 意义审计**：去模板化改写、表达评阅、**期刊适配**、**改写是否改动原意**、事实核查、风格画像、复核清单 | ✅🆕 |
| humanizer | `unclecheng-reduce-ai-perception-v2__skillhub` | 去 AI 写作痕迹（高频词/假靶子/莫名比喻/堆叠副词） | ✅ |
| de-ai-flavor | `de-ai-flavor` | 去 AI 味助手：8 类 AI 通病检测与修复 | ✅ |
| de-ai-writing | `de-ai-writing` | 清 AI 味/废话套话 + 提示词精简 | ✅ |
| writing-anti-ai | `writing-anti-ai` | 去 AI 写作模式（中英，Wikipedia「Signs of AI writing」） | ✅ |
| write | `write` | 自然改写/润色/本地化审校（保留原意与语气） | ✅ |
| multi-wordcheck | `multi-wordcheck` | 多平台违禁词检测（公众号/小红书/抖音） | ✅ |
| docx-ai-pattern-struct-audit | `docx-ai-pattern-struct-audit` | **结构层** docx AI 痕迹审计（段首编号/句长均匀/段首雷同） | ⬜ |
| aigc-down-skill | `aigc-down-skill` | 中文本科论文降 AIGC 专项（保量润色，实测 50%→11%） | ⬜ |
| humanizer-academic-zh | `humanizer-academic-zh` | 中文学术版去 AI 味 | ⬜ |
| humanizer-zh | `humanizer-zh` | 中文去 AI 味（维基特征） | ⬜ |
| qu-ai-wei | `qu-ai-wei` | 中文改写 humanize（保留事实/证据强度/语域/声口） | ⬜ |
| shuorenhua | `shuorenhua` | 中英文审稿或去 AI 味，保留术语与责任主体 | ⬜ |
| lieflat-less-ai-tone | `lieflat-less-ai-tone` | 白名单规则式去 AI 痕迹 | ⬜ |
| zhuque-aigc-detect | `zhuque-aigc-detect` | 腾讯朱雀 AIGC 检测（文本+图片，A/B/C/D 风险分级） | ⬜ |

### D. 实证分析与计量
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **econometrics** | `econometrics` | 🆕 **17 个因果推断估计器**（OLS／PSM-IPW／IV-2SLS／DID／事件研究／RDD／模糊 RDD）+ 方法选择指南 + 诊断清单 + 结果解释模板 + **8 个可运行示例** + **中文版 SKILL.zh-CN.md**（来源 `xiaomihu1992/econometrics-skill`） | ✅🆕 |
| *（auto-empirical-research-skills 内含 25+ 计量集合）* | `auto-empirical-research-skills` | 🆕 见 §六 | ✅🆕 |
| stata | `stata` | Stata 权威参考（语法/数据管理/计量/因果/20+ 社区包）｜来源 `dylantmoore/stata-skill` | ⬜ |
| stata-regression | `stata-regression` | Stata 回归 + 出版级结果表 | ⬜ |
| stata-data-cleaning | `stata-data-cleaning` | Stata 数据清洗与面板构造 | ⬜ |
| stata-econ-workflow-publish | `stata-econ-workflow-publish` | 完整实证工作流：do 文件/复现/日志溯源/提交前评分 | ⬜ |
| r-econometrics | `r-econometrics` | R 做 IV / DID / RDD + 规范诊断 | ⬜ |
| python-panel-data | `python-panel-data` | Python 面板数据（linearmodels） | ⬜ |
| audit-analysis | `audit-analysis` | 对抗式代码审计（样本/合并/静默失败/聚类与固定效应） | ⬜ |
| review-paper-code | `review-paper-code` | 复现性审查：论文主张 ↔ 代码逐条对照 | ⬜ |

### E. 图表与格式
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **econ-table-figure-design** | `econ-table-figure-design` | 🆕 **经管图表设计与审计**：三线表、主回归表、稳健性表、异质性与机制表、表注、事件研究/趋势/地图/分布图、配色与字体、**可出版导出检查** | ✅🆕 |
| *（journal-skills-packs 各刊 `-tables-figures`）* | `journal-skills-packs` | 🆕 各刊表格图件规范 | ✅🆕 |
| econ-visualization | `econ-visualization` | 经管论文出版级图表 | ⬜ |
| xlsx / minimax-xlsx | `xlsx` / `minimax-xlsx` | Excel 创建/分析/编辑（公式/透视/图表） | ⬜ |

### F. 数据获取（中国金融/宏观）
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **tushare-finance** | `tushare-finance` | 🆕 **Tushare Pro 220+ 接口**：A股/港股/美股行情、财务报表、基金、期货、债券、**宏观经济（GDP/CPI）**；含 **220 份接口文档** + QUICK_REFERENCE | ✅🆕 |
| neodata-financial-search | `neodata-financial-search` | 自然语言查金融数据（行情/财报/资金流/研报） | ⬜ |
| yjkj-finance-data-analysis | `yjkj-finance-data-analysis` | 金融数据分析（财报/KPI/看板） | ⬜ |
| yingmi-skill | `yingmi-skill` | 基金/策略/公告/资讯 + 资产配置回测 | ⬜ |

### G. 文献检索 · 综述 · 阅读
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| paper-quick-reader | `paper-quick-reader` | 论文速读：三档深度 + 页码级溯源防幻觉 + 多篇对比 | ✅ |
| multi-search-engine | `multi-search-engine__skillhub` | 16 引擎聚合搜索 | ✅ |
| tavily-search | `tavily-search` | Agent 场景优化的搜索接口 | ✅ |
| wechat-article-search | `wechat-article-search` | 微信公众号文章检索 | ✅ |
| bilibili-video-summary | `bilibili-video-summary` | B站视频要点提取 + 逐条核查 | ✅ |
| tencent-news | `tencent-news` | 新闻/较真查证/天气/赛事/高考 | ✅ |
| global-biblio-base | `global-biblio-base__skillhub` | 全球 12 亿文献 / 8000 万中文期刊检索下载（配额制） | ⬜ |
| lit-review-assistant | `lit-review-assistant` | 经济学文献检索-摘要-综合 | ⬜ |
| deep-research | `deep-research` | 结构化深度研究（大纲→并行检索→报告） | ⬜ |
| web-access | `web-access` | 统一联网操作（搜索/抓取/登录站点） | ⬜ |
| tax-policy-knowledge | `tax-policy-knowledge` | 税收政策知识库（SKILL.md 无 description） | ⬜ |

### H. 引文 · 参考文献 · 统计规范
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| citation-verification | `citation-verification` | 引文核验原则与常见错误模式 | ✅ |
| nature-ref-verifier | `nature-ref-verifier` | 参考文献多源逐字段交叉验证（作者/年份/卷期/页码，支持 Zotero） | ✅ |
| nature-statistics | `nature-statistics` | 统计报告审查（实验单位/重复/不确定性/图注统计） | ✅ |
| ref-format | `ref-format` | 参考文献转 10 种标准格式（GB/T 7714、APA 7…） | ⬜ |
| plagiarism-check | `plagiarism-check` | 逐段查重自查 + 句子级修改建议 | ⬜ |

### I. 数值核查 · 防幻觉
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| econ-paper-number-audit | `econ-paper-number-audit` | 数值主张回溯重算 + python-docx 段落级修订与图表插入 | ✅ |

### J. 选刊 · 投稿 · 审稿 · 返修 ★
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| **journal-skills-packs** | `journal-skills-packs` | 🆕 **期刊专用技能包（经管精选子集）**：34 个刊族（AER／QJE／Econometrica／AEJ×4／JF／RFS／JFE／JAR／TAR／AMJ／AMR…）+ **103 本中文刊画像**（经济研究/管理世界/中国工业经济/经济学季刊/财政研究/会计研究…）+ 跨刊**选刊匹配器（reach/match/safe）** + 投稿就绪度 + 模拟审稿 + 返修回复（来源 `brycewang-stanford/Awesome-Journal-Skills`，MIT） | ✅🆕 |
| paper-self-review | `paper-self-review` | 论文质量/完整性/结构/过度主张自查清单 | ✅ |
| econ-review | `econ-review` | 经济学论文裁判级全面评审 + 修复计划（来源 hanlulong/econ-paper-review-skill） | ⬜ |
| econ-empirical-paper-reviewer | `econ-empirical-paper-reviewer` | 金融实证论文审稿模拟/评分/修改路线（来源 Brian-ren-pro） | ⬜ |
| academic-reviewer | `academic-reviewer` | 政治学/经济学/量化社科稿件评审指导 | ⬜ |
| review-paper | `review-paper` | 8-agent 投稿前裁判报告（来源 `claesbackman/AI-research-feedback`） | ⬜ |
| review-paper-light | `review-paper-light` | 2-agent 极速预审（贡献/识别/过度因果） | ⬜ |
| review-paper-checks | `review-paper-checks` | 3-agent 机械检查（拼写/一致性/无据主张） | ⬜ |
| journal-match | `journal-match` | 摘要匹配期刊 + 投稿要求 | ⬜ |
| journal-adapt | `journal-adapt` | 按目标期刊语料库生成改稿技能，逐节改 | ⬜ |

### K. 风格对标与演示
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| top-journal-style-benchmark | `top-journal-style-benchmark` | 逐段对标顶刊范文，诊断并修订 | ✅ |
| nature-polishing | `nature-polishing` | 学术英文润色/重构/翻译（Nature 范式 + Phrasebank） | ✅ |
| beamer-presentation | `beamer-presentation` | Beamer 学术演示幻灯片 | ⬜ |
| mcm-paper-typesetting | `mcm-paper-typesetting` | 数模竞赛论文排版（重绘图表 + 规范 Word/PDF） | ⬜ |

### L. 文档工程（Word / PPT / 图）
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| docx-format-normalize | `docx-format-normalize` | Word 排版规范化 + 导出 PDF（**不改文字**） | ⬜ |
| minimax-docx | `minimax-docx` | DOCX 创建/编辑/套模板（OpenXML，XSD 校验） | ⬜ |
| pptx / pptx-generator / ppt-gen / ppt-generator / ppt-generator-skill | 同名 | PPT 生成与编辑（5 个不同实现） | ⬜ |
| wps-office / wps-office-suite | 同名 | WPS 办公全流程（排版/函数/透视/演示/PDF） | ⬜ |
| paper-version | `paper-version` | 论文 → 政策简报 / 1 页 / 5 页摘要 + HTML | ⬜ |
| html-poster-render | `html-poster-render` | HTML → 高清海报/长图（Edge 无头截图） | ⬜ |
| contextweave-interactive-architecture | `contextweave-...__skillhub` | 架构图/流程图/思维导图/信息图 | ⬜ |

### M. PDF / OCR / 格式转换
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| pdfkit-py | `pdfkit-py` | PDF 全能处理（读/编辑/合并/转换/水印/加密/OCR/表单/签名） | ✅ |
| pdf | `pdf` | PDF 通用工具（抽取/创建/合并/表单） | ⬜ |
| pdf-image-text-extractor ×2 | 同名 | 图片/PDF 文字与表格提取（扫描件） | ⬜ |
| markitdown-skill | `markitdown-skill` | PDF/Word/PPT/Excel/图片/音频 → Markdown | ⬜ |

### N. 知识库 · 云盘 · 协作
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| obsidian | `obsidian` | Obsidian 知识库管理与自动化 | ✅ |
| baidu-drive | `baidu-drive` | 百度网盘文件管理 | ✅ |
| weiyun | `weiyun` | 微云 MCP 文件管理 | ⬜ |
| tencent-docs | `tencent-docs__skillhub` | 腾讯文档（文档/表格/幻灯片/知识库） | ⬜ |
| tencent-agent-storage | `tencent-agent-storage__skillhub` | 腾讯专属网盘 | ⬜ |
| tencent-meeting-skill | `tencent-meeting-skill` | 腾讯会议管理/录制/转写/纪要 | ⬜ |
| tencent-survey | `tencent-survey` | 腾讯问卷 | ⬜ |
| tencent-rumor-refuter | `tencent-rumor-refuter` | 腾讯相关谣言辟谣 | ⬜ |

### O. 技能管理 · 元技能
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| github-agent-skill-install | `github-agent-skill-install` | **从 GitHub 下载/核验/审计/安装技能**（本轮 R4 即用它） | ✅ |
| skill-creator | `skill-creator` | 创建/更新自定义技能 | ✅ |
| skill-evaluator | `skill-evaluator` | 技能与专家包质量评分（7 维度） | ✅ |
| skill-optimizer | `skill-optimizer` | 技能优化元技能（评估+需求+任务书+硬判据） | ✅ |
| nuwa-skill | `nuwa-skill` | 蒸馏人物思维框架，生成人物 Skill | ✅ |
| token-efficient-task-router | `token-efficient-task-router` | 省 Token 任务路由 | ✅ |
| delivery-no-pseudoblock | `delivery-no-pseudoblock` | 交付前伪阻断终检（D1–D12 闸门） | ⬜ |
| superpowers | `superpowers` | Agent 软件工程方法论（规格→TDD→子代理） | ⬜ |
| dev-expert | `dev-expert__skillhub` | P8 级全栈编程专家 | ⬜ |

### P. 检索 · 开发 · 创作 · 杂项
| 技能 | 文件夹 | 一句话用途 | 状态 |
|:--|:--|:--|:-:|
| browser-use | `browser-use` | 浏览器自动化 | ✅ |
| github / github-ai-trends / github-trending-cn | 同名 | GitHub 管理 / AI 趋势榜 / 热门项目 | ✅ |
| rename | `rename` | 生产级文件批量重命名 | ✅ |
| openai-whisper | `openai-whisper` | 本地语音转文字 | ✅ |
| wechat-miniprogram | `wechat-miniprogram` | 微信小程序开发框架 | ✅ |
| gpt-image-2 | `gpt-image-2` | AI 图片生成与编辑 | ✅ |
| h3-prompt-writing | `h3-prompt-writing` | MiniMax H3 视频提示词 | ✅ |
| beatra | `beatra__skillhub` | AI 图片/视频/音乐/语音创作套件 | ✅ |
| xiaohongshu-write | `xiaohongshu-write` | 小红书笔记创作 | ✅ |
| qqmusic | `qqmusic` | QQ 音乐助手 | ⬜ |
| totorosir-workbuddy-checkin ×2 | 同名 | WorkBuddy 每日签到 | ⬜ |

---

## 二、按当前状态速查

| 状态 | 数量 | 说明 |
|:--|:-:|:--|
| ✅ 已启用 | **56** | §一 中标 ✅ 的全部（含本轮新增 10 个） |
| ⬜ 未启用（可随时开） | **78** | 计量链（stata 系）、审稿链（review-paper 系）、文档工程链（docx/pptx 系）、云盘协作链等 |
| 🔒 内置/插件（恒可用） | 约 25 | 见 §十三，**关不掉** |
| **技能包合计** | **134** | 56 + 78 ✓ |

**V1 → V3 变化**：技能包 124 → **134**；已启用 46 → **56**（+10，全部为本轮 GitHub 新装，且**装完即为启用态**）。

---

## 三、场景配方

| # | 场景 | 开这些 |
|:-:|:--|:--|
| 1 | 写 / 改**中文论文** | cn-top-econ-writing、cn-econ-thesis、thesis-skill-hub、research-writing-skill、paper-expression-editor |
| 2 | 写 / 改**英文论文** | research-writing、econ-write、nature-polishing、top-journal-style-benchmark、humanizer-en |
| 3 | 跑实证分析 | econometrics、auto-empirical-research-skills、stata 系 |
| 4 | 取中国金融/宏观数据 | **tushare-finance**、neodata-financial-search |
| 5 | **选刊 / 投稿 / 返修** | **journal-skills-packs**、journal-match、paper-self-review |
| 6 | 出图表 | **econ-table-figure-design**、econ-visualization、xlsx |
| 7 | 去 AI 味 | humanizer、**humanizer-en**、**paper-expression-editor**、de-ai-flavor、writing-anti-ai |
| 8 | 引文核验 | citation-verification、nature-ref-verifier |
| 9 | 数值核对（防幻觉） | econ-paper-number-audit |
| 10 | 投稿前审稿模拟 | review-paper-light、review-paper-checks、econ-review、academic-reviewer |
| 11 | 出 Word 交付件 | 内置 workbuddy-docx；备选 docx-format-normalize、minimax-docx |
| 12 | 省 token | token-efficient-task-router |

---

## 四、🆕 本轮 GitHub 新增（R4 · 10 个，全部已启用）

> **检索口径**：GitHub Search API（`gh` 认证通道，按 star 排序）+ topic 检索，逐仓库**打开文件树核验真实内容**（不只看描述），再核对 `archived / fork / pushed_at / license`。
> **暂存位置**：`Desktop/tools/学术写作工具库/repos_r4/`　**安装位置**：`~/.workbuddy/skills/`

| # | 技能（文件夹） | 仓库 | ★ | 最近推送 | 许可 | 内容核验 |
|:-:|:--|:--|:-:|:--|:--|:--|
| 1 | `auto-empirical-research-skills` | brycewang-stanford/Auto-Empirical-Research-Skills | **4,595** | 2026-10-12 | CC-BY-SA-4.0 | 根 SKILL.md 路由 + `skills/` 78 集合 / **1,169 个 SKILL.md** + `catalog/`（1107 技能机读索引）+ `docs/TAXONOMY.md` + `scripts/find-skill.py` |
| 2 | `journal-skills-packs` | brycewang-stanford/Awesome-Journal-Skills | **1,248** | 2026-09-27 | MIT | sparse 取 34 刊族 / **470 个 SKILL.md** + `CATALOG.md`(13.7万字符) + `catalog.json`(1.2MB) + `shared-resources/`（选刊/就绪度/方法门槛，17MB） |
| 3 | `cn-top-econ-writing` | juliaError/econ-TopJournal-writing-Skill | 206 | 2026-10-09 | NOASSERTION | 中文顶刊写作 21 文件：argument-logic 8 篇 + chinese-diction 7 篇 + journal-styles + section-templates |
| 4 | `thesis-skill-hub` | DQXCJ-a11y/thesis-skill-hub | 177 | 2026-03-16 | MIT | `skills/` 10 个阶段文件（00 风格学习 → 09 摘要与结论）；**根 SKILL.md 原无 frontmatter，已补写** |
| 5 | `tushare-finance` | StanleyChanH/Tushare-Finance-Skill-for-Claude-Code | 78 | 2026-10-12 | MIT | SKILL.md + QUICK_REFERENCE + **220 份接口文档**；**未装 `scripts/`**（其 `crawl_docs.py` 读环境变量凭证） |
| 6 | `econometrics` | xiaomihu1992/econometrics-skill | 40 | 2026-04-17 | MIT | 26 文件：8 个可运行示例（OLS/PSM/IV/DID/事件研究/RDD/模糊RDD）+ `references/` 8 篇 + `lib/` 计算库 + **中文版 SKILL.zh-CN.md** |
| 7 | `cn-econ-thesis` | ccsiaa/econ-writing-Chinese-thesis | 6 | 2026-08-02 | **无** | 15 文件：`sections/` 7 节 + `formatting/` 4 篇 + LaTeX 模板 2 个 |
| 8 | `paper-expression-editor` | M1kasaYU/paper-expression-editor-skill | 6 | 2026-10-05 | MIT | 17 文件：`references/` 11 篇（问题分类/期刊适配/**意义审计**/事实核查/风格画像/复核清单）+ `examples/` 4 篇 |
| 9 | `econ-table-figure-design` | juliaError/econ-TopJournal-writing-Skill（子技能） | 206 | 2026-10-09 | NOASSERTION | 21 文件：表格 7 篇 + 图形 8 篇 + 配色/排版/导出检查 |
| 10 | `humanizer-en` | blader/humanizer | **56,267** | 2026-09-28 | MIT | SKILL.md + AGENTS.md；基于 Wikipedia "Signs of AI writing"。**与已装的 `humanizer`（unclecheng）重名，故改名 `humanizer-en` 并同步改 frontmatter** |

**安装方式**：`git clone --depth 1`；大仓改用 **`--filter=blob:none --sparse` + `git sparse-checkout set`**（两个大仓分别 12s / 28s 完成，避免了 R3 记录的大仓克隆中断问题）。
**未装内容**：tushare 的 `scripts/`；AERS 的 `tests/ evals/ benchmark/ demo-*/ tools/ scripts/(后补) ...` 与 `.git`。

---

## 五、存档未装 / 被拒的高星仓库及理由 ★

> **星数高 ≠ 有用。** 以下候选星数都不低，但**打开文件树核验后否决或仅存档**：

| 仓库 | ★ | 描述说的 | **打开后实际是** | 结论 |
|:--|:-:|:--|:--|:--|
| `K-Dense-AI/scientific-agent-skills` | 48,598 | "AI Scientist，#1 科学技能库" | **474MB**，技能面向**生物/化学/医学/药物发现** | ❌ 学科不符（与《指引_V2》§七 判定一致） |
| `pedrohcgs/claude-code-my-workflow` | 1,659 | 学术 LaTeX/Beamer+R 工作流 | **模板仓库**（fork 用的项目骨架），不是技能包 | ⚠️ 存档备查，不装 |
| `hanlulong/awesome-ai-for-economists` | 667 | AI 工具清单 | **索引/清单仓库**，本身不含技能实现（R1 已存档） | ❌ 是目录不是技能 |
| `hanlulong/econ-writing-skill` | 658 | 经济学写作 | 已在 R1 装为 `econ-write` | ❌ 重复 |
| `hanlulong/econ-paper-review-skill` | 28 | 经济学期刊审稿 | 已在 R1 装为 `econ-review` | ❌ 重复 |
| `Brian-ren-pro/econ-empirical-paper-skills` | 81 | 金融实证审稿 | 已在 R1 装为 `econ-empirical-paper-reviewer` + `top-journal-style-benchmark` | ❌ 重复 |
| `Ryyyyyyy233/JF-Writing-Skill` | 91 | JF 风格写作 | 已装为 `jf-writing-skill` | ❌ 重复 |
| `w95/awesome-claude-corporate-skills` / `andreworia/claude-finance-skills` | 246 / 21 | 企业/投行金融技能 | 面向 **IB/PE/公司财务实务**，非学术论文 | ❌ 场景不符 |
| `Imbad0202/academic-research-skills` | 51,618 | research→write→review | **已被 AERS 的 `skills/24-…` 集合内置** | ❌ 重复（走 AERS 路由即可） |
| `juliaError/econ-TopJournal-writing-Skill` 的 `econ-write` / `econ-writing-workflow` / `-multiagent` 子技能 | 206 | — | `econ-write` 与已装同名重复；两个 workflow 是路由层 | ❌ 只取了 `cn-top-econ-writing` + `econ-table-figure-design` 两个有真增量的 |

**教训（延续 R1–R3）**：**任何仓库都必须打开文件树再决定**；且**先查本地是否已装同源技能**（本轮 4 个高星候选因重复被否）。

---

## 六、`auto-empirical-research-skills` 内部索引（78 集合 / 1,169 技能）

> 它是一个**路由**：不要一次全读。先按阶段选一个集合，再只读那个集合的 `SKILL.md`。
> 自带检索：`python3 scripts/find-skill.py "<任务描述>" -k 5`（中英皆可）。

- **A. 写作与研究设计**：`00`全流程-StatsPAI、`00.1`Python、`00.2`Stata、`00.3`R、`01`、`02`、`06`统计论文写作、`08`LaTeX、`16`作者工作流、`24`academic-research-skills、`35`学术写作、`38`校对、`56`经济学写作、`60`superpapers、`65`博弈论、`66`实证研究、`68`研究效率、`70`SSCI 润色
- **B. 去 AI 味 / 降 AIGC**：`44`humanizer_academic、`45`deslop、`46`stop-slop、`47`avoid-ai-writing、`48`de-AIGC-skills、`49`humanize-chinese
- **C. 文献综述与引文**：`36`文献综述、`52`SLR-PRISMA、`53`主题分析、`59`OpenAlex、`62`引文核查、`71`综述工具
- **D. 投稿 / 审稿 / 复现**：`50`AER、`21`AI-research-feedback、`28`paper-replicate、`54`开放科学、`41`计量检查(LSE)、`43`research-plugins、`61`研究方法、`67`econfin-workflow-toolkit、`73`p-hacking
- **E. 计量 / 因果推断 / 数据**：`10`causal-inference-mixtape、`13`MixtapeTools、`39`marginaleffects、`40`pyfixest、`51`CausalPy、`23`贝叶斯、`18`Stata 会计、`20`Python 经济学、`32`stata-skill、`55`R、`57`EDGAR、`58`econstack、`09`econ-ai-stuff…
> ⚠️ 以作者账号命名的集合（如 `17-DAAF-Contribution-Community-daaf`、`31-thalysandratos-…`）**功能未逐一核实**，用前先打开其 `SKILL.md`。
> ⚠️ `69-Paper-WorkFlow` 是 git submodule，**sparse 克隆下为空**；需要时单独 `git clone https://github.com/brycewang-stanford/Paper-WorkFlow.git`。

---

## 七、`journal-skills-packs` 用法速记

| 需求 | 读哪个 |
|:--|:--|
| 全库索引 | `CATALOG.md`（13.7 万字符）／`catalog.json`（1.2MB 机读） |
| **选刊**（reach/match/safe 三档 + 重投阶梯） | `shared-resources/journal-selection/`（`journal-match.md`、`ladder.tsv`、`venue-index.tsv`） |
| 投稿就绪度 | `shared-resources/submission-readiness/readiness-checklist.md` |
| 模拟审稿人 / 回复审稿 | `shared-resources/submission-readiness/simulated-referee.md`、`response-to-referees.md` |
| **中文刊**（103 本画像） | `Chinese-SocialScience-Journal-Skills/skills/<slug>/SKILL.md`（如 `economic-research`＝经济研究、`management-world`＝管理世界、`china-industrial-economics`、`china-economic-quarterly`、`public-finance-research`＝财政研究、`accounting-research`＝会计研究） |
| 英文刊按阶段 | `<Journal>-Skills/skills/<abbr>-<阶段>/SKILL.md`（`-topic-selection` / `-identification` / `-writing-style` / `-tables-figures` / `-submission` / `-rebuttal` / `-replication-package` / `-workflow`…） |
| 补取其它刊 | 见 README 的 sparse-checkout 命令 |

**边界**：本目录是**精选子集**（34 刊族），非全库 744 venue；中文刊多为**单文件画像**，不含 depth pack。

---

## 八、维护与核验

| 项 | 说明 |
|:--|:--|
| **时效** | 截至 2026-10-13。启用状态会变，**以当场查询为准** |
| **一行查状态** | 让我「列出当前已启用/未启用清单」 |
| **核验方式** | 技能管理接口取权威启用清单 + 逐包解析 `SKILL.md` frontmatter，双向比对 |
| **安装可回滚** | 本轮 10 个技能均可 `rm -rf ~/.workbuddy/skills/<name>` 卸载；来源与审计记录在 `Desktop/tools/学术写作工具库/README_R4_20261013.md` |
| **安全审计** | R4 全库四类风险扫描：**提示词注入 0 命中**；唯一需注意项＝tushare `scripts/crawl_docs.py` 读 `TUSHARE_ACCOUNT`/`TUSHARE_PASSWORD` 环境变量 → **已不安装该目录** |
| **同源双目录提示** | `pdf-image-text-extractor`、`ppt-generator`、`totorosir-workbuddy-checkin`、`humanizer` 存在「本地版 + `__skillhub` 版」双目录，启用的是其中之一 |
| **frontmatter 修复** | `thesis-skill-hub` 补写 frontmatter；`humanizer-en` 改 `name`（原名 `humanizer`，与已装技能冲突） |

---

## 九、🔒 内置 / 插件技能（不可关闭）

| 技能 | 作用 | 与论文的关系 |
|:--|:--|:--|
| `workbuddy-docx` | Word 创作与美化 | ★ 定稿排版主用 |
| `workbuddy-pptx` | PPT 创建/理解/编辑 | ★ 答辩 PPT |
| `workbuddy-sheet-generation` / `workbuddy-sheetagent` | 新建 Excel / 分析清洗既有表 | ★ 数据表 |
| `workbuddy-local-office-edit` | 本地 docx/xlsx/pptx 实时编辑 | ★ 改稿 |
| `workbuddy-office-routing` | Office 任务路由（先走它） | 入口 |
| `workbuddy-finance-skill` | 金融场景总入口（优先级最高） | ★ 金融数据/财报 |
| `library` | 资料库（云端文档/表格/看板） | 沉淀与协作 |
| `expert-manager` / `recommend-experts` / `recommend-connectors` | 专家与连接器管理 | 找人找工具 |
| `marketplace-skill-installer` / `find-skills` | 技能市场搜索与安装 | 装新技能 |
| `cloud-service` / `发布为应用` / `agent-browser` | 后端托管 / 发布 / 浏览器控制 | 非论文 |
| `buddy-image-processing` / `buddy-multimodal-generation` | 图片处理 / 3D 与图生视频 | 配图 |
| `geo-map-compliance-guard` | 地图合规 | 含地图时自动触发 |
| `tencent-docs` / `tencent-saas-docs` / `weixinpay-*` / `markitdown` / `frontend-design` / `modern-web-app` / `internal-comms` 等 | 腾讯文档 / 支付 / 转换 / 前端 / 沟通 | 按需 |

---

## 十、可长期关闭（与科研无关）

`qqmusic`、`totorosir-workbuddy-checkin` ×2、`tencent-rumor-refuter`、`beatra`、`h3-prompt-writing`、`xiaohongshu-write`、`gpt-image-2`（除非做海报）、`wechat-miniprogram`

---

**—— 清单结束 ——**　配套文件：`WorkBuddy经管类论文写作全流程_工具调用指引_20261013.md`
