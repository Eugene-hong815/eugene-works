# 学术报告 Deck 工作流（优先：academic_niceslides）

> 适用：论文答辩、组会、会议报告、seminar、课程汇报的幻灯片。
> **本工作流优先于本包 `ppt/README.md` 里的其他 PPT skill。** 只有明确是商业汇报、产品发布、非学术材料时，才走备选清单。
> 验收标准：`rules/academic-slides.md`（A1–A12）＋ `rules/anti-slop.md` 的 Floor。

## 0. 先确认（一次问清，不反复打断）

如果用户没有指定，发一条消息问完：

1. **风格**：列出 17 种风格名（可分组），附预览链接：
   - 英文：`https://github.com/mamingatzu/academic_niceslides#17-styles`
   - 中文：`https://github.com/mamingatzu/academic_niceslides/blob/main/README.zh-CN.md#17-%E7%A7%8D%E9%A3%8E%E6%A0%BC`
   - 可按场景推荐 1–2 个（见 `rules/academic-slides.md` §4）。
2. **结构**：是否用默认七段式（RQ → Gap → Theory/Hypotheses → Data/Methods → Core Findings → Contribution → Limitations/Future）；各部分有无特殊要求。无特殊要求就直接推进。
3. **缺件**：论文 PDF、数据/复现代码、报告时长与听众、讲者姓名/邮箱、logo（深色风格要反白版）、是否先审标题。

无人可问时：默认 12 分钟、专业听众、七段式、无 logo，交付时附全风格 gallery。

## 1. 项目目录

每场报告一个项目目录（不要改仓库里的 `examples/resume`）：

```
my-talk/
  deck.json        唯一源头：页面、标题、证据、点击顺序、讲稿
  facts.json       页面上出现的每个数字：值、显示文本、算法
  analysis.py      生成 facts.json 的代码
  assets/          论文原图、logo、provenance.json
  out/             deck.html / PDF / PPTX / 预览图（生成物）
```

初始化：复制 `academic_niceslides/examples/resume/` 作为形状参考，保留 `deck.json` 的字段结构，替换内容。

## 2. 取证：先有数字，再有页面

1. 写 `<项目>/analysis.py`，把报告要出现的每个数字算进 `facts.json`：
   ```json
   {"fact_id": {"value": 9.7, "text": "9.7%", "how": "Table 2, column 3, p. 14"}}
   ```
   - 有数据：从原始数据复算，`how` 写清口径。
   - 无数据：登记论文已发表数字，`how` 写表号/页码，**不要手打**。
2. 论文原图用引擎提取，不截图、不重画：
   ```bash
   python <LIB>/engine/extract.py <项目> paper.pdf --find 7
   python <LIB>/engine/extract.py <项目> paper.pdf --page 7 --bbox 72,90,540,410 --name fig2 --label "Figure 2"
   ```
   会写入 `assets/<name>.png`（300 dpi）与 `assets/provenance.json`（PDF 指纹、页码、坐标、最小字号）。
3. `deck.json` 里的数字只能写 `{fact_id}`；引用未登记 id 构建直接失败。

## 3. 故事板：标题即结论

按七段式写 `deck.json`。每页包含：

- `title`：断言式整句；英文 ≥ 6 词，中文 ≥ 12 个汉字（引擎按“拉丁词 + 汉字数/2”计词），≤ 2 行、不以冒号结尾。
- 一个主视觉：`fig`（代码画图）、`models`（系数图+表）、`paperfig`（论文原图）、`flow`（步骤）、`close`（结论+文献）。
- `notes` / `caption` / `note`：完整句子；英文每块 ≥ 5 词，中文 ≥ 10 字。
- `"say"`：讲稿（可选，按 N 显示）。
- 点击顺序：元素加 `"at": n`；柱图可加 `gap`（差值尺寸线）与 `sig`（检验括线），各自带 `"at"`。

一页一证据；讲不完就拆页。标题不能比证据说得更满。

## 4. 构建、lint、目检

```bash
# 构建选定风格
python <LIB>/engine/build.py <项目> --styles seal

# 不确定风格：先出 17 风格画廊，在自己的内容上比
python <LIB>/engine/build.py <项目> --open gallery

# lint：必须全过；失败改 deck.json，不改 engine/CSS
python <LIB>/engine/lint.py <项目>

# 渲染：终态 contact sheet + 每次点击 + PDF
python <LIB>/engine/render.py <项目> seal
```

**必须亲眼看** `out/sheets/<slug>.png` 与 `out/steps/<slug>.png`，只修一轮：空半边、图太小、点击后没内容、标题换行难看、页脚缺失。

`<LIB>` 本机为：`~/.qoder-cn/skills/academic_niceslides`（`.workbuddy` / `.agents` 下也有同副本）。

## 5. 导出

```bash
# PDF（每次点击一页）+ 带讲稿的讲义
python <LIB>/engine/render.py <项目> seal --handout

# PowerPoint：文字原生可编辑；图表/原图是图片；逐步呈现是原生点击动画
python <LIB>/engine/export_pptx.py <项目> --style seal
# 若不想用动画，改成每次点击一张：
python <LIB>/engine/export_pptx.py <项目> --style seal --pages
```

PPTX 打开前先安装 `out/fonts/` 里的字体，否则会被替换。PPTX 是单向出口，改了回不到 `deck.json`。

## 6. 终审（跨工具也适用）

用 `rules/academic-slides.md` 的 A1–A12 逐条过；再用 `rules/anti-slop.md` 的 Floor 六条查视觉细节。重点：

- 每页标题能不能独立成一句结论？
- 每个数字能不能指到表/页/脚本？
- 论文原图有没有被拉伸/改色/重画？图注有没有写出处？
- 最小字号是否 ≥ 28px（14pt）？有没有第二种字体？
- 标题上方有没有小标签、超大数字、卡片/图标行？
- 每页点击是否 ≤ 4？有没有"点了没东西"？
- 页脚是否有短标题、讲者、邮箱、章节、页码？
- 关掉动画还能看吗？

## 7. 交付后修改

- 用户回传编辑过的 `deck.json`：放回项目 → lint → rebuild；不要用旧版覆盖。
- 用户在 HTML 里按 E 编辑：点任何文字/图表/图原/logo 都有独立工具条；保存为新的自包含 HTML 或导出 `deck.json`。
- "改第 N 页的 X"：改 `deck.json`，不是改 HTML；重建并 lint。

## 8. 本机注意

- Python 用 `python`（3.12）；不要依赖 `python3` 的 WindowsApps 别名。
- 浏览器：引擎已自动搜索 Edge；也可设 `ACADEMIC_NICESLIDES_CHROME` 指向 Chrome/Edge。
- 文本编码：引擎已显式 UTF-8；自写 `analysis.py` 也请用 `encoding="utf-8"`，否则 GBK 下 `−`、`≤` 会写失败。
- 源文件只读：论文 PDF、数据、`examples/resume` 不改；新结果写入新项目目录。
- 不把 `engine/` 或风格 CSS 改成让 lint 通过；lint 失败改 deck。
