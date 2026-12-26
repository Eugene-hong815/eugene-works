# /beautify.pdf <path> — 导出高颜值 PDF

**目标**：把已美化的网页/内容导成排版精良的 PDF。先把网页美化到位，再导出。

## 前置

网页已过 Floor 门禁。难看的内容结构靠打印样式救不了。

## 步骤

1. **引入打印层**
   ```html
   <link rel="stylesheet" href="print.css" media="print">
   ```

2. **选渲染后端**
   | 场景 | 后端 |
   |---|---|
   | 一般报告/网页 | Playwright（Chromium） |
   | 论文/发票/规则文档 | WeasyPrint |
   | 画册/杂志 | Paged.js |

3. **配置 `@page`**
   - 纸张 A4/Letter、横竖、页边距
   - 页眉文字、页码 `counter(page)/counter(pages)`
   - 封面无页眉：`@page :first`

4. **套分页规则**（`print/print.css` 已内置）
   - 标题 `break-after: avoid-page`
   - 图/表/代码块 `break-inside: avoid`
   - 章节 `break-before: page`（封面除外）
   - 表头重复 `thead { display: table-header-group }`
   - 隐藏 nav/button/`.no-print`

5. **字体与颜色**
   - 暗色主题经 `--print-bg` 转白底（省墨）；要保留暗色需删覆盖并确认
   - 确认中文字体在渲染机上可用（WeasyPrint 用系统字体）
   - 背景色需要就保留 `print-color-adjust: exact`

6. **导出**
   ```bash
   # Playwright（render.sh 已包含 A4 PDF 导出）
   bash scripts/render.sh <url或html> /tmp/pdf-export

   # 或 WeasyPrint
   weasyprint input.html output.pdf
   ```

7. **逐页验收**（必须打开 PDF 看，不能只看命令成功）
   - [ ] 第 1 页（封面）正常
   - [ ] 每个跨页处没有切断标题/表格/图片
   - [ ] 页码连续正确
   - [ ] 中文字体无方块/乱码
   - [ ] 链接是否需要显示 URL（学术引用）
   - [ ] 留白在纸面上合理（屏幕的间距转 pt 后可能过空或过挤）

## 常见坑

- 屏幕 `vh` 单位在打印时失效 → 打印样式里改固定高度或 auto
- 固定定位元素 `position:fixed` 每页重复 → 打印时改 `static` 或隐藏
- 背景图不打印 → 加 `print-color-adjust: exact` 或改前景
- 表格超宽溢出 → 打印样式设 `table-layout: fixed; width: 100%`
