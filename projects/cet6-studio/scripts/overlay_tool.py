#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""六级全词精讲叠加层工具

用法：
  python scripts/overlay_tool.py list   [--band high] [--limit N] [--offset M]   列出还没配精讲层的词 + 词表原释义
  python scripts/overlay_tool.py merge  <batch文件>                              合并一批新条目并重写数据文件
  python scripts/overlay_tool.py check                                          只校验现有数据文件

批次文件与数据文件同格式：word: ["复核释义", "英文例句", "例句中文"],
复核释义为空字符串表示沿用词表原释义。
"""
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "words-full.js")
OVERLAY = os.path.join(ROOT, "data", "words-full-overlay.js")
ENTRY_RE = re.compile(r'^\s*([a-zA-Z][a-zA-Z\' -]*):\s*\[\"(.*?)\",\s*\"(.*?)\",\s*\"(.*?)\"\],?\s*$')
HEADER = """/* 全词精讲叠加层
   值为 [释义复核, 英文例句, 例句中文]；释义复核为空时沿用词表原释义，例句可整对留空。
   覆盖范围：全部高频段，加上中/低频里在站内真题语料出现过的词，再加上全部真题常考词（频考 + 常考）；词形均已核对存在于词表。
   例句为本项目原创，不引用任何词典或语料句子；释义复核只覆盖人工过词的条目。
   "每个真题常考词都有精讲内容"由 verify.py 的 overlay-coverage 闸口把守，缺词会直接红。
   由 scripts/overlay_tool.py 校验并按字母序重写，请勿手工打乱顺序。 */
window.CET6_FULL_OVERLAY = {
"""


def load_words():
    src = io.open(DATA, encoding="utf-8").read()
    i = src.index("window.CET6_FULL_WORDS =")
    rows = json.loads(src[i + len("window.CET6_FULL_WORDS ="):].strip().rstrip(";"))
    return {r[0].lower(): r for r in rows}


def parse_entries(text):
    out = {}
    bad = []
    for line in text.splitlines():
        if not line.strip() or line.strip().startswith("/*") or line.strip().startswith("window.") or line.strip() == "};":
            continue
        m = ENTRY_RE.match(line)
        if not m:
            if line.strip().endswith("],") or line.strip().endswith("]"):
                bad.append(line.strip()[:70])
            continue
        word, gloss, ex, excn = m.groups()
        out[word.lower()] = [gloss, ex, excn]
    return out, bad


def load_overlay():
    if not os.path.exists(OVERLAY):
        return {}
    entries, bad = parse_entries(io.open(OVERLAY, encoding="utf-8").read())
    return entries


IRREGULAR = {
    "be": {"am", "is", "are", "was", "were", "been", "being"},
    "begin": {"began", "begun", "beginning"},
    "blow": {"blew", "blown"},
    "break": {"broke", "broken"},
    "bring": {"brought"},
    "build": {"built"},
    "choose": {"chose", "chosen"},
    "draw": {"drew", "drawn"},
    "drive": {"drove", "driven"},
    "fall": {"fell", "fallen"},
    "feel": {"felt"},
    "fly": {"flew", "flown"},
    "forget": {"forgot", "forgotten"},
    "freeze": {"froze", "frozen"},
    "grow": {"grew", "grown"},
    "hang": {"hung"},
    "hold": {"held"},
    "keep": {"kept"},
    "know": {"knew", "known"},
    "lead": {"led"},
    "leave": {"left"},
    "light": {"lit"},
    "lose": {"lost"},
    "make": {"made"},
    "mean": {"meant"},
    "meet": {"met"},
    "pay": {"paid"},
    "read": {"reads", "reading"},
    "ride": {"rode", "ridden"},
    "rise": {"rose", "risen"},
    "run": {"ran"},
    "say": {"said"},
    "see": {"saw", "seen"},
    "sell": {"sold"},
    "send": {"sent"},
    "set": {"sets", "setting"},
    "shoot": {"shot"},
    "show": {"showed", "shown"},
    "shut": {"shutting"},
    "sing": {"sang", "sung"},
    "sit": {"sat"},
    "sleep": {"slept"},
    "speak": {"spoke", "spoken"},
    "spit": {"spat"},
    "stand": {"stood"},
    "steal": {"stole", "stolen"},
    "stick": {"stuck"},
    "strike": {"struck"},
    "sweep": {"swept"},
    "swim": {"swam", "swum"},
    "take": {"took", "taken"},
    "teach": {"taught"},
    "tell": {"told"},
    "think": {"thought"},
    "throw": {"threw", "thrown"},
    "understand": {"understood"},
    "tie": {"tied", "tying"},
    "undergo": {"underwent", "undergone"},
    "upgrade": {"upgraded", "upgrading"},
    "wake": {"woke", "woken"},
    "wear": {"wore", "worn"},
    "win": {"won"},
    "wind": {"wound"},
    "write": {"wrote", "written"},
}


def inflections(word):
    base = {word, word + "s", word + "es", word + "d", word + "ed", word + "ing"}
    if word.endswith("e"):
        base |= {word + "s", word[:-1] + "ing", word[:-1] + "ed"}
    if word.endswith("y") and len(word) > 2 and word[-2] not in "aeiou":
        base |= {word[:-1] + "ies", word[:-1] + "ied", word[:-1] + "ying"}
    base |= {word + word[-1:] + "ing", word + word[-1:] + "ed"}
    base |= IRREGULAR.get(word, set())
    return {f for f in base if len(f) > 2}


def validate(entries, words, allow_bands=("high",)):
    problems = []
    for word, row in sorted(entries.items()):
        gloss, ex, excn = (list(row) + ["", "", ""])[:3]
        rec = words.get(word)
        if not rec:
            problems.append(("missing-word", word, ""))
            continue
        if rec[3] not in allow_bands:
            problems.append(("band", word, "词在 %s 段，不在 %s" % (rec[3], "/".join(allow_bands))))
        if not gloss and (not ex or not excn):
            problems.append(("empty", word, "释义复核与例句至少要有其一"))
        if (ex and not excn) or (excn and not ex):
            problems.append(("half-example", word, "例句与中文必须成对"))
        if '"' in gloss or '"' in ex or '"' in excn:
            problems.append(("quote", word, "含双引号，会破坏文件格式"))
        if len(gloss) > 70:
            problems.append(("long-gloss", word, gloss[:70]))
        if ex and not (12 <= len(ex) <= 160):
            problems.append(("long-ex", word, "%d 字符" % len(ex)))
        if excn and not (2 <= len(excn) <= 90):
            problems.append(("long-excn", word, "%d 字符" % len(excn)))
        if ex and not any(f in ex.lower() for f in inflections(word)):
            problems.append(("no-headword", word, ex))
    return problems


def write_overlay(entries):
    lines = [HEADER]
    keys = sorted(entries)
    for idx, word in enumerate(keys):
        gloss, ex, excn = entries[word]
        tail = "," if idx < len(keys) - 1 else ""
        lines.append('  {0}: ["{1}", "{2}", "{3}"]{4}\n'.format(word, gloss, ex, excn, tail))
    lines.append("};\n")
    io.open(OVERLAY, "w", encoding="utf-8", newline="\n").write("".join(lines))
    return len(keys)


def cmd_list(argv):
    band = "high"
    limit = 120
    offset = 0
    if "--band" in argv:
        band = argv[argv.index("--band") + 1]
    if "--limit" in argv:
        limit = int(argv[argv.index("--limit") + 1])
    if "--offset" in argv:
        offset = int(argv[argv.index("--offset") + 1])
    words = load_words()
    done = set(load_overlay())
    todo = [(w, r) for w, r in sorted(words.items()) if r[3] == band and w not in done]
    print("# band=%s 已覆盖 %d / 共 %d，剩余 %d，本段显示 %d 条（offset %d）"
          % (band, len({w for w in done if words.get(w, ['', '', '', ''])[3] == band}),
             sum(1 for r in words.values() if r[3] == band), len(todo), min(limit, len(todo)), offset))
    for w, r in todo[offset:offset + limit]:
        print("%s|%s|%s" % (r[0], r[1], r[2].replace("；", ";").replace("，", ",")[:52]))


def cmd_merge(argv):
    path = argv[0]
    band = argv[1] if len(argv) > 1 else "high"
    words = load_words()
    current = load_overlay()
    incoming, unparsed = parse_entries(io.open(path, encoding="utf-8").read())
    if unparsed:
        print("!! %d 行没解析成功（格式不符），已忽略：" % len(unparsed))
        for u in unparsed[:8]:
            print("   ", u)
    problems = validate(incoming, words, allow_bands=tuple(x.strip() for x in band.split(",")))
    if problems:
        print("!! %d 条校验问题：" % len(problems))
        for kind, word, detail in problems:
            print("   [%s] %s %s" % (kind, word, detail))
        print("   有错误时不写入。")
        return 1
    merged = dict(current)
    merged.update(incoming)
    total = write_overlay(merged)
    print("合并 %d 条新条目（新增 %d，更新 %d），文件现共 %d 条"
          % (len(incoming), len(set(incoming) - set(current)), len(set(incoming) & set(current)), total))
    return 0


def cmd_check(_argv):
    words = load_words()
    entries = load_overlay()
    problems = validate(entries, words, allow_bands=("high", "mid", "low", "zero"))
    total = len(words)
    by_band = {}
    for w in entries:
        band = words.get(w, ["", "", "", "?"])[3]
        by_band[band] = by_band.get(band, 0) + 1
    print("叠加层 %d 条 / 词表 %d 条，频段分布 %s" % (len(entries), total, json.dumps(by_band, ensure_ascii=False)))
    if problems:
        print("!! %d 条问题：" % len(problems))
        for kind, word, detail in problems:
            print("   [%s] %s %s" % (kind, word, detail))
        return 1
    print("校验通过")
    return 0


def load_tier():
    """读 data/words-cet-freq.js 里的 word -> hot|often|seen。"""
    path = os.path.join(ROOT, "data", "words-cet-freq.js")
    src = io.open(path, encoding="utf-8").read()
    i = src.index("window.CET6_CET_TIER =")
    j = src.index("\n};", i)
    return json.loads(src[i + len("window.CET6_CET_TIER ="):j + 2].strip().rstrip(";"))


def cmd_coverage(_argv):
    """真题常考（频考 + 常考）每一个词都必须有精讲内容：释义复核或成对例句。"""
    words = load_words()
    done = load_overlay()
    tier = load_tier()
    missing = []
    for w, t in sorted(tier.items()):
        if t not in ("hot", "often"):
            continue
        row = done.get(w)
        has = bool(row) and (row[0].strip() or (row[1].strip() and row[2].strip()))
        if not has:
            missing.append((w, t, words.get(w, ["", "", ""])[2][:40]))
    core = sum(1 for t in tier.values() if t in ("hot", "often"))
    if missing:
        print("!! 真题常考 %d 词里 %d 个没有精讲内容：" % (core, len(missing)))
        for w, t, g in missing[:40]:
            print("   [%s] %s %s" % (t, w, g))
        return 1
    print("精讲覆盖：真题常考 %d 词全部有条目" % core)
    return 0


def cmd_flag(argv):
    """列出“首义可疑”的词：第一个义项带领域标记，或词表只给了一个生僻义。"""
    band = "mid"
    limit = 200
    if "--band" in argv:
        band = argv[argv.index("--band") + 1]
    if "--limit" in argv:
        limit = int(argv[argv.index("--limit") + 1])
    words = load_words()
    done = set(load_overlay())
    marks = ("(", "（", "〈", "〈", "[", "（俚", "（医", "（法律", "（地质", "（数", "（化", "（口")
    hits = []
    for w, r in sorted(words.items()):
        if r[3] != band or w in done:
            continue
        gloss = r[2]
        first = re.split(r"[;；]", gloss)[0]
        if any(m in first for m in marks) or len(first) <= 3:
            hits.append((w, r[1], first.strip()[:30]))
    print("# band=%s 首义可疑候选 %d 条，显示 %d" % (band, len(hits), min(limit, len(hits))))
    for w, pos, first in hits[:limit]:
        print("%s|%s|%s" % (w, pos, first))


def main():
    argv = sys.argv[1:]
    if not argv:
        print(__doc__)
        return 2
    cmd, rest = argv[0], argv[1:]
    if cmd == "list":
        cmd_list(rest)
        return 0
    if cmd == "flag":
        cmd_flag(rest)
        return 0
    if cmd == "merge":
        return cmd_merge(rest)
    if cmd == "check":
        return cmd_check(rest)
    if cmd == "coverage":
        return cmd_coverage(rest)
    print("unknown command", cmd)
    return 2


if __name__ == "__main__":
    sys.exit(main())
