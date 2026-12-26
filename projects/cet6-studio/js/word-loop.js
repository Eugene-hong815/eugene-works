/* =========================================================
   整表刷词：把一批词连续播下去。
   一个词播 N 遍 →（可选）念一遍中文 → 停一下 → 下一个，从头到尾。
   练听音想义，也用来过词。这一页只负责播放与本页的"听懂/没听出来"标记，
   不写评档、不写弱词、不进同步快照，也不碰每日记忆。
   ========================================================= */
(function () {
  const U = App.util;
  const S = App.store;
  const WORDS = window.CET6_FULL_WORDS || [];
  const CORE = (window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || [];
  /* 整表刷词以核心词书为样本：保留 1–2742 的核心顺序，频段只作为核心内部的筛选。 */
  const CORE_ROWS = CORE.map((row) => [row[0], row[1], row[2], row[4] || "zero"]);
  const LOCAL = new Set((window.CET6_LOCAL_AUDIO || []).map((w) => String(w).toLowerCase()));
  const STALL_MS = 2500;          // 和发音链一致：2.5 秒没出声就走兜底
  const TTS_CAP = 4000;           // 有的实现不触发 onend，给个上限继续走
  const DEFAULT_POOL = "core";
  const SAMPLE_VERSION = 2;

  const POOLS = [
    { key: "core", label: "核心词书" },
    { key: "high", label: "高频" },
    { key: "mid", label: "中频" },
    { key: "low", label: "低频" },
    { key: "unbanded", label: "未分频" },
    { key: "full", label: "拓展全词" },
    { key: "exam", label: "站内材料词" },
    { key: "exam-core", label: "频考+常考" },
    { key: "weak", label: "核心弱词" },
    { key: "custom", label: "我的生词" }
  ];
  const REPS = [1, 2, 3, 5];
  const GAPS = [0.5, 1, 1.5, 2, 3];
  const SLEEPS = [0, 15, 30, 45, 60];
  const BAND_ONE = { high: "高", mid: "中", low: "低", core: "补", zero: "·" };

  /* ---------- 词池与词信息 ---------- */
  function glossOf(word, fallback) {
    return App.fullWordGloss ? App.fullWordGloss(word, fallback) : fallback;
  }
  const CN_ALL = {};
  const BAND_ALL = {};
  function indexRows(rows) {
    rows.forEach((row) => {
      const w = String(row[0] || "");
      if (!w) return;
      CN_ALL[w] = glossOf(w, row[2] || "");
      if (row[3] && row[3] !== "zero") BAND_ALL[w] = row[3];
    });
  }
  indexRows(WORDS);
  indexRows(CORE_ROWS);
  function customRows() {
    return (S.state.customWords || []).map((w) => [String(w.word || ""), "", w.cn || "", "zero"]);
  }
  function bandRows(keys) { return CORE_ROWS.filter((row) => keys.indexOf(row[3]) >= 0); }
  function gradeOf(word) {
    const key = String(word || "").toLowerCase();
    const row = (S.state.fullGrades || {})[key];
    if (row && row.grade) return row.grade;
    return (S.state.fullKnown || {})[key] ? "familiar" : "";
  }
  function gradeAt(word) {
    const row = (S.state.fullGrades || {})[String(word || "").toLowerCase()];
    return row && Number(row.at) || 0;
  }
  function coreWeakRows() {
    const rank = { unknown: 0, vague: 1 };
    return CORE_ROWS.map((row, order) => ({ row, order }))
      .filter((item) => rank[gradeOf(item.row[0])] !== undefined)
      .sort((a, b) => rank[gradeOf(a.row[0])] - rank[gradeOf(b.row[0])]
        || gradeAt(a.row[0]) - gradeAt(b.row[0]) || a.order - b.order)
      .map((item) => item.row);
  }
  function poolRows(key) {
    if (key === "core") return CORE_ROWS;
    if (key === "high") return bandRows(["high"]);
    if (key === "mid") return bandRows(["mid"]);
    if (key === "low") return bandRows(["low"]);
    if (key === "unbanded") return bandRows(["core", "zero"]);
    if (key === "full") return WORDS;
    if (key === "exam") return App.fullWordExam ? CORE_ROWS.filter((row) => App.fullWordExam(row[0])) : [];
    /* 真题常考 = 核心词书里在这批六级真题中反复出现的那一档（频考 + 常考）。 */
    if (key === "exam-core") return App.fullWordTier ? CORE_ROWS.filter((row) => ["hot", "often"].indexOf(App.fullWordTier(row[0])) >= 0) : [];
    if (key === "weak") return coreWeakRows();
    if (key === "custom") return customRows();
    return CORE_ROWS;
  }
  function poolCount(key) {
    if (key === "missed") return missedOf(currentMarkPool()).unknown.length;
    return poolRows(key).length;
  }
  function poolLabel(key) {
    const hit = POOLS.filter((p) => p.key === key)[0];
    return hit ? hit.label : (key === "missed" ? "没听出来的" : key === "high-mid" ? "高频+中频" : "词表");
  }
  function cnFor(words) {
    const map = {};
    words.forEach((w) => { map[w] = CN_ALL[w] || ""; });
    return map;
  }

  /* ---------- 本机设置与书签（不进同步快照） ---------- */
  function saved() {
    const raw = S.state.wordLoop;
    return raw && typeof raw === "object" ? raw : {};
  }
  function writeSaved(patch) {
    S.state.wordLoop = Object.assign({}, saved(), patch);
    S.save();
  }
  function pick(key, fallback) {
    const v = saved()[key];
    return v === undefined || v === null ? fallback : v;
  }
  function clamp(n, lo, hi) {
    const v = Number(n);
    if (!isFinite(v)) return lo;
    return Math.min(hi, Math.max(lo, v));
  }
  function marksOf(pool) {
    const m = (saved().marks || {})[pool] || {};
    return { known: (m.known || []).slice(), unknown: (m.unknown || []).slice() };
  }
  function currentMarkPool() {
    return state.poolKey === "missed" ? (state.missOf || DEFAULT_POOL) : state.poolKey;
  }
  function missedOf(pool) { return marksOf(pool); }
  function saveMarks() {
    const marks = Object.assign({}, saved().marks || {});
    marks[currentMarkPool()] = { known: state.known.slice(), unknown: state.unknown.slice() };
    writeSaved({ marks });
  }

  /* ---------- 状态 ---------- */
  const state = {
    poolKey: DEFAULT_POOL,
    missOf: "",
    words: [],
    cn: {},
    known: [],
    unknown: [],
    index: 0,
    rep: 0,
    reps: 2,
    gapMs: 1500,
    showCn: false,
    speakCn: false,
    loop: true,
    sleepMin: 0,
    sleepAt: 0,
    playing: false,
    startedAt: 0,
    playedMs: 0
  };

  /* 测试接缝：runner 决定"怎么出声"，timer 决定"间隔怎么等"。 */
  const debug = { runner: null, timer: null, clear: null };
  let timerId = 0;
  debug.runner = (action) => runForReal(action);
  debug.timer = (ms, cb) => { timerId = setTimeout(cb, ms); return timerId; };
  debug.clear = () => { if (timerId) { clearTimeout(timerId); timerId = 0; } };

  function current() { return state.words[state.index] || ""; }

  function emit(action) {
    paint();
    debug.runner(action);
    return action;
  }

  /* 一个事件只往前推一格：
     ended    这一遍播完 → 遍数没够就重播同一个词；够了要念中文就先念中文，否则进间隔
     cnDone   中文念完 → 进间隔
     gapDone  间隔到点 → 换下一个词；定时到点就停，回头开关关着就在池尾停
     stalled  这一遍根本没出声（接口挂了又没有可用朗读）→ 别卡在这儿 */
  function handle(ev) {
    if (ev === "stalled") {
      state.rep = 0;
      return toGap();
    }
    if (ev === "ended") {
      if (state.rep + 1 < state.reps) {
        state.rep += 1;
        return emit({ do: "replay", word: current() });
      }
      state.rep = 0;
      if (state.speakCn && state.cn[current()]) {
        return emit({ do: "cn", word: current(), cn: state.cn[current()] });
      }
      return toGap();
    }
    if (ev === "cnDone") return toGap();
    if (ev === "gapDone") {
      const due = state.sleepMin && Date.now() >= state.sleepAt;
      if (due) { state.playing = false; state.sleepMin = 0; state.sleepAt = 0; writeSaved({ sleepMin: 0 }); bookmark(); return emit({ do: "stop", word: current(), why: "sleep" }); }
      if (state.index + 1 >= state.words.length) {
        if (!state.loop) {
          state.playing = false;
          bookmark();
          return emit({ do: "stop", word: current(), why: "end" });
        }
        state.index = 0;
        bookmark();
        return emit({ do: "play", word: current(), wrapped: true });
      }
      state.index += 1;
      bookmark();
      return emit({ do: "play", word: current() });
    }
    return { do: "idle" };
  }
  function toGap() {
    debug.timer(state.gapMs, () => handle("gapDone"));
    return emit({ do: "gap", word: current() });
  }

  /* ---------- 出声 ---------- */
  const el = new Audio();
  let stallTimer = 0;
  let token = 0;              // 换词/换遍都递增，迟到的回调认不出自己就该闭嘴

  function accent() { return S.state.settings.accent === "uk" ? "uk" : "us"; }
  function rate() { return Number(S.state.settings.rate) || 1; }
  function clearStall() { if (stallTimer) { clearTimeout(stallTimer); stallTimer = 0; } }

  /* 两套口音都在本地的精讲词优先走文件：离线可用、不占网络；其余走词典真人音 */
  function srcFor(word, acc) {
    const a = acc === "uk" ? "uk" : "us";
    const w = String(word || "");
    if (!w) return "";
    if (LOCAL.has(w.toLowerCase())) return "audio/" + w + "-" + a + ".mp3";
    if (!App.audio.isLexical(w)) return "";
    return App.audio.dictURL(w, a);
  }

  function runForReal(action) {
    if (action.do === "stop") { hardStop(); syncMedia(); return; }
    if (action.do === "cn") { speakCn(action.cn); return; }
    if (!state.playing) {
      if (action.do === "replay") playSrc(srcFor(current(), accent()), current(), true);
      return;
    }
    if (action.do === "gap") return;                        // 间隔就是安静一会儿
    if (action.do === "replay") { replaySame(); return; }
    if (action.do === "play") loadAndPlay(action.word);
  }

  /* 同一个词的第二遍：不换 src，浏览器已经拿过这段音频 */
  function replaySame() {
    const word = current();
    if (!el.src || el.__word !== word) { loadAndPlay(word); return; }
    playSrc(el.src, word, true);
  }

  function loadAndPlay(word) {
    const src = srcFor(word, accent());
    if (!src) { handle("stalled"); return; }
    playSrc(src, word, false);
  }

  function playSrc(src, word, keepRep) {
    const my = ++token;
    clearStall();
    el.__word = word;
    el.onended = () => { if (my !== token) return; clearStall(); if (state.playing) handle("ended"); };
    el.onerror = () => fallbackToTts(word, my);
    el.src = src;
    el.playbackRate = rate();
    if (!keepRep && !state.playing) state.rep = 0;
    armWatchdog(my, word);
    const p = el.play();
    if (p && p.catch) p.catch(() => fallbackToTts(word, my));
    syncMedia();
  }

  function armWatchdog(my, word) {
    stallTimer = setTimeout(() => fallbackToTts(word, my), STALL_MS);
  }

  function fallbackToTts(word, my) {
    clearStall();
    if (my !== token || !state.playing) return;
    speakEn(word, my);
  }

  function ttsOpts(lang) {
    const voices = App.audio.voices ? App.audio.voices() : [];
    const uri = S.state.settings.voiceURI;
    return { voices, voice: (uri && voices.filter((v) => v.voiceURI === uri)[0]) || App.audio.pickVoice(lang) };
  }

  /* 浏览器朗读：声音沿用设置页选的那颗，但 onend 自己拿，否则循环不知道下一步 */
  function speak(text, lang, my, done) {
    if (!window.speechSynthesis || !text) { done(false); return; }
    const opt = ttsOpts(lang);
    try { window.speechSynthesis.cancel(); } catch (e) {}
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = lang === "zh-CN" ? 1 : rate();
    if (opt.voice) u.voice = opt.voice;
    let settled = false;
    const fin = (ok) => { if (!settled) { settled = true; done(ok); } };
    u.onend = () => fin(true);
    u.onerror = () => fin(false);
    window.speechSynthesis.speak(u);
    setTimeout(() => {
      if (settled) return;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      fin(true);
    }, TTS_CAP + Math.min(3000, text.length * 160));
  }

  function speakEn(word, my) {
    speak(word, accent() === "uk" ? "en-GB" : "en-US", my, (ok) => {
      if (my !== token || !state.playing) return;
      clearStall();
      handle(ok ? "ended" : "stalled");
    });
  }

  function speakCn(text) {
    const my = ++token;
    clearStall();
    speak(text, "zh-CN", my, () => {
      if (my !== token) return;
      handle("cnDone");
    });
  }

  function hardStop() {
    token += 1;
    clearStall();
    debug.clear();
    try { el.pause(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------- 锁屏与后台控制 ---------- */
  const media = { title: "", artist: "", album: "", playbackState: "none" };
  function syncMedia() {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    /* 不在这页时把媒体会话也收掉：否则系统媒体面板会一直挂着
       「abandon · 整表刷词」，按播放就从此处开始连续朗读。 */
    if (!rootEl) {
      try {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = "none";
      } catch (e) {}
      return;
    }
    media.title = current() || "整表刷词";
    media.artist = state.cn[current()] || "";
    media.album = poolLabel(state.poolKey) + " · 整表刷词";
    media.playbackState = state.playing ? "playing" : "paused";
    try {
      if (window.MediaMetadata) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: media.title, artist: media.artist, album: media.album });
      }
      navigator.mediaSession.playbackState = media.playbackState;
    } catch (e) {}
  }
  if (typeof navigator !== "undefined" && ("mediaSession" in navigator)) {
    try {
      const set = (action, fn) => { try { navigator.mediaSession.setActionHandler(action, fn); } catch (e) {} };
      set("play", () => { if (pageActive()) start(); });
      set("pause", () => { if (pageActive()) pause(); });
      set("previoustrack", () => { if (pageActive()) jump(Math.max(0, state.index - 1)); });
      set("nexttrack", () => { if (pageActive()) jump(state.index + 1); });
    } catch (e) {}
  }

  /* ---------- 动作 ---------- */
  function bookmark() {
    const at = Object.assign({}, saved().at || {});
    at[state.poolKey] = state.index;
    writeSaved({ at });
  }

  function reset() {
    indexRows(customRows());
    let key = pick("poolKey", DEFAULT_POOL);
    /* 旧版默认样本是拓展全词的高频+中频；只迁移一次，旧书签与标记仍留在原键下。 */
    if (Number(pick("sampleVersion", 0)) < SAMPLE_VERSION) {
      if (key === "high-mid" || (key === "missed" && pick("missOf", DEFAULT_POOL) === "high-mid")) key = DEFAULT_POOL;
      writeSaved({ poolKey: key, sampleVersion: SAMPLE_VERSION });
    }
    if (key === "missed") {
      state.missOf = pick("missOf", DEFAULT_POOL);
      const m = marksOf(state.missOf);
      state.words = m.unknown.slice();
      if (!state.words.length) key = state.missOf;
    }
    if (key !== "missed") {
      state.missOf = "";
      if (!POOLS.some((p) => p.key === key)) key = DEFAULT_POOL;
      const rows = poolRows(key);
      indexRows(rows);
      state.words = rows.map((row) => String(row[0] || "")).filter(Boolean);
    }
    state.poolKey = key;
    const m = marksOf(currentMarkPool());
    state.known = m.known;
    state.unknown = m.unknown;
    state.reps = clamp(pick("reps", 2), 1, 5);
    state.gapMs = clamp(pick("gapMs", 1500), 100, 10000);
    state.showCn = !!pick("showCn", false);
    state.speakCn = !!pick("speakCn", false);
    state.loop = pick("loop", true) !== false;
    state.sleepMin = SLEEPS.indexOf(Number(pick("sleepMin", 0))) >= 0 ? Number(pick("sleepMin", 0)) : 0;
    state.sleepAt = 0;
    state.cn = cnFor(state.words);
    const at = Number((saved().at || {})[state.poolKey] || 0);
    state.index = Math.min(Math.max(0, isFinite(at) ? at : 0), Math.max(0, state.words.length - 1));
    state.rep = 0;
    state.playing = false;
    state.startedAt = 0;
    state.playedMs = 0;
    needListRender = true;
    syncMedia();
    return state;
  }

  /* 只有本页真正挂载且在可见标签页里才允许出声：离开页面或切到后台后，
     系统媒体键的 play/next 不能把整表朗读在看不见的地方重新打开。 */
  function pageActive() {
    return !!rootEl && (typeof document === "undefined" || document.visibilityState !== "hidden");
  }

  function start() {
    /* 只能在整表刷词页里播放：MediaSession 的 play 是全局注册的，
       离开本页后按媒体键（耳机/键盘）不能把词读起来——那会变成
       没有暂停按钮的后台朗读。 */
    if (!pageActive()) return;
    if (!state.words.length) return;
    if (!state.playing) {
      state.playing = true;
      if (!state.startedAt) state.startedAt = Date.now() - state.playedMs;
      if (state.sleepMin && !state.sleepAt) state.sleepAt = Date.now() + state.sleepMin * 60000;
    }
    emit({ do: "play", word: current() });
    syncMedia();
  }
  function pause() {
    state.playing = false;
    if (state.startedAt) { state.playedMs = Date.now() - state.startedAt; state.startedAt = 0; }
    hardStop();
    bookmark();
    syncMedia();
    paint();
  }
  function toggle() { if (state.playing) pause(); else start(); }
  function jump(i) {
    if (!state.words.length) return;
    const n = Math.min(Math.max(0, Math.round(Number(i) || 0)), state.words.length - 1);
    state.index = n;
    state.rep = 0;
    bookmark();
    if (state.playing) emit({ do: "play", word: current() });
    else playOnce();
    syncMedia();
  }
  /* 暂停时点某个词或按 R：把这个词放一次听听，不启动循环。
     走 emit 而不是直接碰 audio，测试才能把出声换成记账版本。 */
  function playOnce() {
    if (!current()) return;
    emit({ do: "replay", word: current() });
  }
  function replayNow() {
    state.rep = 0;
    if (state.playing) { emit({ do: "replay", word: current() }); return; }
    playOnce();
    paint();
  }
  function setPool(key) {
    if (key === "missed") { replayMissed(); return; }
    if (!POOLS.some((p) => p.key === key) || key === state.poolKey) return;
    writeSaved({ poolKey: key, missOf: "" });
    const keep = state.playing;
    hardStop();
    reset();
    if (keep) start(); else { paint(); markNow(); }
  }
  function setReps(n) { state.reps = clamp(n, 1, 5); state.rep = 0; writeSaved({ reps: state.reps }); paint(); }
  function setGap(seconds) {
    const v = clamp(Math.round(Number(seconds) * 10) / 10, 0.1, 10);
    state.gapMs = Math.round(v * 1000);
    writeSaved({ gapMs: state.gapMs });
    paint();
  }
  function setShowCn(on) { state.showCn = !!on; writeSaved({ showCn: state.showCn }); needListRender = true; paint(); markNow(); }
  function setSpeakCn(on) { state.speakCn = !!on; writeSaved({ speakCn: state.speakCn }); paint(); }
  function setLoop(on) { state.loop = !!on; writeSaved({ loop: state.loop }); paint(); }
  function setSleep(min) {
    state.sleepMin = SLEEPS.indexOf(Number(min)) >= 0 ? Number(min) : 0;
    state.sleepAt = state.sleepMin && state.playing ? Date.now() + state.sleepMin * 60000 : state.sleepAt;
    if (!state.sleepMin) state.sleepAt = 0;
    writeSaved({ sleepMin: state.sleepMin });
    paint();
  }

  /* ---------- 听懂了 / 没听出来（只存这一页） ---------- */
  function markOf(word) {
    const w = String(word || "");
    if (state.known.indexOf(w) >= 0) return "known";
    if (state.unknown.indexOf(w) >= 0) return "unknown";
    return null;
  }
  function mark(kind) {
    const w = current();
    if (!w || (kind !== "known" && kind !== "unknown")) return;
    const same = markOf(w) === kind;
    state.known = state.known.filter((x) => x !== w);
    state.unknown = state.unknown.filter((x) => x !== w);
    if (!same) {
      (kind === "known" ? state.known : state.unknown).push(w);
      /* 没听出来 = 这个词的听音没过去，顺手收进「我的生词」，下一轮还能单独听。
         静默版不重绘本页，只写存储。 */
      if (kind === "unknown" && App.autoCollect) {
        const added = App.autoCollect(w, "刷词·没听出来");
        if (added) U.toast("「" + w + "」已收进我的生词");
      }
    }
    saveMarks();
    paint();
    syncRowDot();
  }
  /* 标记只改当前那一行的小圆点：两千多行不能因为一次点击全部重画 */
  function syncRowDot() {
    const box = rootEl && rootEl.querySelector("#wlList");
    if (!box) return;
    const row = box.querySelector('.wl-row[data-i="' + state.index + '"]');
    if (!row) return;
    const old = row.querySelector(".wl-dot");
    if (old) old.remove();
    const mk = markOf(current());
    if (!mk) return;
    const dot = document.createElement("span");
    dot.className = "wl-dot " + mk;
    const bands = row.querySelectorAll(".wl-band");
    if (bands.length) bands[bands.length - 1].after(dot);
    else row.querySelector(".wl-rw").after(dot);
  }
  function clearMarks() {
    state.known = [];
    state.unknown = [];
    saveMarks();
    paint();
  }
  function missedCount() { return marksOf(currentMarkPool()).unknown.length; }
  function replayMissed() {
    const list = state.poolKey === "missed" ? state.unknown : marksOf(state.poolKey).unknown;
    if (!list.length) return;
    writeSaved({ poolKey: "missed", missOf: state.poolKey });
    hardStop();
    reset();
    if (state.playing) start(); else { paint(); markNow(); }
  }

  /* ---------- 视图 ---------- */
  let needListRender = true;
  let rootEl = null;

  function on(flag) { return flag ? " is-on" : ""; }
  function mmss(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + " 分 " + (s < 10 ? "0" : "") + s + " 秒";
  }
  /* 一个词约 0.9 秒 + 念中文约 1.5 秒 + 间隔，只给"还剩多久"一个数量级 */
  function roughMinutes(count) {
    const per = state.reps * 0.9 + (state.speakCn ? 1.5 : 0) + state.gapMs / 1000;
    return Math.max(1, Math.round((count * per) / 60));
  }
  function sleepLeft() {
    if (!state.sleepMin) return "";
    const left = Math.max(0, state.sleepAt - Date.now());
    return state.playing ? "定时剩 " + mmss(left) : "定时 " + state.sleepMin + " 分钟";
  }

  function headHTML() {
    const word = current();
    const left = Math.max(0, state.words.length - state.index - 1);
    const pct = state.words.length ? (((state.index + 1) / state.words.length) * 100).toFixed(2) : 0;
    const mk = markOf(word);
    return `<div class="wl-head panel">
      <div class="wl-now">
        <div class="wl-word">${U.esc(word || "—")}</div>
        <div class="wl-gloss${state.showCn ? "" : " is-hidden"}">${U.esc(state.cn[word] || "")}</div>
      </div>
      <div class="wl-meta"><span>第 ${state.words.length ? state.index + 1 : 0} / ${state.words.length} 个</span>
        <span>第 ${Math.min(state.rep + 1, state.reps)} / ${state.reps} 遍</span>
        <span>已播 ${mmss(state.playedMs)}</span>
        <span>还剩约 ${roughMinutes(left)} 分钟</span>
        ${sleepLeft() ? `<span>${U.esc(sleepLeft())}</span>` : ""}</div>
      <div class="wl-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      <div class="wl-controls">
        <button class="btn soft" data-action="wl-prev" ${state.words.length ? "" : "disabled"}>${U.icon("back")} 上一个</button>
        <button class="btn primary lg wl-play${state.playing ? " is-playing" : ""}" data-action="wl-toggle" ${state.words.length ? "" : "disabled"}>${U.icon(state.playing ? "pause" : "play")} <span>${state.playing ? "暂停" : "播放"}</span></button>
        <button class="btn soft" data-action="wl-next" ${state.words.length ? "" : "disabled"}>下一个 ${U.icon("arrow")}</button>
      </div>
      ${state.words.length ? `<div class="wl-marks">
        <button class="wl-mark known${on(mk === "known")}" data-action="wl-mark" data-kind="known">听懂了<span>${state.known.length}</span></button>
        <button class="wl-mark unknown${on(mk === "unknown")}" data-action="wl-mark" data-kind="unknown">没听出来<span>${state.unknown.length}</span></button>
        <button class="wl-mark again" data-action="wl-replay">${U.icon("speaker")} 重听这个</button>
      </div>` : ""}
      ${state.words.length ? "" : `<p class="wl-empty">这个池现在是空的——换一个词池，或者先去「六级全词」把卡住的词收进我的生词。</p>`}
      ${state.poolKey === "missed" ? `<p class="wl-empty">正在只重播上一轮标记为「没听出来」的 ${state.words.length} 个词。<button class="btn sm ghost" data-action="wl-back-pool">回到${U.esc(poolLabel(state.missOf))}</button></p>` : ""}
    </div>`;
  }

  function optsHTML() {
    const missed = state.poolKey === "missed" ? state.words.length : missedCount();
    return `<div class="wl-opts panel">
      <div class="wl-opt"><span class="wl-opt-label">词池</span><div class="wl-chips">
        ${POOLS.map((p) => `<button class="wl-chip${on(p.key === state.poolKey)}" data-action="wl-pool" data-pool="${p.key}">${p.label}<b>${poolCount(p.key)}</b></button>`).join("")}
        ${missed ? `<button class="wl-chip${on(state.poolKey === "missed")}" data-action="wl-missed">只播没听出来的<b>${missed}</b></button>` : ""}
      </div></div>
      <div class="wl-opt"><span class="wl-opt-label">每个词播</span><div class="wl-chips">
        ${REPS.map((n) => `<button class="wl-chip${on(n === state.reps)}" data-action="wl-reps" data-n="${n}">${n} 遍</button>`).join("")}
      </div></div>
      <div class="wl-opt"><span class="wl-opt-label">换词前停</span><div class="wl-chips">
        ${GAPS.map((g) => `<button class="wl-chip${on(Math.round(g * 1000) === state.gapMs)}" data-action="wl-gap" data-s="${g}">${g} 秒</button>`).join("")}
      </div></div>
      <div class="wl-opt"><span class="wl-opt-label">中文</span><div class="wl-chips">
        <button class="wl-chip${on(!state.showCn)}" data-action="wl-cn" data-on="0">遮住，听音想义</button>
        <button class="wl-chip${on(state.showCn)}" data-action="wl-cn" data-on="1">显示释义</button>
        <button class="wl-chip${on(state.speakCn)}" data-action="wl-speakcn" data-on="${state.speakCn ? "0" : "1"}">把中文也念出来</button>
      </div></div>
      <div class="wl-opt"><span class="wl-opt-label">定时停止</span><div class="wl-chips">
        ${SLEEPS.map((m) => `<button class="wl-chip${on(m === state.sleepMin)}" data-action="wl-sleep" data-min="${m}">${m ? m + " 分钟" : "不定时"}</button>`).join("")}
        <button class="wl-chip${on(state.loop)}" data-action="wl-loop" data-on="${state.loop ? "0" : "1"}">一轮播完回头继续</button>
      </div></div>
      <p class="wl-note">空格 播放／暂停 · ← → 换词 · R 重听 · 1 听懂了 · 2 没听出来。标记只存在这一页，不进评档、不进弱词；标「没听出来」的词会顺手收进我的生词。口音与语速跟设置页走。</p>
    </div>`;
  }

  function bandTag(word) {
    const b = BAND_ALL[word];
    return b ? `<span class="wl-band band-${b}">${BAND_ONE[b] || ""}</span>` : "";
  }
  function markTag(word) {
    const mk = markOf(word);
    return mk ? `<span class="wl-dot ${mk}" aria-hidden="true"></span>` : "";
  }
  function rowsHTML() {
    return state.words.map((w, i) => `<div class="wl-row${i === state.index ? " is-now" : ""}" data-action="wl-jump" data-i="${i}">
      <span class="wl-no">${i + 1}</span><span class="wl-rw">${U.esc(w)}</span>${bandTag(w)}${markTag(w)}
      ${state.showCn ? `<span class="wl-cn">${U.esc(state.cn[w] || "")}</span>` : ""}
    </div>`).join("");
  }

  function pageHTML() {
    return `<div class="page word-loop">
      <div class="page-head">
        <div>
          <p class="eyebrow">听力 · 整表刷词</p>
          <h1 class="page-title">整表刷词</h1>
          <p class="page-sub">默认使用核心词书 2742 词，按核心顺序从头到尾连着放。一个词播几遍再换下一个，默认遮住中文；听不出来的标一下，本轮结束可以只重播这些。</p>
        </div>
      </div>
      ${App.wordTabsHTML ? App.wordTabsHTML("loop") : ""}
      <div id="wlHead">${headHTML()}</div>
      <div id="wlOpts">${optsHTML()}</div>
      <div class="wl-list panel" id="wlList">${rowsHTML()}</div>
    </div>`;
  }

  /* 换词只改高亮和滚动：两千多行每三秒重画一次会卡，所以列表只在换池或改显示时重建 */
  function paint() {
    if (!rootEl || !document.body.contains(rootEl)) return;
    const head = rootEl.querySelector("#wlHead");
    const opts = rootEl.querySelector("#wlOpts");
    if (head) head.innerHTML = headHTML();
    if (opts) opts.innerHTML = optsHTML();
    if (needListRender) {
      const box = rootEl.querySelector("#wlList");
      if (box) box.innerHTML = rowsHTML();
      needListRender = false;
    } else {
      const box = rootEl.querySelector("#wlList");
      if (box) {
        const now = box.querySelector('.wl-row[data-i="' + state.index + '"]');
        if (now) {
          const prev = box.querySelector(".wl-row.is-now");
          if (prev && prev !== now) prev.classList.remove("is-now");
          now.classList.add("is-now");
        }
      }
    }
    markNow();
  }

  function markNow() {
    if (!rootEl) return;
    const box = rootEl.querySelector("#wlList");
    if (!box) return;
    const prev = box.querySelector(".wl-row.is-now");
    if (prev) prev.classList.remove("is-now");
    const now = box.querySelector('.wl-row[data-i="' + state.index + '"]');
    if (!now) return;
    now.classList.add("is-now");
    box.scrollTop = Math.max(0, now.offsetTop - box.clientHeight / 2 + now.offsetHeight / 2);
  }

  App.views.wordLoop = function () {
    reset();
    return {
      html: pageHTML(),
      mount() {
        rootEl = document.querySelector(".word-loop");
        needListRender = false;
        markNow();
        syncMedia();
        const onKey = (e) => {
          const tag = String((e.target && e.target.tagName) || "").toLowerCase();
          if (tag === "input" || tag === "textarea" || tag === "select") return;
          /* 按住空格会把播放/暂停来回切换，按住 R 会把同一个词反复重播 */
          if (e.repeat && (e.key === " " || e.key.toLowerCase() === "r")) return;
          if (e.key === " ") { e.preventDefault(); toggle(); }
          else if (e.key === "ArrowRight") { e.preventDefault(); jump(state.index + 1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); jump(Math.max(0, state.index - 1)); }
          else if (e.key === "r" || e.key === "R") { e.preventDefault(); replayNow(); }
          else if (e.key === "1") { e.preventDefault(); mark("known"); }
          else if (e.key === "2") { e.preventDefault(); mark("unknown"); }
        };
        const onLeave = () => { if (state.playing) pause(); };
        document.addEventListener("keydown", onKey);
        document.addEventListener("visibilitychange", onLeave);
        return () => {
          document.removeEventListener("keydown", onKey);
          document.removeEventListener("visibilitychange", onLeave);
          if (state.playing) pause();
          rootEl = null;
          syncMedia();
        };
      }
    };
  };

  /* ---------- 动作 ---------- */
  App.actions["wl-toggle"] = () => toggle();
  App.actions["wl-next"] = () => jump(state.index + 1);
  App.actions["wl-prev"] = () => jump(Math.max(0, state.index - 1));
  App.actions["wl-jump"] = (node) => jump(Number(node.dataset.i || 0));
  App.actions["wl-pool"] = (node) => setPool(node.dataset.pool);
  App.actions["wl-reps"] = (node) => setReps(Number(node.dataset.n));
  App.actions["wl-gap"] = (node) => setGap(Number(node.dataset.s));
  App.actions["wl-cn"] = (node) => setShowCn(node.dataset.on === "1");
  App.actions["wl-speakcn"] = (node) => setSpeakCn(node.dataset.on === "1");
  App.actions["wl-loop"] = (node) => setLoop(node.dataset.on === "1");
  App.actions["wl-sleep"] = (node) => setSleep(Number(node.dataset.min));
  App.actions["wl-mark"] = (node) => mark(node.dataset.kind);
  App.actions["wl-replay"] = () => replayNow();
  App.actions["wl-missed"] = () => replayMissed();
  App.actions["wl-back-pool"] = () => setPool(state.missOf || DEFAULT_POOL);
  App.actions["wl-clear-marks"] = () => clearMarks();

  App.wordLoop = {
    state,
    debug,
    pools: POOLS,
    handle,
    reset,
    start,
    pause,
    toggle,
    jump,
    next: () => jump(state.index + 1),
    prev: () => jump(Math.max(0, state.index - 1)),
    replayNow,
    setPool,
    setReps,
    setGap,
    setShowCn,
    setSpeakCn,
    setLoop,
    setSleep,
    mark,
    markOf,
    clearMarks,
    missedCount,
    replayMissed,
    srcFor,
    mediaInfo: () => Object.assign({}, media),
    poolCount,
    currentWord: current,
    audioSrc: () => el.src
  };

  reset();
})();
