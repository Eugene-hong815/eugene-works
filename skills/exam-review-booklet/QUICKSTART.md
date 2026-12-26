# exam-review-booklet v1.3.1 快速上手

5 分钟把一学期材料变成一整套可测、可回访、可验收的复习成品。

## 1. 先选要做什么

| 你现在的情况 | 先做这个 | 再做 |
|---|---|---|
| 只有课件/范围，想系统复习 | `closed`（全 PPT 详解）或 `brief`（每章一页） | `recite` → 无答案自测 |
| 想合书背诵 | `recite`（10–15 页） | 默写清单 / `flashcards` |
| 作业/习题带答案 | `exercises` + `exercises-blank` | 错题进 `errors` |
| 想模考/押题型 | `predict` + `predict-blank` | 错题进 `errors` |
| 明天/马上考试 | `sprint`（≤4 页）+ `errors` | 考前只看这两本 |
| 开卷考试 | `open`（30–40 页双栏） | 关键词索引 |
| 现成试卷按题重答 | `exam`（3–6 页卷面） | — |
| 老师逐条范围原文 | `scope`（黑白卷面） | — |
| 计算/案例不熟 | `examples` | `exercises-blank` |

## 2. 检查环境

```bash
PYTHONUTF8=1 python scripts/examctl.py doctor
```

需要：Python ≥3.10、PyMuPDF、PyYAML、NumPy、XeLaTeX（MiKTeX，含 ctex/Noto CJK 字体）。LibreOffice 只在处理旧版 `.ppt` 或渲染待核页时需要。

## 3. 建项目

```bash
# 单册
python scripts/examctl.py init --dir "./workspace/示例课程-20261226" --course "示例课程" --modes sprint

# 多册（各形态一个子目录，共用蓝图）
python scripts/examctl.py init --dir "./workspace/示例课程-20261226" --course "示例课程" --modes closed,brief,recite,sprint,exercises,errors,flashcards
```

`init` 生成 `project.yaml`、`blueprint.tsv`、子目录与清单模板；不会覆盖已有 `content.tex`。重复运行多形态 `init` 时只增补新形态并保留已有子项目；单形态项目根目录不能直接改成多形态或切换形态。

## 4. 填蓝图（单一考点主数据）

打开 `blueprint.tsv`，一知识点一行：

```tsv
id	chapter	topic	tier	evidence	exam_signal	key_terms	misconception	outputs	source_loc
1	3	常设机构判定	must	Explicit	老师串讲明确要求	常设机构|固定营业场所	时间标准与代理人标准混用	sprint,recite,exercises	PPT 第3章
```

- `tier`：`must/understand/basic`（必背/理解/了解）
- `evidence`：`Explicit/Observed/Inferred`
- `outputs`：哪些册子要覆盖它；`key_terms` 用 `|` 分隔
- 不写“必考/高频/押题”

校验并生成路线：

```bash
python scripts/examctl.py blueprint validate --file "./workspace/示例课程-20261226/blueprint.tsv"
python scripts/examctl.py blueprint outline --file "./workspace/示例课程-20261226/blueprint.tsv" --course "示例课程" --out "./workspace/示例课程-20261226/outline.md"
```

## 5. 写内容 → 检查 → 构建

以冲刺册为例：

1. 在 `sprint/source/content.tex` 写正文（可复制 `examples/sprint-sample.tex` 改写）。
2. 构建前检查：`examctl lint --dir "<项目>/sprint"`
3. 编译：`examctl build --dir "<项目>/sprint" --template sprint --course "示例课程"`
4. 看 `verify_report.txt` 末行须为 `OVERALL PASS`；PDF 在子目录根，`source/main.pdf` 仅调试用。
5. 渲染新页目视后，把 `delivery.json` 的 `visual_review` 改为 `spot-checked`/`checked`。章节标题默认不自动编号，按中文习惯手写“一、”“第 3 章”“作业一”。
6. 验收：`examctl accept --dir "<项目>/sprint"`（严格模式加 `--require-human`）。

习题/预测额外：

```bash
# 写内容时每题用 \qitem + \ans，预测题加 AI 自编预测题；同步 questions.tsv
examctl lint --dir "<项目>"
examctl sync-blank --dir "<项目>"      # 答案版 content.tex/questions.tsv → 空版
examctl build-all --dir "<项目>"       # 编译全部已写内容形态
examctl accept-all --dir "<项目>"      # 验收全部已构建形态
```

## 6. 错题与闪卡

- 错题：用 `examples/errors-sample.tex` 的 `\erritem...\erritemend` 结构写 `errors/source/content.tex`；按 `1/3/7/14 天 + 考前` 回访。
- 闪卡：填 `cards.tsv`，运行

```bash
python scripts/examctl.py flashcards --input "<项目>/flashcards/cards.tsv" --out "<项目>/flashcards" --course "示例课程" --deck "示例课程::期末"
python scripts/examctl.py build --dir "<项目>/flashcards" --template cards --course "示例课程"
```

得到 `flashcards_anki.tsv`（导入 Anki Basic）与可打印卡片 PDF。

## 7. 同科多资料原子化与横纵对比（v1.3）

已有 `atoms.tsv` / `blocks.tsv` 后，可把同一学科的不同资料（课件、真题、范围、笔记）逐层对齐，生成章内/跨章/跨资料的对比块候选：

```bash
python scripts/examctl.py crossmap \
  --atoms "<项目>/raw_out/atoms/atoms.tsv" \
  --blocks "<项目>/raw_out/blocks/blocks.tsv" \
  --slide-blocks "<项目>/raw_out/blocks/slide_blocks.tsv" \
  --materials materials.tsv --structure structure.tsv --blueprint blueprint.tsv \
  --subject "示例学科" --out "<项目>/crossmap"
```

- `materials.tsv` 登记同科资料（`material_id/subject/match/title/role/priority/note`）；`match` 可写 `|` 多候选。
- `structure.tsv` 手工指定 `material_id/start_slide/start_block/chapter/section`；未提供时按“第X章/专题/模块”“一、/1.1”自动推断，章节/节置信度为 `low/medium` 时会警告。
- 输出 `materials_map.tsv`、`chapter_blocks.tsv`、`atom_places.tsv`、`compare_blocks.tsv`（横向：跨资料/章内板块/跨章板块；纵向：章内递进/跨章递进）、`compare_items.tsv`、`compare_matrix.tsv`、`compare_summary.json`、`compare_report.txt`。
- 对比块与冲突候选（`conflict_flag=1`）只报同单位数字差异，必须回原页核对；不判定必考。完整规则见 `references/28_资料原子化与横纵对比.md`。
- `pipeline.py` 默认在 `blockify` 后追加 `crossmap` 阶段，也可加 `--materials/--structure/--blueprint` 一起跑；`--no-crossmap` 可跳过。

## 8. 一键批处理与进度

```bash
examctl sync-blank --dir "./workspace/示例课程-20261226"   # 双版本同步
examctl build-all --dir "./workspace/示例课程-20261226"
examctl accept-all --dir "./workspace/示例课程-20261226"
examctl audit --dir "./workspace/示例课程-20261226"          # 整项目审计：覆盖、新鲜度、双版本同步
```

单册仍可用 `examctl build/accept --dir "<册目录>"`；`status` 看全套进度与构建/验收新鲜度。

## 9. 看进度

```bash
python scripts/examctl.py status --dir "./workspace/示例课程-20261226"
```

显示每个形态：蓝图、清单、正文、流水线、构建新鲜度（源稿=当前/已过期）、目视与验收状态（当前/已过期/旧版）。

`examctl audit --dir "<项目根>"` 出整项目矩阵：每个形态状态、蓝图覆盖、PDF 与 sha256、验收是否对应当前源稿、答案版/空版是否同步；有 error 退出 1，可加 `--json` 或 `--out audit.txt`。

## 10. 常见错误

- **不要**把答案写进 `exercises-blank` 的独立模板；两目录共用同一份正文（用 `examctl sync-blank` 同步），靠 `review-exercises-blank.tex` 自动丢弃。
- **不要**在无答案版标题/说明里写“答案与解析/参考答案/遮住答案/对照解析”；共享标题用 `\qaheadvar{主}{答案版副标题}{无答案版副标题}`，用法说明用 `\qanotevar{答案版说明}{空版说明}`。
- **不要**用缩小字号压页数；先删重复、合并表格。
- **不要**把机检 PASS 写成“全部已校对”；未目视就保持 `visual_review=not-run`。
- 排错表见 `references/25_统一CLI与快速上手.md` 第 9 节，完整规则见 `SKILL.md`。
