# PDF 导出工作流

HTML/CSS 是设计层，`print.css` + 渲染引擎是导出层。两层复用同一套 token。

## 三种渲染后端

| 后端 | 适合 | 命令示例 |
|---|---|---|
| **Playwright**（Chromium） | 最通用、CSS 支持最好、可截图比对 | `bash scripts/render.sh input.html out/` 后用浏览器"打印为 PDF"，或 Playwright `page.pdf()` |
| **WeasyPrint** | 无浏览器依赖、Python 生态、分页强 | `weasyprint input.html output.pdf` |
| **Paged.js** | 杂志/书本级分页、页码、跨页表格 | `pagedjs-cli input.html -o output.pdf` |

选择：一般报告/网页 → Playwright；论文/发票/规则文档 → WeasyPrint；画册/杂志 → Paged.js。

## 使用 print.css

1. 在 HTML 引入：
   ```html
   <link rel="stylesheet" href="print.css" media="print">
   ```
2. 改 `@page` 里的 `REPORT TITLE`、`2026`、页脚格式为你的内容。
3. 暗色主题会自动转白底（`--print-bg`）；如要保留暗色，删掉 `@media print` 里对 `--bg`/`--text` 的覆盖。

## 分页检查清单

- [ ] 标题不与后文分离（`break-after: avoid-page`）
- [ ] 图片/表格/代码块不被切断（`break-inside: avoid`）
- [ ] 每个大章节从新页开始（`break-before: page`），封面除外
- [ ] 表格跨页时表头重复（`thead { display: table-header-group }`）
- [ ] 页眉页脚页码正确（`@page` counter）
- [ ] 链接是否需要显示 URL（学术引用打开 `a::after`）
- [ ] 导航/按钮/交互元素已隐藏（`.no-print`）
- [ ] 中文字体已嵌入（WeasyPrint 需系统装字体；Chromium 一般自动）
- [ ] 背景色是否真的需要打印（`print-color-adjust: exact`）

## 字体嵌入注意

- WeasyPrint 用系统字体，导出前确认机器装有对应中文字体，否则回退可能导致字形变化。
- Chromium/Playwright 需要字体在系统中可用；`@font-face` 网络字体需能访问。

## 与美化主流程的关系

PDF 导出是美化流程的最后一步：**先把网页美化到位（redesign/polish）→ 再导出 PDF**。不要指望打印样式能拯救难看的内容结构。导出后务必打开 PDF 逐页看一遍（尤其第 1 页和跨页处）。
