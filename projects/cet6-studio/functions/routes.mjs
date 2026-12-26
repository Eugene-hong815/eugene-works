// Personal progress sync for one user across devices.
// The sync code is a bearer secret; only its SHA-256 hash is stored.
const MAX_BODY_BYTES = 600_000;
const MAX_STATE_BYTES = 500_000;
const KEY_RE = /^[A-Za-z0-9_-]{16,128}$/;
const FULL_GRADES = new Set(["familiar", "vague", "unknown"]);
const TRANS_TYPES = new Set(["terms", "expressions", "classics"]);

export function application({ db, BackendError }) {
  const fail = (code, status) => { throw new BackendError(code, status); };
  const json = (body, status = 200, headers = {}) => Response.json(body, {
    status,
    headers: { "cache-control": "no-store", ...headers }
  });

  function cleanFullGrades(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out = {};
    let count = 0;
    for (const [word, value] of Object.entries(input)) {
      if (typeof word !== "string" || !word || word.length > 64) continue;
      if (word === "__proto__" || word === "constructor" || word === "prototype") continue;
      const grade = typeof value === "string" ? value : value && typeof value === "object" ? value.grade : "";
      if (!FULL_GRADES.has(grade)) continue;
      out[word] = grade;
      count += 1;
      if (count >= 5000) break;
    }
    return out;
  }

  function cleanCustomWords(input) {
    if (!Array.isArray(input)) return [];
    return input
      .filter((word) => word && typeof word === "object" && !Array.isArray(word))
      .slice(0, 500);
  }

  const LOG_TYPES = new Set(["写作", "翻译", "听力", "模考"]);
  const TAG_RE = /^[A-E][1-6]$/;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* 训练日志：只留白名单类型与 A1–E6 形式的标签，不存姓名与原文 */
  function cleanWritingLog(input) {
    if (!Array.isArray(input)) return [];
    const out = [];
    for (const row of input.slice(-200)) {
      if (!row || typeof row !== "object" || Array.isArray(row)) continue;
      if (typeof row.date !== "string" || !DATE_RE.test(row.date)) continue;
      const tags = [...new Set((Array.isArray(row.tags) ? row.tags : [])
        .filter((t) => typeof t === "string" && TAG_RE.test(t)))].slice(0, 20);
      out.push({
        date: row.date,
        type: LOG_TYPES.has(row.type) ? row.type : "写作",
        topic: typeof row.topic === "string" ? row.topic.slice(0, 60) : "",
        words: Math.max(0, Math.min(9999, Number(row.words) || 0)),
        raw: row.raw === null || row.raw === undefined ? null : Math.max(0, Math.min(15, Number(row.raw) || 0)),
        tags,
        note: typeof row.note === "string" ? row.note.slice(0, 80) : "",
        at: Number(row.at) || 0
      });
      if (out.length >= 200) break;
    }
    return out;
  }

  /* 用法工坊评档：客户端快照带 usageDrill，服务端必须同样保存；
     只认三档与真实条目 id，时间戳截到 ISO 长度，条数封顶。 */
  const USAGE_GRADES = new Set(["known", "fuzzy", "unknown"]);
  const USAGE_ID_RE = /^[a-z0-9-]{1,24}$/i;

  function cleanUsageDrill(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out = {};
    let count = 0;
    for (const [id, row] of Object.entries(input)) {
      if (count >= 300) break;
      if (!USAGE_ID_RE.test(id) || id === "__proto__" || id === "constructor" || id === "prototype") continue;
      if (!row || typeof row !== "object" || Array.isArray(row)) continue;
      if (!USAGE_GRADES.has(row.k)) continue;
      out[id] = { k: row.k, at: typeof row.at === "string" ? row.at.slice(0, 24) : "" };
      count += 1;
    }
    return out;
  }

  /* 用法笔记：按词形索引，键必须是小写英文词形，值截到 200 字，条数封顶。 */
  const USAGE_KEY_RE = /^[a-z][a-z'\- ]{0,31}$/;

  function cleanWordUsage(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out = {};
    let n = 0;
    for (const entry of Object.entries(input)) {
      if (n >= 800) break;
      const key = String(entry[0]).toLowerCase().trim();
      const raw = entry[1];
      if (!USAGE_KEY_RE.test(key) || typeof raw !== "string") continue;
      const text = raw.trim().slice(0, 200);
      if (!text) continue;
      out[key] = text;
      n += 1;
    }
    return out;
  }

  /* 听力：服务端只保证形状与上限（篇号是短 slug、句下标是 0–299 的整数、
     听写文本截断、条数封顶），篇号是否真的存在由客户端按语料裁剪。 */
  const LS_ID_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;

  function cleanIdxList(a) {
    return [...new Set((Array.isArray(a) ? a : [])
      .map((x) => Number(x)).filter((x) => Number.isInteger(x) && x >= 0 && x < 300))].slice(0, 300);
  }

  function cleanListenIntensive(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out = {};
    let ids = 0;
    for (const entry of Object.entries(input)) {
      if (ids++ >= 40) break;
      const id = entry[0];
      const raw = entry[1];
      if (!LS_ID_RE.test(id) || !raw || typeof raw !== "object" || Array.isArray(raw)) continue;
      const dict = {};
      const d = raw.dict && typeof raw.dict === "object" && !Array.isArray(raw.dict) ? raw.dict : {};
      let n = 0;
      for (const de of Object.entries(d)) {
        if (n++ >= 300) break;
        const i = Number(de[0]);
        if (Number.isInteger(i) && i >= 0 && i < 300 && typeof de[1] === "string") dict[i] = de[1].slice(0, 400);
      }
      out[id] = { heard: cleanIdxList(raw.heard), missed: cleanIdxList(raw.missed), dict };
    }
    return out;
  }

  function cleanListenMocks(input) {
    if (!Array.isArray(input)) return [];
    const out = [];
    for (const row of input.slice(-40)) {
      if (!row || typeof row !== "object" || Array.isArray(row)) continue;
      if (typeof row.date !== "string" || !DATE_RE.test(row.date)) continue;
      const by = {};
      const src = row.byPassage && typeof row.byPassage === "object" && !Array.isArray(row.byPassage) ? row.byPassage : {};
      let n = 0;
      for (const be of Object.entries(src)) {
        if (n++ >= 20) break;
        const id = be[0];
        const v = be[1];
        if (!LS_ID_RE.test(id) || !v || typeof v !== "object" || Array.isArray(v)) continue;
        by[id] = {
          right: Math.max(0, Math.min(20, Number(v.right) || 0)),
          total: Math.max(0, Math.min(20, Number(v.total) || 0))
        };
      }
      out.push({
        date: row.date,
        raw: Math.max(0, Math.min(35, Number(row.raw) || 0)),
        reported: Math.max(0, Math.min(249, Number(row.reported) || 0)),
        seconds: Math.max(0, Math.min(7200, Number(row.seconds) || 0)),
        byPassage: by
      });
    }
    return out;
  }

  function cleanTransMiss(input) {    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const out = {};
    let count = 0;
    for (const [key, row] of Object.entries(input)) {
      if (typeof key !== "string" || !key || key.length > 160) continue;
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      if (!row || typeof row !== "object" || Array.isArray(row)) continue;
      if (!TRANS_TYPES.has(row.type)) continue;
      const cn = typeof row.cn === "string" ? row.cn.slice(0, 120) : "";
      const en = typeof row.en === "string" ? row.en.slice(0, 300) : "";
      if (!cn || !en) continue;
      out[key] = {
        type: row.type,
        cn,
        en,
        hits: Math.max(0, Math.min(99, Number(row.hits) || 0)),
        last: typeof row.last === "string" ? row.last.slice(0, 10) : ""
      };
      count += 1;
      if (count >= 300) break;
    }
    return out;
  }

  function cleanState(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return null;
    const state = {
      version: 1,
      progress: input.progress && typeof input.progress === "object" ? input.progress : {},
      notes: input.notes && typeof input.notes === "object" ? input.notes : {},
      pending: Array.isArray(input.pending) ? input.pending.slice(0, 80) : [],
      customWords: cleanCustomWords(input.customWords),
      fullGrades: cleanFullGrades(input.fullGrades),
      transMiss: cleanTransMiss(input.transMiss),
      wordUsage: cleanWordUsage(input.wordUsage),
      usageDrill: cleanUsageDrill(input.usageDrill),
      writingLog: cleanWritingLog(input.writingLog),
      listenIntensive: cleanListenIntensive(input.listenIntensive),
      listenMocks: cleanListenMocks(input.listenMocks),
      drafts: input.drafts && typeof input.drafts === "object" ? input.drafts : {},
      checks: input.checks && typeof input.checks === "object" ? input.checks : {},
      attempts: input.attempts && typeof input.attempts === "object" ? input.attempts : {},
      essayRead: input.essayRead && typeof input.essayRead === "object" ? input.essayRead : {},
      stats: input.stats && typeof input.stats === "object" ? input.stats : {},
      meta: input.meta && typeof input.meta === "object" ? input.meta : {}
    };
    const text = JSON.stringify(state);
    if (text.length > MAX_STATE_BYTES) return null;
    return state;
  }

  async function hashKey(key) {
    const bytes = new TextEncoder().encode(key);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function readRow(hash) {
    const result = await db.from("sync_states")
      .select("payload,version,updated_at")
      .eq("key_hash", hash)
      .limit(1);
    if (result.error) return { error: true };
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    return { row: row || null };
  }

  function conflict(row) {
    return json({
      error: "conflict",
      state: row.payload,
      version: row.version,
      updatedAt: row.updated_at
    }, 409);
  }

  return async function handle(context) {
    const request = context.request;
    const url = new URL(request.url);
    const pathname = url.pathname;
    const match = pathname.match(/^\/(?:functions\/v1\/)?(?:app|app-d[0-9a-f]{32})(\/.*)?$/);
    if (!match) fail("not_found", 404);
    const action = url.searchParams.get("action") || "";

    if (request.method === "GET" && action === "health") {
      return json({ ok: true, service: "cet6-sync" });
    }
    if (request.method !== "POST") fail("method_not_allowed", 405);

    let text;
    try { text = await request.text(); } catch { fail("invalid_json", 400); }
    if (typeof text !== "string" || text.length > MAX_BODY_BYTES) fail("payload_too_large", 413);
    let body;
    try { body = JSON.parse(text); } catch { fail("invalid_json", 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) fail("invalid_body", 400);

    const key = typeof body.key === "string" ? body.key.trim() : "";
    if (!KEY_RE.test(key)) fail("invalid_key", 400);
    const hash = await hashKey(key);

    if (action === "pull") {
      const result = await readRow(hash);
      if (result.error) fail("database_request_failed", 503);
      if (!result.row) return json({ ok: true, state: null, version: 0, updatedAt: null });
      return json({
        ok: true,
        state: result.row.payload,
        version: result.row.version,
        updatedAt: result.row.updated_at
      });
    }

    if (action !== "push") fail("not_found", 404);

    const state = cleanState(body.state);
    const baseVersion = Number(body.baseVersion);
    if (!state) fail("invalid_state", 400);
    if (!Number.isInteger(baseVersion) || baseVersion < 0 || baseVersion > 1_000_000) {
      fail("invalid_version", 400);
    }

    const now = new Date().toISOString();

    if (baseVersion === 0) {
      const inserted = await db.from("sync_states")
        .insert({ key_hash: hash, payload: state, version: 1, updated_at: now, created_at: now })
        .select("version,updated_at");
      const created = Array.isArray(inserted.data) ? inserted.data[0] : inserted.data;
      if (!inserted.error && created) {
        return json({ ok: true, version: created.version, updatedAt: created.updated_at });
      }
      // A duplicate key means another device created it first.
      const current = await readRow(hash);
      if (current.error) fail("database_request_failed", 503);
      if (current.row) return conflict(current.row);
      fail("database_request_failed", 503);
    }

    const updated = await db.from("sync_states")
      .update({ payload: state, version: baseVersion + 1, updated_at: now })
      .eq("key_hash", hash)
      .eq("version", baseVersion)
      .select("version,updated_at");
    const row = Array.isArray(updated.data) ? updated.data[0] : updated.data;
    if (!updated.error && row) {
      return json({ ok: true, version: row.version, updatedAt: row.updated_at });
    }

    const current = await readRow(hash);
    if (current.error) fail("database_request_failed", 503);
    if (!current.row) fail("not_found", 404);
    return conflict(current.row);
  };
}
