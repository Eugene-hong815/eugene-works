/* 生词用法层 · 合并与校验
   输入：data/usage-parts/in-*.json（待写词表，30 词一批）
        data/usage-parts/out-*.json（人工撰写结果：{ 词: { c:[[英文搭配,中文],...], t:"考点" } }）
   输出：data/word-usage.js（window.CET6_WORD_USAGE）

   校验分两层：
     硬错误（退出 1）：词条重复、结构不对、搭配缺中英文、考点为空
     软提示（只打印）：搭配里没出现本词、搭配过长、考点过短、覆盖率不足
   用法：node scripts/build_word_usage.js
*/
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "data", "usage-parts");
const OUT = path.join(ROOT, "data", "word-usage.js");
const PAGE = path.join(ROOT, "js", "words-full.js");

const inFiles = fs.readdirSync(DIR).filter((f) => /^in-\d+\.json$/.test(f)).sort();
const outFiles = fs.readdirSync(DIR).filter((f) => /^out-\d+([-_][a-z])?\.json$/.test(f)).sort();
if (!outFiles.length) {
  console.error("!! data/usage-parts 下没有 out-*.json，先写数据");
  process.exit(1);
}

/* 期望覆盖的词（高频 + 中频） */
const want = new Map();
for (const f of inFiles) {
  const rows = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
  rows.forEach((r) => want.set(String(r.word).toLowerCase(), r));
}

const merged = {};
const problems = [];
const warn = { stem: [], long: 0, short: 0 };
/* 批次文件偶尔会被写成 { {"a":{...}}, {"b":{...}} }（外层多包一层大括号）。
   这种形状里每个词条本身仍是合法对象，先归一化再走同一套逐条校验；别的语法错误照常报。 */
function parseOut(text) {
  try { return JSON.parse(text); } catch (e) {
    const t = String(text || "").trim();
    if (t.startsWith("{") && t.endsWith("}")) {
      const inner = t.slice(1, -1).trim().replace(/,\s*$/, "");
      try {
        const arr = JSON.parse("[" + inner + "]");
        if (Array.isArray(arr) && arr.length && arr.every((x) => x && typeof x === "object" && !Array.isArray(x))) {
          return Object.assign({}, ...arr);
        }
      } catch (e2) { /* 落到原错误 */ }
    }
    throw e;
  }
}
for (const f of outFiles) {
  let obj;
  try {
    obj = parseOut(fs.readFileSync(path.join(DIR, f), "utf8"));
  } catch (e) {
    problems.push(f + " 不是合法 JSON：" + e.message.slice(0, 60));
    continue;
  }
  for (const [rawKey, v] of Object.entries(obj || {})) {
    const key = String(rawKey || "").toLowerCase().trim();
    if (!key) { problems.push(f + " 有空键"); continue; }
    if (merged[key]) { problems.push("重复词条：" + key + "（" + f + "）"); continue; }
    if (!v || typeof v !== "object") { problems.push(key + " 不是对象"); continue; }
    const c = Array.isArray(v.c) ? v.c : [];
    if (!c.length) { problems.push(key + " 缺搭配"); continue; }
    for (const pair of c) {
      if (!Array.isArray(pair) || !String(pair[0] || "").trim()) { problems.push(key + " 的搭配缺英文"); }
      else if (!String(pair[1] || "").trim()) { problems.push(key + " 的搭配缺中文"); }
      else if (String(pair[0]).trim().split(/\s+/).length > 8) { warn.long += 1; }
    }
    const t = String(v.t || "").trim();
    if (t.length < 6) { problems.push(key + " 的考点太短或为空"); }
    else if (t.length < 10) { warn.short += 1; }
    const stem = key.length >= 4 ? key.slice(0, 4) : key;
    const hit = c.some((pair) => String(pair[0] || "").toLowerCase().includes(stem));
    if (!hit) warn.stem.push(key);
    merged[key] = { c: c.map((p) => [String(p[0]).trim(), String(p[1]).trim()]), t };
  }
}

const missing = [...want.keys()].filter((w) => !merged[w]);
const extra = Object.keys(merged).filter((w) => !want.has(w));

const header = `/* 六级常用用法层
   一、这层回答的是「这个词在六级里怎么用」，像词汇书那样给固定搭配 + 一句考点；
      用户手写的那条不在这里，它存在状态里（state.wordUsage），界面上叫「笔记」。
   二、覆盖范围：通用词频 高频（940）+ 中频（1694），共 2634 个词；
      低频与未收录的词这一层没有数据，卡上整行不渲染。
   三、结构：词 → { c: [[英文搭配, 中文], ...], t: "考点/易错提示" }。
   由 scripts/build_word_usage.js 合并各批人工撰写结果生成，请勿手工编辑。
   当前覆盖 ${Object.keys(merged).length} 词。
*/
window.CET6_WORD_USAGE = {
`;
const lines = Object.keys(merged).sort().map((w, i, arr) => {
  const v = merged[w];
  return "  " + JSON.stringify(w) + ": " + JSON.stringify(v) + (i === arr.length - 1 ? "" : ",");
});
const body = header + lines.join("\n") + "\n};\n";
fs.writeFileSync(OUT, body, "utf8");

console.log("期望 " + want.size + " 词 · 已写 " + Object.keys(merged).length + " 词 · 缺 " + missing.length + " 词");
if (missing.length) console.log("  缺：" + missing.slice(0, 12).join(" ") + (missing.length > 12 ? " …" : ""));
if (extra.length) console.log("  多（不在高频/中频表里）：" + extra.slice(0, 8).join(" "));
if (warn.stem.length) console.log("  搭配里没出现本词（" + warn.stem.length + "）：" + warn.stem.slice(0, 12).join(" "));
console.log("  搭配偏长 " + warn.long + " 条 · 考点偏短 " + warn.short + " 条");
console.log("写出 " + path.relative(ROOT, OUT) + "（" + body.length + " 字节）");

if (problems.length) {
  console.log("硬错误 " + problems.length + " 条：");
  problems.slice(0, 30).forEach((p) => console.log("  - " + p));
  process.exit(1);
}
if (missing.length) {
  console.log("提示：还没写完，覆盖率不足不等于出错；写齐后这一行会变成 0。");
}
