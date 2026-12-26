#!/usr/bin/env bash
# Beautify Web & PDF — 渲染比对工具
# 用 Playwright 截图：支持本地 HTML 或 URL，生成 before/after 供肉眼比对
# 依赖: npm i -D playwright && npx playwright install chromium
# 用法: bash scripts/render.sh <URL或HTML路径> <输出目录> [--width 1440,768,375]

set -euo pipefail

TARGET="${1:-}"
OUT="${2:-./render-out}"
WIDTHS="${3:-1440,768,375}"

if [ -z "$TARGET" ]; then
  echo "用法: bash scripts/render.sh <URL或HTML路径> <输出目录> [--width 1440,768,375]" >&2
  exit 2
fi

mkdir -p "$OUT"

# 依赖预检
if ! command -v node >/dev/null 2>&1; then
  echo "错误：未找到 node。渲染比对需要 Node.js。" >&2
  exit 2
fi
if ! node -e "require('playwright')" >/dev/null 2>&1; then
  echo "错误：未安装 playwright。请先运行：npm i -D playwright && npx playwright install chromium" >&2
  exit 2
fi

# 判断是 URL 还是本地文件
case "$TARGET" in
  http://*|https://*) SRC="$TARGET" ;;
  *) SRC="$(python3 -c 'import pathlib,sys; print(pathlib.Path(sys.argv[1]).resolve().as_uri())' "$TARGET")" ;;
esac

echo "目标: $SRC"
echo "输出: $OUT"
echo "宽度: $WIDTHS"

export SRC OUT WIDTHS

node - <<NODE
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const src = process.env.SRC;
  const out = process.env.OUT;
  const widths = process.env.WIDTHS.split(',');
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: parseInt(w), height: 900 }, deviceScaleFactor: 1 });
    await page.goto(src, { waitUntil: 'networkidle', timeout: 30000 });
    await page.screenshot({ path: \`\${out}/screenshot-\${w}.png\`, fullPage: true });
    console.log('截图:', \`\${out}/screenshot-\${w}.png\`);
    await page.close();
  }
  // 导出 PDF（Chromium print CSS 生效）——browser 需在导出后再关闭
  const pdfPage = await browser.newPage();
  await pdfPage.goto(src, { waitUntil: 'networkidle', timeout: 30000 });
  await pdfPage.pdf({ path: \`\${out}/preview.pdf\`, format: 'A4', printBackground: true });
  console.log('PDF 预览:', \`\${out}/preview.pdf\`);
  await pdfPage.close();
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
NODE

echo "完成。人工检查截图与 PDF："
echo "  - 首屏是否占满视口"
echo "  - 375px 宽度是否溢出"
echo "  - 暗色主题打印是否转白底"
echo "  - PDF 分页处是否切断标题/表格"
