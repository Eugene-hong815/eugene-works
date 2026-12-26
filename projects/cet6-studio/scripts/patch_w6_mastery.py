# -*- coding: utf-8 -*-
"""W6 掌握度编码：三个色相 → 同一橄榄色相的三级明度阶梯。

现状：熟悉 / 模糊 / 不认识 分别用 --accent(橄榄) / --gold(棕) / --danger(锈)，
绿色盲（约 6% 男性）下三者趋同为土黄，档位分不出来。

改法：新增 --mastery-1/2/3 三个 token，同一色相（hsl 85）只改明度。
  亮色底：越暗 = 墨越多 = 越该练  → 熟悉最浅、不认识最深
  深色底：越亮 = 越显眼 = 越该练  → 熟悉最暗、不认识最亮
两套各自内部单调，与站点已有「深色反转明度」的 token 惯例一致。

只改颜色编码的四处；图例与轨道上的中文标签（熟悉/模糊/不认识 + 计数）本来就在，
所以颜色不是唯一通道。
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)


def patch(path, old, new, label):
    s = io.open(path, encoding="utf-8").read()
    n = s.count(old)
    if n != 1:
        print("FAIL %-28s 命中 %d（应 1）" % (label, n))
        return False
    io.open(path, "w", encoding="utf-8").write(s.replace(old, new))
    print("OK   %s" % label)
    return True


ok = True

# 1) 亮色 token：接在 --danger-line 之后
ok &= patch(
    "css/styles.css",
    "  --danger-line: #d9a48e;\n",
    "  --danger-line: #d9a48e;\n"
    "  /* 掌握度三级明度：同色相 hsl(85) 只改明度，色盲可分。亮色底越暗越该练。 */\n"
    "  --mastery-1: #a1b28a;  /* 熟悉 */\n"
    "  --mastery-2: #778b5b;  /* 模糊 */\n"
    "  --mastery-3: #455034;  /* 不认识 */\n",
    "亮色 mastery token")

# 2) 深色 token：接在 --danger-line 之后（深色块里那一处）
ok &= patch(
    "css/styles.css",
    "  --danger-line: #6b4638;\n",
    "  --danger-line: #6b4638;\n"
    "  /* 深色底反转：越亮越显眼 = 越该练。 */\n"
    "  --mastery-1: #64754d;  /* 熟悉 */\n"
    "  --mastery-2: #90a474;  /* 模糊 */\n"
    "  --mastery-3: #bac7a9;  /* 不认识 */\n",
    "深色 mastery token")

# 3) 复习板堆叠条
ok &= patch(
    "css/notes.css",
    ".rb-track i.familiar { background: var(--accent); }\n"
    ".rb-track i.vague { background: var(--gold); }\n"
    ".rb-track i.unknown { background: var(--danger); }",
    ".rb-track i.familiar { background: var(--mastery-1); }\n"
    ".rb-track i.vague { background: var(--mastery-2); }\n"
    ".rb-track i.unknown { background: var(--mastery-3); }",
    "复习板堆叠条")

# 4) 词图画布配色
ok &= patch(
    "js/word-map.js",
    '      familiar: cssVar("--accent", "#596844"),\n'
    '      vague: cssVar("--gold", "#855a27"),\n'
    '      unknown: cssVar("--danger", "#9a4f3b"),',
    '      familiar: cssVar("--mastery-1", "#a1b28a"),\n'
    '      vague: cssVar("--mastery-2", "#778b5b"),\n'
    '      unknown: cssVar("--mastery-3", "#455034"),',
    "词图画布配色")

# 5) 词图图例（内联 style）
ok &= patch(
    "js/word-map.js",
    '`<span><i style="background:var(--accent)"></i>熟悉 ${c.familiar}</span>'
    '<span><i style="background:var(--gold)"></i>模糊 ${c.vague}</span>'
    '<span><i style="background:var(--danger)"></i>不认识 ${c.unknown}</span>',
    '`<span><i style="background:var(--mastery-1)"></i>熟悉 ${c.familiar}</span>'
    '<span><i style="background:var(--mastery-2)"></i>模糊 ${c.vague}</span>'
    '<span><i style="background:var(--mastery-3)"></i>不认识 ${c.unknown}</span>',
    "词图图例")

sys.exit(0 if ok else 1)
