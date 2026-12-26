# 25 统一 CLI 与快速上手（v1.3.1）

> 目标：不背命令也能从材料走到验收。日常入口是 `scripts/examctl.py`；旧的单脚本仍可用。

## 1. 环境检查

```bash
PYTHONUTF8=1 python scripts/examctl.py doctor
```

检查 Python ≥3.10、`yaml`/`fitz`/`numpy`（必需）、`PIL`/`pptx`（建议）、`xelatex`、模板数、`profile.yaml` 版本；LibreOffice 缺失只警告（只影响旧版 `.ppt` 与渲染）。`build_pdf.py` 取 XeLaTeX 的顺序为环境变量 `XELATEX` → PATH → 常见安装路径。

## 2. 初始化项目

单形态：

```bash
python scripts/examctl.py init --dir "./workspace/示例课程-20261226" --course "示例课程" --modes sprint
```

多形态母项目（每个形态一个子目录，共用母项目 `blueprint.tsv`）：

```bash
python scripts/examctl.py init --dir "./workspace/示例课程-20261226" --course "示例课程" --modes closed,brief,sprint,exercises,exercises-blank,errors,flashcards
```

生成：

- `project.yaml`：课程、日期、形态、模板、蓝图位置。
- `blueprint.tsv`：学习蓝图（表头 + 使用说明注释）。
- `<形态>/source/figures/`、`<形态>/project.yaml`。
- 清单模板：`questions.tsv`（习题/预测）、`cards.tsv`（闪卡）。

`init` 不生成正文，避免把占位页误交付；已有文件不覆盖，`--force` 只重置配置与空白模板，不动 `content.tex`。

重复运行：多形态母项目再次 `init` 时合并 `modes`，保留原课程、日期与已有子项目元数据，只给新形态建目录；单形态项目根（`source/` 在根目录）拒绝直接改多形态或切换形态，需另建项目，避免覆盖现有正文。

## 3. 学习蓝图

```bash
python scripts/examctl.py blueprint validate --file "./workspace/示例课程-20261226/blueprint.tsv"
python scripts/examctl.py blueprint outline --file "./workspace/示例课程-20261226/blueprint.tsv" --course "示例课程" --out "./workspace/示例课程-20261226/outline.md"
python scripts/examctl.py blueprint check --file "./workspace/示例课程-20261226/blueprint.tsv" --tex-dir "./workspace/示例课程-20261226/sprint/source" --mode sprint
```

列定义与比例见 `24_学习闭环与设计系统.md`。先填蓝图，再写各册；每写一章可先跑 `lint` 看覆盖缺口。

## 4. 构建前检查（lint）

```bash
python scripts/examctl.py lint --dir "./workspace/示例课程-20261226/sprint"
```

汇总：

- `scan_text`：直引号、禁用词、长破折号、硬编码页码；考场版模式额外查禁忌。
- `answer_lint`（习题/预测）：`\qitem` 编号/题干/`\ans`、选择题字母、简答 ≤5 点、预测题标 `AI 自编预测题`、答案标签提示；选择题缺解析/理由给警告。
- `blueprint`：按本册模板自动匹配形态，检查 `key_terms` 命中；未放蓝图时只提示不失败；跨条目共用关键词给警告。

## 5. 构建

```bash
python scripts/examctl.py build --dir "./workspace/示例课程-20261226/sprint" --template sprint --course "示例课程"
python scripts/examctl.py build --dir "./workspace/示例课程-20261226/exercises" --template exercises --course "示例课程"
python scripts/examctl.py build --dir "./workspace/示例课程-20261226/exercises-blank" --template exercises-blank --course "示例课程"
```

`examctl build` 把参数原样交给 `build_pdf.py`。模板值：`recite/closed/brief/sprint/open/open-loose/scope/examples/exam/exercises/exercises-blank/predict/predict-blank/errors/cards`。无答案版自动跑 `--blank`；所有模板自动跑 `--design`（`cards/exam/scope` 不要求书签）。

双版本正文同步（把答案版 `content.tex` 与 `questions.tsv` 复制到空版目录）：

```bash
python scripts/examctl.py sync-blank --dir "./workspace/示例课程-20261226" --dry-run
python scripts/examctl.py sync-blank --dir "./workspace/示例课程-20261226" --pair exercises
```

多形态一次构建全部已写内容的形态（未写 `content.tex` 的子目录自动跳过）：

```bash
python scripts/examctl.py build-all --dir "./workspace/示例课程-20261226"
python scripts/examctl.py build-all --dir "./workspace/示例课程-20261226" --dry-run
```

## 6. 一键验收

```bash
python scripts/examctl.py accept --dir "./workspace/示例课程-20261226/exercises"
python scripts/examctl.py accept --dir "./workspace/示例课程-20261226/exercises-blank" --require-human
python scripts/examctl.py accept --dir "./workspace/示例课程-20261226/sprint" --pipeline-dir "./workspace/示例课程-20261226/pipeline_out"
```

`accept.py` 汇总检查项：

| 检查 | 何时运行 | 失败条件 |
|---|---|---|
| `pipeline` / `source_integrity` | 给 `--pipeline-dir` | manifest failed、阶段失败、源材料改动/缺失/新增 |
| `scan_text` | 总是 | 直引号/禁用词/长破折号/硬编码页码；exam 额外禁忌 |
| `answer_lint` | 习题/预测四形态 | 结构错误、简答 >5 点、预测缺 AI 标签、单选多字母 |
| `blueprint` | 项目/母项目有 `blueprint.tsv` 且形态适用 | 蓝图校验失败或 `key_terms` 未命中 |
| `coverage` | scope/exam/习题预测清单存在 | 未覆盖、status 非 done、总分/题数不符 |
| `verify_pdf` | 有 PDF | 页数/A4/字体/直引号/孤立标题/墨量/黑白/无答案泄漏/元数据/书签 |
| `delivery` | 有 `delivery.json` | sha256、source 指纹、pages、machine_checks、verify_report 不一致 |
| `number_audit` | 有 `--raw` 或 `--pipeline-dir` 的 raw | 数字未回源且未入允许表 |

加 `--require-human` 时 `visual_review=not-run` 判失败；否则只警告，不把未做写进结论。`accept` 同时把 `verify_pdf` 的元数据/设计警告与 `blueprint` 校验警告写入顶层 warnings，警告不是 PASS 结论，仍需逐项处理。`acceptance.json` 现写入当前 `source_fingerprint`，供 `audit` 判定验收是否仍对应当前源稿。

批量验收所有已构建形态（有 `delivery.json` 的子目录）：

```bash
python scripts/examctl.py accept-all --dir "./workspace/示例课程-20261226"
python scripts/examctl.py accept-all --dir "./workspace/示例课程-20261226" --require-human
```

## 7. 状态面板与整项目审计

```bash
python scripts/examctl.py status --dir "./workspace/示例课程-20261226"
python scripts/examctl.py audit --dir "./workspace/示例课程-20261226"
python scripts/examctl.py audit --dir "./workspace/示例课程-20261226" --json --out audit.txt
```

`status` 显示每个形态：蓝图条数与是否通过、清单条数、`content.tex` 是否已写、pipeline 阶段、delivery 页数/目视状态/sha 前缀及**源稿=当前/已过期**、acceptance 结果及**当前/已过期/旧版验收**。母项目自动列出所有子目录。

`audit`（`project_audit.py`）是整项目体检：逐形态状态（`todo` 未写 / `draft` 待构建 / `needs-build` 需重建 / `needs-accept` 待验收 / `accepted` 已验收）、蓝图覆盖 `covered/total`、`delivery.json` 的 PDF 存在与 sha256、`source_fingerprint` 新鲜度、验收记录新鲜度、人工验收待办；并检查 `exercises↔exercises-blank`、`predict↔predict-blank` 的 `content.tex` 与 `questions.tsv` 是否同步。error 退出 1；warning 不阻断但须处理；`--json` 给结构化结果，`--out` 写文本。

## 8. 闪卡与调研辅助

```bash
# cards.tsv（front/back/tags/source）→ Anki TSV + 可打印卡片 source/content.tex
python scripts/examctl.py flashcards --input cards.tsv --out "./workspace/示例课程-20261226/flashcards" --course "示例课程" --deck "示例课程::期末"
python scripts/examctl.py build --dir "./workspace/示例课程-20261226/flashcards" --template cards --course "示例课程"
```

## 9. 排错

| 现象 | 处理 |
|---|---|
| `找不到 xelatex` | 安装 MiKTeX，或把 `xelatex.exe` 所在目录加入 PATH；`doctor` 看路径 |
| 缺 `fitz` | `pip install pymupdf` |
| `PDF 元数据缺少标题` | 检查 `main.tex` 是否有 `\setcourse{课程}{模式}`；不要删除 `review-common.sty` |
| `多页册 PDF 书签不足` | 给正文加 `\section`，`brief` 用 `\bchapter`；卡片/考场/范围版已豁免 |
| 退出码 1 且未复制交付 | 看 `verify_report.txt` 的 `FAILURES:`；`source/main.pdf` 仅调试用 |
| `26 页 > 上限` | 先删重复/压缩内容，不缩字号；必要时显式 `--pages-limit` 但要说明理由 |
| `answer_lint` 报缺 `\ans` | 无答案版也必须写 `\ans[行数]{...}`，空版模板负责丢弃 |
| `blueprint` 未命中 | 改 `key_terms` 或补正文；不要删蓝图行来绕过 |
| 多形态找不到蓝图 | 在母项目运行 `blueprint`；或 `accept --blueprint ../blueprint.tsv` |
| `audit` 报“构建已过期” | 源稿在 build 后改动：重跑 `build-all` → `accept-all` → `audit` |
| `audit` 报“验收已过期” | 验收记录与当前源稿不一致：重跑 `accept-all`（会写入新的源稿指纹） |
| `init` 报“单形态项目不能在根目录改建多形态” | 新建多形态项目目录（或在空目录 `init --modes ...`），不要覆盖现有 `source/` |
| `crossmap` 章节/节置信度低 | 补 `structure.tsv`（`material_id/start_slide/start_block/chapter/section`），优先按手工映射重跑 |
| `crossmap` 冲突候选 `review=required` | 回 `compare_items.tsv` 找原块/原页核对同单位数字，不直接判定哪份正确 |
| `crossmap` 矩阵 `missing` | 先改 `blueprint.tsv` 的 `key_terms` 或补锚点，不把“未命中”当作“材料没有” |
| `crossmap` 警告“首条 structure 规则之前有块未覆盖” | 首行前补一行 `start_slide=1`、`start_block=1` 的前置映射，把开头内容归入指定章节 |
| `crossmap` 警告“合并了 N 个源文件” | 内部已按来源文件名顺序逐文件拼接；若手工 `start_slide` 跨文件页码重复，尽量一文件一 `material_id` 或核对映射 |

## 10. 资料原子化与横纵对比（v1.3）

```bash
# 单独运行：materials/structure 可选；不给 materials 时按 raw 来源自动成档
PYTHONUTF8=1 python scripts/examctl.py crossmap \
  --atoms "<项目>/raw_out/atoms/atoms.tsv" \
  --blocks "<项目>/raw_out/blocks/blocks.tsv" \
  --slide-blocks "<项目>/raw_out/blocks/slide_blocks.tsv" \
  --materials materials.tsv --structure structure.tsv --blueprint blueprint.tsv \
  --subject "示例学科" --out "<项目>/crossmap" --json

# 一键流水线（默认含 crossmap 阶段，--no-crossmap 关闭）
PYTHONUTF8=1 python scripts/pipeline.py --input "<材料目录>" --out pipeline_out \
  --materials materials.tsv --structure structure.tsv --blueprint blueprint.tsv --subject "示例学科"
```

- 输出：`materials_map.tsv`、`chapter_blocks.tsv`、`atom_places.tsv`、`compare_blocks.tsv`、`compare_items.tsv`、`compare_matrix.tsv`、`compare_summary.json`、`compare_report.txt`。
- 状态看 `compare_summary.json`：`structure.confidence_counts`（low/medium 先补 `structure.tsv`）、`compare_by_axis/scope`、`compare_conflicts`、`matrix_covered/missing`、`warnings`。
- `compare_blocks.tsv` 中 `conflict_flag=1` / `review=required` 必须回 `compare_items.tsv` 找原块核对；`matrix missing` 只表示当前规则未命中，不等于材料没有。
- 详见 `references/28_资料原子化与横纵对比.md`。

## 11. 兼容旧命令

`inventory.py`、`extract_text.py`、`slide_audit.py`、`atomize.py`、`blockify.py`、`pipeline.py`、`number_audit.py`、`build_pdf.py`、`verify_pdf.py`、`scan_text.py`、`check_coverage.py`、`accept.py` 全部保留；`examctl` 只做包装与编排，不改变各脚本输出文件。
