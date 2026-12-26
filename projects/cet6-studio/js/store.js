/* =========================================================
   六级冲刺台 · 状态、调度、音频与通用工具
   ========================================================= */
window.App = window.App || {};
App.actions = App.actions || {};

/* ---------- 考试场次 ----------
   考试日是用户的一个选项，不是站点的常量。已考完的场次留着看记录，
   默认落到「今天之后最近的一场」；下一场的官方日期要等公告，
   这里按历年规律预估并标注预估，用户可以在设置里改成自己的场次。
   站内所有倒计时与场次文案一律从这里派生，别处不再写死日期。 */
App.SESSIONS = [
  { id: "2026-12", date: "2026-12-12", note: "" },
  { id: "2027-06", date: "2027-06-19", note: "官方未公告，按历年 6 月第二个周六预估，可在设置里改" }
];
App.EXAM_TIME_RANGE = "15:00–17:25";

function examIso(d) {
  return d.getFullYear
    ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
    : "";
}

function validExamDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return false;
  const p = String(s).split("-").map(Number);
  const ms = Date.UTC(p[0], p[1] - 1, p[2]);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== p[0] || back.getUTCMonth() !== p[1] - 1 || back.getUTCDate() !== p[2]) return false;
  const now = Date.UTC(...examIso(new Date()).split("-").map(Number).map((v, i) => (i === 1 ? v - 1 : v)));
  return ms >= now - 800 * 86400000 && ms <= now + 1100 * 86400000;
}

App.todayISO = function () { return examIso(new Date()); };

App.examDate = function () {
  const picked = (App.store && App.store.state && App.store.state.settings || {}).examDate;
  if (validExamDate(picked)) return picked;
  const t = examIso(new Date());
  const next = App.SESSIONS.filter((s) => s.date >= t).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  return (next || App.SESSIONS[App.SESSIONS.length - 1]).date;
};

/* 每页底部那一行小字：把版权口径放在用户会滚到、但不挡学习的地方。
   联系方式不写在这里，走设置页的反馈入口，理由见来源页。 */
App.siteFoot = function () {
  return `<footer class="site-foot"><p>免费、无广告、不收款的个人复习工具 ·
    <a href="#/exam/sources">来源与版权</a>（每层数据从哪来、哪些是原创） ·
    站内历年题面为公开流传的考生回忆版整理，试题著作权归教育部教育考试院；
    如涉及版权问题请在<a href="#/settings">设置页</a>反馈，核实后删除对应内容。</p></footer>`;
};

App.examSessionNote = function () {
  const d = App.examDate();
  const hit = App.SESSIONS.filter((s) => s.date === d)[0];
  return hit ? hit.note : "自选日期，以准考证为准";
};

App.examMD = function () {
  const [y, m, d] = App.examDate().split("-").map(Number);
  return m + "·" + String(d).padStart(2, "0");
};

App.examLabel = function () {
  const [y, m, d] = App.examDate().split("-").map(Number);
  return y + " 年 " + m + " 月 " + d + " 日 · " + App.EXAM_TIME_RANGE;
};

App.examWeekday = function () {
  const [y, m, d] = App.examDate().split("-").map(Number);
  return ["日", "一", "二", "三", "四", "五", "六"][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};

/* 6 周路线的周区间：W6 结束在考试前一天，往前每 7 天一档。
   数据文件里只留 W1–W6 与内容，日期跟着场次走。 */
App.weekRange = function (phase) {
  const n = parseInt(String(phase || "").replace(/^W/i, ""), 10);
  const pre = String(phase).match(/^D-(\d+)$/i);
  if (pre) return "考前 " + pre[1] + " 天";
  if (!n || n < 1 || n > 6) return "";
  const [y, m, d] = App.examDate().split("-").map(Number);
  const end = Date.UTC(y, m - 1, d) - (6 - n) * 7 * 86400000 - 86400000;
  const start = end - 6 * 86400000;
  const f = (ms) => { const x = new Date(ms); return (x.getUTCMonth() + 1) + "/" + String(x.getUTCDate()).padStart(2, "0"); };
  return f(start) + "–" + f(end);
};


App.store = (function () {
  const KEY = "cet6.state.v1";
  const SYNC_KEY = "cet6.sync.v1";
  const VERSION = 1;
  const defaults = {
    version: VERSION,
    settings: {
      theme: "auto",
      accent: "us",
      rate: 1,
      listenRate: 1,
      voiceURI: "",
      newPerDay: 20,
      autoAudio: true,
      revealAudio: true,
      dailyGoal: 40,
      /* 空串 = 跟随默认场次；用户在设置页自选后覆盖 */
      examDate: "",
      /* 首访引导只在第一次打开时弹，跳过也算看过 */
      seenGuide: false,
      spellMode: "type",
      sidebarCollapsed: false
    },
    progress: {},
    notes: {},
    pending: [],
    customWords: [],
    fullKnown: {},
    fullGrades: {},
    transMiss: {},
    wordUsage: {},
    /* 用法工坊评档：{ 条目 id: { k: known|fuzzy|unknown, at: ISO } }，随同步走 */
    usageDrill: {},
    /* 整表刷词的设置与书签：只在本机用，故意不进同步快照 */
    wordLoop: {},
    writingLog: [],
    listenIntensive: {},
    listenMocks: [],
    drafts: {},
    checks: {},
    attempts: {},
    essayRead: {},
    stats: {},
    meta: { localUpdatedAt: "" }
  };
  const syncDefaults = { code: "", version: 0, lastSyncedAt: "", dirty: false, lastError: "" };
  const FULL_GRADE_SET = new Set(["familiar", "vague", "unknown"]);

  /* 词形键统一小写：Thanksgiving / Catholic 这类首字母大写的词，写入时用原词、
     读取时用 lower-case 会互相找不到，核心词书里就会永远排在第一张。 */
  function gradeKey(word) {
    return String(word || "").toLowerCase();
  }

  function normalizeFullGrades(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((word) => {
      const key = gradeKey(word);
      if (!key || key === "__proto__" || key === "constructor" || key === "prototype") return;
      const value = raw[word];
      const grade = typeof value === "string" ? value : value && typeof value === "object" ? value.grade : "";
      if (!FULL_GRADE_SET.has(grade)) return;
      const obj = value && typeof value === "object" ? value : {};
      const at = Number(obj.at) || 0;
      /* 首答口径：first/firstAt/familiarAt 只记第一次，改判不回溯。
         旧数据没有这三个字段时，用当前档与 at 回填作为基线（诚实口径：无历史记录则以现状为起点）。 */
      const first = FULL_GRADE_SET.has(obj.first) ? obj.first : grade;
      const firstAt = Number(obj.firstAt) || at;
      const familiarAt = Number(obj.familiarAt) || (grade === "familiar" ? at : 0);
      /* 同一词可能同时有 "Thanksgiving" 与 "thanksgiving" 两条，保留时间较新的一条。 */
      if (out[key] && (Number(out[key].at) || 0) > at) return;
      out[key] = { grade, at, first, firstAt, familiarAt };
    });
    return out;
  }

  function normalizeFullKnown(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((word) => {
      const key = gradeKey(word);
      if (!key || key === "__proto__" || key === "constructor" || key === "prototype") return;
      if (raw[word]) out[key] = true;
    });
    return out;
  }

  /* 集中写入全词分档：当前档 grade/at 每次更新，首答 first/firstAt 与首次熟悉 familiarAt 只写一次。
     所有评档入口（每日记忆、回看改判、词汇地图）都走这里，保证首答口径一致。 */
  function setFullGrade(word, grade) {
    const key = gradeKey(word);
    if (!key || !FULL_GRADE_SET.has(grade)) return null;
    const now = Date.now();
    const prev = state.fullGrades[key];
    const row = {
      grade,
      at: now,
      first: prev && FULL_GRADE_SET.has(prev.first) ? prev.first : grade,
      firstAt: prev && Number(prev.firstAt) ? prev.firstAt : now,
      familiarAt: prev && Number(prev.familiarAt) ? prev.familiarAt : (grade === "familiar" ? now : 0)
    };
    state.fullGrades[key] = row;
    return row;
  }

  const TRANS_TYPES = new Set(["terms", "expressions", "classics"]);

  const USAGE_GRADES = new Set(["known", "fuzzy", "unknown"]);

  /* 用法工坊评档：只认真实条目 id 与三档，时间戳用 ISO 串（随同步走，云端也认）。 */
  function normalizeUsageDrill(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 300).forEach((id) => {
      if (!id || id === "__proto__" || id === "constructor" || id === "prototype") return;
      if (!/^[a-z0-9-]{1,24}$/i.test(id)) return;
      const row = raw[id];
      if (!row || typeof row !== "object") return;
      const k = USAGE_GRADES.has(row.k) ? row.k : "";
      if (!k) return;
      out[id] = { k, at: String(row.at || "").slice(0, 24) };
    });
    return out;
  }

  function usageGradeOf(id) {
    return (state.usageDrill || {})[id] || null;
  }

  function setUsageGrade(id, k) {
    if (!id || !USAGE_GRADES.has(k)) return null;
    state.usageDrill = state.usageDrill || {};
    const row = { k, at: new Date().toISOString() };
    state.usageDrill[id] = row;
    save();
    return row;
  }

  function normalizeTransMiss(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 400).forEach((key) => {
      if (!key || key === "__proto__" || key === "constructor" || key === "prototype") return;
      const row = raw[key];
      if (!row || typeof row !== "object") return;
      const type = TRANS_TYPES.has(row.type) ? row.type : "";
      const cn = String(row.cn || "").slice(0, 120);
      const en = String(row.en || "").slice(0, 300);
      if (!type || !cn || !en) return;
      out[key] = { type, cn, en, hits: Math.max(0, Math.min(99, Number(row.hits) || 0)), last: String(row.last || "").slice(0, 10) };
    });
    return out;
  }

  let state = load();
  let sync = loadSync();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(defaults);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaults),
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        progress: parsed.progress || {},
        notes: parsed.notes || {},
        pending: parsed.pending || [],
        customWords: parsed.customWords || [],
        fullKnown: normalizeFullKnown(parsed.fullKnown),
        fullGrades: normalizeFullGrades(parsed.fullGrades),
        transMiss: normalizeTransMiss(parsed.transMiss),
        usageDrill: normalizeUsageDrill(parsed.usageDrill),
        drafts: parsed.drafts || {},
        checks: parsed.checks || {},
        attempts: parsed.attempts || {},
        essayRead: parsed.essayRead || {},
        stats: parsed.stats || {},
        meta: { ...defaults.meta, ...(parsed.meta || {}) }
      };
    } catch (e) {
      console.warn("读取本地进度失败，使用默认状态。", e);
      return structuredClone(defaults);
    }
  }

  function loadSync() {
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return { ...syncDefaults };
      const parsed = JSON.parse(raw);
      return { ...syncDefaults, ...(parsed || {}) };
    } catch (e) {
      return { ...syncDefaults };
    }
  }

  /* 状态版本号：任何写入都自增，供派生计数做缓存失效 */
  let revision = 0;
  function getRevision() { return revision; }

  function writeState() {
    revision += 1;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("保存进度失败。", e);
    }
  }

  function saveSync() {
    try {
      localStorage.setItem(SYNC_KEY, JSON.stringify(sync));
    } catch (e) {
      console.warn("保存同步设置失败。", e);
    }
  }

  function save(markDirty = true) {
    if (markDirty) {
      state.meta = state.meta || { localUpdatedAt: "" };
      state.meta.localUpdatedAt = new Date().toISOString();
    }
    writeState();
    if (markDirty) {
      try { App.sync?.onLocalChange?.(); } catch (e) {}
    }
  }

  function normalizeState(parsed) {
    return {
      ...structuredClone(defaults),
      ...(parsed || {}),
      settings: { ...defaults.settings, ...((parsed && parsed.settings) || {}) },
      progress: (parsed && parsed.progress) || {},
      notes: (parsed && parsed.notes) || {},
      pending: (parsed && parsed.pending) || [],
      customWords: (parsed && parsed.customWords) || [],
      fullKnown: normalizeFullKnown(parsed && parsed.fullKnown),
      fullGrades: normalizeFullGrades(parsed && parsed.fullGrades),
      transMiss: normalizeTransMiss(parsed && parsed.transMiss),
      wordUsage: normalizeWordUsage(parsed && parsed.wordUsage),
      usageDrill: normalizeUsageDrill(parsed && parsed.usageDrill),
      writingLog: normalizeWritingLog(parsed && parsed.writingLog),
      listenIntensive: normalizeListenIntensive(parsed && parsed.listenIntensive),
      listenMocks: normalizeListenMocks(parsed && parsed.listenMocks),
      drafts: (parsed && parsed.drafts) || {},
      checks: (parsed && parsed.checks) || {},
      attempts: (parsed && parsed.attempts) || {},
      essayRead: (parsed && parsed.essayRead) || {},
      stats: (parsed && parsed.stats) || {},
      meta: { ...defaults.meta, ...((parsed && parsed.meta) || {}) }
    };
  }

  const LOG_TYPES = new Set(["写作", "翻译", "听力", "模考"]);
  const TAG_RE = /^[A-E][1-6]$/;

  /* 训练日志：一行一次记录，字段沿用《长期计划》第 5.1 节的 schema。
     姓名、具体分数不入库；raw 只存 0–15 自评，报告分在展示时换算。 */
  function normalizeWritingLog(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.slice(-200).forEach((r) => {
      if (!r || typeof r !== "object") return;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) ? String(r.date) : "";
      if (!date) return;
      out.push({
        date,
        type: LOG_TYPES.has(r.type) ? r.type : "写作",
        topic: String(r.topic || "").slice(0, 60),
        words: Math.max(0, Math.min(9999, Number(r.words) || 0)),
        raw: r.raw === null || r.raw === undefined || r.raw === "" ? null : Math.max(0, Math.min(15, Number(r.raw) || 0)),
        tags: (Array.isArray(r.tags) ? r.tags : []).filter((t) => TAG_RE.test(String(t))).slice(0, 20),
        note: String(r.note || "").slice(0, 80),
        at: Number(r.at) || 0
      });
    });
    return out;
  }

  /* 听力：精听进度按篇存，句下标必须落在该篇句子数内；听写文本限长。
     篇目来自 data/listening-exam.js，语料改了就把对不上的记录丢掉，不留脏数据。 */
  function examPassage(id) {
    const E = window.CET6_LISTENING_EXAM;
    return E && E.passages ? E.passages.find((p) => p.id === id) : null;
  }

  /* 语料没加载时不能拿篇目裁剪——那样会把已有进度当脏数据清空。
     这种情况退化成"只做形状清洗"，等下次带语料加载再裁。 */
  function corpusReady() {
    const E = window.CET6_LISTENING_EXAM;
    return !!(E && Array.isArray(E.passages) && E.passages.length);
  }

  function normalizeListenIntensive(raw) {
    const out = {};
    const src = raw && typeof raw === "object" ? raw : {};
    const has = corpusReady();
    Object.keys(src).slice(0, 60).forEach((id) => {
      const p = has ? examPassage(id) : null;
      const r = src[id];
      if (!r || typeof r !== "object") return;
      if (has && !p) return;
      const n = p ? p.lines.length : 300;
      const idxs = (a) => [...new Set((Array.isArray(a) ? a : []).map(Number)
        .filter((x) => Number.isInteger(x) && x >= 0 && x < n))].slice(0, 300);
      const dict = {};
      const d = r.dict && typeof r.dict === "object" ? r.dict : {};
      Object.keys(d).slice(0, 300).forEach((k) => {
        const i = Number(k);
        if (Number.isInteger(i) && i >= 0 && i < n) dict[i] = String(d[k] || "").slice(0, 400);
      });
      out[id] = { heard: idxs(r.heard), missed: idxs(r.missed), dict };
    });
    return out;
  }

  function normalizeListenMocks(raw) {
    const list = Array.isArray(raw) ? raw : [];
    const out = [];
    list.slice(-40).forEach((r) => {
      if (!r || typeof r !== "object") return;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date || "")) ? String(r.date) : "";
      if (!date) return;
      const by = {};
      const src = r.byPassage && typeof r.byPassage === "object" ? r.byPassage : {};
      const has = corpusReady();
      Object.keys(src).slice(0, 20).forEach((id) => {
        const p = examPassage(id);
        const v = src[id] || {};
        if (has && !p) return;
        const total = p ? p.questions.length : Math.max(0, Math.min(10, Number(v.total) || 0));
        const right = Math.max(0, Math.min(total, Number(v.right) || 0));
        by[id] = { right, total };
      });
      out.push({
        date,
        raw: Math.max(0, Math.min(35, Number(r.raw) || 0)),
        reported: Math.max(0, Math.min(249, Number(r.reported) || 0)),
        seconds: Math.max(0, Math.min(7200, Number(r.seconds) || 0)),
        byPassage: by
      });
    });
    return out;
  }

  function logWriting(entry) {
    const e = entry || {};
    const date = today();
    const type = LOG_TYPES.has(e.type) ? e.type : "写作";
    const topic = String(e.topic || "").slice(0, 60);
    const rec = {
      date,
      type,
      topic,
      words: Math.max(0, Math.min(9999, Number(e.words) || 0)),
      raw: e.rawScore === null || e.rawScore === undefined || e.rawScore === "" ? null : Math.max(0, Math.min(15, Number(e.rawScore) || 0)),
      tags: [...new Set((Array.isArray(e.errTags) ? e.errTags : []).map(String).filter((t) => TAG_RE.test(t)))].slice(0, 20),
      note: String(e.note || "").slice(0, 80),
      at: Date.now()
    };
    const list = state.writingLog || (state.writingLog = []);
    const i = list.findIndex((r) => r.date === date && r.type === type && r.topic === topic);
    const duplicated = i >= 0;
    if (duplicated) list[i] = rec;
    else list.push(rec);
    if (list.length > 200) list.splice(0, list.length - 200);
    state.writingLog = list;
    markActivity(type === "翻译" ? "trans" : "essay");
    save();
    return { record: rec, duplicated };
  }

  function removeWriting(index) {
    const list = state.writingLog || [];
    if (index < 0 || index >= list.length) return false;
    list.splice(index, 1);
    state.writingLog = list;
    save();
    return true;
  }

  /* ---------- 听力进度 ----------
     精听按篇记三件事：听过哪句、哪句自认没听出来、每句的听写文本。
     全部走 checks 之外的独立字段，因为它是句级数组，不适合塞进布尔数组。 */
  function listenProgress(id) {
    if (!examPassage(id)) return null;
    if (!state.listenIntensive[id]) state.listenIntensive[id] = { heard: [], missed: [], dict: {} };
    return state.listenIntensive[id];
  }

  function markHeard(id, i) {
    const r = listenProgress(id);
    if (!r || r.heard.indexOf(i) >= 0) return false;
    r.heard.push(i);
    save();
    return true;
  }

  function toggleMissed(id, i) {
    const r = listenProgress(id);
    if (!r) return false;
    const at = r.missed.indexOf(i);
    if (at >= 0) r.missed.splice(at, 1);
    else r.missed.push(i);
    save();
    return at < 0;
  }

  function setDictation(id, i, text) {
    const r = listenProgress(id);
    if (!r) return;
    const v = String(text || "").trim();
    if (v) r.dict[i] = v.slice(0, 400);
    else delete r.dict[i];
    save();
  }

  function logListenMock(rec) {
    const r = rec || {};
    const list = state.listenMocks || (state.listenMocks = []);
    const clean = {};
    Object.keys(r.byPassage || {}).slice(0, 20).forEach((id) => {
      const p = examPassage(id);
      if (!p) return;
      clean[id] = {
        right: Math.max(0, Math.min(p.questions.length, Number(r.byPassage[id].right) || 0)),
        total: p.questions.length
      };
    });
    const row = {
      date: today(),
      raw: Math.max(0, Math.min(35, Number(r.raw) || 0)),
      reported: Math.max(0, Math.min(249, Number(r.reported) || 0)),
      seconds: Math.max(0, Math.min(7200, Number(r.seconds) || 0)),
      byPassage: clean
    };
    list.push(row);
    state.listenMocks = list.slice(-40);
    markActivity("listen");
    save();
    return row;
  }

  function bestListenMock() {
    return (state.listenMocks || []).reduce((b, r) => (!b || r.reported > b.reported ? r : b), null);
  }

  function logStats(days) {
    const span = Math.max(7, Number(days) || 30);
    const cutoff = addDays(today(), -(span - 1));
    const rows = (state.writingLog || []).filter((r) => r.date >= cutoff);
    const counts = {};
    rows.forEach((r) => (r.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    const list = Object.entries(counts).sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
    const withWords = rows.filter((r) => r.words > 0);
    return {
      span,
      rows,
      sessions: rows.length,
      tagCounts: counts,
      tagList: list,
      topTag: list.length ? list[0][0] : "",
      avgWords: withWords.length ? Math.round(withWords.reduce((n, r) => n + r.words, 0) / withWords.length) : 0,
      writing: rows.filter((r) => r.type === "写作").length,
      translating: rows.filter((r) => r.type === "翻译").length
    };
  }

  function replaceObject(next) {
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, next);
  }

  function replaceState(remote) {
    const keepSettings = structuredClone(state.settings);
    const next = normalizeState({ ...(remote || {}), settings: keepSettings });
    replaceObject(next);
    writeState();
  }

  const GRADE_RANK = { unknown: 0, vague: 1, familiar: 2 };

  function gradeView(raw) {
    const out = {};
    Object.entries(normalizeFullGrades(raw && raw.fullGrades)).forEach(([word, row]) => {
      out[word] = row;
    });
    Object.entries((raw && raw.fullKnown) || {}).forEach(([word, known]) => {
      const key = gradeKey(word);
      if (known && !out[key]) out[key] = { grade: "familiar", at: 0 };
    });
    return out;
  }

  /* 冲突时保留两边词表：分档取更弱的一档，我的生词按词形并集。 */
  function mergeVocabulary(remote) {
    const local = gradeView(state);
    const incoming = gradeView(remote);
    const merged = Object.assign({}, local);
    let recovered = 0;
    let kept = 0;
    Object.keys(incoming).forEach((word) => {
      const mine = local[word];
      const theirs = incoming[word];
      if (!mine) { merged[word] = theirs; recovered += 1; return; }
      if (GRADE_RANK[theirs.grade] < GRADE_RANK[mine.grade]) {
        /* 取更弱的当前档，但首答时间戳是本机历史，保留下来不被云端覆盖 */
        merged[word] = Object.assign({}, theirs, {
          first: mine.first || theirs.first,
          firstAt: mine.firstAt || theirs.firstAt,
          familiarAt: mine.familiarAt || theirs.familiarAt
        });
        kept += 1;
      }
    });
    state.fullGrades = merged;
    state.fullKnown = {};

    const list = (state.customWords || []).slice();
    const seen = new Set(list.map((w) => String(w && w.word || "").toLowerCase()));
    let addedWords = 0;
    ((remote && remote.customWords) || []).forEach((w) => {
      if (!w || typeof w !== "object") return;
      const key = String(w.word || "").trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      list.push(Object.assign({}, w, { custom: true, userAdded: true }));
      addedWords += 1;
    });
    state.customWords = list.slice(0, 500);
    save();
    return { recovered, kept, addedWords, graded: Object.keys(merged).length };
  }

  function snapshotForSync() {
    const fullGrades = {};
    Object.entries(state.fullKnown || {}).forEach(([word, known]) => {
      if (known) fullGrades[gradeKey(word)] = "familiar";
    });
    Object.entries(state.fullGrades || {}).forEach(([word, row]) => {
      const grade = typeof row === "string" ? row : row && row.grade;
      if (FULL_GRADE_SET.has(grade)) fullGrades[gradeKey(word)] = grade;
    });
    return structuredClone({
      version: state.version,
      progress: state.progress,
      notes: state.notes,
      pending: state.pending,
      customWords: state.customWords,
      fullGrades,
      transMiss: state.transMiss || {},
      wordUsage: state.wordUsage || {},
      usageDrill: state.usageDrill || {},
      writingLog: state.writingLog || [],
      listenIntensive: state.listenIntensive || {},
      listenMocks: state.listenMocks || [],
      drafts: state.drafts,
      checks: state.checks,
      attempts: state.attempts,
      essayRead: state.essayRead,
      stats: state.stats,
      meta: state.meta
    });
  }

  function hasMeaningfulProgress() {
    return Object.keys(state.progress || {}).length > 0
      || Object.keys(state.notes || {}).length > 0
      || (state.pending || []).length > 0
      || (state.customWords || []).length > 0
      || Object.keys(state.fullGrades || {}).length > 0
      || Object.keys(state.fullKnown || {}).length > 0
      || Object.keys(state.transMiss || {}).length > 0
      || Object.keys(state.wordUsage || {}).length > 0
      || Object.keys(state.usageDrill || {}).length > 0
      || (state.writingLog || []).length > 0
      || Object.keys(state.listenIntensive || {}).length > 0
      || (state.listenMocks || []).length > 0
      || Object.keys(state.drafts || {}).length > 0
      || Object.keys(state.attempts || {}).length > 0
      || Object.keys(state.stats || {}).length > 0;
  }

  function getSync() { return { ...sync }; }
  function setSync(patch) { sync = { ...sync, ...(patch || {}) }; saveSync(); }
  function clearSync() { sync = { ...syncDefaults }; saveSync(); }

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateStr(d = new Date()) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function parseDate(s) {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function addDays(s, n) {
    const d = parseDate(s);
    d.setDate(d.getDate() + n);
    return dateStr(d);
  }
  function daysBetween(a, b) {
    const [ay, am, ad] = a.split("-").map(Number);
    const [by, bm, bd] = b.split("-").map(Number);
    return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
  }
  function today() { return dateStr(); }
  function examDays() { return daysBetween(today(), App.examDate()); }
  function weekdayLabel(s) {
    return ["日", "一", "二", "三", "四", "五", "六"][parseDate(s).getDay()];
  }

  function ensureStat(d = today()) {
    if (!state.stats[d]) state.stats[d] = { reviewed: 0, newWords: 0, again: 0, essay: 0, trans: 0 };
    return state.stats[d];
  }
  function statsFor(d = today()) {
    return state.stats[d] || { reviewed: 0, newWords: 0, again: 0, essay: 0, trans: 0 };
  }

  function progressFor(id) { return state.progress[id] || null; }

  function statusOf(id) {
    const p = state.progress[id];
    if (!p) return { key: "new", label: "未学", due: false, wrong: false };
    if (p.status === "mastered") return { key: "mastered", label: "已掌握", due: p.due <= today(), wrong: p.lapses > 0 };
    if (p.status === "learning") return { key: "learning", label: "学习中", due: p.due <= today(), wrong: p.lapses > 0 };
    return { key: "review", label: "复习中", due: p.due <= today(), wrong: p.lapses > 0 };
  }

  function dueIds() {
    return Object.keys(state.progress)
      .filter((id) => state.progress[id] && state.progress[id].due <= today())
      .sort((a, b) => (state.progress[a].due || "").localeCompare(state.progress[b].due || ""));
  }
  function dueCount() { return dueIds().length; }
  function newIds() {
    return (App.words || []).filter((w) => !state.progress[w.id]).map((w) => w.id);
  }
  function newCount() { return newIds().length; }
  function wrongIds() {
    return Object.keys(state.progress)
      .filter((id) => state.progress[id] && state.progress[id].lapses > 0)
      .sort((a, b) => (state.progress[b].lapses || 0) - (state.progress[a].lapses || 0));
  }
  function markWordMiss(id, delta = 1) {
    if (!id) return;
    const current = state.progress[id];
    if (!current && delta < 0) return;
    const p = current || { status: "new", interval: 0, due: today(), reps: 0, lapses: 0, history: [] };
    const next = Math.max(0, (p.misses || 0) + delta);
    if (!current && next === 0) return;
    p.misses = next;
    if (delta > 0) p.lastMiss = today();
    state.progress[id] = p;
    save();
  }
  function missWordIds() {
    return Object.keys(state.progress)
      .filter((id) => {
        const p = state.progress[id];
        if (!p) return false;
        return (p.misses || 0) > 0 || (p.misses === undefined && (p.lapses || 0) > 0);
      })
      .sort((a, b) => {
        const pa = state.progress[a];
        const pb = state.progress[b];
        return String(pb.lastMiss || pb.last || "").localeCompare(String(pa.lastMiss || pa.last || ""))
          || (pb.misses || 0) - (pa.misses || 0)
          || (pb.lapses || 0) - (pa.lapses || 0);
      });
  }
  /* 翻译抽背没记住的词块：按“类型 + 中文提示”记一条，回炉时优先抽。 */
  function transMissKey(type, cn) {
    return `${type}|${String(cn || "").slice(0, 40)}`;
  }
  function markTransMiss(type, item, weak) {
    if (!type || !item || !item.cn) return;
    state.transMiss = state.transMiss || {};
    const key = transMissKey(type, item.cn);
    const row = state.transMiss[key];
    if (weak) {
      state.transMiss[key] = {
        type,
        cn: String(item.cn).slice(0, 120),
        en: String(item.en || "").slice(0, 300),
        hits: Math.min(99, (row && row.hits || 0) + 1),
        last: today()
      };
    } else if (row) {
      row.hits = Math.max(0, (row.hits || 0) - 1);
      if (!row.hits) delete state.transMiss[key];
    }
    save();
  }
  function transMissItems(type) {
    return Object.values(state.transMiss || {})
      .filter((row) => !type || row.type === type)
      .sort((a, b) => String(b.last || "").localeCompare(String(a.last || "")) || (b.hits || 0) - (a.hits || 0));
  }

  function masteredCount() {
    return Object.values(state.progress).filter((p) => p.status === "mastered").length;
  }

  function buildQueue(mode = "due") {
    const ids = new Set();
    const order = (App.words || []).map((w) => w.id);
    if (mode === "new") {
      newIds().slice(0, state.settings.newPerDay).forEach((id) => ids.add(id));
    } else if (mode === "wrong") {
      wrongIds().forEach((id) => ids.add(id));
    } else if (mode === "custom") {
      const customOrder = (App.words || []).filter((w) => w.custom).map((w) => w.id);
      const due = new Set(dueIds().filter((id) => customOrder.includes(id)));
      const fresh = new Set(newIds().filter((id) => customOrder.includes(id)));
      const ordered = [
        ...customOrder.filter((id) => due.has(id)),
        ...customOrder.filter((id) => fresh.has(id)),
        ...customOrder.filter((id) => !due.has(id) && !fresh.has(id))
      ];
      ordered.slice(0, 20).forEach((id) => ids.add(id));
    } else if (mode === "all") {
      order.forEach((id) => ids.add(id));
    } else {
      dueIds().forEach((id) => ids.add(id));
      const sprint = examDays() <= 7 && examDays() >= 0;
      const limit = sprint ? 0 : state.settings.newPerDay;
      newIds().slice(0, limit).forEach((id) => ids.add(id));
    }
    return Array.from(ids);
  }

  function gradeWord(id, grade) {
    const isNew = !state.progress[id];
    const p = state.progress[id] || {
      status: "new", interval: 0, due: today(), reps: 0, lapses: 0, history: []
    };
    if (grade === 1) {
      p.interval = 0;
      p.due = today();
      p.lapses = (p.lapses || 0) + 1;
      p.status = "learning";
    } else if (grade === 2) {
      p.interval = p.interval > 0 ? Math.max(1, Math.round(p.interval * 1.6)) : 1;
      p.due = addDays(today(), p.interval);
      p.status = p.interval >= 14 ? "mastered" : "review";
    } else {
      p.interval = p.interval > 0 ? Math.min(60, Math.max(2, Math.round(p.interval * 2.4))) : 3;
      p.due = addDays(today(), p.interval);
      p.status = (p.interval >= 14 && (p.reps || 0) >= 2) ? "mastered" : "review";
    }
    p.reps = (p.reps || 0) + 1;
    p.last = today();
    p.history = [...(p.history || []), { d: today(), g: grade }].slice(-40);
    state.progress[id] = p;
    const s = ensureStat();
    s.reviewed += 1;
    if (isNew) s.newWords += 1;
    if (grade === 1) s.again += 1;
    save();
    return p;
  }

  function markActivity(kind) {
    const s = ensureStat();
    if (kind === "essay") s.essay = 1;
    if (kind === "trans") s.trans = 1;
    if (kind === "listen") s.listen = 1;
    if (kind === "read") s.read = 1;
    save();
  }

  function weekStats(n = 7) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = addDays(today(), -i);
      out.push({ date: d, label: i === 0 ? "今天" : `周${weekdayLabel(d)}`, ...statsFor(d), isToday: i === 0 });
    }
    return out;
  }

  function streak() {
    let d = today();
    if (statsFor(d).reviewed === 0) d = addDays(d, -1);
    let count = 0;
    while (statsFor(d).reviewed > 0) {
      count += 1;
      d = addDays(d, -1);
      if (count > 999) break;
    }
    return count;
  }

  function todayAccuracy() {
    const s = statsFor();
    if (!s.reviewed) return null;
    return Math.round(((s.reviewed - s.again) / s.reviewed) * 100);
  }

  /* 用法笔记：按**词形**索引，所以 3991 全词里的任何词都能记一条，
     不必先是"我的生词"或有详情页。键是小写英文词形，值最长 200 字。 */
  const USAGE_KEY_RE = /^[a-z][a-z'\- ]{0,31}$/;
  const USAGE_MAX = 200;
  const USAGE_CAP = 800;

  function normalizeWordUsage(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    let n = 0;
    Object.keys(raw).forEach((k) => {
      const key = String(k).toLowerCase().trim();
      const text = typeof raw[k] === "string" ? raw[k].trim().slice(0, USAGE_MAX) : "";
      if (!USAGE_KEY_RE.test(key) || !text || n >= USAGE_CAP) return;
      out[key] = text;
      n += 1;
    });
    return out;
  }

  function usageKey(word) {
    return String(word || "").toLowerCase().trim();
  }

  function wordUsageOf(word) {
    return (state.wordUsage || {})[usageKey(word)] || "";
  }

  function setWordUsage(word, text) {
    const key = usageKey(word);
    if (!USAGE_KEY_RE.test(key)) return { ok: false, msg: "只能给英文单词记笔记" };
    state.wordUsage = state.wordUsage || {};
    const clean = String(text == null ? "" : text).trim().slice(0, USAGE_MAX);
    if (!clean) {
      delete state.wordUsage[key];
      save();
      return { ok: true, msg: "已删掉这条笔记", cleared: true };
    }
    if (!state.wordUsage[key] && Object.keys(state.wordUsage).length >= USAGE_CAP) {
      return { ok: false, msg: "笔记已到 " + USAGE_CAP + " 条上限，先删几条" };
    }
    state.wordUsage[key] = clean;
    save();
    return { ok: true, msg: "已记下这条笔记" };
  }

  function setNote(id, text) {
    if (text && text.trim()) state.notes[id] = text.trim();
    else delete state.notes[id];
    save();
  }

  function addPending(word) {
    const w = String(word || "").trim().replace(/\s+/g, " ");
    if (!w) return { ok: false, msg: "先写一个词" };
    const exists = (App.words || []).some((x) => x.word.toLowerCase() === w.toLowerCase());
    if (exists) return { ok: false, msg: "这个词已经在词库里了" };
    if (state.pending.some((x) => x.toLowerCase() === w.toLowerCase())) return { ok: false, msg: "已经在便签里了" };
    state.pending.unshift(w);
    state.pending = state.pending.slice(0, 80);
    save();
    return { ok: true, msg: "已记下，稍后复制发给我" };
  }
  function removePending(word) {
    state.pending = state.pending.filter((x) => x !== word);
    save();
  }
  function pendingText() {
    return state.pending.slice().reverse().join("\n");
  }

  function addCustomWord(payload) {
    const word = String(payload && payload.word || "").trim().replace(/\s+/g, " ");
    const cn = String(payload && payload.cn || "").trim();
    const note = String(payload && payload.note || "").trim();
    const pos = String(payload && payload.pos || "").trim();
    const example = String(payload && payload.example || "").trim();
    const exampleCn = String(payload && payload.exampleCn || "").trim();
    const tags = Array.isArray(payload && payload.tags) ? payload.tags.filter(Boolean).slice(0, 6) : [];
    if (!word) return { ok: false, msg: "先写一个单词" };
    if (!/^[A-Za-z][A-Za-z' -]*$/.test(word)) return { ok: false, msg: "只收英文单词或短语" };
    if (!cn && !(payload && payload.allowEmptyCn)) return { ok: false, msg: "补一个中文释义" };
    if ((App.words || []).some((x) => String(x.word).toLowerCase() === word.toLowerCase())) {
      return { ok: false, msg: "词库里已有这个词，直接在词汇页搜" };
    }
    const base = "custom-" + word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let id = base || "custom-word";
    let n = 2;
    while ((App.words || []).some((x) => x.id === id) || (state.customWords || []).some((x) => x.id === id)) {
      id = base + "-" + n;
      n += 1;
    }
    const entry = {
      id,
      word,
      custom: true,
      userAdded: true,
      phonetic: { uk: "", us: "" },
      senses: cn ? [{ pos, cn, en: "" }] : [],
      examples: example ? [{ en: example, cn: exampleCn, type: "original" }] : [],
      collocations: [],
      tags: Array.from(new Set(["我的生词", ...tags])),
      topics: Array.isArray(payload && payload.topics) ? payload.topics.slice(0, 2) : [],
      note,
      source: { dict: "手动添加", note: "本地保存，参与双端同步。" }
    };
    state.customWords.unshift(entry);
    save();
    return { ok: true, msg: "已加入我的生词", word: entry };
  }

  function removeCustomWord(id) {
    const target = (state.customWords || []).find((w) => w.id === id);
    if (!target || !target.userAdded) return { ok: false, msg: "这个词不在本机生词里" };
    state.customWords = state.customWords.filter((w) => w.id !== id);
    delete state.progress[id];
    delete state.notes[id];
    save();
    return { ok: true, msg: "已移出我的生词" };
  }

  function getDraft(promptId) { return state.drafts[promptId] || ""; }
  function setDraft(promptId, text) {
    state.drafts[promptId] = text;
    if (text.trim()) markActivity("essay");
    save();
  }
  function getChecks(promptId) { return state.checks[promptId] || []; }
  function setCheck(promptId, idx, val) {
    const arr = state.checks[promptId] || [];
    arr[idx] = !!val;
    state.checks[promptId] = arr;
    save();
  }
  function markEssayRead(id) {
    state.essayRead[id] = today();
    save();
  }
  function getAttempt(passageId, key) {
    return (state.attempts[passageId] || {})[key] || null;
  }
  function setAttempt(passageId, key, data) {
    if (!state.attempts[passageId]) state.attempts[passageId] = {};
    state.attempts[passageId][key] = data;
    if (data && data.text && data.text.trim()) markActivity("trans");
    save();
  }

  function setSetting(key, value) {
    state.settings[key] = value;
    save(false);
    if (key === "theme") applyTheme();
  }

  function effectiveTheme() {
    if (state.settings.theme === "light" || state.settings.theme === "dark") return state.settings.theme;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function applyTheme() {
    const theme = effectiveTheme();
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#191813" : "#F4EEE2");
  }
  function toggleTheme() {
    const next = effectiveTheme() === "dark" ? "light" : "dark";
    setSetting("theme", next);
    App.toast(next === "dark" ? "已切换到暖色深色模式" : "已切换到暖色浅色模式");
  }
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => { if (state.settings.theme === "auto") applyTheme(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function exportState() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cet6-progress-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* 我的生词导出 CSV：给 Anki / Excel 直接导入用。
     列固定 单词,释义与例句,标签；# 头声明分隔符与标签列，Excel 需要 BOM 才不乱码。 */
  function csvCell(value) {
    const text = String(value == null ? "" : value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function customCSV() {
    const lines = ["#separator:Comma", "#html:false", "#tags column:3", "#columns:单词,释义与例句,标签"];
    let rows = 0;
    (state.customWords || []).forEach((w) => {
      const word = String((w && w.word) || "").trim();
      if (!word) return;
      const senses = ((w && w.senses) || [])
        .map((s) => [s.pos, s.cn].filter(Boolean).join(" "))
        .filter(Boolean).join("；");
      const ex = ((w && w.examples) || [])[0] || {};
      const back = [senses, ex.en ? ("例：" + ex.en + (ex.cn ? " / " + ex.cn : "")) : ""]
        .filter(Boolean).join(" | ");
      const tags = ((w && w.tags) || []).filter(Boolean).join(" ");
      lines.push([word, back, tags].map(csvCell).join(","));
      rows += 1;
    });
    return { text: lines.join("\r\n") + "\r\n", rows: rows };
  }

  function exportCustomCSV() {
    const pack = customCSV();
    if (!pack.rows) return { ok: false, msg: "生词本还是空的，先收几个词" };
    const blob = new Blob(["" + pack.text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cet6-custom-words-${today()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, rows: pack.rows };
  }

  function importState(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return { ok: false, msg: "不是合法的 JSON 文件" }; }
    if (!parsed || typeof parsed !== "object" || !parsed.progress) return { ok: false, msg: "文件里没有进度数据" };
    replaceObject(normalizeState(parsed));
    save();
    applyTheme();
    return { ok: true, msg: "进度已导入" };
  }

  function reset() {
    /* 「清空」清的是学习进度，不是外观与发音偏好：主题、口音、语速、
       侧栏和字号留在本机，避免清一次进度就要重新设一遍。 */
    const keepSettings = structuredClone(state.settings);
    localStorage.removeItem(KEY);
    const next = normalizeState({ ...structuredClone(defaults), settings: keepSettings });
    replaceObject(next);
    save();
    applyTheme();
  }

  function getState() { return state; }

  return {
    state, getState, getRevision, save, today, addDays, daysBetween, dateStr, weekdayLabel,
    examDays, statsFor, ensureStat, progressFor, statusOf,
    dueIds, dueCount, newIds, newCount, wrongIds, masteredCount, buildQueue, gradeWord,
    setFullGrade,
    markWordMiss, missWordIds, markTransMiss, transMissItems,
    logWriting, logStats, removeWriting,
    markActivity, weekStats, streak, todayAccuracy,
    setNote, addPending, removePending, pendingText, addCustomWord, removeCustomWord,
    wordUsageOf, setWordUsage, normalizeWordUsage,
    usageGradeOf, setUsageGrade, normalizeUsageDrill,
    getDraft, setDraft, getChecks, setCheck, markEssayRead, getAttempt, setAttempt,
    setSetting, applyTheme, toggleTheme, exportState, importState, reset,
    snapshotForSync, replaceState, hasMeaningfulProgress, mergeVocabulary,
    customCSV, exportCustomCSV,
    listenProgress, markHeard, toggleMissed, setDictation, logListenMock, bestListenMock,
    getSync, setSync, clearSync
  };
})();

/* ---------- 音频 ----------
   三级兜底：本地真人 mp3（40 个精讲词）→ 词典真人发音（单词与短语，在线）→ 浏览器朗读。
   词典接口只认词和短语，整句会失败，所以先按内容形态路由，不做无谓请求。 */
App.audio = (function () {
  const el = new Audio();
  let activeBtn = null;
  let currentId = 0;
  let watchdog = null;
  let voices = [];

  function mark(btn, on) {
    if (!btn) return;
    if (on) {
      btn.classList.add("playing");
      if (activeBtn && activeBtn !== btn) activeBtn.classList.remove("playing");
      activeBtn = btn;
    } else {
      btn.classList.remove("playing");
      if (activeBtn === btn) activeBtn = null;
    }
  }

  function stop() {
    if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    try { el.pause(); } catch (e) {}
    mark(activeBtn, false);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  /* 词典真人发音：type=1 英音，type=2 美音 */
  function dictURL(text, accent) {
    return "https://dict.youdao.com/dictvoice?audio=" + encodeURIComponent(text) +
      "&type=" + (accent === "uk" ? 1 : 2);
  }

  /* 单词或短词组才走词典：整句会返回错误，白等一个来回 */
  function isLexical(text) {
    const t = String(text || "").trim();
    if (!t || t.length > 32) return false;
    if (/[.!?;:]/.test(t)) return false;
    const words = t.split(/\s+/);
    /* 上限按真实短语放宽到 4 词：play an important role、last but not least */
    if (words.length > 4) return false;
    return /^[A-Za-z][A-Za-z'’\-. ]*$/.test(t);
  }

  function playSrc(src, btn, rate, onFail) {
    stop();
    const id = ++currentId;
    let settled = false;
    const fail = () => {
      if (id !== currentId || settled) return;
      settled = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      if (onFail) onFail();
    };
    el.src = src;
    el.playbackRate = rate || 1;
    mark(btn, true);
    el.onplaying = () => {
      settled = true;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    };
    el.onended = () => mark(btn, false);
    el.onerror = fail;
    /* 网络卡住不能把按钮钉在“播放中”：2.5 秒没出声就改走兜底 */
    watchdog = setTimeout(fail, 2500);
    const p = el.play();
    if (p && p.catch) p.catch(fail);
  }

  function refreshVoices() {
    if (!window.speechSynthesis) return [];
    voices = window.speechSynthesis.getVoices() || [];
    return voices;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    refreshVoices();
    try { window.speechSynthesis.onvoiceschanged = refreshVoices; } catch (e) {}
  }

  /* 声音排序：明确点名的自然语音优先，其次任何带 Natural/Neural/Online 的，
     最后才按语言匹配。以前只按 lang 精确匹配，而 getVoices() 在 voiceschanged
     之前常常是空数组，结果用了系统默认声音——中文系统上就是中文声音念英文。 */
  const VOICE_RANK = [/ava/i, /aria/i, /sonia/i, /ryan/i, /andrew/i, /brian/i, /libby/i,
    /natural/i, /neural/i, /online/i, /google/i];

  function englishVoices() {
    return (voices.length ? voices : refreshVoices()).filter((v) => /^en\b/i.test(v.lang || ""));
  }

  function rankOf(v) {
    for (let i = 0; i < VOICE_RANK.length; i++) if (VOICE_RANK[i].test(v.name)) return i;
    return VOICE_RANK.length + (v.localService ? 1 : 0);
  }

  function pickVoice(lang) {
    const list = englishVoices();
    if (!list.length) return null;
    const want = (lang || "en-US").toLowerCase();
    const exact = list.filter((v) => (v.lang || "").toLowerCase().replace("_", "-") === want);
    const pool = exact.length ? exact : list.filter((v) => (v.lang || "").toLowerCase().startsWith(want.slice(0, 2)));
    if (!pool.length) return null;
    return pool.slice().sort((a, b) => rankOf(a) - rankOf(b))[0];
  }

  function chosenVoice(lang) {
    const uri = App.store.state.settings.voiceURI;
    if (uri) {
      const hit = englishVoices().find((v) => v.voiceURI === uri);
      if (hit) return hit;
    }
    return pickVoice(lang);
  }

  function tts(text, lang, btn, rate, voiceURI) {
    if (!window.speechSynthesis) {
      App.toast("当前浏览器不支持语音朗读，可以看音标");
      mark(btn, false);
      return;
    }
    stop();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || "en-US";
    u.rate = rate || 1;
    const v = voiceURI
      ? (englishVoices().find((x) => x.voiceURI === voiceURI) || pickVoice(u.lang))
      : chosenVoice(u.lang);
    if (v) u.voice = v;
    mark(btn, true);
    u.onend = () => mark(btn, false);
    u.onerror = () => mark(btn, false);
    window.speechSynthesis.speak(u);
  }

  function say(text, accent, btn) {
    const a = accent || App.store.state.settings.accent || "us";
    const rate = Number(App.store.state.settings.rate) || 1;
    const t = String(text || "").trim();
    if (!t) return "none";
    if (isLexical(t)) {
      playSrc(dictURL(t, a), btn, rate, () => tts(t, a === "uk" ? "en-GB" : "en-US", btn, rate));
      return "dict";
    }
    tts(t, a === "uk" ? "en-GB" : "en-US", btn, rate);
    return "tts";
  }

  function word(id, accent, btn) {
    const a = accent || App.store.state.settings.accent || "us";
    const w = (App.words || []).find((x) => x.id === id);
    const text = w ? w.word : id;
    playSrc("audio/" + id + "-" + a + ".mp3", btn, Number(App.store.state.settings.rate) || 1,
      () => say(text, a, btn));
    return "local";
  }

  function sentence(text, btn) {
    say(text, App.store.state.settings.accent, btn);
  }

  function playFile(src, btn, rate) {
    playSrc(src, btn, rate, () => App.toast("这段音频取不到了"));
  }

  return {
    stop, playFile, tts, word, sentence, say, dictURL, isLexical,
    voices: englishVoices, pickVoice, refreshVoices,
    /* list 可注入，便于在没有系统声音的环境里验证排序规则 */
    voiceOptions: function (lang, list) {
      const want = (lang || "en-US").toLowerCase().slice(0, 2);
      const src = list || englishVoices();
      return src
        .filter((v) => (v.lang || "").toLowerCase().startsWith(want))
        .slice()
        .sort((a, b) => rankOf(a) - rankOf(b));
    }
  };
})();

/* 打开一个词就读一遍：抽背卡、词卡详情、全词列表、地图选格都走这里。
   开关是"打开词卡自动发音"(autoAudio)；说哪个词由调用方决定，函数只负责判断该不该说。 */
App.autoSpeak = function (word, btn) {
  const text = String(word || "").trim();
  if (!text) return null;
  if (!App.store.state.settings.autoAudio) return null;
  return App.audio.say(text, App.store.state.settings.accent, btn);
};

/* ---------- 通用工具 ---------- */
App.util = (function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function icon(name) {
    const paths = {
      speaker: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
      check: '<path d="m5 12 4 4L19 6"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
      pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
      translate: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
      headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M3 14h4v7H3a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z"/><path d="M17 14h4a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-4v-7Z"/>',
      flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3.2-2.2-5.2-4-7.5-.6 2.2-2 3.4-3.5 4.2.2-3.2-1-6.4-3-8.2.4 4.4-3.5 6.3-3.5 11.2C5 19.2 8 22 12 22Z"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
      download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
      upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',
      trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 15H6L5 6"/><path d="M10 11v5M14 11v5"/>',
      copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
      cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.3 9.5 4 4 0 0 0 7 17.5h10.5Z"/>',
      play: '<path d="M7 4.5 19 12 7 19.5V4.5Z"/>',
      pause: '<path d="M8 5v14M16 5v14"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
      heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
      printer: '<path d="M7 9V3h10v6"/><path d="M7 19H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="15" width="10" height="6" rx="1"/>'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;
  }
  function audioBtn(id, accent, label) {
    return `<button class="audio-pill" data-action="word-audio" data-id="${esc(id)}" data-accent="${accent}" aria-label="播放${label || "单词"}${accent === "uk" ? "英音" : "美音"}">${icon("speaker")}<span>听</span></button>`;
  }
  function sentenceBtn(text, label) {
    return `<button class="audio-pill" data-action="sentence-audio" data-text="${esc(text)}" aria-label="${esc(label || "播放例句")}">${icon("speaker")}<span>${label || "例句"}</span></button>`;
  }
  function highlight(text, word) {
    const safe = esc(text);
    if (!word) return safe;
    const pattern = new RegExp(`(${String(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*)`, "gi");
    return safe.replace(pattern, "<mark>$1</mark>");
  }
  function inline(text) {
    let s = esc(text);
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");
    s = s.replace(/`(.+?)`/g, "<code>$1</code>");
    return s;
  }
  function cloze(text, mode) {
    return String(text).replace(/\{\{(.+?)\}\}/g, (m, inner) => {
      const answer = esc(inner);
      if (mode === "blank") return `<button class="cloze" data-action="reveal-cloze" data-answer="${answer}" aria-label="揭示答案">点击揭示</button>`;
      return `<button class="cloze revealed" data-action="reveal-cloze" data-answer="${answer}" aria-label="隐藏答案">${answer}</button>`;
    });
  }
  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 2400);
  }
  function openSheet(title, html) {
    const layer = document.getElementById("sheet");
    document.getElementById("sheetTitle").textContent = title;
    document.getElementById("sheetBody").innerHTML = html;
    layer.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    const layer = document.getElementById("sheet");
    if (layer) layer.hidden = true;
    document.body.style.overflow = "";
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast("已复制")).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("已复制"); } catch (e) { toast("复制失败，请手动选择"); }
    ta.remove();
  }
  function minutesLabel(ms) {
    const total = Math.max(0, Number(ms) || 0);
    return total < 60000 ? "&lt;1" : String(Math.max(1, Math.round(total / 60000)));
  }
  function fmtDate(s) {
    if (!s) return "";
    const [y, m, d] = s.split("-");
    return `${Number(m)}月${Number(d)}日`;
  }
  function todayCN() {
    const d = new Date();
    return `${d.getMonth() + 1} 月 ${d.getDate()} 日 · 周${["日", "一", "二", "三", "四", "五", "六"][d.getDay()]}`;
  }
  function wordById(id) { return (App.words || []).find((w) => w.id === id); }
  function promptById(id) { return (App.prompts || []).find((p) => p.id === id); }
  return { esc, icon, audioBtn, sentenceBtn, highlight, inline, cloze, toast, openSheet, closeSheet, copy, fmtDate, minutesLabel, todayCN, wordById, promptById };
})();

App.toast = App.util.toast;
