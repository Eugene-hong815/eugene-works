/* 翻译内容门禁：新增素材字段完整、合并后数量正确、无重复，段落长度与句级批注达标。 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const files = Array.from(html.matchAll(/<script src="(data\/translation[^"]+)"><\/script>/g), (m) => m[1]);
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const file of files) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx, { filename: file });
}

const T = ctx.window.CET6_TRANSLATION || {};
const E = ctx.window.CET6_TRANSLATION_ENRICHMENT || {};
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (value) => String(value || "").trim();
const lower = (value) => text(value).toLowerCase();
/* 术语总数是硬闸，改一处要同步三处：本文件、scripts/verify_assertions.js 的 57/60 号闸、
   docs/requirements-and-status.md。为免漏改，这里只认下面这一个常量。
   2026-12-11：台账验证批准后新增「具身智能」→ 243。
   2026-12-17：课堂笔记整理新增「双碳」「智能体」→ 245，并各配一条表达 → 178。 */
const EXPECT_TERMS = 245;
const EXPECT_EXPRESSIONS = 178;

const duplicates = (rows, key, label) => {
  const seen = new Set();
  const dup = new Set();
  for (const row of rows) {
    const value = key === "en" ? lower(row[key]) : text(row[key]);
    if (!value) continue;
    if (seen.has(value)) dup.add(value);
    seen.add(value);
  }
  check(dup.size === 0, label + "重复：" + Array.from(dup).slice(0, 5).join(" / "));
};

check(files.some((f) => f === "data/translation-enrichment.js"), "index.html 未按顺序加载 translation-enrichment.js");
check((T.terms || []).length === EXPECT_TERMS, "术语应为 " + EXPECT_TERMS + "，实际 " + (T.terms || []).length);
check((T.expressions || []).length === EXPECT_EXPRESSIONS, "表达应为 " + EXPECT_EXPRESSIONS + "，实际 " + (T.expressions || []).length);
check((T.classics || []).length === 26, "经典句应为 26，实际 " + (T.classics || []).length);
check((T.passages || []).length === 17, "段落应为 17，实际 " + (T.passages || []).length);
check((E.terms || []).length === 42, "新增术语应为 42，实际 " + (E.terms || []).length);
check((E.expressions || []).length === 36, "新增表达应为 36，实际 " + (E.expressions || []).length);
check((E.classics || []).length === 8, "新增经典句应为 8，实际 " + (E.classics || []).length);
check((E.passages || []).length === 3, "新增段落应为 3，实际 " + (E.passages || []).length);
check((E.terms || []).filter((x) => text(x.source && x.source.url) && text(x.source && x.source.accessed)).length >= 18,
  "至少 18 个新术语应保留来源 URL 与访问日期");

const topicIds = new Set((T.topics || []).map((x) => x.id));
for (const [i, row] of (E.terms || []).entries()) {
  const label = "新增术语#" + (i + 1);
  check(text(row.cn) && text(row.en) && text(row.note) && text(row.example), label + " 中英/记忆点/例句不完整");
  check(topicIds.has(row.cat), label + " 分类无效：" + row.cat);
}
for (const [i, row] of (E.expressions || []).entries()) {
  const label = "新增表达#" + (i + 1);
  check(text(row.cn) && text(row.en) && text(row.note) && text(row.example), label + " 中英/用法/例句不完整");
  check(topicIds.has(row.topic), label + " 话题无效：" + row.topic);
}
for (const [i, row] of (E.classics || []).entries()) {
  const label = "新增经典句#" + (i + 1);
  check(text(row.id) && text(row.cn) && text(row.en) && text(row.note), label + " id/中英/注释不完整");
  check(topicIds.has(row.topic), label + " 话题无效：" + row.topic);
}
for (const [i, row] of (E.passages || []).entries()) {
  const label = "新增段落#" + (i + 1);
  const chars = Array.from(text(row.cn).replace(/\s/g, "")).length;
  check(text(row.id) && text(row.title) && topicIds.has(row.topic), label + " id/标题/话题不完整");
  check(chars >= 180 && chars <= 210, label + " 中文长度 " + chars + "，应在 180–210 字符（含标点）");
  check(row.source && row.source.verified === false && /原创/.test(text(row.source.note)), label + " 必须标为原创改编且非官方答案");
  check(Array.isArray(row.sentences) && row.sentences.length >= 4 && row.sentences.length <= 6, label + " 句数应在 4–6");
  for (const [j, sent] of (row.sentences || []).entries()) {
    check(text(sent.cn) && text(sent.en), label + " 第 " + (j + 1) + " 句中英不完整");
    check(Array.isArray(sent.notes) && sent.notes.length >= 2, label + " 第 " + (j + 1) + " 句至少两条批注");
    check(Array.isArray(sent.expressions) && sent.expressions.length >= 1, label + " 第 " + (j + 1) + " 句至少一个可复用表达");
  }
  check(text(row.takeaways), label + " 缺段落 takeaways");
}

duplicates(T.terms || [], "cn", "术语中文");
duplicates(E.terms || [], "en", "新增术语英文");
duplicates(T.expressions || [], "en", "表达英文");
duplicates(T.classics || [], "cn", "经典句中文");
duplicates(T.passages || [], "id", "段落 id");

const termCn = new Set((T.terms || []).map((x) => text(x.cn)));
const exprEn = new Set((T.expressions || []).map((x) => lower(x.en)));
const classicCn = new Set((T.classics || []).map((x) => text(x.cn)));
const passageIds = new Set((T.passages || []).map((x) => text(x.id)));
for (const row of E.terms || []) check(termCn.has(text(row.cn)), "新增术语未合并：" + row.cn);
for (const row of E.expressions || []) check(exprEn.has(lower(row.en)), "新增表达未合并：" + row.en);
for (const row of E.classics || []) check(classicCn.has(text(row.cn)), "新增经典句未合并：" + row.cn);
for (const row of E.passages || []) check(passageIds.has(text(row.id)), "新增段落未合并：" + row.id);

const allTerms = (T.terms || []).map((x) => text(x.cn)).join("|");
const allTermEn = (T.terms || []).map((x) => text(x.en)).join("|");
const allExpr = (T.expressions || []).map((x) => text(x.en)).join("|");
check(/银发经济/.test(allTerms) && /silver economy/i.test(allTermEn), "缺银发经济术语");
check(/双碳/.test(allTerms) && /dual carbon goals/i.test(allTermEn) && /智能体/.test(allTerms) && /AI agent/i.test(allTermEn), "缺双碳或智能体术语");
check(/文化自信/.test(allTerms) && /cultural confidence/i.test(allTermEn), "缺文化自信术语");
check(/智能网联汽车/.test(allTerms) && /intelligent connected vehicles/i.test(allTermEn), "缺智能网联汽车术语");
check(/应对人口老龄化/.test((T.expressions || []).map((x) => text(x.cn)).join("|"))
  && /address population aging/i.test(allExpr), "缺应对人口老龄化表达");
check(/继承和弘扬中华优秀传统文化/.test((T.expressions || []).map((x) => text(x.cn)).join("|"))
  && /inherit and promote fine traditional Chinese culture/i.test(allExpr), "缺传统文化表达");

vm.runInContext(fs.readFileSync(path.join(root, "data/words-full-exam.js"), "utf8"), ctx, { filename: "data/words-full-exam.js" });
const examWords = ctx.window.CET6_FULL_EXAM || {};
check((examWords.immersive || 0) > 0, "新增术语 immersive 未进入站内材料词频");

if (failures.length) {
  console.error("FAIL 翻译内容门禁：" + failures.length + " 项");
  for (const item of failures) console.error(" - " + item);
  process.exit(1);
}
console.log("PASS 翻译内容门禁：" + EXPECT_TERMS + " 术语 / " + EXPECT_EXPRESSIONS + " 表达 / 26 经典句 / 17 段落；新增 42+36+8+3，字段完整、无重复、来源审计与段落批注达标。");
