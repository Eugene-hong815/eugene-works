/* 生成 data/word-gloss-extra.js：词表外释义补充层。
   用法：
     node scripts/build_word_gloss_extra.js         生成
     node scripts/build_word_gloss_extra.js --check 只校验（回归门禁用）
   来源：KyleBing/english-vocabulary 的四级词表（BSD-3-Clause）中不在 3991 六级全词表内的词，
   以及本项目生词本词典（printables/myshelf/data.json）里不在六级词表内的词。
   只给「导入生词」补释义，不进六级全词库。 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "data", "word-gloss-extra.js");

/* 用户真实导入过、必须能补上释义的词（生词本词典里的那批） */
const MUST = "hazy bunch haze emit grey subsistence satire bolster chamber cricket hygiene vaccine glamour hectic turmoil comprise devastate".split(" ");

function loadWindowData(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
  return ctx.window;
}

const fullWin = loadWindowData("data/words-full.js");
const full = new Set((fullWin.CET6_FULL_WORDS || []).map((r) => String(r[0]).toLowerCase()));

const extra = new Map();

/* 1) 生词本词典优先：它是按用户这批词人工写过的，释义口径和 PDF 一致 */
const myshelf = JSON.parse(fs.readFileSync(path.join(ROOT, "printables", "myshelf", "data.json"), "utf8"));
let fromBook = 0;
myshelf.forEach((e) => {
  const w = String(e.word || "").toLowerCase().trim();
  if (!w || full.has(w)) return;
  const cn = (e.senses || []).map((s) => String(s.cn || "").trim()).filter(Boolean).join("；");
  if (cn && !extra.has(w)) { extra.set(w, cn); fromBook += 1; }
});

/* 2) 四级词表补位：一词多条（多义项）合并，去重后用中文分号连起来 */
const raw = fs.readFileSync(path.join(ROOT, "research", "cet", "cet4.txt"), "utf8").replace(/^\uFEFF/, "");
const groups = new Map();
raw.split(/\r?\n/).forEach((line) => {
  if (!line.trim()) return;
  const cells = line.split("\t");
  const w = String(cells[0] || "").trim().toLowerCase();
  const cn = cells.slice(1).join("\t").trim();
  if (!w || !cn) return;
  if (!/^[a-z][a-z' .-]*$/.test(w)) return;
  if (full.has(w)) return;
  const arr = groups.get(w) || [];
  cn.split(/[;；]/).forEach((piece) => {
    const p = piece.trim();
    if (p && !arr.includes(p)) arr.push(p);
  });
  groups.set(w, arr);
});
let fromCet4 = 0;
groups.forEach((arr, w) => {
  if (extra.has(w) || !arr.length) return;
  extra.set(w, arr.join("；"));
  fromCet4 += 1;
});

const words = Array.from(extra.keys()).sort();
const missing = MUST.filter((w) => !extra.has(w));

const lines = words.map((w) => `  ${JSON.stringify(w)}: ${JSON.stringify(extra.get(w))},`);
const text = `/* 词表外释义补充数据：由 scripts/build_word_gloss_extra.js 生成，不要手改。
   来源与许可：
   - 四级词表（KyleBing/english-vocabulary，BSD-3-Clause）里、不在 3991 六级全词表内的词，
     取该词表自带的中文释义（多义合并去重）；
   - 生词本词典（本项目人工撰写）里、不在六级全词表内的词，优先用词典释义。
   只补「导入生词」时的释义，不进六级全词库、不计频度、不改变四六级归属。 */
window.CET6_GLOSS_EXTRA = {
${lines.join("\n")}
};
`;

const check = process.argv.includes("--check");
const existed = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
if (check) {
  const same = existed === text;
  console.log(`补充释义 ${words.length} 词（生词本 ${fromBook} · 四级词表 ${fromCet4}） · 必收词 缺 ${missing.length} 词 · 内容${same ? "与生成一致" : "与生成不一致"}`);
  if (missing.length) console.log("  缺：" + missing.join(", "));
  process.exit(same && !missing.length ? 0 : 1);
}
fs.writeFileSync(OUT, text, "utf8");
console.log(`写入 ${path.relative(ROOT, OUT)}：${words.length} 词（生词本 ${fromBook} · 四级词表 ${fromCet4}） · 必收词 缺 ${missing.length} 词 · ${Buffer.byteLength(text)}B`);
if (missing.length) {
  console.log("  缺：" + missing.join(", "));
  process.exit(1);
}
