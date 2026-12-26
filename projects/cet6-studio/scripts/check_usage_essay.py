# -*- coding: utf-8 -*-
"""校验用法工坊数据层（data/word-usage-essay.js）。

闸门：
  1. 8 个主题组，每组 13 条意图表达；90 条高级替换。
  2. id 全局唯一；不允许重复的英文主表达 / 重复的替换源词。
  3. 每条必须有中文意图（或源词释义）、英文表达（或替换项）、原创例句和例句翻译。
  4. 英文不得混入中文字符；例句必须以大写字母开头、以句末标点结尾。
  5. 替换条例句必须真的用上其中一个替换词（词形允许变化，按词干比较）。
退出码：0 通过；1 有问题。
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "word-usage-essay.js")
CYR = re.compile(r"[\u4e00-\u9fff]")

NODE = r"""
global.window = {};
require(%s);
const d = window.CET6_USAGE_ESSAY || null;
process.stdout.write(JSON.stringify(d));
""" % json.dumps(os.path.join(ROOT, "data", "word-usage-essay.js").replace("\\", "/"))


def load():
    out = subprocess.run(["node", "-e", NODE], capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        raise SystemExit("数据层加载失败：\n" + (out.stderr or "")[:800])
    return json.loads(out.stdout or "null")


def main():
    d = load()
    errs = []
    if not isinstance(d, dict):
        print("FAIL 数据层没有导出 window.CET6_USAGE_ESSAY")
        return 1
    groups = d.get("groups") or []
    upgrades = d.get("upgrades") or []
    if len(groups) != 8:
        errs.append("主题组应为 8 个，实际 %d" % len(groups))
    ids, ens, froms = set(), set(), set()
    n_items = 0
    for g in groups:
        title = g.get("title") or g.get("id") or "?"
        items = g.get("items") or []
        if len(items) != 13:
            errs.append("%s 应有 13 条，实际 %d" % (title, len(items)))
        for it in items:
            n_items += 1
            tag = it.get("id") or "?"
            for key in ("id", "cn", "en", "example", "exampleCn", "note"):
                if not str(it.get(key) or "").strip():
                    errs.append("%s 缺字段 %s" % (tag, key))
            if it.get("alt") is not None and not isinstance(it.get("alt"), list):
                errs.append("%s 的 alt 应为数组" % tag)
            if tag in ids:
                errs.append("重复 id: %s" % tag)
            ids.add(tag)
            en = str(it.get("en") or "").strip().lower()
            if en in ens:
                errs.append("重复主表达: %s" % en)
            ens.add(en)
            for field in ("en", "example"):
                if CYR.search(str(it.get(field) or "")):
                    errs.append("%s 的 %s 混入中文" % (tag, field))
            ex = str(it.get("example") or "").strip()
            if ex and not (ex[0].isupper() and ex[-1] in ".!?\""):
                errs.append("%s 例句首字母或句末标点不规范: %s" % (tag, ex[:40]))
    if len(upgrades) != 90:
        errs.append("替换条目应为 90，实际 %d" % len(upgrades))
    for u in upgrades:
        tag = u.get("id") or "?"
        for key in ("id", "from", "cn", "note", "example", "exampleCn"):
            if not str(u.get(key) or "").strip():
                errs.append("%s 缺字段 %s" % (tag, key))
        to = u.get("to") or []
        if len(to) < 1 or any(not str(x.get("en") or "").strip() or not str(x.get("cn") or "").strip() for x in to):
            errs.append("%s 的 to 结构不完整" % tag)
        if tag in ids:
            errs.append("重复 id: %s" % tag)
        ids.add(tag)
        src = str(u.get("from") or "").strip().lower()
        if src in froms:
            errs.append("重复替换源词: %s" % src)
        froms.add(src)
        ex = str(u.get("example") or "").strip()
        if ex and not (ex[0].isupper() and ex[-1] in ".!?\""):
            errs.append("%s 例句首字母或句末标点不规范: %s" % (tag, ex[:40]))
        if CYR.search(ex):
            errs.append("%s 例句混入中文" % tag)
        # 例句要真的用上替换词：按前 6 个字母的词干比较，允许 -ed/-ing/-ly 等变化
        stems = []
        for x in to:
            w = re.sub(r"[^a-z ]", "", str(x.get("en") or "").lower()).strip()
            for tok in w.split():
                if len(tok) >= 4:
                    stems.append(tok[:6])
        low = ex.lower()
        if stems and not any(s in low for s in stems):
            errs.append("%s 例句没有用上替换词（%s）" % (tag, ", ".join(sorted(set(stems))[:4])))

    print("意图表达 %d 条 / 替换 %d 组 / id %d 个" % (n_items, len(upgrades), len(ids)))
    if errs:
        print("FAIL %d 处：" % len(errs))
        for e in errs[:30]:
            print("  -", e)
        return 1
    print("PASS 用法工坊数据层校验通过")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
