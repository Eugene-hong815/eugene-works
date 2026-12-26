# 站点结构化自检（2026-11-20）

> 本文件含站点安全缺陷细节，按机密材料保管。勿整份贴入公开 issue、聊天群或第三方服务。

- **范围**：原项目工作副本 白盒 + 线上 `https://cet6-studio-xjhyffqaiil.qoder.zone/`
- **授权**：用户本人在本会话授权审查自己的站点
- **账本**：本地审计输出目录（`report-1.md`、`findings.jsonl`、`ledger verify` 已跑）
- **机器结论**：11 项发现 / 25 项未跑 / 12 项通过。**未跑不等于通过。**

## 一、已修的站点问题

1. **首页倒计时图来源不明**：`assets/countdown.jpg` 无作者/许可记录，已从源码、`dist` 与发布副本删除，改为纯 CSS 暖色纸面渐变；不再分发来源不明的摄影图。
2. **公开来源披露收缩**：
   - 核心词书、每日记忆、词汇地图、指南、设置不再出现商业词书品牌、书名、导出 PDF 等来源描述；原数据文件更名为 `research/core-2742.json`。
   - 设置页把“你的批改档案/写作讲义/用户提供语料”等个人来源措辞改为“站内批改样本/站内写作材料”，只在私下文档保留维护线索。
   - 首页与设置页不再出现“把报错截图发我”等个人联系暗示。
3. **设置页公益赞赏**：新增「赞赏 · 把心意交给公益」整宽面板，只提供 4 个官方入口（UNICEF 中国、中国儿童少年基金会、中国青少年发展基金会、中国乡村发展基金会）。明确写明：本站不代收、不分成、不提供支付入口；外链新标签 + `noopener noreferrer` + `referrerpolicy=no-referrer`；与机构无隶属/背书关系。
4. **内容与来源说明**：设置页改为列出实际使用的开放许可（KyleBing/english-vocabulary BSD-3-Clause、FrequencyWords MIT、ipa-dict MIT、Princeton WordNet 3.0），并加“非商业公益项目、与出版社/考试机构无隶属、权利人可联系下架”的说明。
5. **公开元数据**：新增 canonical、meta CSP、meta referrer、Open Graph、`favicon.ico`、`robots.txt`、`sitemap.xml`；`build_dist.py` 已把新文件纳入发布白名单。
6. **PDF 同步**：`printables/data.json` 重新导出，8 本 PDF 重新生成；`downloads/` 与 `deliverables/print/` 逐字节一致。8 本 PDF 的文本层已复扫，未出现本轮移除的来源词。词汇随身册实际 33 页，指南卡同步为 33 页。

## 二、回归与线上验收

- `python scripts/verify.py`：**534 项，0 失败**。
- `python scripts/verify_features.py`：**486 项，0 失败**。
- 线上同一套页内断言：**486 项，0 失败**。
- 线上 `sw.js=cet6-v93`；`js/app.js`、`js/store.js`、`js/guide.js`、`js/words-core.js`、`js/words-full.js`、4 个 essay 数据文件、`css/styles.css`、8 本 PDF、`robots.txt`、`sitemap.xml`、`favicon.ico` 均与本地 hash 一致；`index.html` 仅多平台水印注入。
- 浏览器实测 1366/390：设置页赞赏面板 4 张卡、无横向溢出、控制台 0 severe；首页无 `img` 倒计时卡、CSP 无违规；核心页无品牌词。截图：`_shots/v92-support-1366.png`、`v92-today-1366.png`、`v92-core-1366.png`、`v92-support-390.png`、`v92-live-*`。
- 官方公益入口连通性抽检：CCTF/CYDF/CFPA 返回 200；UNICEF 中国官网对脚本请求返回 403（反爬），域名与页面由官方站点确认，仍保留为官网入口。

## 三、审计账本里的剩余项

| 项 | 状态 | 处理口径 |
| --- | --- | --- |
| HDR-1 / HDR-2 / HDR-4 | 托管响应头缺 XCTO、Referrer-Policy 头、CSP 头、HSTS | 仓库不能控制托管边缘响应头；已加 meta CSP 与 meta referrer，HSTS/XCTO 需平台侧配置。不能把 meta 说成响应头。 |
| HDR-3 | 4/22 个指纹资源无长缓存 | 托管缓存策略，仓库不能改。 |
| BLD-4 | “JS 74” | 本项目的 SPA 正常体量，非缺陷；无 `javascript:` 链接、无内联事件、无控制字符。 |
| BLD-6 | 无 RSS/Atom | 站点没有订阅源；不是必需项。sitemap 已补。 |
| CTX-4 | 相对日期 2 处 | “今天已记上/今天还没有记录”一类动态文案，不是永久归档日期；保留。 |
| CI-1 / PIPE-1 / PIPE-3 | 无 CI、验证脚本启发式告警 | 本项目不是 git/npm 仓库，验证是本地脚本；这些不是线上运行面。后续若接入 git/CI，再补 dry-run 与闸门顺序。 |
| BLD-1、INJ-1..3、CTX-3、DOC-1/3、SEC-1..8、PIPE-4/6、CI-3/4、LIVE-2、SEO-2、A11Y-1、LNK-2 | not-run | 缺 npm/replay、渲染器、README、git 历史、第三方探测授权；LIVE-2 已用真实浏览器手工确认 0 CSP 违规，但账本仍按工具口径记 not-run。 |

## 四、必须说清的残余风险

- **核心 2742 词表仍来自一份商业词书**。按用户选择，本轮只移除了公开书名、来源与导出说明，保留了词表、顺序和释义；**公益、非商业、免费都不自动构成版权许可**。底层风险仍在，若要真正清零，需要换成授权/公开词库，或取得权利人许可。站点已在设置页加权利人联系下架的说明，但这只是处置渠道，不是免责。
- 托管响应头（CSP/HSTS/XCTO）不在本仓库控制范围，线上仍是平台默认头。
- 本轮没有独立第三方无障碍审计；现有 A11Y-2 通过，视觉检查覆盖 1366/390，未覆盖所有读屏器组合。