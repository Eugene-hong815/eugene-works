/* 生词本 · 数据装配
   输入：printables/myshelf/words.txt（从用户生词本抄来的 159 个词）
        站内数据层（音标 / 词性释义 / 叠加层例句 / 真题频度 / WordNet 关系）
        printables/myshelf/relations.json（scripts/build_myshelf_relations.py 产出的 WordNet 关系）
        printables/myshelf/parts/part*.json（人工撰写的义项、英文释义、例句、搭配、提示）
   输出：printables/myshelf/data.json —— 生词本册子用的完整词条

   用法：
     node scripts/build_myshelf_data.js skeleton   # 只出骨架与切片
     node scripts/build_myshelf_data.js merge      # 合并关系与人工内容，出最终 data.json
*/
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "printables", "myshelf");
const ctx = { window: {} };
vm.createContext(ctx);
function run(file) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
}

const DATA_SCRIPTS = [...fs.readFileSync(path.join(ROOT, "index.html"), "utf8")
  .matchAll(/<script src="(data\/[^"]+)"><\/script>/g)].map(m => m[1]);
DATA_SCRIPTS.forEach(run);

const W = ctx.window;
const FULL = new Map((W.CET6_FULL_WORDS || []).map(r => [String(r[0]).toLowerCase(), r]));
const OVERLAY = W.CET6_FULL_OVERLAY || {};
const TIER = W.CET6_CET_TIER || {};
const FREQ = W.CET6_CET_FREQ || {};
const LEVEL = W.CET6_CET_LEVEL || {};
const SITE_REL = W.CET6_WORD_RELATIONS || {};
const ADV = (W.CET6_VOCAB_NOTES && W.CET6_VOCAB_NOTES.advanced) || [];
const ADV_MAP = new Map(ADV.map(x => [String(x.word).toLowerCase(), x]));
const CUSTOM_META = W.CET6_CUSTOM_META || {};
const CUSTOM = (W.CET6_CUSTOM_WORDS || []);
const CUSTOM_MAP = new Map(CUSTOM.map(x => [String(x.word).toLowerCase(), x]));

/* 站内音标层只覆盖 3991 词表里的词；本册的词可能不在词表内，
   所以直接读 research/ipa 下的 ipa-dict（MIT）原始表取音标。 */
function loadIpa(file) {
  const map = new Map();
  const text = fs.readFileSync(path.join(ROOT, "research", "ipa", file), "utf8");
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith(";;;") || line.startsWith("#")) continue;
    const parts = line.split("\t");
    if (parts.length < 2) continue;
    const w = parts[0].trim().toLowerCase();
    if (!w || w.includes(" ") || map.has(w)) continue;
    map.set(w, parts[1].trim());
  }
  return map;
}
const IPA_UK = loadIpa("en_UK.txt");
const IPA_US = loadIpa("en_US.txt");

const TIER_LABEL = { hot: "频考", often: "常考", seen: "偶考" };
const TIER_RANK = { hot: 0, often: 1, seen: 2 };
const BAND_LABEL = { high: "通用高频", mid: "通用中频", low: "通用低频", zero: "通用未收录" };

function cleanGloss(raw) {
  if (!raw) return "";
  const seen = new Set();
  const out = [];
  for (const piece of String(raw).split(/[;；,，、/]/)) {
    const t = piece.trim().replace(/\s+/g, " ").trim();
    if (!t || t.length < 2) continue;
    const key = t.replace(/[，,、\s]/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out.join("；");
}

const rawWords = fs.readFileSync(path.join(DIR, "words.txt"), "utf8")
  .split(/\r?\n/).map(s => s.trim()).filter(Boolean);
/* 生词本里同一个词可能记了两遍（Exert 出现两次）。词典册子按词条去重，
   重复情况打印出来，由人工确认，不静默吞掉。 */
const seenWord = new Set();
const dupes = [];
const words = [];
for (const w of rawWords) {
  const k = w.toLowerCase();
  if (seenWord.has(k)) { dupes.push(k); continue; }
  seenWord.add(k);
  words.push(w);
}

const skeleton = words.map((raw, i) => {
  const key = raw.toLowerCase();
  const row = FULL.get(key);
  const tier = TIER[key] || null;
  const fr = FREQ[key] || null;
  const ov = OVERLAY[key] || null;
  const adv = ADV_MAP.get(key) || null;
  const cust = CUSTOM_MAP.get(key) || null;
  const meta = CUSTOM_META[key] || null;
  const rel = SITE_REL[key] || null;
  const uk = IPA_UK.get(key) || "";
  const us = IPA_US.get(key) || "";
  return {
    index: i,
    word: key,
    original: raw,
    pos: row ? String(row[1] || "") : (cust ? cust.pos || "" : ""),
    band: row ? String(row[3] || "") : "",
    tier,
    tierLabel: tier ? TIER_LABEL[tier] : "",
    count: fr ? fr[0] : 0,
    sets: fr ? fr[1] : 0,
    level: LEVEL[key] || "",
    ipa: { uk, us },
    glossRaw: row ? cleanGloss(row[2]) : "",
    overlay: ov ? { gloss: ov[0] || "", ex: ov[1] || "", excn: ov[2] || "" } : null,
    adv: adv ? { note: adv.note || "", example: adv.example || "", exampleCn: adv.exampleCn || "" } : null,
    customMeta: meta && !meta.error ? { ipa: meta.ipa || "", example: meta.example || "" } : null,
    siteRelations: rel || null,
    inWordList: !!row
  };
});

/* 排序口径：先真题频度档（频考→常考→偶考→未统计），同档内按六级新增优先、
   再按覆盖套数与出现次数从高到低；与站内每日记忆同一条优先序。 */
function sortKey(e) {
  const tier = e.tier || "none";
  const tRank = TIER_RANK[tier] === undefined ? 3 : TIER_RANK[tier];
  const lRank = e.level === "c6" ? 0 : e.level === "c4" ? 1 : 2;
  return [tRank, lRank, -e.sets, -e.count, e.word];
}

const sorted = skeleton.slice().sort((a, b) => {
  const ka = sortKey(a), kb = sortKey(b);
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] < kb[i]) return -1;
    if (ka[i] > kb[i]) return 1;
  }
  return 0;
});

const stage = process.argv[2] || "merge";

if (stage === "skeleton") {
  fs.writeFileSync(path.join(DIR, "skeleton.json"), JSON.stringify(skeleton, null, 1), "utf8");
  /* 切成 4 份给人工撰写用；每份同时带上已有素材，减少重复劳动 */
  const per = Math.ceil(skeleton.length / 4);
  for (let i = 0; i < 4; i++) {
    const slice = skeleton.slice(i * per, (i + 1) * per);
    fs.writeFileSync(path.join(DIR, "slices", `slice${i + 1}.json`), JSON.stringify(slice, null, 1), "utf8");
  }
  const stats = {
    total: skeleton.length,
    inWordList: skeleton.filter(e => e.inWordList).length,
    ipaUk: skeleton.filter(e => e.ipa.uk).length,
    ipaUs: skeleton.filter(e => e.ipa.us).length,
    ipaUkOnlyFallback: skeleton.filter(e => !e.ipa.uk && e.ipa.us).length,
    withOverlay: skeleton.filter(e => e.overlay && e.overlay.ex).length,
    withAdv: skeleton.filter(e => e.adv).length,
    withCustom: skeleton.filter(e => e.customMeta).length,
    withSiteRel: skeleton.filter(e => e.siteRelations).length,
    tier: {
      hot: skeleton.filter(e => e.tier === "hot").length,
      often: skeleton.filter(e => e.tier === "often").length,
      seen: skeleton.filter(e => e.tier === "seen").length,
      none: skeleton.filter(e => !e.tier).length
    },
    level: {
      c6: skeleton.filter(e => e.level === "c6").length,
      c4: skeleton.filter(e => e.level === "c4").length,
      none: skeleton.filter(e => !e.level).length
    }
  };
  console.log(JSON.stringify(stats, null, 1));
  if (dupes.length) console.log("生词本里重复记过的词：", dupes.join(" "));
  console.log("sort head:", sorted.slice(0, 8).map(e => e.word).join(" "));
  process.exit(0);
}

/* ---------------- merge ---------------- */
const relPath = path.join(DIR, "relations.json");
const relData = fs.existsSync(relPath) ? JSON.parse(fs.readFileSync(relPath, "utf8")) : {};
const parts = [];
for (const f of fs.readdirSync(path.join(DIR, "parts")).sort()) {
  if (!f.endsWith(".json")) continue;
  const arr = JSON.parse(fs.readFileSync(path.join(DIR, "parts", f), "utf8"));
  arr.forEach(p => parts.push(p));
}
const authored = new Map();
parts.forEach(p => {
  const k = String(p.word || "").toLowerCase();
  if (!k) return;
  if (authored.has(k)) {
    /* 同一个词被两片同时写出来（生词本里重复记过）：保留先到的，不报错 */
    console.log("  重复词条（保留先写的）：" + k);
    return;
  }
  authored.set(k, p);
});

function cnOf(word) {
  const row = FULL.get(String(word).toLowerCase());
  return row ? cleanGloss(row[2]) : "";
}

const entries = skeleton.map(e => {
  const a = authored.get(e.word) || {};
  const rel = relData[e.word] || e.siteRelations || {};
  const pick = (list, n) => (list || []).slice(0, n).map(x => ({
    word: x.word || x,
    cn: x.cn || cnOf(x.word || x)
  })).filter(x => x.cn);
  const relOut = {
    syn: pick(rel.syn, 3),
    near: pick(rel.near, 3),
    drv: pick(rel.drv, 3),
    ant: pick(rel.ant, 2)
  };
  return {
    word: e.word,
    original: e.original,
    pos: e.pos,
    band: e.band,
    bandLabel: BAND_LABEL[e.band] || "",
    tier: e.tier,
    tierLabel: e.tierLabel,
    count: e.count,
    sets: e.sets,
    level: e.level,
    levelLabel: e.level === "c6" ? "六级新增" : e.level === "c4" ? "四级基础" : "",
    ipa: e.ipa,
    senses: a.senses || [],
    glossEn: a.glossEn || "",
    examples: a.examples || [],
    collocations: a.collocations || [],
    note: a.note || "",
    confusables: a.confusables || [],
    relations: relOut,
    glossRaw: e.glossRaw,
    source: {
      overlay: !!(e.overlay && e.overlay.ex),
      siteRelations: !!e.siteRelations,
      inWordList: e.inWordList
    }
  };
});

const order = sorted.map(e => e.word);
entries.sort((a, b) => order.indexOf(a.word) - order.indexOf(b.word));

fs.writeFileSync(path.join(DIR, "data.json"), JSON.stringify(entries, null, 1), "utf8");

/* ---------------- 校验 ---------------- */
const problems = [];
for (const e of entries) {
  if (!e.ipa.uk && !e.ipa.us) problems.push(e.word + " 无音标");
  if (!e.senses.length) problems.push(e.word + " 无中文义项");
  if (!e.glossEn) problems.push(e.word + " 无英文释义");
  if (e.examples.length < 2) problems.push(e.word + " 例句不足 2 条");
  if (e.examples.some(x => !x.en || !x.cn)) problems.push(e.word + " 例句缺中文或英文");
  if (!e.collocations.length) problems.push(e.word + " 无常用搭配");
  if (!e.note) problems.push(e.word + " 无提示");
}
const missing = skeleton.filter(e => !authored.has(e.word)).map(e => e.word);
if (missing.length) problems.push("未撰写：" + missing.join(" "));
const relCovered = entries.filter(e => Object.values(e.relations).some(x => x.length)).length;
console.log(`词条 ${entries.length} · 已撰写 ${authored.size} · 关系覆盖 ${relCovered}`);
console.log(`问题 ${problems.length} 条`);
problems.slice(0, 40).forEach(p => console.log("  - " + p));
if (problems.length) process.exit(1);
