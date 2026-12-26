#!/usr/bin/env node
/* 扫 audio/ 目录，生成「哪些词有本地真人音频」清单给整表刷词用。
   只收 -uk 与 -us 两套都在的词：缺一套的话切口音就会静默回落到联网。
   用法：node scripts/build_word_audio_manifest.js [--check] */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const AUDIO = path.join(ROOT, "audio");
const OUT = path.join(ROOT, "data", "words-audio.js");

function scan() {
  if (!fs.existsSync(AUDIO)) return [];
  const uk = new Set();
  const us = new Set();
  fs.readdirSync(AUDIO, { withFileTypes: true }).forEach((ent) => {
    if (!ent.isFile() || !ent.name.endsWith(".mp3")) return;
    const m = ent.name.match(/^(.*)-(uk|us)\.mp3$/);
    if (!m) return;
    (m[2] === "uk" ? uk : us).add(m[1]);
  });
  return [...uk].filter((w) => us.has(w)).sort((a, b) => a.localeCompare(b));
}

function render(words) {
  return "/* 由 scripts/build_word_audio_manifest.js 生成，不要手改。\n" +
    "   两套口音（-uk / -us）都在本地的精讲词，整表刷词优先用它们：离线可用、不占网络。 */\n" +
    "window.CET6_LOCAL_AUDIO = [\n" +
    words.map((w) => `  "${w}"`).join(",\n") + "\n];\n";
}

const words = scan();
const body = render(words);
if (process.argv.indexOf("--check") >= 0) {
  if (!fs.existsSync(OUT)) {
    console.error("缺 data/words-audio.js，请先跑 node scripts/build_word_audio_manifest.js");
    process.exit(1);
  }
  const cur = fs.readFileSync(OUT, "utf8");
  if (cur !== body) {
    console.error(`音频清单与 audio/ 目录不一致（磁盘 ${words.length} 个，文件里 ${(cur.match(/"/g) || []).length / 2} 个）`);
    process.exit(1);
  }
  console.log(`音频清单一致：${words.length} 个词两套口音都在`);
  process.exit(0);
}
fs.writeFileSync(OUT, body, "utf8");
console.log(`写入 data/words-audio.js：${words.length} 个词`);
