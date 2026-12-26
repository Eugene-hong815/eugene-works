// 真题语料词频与题域词表：只用仓库自带文本，不联网。
// 输出 data/words-full-exam.js：
//   CET6_FULL_EXAM      词 → 总出现次数（含常见屈折）
//   CET6_FULL_EXAM_SRC  词 → [翻译, 作文, 素材] 三个来源的次数
//   CET6_EXAM_TOPICS    题域列表，每个题域带 top 词与次数
// 用法：node scripts/build_exam_frequency.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const ctx = { window: {} };
vm.createContext(ctx);
function run(file) {
  if (!fs.existsSync(path.join(ROOT, file))) return;
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
}

[
  "data/words-full.js",
  "data/translation.js", "data/translation-2026.js", "data/translation-core.js",
  "data/translation-extra.js", "data/translation-annotated.js", "data/translation-research-update.js",
  "data/translation-enrichment.js",
  "data/essay.js", "data/essay-extra.js", "data/essay-corpus.js", "data/essay-streamline.js",
  "data/essay-library.js", "data/essay-annotated.js", "data/essay-models-extra.js",
  "data/essay-type-materials.js", "data/essay-types-extra.js", "data/essay-research-update.js",
  "data/essay-notes.js", "data/essay-notes-sections.js", "data/essay-structure.js",
  "data/phrase-notes.js", "data/vocab-notes.js"
].forEach(run);

const W = ctx.window;
const ROWS = W.CET6_FULL_WORDS || [];
const TRANS = W.CET6_TRANSLATION || {};
const ESSAY = W.CET6_ESSAY || {};

const TRANS_TOPIC_NAME = { culture: "文化与历史", society: "社会与民生", economy: "经济与科技", education: "教育与生态" };
const ESSAY_TOPIC_NAME = { society: "社会现象", education: "教育成长", technology: "科技与媒介", career: "职业与选择", media: "媒体与信息" };

function isEnglish(s) {
  return typeof s === "string" && s.length > 3 && !/[\u3400-\u9fff]/.test(s);
}

// 收集任意对象里的英文字符串；同一对象只走一次，避免题域桶与素材桶重复计数
const visited = new Set();
function englishStrings(node, sink) {
  if (!node) return;
  if (typeof node === "string") {
    if (isEnglish(node)) sink.push(node);
    return;
  }
  if (typeof node !== "object" || visited.has(node)) return;
  visited.add(node);
  if (Array.isArray(node)) {
    node.forEach((item) => englishStrings(item, sink));
    return;
  }
  Object.keys(node).forEach((key) => {
    if (["type", "id", "topic", "source", "yearLabel", "promptId", "tag", "kind", "date"].includes(key)) return;
    englishStrings(node[key], sink);
  });
}

const buckets = new Map();
function bucket(name) {
  if (!buckets.has(name)) buckets.set(name, []);
  return buckets.get(name);
}

(TRANS.passages || []).forEach((p) => {
  visited.add(p);
  const list = [];
  englishStrings(p.sentences, list);
  englishStrings(p.takeaways, list);
  const target = bucket("T:" + (p.topic || "other"));
  list.forEach((line) => target.push(line));
});
(TRANS.terms || []).forEach((t) => { visited.add(t); englishStrings([t.en, t.note], bucket("M:terms")); });
(TRANS.expressions || []).forEach((x) => { visited.add(x); englishStrings([x.en, x.example], bucket("M:expressions")); });
(TRANS.classics || []).forEach((x) => { visited.add(x); englishStrings([x.en], bucket("M:classics")); });
(ESSAY.prompts || []).forEach((p) => { visited.add(p); englishStrings([p.promptEn], bucket("E:" + (p.topic || "other"))); });
(ESSAY.sections || []).forEach((section) => {
  visited.add(section);
  (section.blocks || []).forEach((block) => {
    if (!block) return;
    visited.add(block);
    if (block.type === "essay") {
      const topicId = ((ESSAY.prompts || []).find((p) => p.id === block.promptId) || {}).topic;
      englishStrings(block.paragraphs, bucket(topicId ? "E:" + topicId : "M:essay"));
    } else {
      englishStrings(block, bucket("M:essay"));
    }
  });
});
(ESSAY.phrases || []).forEach((x) => { visited.add(x); englishStrings([x.en, x.example], bucket("M:phrase")); });
// 其余素材：句型、短语、术语、词组、范文补充等，凡未被题域桶走过的都进素材桶
Object.keys(W).forEach((key) => {
  if (!key.startsWith("CET6_") || key === "CET6_FULL_WORDS" || key === "CET6_FULL_WORDS_META") return;
  englishStrings(W[key], bucket("M:material"));
});

function inflections(word) {
  const set = new Set([word, word + "s", word + "es", word + "d", word + "ed", word + "ing"]);
  if (word.endsWith("e")) set.add(word + "s");
  if (word.endsWith("y") && word.length > 2 && !"aeiou".includes(word[word.length - 2])) {
    set.add(word.slice(0, -1) + "ies");
    set.add(word.slice(0, -1) + "ied");
    set.add(word.slice(0, -1) + "ying");
  }
  if (/[^aeiou]$/.test(word) && word.length <= 6) {
    set.add(word + word.slice(-1) + "ing");
    set.add(word + word.slice(-1) + "ed");
  }
  return Array.from(set).filter((f) => f.length > 2);
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const texts = new Map();
buckets.forEach((list, name) => texts.set(name, list.join(" ").toLowerCase()));

const totals = {};
const sources = {};
texts.forEach((text, name) => {
  const kind = name.startsWith("T:") ? "trans" : name.startsWith("E:") ? "essay" : "material";
  ROWS.forEach(([word]) => {
    const lower = word.toLowerCase();
    const re = new RegExp("\\b(?:" + inflections(lower).map(escapeRe).join("|") + ")\\b", "g");
    const n = (text.match(re) || []).length;
    if (!n) return;
    totals[word] = (totals[word] || 0) + n;
    const row = sources[word] || (sources[word] = { trans: 0, essay: 0, material: 0 });
    row[kind] += n;
  });
});

const topics = [];
texts.forEach((text, name) => {
  const code = name.slice(2);
  if (name.startsWith("M:")) return;
  const found = [];
  ROWS.forEach(([word]) => {
    const lower = word.toLowerCase();
    const re = new RegExp("\\b(?:" + inflections(lower).map(escapeRe).join("|") + ")\\b", "g");
    const n = (text.match(re) || []).length;
    if (n >= 2) found.push([word, n]);
  });
  found.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (found.length < 12) return;
  topics.push({
    id: name.replace(":", "-").toLowerCase(),
    kind: name.startsWith("T:") ? "translation" : "essay",
    name: name.startsWith("T:") ? (TRANS_TOPIC_NAME[code] || code) : (ESSAY_TOPIC_NAME[code] || code),
    en: code,
    words: found.slice(0, 45)
  });
});
topics.sort((a, b) => (a.kind === b.kind ? b.words.length - a.words.length : a.kind < b.kind ? -1 : 1));

const sortedTotals = Object.entries(totals).sort((a, b) => b[1] - a[1]);
const lines = [
  "/* 真题语料词频与题域词表\n",
  "   由 scripts/build_exam_frequency.js 统计，语料仅限本仓库自带文本：\n",
  "   翻译真题段落、作文题目与批注范文、术语与表达素材。\n",
  "   不代表官方真题词频，只回答一件事：这些词在我们有的材料里到底出现过几次。\n",
  "   CET6_FULL_EXAM 词 → 总次数；CET6_FULL_EXAM_SRC 词 → [翻译, 作文, 素材]；CET6_EXAM_TOPICS 题域词表。 */\n",
  "window.CET6_FULL_EXAM_META = " + JSON.stringify({
    source: "in-repo CET-6 corpus only",
    words: sortedTotals.length,
    total: sortedTotals.reduce((n, [, v]) => n + v, 0),
    topics: topics.length
  }) + ";\n",
  "window.CET6_FULL_EXAM = {\n"
];
sortedTotals.forEach(([word, n], idx) => {
  lines.push("  " + JSON.stringify(word) + ": " + n + (idx === sortedTotals.length - 1 ? "" : ",") + "\n");
});
lines.push("};\nwindow.CET6_FULL_EXAM_SRC = {\n");
const srcKeys = Object.keys(sources).sort((a, b) => (totals[b] || 0) - (totals[a] || 0));
srcKeys.forEach((word, idx) => {
  const s = sources[word];
  lines.push("  " + JSON.stringify(word) + ": [" + s.trans + ", " + s.essay + ", " + s.material + "]" + (idx === srcKeys.length - 1 ? "" : ",") + "\n");
});
lines.push("};\nwindow.CET6_EXAM_TOPICS = " + JSON.stringify(topics, null, 1) + ";\n");

fs.writeFileSync(path.join(ROOT, "data/words-full-exam.js"), lines.join(""), "utf8");
console.log("词", sortedTotals.length, "总词次", sortedTotals.reduce((n, [, v]) => n + v, 0), "题域", topics.length,
  "题域词表规模", topics.map((t) => t.id + ":" + t.words.length).join(" "));
