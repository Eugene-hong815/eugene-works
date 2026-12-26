/* 核心词书：站内学习整理 2742 词。
   这是默认每日记忆池；站内 3991 全词仍保留，用来查、用来按真题频度补。
   数据层 data/words-core.js，字段 [word, pos, cn, 核心序号, band, inFull]。 */
(function () {
  const U = App.util;
  const S = App.store;
  const DATA = window.CET6_CORE_WORDS || { meta: {}, words: [] };
  const ROWS = DATA.words || [];
  const BY_WORD = new Map(ROWS.map((row) => [String(row[0]).toLowerCase(), row]));
  const NOTE = { familiar: "熟悉", vague: "模糊", unknown: "不认识" };
  const CORE_PAGE = 48;
  App.coreState = App.coreState || { q: "", grade: "all", page: 0 };

  function rowOf(word) { return BY_WORD.get(String(word || "").toLowerCase()) || null; }
  function gradeOf(word) {
    const key = String(word || "").toLowerCase();
    const row = (S.state.fullGrades || {})[key];
    if (row && row.grade) return row.grade;
    if ((S.state.fullKnown || {})[key]) return "familiar";
    return "";
  }
  function gradeAt(word) {
    const row = (S.state.fullGrades || {})[String(word || "").toLowerCase()];
    return row && Number(row.at) || 0;
  }
  function inCustom(word) {
    const key = String(word || "").toLowerCase();
    return (S.state.customWords || []).some((w) => String(w.word).toLowerCase() === key);
  }
  function stats() {
    const c = { total: ROWS.length, graded: 0, familiar: 0, vague: 0, unknown: 0, weak: 0, ungraded: 0, missing: 0, inFull: 0 };
    ROWS.forEach((row) => {
      const g = gradeOf(row[0]);
      if (g) { c[g] += 1; c.graded += 1; } else c.ungraded += 1;
      if (row[5]) c.inFull += 1; else c.missing += 1;
    });
    c.weak = c.vague + c.unknown;
    return c;
  }
  App.coreStats = stats;
  App.coreRows = () => ROWS.slice();

  function glossOf(word, fallback) {
    return (App.fullWordGloss && App.fullWordGloss(word, fallback)) || fallback || "";
  }

  /* 每日记忆池：按核心顺序 1–2742 往下走，熟悉词跳过；
     顺序本身就是站内核心顺序，不再二次洗牌。 */
  function startCoreStudy() {
    /* 每日记忆只推「还没过」的词：判过模糊 / 不认识的进弱词池单独回炉，
       不再堵在下一组开头，否则 2742 词会一直在前 30 个里打转。 */
    const pool = ROWS
      .filter((row) => !gradeOf(row[0]))
      .map((row) => [row[0], row[1], row[2], row[3] || "core"]);
    if (!pool.length) {
      if (stats().weak) { startCoreWeak(); return; }
      U.toast("核心词书 2742 词已经全部过完");
      return;
    }
    App.startFullPool(pool, {
      source: "core",
      band: "all",
      gradeFilter: "all",
      sequence: true,
      sequenceLabel: "核心顺序 1–2742",
      label: "核心词书 · 未过词",
      empty: "核心词书已经全部过完"
    });
  }

  function startCoreWeak() {
    const rank = { unknown: 0, vague: 1 };
    const pool = ROWS
      .filter((row) => rank[gradeOf(row[0])] !== undefined)
      .sort((a, b) => {
        const ra = rank[gradeOf(a[0])];
        const rb = rank[gradeOf(b[0])];
        if (ra !== rb) return ra - rb;
        return gradeAt(a[0]) - gradeAt(b[0]) || String(a[0]).localeCompare(String(b[0]));
      })
      .map((row) => [row[0], row[1], row[2], row[3] || "core"]);
    if (!pool.length) { U.toast("核心词书里还没有模糊或不认识的词"); return; }
    App.startFullPool(pool, {
      source: "core-weak",
      band: "all",
      gradeFilter: "weak",
      ordered: true,
      label: "核心弱词 · 不认识优先",
      empty: "核心词书里还没有弱词"
    });
  }
  App.startCoreStudy = startCoreStudy;
  App.startCoreWeak = startCoreWeak;

  function setGrade(word, grade) {
    S.setFullGrade(word, grade);
    S.save();
    if ((grade === "vague" || grade === "unknown") && App.autoCollect) App.autoCollect(word, "核心词书 · " + NOTE[grade]);
  }

  function visibleRows() {
    const q = String(App.coreState.q || "").trim().toLowerCase();
    const grade = App.coreState.grade || "all";
    return ROWS.filter((row) => {
      const g = gradeOf(row[0]);
      const matchGrade = grade === "all" ? true
        : grade === "weak" ? (g === "vague" || g === "unknown")
          : grade === "ungraded" ? !g
            : g === grade;
      if (!matchGrade) return false;
      if (!q) return true;
      return (row[0] + " " + row[1] + " " + row[2]).toLowerCase().indexOf(q) >= 0;
    });
  }

  function bandTag(row) {
    if (!row[5]) return `<span class="full-word-band band-core" title="不在站内 3991 全词里，核心词书单独补入">核心补词</span>`;
    const label = (App.fullWordBands && App.fullWordBands[row[4]]) || "";
    return label ? `<span class="full-word-band band-${row[4]}">${label}</span>` : "";
  }

  function rowHTML(row) {
    const [word, pos, cn, n, band, inFull] = row;
    const g = gradeOf(word);
    const done = inCustom(word);
    const tier = App.fullWordTier ? App.fullWordTier(word) : "";
    return `<div class="full-word-row core-word-row" data-action="full-word-speak" data-w="${U.esc(word)}">
      <span class="core-index">${n}</span>
      <div class="full-word-main">
        <div><span class="full-word-word">${U.esc(word)}</span>${pos ? `<span class="full-word-pos">${U.esc(pos)}</span>` : ""}${bandTag(row)}${tier === "hot" || tier === "often" ? `<span class="full-word-exam exam-${tier}">${App.examTierLabel(tier)}</span>` : ""}${g ? `<span class="full-word-grade grade-${g}">${NOTE[g]}</span>` : ""}</div>
        <div class="full-word-cn">${U.esc(glossOf(word, cn))}</div>
      </div>
      <div class="row-actions">
        <button class="btn sm ghost core-detail" data-action="core-detail" data-w="${U.esc(word)}">详情</button>
        <button class="collect-pill row-collect${done ? " is-done" : ""}" type="button" data-action="collect-word" data-w="${U.esc(word)}" data-from="核心词书" aria-label="${done ? "已收 " + U.esc(word) : "收进生词 " + U.esc(word)}">${U.icon("book")}<span>${done ? "已收" : "收进生词"}</span></button>
        ${U.sentenceBtn(word, "听")}
      </div>
    </div>`;
  }

  App.views.coreWords = function () {
    const st = stats();
    const rows = visibleRows();
    const totalPages = Math.max(1, Math.ceil(rows.length / CORE_PAGE));
    if (App.coreState.page >= totalPages) App.coreState.page = totalPages - 1;
    const page = Math.max(0, App.coreState.page);
    const slice = rows.slice(page * CORE_PAGE, page * CORE_PAGE + CORE_PAGE);
    const grade = App.coreState.grade || "all";
    const chips = [
      ["all", "全部 " + st.total],
      ["ungraded", "未过 " + st.ungraded],
      ["familiar", "熟悉 " + st.familiar],
      ["vague", "模糊 " + st.vague],
      ["unknown", "不认识 " + st.unknown],
      ["weak", "弱词 " + st.weak]
    ];
    return {
      html: `<div class="page core-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">核心词书 · ${st.total} 词</p>
            <h1 class="page-title">核心词书</h1>
            <p class="page-sub">核心 2742 词，按站内顺序 1–2742，默认每日记忆池；${st.inFull} 个已在拓展全词里，${st.missing} 个核心补入。</p>
          </div>
          <div class="head-actions">
            <a class="btn sm ghost" href="#/words">拓展全词 3991</a>
            <a class="btn sm ghost" href="#/words/map">词汇地图</a>
          </div>
        </div>
        ${App.wordTabsHTML ? App.wordTabsHTML("core") : ""}

        <div class="core-hero panel">
          <div class="core-hero-main">
            <div class="eyebrow">每日记忆 · 每组 30</div>
            <strong>已过 ${st.graded} / ${st.total}</strong>
            <div class="progress" aria-hidden="true"><span style="width:${Math.min(100, (st.graded / Math.max(1, st.total)) * 100)}%"></span></div>
            <p>熟悉 ${st.familiar} · 模糊 ${st.vague} · 不认识 ${st.unknown} · 未过 ${st.ungraded}；模糊和不认识自动进我的生词，也单独收进核心弱词。</p>
          </div>
          <div class="core-hero-actions">
            <button class="btn primary" data-action="core-daily-start">开始 30 个</button>
            ${st.weak ? `<button class="btn soft" data-action="core-review-weak">复习核心弱词 ${st.weak}</button>` : ""}
            <a class="btn ghost" href="#/words/full-study">每日记忆页</a>
          </div>
        </div>

        <div class="core-toolbar">
          <div class="search-wrap">
            ${U.icon("search")}
            <input id="coreSearch" class="search" placeholder="在这 2742 词里搜英文、中文或词性" value="${U.esc(App.coreState.q)}" aria-label="搜索核心词书">
          </div>
          <span class="tiny faint">${rows.length} 个结果</span>
        </div>

        <div class="full-grade-row core-grade-row" aria-label="按记忆档筛选">
          <span class="tiny faint">记忆档</span>
          ${chips.map(([k, label]) => `<button class="chip ${grade === k ? "active" : ""}" data-action="core-grade-filter" data-grade="${k}">${label}</button>`).join("")}
        </div>

        <div class="full-word-body core-word-body">
          <button class="page-side prev" data-action="core-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""} aria-label="上一页"><span>←</span><small>上一页</small></button>
          <div class="core-word-list">
            ${slice.map(rowHTML).join("") || `<div class="empty"><p>没有匹配的词。</p></div>`}
          </div>
          <button class="page-side next" data-action="core-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""} aria-label="下一页"><span>→</span><small>下一页</small></button>
        </div>

        ${rows.length ? `<div class="full-word-pager core-pager">
          <button class="btn sm ghost" data-action="core-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""}>上一页</button>
          <span class="tiny faint">第 ${page + 1} / ${totalPages} 页 · 共 ${rows.length} 词</span>
          <button class="btn sm ghost" data-action="core-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""}>下一页</button>
        </div>` : ""}

        <p class="tiny faint core-source">核心词表为站内学习整理，仅用于个人学习；本站不提供任何原书电子文件或扫描件。已在 3991 全词里的词沿用全词频段与真题频度；431 个补入词只参与核心词书、每日记忆与搜索。本站为非商业公益项目，与任何出版社、考试机构无隶属关系。来源与许可见 <a href="#/settings">设置 · 内容与来源</a>。</p>
      </div>`,
      mount() {
        const search = document.getElementById("coreSearch");
        if (!search) return;
        let timer = null;
        search.addEventListener("input", () => {
          App.coreState.q = search.value;
          App.coreState.page = 0;
          clearTimeout(timer);
          timer = setTimeout(() => App.render(), 140);
        });
      }
    };
  };

  App.actions["core-daily-start"] = () => startCoreStudy();
  App.actions["core-review-weak"] = () => startCoreWeak();
  App.actions["core-grade-filter"] = (el) => {
    App.coreState.grade = el.dataset.grade || "all";
    App.coreState.page = 0;
    App.render();
  };
  App.actions["core-page"] = (el) => {
    const n = Number(el.dataset.page);
    if (!Number.isFinite(n)) return;
    App.coreState.page = Math.max(0, n);
    App.render();
  };
  App.actions["core-grade"] = (el) => {
    const w = el.dataset.w;
    const g = el.dataset.grade;
    if (!w || !g) return;
    setGrade(w, g);
    U.toast(w + " · " + NOTE[g]);
    App.render();
  };
  App.actions["core-detail"] = (el) => {
    const w = el.dataset.w;
    const row = rowOf(w);
    if (!row) return;
    const g = gradeOf(w);
    U.openSheet(w, `<div class="core-sheet">
      <div class="wm-detail-head"><strong>${U.esc(row[0])}</strong>
        ${row[1] ? `<span class="tag plain">${U.esc(row[1])}</span>` : ""}
        ${g ? `<span class="tag ${g === "familiar" ? "green" : g === "vague" ? "gold" : "danger"}">${NOTE[g]}</span>` : `<span class="tag">未标记</span>`}
        <span class="tag plain">词书 #${row[3]}</span>
      </div>
      <p class="core-sheet-cn">${U.esc(row[2])}</p>
      <div class="row core-sheet-actions">
        <button class="btn sm ${g === "familiar" ? "primary" : "ghost"}" data-action="core-grade" data-w="${U.esc(row[0])}" data-grade="familiar">熟悉</button>
        <button class="btn sm ${g === "vague" ? "primary" : "ghost"}" data-action="core-grade" data-w="${U.esc(row[0])}" data-grade="vague">模糊</button>
        <button class="btn sm ${g === "unknown" ? "primary" : "ghost"}" data-action="core-grade" data-w="${U.esc(row[0])}" data-grade="unknown">不认识</button>
        ${U.sentenceBtn(row[0], "听")}
      </div>
      ${App.wordDetail ? App.wordDetail(row[0], { compact: true }) : ""}
    </div>`);
  };
})();
