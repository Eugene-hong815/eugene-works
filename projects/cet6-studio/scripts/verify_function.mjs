// 同步 Edge Function 的本地单测：只跑 cleanState 与 push/pull 逻辑，不连真库。
// 用法：node scripts/verify_function.mjs
const { application } = await import("../functions/routes.mjs");

const store = new Map();
let lastPayload = null;

const db = {
  from() {
    return {
      select() {
        return {
          eq: (col, val) => ({
            limit: () => {
              const row = store.get(val);
              return { data: row ? [{ payload: row.payload, version: row.version, updated_at: row.updated_at }] : [], error: null };
            }
          })
        };
      },
      insert(obj) {
        lastPayload = obj.payload;
        store.set(obj.key_hash, { payload: obj.payload, version: obj.version, updated_at: obj.updated_at });
        return { select: () => ({ data: [{ version: obj.version, updated_at: obj.updated_at }], error: null }) };
      },
      update(obj) {
        const chain = {
          filters: {},
          eq(col, val) {
            this.filters[col] = val;
            return this;
          },
          select() {
            const row = store.get(this.filters.key_hash);
            // 真实库里 version 不匹配时更新 0 行，这里复刻乐观并发语义
            const matched = row && row.version === this.filters.version;
            if (matched) {
              store.set(this.filters.key_hash, { payload: obj.payload, version: obj.version, updated_at: obj.updated_at });
              lastPayload = obj.payload;
              return { data: [{ version: obj.version, updated_at: obj.updated_at }], error: null };
            }
            return { data: [], error: null };
          },
          execute() {
            return chain.select();
          }
        };
        return chain;
      }
    };
  }
};

class BackendError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

const handle = application({ db, BackendError });
const KEY = "unit" + "test0123456789abcdef";

function call(action, payload) {
  const req = new Request("https://site/functions/v1/app?action=" + action, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://site" },
    body: JSON.stringify(payload)
  });
  return handle({ request: req }).then(async (res) => ({ status: res.status, body: await res.json() }));
}

const checks = [];
const ok = (name, pass, detail) => checks.push([name, !!pass, detail]);

const hostile = {
  key: KEY,
  baseVersion: 0,
  state: {
    fullGrades: { abandon: "unknown", bogus: "nope", longword: "familiar" },
    transMiss: {
      "terms|一带一路": { type: "terms", cn: "一带一路", en: "the Belt and Road", hits: 3, last: "2026-10-30" },
      "bad|x": { type: "nonsense", cn: "x", en: "y" },
      "long|x": { type: "classics", cn: "z", en: "w".repeat(900), hits: 900, last: "2026-01-01T00:00:00.000Z" },
      "empty|x": { type: "terms", cn: "", en: "y" }
    },
    customWords: [null, 3, { word: "keepme" }],
    progress: { a: { misses: 2 } },
    stats: { "2026-10-30": { fullReviewed: 30 } }
  }
};
hostile.state.fullGrades.__proto__ = "vague";
hostile.state.fullGrades.constructor = "vague";

const pushed = await call("push", hostile);
ok("push 接受合法请求", pushed.status === 200 && pushed.body.ok === true, JSON.stringify(pushed.body).slice(0, 60));
ok("fullGrades 丢弃非法档位", lastPayload.fullGrades.abandon === "unknown" && !("bogus" in lastPayload.fullGrades), JSON.stringify(lastPayload.fullGrades));
const ownKeys = Object.keys(lastPayload.fullGrades);
ok("原型键不被写入", !ownKeys.includes("__proto__") && !ownKeys.includes("constructor"), ownKeys.join(","));
ok("transMiss 保留合法项", !!lastPayload.transMiss["terms|一带一路"], JSON.stringify(Object.keys(lastPayload.transMiss || {})));
ok("transMiss 丢弃非法类型与空释义", !lastPayload.transMiss["bad|x"] && !lastPayload.transMiss["empty|x"], JSON.stringify(Object.keys(lastPayload.transMiss || {})));
ok("transMiss 夹住长度与计数", lastPayload.transMiss["long|x"].en.length === 300 && lastPayload.transMiss["long|x"].hits === 99 && lastPayload.transMiss["long|x"].last === "2026-01-01", JSON.stringify(lastPayload.transMiss["long|x"] || {}).slice(0, 60));
ok("customWords 过滤非对象", lastPayload.customWords.length === 1 && lastPayload.customWords[0].word === "keepme", JSON.stringify(lastPayload.customWords.map((w) => w.word)));

// writingLog：白名单类型、A1–E6 标签、日期格式、条数上限
const logPush = await call("push", {
  key: KEY,
  baseVersion: (lastPayload && lastPayload.version) || 1,
  state: {
    version: 2,
    writingLog: [
      { date: "2026-11-01", type: "写作", topic: "首句续写", words: 168, raw: 9, tags: ["A1", "C1", "D3", "ZZ9", "A1"], note: "自动体检" },
      { date: "bad-date", type: "写作", topic: "x", tags: ["A1"] },
      { date: "2026-11-02", type: "作文", topic: "y", tags: ["B2"] },
      { date: "2026-11-03", type: "模考", topic: "超长" + "字".repeat(200), words: 99999, raw: 88, tags: ["C3"] }
    ]
  }
});
ok("push writingLog 返回成功", !!logPush, JSON.stringify(logPush).slice(0, 40));
const log = lastPayload.writingLog || [];
ok("writingLog 丢弃非法日期", log.length === 3 && log.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date)), JSON.stringify(log.map((r) => r.date)));
ok("writingLog 只留合法标签并去重", JSON.stringify(log[0].tags) === '["A1","C1","D3"]', JSON.stringify(log[0].tags));
ok("writingLog 非法类型回落写作", log[1] && log[1].type === "写作", log[1] && log[1].type);
ok("writingLog 截断文本与数值", log[2].topic.length === 60 && log[2].words === 9999 && log[2].raw === 15, JSON.stringify({ t: log[2].topic.length, w: log[2].words, r: log[2].raw }));

const pulled = await call("pull", { key: KEY });
ok("pull 返回最后一次 push 的快照", pulled.status === 200 && JSON.stringify(pulled.body.state.writingLog) === JSON.stringify(lastPayload.writingLog), "v" + pulled.body.version);

// 听力：精听进度与模考记录的形状、上限与非法值处理
const listenPush = await call("push", {
  key: KEY,
  baseVersion: logPush.body.version,
  state: {
    version: 3,
    listenIntensive: {
      c1: { heard: [0, 1, 1, 2, 999, -3, 4.5], missed: [3], dict: { 0: "A".repeat(900), 2: "ok", "x": "bad key", 999: "越界" } },
      "../../etc/passwd": { heard: [0] },
      "toolong-passage-id-xyz": { heard: [0] },
      c2: "不是对象",
      p1: { heard: "不是数组", missed: [], dict: null }
    },
    wordUsage: (() => {
      const u = {
        date: "\uFF1D date back to \u8FFD\u6EAF\u5230",
        long: "A".repeat(250),
        "with space": "\u542B\u7A7A\u683C\u7684\u8BCD\u5F62\u4E5F\u5141\u8BB8",
        "../etc/passwd": "\u6076\u610f\u952E",
        UPPER: "\u5927\u5199\u952E",
        "3date": "\u6570\u5B57\u5F00\u5934",
        short: "   ",
        num: 42,
        obj: { a: 1 },
        ["x".repeat(40)]: "\u952E\u592A\u957F"
      };
      /* 词形键只允许字母（可带空格 / 撇号 / 连字符），所以造键要用纯字母，
         三个字母足够给出 900 个不重复的键。 */
      for (let i = 0; i < 900; i++) {
        const k = String.fromCharCode(97 + Math.floor(i / 676), 97 + Math.floor((i % 676) / 26), 97 + (i % 26));
        u[k] = "\u6570\u91CF\u5C01\u9876 " + i;
      }
      return u;
    })(),
    listenMocks: [
      { date: "2026-11-01", raw: 21, reported: 149, seconds: 940, byPassage: { c1: { right: 3, total: 4 }, l1: { right: 4, total: 4 }, "../x": { right: 9, total: 9 } } },
      { date: "坏日期", raw: 1 },
      { date: "2026-11-02", raw: 999, reported: -5, seconds: 99999, byPassage: "x" }
    ]
  }
});
ok("push 听力进度返回成功", listenPush.status === 200 && listenPush.body && listenPush.body.ok === true,
  JSON.stringify(listenPush.body).slice(0, 60));
const li = lastPayload.listenIntensive || {};
const c1 = li.c1 || {};
const lm = lastPayload.listenMocks || [];
ok("听力：非法篇号与非法值被丢弃", !Object.keys(li).some((k) => k.indexOf("/") >= 0 || k.length > 16) && !li["toolong-passage-id-xyz"] && !li.c2,
  Object.keys(li).join(","));
ok("听力：句下标去重、剔负数与非整数", JSON.stringify(c1.heard) === "[0,1,2]", JSON.stringify(c1.heard));
ok("听力：听写文本截断到 400、非数字键丢弃",
  (c1.dict || {})[0] && c1.dict[0].length === 400 && c1.dict[2] === "ok" && c1.dict.x === undefined && c1.dict[999] === undefined,
  JSON.stringify(Object.keys(c1.dict || {})));
ok("听力：dict 缺字段回落空对象", JSON.stringify(li.p1) === '{"heard":[],"missed":[],"dict":{}}', JSON.stringify(li.p1));
ok("听力：模考记录丢非法日期", lm.length === 2 && lm.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date)), JSON.stringify(lm.map((r) => r.date)));
ok("听力：得分与秒数被夹进合法区间",
  lm[0] && lm[0].raw === 21 && lm[1] && lm[1].raw === 35 && lm[1].reported === 0 && lm[1].seconds === 7200,
  JSON.stringify(lm.map((r) => [r.raw, r.reported, r.seconds])));
ok("听力：逐篇统计只留合法篇号", JSON.stringify((lm[0] || {}).byPassage) === '{"c1":{"right":3,"total":4},"l1":{"right":4,"total":4}}' &&
  JSON.stringify((lm[1] || {}).byPassage) === "{}", JSON.stringify((lm[0] || {}).byPassage));

// 用法笔记：键形状、值类型、截断与条数封顶
const wu = (lastPayload.wordUsage || {});
ok("用法：合法词形保留（含空格）", wu.date === "\uFF1D date back to \u8FFD\u6EAF\u5230" && !!wu["with space"],
  JSON.stringify(Object.keys(wu).slice(0, 3)));
ok("用法：恶意键、数字开头、超长键丢弃；大写键小写化保留",
  !wu["../etc/passwd"] && !wu["3date"] && !wu["x".repeat(40)]
  && !Object.keys(wu).some((k) => k.length > 32) && wu.UPPER === undefined && wu.upper === "\u5927\u5199\u952E",
  JSON.stringify({ keys: Object.keys(wu).filter((k) => k.length > 10).slice(0, 2), upper: !!wu.upper }));
ok("用法：空串与非字符串值丢弃", wu.short === undefined && wu.num === undefined && wu.obj === undefined,
  JSON.stringify([wu.short, wu.num, wu.obj]));
ok("用法：超长值截到 200 字", wu.long && wu.long.length === 200, String((wu.long || "").length));
ok("用法：条数封顶 800", Object.keys(wu).length === 800, String(Object.keys(wu).length));

// 用法工坊评档：客户端会把 usageDrill 放进同步快照，服务端必须保存并清洗
const drill = Object.create(null);
drill["edu-01"] = { k: "fuzzy", at: "2026-12-01T00:00:00.000Z" };
drill["tech-02"] = { k: "unknown", at: "x".repeat(60) };
drill["bad id!"] = { k: "known", at: "2026-12-01" };
drill["edu-02"] = { k: "nonsense", at: "2026-12-01" };
drill["edu-03"] = "unknown";
drill["__proto__"] = { k: "known", at: "2026-12-01" };
for (let i = 0; i < 305; i++) drill["x" + i] = { k: "known", at: "2026-12-01" };
const usagePush = await call("push", {
  key: KEY,
  baseVersion: listenPush.body.version,
  state: { version: 4, usageDrill: drill }
});
ok("push usageDrill 返回成功", usagePush.status === 200 && usagePush.body && usagePush.body.ok === true,
  JSON.stringify(usagePush.body).slice(0, 60));
const ud = lastPayload.usageDrill || {};
ok("usageDrill 保留合法评档并截断时间",
  ud["edu-01"] && ud["edu-01"].k === "fuzzy" && ud["tech-02"] && ud["tech-02"].at.length === 24,
  JSON.stringify({ edu: ud["edu-01"], at: ud["tech-02"] && ud["tech-02"].at.length }));
ok("usageDrill 丢弃非法 id、非法档位与非对象",
  !ud["bad id!"] && !ud["edu-02"] && !ud["edu-03"] && !Object.prototype.hasOwnProperty.call(ud, "__proto__"),
  JSON.stringify(Object.keys(ud).slice(0, 8)));
ok("usageDrill 条数封顶 300", Object.keys(ud).length === 300, String(Object.keys(ud).length));

let conflict = null;
try {
  conflict = await call("push", { key: KEY, baseVersion: 99, state: hostile.state });
} catch (e) {
  conflict = { status: e.status, body: null };
}
ok("版本冲突返回 409 与云端状态", conflict.status === 409 && !!(conflict.body && conflict.body.state), JSON.stringify(conflict.body && { e: conflict.body.error, v: conflict.body.version }));

const bad = await call("push", { key: "short", baseVersion: 0, state: {} }).catch((e) => ({ status: e.status }));
ok("非法同步码被拒绝", bad.status === 400, "status " + bad.status);

const health = await handle({ request: new Request("https://site/functions/v1/app?action=health", { method: "GET", headers: { origin: "https://site" } }) });
ok("健康检查 200", health.status === 200, JSON.stringify(await health.json()));

let failed = 0;
for (const [name, pass, detail] of checks) {
  if (!pass) failed += 1;
  console.log((pass ? "PASS " : "FAIL ") + name + (detail ? "  -> " + detail : ""));
}
console.log("函数单测 " + checks.length + " 项，失败 " + failed);
process.exit(failed ? 1 : 0);
