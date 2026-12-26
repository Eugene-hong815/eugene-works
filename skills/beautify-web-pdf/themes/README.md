# 主题库索引（16 套）

`themes.css` 每套都是 `[data-theme="名称"]` 下的完整 token 块。切换只需改 `data-theme`，或把整块复制到项目样式表。

## 选型速查

| 主题 | 类别 | 气质 | 适用场景 |
|---|---|---|---|
| `editorial-ink` | Editorial | 暖白 + 衬线 + 赭石 | 博客、专栏、长文、人文报告 |
| `editorial-magazine` | Editorial | 杂志大标题 + 暗红 | 作品集、封面、时尚/文化 |
| `editorial-serif` | Editorial | 全衬线 + 墨绿 | 学术、文学、正式文稿 |
| `editorial-mono` | Editorial | 等宽 + 硬阴影 | 技术随笔、极客风、简历 |
| `minimal-swiss` | Minimal | 瑞士网格 + 纯黑白蓝 | 企业官网、产品页、作品集 |
| `minimal-soft` | Minimal | 柔和圆角 + 青绿 | SaaS、App 官网、工具页 |
| `minimal-grid` | Minimal | 细网格 + 靛蓝 | 科技产品、Dashboard 落地页 |
| `minimal-mono` | Minimal | 等宽 + 克制蓝 | 开发者工具、文档站 |
| `atmo-night` | Atmospheric | 暗色 + 金 | 高端品牌、活动页、夜览 |
| `atmo-forest` | Atmospheric | 深绿 + 灰绿 | 环保、户外、有机品牌 |
| `atmo-sand` | Atmospheric | 沙色 + 赤陶 | 生活方式、文旅、手作 |
| `atmo-ocean` | Atmospheric | 深蓝 + 冰蓝 | 海洋、科技、金融稳重页 |
| `play-pop` | Playful | 粗描边 + 橙 | 创意 agency、活动、年轻品牌 |
| `play-candy` | Playful | 粉色 + 圆润 | 美妆、母婴、社交 App |
| `play-retro` | Playful | 复古 + 硬阴影 | 咖啡、潮牌、独立产品 |
| `play-sketch` | Playful | 手绘 + 不规则圆角 | 教育、创意工作坊、个人站 |

## Dashboard 另有 4 套

看板 / 工作台 / 仪表盘不要用这里的网页主题，走 `dashboard/tokens.css` 的 `dash-glass` / `dash-clear` / `dash-editorial` / `dash-fitness`：它们在 token 结构上额外定义了玻璃、scrim、深色导航、数据色板等变量。选型见 `dashboard/README.md`。

## 选型原则

1. **内容定风格**：严肃报告选 Editorial/Minimal，情绪品牌选 Atmospheric/Playful。别反过来。
2. **一套到底**：选定后不要中途混搭 token。一致性 > 花哨。
3. **暗色主题慎用于 PDF**：`atmo-night`/`atmo-forest`/`atmo-ocean` 屏幕很酷，但打印耗墨且阅读差。导出 PDF 时 `print.css` 会用 `--print-bg` 覆盖为白底；若客户要求保留暗色，需单独确认。
4. **字体回退**：主题里列了 Google Fonts 名称，离线环境会用后面的系统字体栈回退，不会崩。中文优先保留 `"PingFang SC"` / `"Noto Serif SC"` 等系统回退。
5. **强调色数量**：每套只有 1 个 `--accent`。若确实需要第二色，从同一色阶取，不要引入新色系。

## 自定义主题

复制任一完整块，改名 `[data-theme="你的名字"]`，只改 token 值，不改结构。改完跑 `python3 scripts/check.py <文件> --theme 你的名字` 验证对比度与禁用项。
