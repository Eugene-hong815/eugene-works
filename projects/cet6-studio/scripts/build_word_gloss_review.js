/* 生成 data/word-gloss-review.js：非核心词的主释义复核层。
   用法：
     node scripts/build_word_gloss_review.js          生成
     node scripts/build_word_gloss_review.js --check  只校验

   来源与优先级：
   1. 人工复核表 MANUAL（下面的对象）：逐词写死的常用义，最高优先；
   2. 四级 / 六级词表（KyleBing/english-vocabulary，BSD-3-Clause）的同一词多条释义：
      按词性归组、按义项去重后，保留 2–4 个常用义，控制在 46 字内；
   3. 全词表原释义兜底（只用于极少数词表里没有候选行的词）。

   只覆盖 2742 核心词书之外的词；核心词书与 1308 条精讲 overlay 已有人工释义，
   由 `js/words-full.js` 的 glossOf 按 overlay > review > core > 原释义 取用。 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "data", "word-gloss-review.js");
const MAX_LEN = 46;

function loadWindowData(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), ctx, { filename: file });
  return ctx.window;
}

const fullWin = loadWindowData("data/words-full.js");
const coreWin = loadWindowData("data/words-core.js");
const ovWin = loadWindowData("data/words-full-overlay.js");
const FULL = fullWin.CET6_FULL_WORDS || [];
const CORE = new Map((coreWin.CET6_CORE_WORDS && coreWin.CET6_CORE_WORDS.words || [])
  .map((r) => [String(r[0]).toLowerCase(), r]));
const OVERLAY = ovWin.CET6_FULL_OVERLAY || {};

/* 人工复核：只写自动化容易丢义、或原词表本身缺义的词。
   格式：词 -> "词性 义项1，义项2；词性 义项3" */
const MANUAL = {
  strand: "n. 股，缕；海滨，滩；v. 使搁浅；使滞留，使受困",
  divert: "v. 使转向，使改道；转移（注意力）；使娱乐",
  clap: "v. 拍手，鼓掌；n. 拍手声，霹雳声",
  automatic: "adj. 自动的，机械的；无意识的；n. 自动手枪",
  circular: "adj. 圆的，循环的；n. 通知，传单",
  absent: "adj. 缺席的，不在场的；缺乏的；心不在焉的",
  accompany: "v. 陪伴，陪同；伴随；为…伴奏",
  radiant: "adj. 容光焕发的；灿烂的；辐射的",
  dreadful: "adj. 可怕的；糟透了的；极端的",
  crawl: "v. 爬行，蠕动；缓慢行进",
  float: "v. 漂浮，飘浮；使浮动；n. 彩车；鱼漂",
  stall: "n. 货摊，摊位；v. 熄火，抛锚；拖延",
  bounce: "v. （使）弹起，弹跳；n. 弹跳；活力",
  collapse: "v. 倒塌，崩溃；暴跌；折叠",
  discharge: "v. 准许离开；排出；放电；n. 排出（物）",
  mandate: "n. 授权，命令；任期；v. 强制执行",
  sideways: "adv. 从一边，向一边；斜着；adj. 斜向一边的",
  underline: "v. 在…下面画线；强调；n. 下划线",
  harness: "v. 利用，控制；给…上挽具；n. 马具，挽具",
  prescribe: "v. 开（药方）；规定；吩咐",
  flavor: "n. 味道，风味；特色；v. 给…调味",
  disgrace: "n. 耻辱，丢脸；v. 使丢脸，使失宠",
  clatter: "v. 发出咔嗒声；n. 咔嗒声，嘈杂声",
  hush: "v. 使安静；n. 寂静；int. 嘘",
  mop: "n. 拖把；v. 用拖把拖，擦",
  pickle: "n. 泡菜，腌菜；v. 腌制",
  slumber: "v. 熟睡；n. 睡眠，沉睡",
  tar: "n. 柏油，焦油；v. 涂焦油",
  ripple: "n. 涟漪，波纹；v. 起涟漪",
  plump: "adj. 丰满的；v. 使丰满，变丰满",
  taper: "v. 逐渐变细；n. 细蜡烛",
  mesh: "n. 网眼，网络；v. 啮合，协调",
  microwave: "n. 微波；微波炉；v. 用微波炉加热",
  bias: "n. 偏见，偏心；v. 使有偏见",
  invoice: "n. 发票；v. 开发票",
  mint: "n. 薄荷；造币厂；v. 铸造（硬币）",
  hull: "n. 外壳，船体；v. 去壳",
  guesstimate: "n. 大致估计；v. 粗略估计",
  justifiable: "adj. 可证明为正当的，有理由的",
};

function norm(s) {
  return String(s || "").normalize("NFKC")
    .replace(/\s+/g, " ")
    .replace(/\.\.\./g, "…")
    .replace(/,/g, "，").replace(/;/g, "；").replace(/:/g, "：")
    .replace(/\(/g, "（").replace(/\)/g, "）")
    .replace(/\s*([；，：])\s*/g, "$1")
    .replace(/(?<=[\u4e00-\u9fff）])\s+(?=[\u4e00-\u9fff（])/g, "")
    .trim();
}

function strip(s) {
  return norm(s).replace(/[\s，,。．.（）()；;：:…·、]/g, "").toLowerCase();
}

/* 按顶层分隔符切开，括号里的逗号不切（例：（尤指法庭上）推定，假定） */
function splitTop(s, sep) {
  const out = [];
  let depth = 0, cur = "";
  for (const ch of String(s || "")) {
    if (ch === "（" || ch === "(") depth += 1;
    else if ((ch === "）" || ch === ")") && depth > 0) depth -= 1;
    if (ch === sep && depth === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

function readList(file) {
  const raw = fs.readFileSync(path.join(ROOT, file), "utf8").replace(/^\uFEFF/, "");
  const groups = new Map();
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = line.split("\t");
    const w = String(cells[0] || "").trim().toLowerCase();
    const cn = cells.slice(1).join("\t").trim();
    if (!w || !cn) continue;
    if (!/^[a-z][a-z' .-]*$/.test(w)) continue;
    if (!groups.has(w)) groups.set(w, []);
    groups.get(w).push(cn);
  }
  return groups;
}

const CET6 = readList("research/cet/cet6.txt");
const CET4 = readList("research/cet/cet4.txt");

const POS_RE = /(?:^|\s)(n|vt|vi|v|adj|adv|prep|conj|pron|num|int|aux|suff)\.\s*/gi;
function normPos(p) {
  const k = String(p || "").toLowerCase();
  if (k === "vt." || k === "vi." || k === "v.") return "v.";
  return k;
}

/* 把一条候选释义拆成 [{pos, senses:[...]}]；pos 统一 v/vt/vi */
function parseLine(text) {
  const s = norm(text).replace(/n&\s*(?:vt|vi|v)\.\s*/gi, "v. ");
  const groups = [];
  let curPos = "", prev = 0, m;
  POS_RE.lastIndex = 0;
  const push = (pos, body) => {
    pos = normPos(pos);
    const senses = splitTop(body, "；").flatMap((chunk) => splitTop(chunk, "，"));
    if (!senses.length) return;
    let g = groups.find((x) => x.pos === pos);
    if (!g) { g = { pos, senses: [] }; groups.push(g); }
    senses.forEach((x) => addSense(g.senses, x));
  };
  while ((m = POS_RE.exec(s))) {
    const body = s.slice(prev, m.index).trim();
    if (body) push(curPos, body);
    curPos = m[1] + ".";
    prev = POS_RE.lastIndex;
  }
  const tail = s.slice(prev).trim();
  if (tail) push(curPos, tail);
  return groups.filter((g) => g.senses.length);
}

function addSense(list, piece) {
  const sp = strip(piece);
  if (!sp) return;
  for (let i = 0; i < list.length; i++) {
    const so = strip(list[i]);
    if (!so) continue;
    if (so === sp) return;
    if (so.includes(sp)) return;
    if (sp.includes(so) && [...sp].length > [...so].length + 2) { list[i] = piece; return; }
  }
  list.push(piece);
}

function sourceGroups(word) {
  const lines = (CET6.get(word) || []).concat(CET4.get(word) || []).map(norm).filter(Boolean);
  const parsed = lines.map(parseLine).filter((g) => g.length);
  if (!parsed.length) return [];
  /* 以词性组最多、义项最多的一条作底，再把其他行缺的词性补进来 */
  parsed.sort((a, b) => {
    const sa = a.length * 10 + a.reduce((n, g) => n + g.senses.length, 0);
    const sb = b.length * 10 + b.reduce((n, g) => n + g.senses.length, 0);
    return sb - sa;
  });
  const out = [];
  for (const g of parsed[0]) out.push({ pos: g.pos, senses: g.senses.slice() });
  for (const line of parsed.slice(1)) {
    for (const g of line) {
      let t = out.find((x) => x.pos === g.pos);
      if (!t) { out.push({ pos: g.pos, senses: g.senses.slice(0, 2) }); continue; }
      g.senses.forEach((s) => addSense(t.senses, s));
    }
  }
  return out;
}

function compose(groups, maxLen) {
  const list = groups.filter((g) => g.senses.length).map((g) => ({ pos: g.pos, senses: g.senses.slice() }));
  if (!list.length) return "";
  /* 每组先留前 4 个义项；动词组优先保留常见搭配 */
  list.forEach((g) => { g.senses = g.senses.slice(0, 3); });
  const render = () => list
    .filter((g) => g.senses.length)
    .map((g) => (g.pos ? g.pos + " " : "") + g.senses.join("，"))
    .join("；");
  let text = render();
  /* 超长时从最后一组、最后一条义项往回删；每组至少留一条 */
  while ([...text].length > maxLen) {
    let last = null;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].senses.length > 1) { last = list[i]; break; }
    }
    if (last) {
      last.senses.pop();
    } else {
      if (list.length > 1) list.pop();
      else { list[0].senses = list[0].senses.slice(0, 1); break; }
    }
    text = render();
  }
  return render();
}

function main() {
  const rows = [];
  const missing = [];
  for (const r of FULL) {
    const key = String(r[0]).toLowerCase();
    if (OVERLAY[key]) continue;
    const manual = MANUAL[key];
    if (CORE.has(key) && !manual) continue;
    const text = manual || compose(sourceGroups(key), MAX_LEN) || norm(r[2]);
    if (!text) { missing.push(key); continue; }
    rows.push([key, text]);
  }
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  if (missing.length) throw new Error("缺释义：" + missing.slice(0, 10).join(", "));

  const max = rows.reduce((n, r) => Math.max(n, [...r[1]].length), 0);
  /* 同词性组内不许重复义项；不同词性之间同一个中文义（如 n./v. 暂停）是正常词典写法，不拦 */
  const bad = rows.filter((r) => r[1].split("；").some((group) => {
    const pieces = group.replace(/^(?:n|v|adj|adv|vt|vi|prep|conj|pron|num|int|aux|suff)\.\s*/, "")
      .split("，").map(strip).filter(Boolean);
    return pieces.length !== new Set(pieces).size;
  }));
  if (bad.length) throw new Error("仍有重复义项：" + bad.slice(0, 5).map((r) => r[0] + ":" + r[1]).join(" | "));

  const lines = rows.map(([w, cn]) => `  ${JSON.stringify(w)}: ${JSON.stringify(cn)},`);
  const text = `/* 非核心词主释义复核层：由 scripts/build_word_gloss_review.js 生成，不要手改。
   覆盖 2742 核心词书之外、1308 条精讲 overlay 之内的词（共 ${rows.length} 个）：
   多来源按词性归组、义项去重后保留日常最常用的 2–4 个义，控制在 ${MAX_LEN} 字内；
   人工复核表优先，未覆盖的词取四级 / 六级词表的候选释义。
   取用顺序见 js/words-full.js：overlay > review > 核心词书 > 原词表释义。
   来源许可：KyleBing/english-vocabulary（BSD-3-Clause）。 */
window.CET6_GLOSS_REVIEW = {
${lines.join("\n")}
};
`;
  if (process.argv.includes("--check")) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (current !== text) {
      console.error("!! data/word-gloss-review.js 与生成结果不一致，请重新运行生成");
      process.exit(1);
    }
    console.log("OK", rows.length, "词，最长", max, "字");
    return;
  }
  fs.writeFileSync(OUT, text, "utf8");
  console.log("写入", OUT, rows.length, "词，最长", max, "字");
}

main();
