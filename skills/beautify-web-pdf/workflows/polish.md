# /beautify.polish <path> — 轻量打磨

**目标**：不动布局和结构，只修排版/间距/对比度/动效细节。适合"已经不错，再精致点"。

## 前置条件

Floor 门禁已过（无紫蓝渐变、占位图、lorem ipsum、对比度不达标等硬伤）。若没过，先跑 `/beautify.audit`，用 `/beautify.redesign`。

## 步骤

1. **读现状**：识别当前用的字体/颜色/间距，判断是否已有 token。
2. **微调 token**（不新增结构）：
   - 对比度不足的 `--text-muted` 调深
   - 行高/字间距微调：`--leading-body` 1.6→1.7
   - 间距阶梯改成非线性
   - 缓动从默认 `ease` 换成 `--ease`
3. **打磨清单**：
   - 标题与正文的字号拉开层级
   - 段落 `orphans/widows`（打印时）
   - 按钮/链接的 hover/focus 状态补全
   - 所有交互补 `prefers-reduced-motion` 降级
   - 图标统一风格（不要混用 emoji 与线性图标）
   - 文案去 AI 套话（`rules/anti-slop.md` F5）
4. **校验 + 渲染**：
   ```bash
   python3 scripts/check.py <path>
   bash scripts/render.sh <url或html> /tmp/polish-render
   ```
5. **交付**：列出改了哪几处 token / 样式，附 before-after 截图。

## 边界

- 不换主题、不改布局、不增删 section。
- 一次只打磨一处维度，改完渲染确认，再改下一处。
