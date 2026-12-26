// 词汇工坊索引：词 → 站内原句的引用（不复制句子，避免再往首屏塞文本）。
// 语料只用本仓库自带材料：听力精听句、翻译段落句、经典句、作文范文句、短语例句、搭配例句、高级词例句。
// 输出 data/word-sentence-index.js：
//   window.CET6_WORD_SENTENCES = { meta, index: { 词: [引用元组…] } }
// 引用元组 = [类型, …定位参数, 正文前 8 字符指纹]：
//   ["L", pid, 行号, 指纹]        听力精听句 → 可跳播放器定位播放
//   ["T", 段落id, 句号, 指纹]      翻译段落句 → 可跳中英对照页
//   ["C", 经典句id, 指纹]         翻译经典句
//   ["E", 范文key, 段号, 句数, 指纹] 作文范文句
//   ["P", 组序, 条序, 指纹]        短语库例句
//   ["M", 条序, 指纹]             翻译固定搭配例句
//   ["A", 条序, 指纹]             高级词例句
// 指纹用于运行时自检：解析出来的正文必须以前缀开头，否则该条不显示，杜绝错引。
// 用法：node scripts/build_word_sentences.js [--check]
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = "data/word-sentence-index.js";
const CHECK = process.argv.indexOf("--check") >= 0;

const ctx = { window: {} };
vm.createContext(ctx);
function run(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return;
  vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: file });
}
[
  "data/words-full.js", "data/words-core.js",
  "data/listening-exam.js",
  "data/translation.js", "data/translation-extra.js", "data/translation-2026.js",
  "data/translation-enrichment.js", "data/translation-research-update.js",
  "data/essay.js", "data/essay-annotated.js", "data/essay-models-extra.js",
  /* 与 index.html 同序：research-update 会在 models-extra 之后再更新范文段落，
     漏了它，构建时读到的句子就和浏览器里的不是同一句。 */
  "data/essay-research-update.js",
  "data/phrase-notes.js", "data/vocab-notes.js"
].forEach(run);

const W = ctx.window;
const FULL = W.CET6_FULL_WORDS || [];
const CORE = ((W.CET6_CORE_WORDS || {}).words) || [];
const LISTEN = W.CET6_LISTENING_EXAM || {};
const TRANS = W.CET6_TRANSLATION || {};
const TRANS_EXTRA = W.CET6_TRANSLATION_EXTRA || {};
const TRANS_2026 = W.CET6_TRANSLATION_2026 || {};
const TRANS_ENRICH = W.CET6_TRANSLATION_ENRICHMENT || {};
const ESSAY_ANNOTATED = W.CET6_ESSAY_ANNOTATED || null;
const ESSAY_MODELS = W.CET6_ESSAY_MODELS_EXTRA || [];
const PHRASE = (W.CET6_PHRASE_NOTES || {}).groups || [];
const ADV = (W.CET6_VOCAB_NOTES || {}).advanced || [];

const MAX_PER_WORD = 4;
const MAX_PER_KIND = 2;
const MIN_LEN = 24;
const MAX_LEN = 260;
const FP = 8;

/* 目标词形：全词 ∪ 核心补词。只收单 token，多词短语沿用原来的词频口径。 */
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

const FORM_TO_WORD = new Map();
const targets = new Set();
FULL.forEach((row) => targets.add(String(row[0] || "").toLowerCase()));
CORE.forEach((row) => targets.add(String(row[0] || "").toLowerCase()));
Array.from(targets)
  .filter((w) => /^[a-z][a-z'-]*$/.test(w) && w.length > 2)
  .forEach((w) => inflections(w).forEach((f) => {
    if (!FORM_TO_WORD.has(f)) FORM_TO_WORD.set(f, w);
  }));

/* 整段范文按句拆开，短到能一眼读完、长到不像题干。 */
function splitSentences(text) {
  return String(text || "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}

const sentences = [];
function push(kind, ids, en) {
  const text = String(en || "").trim();
  if (text.length < MIN_LEN || text.length > MAX_LEN) return;
  if (/[一-鿿]/.test(text)) return;
  sentences.push({ kind, ids: ids.concat([text.slice(0, FP)]), text, si: sentences.length });
}

(LISTEN.passages || []).forEach((p) => {
  (p.lines || []).forEach((line, i) => push("L", [p.id, i], line.en));
});
[TRANS, TRANS_2026, TRANS_ENRICH].forEach((src) => {
  (src.passages || []).forEach((p) => {
    if (!p || !p.id) return;
    (p.sentences || []).forEach((s, i) => push("T", [p.id, i], s.en));
  });
});
[TRANS, TRANS_EXTRA, TRANS_ENRICH].forEach((src) => {
  (src.classics || []).forEach((c) => {
    if (!c || !c.id) return;
    push("C", [c.id], c.en);
  });
});
if (ESSAY_ANNOTATED) {
  (ESSAY_ANNOTATED.paragraphs || []).forEach((para, pi) => {
    splitSentences(para.en).forEach((s, si) => push("E", ["ann", pi, si], s));
  });
}
ESSAY_MODELS.forEach((m, mi) => {
  /* 范文按标题定位：视图层会往 sections 里追加模型，数组下标在浏览器里会变 */
  const key = "m#" + String(m.title || ("i" + mi));
  (m.paragraphs || []).forEach((para, pi) => {
    splitSentences(para.en).forEach((s, si) => push("E", [key, pi, si], s));
  });
});
PHRASE.forEach((g) => {
  (g.items || []).forEach((it) => push("P", [g.id, it.en], it.example));
});
/* 搭配与高级词用自然键定位：运行时会把多个素材文件并进同一个数组，
   用下标会在浏览器里漂到别的句子上。 */
(TRANS.expressions || []).forEach((x) => push("M", [x.cn], x.example));
ADV.forEach((x) => push("A", [x.word], x.example));

/* 分词命中：同一个词在同一种来源里只记一次，词形表已含常见屈折。 */
const KIND_RANK = { L: 0, T: 1, C: 2, E: 3, P: 4, M: 5, A: 6 };
const hits = new Map();
const hitSig = new Map();
sentences.forEach((s) => {
  const seen = new Set();
  (s.text.toLowerCase().match(/[a-z][a-z'-]+/g) || []).forEach((tok) => {
    const word = FORM_TO_WORD.get(tok);
    if (!word) return;
    const key = word + ":" + s.kind;
    if (seen.has(key)) return;
    seen.add(key);
    /* 同一句话可能在多个来源文件里重复登记（如 2026 与 enrichment 共享段落 id），
       按 类型+定位+指纹 去重，不然一个词的四条名额会被重复句占掉。 */
    const sig = word + "|" + s.kind + "|" + s.ids.join("/");
    if (!hitSig.has(word)) hitSig.set(word, new Set());
    if (hitSig.get(word).has(sig)) return;
    hitSig.get(word).add(sig);
    const list = hits.get(word) || [];
    list.push({ kind: s.kind, ids: s.ids, si: s.si, len: s.text.length });
    hits.set(word, list);
  });
});

const index = {};
let totalRefs = 0;
Array.from(hits.keys()).sort().forEach((word) => {
  const picked = [];
  const perKind = {};
  hits.get(word)
    .sort((a, b) => (KIND_RANK[a.kind] - KIND_RANK[b.kind]) || (a.len - b.len) || (a.si - b.si))
    .forEach((h) => {
      if (picked.length >= MAX_PER_WORD) return;
      if ((perKind[h.kind] || 0) >= MAX_PER_KIND) return;
      perKind[h.kind] = (perKind[h.kind] || 0) + 1;
      picked.push([h.kind].concat(h.ids));
    });
  if (picked.length) {
    index[word] = picked;
    totalRefs += picked.length;
  }
});

const meta = {
  source: "in-repo CET-6 materials only",
  builder: "scripts/build_word_sentences.js",
  words: Object.keys(index).length,
  refs: totalRefs,
  sentences: sentences.length,
  maxPerWord: MAX_PER_WORD,
  maxPerKind: MAX_PER_KIND
};

const body = "/* 词汇工坊索引：词 → 站内原句的引用（听力句 / 翻译句 / 经典句 / 范文句 / 短语与搭配例句 / 高级词例句）\n" +
  "   由 scripts/build_word_sentences.js 生成，不要手改；正文仍从各自数据文件读取，这里只存定位与 8 字符指纹。\n" +
  "   语料仅限本仓库自带材料，不代表官方真题出处。 */\n" +
  "window.CET6_WORD_SENTENCES = " + JSON.stringify({ meta, index }) + ";\n";

if (CHECK) {
  const cur = fs.existsSync(path.join(ROOT, OUT)) ? fs.readFileSync(path.join(ROOT, OUT), "utf8") : "";
  if (cur !== body) {
    console.error("FAIL 词汇工坊索引与生成结果不一致：请跑 node scripts/build_word_sentences.js");
    process.exit(1);
  }
  console.log("PASS 词汇工坊索引一致 ·", meta.words, "词 ·", meta.refs, "条引用");
  process.exit(0);
}

fs.writeFileSync(path.join(ROOT, OUT), body, "utf8");
const kb = (fs.statSync(path.join(ROOT, OUT)).size / 1024).toFixed(1);
console.log("写出", OUT, kb + " KB ·", "词", meta.words, "引用", meta.refs, "候选句", meta.sentences);
const byKind = {};
Object.keys(index).forEach((w) => index[w].forEach((ref) => { byKind[ref[0]] = (byKind[ref[0]] || 0) + 1; }));
console.log("类型分布", JSON.stringify(byKind));
