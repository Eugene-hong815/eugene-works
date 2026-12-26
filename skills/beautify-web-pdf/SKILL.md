---
name: beautify-web-pdf
description: 给 AI 生成的网页、PDF 和 Dashboard 去 AI 味、做高端视觉。含 4 套 Dashboard 成体系风格（通透玻璃 / 清透分析 / 编辑分栏 / 暖色运动，均带可跑交互与 demo）、16 套网页主题、反模式门禁与确定性校验。用于看板/工作台/仪表盘、落地页、报告、海报式网页、PDF 导出的设计与重做。当用户说"美化这个页面/报告/PDF""做个 Dashboard/工作台""去 AI 味""重新设计""导出好看的 PDF""make it beautiful"时触发。做 PPT 时：学术报告（答辩/组会/会议/课程汇报）首选已装的 academic_niceslides，按 workflows/academic-deck.md 与 rules/academic-slides.md；商业汇报再看 ppt/README.md 备选。
license: MIT
version: 1.2.0
---

# Beautify Web & PDF

让 AI 生成的界面从"能看"变成"高级"。核心不是天赋，是流程。

**第一次用先读 `START-HERE.md`**：四种 Dashboard 风格、五个选项、可复制的开场话术。

## 铁律（不可跳过）

1. **先 token 后代码**：任何视觉改动前，先确认/声明设计 token（见 `DESIGN.md`）。禁止直接堆 CSS。
2. **先读再改**：先完整读取目标项目的现有结构、内容、组件、脚本，记录不可变项（文本、链接、表单字段、事件 handler、数据）。
3. **真实素材优先**：真实照片 > CSS 假图；真实 logo > 占位符；真实数字 > lorem ipsum。示例数据必须标 `data-demo`。
4. **生成→渲染→比对闭环**：写完必须真实渲染看结果，不许只看代码就宣布完成。
5. **先问一次**：开工前若有歧义（风格编号/密度/配色/受众），一次性问清，不多轮打断。
6. **Dashboard 不混搭**：四套风格各自一套 token，选定后不中途混第二套。

## 命令

| 命令 | 作用 | 工作流文件 |
|---|---|---|
| `/beautify.dashboard <风格 01-04> <path>` | 做 Dashboard：选风格 → 声明 token → 骨架 → 组件 → 交互状态机 | `workflows/dashboard.md` |
| `/beautify.audit <path>` | 只读体检：列出现存 AI 味问题和改动优先级，不改文件 | `workflows/audit.md` |
| `/beautify.polish <path>` | 轻量打磨：不动布局，只修排版/间距/对比度/动效细节 | `workflows/polish.md` |
| `/beautify.redesign <path>` | 重做视觉：保留内容与接线，换主题 token 与布局系统 | `workflows/redesign.md` |
| `/beautify.pdf <path>` | 导出高颜值 PDF：套用 print 模板、分页/页眉页脚规则 | `workflows/export-pdf.md` |

## PPT / 学术报告（优先路由）

- **学术类**（论文答辩、组会、会议/seminar、课程汇报）：**首选 `academic_niceslides`**（本机已装），不要用本包的网页模板硬做，也不要先翻 9 个商业 PPT skill。
  - 全程：`workflows/academic-deck.md`
  - 验收：`rules/academic-slides.md`（A1–A12）
  - 引擎入口：`~/.qoder-cn/skills/academic_niceslides\SKILL.md`
- **商业类**（路演、产品发布、国企机关汇报、作品集）：看 `ppt/README.md` 的 9 个备选；出图后用 `rules/anti-slop.md` 终审。
- 两类不要混用版式规则；学术 deck 的数字与结构由引擎 lint 守，视觉细节由本包守。

## 标准流程（staged workflow）

```
0. 选   → Dashboard 先看 demo/index.html，四种风格选一个编号
1. 读   → 读取目标文件/项目，列出不可变项清单；读对应 styles/0X.md
2. 问   → 一次性确认密度/配色/交互深度/输出（有歧义才问）
3. 选   → 从 themes/ 或 dashboard/tokens.css 选一套 token，不写页面先写 token
4. 草稿 → 只对首屏/第一屏做小样，渲染给人看，确认方向
5. 全量 → 确认后铺开到全部页面/章节
6. 交互 → 按 styles/0X.md 的状态机实现，每个交互都要有恢复路径
7. 校验 → 跑 scripts/check.py（静态）+ 真渲染截图比对（320/768/1440）
8. 终审 → 用 fresh context 复查反模式清单，逐项过 gate
```

## 反 AI 味门禁

三档，从低到高：

- **Floor**（必过）：无禁用字体、无紫蓝渐变、无灰底灰字、无嵌套卡片、无占位图、对比度达标、移动端 320px 不溢出。
- **Reflex**（应过）：版心统一、字号层级清晰、留白有节奏、动效有配额且尊重 `prefers-reduced-motion`、真实素材。
- **Finish**（加分）：有记忆点（一处不落俗套的排版或动效）、文案不是 AI 套话、首屏信息层级一眼可读。

Dashboard 另加 D1–D8（一屏一个主角、玻璃 ≤4 块、数据色板 ≤4 且有图例、图表 0 基线、每个交互可恢复、深色导航不等于暗色主题…）。完整清单见 `rules/anti-slop.md`。

## 校验脚本

```bash
# 静态检查：反模式 + WCAG 对比度 + 响应式
python3 scripts/check.py <目标文件或目录> --theme <主题名>

# Dashboard 用白名单跳过"主题库多强调色"的误报
python3 scripts/check.py dashboard/demo --allowlist dashboard/allowlist.txt

# 渲染截图：需 Playwright，生成 before/after 供肉眼比对
bash scripts/render.sh <URL 或 HTML 路径> <输出目录>
```

脚本只负责"能用规则查的"，创造力留给你。脚本不通过 = 不许进入下一步。

## 资源索引

- `START-HERE.md`：总入口（4 风格 / 5 选项 / 开场话术）
- `DESIGN.md`：token 声明规范（含数据色板）
- `dashboard/`：四套 Dashboard（`tokens.css` / `patterns.css` / `prompts.md` / `styles/` / 可跑 demo）
- `themes/`：16 套网页主题（Editorial / Minimal / Atmospheric / Playful 各 4 套）
- `rules/anti-slop.md`：反模式清单 + 品牌白名单 + Dashboard 规则 D1–D8
- `rules/academic-slides.md`：学术幻灯片优先标准 A1–A12（跨工具验收）
- `print/`：PDF 导出模板（`@page`、分页、页眉页脚）
- `workflows/`：命令对应的详细步骤
- `workflows/academic-deck.md`：从论文到学术 deck 的完整流程（首选 academic_niceslides）
- `ppt/README.md`：学术首选 academic_niceslides + 9 个商业 PPT 备选
- `scripts/`：静态校验与渲染工具

## 多平台适配

- Claude Code：放到 `~/.claude/skills/beautify-web-pdf/`，用 `/beautify.dashboard` 等命令调用
- Cursor：放到 `.cursor/skills/beautify-web-pdf/`
- Codex CLI：放到 `~/.codex/skills/beautify-web-pdf/`，用 `$beautify.dashboard`
- WorkBuddy：放到 `~/.workbuddy/skills/beautify-web-pdf/`
- 豆老师：工作任务 → 本地电脑 → 让它把本目录放进技能库

详见 `README.md`。
