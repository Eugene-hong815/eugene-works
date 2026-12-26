const fs = require("fs");
const path = "research/word-api.json";
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const words = Object.entries(data).filter(([, v]) => v.error).map(([w]) => w);

async function one(word) {
  try {
    const res = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word), {
      signal: AbortSignal.timeout(12000),
      headers: { "user-agent": "CET6-Studio/1.0 (personal study tool)" }
    });
    if (!res.ok) return "HTTP " + res.status;
    const arr = await res.json();
    const entry = Array.isArray(arr) ? arr[0] : null;
    if (!entry) return "not found";
    let phonetic = entry.phonetic || "";
    let uk = "", us = "", example = "";
    for (const p of entry.phonetics || []) {
      const a = p.audio || "";
      if (a && a.includes("-uk") && !uk) uk = a;
      if (a && a.includes("-us") && !us) us = a;
      if (!phonetic && p.text) phonetic = p.text;
    }
    for (const m of entry.meanings || []) {
      for (const d of m.definitions || []) {
        if (d.example) { example = d.example; break; }
      }
      if (example) break;
    }
    data[word] = { phonetic, uk, us, example };
    return "ok";
  } catch (e) {
    return String(e.message || e).slice(0, 60);
  }
}

(async () => {
  for (let i = 0; i < words.length; i++) {
    const r = await one(words[i]);
    console.log(i + 1, words[i], r);
    await new Promise((x) => setTimeout(x, 1300));
  }
  fs.writeFileSync(path, JSON.stringify(data, null, 1), "utf8");
  const found = Object.values(data).filter((v) => !v.error).length;
  console.log("found", found, "of", Object.keys(data).length);
})();
