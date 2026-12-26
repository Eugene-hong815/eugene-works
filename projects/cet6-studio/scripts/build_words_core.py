# -*- coding: utf-8 -*-
"""把站内核心词表 2742 词整理成站内核心词书。

源文件：research/core-2742.json（站内学习整理版）
输出：data/words-core.js（window.CET6_CORE_WORDS）

做三件事：
1. 清洗兼容区汉字（⻜、⻓、⻋ 等）与页脚残留；
2. 统一中文标点，抽出词性；
3. 与站内 3991 全词对齐：标记 inFull 与全词频段，缺失的 431 词单独保留在核心层。
校验：python scripts/build_words_core.py --check
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "research" / "core-2742.json"
OUT = ROOT / "data" / "words-core.js"
TOTAL = 2742

RADICAL_MAP = {
    0x2EDA: "叶", 0x2ECB: "车", 0x2ED3: "长", 0x2EA0: "民", 0x2EC5: "见",
    0x2EDC: "飞", 0x2EDB: "风", 0x2EE2: "马", 0x2ED8: "青", 0x2EDD: "食",
    0x2EE3: "骨", 0x2EEE: "齿", 0x2ED4: "门", 0x2EE8: "麦", 0x2EE5: "鱼",
    0x2EE6: "鸟", 0x2EE4: "鬼", 0x2EEC: "齐", 0x2EF0: "龙", 0x2EC6: "角",
    0x2EE9: "黄", 0x2EC9: "贝",
}
POS_RE = re.compile(r"(?<![A-Za-z])(n|vt|vi|v|adj|adv|prep|conj|pron|num|int|aux|abbr)\.")
LEADING_POS_RE = re.compile(r"^(?:(?:n|vt|vi|v|adj|adv|prep|conj|pron|num|int|aux|abbr)\.\s*)+")


def clean_meaning(value: str) -> str:
    s = unicodedata.normalize("NFKC", str(value))
    s = "".join(RADICAL_MAP.get(ord(ch), ch) for ch in s)
    # 最后一页会把页脚粘进释义
    s = re.split(r"六级词汇", s)[0]
    s = s.replace("...", "…")
    s = s.replace(",", "，").replace(";", "；").replace(":", "：")
    s = s.replace("?", "？").replace("!", "！")
    s = s.replace("(", "（").replace(")", "）")
    s = re.sub(r"\s+", " ", s).strip()
    # PDF 在两字词/译名与后面的汉字之间留了空格，如「（地区等的） 边缘」
    s = re.sub(r"(?<=[\u4e00-\u9fff）]) (?=[\u4e00-\u9fff（])", "", s)
    return s


def full_words() -> list[list[str]]:
    js = (
        "const fs=require('fs'),vm=require('vm');const c={window:{}};"
        "vm.createContext(c);vm.runInContext(fs.readFileSync('data/words-full.js','utf8'),c);"
        "console.log(JSON.stringify(c.window.CET6_FULL_WORDS));"
    )
    out = subprocess.check_output(["node", "-e", js], cwd=str(ROOT))
    return json.loads(out.decode("utf-8"))


def build() -> tuple[str, dict]:
    raw = json.loads(RAW.read_text(encoding="utf-8"))
    if len(raw) != TOTAL:
        raise SystemExit("!! 核心词书应有 %d 词，实际 %d" % (TOTAL, len(raw)))
    full = {str(r[0]).lower(): r for r in full_words()}
    rows = []
    seen = set()
    for i, item in enumerate(raw, 1):
        word = str(item.get("word", "")).strip()
        if not re.fullmatch(r"[A-Za-z][A-Za-z' -]*", word):
            raise SystemExit("!! 第 %d 条词形不合法：%r" % (i, word))
        key = word.lower()
        if key in seen:
            raise SystemExit("!! 重复词：%s" % word)
        seen.add(key)
        cn = clean_meaning(item.get("meaning", ""))
        if not cn:
            raise SystemExit("!! 第 %d 条缺释义：%s" % (i, word))
        pos = " / ".join(dict.fromkeys(m.group(1) + "." for m in POS_RE.finditer(cn)))
        # 词性已单独成列，释义开头的 "n. / vt." 不再重复；句中后续词性保留
        cn = LEADING_POS_RE.sub("", cn).strip()
        if not cn:
            raise SystemExit("!! 第 %d 条只有词性没有释义：%s" % (i, word))
        base = full.get(key)
        band = base[3] if base else "core"
        rows.append([word, pos, cn, i, band, 1 if base else 0])
    in_full = sum(r[5] for r in rows)
    meta = {
        "version": "2026-11-14",
        "total": TOTAL,
        "inFull": in_full,
        "missing": TOTAL - in_full,
        "source": "站内学习整理（非商业公益学习项目）",
        "note": "按站内顺序保留 1–2742；释义为站内学习整理版本，清洗了兼容字与页脚残留。"
                "已在站内 3991 全词里的词沿用全词频段，缺失的 431 词频段记为 core，只在核心词书、每日记忆与全局搜索中使用；"
                "站内 3991 全词作为拓展词库暂时搁置，不进入默认每日记忆。",
    }
    body = ",\n".join(
        "  [" + ",".join(json.dumps(x, ensure_ascii=False) for x in r) + "]"
        for r in rows
    )
    text = f"""/* 六级核心词书 · 2742 词（2026-11-14）
   站内学习整理版，仅用于个人学习；兼容区汉字（⻜/⻓/⻋ 等）与末页页脚已清洗。
   字段：[word, pos, cn, 核心序号 1–2742, band, inFull(1/0)]
   校验：python scripts/build_words_core.py --check */
window.CET6_CORE_WORDS = {{
  "meta": {json.dumps(meta, ensure_ascii=False)},
  "words": [
{body}
  ]
}};
"""
    return text, meta


def main() -> int:
    text, meta = build()
    check = "--check" in sys.argv
    if check:
        old = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        if old != text:
            print("FAIL 核心词书与生成结果不一致")
            return 1
        print("PASS 核心词书：%d 词（全词内 %d / 缺失 %d）· 顺序 1–%d 唯一"
              % (meta["total"], meta["inFull"], meta["missing"], meta["total"]))
        return 0
    OUT.write_text(text, encoding="utf-8")
    print("PASS 核心词书：%d 词（全词内 %d / 缺失 %d）→ %s"
          % (meta["total"], meta["inFull"], meta["missing"], OUT))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
