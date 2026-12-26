# 全站视觉统一标准（2026-12-11）

配套工具：`scripts/visual_sweep.py`（36 条路由 × 多宽度 × 双主题机械扫描）。
本文只写**能判定的规则**和**已核实的例外**，不写审美偏好。

## 1. 扫描九项与当前实况

| 码 | 检查 | 首轮 | 修正探针后 | 说明 |
|---|---|---|---|---|
| O1 | 横向溢出 | 0 | 0 | 36 路由全清 |
| O2 | 字号 < 11px | 0 | 0 | 11px 下限已在 token 层锁住 |
| O3 | 触控目标过小 | 112 | 112 | 见 §3，绝大多数是合规例外 |
| O4 | 对比度不达 AA | 1265 | **4 → 0** | 全是探针误报，见 §2 |
| O5 | 元素重叠 | 4 | 4 | 全是 stretched-link，见 §3 |
| O6 | 文字被裁切 | 0 | 0 | — |
| O7 | 跑出视口 | 38 | 2 | 36 个是 skip-link |
| O8 | 空面板 | 0 | 0 | — |
| O9 | 图片缺显式尺寸 | 1 | 1 | 二维码，CSS 已给宽高，优先级低 |

## 2. 探针踩过的两个坑（写在这里防止重犯）

1. **`color(srgb r g b / a)` 不是 `rgb()`**。侧栏背景是这种记法，分量是 0–1 浮点。
   按 0–255 读会把整站背景算成近黑，于是把大量正常文字报成 `cr≈1.12`。
   首轮 1265 处「对比度不达标」全部由此产生。**修探针前不要改配色。**
2. **半透明背景必须沿祖先链合成**。`rgba(…,0.8)` 直接当实色会让读数偏低。
   另外 `background-image` / 渐变无法用纯色近似——倒计时卡的近白文字压在深色渐变上，
   探针按白底算出 1.12，属已知误报，剩余 4 处全部来自这个组件。

## 3. 已核实的合规例外（不要再当 bug 修）

- **行内链接**（`a.ln-src`、`a.fx-rule-src`、`a.tiny`、正文里的 `a`）：
  WCAG 2.2 SC 2.5.8 明确豁免「在句子中、尺寸由非目标文字的行高决定」的行内目标。
  强行撑到 24px 会打断正文节奏。
- **stretched-link**（`.essay-board-hit`）：`position:absolute; inset:0` 的空锚点 + `aria-label`，
  整卡可点。与兄弟 `<div>` 100% 重叠是该模式的定义，不是缺陷。
- **skip-link**（`a.skip-link`）：刻意移出视口的键盘入口。

## 4. 已经落到代码的统一规则

| 规则 | 落点 | 闸口 |
|---|---|---|
| 度量数字走拉丁/等宽栈，不依赖 CJK 字体的 `tnum` | `.ln-at` 用 `--mono` | 69 号闸改为实测 1/8/0 渲染宽度（computed style 只证明解析成功） |
| 中文正文行高 ≥1.7 | `.sense-cn` 1.7、`.example-cn` 1.75、`.task-sentence-cn` 1.75 | typo 闸，量不到样本即红 |
| 衬线栈带简体衬线回退 | `--serif` 接 `Songti SC / Source Han Serif SC / Noto Serif CJK SC / STSong / SimSun` | typo 闸 |
| 音标不吃连字、不走衬线 | `.ipa-line` → `--sans` + `font-variant-ligatures:none` | typo 闸 |
| 标题层级靠字号也靠留白 | `.ln-page .ln-sec > .section-title { margin-bottom:9px }` | 肉眼 |
| 口径标签只标例外 | 时间轴 8/10 行是同一口径时不逐行重复 | ln 闸 |

## 5. 尚未做（需要肉眼逐页比，不适合机器判）

按 `docs/visual-audit-2026-12.md` 的 B8-2/B8-3，仍然待做的是**审美层**而非缺陷层：

- **W2 字重收敛**：站内 11 档 `font-weight`（520/550/560/620/650/660/680）+ `font-synthesis:none`。
  安卓 Noto Sans CJK 中文只有 400/700，中间档在手机上整体塌平。收成 400/600/700 三档，
  层级改由字号与色阶承载。**牵动全站版式，必须逐页比对。**
- **W6 掌握度编码**：现在用三个色相（olive/brown/rust）区分熟悉/模糊/不认识，
  绿色盲下趋同为土黄。改法有两个——同色相三级明度阶梯，或按调研建议改成
  **信息量渐隐**（已掌握词把释义视觉弱化但条目保留，DOM 留全文给读屏与打印）。
- **W8 英文 eyebrow**：`.eyebrow`、`.wm-card-kicker`、`.extra-block h4` 这类
  「EXAM FACTS · REVIEW」标签无信息量，是截图里最响的 AI-UI 特征，换中文小标。
- **W10 今日页同构卡片阵**：五张等宽圆角卡（tag + 大数字 + 箭头 + 进入X），
  改成有主次的有序任务列表。

## 6. 复跑方式

```
python scripts/build_dist.py && python -m http.server 8931 --bind 127.0.0.1 &
python scripts/visual_sweep.py --widths 1366,390 --themes light,dark
```
