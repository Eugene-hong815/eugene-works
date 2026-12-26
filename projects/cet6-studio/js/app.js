/* =========================================================
   应用入口：路由、今日页、设置、全局交互
   ========================================================= */
(function () {
  const S = App.store;
  const U = App.util;

  /* 站外分享用的正式地址：优先取 index.html 的 canonical，
     本地预览时也仍指向线上（设置页「手机上打开」与复制链接都用它）。 */
  const canonicalLink = document.querySelector('link[rel="canonical"]');
  App.SITE_URL = (canonicalLink && canonicalLink.href) || (location.origin + "/");

  function normalizeCustomWord(w, fromState) {
    const word = String(w && w.word || "").trim();
    if (!word) return null;
    const sense = (w.senses && w.senses[0]) || {};
    const cn = String(sense.cn || w.cn || "").trim() || "待补充释义";
    return {
      ...w,
      id: String(w.id || ("custom-" + word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))),
      word,
      custom: true,
      userAdded: !!fromState,
      phonetic: { uk: (w.phonetic && w.phonetic.uk) || "", us: (w.phonetic && w.phonetic.us) || "" },
      pos: w.pos || sense.pos || "生词",
      senses: [{ pos: sense.pos || w.pos || "生词", cn, en: sense.en || w.en || "" }, ...((w.senses || []).slice(1))],
      examples: w.examples || [],
      collocations: w.collocations || [],
      tags: Array.from(new Set(["我的生词", ...(w.tags || [])])),
      topics: Array.isArray(w.topics) ? w.topics : [],
      note: w.note || "",
      source: w.source || { dict: "我的生词", note: "手动添加，参与双端同步。" }
    };
  }

  const ADVANCED_THEME = {
    society: "社会", tech: "科技", education: "教育", culture: "文化",
    environment: "环境", health: "健康", career: "职业", growth: "成长"
  };

  function normalizeAdvancedWord(v) {
    const word = String(v && v.word || "").trim();
    if (!word) return null;
    const slug = word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {
      id: "adv-" + slug,
      word,
      advanced: true,
      sourceType: "advanced",
      phonetic: { uk: "", us: "" },
      pos: v.pos || "",
      senses: [{ pos: v.pos || "", cn: v.cn || "待补充释义", en: "" }],
      examples: v.example ? [{ en: v.example, cn: v.exampleCn || "", type: "original" }] : [],
      collocations: [],
      tags: ["写作高级词", ADVANCED_THEME[v.theme] || "写作"],
      topics: v.theme ? [v.theme] : [],
      note: v.note || "",
      source: { dict: "手写笔记整理", note: "来自手写笔记的词汇层；例句为整理时补写。" }
    };
  }

  function buildWordIndex() {
    const base = (window.CET6_WORDS || []).map((w) => ({ ...w, custom: false, sourceType: "core" }));
    const advanced = (window.CET6_VOCAB_NOTES && window.CET6_VOCAB_NOTES.advanced || [])
      .map(normalizeAdvancedWord)
      .filter(Boolean);
    const seen = new Set(base.map((w) => w.word.toLowerCase()));
    const out = [...base];
    advanced.forEach((w) => {
      const key = w.word.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(w);
    });
    const append = (list, fromState) => {
      (list || []).forEach((raw) => {
        const w = normalizeCustomWord(raw, fromState);
        if (!w) return;
        const key = w.word.toLowerCase();
        if (out.some((x) => x.id === w.id)) return;
        const existing = out.find((x) => x.word.toLowerCase() === key);
        if (existing) {
          if (existing.advanced) {
            const i = out.indexOf(existing);
            out[i] = {
              ...existing,
              ...w,
              advanced: true,
              sourceType: "advanced",
              examples: (w.examples || []).length ? w.examples : existing.examples,
              note: w.note || existing.note
            };
          }
          return;
        }
        seen.add(key);
        out.push(w);
      });
    };
    append(window.CET6_CUSTOM_WORDS || [], false);
    append(S.state.customWords || [], true);
    return out;
  }

  App.rebuildWords = function () { App.words = buildWordIndex(); };
  App.words = buildWordIndex();
  App.essay = window.CET6_ESSAY || { meta: {}, sections: [], prompts: [], phrases: [], models: [] };
  App.translation = window.CET6_TRANSLATION || { meta: {}, topics: [], passages: [], expressions: [], errors: [] };
  App.prompts = App.essay.prompts || [];

  App.actions = App.actions || {};
  let cleanup = null;
  let lastPath = "";
  let revealObserver = null;

  function setupMotion() {
    if (revealObserver) { revealObserver.disconnect(); revealObserver = null; }
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(document.querySelectorAll(
      ".page .word-row, .page .vocab-card, .page .phrase-note-card, .page .pattern-card, .page .proverb-card, .page .theme-quick-card, .page .theme-library-card, .page .section-card, .page .guide-step, .page .guide-module, .page .today-entry, .page .custom-word-row, .page .letter-step, .page .letter-formula-card, .page .letter-scenario, .page .synonym-card, .page .confusable-card, .page .lib-word, .page .task-card, .page .material-map, .page .today-rhythm, .page .review-card, .page .review-curve, .page .review-bands, .page .review-missed, .page .wm-canvas-wrap, .page .wm-topic, .page .full-empty, .page .le-mode, .page .le-item, .page .le-mock, .page .le-result, .page .le-review"
    )).slice(0, 180);
    // 数字滚动只认 .count-up，避免把带 data-count 参数的按钮文字覆盖掉
    const counts = Array.from(document.querySelectorAll(".count-up[data-count]"));
    if (reduce) {
      counts.forEach((el) => { el.textContent = el.dataset.count || el.textContent; });
      return;
    }
    cards.forEach((el, i) => {
      el.classList.add("reveal-card");
      el.style.setProperty("--reveal-i", String(i % 8));
    });
    if (!("IntersectionObserver" in window)) {
      cards.forEach((el) => el.classList.add("is-in"));
    } else {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -18px 0px" });
      cards.forEach((el) => revealObserver.observe(el));
    }
    counts.forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      if (!target) { el.textContent = "0"; return; }
      const started = performance.now();
      const duration = 620;
      const step = (now) => {
        const p = Math.min(1, (now - started) / duration);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function hashPath() {
    return (location.hash || "#/today").replace(/^#/, "") || "/today";
  }

  function notFound() {
    return `<div class="page"><div class="empty"><div class="empty-mark">404</div><p>这个页面不存在。</p><p style="margin-top:12px"><a class="btn sm soft" href="#/today">回今日</a></p></div></div>`;
  }

  function stub(title) {
    return `<div class="page"><div class="empty"><div class="empty-mark">·</div><p>${U.esc(title)} 正在整理中。</p></div></div>`;
  }

  function resolve() {
    const path = hashPath();
    const seg = path.split("/").filter(Boolean);
    if (!seg.length || seg[0] === "today") return { view: "today", path };
    if (seg[0] === "review") return { view: "review", path };
    if (seg[0] === "guide") return { view: "guide", path };
    if (seg[0] === "search") return { view: "search", path };
    if (seg[0] === "words") {
      if (seg[1] === "core") return { view: "coreWords", path };
      if (seg[1] === "learn") return { view: "wordStudy", path };
      if (seg[1] === "custom") return { view: "customWords", path };
      if (seg[1] === "offline") return { view: "words", path };
      if (seg[1] === "full-study") return { view: "fullStudy", path };
      if (seg[1] === "map") return { view: "wordMap", path };
      if (seg[1] === "library") return { view: "fullWords", path };
      if (seg[1] === "phrases") return { view: "phrases", path };
      if (seg[1] === "usage") return { view: seg[2] === "drill" ? "usageDrill" : "usage", path };
      if (seg[1] === "read") return { view: "wordRead", path };
      if (seg[1] === "loop") return { view: "wordLoop", path };
      if (seg[1]) return { view: "wordDetail", id: decodeURIComponent(seg[1]), path };
      return { view: "fullWords", path };
    }
    if (seg[0] === "essay") {
      if (seg[1] === "prompts") return { view: "essayPrompts", path };
      if (seg[1] === "structure") return { view: "essayStructure", path };
      if (seg[1] === "write" && seg[2]) return { view: "essayWrite", id: decodeURIComponent(seg[2]), path };
      if (seg[1]) return { view: "essay", section: decodeURIComponent(seg[1]), path };
      return { view: "essay", section: null, path };
    }
    if (seg[0] === "translation") {
      if (seg[1] === "passage" && seg[2]) return { view: "translationPassage", id: decodeURIComponent(seg[2]), path };
      if (seg[1] === "practice" && seg[2]) return { view: "translationPractice", id: decodeURIComponent(seg[2]), path };
      if (seg[1] === "review") return { view: "translationReview", path };
      if (seg[1] === "annotated") return { view: "translationAnnotated", id: seg[2] ? decodeURIComponent(seg[2]) : null, path };
      if (seg[1] === "expressions") return { view: "translationExpressions", path };
      if (seg[1] === "classics") return { view: "translationClassics", path };
      if (seg[1] === "terms") return { view: "translationTerms", path };
      if (seg[1] === "errors") return { view: "translationErrors", path };
      return { view: "translation", path };
    }
    if (seg[0] === "listening") {
      if (seg[1] === "drill") return { view: "listeningDrill", path };
      if (seg[1] === "signals") return { view: "listeningSignals", path };
      if (seg[1] === "intensive") return { view: "listeningIntensive", id: seg[2] ? decodeURIComponent(seg[2]) : null, path };
      if (seg[1] === "mock") return { view: "listeningMock", path };
      return { view: "listening", path };
    }
    if (seg[0] === "reading") {
      if (seg[1] === "drill") return { view: "readingDrill", path };
      return { view: "reading", path };
    }
    if (seg[0] === "last-night") return { view: "lastNight", path };
    if (seg[0] === "exam") {
      if (seg[1] === "rules") return { view: "examRules", path };
      if (seg[1] === "sources") return { view: "examSources", path };
      return { view: "exam", path };
    }
    if (seg[0] === "settings") {
      if (seg[1] === "sync" && seg[2]) return { view: "settings", syncCode: decodeURIComponent(seg[2]), path };
      return { view: "settings", path };
    }
    return { view: "notFound", path };
  }

  function viewFor(route) {
    switch (route.view) {
      case "today": return App.views.today();
      case "search": return App.views.search ? App.views.search() : { html: stub("搜索") };
      case "review": return App.views.review ? App.views.review() : { html: stub("复习板") };
      case "guide": return App.views.guide ? App.views.guide() : { html: stub("使用指南") };
      case "fullWords": return App.views.fullWords ? App.views.fullWords() : { html: stub("六级全词") };
      case "coreWords": return App.views.coreWords ? App.views.coreWords() : { html: stub("核心词书") };
      case "fullStudy": return App.views.fullStudy ? App.views.fullStudy() : { html: stub("每日记忆") };
      case "wordMap": return App.views.wordMap ? App.views.wordMap() : { html: stub("词汇地图") };
      case "words": return App.views.words();
      case "phrases": return App.views.phrases ? App.views.phrases() : { html: stub("短语") };
      case "usage": return App.views.usage ? App.views.usage() : { html: stub("用法工坊") };
      case "usageDrill": return App.views.usageDrill ? App.views.usageDrill() : { html: stub("中文想英文") };
      case "wordRead": return App.views.wordRead ? App.views.wordRead() : { html: stub("读一段") };
      case "wordLoop": return App.views.wordLoop ? App.views.wordLoop() : { html: stub("整表刷词") };
      case "wordDetail": return App.views.wordDetail(route.id);
      case "customWords": return App.views.customWords ? App.views.customWords() : { html: stub("我的生词") };
      case "wordStudy": return App.views.wordStudy();
      case "essay": return App.views.essay ? App.views.essay(route.section) : { html: stub("作文模块") };
      case "essayPrompts": return App.views.essayPrompts ? App.views.essayPrompts() : { html: stub("作文真题") };
      case "essayStructure": return App.views.essayStructure ? App.views.essayStructure() : { html: stub("正文结构") };
      case "essayWrite": return App.views.essayWrite ? App.views.essayWrite(route.id) : { html: stub("限时写作") };
      case "translation": return App.views.translation ? App.views.translation() : { html: stub("翻译模块") };
      case "translationAnnotated": return App.views.translationAnnotated ? App.views.translationAnnotated(route.id) : { html: stub("译文精读") };
      case "translationReview": return App.views.translationReview ? App.views.translationReview() : { html: stub("翻译抽背") };
      case "translationPassage": return App.views.translationPassage ? App.views.translationPassage(route.id) : { html: stub("翻译段落") };
      case "translationPractice": return App.views.translationPractice ? App.views.translationPractice(route.id) : { html: stub("翻译练习") };
      case "translationExpressions": return App.views.translationExpressions ? App.views.translationExpressions() : { html: stub("翻译表达库") };
      case "translationClassics": return App.views.translationClassics ? App.views.translationClassics() : { html: stub("翻译经典素材") };
      case "translationTerms": return App.views.translationTerms ? App.views.translationTerms() : { html: stub("翻译专有名词") };
      case "translationErrors": return App.views.translationErrors ? App.views.translationErrors() : { html: stub("翻译错误清单") };
      case "exam": return App.views.exam ? App.views.exam() : { html: stub("真题与计时") };
      case "examRules": return App.views.examRules ? App.views.examRules() : { html: stub("考试信息与考场规则") };
      case "examSources": return App.views.examSources ? App.views.examSources() : { html: stub("来源与版权") };
      case "lastNight": return App.views.lastNight ? App.views.lastNight() : { html: stub("考前一晚") };
      case "listening": return App.views.listening ? App.views.listening() : { html: stub("听力速判") };
      case "listeningDrill": return App.views.listeningDrill ? App.views.listeningDrill() : { html: stub("听力速判") };
      case "listeningSignals": return App.views.listeningSignals ? App.views.listeningSignals() : { html: stub("信号词") };
      case "listeningIntensive": return App.views.listeningIntensive ? App.views.listeningIntensive(route.id) : { html: stub("逐句精听") };
      case "listeningMock": return App.views.listeningMock ? App.views.listeningMock() : { html: stub("整篇模考") };
      case "reading": return App.views.reading ? App.views.reading() : { html: stub("阅读") };
      case "readingDrill": return App.views.readingDrill ? App.views.readingDrill() : { html: stub("阅读限时") };
      case "settings": return App.views.settings();
      default: return { html: notFound() };
    }
  }

  App.render = function () {
    App.rebuildWords();
    App.audio.stop();
    if (cleanup) {
      try { cleanup(); } catch (e) { console.warn(e); }
      cleanup = null;
    }
    const route = resolve();
    const vocabRoute = ["fullWords", "coreWords", "fullStudy", "wordMap", "wordLoop", "customWords", "wordRead"].indexOf(route.view) >= 0;
    /* 词汇页默认图标栏：保留六个导航图标，把 174px 让给内容；专注模式再全隐藏。
       三态与字号档位由 study-v2.js 统一管理，其他频道仍沿用原来的侧栏偏好。 */
    if (App.studyV2) {
      App.studyV2.apply(route, vocabRoute);
    } else {
      if (App.vocabFocus === undefined) App.vocabFocus = true;
      const focusNow = vocabRoute && App.vocabFocus;
      document.body.classList.toggle("sidebar-collapsed", focusNow || !!S.state.settings.sidebarCollapsed);
      document.body.classList.toggle("vocab-focus", focusNow);
    }
    document.body.classList.toggle("route-search", route.view === "search");
    document.body.classList.toggle("route-vocab", vocabRoute);
    const res = viewFor(route) || { html: notFound() };
    const app = document.getElementById("app");
    app.innerHTML = res.html + (App.siteFoot ? App.siteFoot() : "");
    if (res.mount) {
      try {
        const c = res.mount();
        if (typeof c === "function") cleanup = c;
      } catch (e) { console.error("mount failed", e); }
    }
    updateChrome(route);
    setupMotion();
    if (route.syncCode && App.sync) {
      try {
        App.sync.connectCode(route.syncCode, { silent: true });
        history.replaceState(null, "", "#/settings");
      } catch (e) { console.warn("sync link failed", e); }
    }
    try { App.sync?.updateUI?.(); } catch (e) {}
    if (route.path !== lastPath) {
      window.scrollTo({ top: 0, behavior: "instant" });
      lastPath = route.path;
    }
  };

  function updateChrome(route) {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const nav = a.dataset.nav;
      const active = route.view === "today" ? nav === "today"
        : route.view === "review" ? nav === "review"
        : route.view.startsWith("word") || route.view === "coreWords" || route.view === "fullWords" || route.view === "fullStudy" || route.view === "customWords" || route.view === "phrases" || route.view === "wordRead" || route.view === "usage" || route.view === "usageDrill" ? nav === "words"
        : route.view.startsWith("essay") ? nav === "essay"
        : route.view.startsWith("translation") ? nav === "translation"
        : route.view.startsWith("listening") ? nav === "listening"
        : route.view.startsWith("reading") ? nav === "reading"
        : route.view === "exam" || route.view === "guide" || route.view === "settings" ? false
        : nav === "today";
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const days = S.examDays();
    const text = days > 0 ? `距 ${App.examMD()} 还有 ${days} 天` : days === 0 ? "今天就是考试日" : "本场已结束";
    const chip = document.getElementById("examChipText");
    if (chip) chip.textContent = text;
    const mobile = document.getElementById("mobileCountdown");
    if (mobile) mobile.textContent = days > 0 ? `D-${days}` : days === 0 ? "今天考试" : "已考完";
    document.querySelectorAll('[data-badge="words"], [data-badge="today"]').forEach((el) => { el.hidden = true; });
    const review = App.reviewCounts ? App.reviewCounts() : null;
    const reviewBadge = review ? review.total : 0;
    document.querySelectorAll('[data-badge="review"]').forEach((el) => {
      el.hidden = !reviewBadge;
      el.textContent = reviewBadge > 99 ? "99+" : String(reviewBadge);
    });
  }

  /* ---------- 今日 ---------- */
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return "夜深了，少量多次比硬撑更有效";
    if (h < 11) return "早上好，今天从一小块资料开始";
    if (h < 14) return "中午好，抽背十个词，或读一节作文";
    if (h < 19) return "下午好，挑一个主题推进";
    return "晚上好，睡前翻一遍，明天更牢";
  }

  /* 学习连续性：连续天数直接用 store 里同一套定义（连续有复习记录的天），
     热力格与天数共用 reviewed，避免"数字 3 天、格子却按别的口径点亮"。
     不做排程、不做 SRS，只把已有的记录画出来。 */
  function streakInfo() {
    const cells = [];
    let hits = 0;
    for (let i = 29; i >= 0; i--) {
      const k = S.addDays(S.today(), -i);
      const n = S.statsFor(k).reviewed || 0;
      if (n) hits += 1;
      cells.push('<i class="' + (n ? "hit" : "") + '" title="' + k + " · " + (n ? "复习 " + n + " 个" : "没有记录") + '"></i>');
    }
    return { streak: S.streak(), cells: cells.join(""), hits: hits, today: (S.statsFor(S.today()).reviewed || 0) > 0 };
  }

  function todayHTML() {
    const days = S.examDays();
    const phase = days < 0 ? "考试已结束" : days <= 7 ? "最后一周" : days <= 21 ? "强化期" : days <= 35 ? "稳步推进" : "打基础";
    const words = App.words || [];
    const baseCount = words.filter((w) => !w.custom).length;
    const customCount = words.filter((w) => w.custom).length;
    const fullCount = (window.CET6_FULL_WORDS || []).length;
    const phraseCount = (window.CET6_PHRASE_NOTES && window.CET6_PHRASE_NOTES.groups || []).reduce((n, g) => n + (g.items || []).length, 0);
    const patterns = (window.CET6_ESSAY_NOTES && window.CET6_ESSAY_NOTES.patterns || []).length;
    const passages = (App.translation.passages || []).length;
    const cs = App.coreStats ? App.coreStats() : null;
    const fw = cs || (App.fullWordStats ? App.fullWordStats() : null);
    const missed = S.missWordIds ? S.missWordIds().length : 0;
    const ls = App.listeningStats ? App.listeningStats() : { total: 0, today: 0 };
    const rd = App.readingStats ? App.readingStats() : { ready: false, cloze: 0, match: 0, quiz: 0, today: { total: 0, right: 0 } };
    return `<div class="page today-page">
      <div class="today-hero compact">
        <div class="hero-copy">
          <div class="hero-greeting">${U.esc(greeting())} · ${U.esc(U.todayCN())}</div>
          <h1 class="hero-title">把资料收拢，按需 <span class="accent">取用</span>。</h1>
          <p class="hero-sub">词汇、作文、翻译、听力已经归位；每日记忆是手动一组，不设配额。</p>
          <p class="hero-countdown">${days > 0 ? `距 ${U.esc(App.examMD())}（周${U.esc(App.examWeekday())}）还有 <strong>${days}</strong> 天 · ${U.esc(App.EXAM_TIME_RANGE)}` : days === 0 ? `今天是考试日 · ${U.esc(App.EXAM_TIME_RANGE)}` : `本场已结束 · 目标场次可在<a href="#/settings">设置</a>里改`}</p>
          <div class="hero-actions">
            ${days <= 1 && days >= 0
              ? `<a class="btn primary" href="#/last-night">${U.icon("clock")} 考前一晚 · 明日流程</a>
                 <a class="btn soft" href="#/words/core">${U.icon("book")} 浏览词汇</a>`
              : `<a class="btn primary" href="#/words/core">${U.icon("book")} 浏览词汇</a>
                 <button class="btn soft" data-action="review-random">随机抽背 10 个</button>`}
          </div>
          <div class="hero-mini-links"><a href="#/last-night">考前一晚 →</a><a href="#/exam">历年真题 →</a><a href="#/guide">使用指南 →</a><button class="btn sm ghost" data-action="share-report">复制今日播报</button></div>
        </div>
        <div class="countdown-card compact">
          <div class="countdown-overlay">
            <span class="countdown-kicker">CET-6 · ${U.esc(phase)}</span>
            <div class="countdown-line"><strong>${days > 0 ? days : days === 0 ? "0" : "—"}</strong><span>${days >= 0 ? "天" : ""}</span></div>
            <span class="countdown-date">${U.esc(App.examMD())} · ${U.esc(App.EXAM_TIME_RANGE)}</span>
          </div>
        </div>
      </div>

      ${days >= 0 && days <= 3 && window.CET6_LAST_NIGHT ? (() => {
        const LN = window.CET6_LAST_NIGHT;
        const hot = (LN.redlines || []).slice(0, 3).map((r) => `<li>${U.esc(r.text)}</li>`).join("");
        return `<div class="ln-now panel">
          <div class="ln-now-head">
            <strong>${days === 0 ? "今天 15:00 开考" : "明天 15:00 开考"}</strong>
            <span>考前一晚 · 明日考场</span>
            <a class="btn sm primary" href="#/last-night">看流程与必带 ${U.icon("arrow")}</a>
          </div>
          <ul class="ln-now-reds">${hot}</ul>
          <p class="tiny faint">这三条都会直接让成绩无效。入场时间、听力频点、要不要学生证由各考点定——按你准考证上的写。</p>
        </div>`;
      })() : ""}

      ${fw ? `<div class="today-memory panel">
        <div class="today-memory-main">
          <div class="eyebrow">${cs ? "核心词书 · 每日记忆" : "词汇 · 每日记忆"}</div>
          <strong>${cs ? "核心词书已过" : "全词已过"} ${fw.graded} / ${fw.total}</strong>
          <div class="progress"><span style="width:${Math.min(100, (fw.graded / Math.max(1, fw.total)) * 100)}%"></span></div>
          <p>${cs ? `2742 词按核心顺序推进；熟悉 ${fw.familiar} · 模糊 ${fw.vague} · 不认识 ${fw.unknown}。` : ""}弱词 ${fw.weak}＋错词 ${missed} 个，都在复习板按优先级抽。</p>
        </div>
        <div class="today-memory-actions">
          <button class="btn primary" data-action="full-start-all">${fw.graded ? "继续 30 个" : "开始第一组"}</button>
          <a class="btn ghost" href="${cs ? "#/words/core" : "#/review"}">${cs ? "核心词书" : "复习 " + (fw.weak + missed)}</a>
        </div>
      </div>` : ""}

      ${(() => {
        const st = streakInfo();
        return `<div class="today-streak panel">
        <div class="today-streak-num"><strong>${st.streak}</strong><span>天连续学习</span></div>
        <div class="today-heat" role="img" aria-label="最近 30 天里有 ${st.hits} 天留下记录">${st.cells}</div>
        <span class="today-streak-note">${st.today ? "今天已记上" : "今天还没有记录"}</span>
      </div>`;
      })()}

      <div class="today-entry-grid">
        <a class="today-entry panel" href="#/words/core">
          <div class="entry-top"><span class="tag green">${U.icon("book")} 词汇</span><span class="entry-arrow">${U.icon("arrow")}</span></div>
          <strong>核心词书 2742 词 · 拓展 ${fullCount}</strong>
          <p>默认按核心 2742 词推进；拓展全词按真题频度补，${baseCount} 个精讲词带例句和作文用法。</p>
          <span class="entry-link">进入核心词书</span>
        </a>
        <a class="today-entry panel" href="#/essay">
          <div class="entry-top"><span class="tag gold">${U.icon("pen")} 作文</span><span class="entry-arrow">${U.icon("arrow")}</span></div>
          <strong>${(window.CET6_ESSAY && window.CET6_ESSAY.prompts || []).length} 道题 · ${patterns} 个句型</strong>
          <p>结构、名言人物和范文分开找，先看结构再取素材。</p>
          <span class="entry-link">进入作文</span>
        </a>
        <a class="today-entry panel" href="#/translation">
          <div class="entry-top"><span class="tag">${U.icon("translate")} 翻译</span><span class="entry-arrow">${U.icon("arrow")}</span></div>
          <strong>${passages} 段练习 · 6 篇经典精读</strong>
          <p>先逐句对照，再整段模拟；文化与发展话题都在。</p>
          <span class="entry-link">进入翻译</span>
        </a>
        <a class="today-entry panel" href="#/listening">
          <div class="entry-top"><span class="tag plain">${U.icon("headphones")} 听力</span><span class="entry-arrow">${U.icon("arrow")}</span></div>
          <strong>${ls.total} 组同义替换速判</strong>
          <p>本机朗读原句，三选一当场认出换个说法的同一句话；今天已练 ${ls.today} 题。</p>
          <span class="entry-link">进入听力</span>
        </a>
        <a class="today-entry panel" href="#/reading">
          <div class="entry-top"><span class="tag green">${U.icon("book")} 阅读</span><span class="entry-arrow">${U.icon("arrow")}</span></div>
          <strong>30 题限时练 · 249 分</strong>
          <p>选词填空、信息匹配、仔细阅读各一套原创仿写语料，到点自动交卷${rd.today && rd.today.total ? `；今天已练 ${rd.today.total} 题` : "；先开信息匹配那一套最容易上手"}。</p>
          <span class="entry-link">进入阅读</span>
        </a>
      </div>
    </div>`;
  }

  App.views.today = function () { return { html: todayHTML() }; };

  /* ---------- 设置 ---------- */
  const VOICE_SAMPLE = "The committee decided to postpone the launch until the data were verified.";

  /* 提示放在左侧标签下：右侧控制区是 flex:0 0 auto，长文本会把整行顶宽造成横向溢出 */
  function voiceHint(s) {
    const lang = s.accent === "uk" ? "en-GB" : "en-US";
    const list = App.audio && App.audio.voiceOptions ? App.audio.voiceOptions(lang) : [];
    if (!list.length) return "<span>这台设备没列出英文朗读声音，会用系统默认；换浏览器或装系统语音包会更好。</span>";
    const auto = App.audio.pickVoice(lang);
    return "<span>" + (auto ? "当前自动选中：" + U.esc(auto.name) : "整句朗读走系统默认声音。") + "</span>";
  }

  function voiceControl(s) {
    const lang = s.accent === "uk" ? "en-GB" : "en-US";
    const list = App.audio && App.audio.voiceOptions ? App.audio.voiceOptions(lang) : [];
    const cur = s.voiceURI || "";
    const opts = ['<option value="">自动选择（推荐）</option>']
      .concat(list.map((v) => `<option value="${U.esc(v.voiceURI)}" ${v.voiceURI === cur ? "selected" : ""}>${U.esc(v.name)} · ${U.esc(v.lang)}</option>`))
      .join("");
    return `<div class="voice-pick">
      <select data-action="set-voice" aria-label="整句朗读声音">${opts}</select>
      <button class="btn sm soft" data-action="voice-preview">试听</button>
    </div>`;
  }

  App.views.settings = function () {
    const s = S.state.settings;
    const sp = App.studyV2 ? App.studyV2.prefs : { sidebar: "rail", typeScale: 1, focus: false, motion: "system" };
    const words = (App.words || []).length;
    const sync = S.getSync();
    const supportOrgs = [
      ["联合国儿童基金会", "儿童生存、教育、营养与紧急救援", "https://www.unicef.cn/"],
      ["中国儿童少年基金会", "春蕾计划等儿童与女童教育项目", "https://www.cctf.org.cn/"],
      ["中国青少年发展基金会", "希望工程等青少年教育项目", "https://www.cydf.org.cn/"],
      ["中国乡村发展基金会", "乡村儿童、教育与社区发展项目", "https://www.cfpa.org.cn/"]
    ];
    const supportPanel = `<div class="panel setting-panel support-panel">
      <div class="support-head">
        <div>
          <p class="eyebrow">公益</p>
          <div class="section-title support-title">${U.icon("heart")} 赞赏 · 把心意交给公益</div>
        </div>
        <span class="tag gold">本站不收款</span>
      </div>
      <p class="small muted support-lead">这个站点免费、无广告，也没有付费内容。如果你觉得它有用，可以把一份赞赏直接捐给下面任一机构的官方渠道；本站不代收、不分成、不提供支付入口。</p>
      <div class="support-grid">
        ${supportOrgs.map(([name, desc, url]) => `<a class="support-card" href="${url}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="打开${U.esc(name)}官网（新标签页）">
          <span class="support-name">${U.esc(name)}<span class="support-arrow" aria-hidden="true">↗</span></span>
          <span class="support-desc">${U.esc(desc)}</span>
          <span class="support-open">打开官网</span>
        </a>`).join("")}
      </div>
      <p class="tiny faint support-note">捐赠自愿；各机构的项目、票据与隐私政策以其官网为准。本站与这些机构无隶属、合作或背书关系。</p>
    </div>`;
    const curExam = App.examDate();
    const rightsPanel = `<div class="panel setting-panel span-2 rights-panel">
      <div class="section-title">权利人与内容反馈</div>
      <p class="small muted">站内历年题面是公开流传的考生回忆版整理，不是官方文本，也不是我们写的。如果某处涉及你的权利，或你发现来源标注与事实不符，请写清楚卷次和位置，再通过仓库 Issue 反馈。</p>
      <textarea id="rightsNote" class="rights-note" rows="3" spellcheck="false"
        placeholder="例：2023-06 第 2 套 · 阅读信息匹配那一段是我们整理的稿子，请下架。"></textarea>
      <div class="row rights-actions">
        <button class="btn sm primary" data-action="rights-open">前往 GitHub Issues 提交反馈</button>
        <span class="tiny faint">会打开新页面，说明会预填到 Issue 正文；请先删去不想公开的信息。</span>
      </div>
    </div>`;

    const sessionPanel = `<div class="panel setting-panel">
      <div class="section-title" style="margin-bottom:6px">考试场次</div>
      <p class="small muted" style="line-height:1.7">倒计时、考前 6 周路线和考场流程页都按这一场排。下一场的官方日期要等公告，站内先按历年规律预估；公告之后把下面的日期改成准考证上那天即可。</p>
      <div class="row" style="margin-top:12px;flex-wrap:wrap">
        ${App.SESSIONS.map((se) => {
          const [y, m, d] = se.date.split("-");
          const past = se.date < App.todayISO();
          return `<button class="btn sm ${curExam === se.date ? "primary" : "soft"}" data-action="set-exam-date" data-date="${se.date}">${y} 年 ${Number(m)} 月 ${Number(d)} 日${past ? "（已考）" : ""}</button>`;
        }).join("")}
        <label class="session-custom"><span class="tiny faint">自定义</span>
          <input id="examDateInput" type="date" value="${U.esc(curExam)}" min="2024-01-01" max="2032-12-31">
        </label>
      </div>
      <p class="tiny faint" style="margin-top:10px">当前目标：${U.esc(App.examLabel())}（周${U.esc(App.examWeekday())}） · ${U.esc(App.examSessionNote())}</p>
    </div>`;

    const mobilePanel = `<div class="panel setting-panel span-2 mobile-open-panel">
      <div>
        <div class="section-title">手机上打开</div>
        <p class="small muted" style="margin-top:8px">用手机相机或浏览器扫码；微信里如果空白，点右上角“在浏览器打开”。打开一次后，可以“添加到主屏幕”，下次像 App 一样进入。</p>
        <div class="sync-code-box" style="margin-top:12px">
          <code>${U.esc(App.SITE_URL)}</code>
          <button class="btn sm soft" data-action="copy-site-url">复制链接</button>
        </div>
        <p class="tiny faint" style="margin-top:8px">如果扫码仍提示无法连接，多半是网络或微信内置浏览器限制；可改用手机浏览器直接打开上面的链接。</p>
      </div>
      <img class="qr-img" src="assets/qr-site.png" alt="六级冲刺台手机访问二维码" loading="lazy">
    </div>`;
    const syncPanel = `<div class="panel setting-panel span-2 sync-panel">
      <div class="section-head" style="margin-bottom:0">
        <div class="section-title">双端同步 <span class="tag sync-tag plain" id="syncSettingsStatus">云同步未开启</span></div>
        ${sync.code ? `<span class="tiny faint">云端版本 <strong id="syncCloudVersion">v${sync.version || 0}</strong> · 上次同步 <span id="syncLastTime">—</span></span>` : `<span class="tiny faint">学习进度 / 我的生词 / 笔记 / 作文草稿</span>`}
      </div>
      ${sync.code ? `<p class="small muted" style="margin-top:10px">全词记忆分档、抽背记录、我的生词、翻译待回炉、笔记、作文草稿和翻译记录会通过云端同步；主题、语速和发音偏好保留在各设备。冲突时可以合并两边词表。</p>
        <div class="sync-code-box">
          <code>${U.esc(sync.code)}</code>
          <button class="btn sm soft" data-action="sync-copy-code">复制</button>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn primary sm" data-action="sync-now">${U.icon("cloud")} 立即同步</button>
          <button class="btn soft sm" data-action="sync-copy-link">复制同步链接</button>
          <button class="btn ghost sm" data-action="sync-disconnect">断开同步</button>
        </div>
        <p class="tiny faint" style="margin-top:10px">同步码相当于钥匙，请勿发到公开群。另一台设备打开同步链接最方便；首次连接时如果两边都有进度，会让你选择保留哪边。</p>`
      : `<p class="small muted" style="margin-top:10px">在电脑上生成同步码，用手机打开同步链接，或在手机粘贴同步码。全词记忆、我的生词、笔记和作文草稿会在两台设备之间同步；本地改完立刻推一次，另外每 5 分钟自动对齐一次，关页面时还有没推上去的改动会先提醒。主题和语速留在本机。</p>
        <div class="row" style="margin-top:14px">
          <button class="btn primary" data-action="sync-generate">${U.icon("cloud")} 生成同步码</button>
        </div>
        <div class="sync-connect-row">
          <input id="syncCodeInput" class="search" placeholder="粘贴另一台设备的同步码" autocomplete="off" spellcheck="false" aria-label="同步码">
          <button class="btn soft" data-action="sync-connect">连接</button>
        </div>
        <p class="tiny faint" style="margin-top:10px">同步码只保存在本机浏览器；云端只存它的哈希。生成后会先上传本机当前进度。</p>`}
      <p class="tiny faint" style="margin-top:8px">想更像 App：手机浏览器「分享 → 添加到主屏幕」；电脑 Chrome / Edge 地址栏右侧「安装」。</p>
    </div>`;
    return {
      html: `<div class="page">
        <div class="page-head">
          <div><p class="eyebrow">设置</p><h1 class="page-title">设置与备份</h1><p class="page-sub">进度默认存在当前浏览器；开启双端同步后，可在电脑和手机之间自动同步。仍建议定期导出备份。</p></div>
        </div>
        <div class="settings-grid">
          <div class="panel setting-panel">
            <div class="section-title" style="margin-bottom:6px">外观与声音</div>
            <div class="setting-row">
              <div class="setting-label"><strong>主题</strong><span>护眼暖色；跟随系统或手动切换</span></div>
              <div class="setting-control"><div class="seg compact">
                ${[["auto", "跟随"], ["light", "浅色"], ["dark", "深色"]].map(([k, l]) => `<button class="${s.theme === k ? "active" : ""}" data-action="set-setting" data-key="theme" data-value="${k}">${l}</button>`).join("")}
              </div></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>发音口音</strong><span>默认美音。单词和短语用词典真人发音；在词卡上点「英 / 美」会立刻用该口音读，并把默认改过来</span></div>
              <div class="setting-control"><div class="seg compact">
                <button class="${s.accent === "uk" ? "active" : ""}" data-action="set-setting" data-key="accent" data-value="uk">英音</button>
                <button class="${s.accent === "us" ? "active" : ""}" data-action="set-setting" data-key="accent" data-value="us">美音</button>
              </div></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>整句朗读声音</strong><span>例句和听力原文用浏览器朗读；选带 Natural 或 Neural 的声音更自然</span>${voiceHint(s)}</div>
              <div class="setting-control">${voiceControl(s)}</div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>语速</strong><span>例句朗读和听写会用到</span></div>
              <div class="setting-control"><input id="speechRate" name="speechRate" type="range" min="0.7" max="1.3" step="0.1" value="${s.rate}" data-action="set-rate" aria-label="语速"></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>显示释义时自动读单词</strong><span>每日记忆里点"显示释义"（或按空格）就读一遍这个词，用词典真人发音</span></div>
              <div class="setting-control"><label class="check-item"><input id="revealAudio" name="revealAudio" type="checkbox" ${s.revealAudio ? "checked" : ""} data-action="toggle-reveal-audio"> <span></span></label></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>打开词卡自动发音</strong><span>进入抽背卡、在拓展全词或词汇地图里点开一个词、打开词卡详情，都自动读一遍（词典真人发音）。公共场合可关</span></div>
              <div class="setting-control"><label class="check-item"><input id="autoAudio" name="autoAudio" type="checkbox" ${s.autoAudio ? "checked" : ""} data-action="toggle-auto-audio"> <span></span></label></div>
            </div>
          </div>

          <div class="panel setting-panel">
            <div class="section-title" style="margin-bottom:6px">学习页阅读</div>
            <p class="small muted" style="margin-bottom:12px">只影响每日记忆与词汇页的阅读舞台：侧栏越窄，单词和释义越大。设置留在本机，不参与云同步。</p>
            <div class="setting-row">
              <div class="setting-label"><strong>字号档位</strong><span>标准 / 大 / 特大；在每日记忆里也可以按 + / − 随时切换</span></div>
              <div class="setting-control"><div class="seg compact">
                ${[["1", "标准"], ["1.1", "大"], ["1.2", "特大"]].map(([k, l]) => `<button class="${Number(sp.typeScale) === Number(k) ? "active" : ""}" data-action="study-type-scale" data-scale="${k}">${l}</button>`).join("")}
              </div></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>词汇页侧栏</strong><span>展开 250px / 图标栏 76px / 隐藏 0；图标栏保留六个导航入口</span></div>
              <div class="setting-control"><div class="seg compact">
                ${[["expanded", "展开"], ["rail", "图标栏"], ["hidden", "隐藏"]].map(([k, l]) => `<button class="${sp.sidebar === k ? "active" : ""}" data-action="study-sidebar-set" data-state="${k}">${l}</button>`).join("")}
              </div></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>进入学习页自动专注</strong><span>只留单词、释义、评分和顶部进度线；Esc 或 F 退出</span></div>
              <div class="setting-control"><div class="seg compact">
                <button class="${sp.focus ? "" : "active"}" data-action="study-focus-default" data-on="0">关</button>
                <button class="${sp.focus ? "active" : ""}" data-action="study-focus-default" data-on="1">开</button>
              </div></div>
            </div>
            <div class="setting-row">
              <div class="setting-label"><strong>动效</strong><span>跟随系统；选“减少”后折叠、词切换和页面进入都瞬时完成</span></div>
              <div class="setting-control"><div class="seg compact">
                ${[["system", "跟随系统"], ["reduced", "减少"]].map(([k, l]) => `<button class="${sp.motion === k ? "active" : ""}" data-action="study-motion-set" data-motion="${k}">${l}</button>`).join("")}
              </div></div>
            </div>
          </div>

          <div class="panel setting-panel">
            <div class="section-title" style="margin-bottom:6px">资料入口</div>
            <p class="small muted" style="line-height:1.7">不设到期队列和连续天数；核心词书每日记忆由你手动开一组（30 个），其他复习按材料手动抽背。数据只保留在本机与可选云同步。</p>
            <div class="row" style="margin-top:12px">
              <a class="btn sm soft" href="#/words/core">词汇</a>
              <a class="btn sm ghost" href="#/words/phrases">短语</a>
              <a class="btn sm ghost" href="#/essay">作文</a>
              <a class="btn sm ghost" href="#/translation">翻译</a>
            </div>
            <div class="setting-order">
              <span class="tiny faint">第一次用</span>
              <ol>
                <li><a href="#/review">复习板</a>：看错词、弱词与 30 天掌握曲线</li>
                <li><a href="#/words/core">核心词书</a>：按核心顺序开始一组；<a href="#/words">拓展全词</a>留作查词与按真题频度补</li>
                <li><a href="#/essay">作文</a> / <a href="#/translation">翻译</a>：按题型取素材</li>
              </ol>
            </div>
            <p class="tiny faint" style="margin-top:10px">数据默认保存在本机浏览器；换设备时在下面生成同步码。</p>
          </div>

          ${rightsPanel}

          ${sessionPanel}

          ${mobilePanel}

          ${syncPanel}

          ${supportPanel}

          <div class="panel setting-panel">
            <div class="section-title" style="margin-bottom:6px">备份与恢复</div>
            <p class="small muted" style="margin-bottom:14px">导出的 JSON 包含词卡进度、我的生词、笔记、作文草稿和翻译练习记录。换手机/电脑时导入即可接着用。生词还能单独导出 CSV，Anki 或 Excel 可直接打开。</p>
            <div class="row">
              <button class="btn soft" data-action="export">${U.icon("download")} 导出进度</button>
              <button class="btn soft" data-action="import">${U.icon("upload")} 导入进度</button>
              <button class="btn ghost" data-action="export-words-csv">${U.icon("download")} 生词导出 CSV</button>
              <input id="importFile" name="importFile" type="file" accept="application/json,.json" hidden>
            </div>
            <div class="hr"></div>
            <div class="row" style="justify-content:space-between">
              <div><strong class="small">清空全部进度</strong><p class="tiny faint" style="margin-top:2px">会删掉词卡进度、笔记和草稿，但不会删词库；开启同步时，云端进度也会被清空。</p></div>
              <button class="btn sm danger" data-action="reset-all">${U.icon("trash")} 清空</button>
            </div>
          </div>

          <div class="panel setting-panel">
            <div class="section-title" style="margin-bottom:6px">内容与来源</div>
            <p class="small muted" style="line-height:1.8">词卡释义与音标按通行学习型词典交叉核对；英文例句、搭配与讲解为站内整理或原创。全词与部分释义来自开源词表 KyleBing/english-vocabulary（BSD-3-Clause），通用词频参考 FrequencyWords（MIT），音标来自 ipa-dict（MIT），语义关系来自 Princeton WordNet 3.0；许可文件见下方。作文题干为公开考试回忆的整理版；听力原文为原创，翻译段落为改编、参考译文非官方。</p>
            <div class="row support-licenses">
              <a class="tiny faint" href="licenses/english-vocabulary-BSD-3-Clause.txt" target="_blank" rel="noopener noreferrer">英文词表许可</a>
              <a class="tiny faint" href="licenses/frequencywords-MIT.txt" target="_blank" rel="noopener noreferrer">词频许可</a>
              <a class="tiny faint" href="licenses/ipa-dict-MIT.txt" target="_blank" rel="noopener noreferrer">音标许可</a>
              <a class="tiny faint" href="licenses/wordnet-3.0.txt" target="_blank" rel="noopener noreferrer">WordNet 许可</a>
            </div>
            <div class="hr"></div>
            <p class="tiny faint" style="line-height:1.8">本站为非商业公益项目，与任何出版社、考试机构无隶属关系；核心词表与站内讲解仅用于个人学习，不提供任何原书电子文件或扫描件。如你是权利人并认为某处内容不妥，请通过获取本站的渠道联系维护者下架。</p>
            <p class="tiny faint">站点版本 v${U.esc(String(window.CET6_VERSION || "-"))} · 内容版本：${U.esc((App.essay.meta && App.essay.meta.version) || "2026-10-28")} · 词汇 ${U.esc(String(words))} · 考试日期 ${U.esc(App.examLabel())}</p>
          </div>
        </div>
      </div>`,
      mount() {
        const dateInput = document.getElementById("examDateInput");
        if (dateInput) {
          dateInput.addEventListener("change", () => {
            const v = String(dateInput.value || "");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { App.render(); return; }
            S.setSetting("examDate", v);
            App.render();
          });
        }
        const file = document.getElementById("importFile");
        if (file) {
          file.addEventListener("change", () => {
            const f = file.files && file.files[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (!confirm("导入会覆盖当前进度，确定吗？")) return;
              const r = S.importState(String(reader.result || ""));
              U.toast(r.msg);
              if (r.ok) App.render();
            };
            reader.readAsText(f);
          });
        }
      }
    };
  };

  /* ---------- 全局 action ---------- */
  App.actions["rights-open"] = () => {
    const c = (window.CET6_SOURCES && window.CET6_SOURCES.contact) || {};
    const base = c.url || "https://github.com/Eugene-hong815/eugene-works/issues/new";
    const note = String((document.getElementById("rightsNote") || {}).value || "").trim();
    const body = (note || "（请写清卷次与位置）") + "\n\n——\n页面：" + App.SITE_URL + location.hash;
    const url = base + (base.includes("?") ? "&" : "?")
      + "title=" + encodeURIComponent("【六级冲刺台】内容反馈")
      + "&body=" + encodeURIComponent(body);
    window.open(url, "_blank", "noopener");
  };

  App.actions["set-exam-date"] = (el) => {
    const d = String(el.dataset.date || "");
    S.setSetting("examDate", d);
    U.toast("目标场次改为 " + App.examLabel());
    App.render();
  };

  App.actions["toggle-theme"] = () => S.toggleTheme();
  App.actions["close-sheet"] = () => { App.shadowCleanup?.(); U.closeSheet(); };
  App.actions["toggle-sidebar"] = () => {
    /* 词汇页按「展开 → 图标栏 → 隐藏」三态循环；其他频道仍是展开/图标栏。 */
    if (App.studyV2) { App.studyV2.cycleSidebar(); return; }
    if (document.body.classList.contains("route-vocab")) {
      const collapsed = document.body.classList.contains("sidebar-collapsed");
      App.vocabFocus = !collapsed;
      document.body.classList.toggle("sidebar-collapsed", App.vocabFocus);
      document.body.classList.toggle("vocab-focus", App.vocabFocus);
      return;
    }
    S.setSetting("sidebarCollapsed", !S.state.settings.sidebarCollapsed);
    document.body.classList.toggle("sidebar-collapsed", !!S.state.settings.sidebarCollapsed);
  };
  /* 词卡上的英/美两颗按钮：点哪颗就用哪颗读，同时把它记成默认口音，
     之后列表、地图、例句朗读和"显示释义自动读音"都跟着走。 */
  App.actions["word-audio"] = (el) => {
    const a = el.dataset.accent === "uk" ? "uk" : "us";
    if (S.state.settings.accent !== a) S.setSetting("accent", a);
    App.audio.word(el.dataset.id, a, el);
  };
  App.actions["sentence-audio"] = (el) => App.audio.sentence(el.dataset.text, el);
  App.actions["replay-word"] = (el) => App.audio.word(el.dataset.id, S.state.settings.accent, el);
  App.actions["replay-sentence"] = (el) => App.audio.sentence(el.dataset.text, el);
  App.actions["study-one"] = (el) => App.startWordSession("single", [el.dataset.id]);
  App.actions["prompt-topic"] = (el) => {
    App.promptTopic = el.dataset.topic || "all";
    App.render();
  };
  App.actions["essay-mode"] = (el) => {
    App.essayMode = el.dataset.mode || "read";
    App.render();
  };
  App.actions["set-word-mode"] = (el) => {
    if (!App.wordSession) return;
    App.wordSession.mode = el.dataset.mode;
    App.wordSession.continuous = !!el.dataset.continuous;
    App.wordSession.stage = 0;
    if (el.dataset.mode === "three") {
      App.wordSession.pass = 0;
      App.wordSession.history = [];
      App.wordSession.reveal = false;
      App.wordSession.checked = false;
      App.wordSession.correct = false;
      App.wordSession.spellInput = "";
      App.wordSession.spellMode = App.wordSession.spellMode || App.store.state.settings.spellMode || "type";
      App.wordSession.spellWordId = "";
      App.wordSession.spellOrder = [];
      App.wordSession.spellPicks = [];
    }
    App.wordSession.spell = null;
    App.wordSession.dictation = null;
    App.wordSession.quiz = null;
    App.render();
  };
  App.actions["advance-stage"] = () => {
    if (!App.wordSession) return;
    App.wordSession.stage = Math.min(3, (App.wordSession.stage || 0) + 1);
    App.render();
  };
  App.actions["grade"] = (el) => {
    const g = Number(el && el.dataset ? el.dataset.grade : el);
    if (!App.wordSession || !g) return;
    const id = App.wordSession.queue[App.wordSession.index];
    if (!id) return;
    S.gradeWord(id, g);
    App.wordSession.done += 1;
    if (g === 1) {
      S.markWordMiss(id, 1);
      if (App.wordSession.missedIds) App.wordSession.missedIds.add(id);
      App.wordSession.again += 1;
      if (!App.wordSession.reinserted.has(id) && App.wordSession.queue.length < 120) {
        App.wordSession.reinserted.add(id);
        const at = Math.min(App.wordSession.queue.length, App.wordSession.index + 3);
        App.wordSession.queue.splice(at, 0, id);
      }
    }
    App.wordSession.index += 1;
    App.wordSession.stage = 0;
    App.wordSession.spell = null;
    App.wordSession.dictation = null;
    App.wordSession.quiz = null;
    App.render();
  };
  App.actions["check-spell"] = () => {
    if (!App.wordSession) return;
    const input = document.getElementById("spellInput");
    if (!input) return;
    const w = (App.words || []).find((x) => x.id === App.wordSession.queue[App.wordSession.index]);
    if (!w) return;
    const value = input.value.trim();
    if (!value) { U.toast("先写一个答案"); input.focus(); return; }
    const sp = App.wordSession.spell || (App.wordSession.spell = { input: "", checked: false, correct: false, attempts: 0 });
    sp.input = value;
    sp.attempts = (sp.attempts || 0) + 1;
    sp.correct = value.toLowerCase().replace(/\s+/g, " ") === w.word.toLowerCase();
    sp.checked = true;
    const continuous = App.wordSession.continuous;
    App.render();
    if (sp.correct && continuous) {
      setTimeout(() => { if (App.wordSession && App.wordSession.continuous) App.actions.grade({ dataset: { grade: "3" } }); }, 750);
    }
  };
  App.actions["check-dictation"] = () => {
    if (!App.wordSession) return;
    const input = document.getElementById("dictationInput");
    if (!input) return;
    const d = App.wordSession.dictation || (App.wordSession.dictation = { input: "", checked: false, score: 0 });
    d.input = input.value;
    d.checked = true;
    App.render();
  };
  App.actions["show-dictation-answer"] = () => {
    if (!App.wordSession) return;
    const d = App.wordSession.dictation || (App.wordSession.dictation = { input: "", checked: true, score: 0 });
    d.checked = true;
    App.render();
  };
  App.actions["reveal-cloze"] = (el) => {
    const answer = el.dataset.answer || "";
    if (el.classList.contains("revealed")) {
      el.classList.remove("revealed");
      el.textContent = "点击揭示";
    } else {
      el.classList.add("revealed");
      el.textContent = answer;
    }
  };
  App.actions["set-setting"] = (el) => {
    S.setSetting(el.dataset.key, el.dataset.value);
    App.render();
  };
  App.actions["set-rate"] = (el) => {
    S.setSetting("rate", Number(el.value));
  };
  App.actions["toggle-auto-audio"] = (el) => {
    S.setSetting("autoAudio", !!el.checked);
  };
  App.actions["toggle-reveal-audio"] = (el) => {
    S.setSetting("revealAudio", !!el.checked);
  };
  App.actions["set-voice"] = (el) => {
    S.setSetting("voiceURI", el.value || "");
  };
  App.actions["voice-preview"] = () => {
    const sel = document.querySelector('select[data-action="set-voice"]');
    const s = S.state.settings;
    App.audio.tts(VOICE_SAMPLE, s.accent === "uk" ? "en-GB" : "en-US", null,
      Number(s.rate) || 1, sel ? sel.value : "");
  };
  App.actions["export"] = () => S.exportState();
  App.actions["export-words-csv"] = () => {
    const r = S.exportCustomCSV();
    if (!r.ok) { U.toast(r.msg || "没有可导出的生词"); return; }
    U.toast("已导出 " + r.rows + " 个生词，Anki 可直接导入");
  };
  App.actions["import"] = () => document.getElementById("importFile")?.click();
  App.actions["reset-all"] = () => {
    if (!confirm("确定清空全部进度吗？词卡进度、笔记、作文草稿和翻译记录都会删除，且无法恢复。如果已开启双端同步，云端进度也会在稍后同步为空。")) return;
    if (!confirm("再确认一次：清空后不能撤销。建议先导出备份。仍然继续？")) return;
    S.reset();
    U.toast("已清空");
    App.render();
  };
  App.actions["copy-text"] = (el) => {
    const text = el.dataset.text || "";
    if (!text) { U.toast("没有可复制的内容"); return; }
    U.copy(text);
  };
  App.actions["filter-patterns"] = (el) => {
    const filter = el.dataset.filter || "all";
    document.querySelectorAll(".pattern-filters .chip").forEach((c) => {
      const on = c === el;
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-pattern-card]").forEach((card) => {
      card.hidden = filter === "all" ? false
        : filter === "__advanced" ? card.dataset.level !== "加分"
        : card.dataset.func !== filter;
    });
  };
  App.actions["filter-proverbs"] = (el) => {
    const filter = el.dataset.filter || "all";
    document.querySelectorAll(".proverb-filters .chip").forEach((c) => {
      const on = c === el;
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-proverb]").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.kind !== filter;
    });
  };

  /* ---------- 事件绑定 ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (!App.actions[action]) return;
    if (el.tagName === "A" && el.getAttribute("href")) {
      // 允许链接正常跳转，同时执行 action
    }
    App.actions[action](el, e);
  });

  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (!["set-rate", "toggle-auto-audio", "toggle-reveal-audio", "set-voice"].includes(action)) return;
    App.actions[action](el, e);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") U.closeSheet();
  });

  /* 路由只认 #/xxx。页内锚点（如跳过导航、段落定位）不能把 hash 换成别的，
     否则 hashPath() 会拿 "uw-edu" 这种片段去匹配路由，直接落到 404。
     这里拦下来就地滚动，页面地址保持不变。 */
  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.length < 2 || href.charAt(1) === "/") return;
    const id = decodeURIComponent(href.slice(1));
    const t = id ? document.getElementById(id) : null;
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: "instant", block: "start" });
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
    t.focus({ preventScroll: true });
  }, true);

  /* 引导延后一拍再弹：先让页面画出来，陌生访客不至于停在白屏上被弹窗挡住 */
  function bootOnboard() {
    setTimeout(() => {
      try { if (App.onboard) App.onboard.maybe(); } catch (e) { console.warn("onboard failed", e); }
    }, 600);
  }

  window.addEventListener("hashchange", () => {
    if (location.hash === "#/words/learn" && !App.wordSession) {
      App.wordSession = null;
    }
    App.render();
  });

  document.addEventListener("DOMContentLoaded", () => {
    S.applyTheme();
    App.render();
    try { App.sync?.init?.(); } catch (e) { console.warn("sync init failed", e); }
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    bootOnboard();
  });

  // 脚本在 body 末尾，DOM 已就绪；防止 DOMContentLoaded 已触发
  if (document.readyState !== "loading") {
    S.applyTheme();
    App.render();
    try { App.sync?.init?.(); } catch (e) { console.warn("sync init failed", e); }
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    bootOnboard();
  }
})();
