# Beautify Web & PDF

给 AI 生成的网页、PDF 和 Dashboard "去 AI 味"的 coding agent skill，v1.2。

沉淀自 2026 年主流设计 skill（Hallmark、Impeccable、Taste Skill、shadcn/ui、React Bits 等）的共性方法论：
**主题 token 先行 + 反模式清单 + 确定性校验 + 渲染比对闭环**。

v1.1 新增 **4 套 Dashboard 成体系风格**（含可跑交互与实时 demo 画廊），以及 **9 个 PPT Skill 的选型清单**。
v1.2 新增 **学术幻灯片优先标准**：学术报告（答辩/组会/会议/课程汇报）首选 `academic_niceslides`，本包提供 `rules/academic-slides.md`（A1–A12 跨工具验收）与 `workflows/academic-deck.md`（从论文到 deck 的完整流程）。商业 PPT 仍走 9 个备选。

## 先读哪个

| 你想做 | 打开 |
|---|---|
| 看板 / 工作台 / 仪表盘 | `START-HERE.md` → `dashboard/` |
| 美化页面、重做视觉、导 PDF | 本文件的"用法" |
| 学术 PPT（答辩 / 组会 / 会议 / 课程汇报） | `workflows/academic-deck.md` → `rules/academic-slides.md` |
| 商业 PPT，不知道装哪个 skill | `ppt/README.md` |

四风格预览：直接用浏览器打开 `dashboard/demo/index.html`。

## 安装

Skill 就是一个带 `SKILL.md` 的目录。复制整个 `beautify-web-pdf/` 到对应平台：

| 平台 | 目标路径 | 调用方式 |
|---|---|---|
| Claude Code | `~/.claude/skills/beautify-web-pdf/` | `/beautify.dashboard` |
| Cursor | `<项目>/.cursor/skills/beautify-web-pdf/` | 在对话中引用 skill |
| Codex CLI | `~/.codex/skills/beautify-web-pdf/` | `$beautify.dashboard` |
| WorkBuddy | `~/.workbuddy/skills/beautify-web-pdf/` | 对话中提及 |
| 豆老师 | 工作任务 → 本地电脑 → 让它把本目录放进技能库 | 对话中提及 |

Git Bash 示例：

```bash
cp -r beautify-web-pdf ~/.workbuddy/skills/
```

安装后重启 agent，让它读取 `SKILL.md` 即可。

## 依赖

- 静态校验 `check.py`：Python 3.9+，仅标准库，无需安装。
- 渲染比对 `render.sh`：Playwright（`npx playwright install chromium`）或 Python 版。
- 没装 Playwright 也能用：用浏览器手动打开，或 Edge/Chrome headless 截图：

```bash
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
  --headless=new --window-size=1440,900 \
  --screenshot=out.png "file:///绝对路径/dashboard/demo/01-glass-collab.html"
```

## 用法

五种命令，按改动强度递增：

```
/beautify.dashboard <01-04> <path>   做 Dashboard（选风格 → token → 骨架 → 交互）
/beautify.audit <path>               只读体检，不改文件，输出问题清单
/beautify.polish <path>              轻量打磨，不动布局
/beautify.redesign <path>            换主题重做视觉，保留内容与接线
/beautify.pdf <path>                 套用打印模板导出高颜值 PDF
```

不带命令直接说需求也行："做一个项目协作看板""这页面太 AI 味了，重做一下""把这个报告导成好看的 PDF"。

## Dashboard 四风格

| # | 风格 | 一句话 | 交互 |
|---|---|---|---|
| 01 | 通透协作型 | 照片 + 毛玻璃 + 彩色时间轴 | 进度筛选，再点恢复 |
| 02 | 清透分析型 | 三栏、大数字、细线图、留白 | 月度/季度同步切换 |
| 03 | 编辑分栏型 | 杂志大标题 + 渐变详情面板 | 点页数 → 柱高亮 + 右栏联动 |
| 04 | 暖色运动风 | 大图 + 珊瑚橙 + 圆角卡片 | 弹层记录饮水 → 五处同步 |

每套都有：token（`dashboard/tokens.css`）、规格文档（`dashboard/styles/0X-*.md`）、可跑 demo（`dashboard/demo/`）、提示词（`dashboard/prompts.md`）。

## 目录结构

```
beautify-web-pdf/
├── START-HERE.md              总入口：4 风格 / 5 选项 / 开场话术
├── SKILL.md                   命令 + 铁律 + 标准流程
├── DESIGN.md                  token 声明规范（含数据色板）
├── dashboard/
│   ├── README.md              风格索引 + 选项矩阵 + 组合规则 + 状态机模板
│   ├── tokens.css             4 套 dashboard token
│   ├── patterns.css           共享结构件
│   ├── prompts.md             UI 设计段 × 交互术语段提示词
│   ├── allowlist.txt          静态校验白名单
│   ├── styles/01…04.md        每套的栅格 / 组件规格 / 状态机 / 验收单
│   └── demo/
│       ├── index.html         四风格画廊（iframe 实时缩略图）
│       └── 01…04.html         完整可跑页面
├── themes/                    16 套通用网页主题
├── rules/anti-slop.md         反 AI 味清单 + Dashboard 规则 D1–D8
├── rules/academic-slides.md   学术幻灯片优先标准 A1–A12（首选 academic_niceslides）
├── print/                     PDF 导出模板
├── workflows/                 dashboard / audit / polish / redesign / export-pdf / academic-deck
├── ppt/README.md              学术首选 academic_niceslides + 9 个商业备选
└── scripts/                   check.py / render.sh
```

## 设计哲学

1. AI 不缺审美知识，缺的是**约束**。把"做得高级"拆成可命名、可检查的步骤。
2. 能用规则判定的（对比度、字号、禁用词、断点）交给脚本；创造力留给模型。
3. 主题成套化，不让模型每次自由发挥——一致性比花哨更重要。
4. 真实渲染 > 看代码。截图比对是最后一道关。
5. 交互不是装饰：每个交互都要有默认态、恢复路径和可访问性状态。

## 许可

MIT。可自由修改、商用。主题 CSS 可商用；若内嵌到对外产品请自行替换示例文案与图片。
Demo 中的照片来自 Unsplash，仅作演示，商用请替换为自有素材。
