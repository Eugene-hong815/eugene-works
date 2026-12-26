# /beautify.redesign <path> — 换主题重做视觉

**目标**：保留全部内容与接线（文本、链接、表单字段、handler、数据），换掉视觉系统（主题 token + 布局）。适合"内容是对的，但很丑"。

## 铁律

**内容与接线是只读的。** 重做前后对照检查：文本、链接 URL、表单字段、事件 handler、数据字段必须逐项一致。视觉可以全换，功能不许坏。

## 步骤（staged）

1. **读 + 锁定不可变项**
   - 完整读取项目，输出"不可变项清单"，逐项记录原文/原链接/原字段
   - 这是 redo 前后的对照基准

2. **一次性问清**（有歧义才问）
   - 风格方向（从 `themes/README.md` 选，或描述感觉）
   - 是否有真实照片/logo/产品截图可用
   - 受众与使用场景
   - 品牌例外（如必须用某个品牌色）

3. **声明 token**
   - 选定主题：把 `themes/themes.css` 对应块复制到项目样式表
   - 或在 `DESIGN.md` 基础上新建 token
   - 先只写 token，不写页面

4. **首屏草稿 + 确认**
   - 只对首屏/第一屏做小样
   - `bash scripts/render.sh <url或html> /tmp/redesign-draft`
   - 把截图给用户看，**确认方向后再铺开**（避免全做完了推翻）

5. **全量实现**
   - 统一版心、间距阶梯、字号层级
   - 真实素材替换占位
   - 动效配额：首屏 1 个主角动画 + 微交互，包 `prefers-reduced-motion`
   - 文案去套话

6. **校验闭环**
   ```bash
   python3 scripts/check.py <path> --theme <主题名>
   bash scripts/render.sh <url或html> /tmp/redesign-final
   ```
   ERROR 必须为 0；渲染截图逐屏看。

7. **fresh context 终审**
   - 用一个**全新的对话上下文**重读成品（避免自己夸自己）
   - 对照 `rules/anti-slop.md` 逐条问：Floor 有没有漏网？有没有记忆点？3 秒能读懂吗？

8. **交付对照表**
   ```markdown
   | 项 | 重做前 | 重做后 | 是否保留 |
   | 文本 | ... | ... | ✅ 一致 |
   | 链接 | ... | ... | ✅ 一致 |
   | ... |
   ```

## 禁止

- 改内容/链接/字段/handler
- 中途混搭第二套 token
- 跳过首屏确认直接全量
- 只看代码不渲染
