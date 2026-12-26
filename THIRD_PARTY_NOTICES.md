# 第三方来源与许可说明

本仓库包含多个独立作品。除各目录自带的 `LICENSE` / `licenses/` 许可文件外，本页汇总第三方来源与使用边界。

## 1. 六级冲刺台 CET-6 Studio

| 来源 | 许可 / 口径 | 用途与边界 | 许可文件 |
|---|---|---|---|
| KyleBing/english-vocabulary | BSD-3-Clause | 3991 六级全词的词形、词性与词表原始释义；四级 / 六级归属判断 | `projects/cet6-studio/licenses/english-vocabulary-BSD-3-Clause.txt` |
| hermitdave/FrequencyWords | MIT | 高频 / 中频 / 低频 / 未收录四档划分依据，不搬运词频表本体 | `projects/cet6-studio/licenses/frequencywords-MIT.txt` |
| Princeton WordNet 3.0 | WordNet 自带许可 | 同义、近义、派生、反义关系；只保留两端都在本词表内的关系词 | `projects/cet6-studio/licenses/wordnet-3.0.txt` |
| ipa-dict | MIT | 音标数据 | `projects/cet6-studio/licenses/ipa-dict-MIT.txt` |
| 有道 dictvoice | 公开接口 | 单词与短语音标发音，运行时在线获取并缓存；异常时回退浏览器朗读 | 无（服务条款以有道为准） |
| Microsoft Edge 神经语音（edge-tts） | 上游服务条款 | 仅用于 7 篇原创仿写听力文本的本地音频合成，不是真题录音 | 无 |
| api.dictionaryapi.dev | 公开接口 | 「读一段」里主动查词时的英文释义参考 | 无 |
| 公开流传的考生回忆版整理 | 非官方授权；版权归原权利人 | 39 套 2021-06 至 2026-06 的题面、选项与答案，仅在线做题；不含听力原文与音频、不含真题电子卷下载 | 站内 `data/source-ledger.js` |

站内 `data/source-ledger.js` 是「来源与版权」页的公开账本，逐项写明收录范围、未收内容与权利人下架方式。若与许可原文有出入，以许可原文与站内账本为准，并请通过 Issue 告知更正。

## 2. 课本里的回响 v4.0（公开版）

- 本包对 18 个 GitHub「去 AI 味」开源项目的模式与规则做了中文重写与提炼，调研表与来源快照见 `skills/ke-ben-li-de-hui-xiang/research/GitHub_去AI味项目调研.md`。
- 调研记录中列出的项目许可包括 MIT、Apache-2.0，以及各仓库自述许可；**公开版不分发 `research/raw/` 中的第三方原文副本**，避免在未逐份核清许可的情况下再分发。
- 本包目标是编辑质量与对话表达，不用于规避 AI 检测，也不判断作者身份。危机场景的处置优先于任何文风规则；热线 12356 为国家卫健委部署的心理援助热线。

## 3. beautify-web-pdf v1.2

- 该 Skill 沉淀自 2026 年公开的设计与实现方法论（其 README 列出了 Hallmark、Impeccable、Taste Skill、shadcn/ui、React Bits 等项目）以及 9 个 PPT Skill 的选型比较；具体边界见压缩包内 `README.md` 与 `DESIGN.md`。
- 本仓库不包含上述第三方项目的源码或素材副本，只包含方法说明、原创 demo 页面、CSS 与检查脚本。
- 使用第三方字体、图片或图标时，请按对应资产的许可自行核对。

## 4. exam-review-booklet v0.14.0

- 代码、模板与文档为原创；`references/10_GitHub项目与机制来源.md`、`references/13_GitHub二次调研_20261224.md` 记录了机制借鉴来源（只吸收流程与检查思路，不复制第三方代码或数据）。
- 该 Skill 不附带任何课程原始材料；使用者的课件、范围、真题与笔记版权归原权利人。

## 5. 论文提示词库（公开精选版）

- 提示词、模板与工具脚本来自作者本人的论文写作与修改实践；部分方法参考了公开的期刊要求与 GitHub 项目，具体引用以各文件原文为准。
- 公开版已去除姓名、学号、邮箱、学校名称、本机路径与内部经验台账；不包含第三方工具二进制、MCP 仓库或未发表论文原始数据。

## 6. 唯一·一首歌 校园墙宣传

- 宣传图与该校园小站的页面由作者制作；截图中的歌名、用户名与房间内容为演示内容，不涉及真实用户数据。
- 站点名称提及王力宏《唯一》仅为名称来源说明；宣传素材不含歌曲音频、歌词或专辑封面。站点链接与联系邮箱为公开分享渠道。

## 权利人处理

如你认为本仓库的某处内容侵犯了你的权利，请在本仓库开 Issue（或按六级冲刺台站内「来源与版权」页提供的方式联系），说明具体文件与归属；核实后我们会删除或更正。
