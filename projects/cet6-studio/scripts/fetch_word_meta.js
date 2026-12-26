const fs = require("fs");
const vm = require("vm");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync("data/words.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-extra.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-extra-batch2.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-extra-batch3.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-extra-batch4.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-merge.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/vocab-notes.js", "utf8"), ctx);
vm.runInContext(fs.readFileSync("data/words-custom.js", "utf8"), ctx);

const base = new Set((ctx.window.CET6_WORDS || []).map((w) => w.word.toLowerCase()));
const adv = new Set((ctx.window.CET6_VOCAB_NOTES?.advanced || []).map((w) => w.word.toLowerCase()));
const words = (ctx.window.CET6_CUSTOM_WORDS || [])
  .map((w) => w.word)
  .filter((w) => !base.has(w.toLowerCase()) && !adv.has(w.toLowerCase()));

const out = {};
async function one(word) {
  try {
    const res = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word), { signal: AbortSignal.timeout(9000) });
    if (!res.ok) { out[word] = { error: "HTTP " + res.status }; return; }
    const data = await res.json();
    const entry = Array.isArray(data) ? data[0] : null;
    if (!entry) { out[word] = { error: "not found" }; return; }
    let phonetic = entry.phonetic || "";
    let uk = "";
    let us = "";
    for (const p of entry.phonetics || []) {
      const audio = p.audio || "";
      if (audio && audio.includes("-uk") && !uk) uk = audio;
      if (audio && audio.includes("-us") && !us) us = audio;
      if (!phonetic && p.text) phonetic = p.text;
    }
    let example = "";
    for (const m of entry.meanings || []) {
      for (const d of m.definitions || []) {
        if (d.example) { example = d.example; break; }
      }
      if (example) break;
    }
    out[word] = { phonetic, uk, us, example };
  } catch (e) {
    out[word] = { error: String(e.message || e).slice(0, 80) };
  }
}

(async () => {
  const queue = words.slice();
  const workers = Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const word = queue.shift();
      await one(word);
    }
  });
  await Promise.all(workers);
  fs.writeFileSync("research/word-api.json", JSON.stringify(out, null, 1), "utf8");
  const found = Object.values(out).filter((v) => !v.error).length;
  const examples = Object.values(out).filter((v) => v.example).length;
  const audio = Object.values(out).filter((v) => v.uk || v.us).length;
  console.log("words", words.length, "found", found, "examples", examples, "audio", audio);
})();
