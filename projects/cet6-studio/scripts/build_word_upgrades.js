#!/usr/bin/env node
/* 合并「高频 + 中频」全量升级表的数据源。

用法：
  node scripts/build_word_upgrades.js            # 合并 data/upgrades-parts/*.json → data/word-upgrades.js
  node scripts/build_word_upgrades.js --check    # 只校验现有数据层与分片是否一致

分片结构：{ "word": { "to": [["formal", "中文"], ...], "n": "可选一句语气/搭配提醒" } }
硬规则：
  1. 键必须是 data/words-full.js 里的 high / mid 词；分片之间不许重复。
  2. 不许覆盖 data/word-usage-essay.js 里已有的 90 组替换源词（避免两套建议打架）。
  3. 每个词 1–3 个替换；英文只含字母、空格、连字符、撇号；中文释义必须有汉字。
  4. 英文替换不能等于源词；可选提醒必须是中文。
输出：window.CET6_WORD_UPGRADES = { meta, items }，并按字母排序。
*/
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PART_DIR = path.join(ROOT, "data", "upgrades-parts");
const OUT = path.join(ROOT, "data", "word-upgrades.js");

global.window = {};
require(path.join(ROOT, "data", "words-full.js"));
require(path.join(ROOT, "data", "word-usage-essay.js"));
const WORDS = window.CET6_FULL_WORDS || [];
const ESSAY = window.CET6_USAGE_ESSAY || {};
const BAND = {};
const POS = {};
for (const r of WORDS) {
  BAND[r[0]] = r[3];
  POS[r[0]] = String(r[1] || "");
}
const existing = new Set((ESSAY.upgrades || []).map((u) => String(u.from || "").toLowerCase()));
const CYR = /[\u4e00-\u9fff]/;
const EN_OK = /^[A-Za-z][A-Za-z '\-]*$/;

function fail(msg, errs) {
  errs.push(msg);
}

function loadParts(errs) {
  const files = fs.readdirSync(PART_DIR).filter((f) => f.endsWith(".json")).sort();
  const items = {};
  const seenIn = {};
  let n = 0;
  for (const f of files) {
    let data;
    try {
      data = JSON.parse(fs.readFileSync(path.join(PART_DIR, f), "utf8"));
    } catch (e) {
      fail(`${f} 不是合法 JSON：${e.message}`, errs);
      continue;
    }
    for (const [raw, entry] of Object.entries(data)) {
      const word = String(raw).trim().toLowerCase();
      n += 1;
      if (!BAND[word] || (BAND[word] !== "high" && BAND[word] !== "mid")) {
        fail(`${f} · ${word} 不在高频/中频词表里（band=${BAND[word] || "无"}）`, errs);
        continue;
      }
      if (seenIn[word]) {
        fail(`${word} 在 ${seenIn[word]} 与 ${f} 重复`, errs);
        continue;
      }
      seenIn[word] = f;
      if (existing.has(word)) {
        fail(`${word} 已在前 90 组精讲替换里，分片不要重复`, errs);
        continue;
      }
      const to = entry && Array.isArray(entry.to) ? entry.to : [];
      if (to.length < 1 || to.length > 3) {
        fail(`${word} 替换数应为 1–3，实际 ${to.length}`, errs);
        continue;
      }
      const clean = [];
      for (const pair of to) {
        if (!Array.isArray(pair) || pair.length !== 2) {
          fail(`${word} 的替换项必须是 [英文, 中文]`, errs);
          continue;
        }
        const en = String(pair[0] || "").trim();
        const cn = String(pair[1] || "").trim();
        if (!EN_OK.test(en)) fail(`${word} 的英文替换不规范：${en}`, errs);
        if (en.toLowerCase() === word) fail(`${word} 的替换不能等于源词`, errs);
        if (!CYR.test(cn)) fail(`${word} 的替换 ${en} 缺中文释义`, errs);
        if (!en || !cn) fail(`${word} 有空替换项`, errs);
        clean.push([en, cn]);
      }
      const note = entry && entry.n != null ? String(entry.n).trim() : "";
      if (note && !CYR.test(note)) fail(`${word} 的提醒应为中文：${note}`, errs);
      items[word] = note ? { to: clean, n: note } : { to: clean };
    }
  }
  return { items, files: files.length, n };
}

function build() {
  const errs = [];
  const { items, files, n } = loadParts(errs);
  const sorted = {};
  for (const k of Object.keys(items).sort()) sorted[k] = items[k];
  const high = Object.keys(sorted).filter((w) => BAND[w] === "high").length;
  const mid = Object.keys(sorted).filter((w) => BAND[w] === "mid").length;
  const hm = WORDS.filter((r) => r[3] === "high" || r[3] === "mid").length;
  const covered = Object.keys(sorted).length;
  const js = `/* 高频 + 中频全量升级表（2026-11-13，v77）
   由 data/upgrades-parts/*.json 合并生成，不要手改本文件。
   每个词给出 1–3 个更书面/更精确的替换；没有收录的词在页面里标「无需升级」
   （本身已是书面表达，或属于具体名词/术语），不硬凑替换。
   校验：node scripts/build_word_upgrades.js --check */
window.CET6_WORD_UPGRADES = ${JSON.stringify({ meta: { version: "2026-11-13", parts: files, note: "高频+中频 2634 词全覆盖；有升级写法的给替换，其余标无需升级。" }, items: sorted }, null, 2)};
`;
  if (errs.length) {
    console.error(`FAIL ${errs.length} 处：`);
    for (const e of errs.slice(0, 40)) console.error("  -", e);
    return { ok: false };
  }
  if (process.argv.includes("--check")) {
    const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (old !== js) {
      console.error("FAIL data/word-upgrades.js 与分片不一致，请重跑构建");
      return { ok: false };
    }
    console.log(`PASS 全量升级表：${covered} 词有替换（高频 ${high} / 中频 ${mid}）· 覆盖 ${hm} = 升级 ${covered} + 无需升级 ${hm - covered}`);
    return { ok: true };
  }
  fs.writeFileSync(OUT, js, "utf8");
  console.log(`写入 ${path.relative(ROOT, OUT)}：${covered} 词有替换（高频 ${high} / 中频 ${mid}）· 覆盖 ${hm} = 升级 ${covered} + 无需升级 ${hm - covered}`);
  return { ok: true };
}

const r = build();
process.exit(r.ok ? 0 : 1);
