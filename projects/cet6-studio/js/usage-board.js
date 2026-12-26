/* 用法工坊：把「背过意思」推进到「会写会用」。
   ① 中文想英文：按中文意图先自己写，再看主表达、替换、例句和易错点，评档（1 会用了 / 2 还模糊 / 3 不会）；
   ② 意图搭配库：104 条按作文主题分的动作搭配，看整组；
   ③ 高级替换：90 组精讲卡（带例句与语气差别）；
   ④ 全量升级表：高频 + 中频 2634 词全覆盖，能升级的给 1–3 个更书面写法，其余明确标无需升级；
   ⑤ 词级搭配：检索 data/word-usage.js 里 2634 个高频/中频词的固定搭配。
   数据：data/word-usage-essay.js（意图 104 + 替换 90）、data/word-upgrades.js（全量表）。
   评档写 state.usageDrill 并随同步走。 */
App.views = App.views || {};
App.usageSession = null;

(function () {
  const U = App.util;
  const S = App.store;
  const D = window.CET6_USAGE_ESSAY || { groups: [], upgrades: [] };
  const GROUPS = Array.isArray(D.groups) ? D.groups : [];
  const UPGRADES = Array.isArray(D.upgrades) ? D.upgrades : [];
  const ITEMS = [];
  const ITEM_BY_ID = {};
  GROUPS.forEach((g) => {
    (g.items || []).forEach((x) => {
      const row = Object.assign({ groupId: g.id, groupTitle: g.title }, x);
      ITEMS.push(row);
      ITEM_BY_ID[x.id] = row;
    });
  });
  App.usageItems = ITEMS;

  const GRADE_LABEL = { known: "会用了", fuzzy: "还模糊", unknown: "不会" };
  const WORD_USAGE = window.CET6_WORD_USAGE || {};
  const FULL_WORDS = window.CET6_FULL_WORDS || [];
  const GLOSS_EXTRA = window.CET6_GLOSS_EXTRA || {};

  /* ---------- 高频 + 中频全量升级表 ---------- */
  const RAW_UPGRADES = (window.CET6_WORD_UPGRADES || {}).items || {};
  const BAND_OF = {};
  const HM_WORDS = [];
  FULL_WORDS.forEach((r) => {
    const band = r[3];
    if (band !== "high" && band !== "mid") return;
    BAND_OF[r[0]] = band;
    HM_WORDS.push({ w: r[0], pos: String(r[1] || ""), cn: String(r[2] || ""), band });
  });
  const UP_BY_WORD = {};
  /* 90 组精讲里能对上单字的，直接复用；短语型源词只留在上面的精讲卡里。 */
  UPGRADES.forEach((u) => {
    const from = String(u.from || "").trim().toLowerCase();
    if (!from || /[^a-z' -]/.test(from) || from.includes(" ") || !BAND_OF[from]) return;
    UP_BY_WORD[from] = {
      to: (u.to || []).map((x) => [x.en, x.cn]).filter((p) => p[0]),
      n: u.note || ""
    };
  });
  Object.keys(RAW_UPGRADES).forEach((w) => {
    const e = RAW_UPGRADES[w] || {};
    if (!BAND_OF[w] || !Array.isArray(e.to)) return;
    UP_BY_WORD[w] = {
      to: e.to.map((p) => [p[0], p[1]]).filter((p) => p[0]),
      n: e.n || ""
    };
  });
  const HM_TOTAL = HM_WORDS.length;
  const HM_HIGH = HM_WORDS.filter((x) => x.band === "high").length;
  const HM_MID = HM_WORDS.filter((x) => x.band === "mid").length;
  const UP_TOTAL = HM_WORDS.filter((x) => UP_BY_WORD[x.w]).length;
  const SELF_TOTAL = HM_TOTAL - UP_TOTAL;
  App.usageUpgradeStats = { total: HM_TOTAL, high: HM_HIGH, mid: HM_MID, up: UP_TOTAL, self: SELF_TOTAL };
  App.usageUpgradeMap = UP_BY_WORD;

  const ALL_PAGE = 60;
  const allState = { filter: "all", q: "", page: 0 };
  App.usageUpgradeTableState = allState;

  function allFilterRows() {
    const q = allState.q.trim().toLowerCase();
    return HM_WORDS.filter((x) => {
      if (allState.filter === "high" && x.band !== "high") return false;
      if (allState.filter === "mid" && x.band !== "mid") return false;
      if (allState.filter === "up" && !UP_BY_WORD[x.w]) return false;
      if (allState.filter === "self" && UP_BY_WORD[x.w]) return false;
      if (!q) return true;
      const up = UP_BY_WORD[x.w];
      const hay = [x.w, x.cn, up ? up.to.map((p) => p[0] + " " + p[1]).join(" ") : ""].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function allRowHTML(x) {
    const up = UP_BY_WORD[x.w];
    const bandTag = x.band === "high" ? `<span class="tag gold">高频</span>` : `<span class="tag">中频</span>`;
    const to = up
      ? up.to.map((p) => `<span class="uw-all-pair"><code>${U.esc(p[0])}</code><em>${U.esc(p[1] || "")}</em></span>`).join("")
      : `<span class="uw-all-self">无需升级 · 本身已是书面表达</span>`;
    return `<div class="uw-all-row" data-up-row data-word="${U.esc(x.w)}">
      <div class="uw-all-word"><b>${U.esc(x.w)}</b>${bandTag}<em>${U.esc(x.cn)}</em></div>
      <div class="uw-all-to">${to}${up && up.n ? `<p class="uw-all-note">${U.esc(up.n)}</p>` : ""}</div>
      <button class="btn sm ghost" data-action="uw-find" data-w="${U.esc(x.w)}">查搭配</button>
    </div>`;
  }

  function allFilterHTML() {
    const defs = [
      ["all", "全部", HM_TOTAL],
      ["high", "高频", HM_HIGH],
      ["mid", "中频", HM_MID],
      ["up", "有升级", UP_TOTAL],
      ["self", "无需升级", SELF_TOTAL]
    ];
    return `<div class="filter-row" id="uwAllFilters">${defs.map(([k, label, n]) =>
      `<button class="chip ${allState.filter === k ? "active" : ""}" data-action="uw-all-filter" data-f="${k}">${label} <span>${n}</span></button>`).join("")}</div>`;
  }

  function renderAllTable() {
    const list = document.getElementById("uwAllList");
    if (!list) return;
    const rows = allFilterRows();
    const pages = Math.max(1, Math.ceil(rows.length / ALL_PAGE));
    allState.page = Math.max(0, Math.min(allState.page, pages - 1));
    const slice = rows.slice(allState.page * ALL_PAGE, allState.page * ALL_PAGE + ALL_PAGE);
    list.innerHTML = slice.length
      ? slice.map(allRowHTML).join("")
      : `<div class="uw-all-empty">没有匹配的词。换个拼写或中文关键词。</div>`;
    const count = document.getElementById("uwAllCount");
    if (count) count.textContent = `${rows.length} 词`;
    const pageInfo = document.getElementById("uwAllPage");
    if (pageInfo) pageInfo.textContent = `${allState.page + 1} / ${pages}`;
    const prev = document.querySelector('[data-action="uw-all-page"][data-dir="-1"]');
    const next = document.querySelector('[data-action="uw-all-page"][data-dir="1"]');
    if (prev) prev.disabled = allState.page <= 0;
    if (next) next.disabled = allState.page >= pages - 1;
    const filters = document.getElementById("uwAllFilters");
    if (filters) {
      filters.querySelectorAll("[data-f]").forEach((b) => {
        b.classList.toggle("active", b.dataset.f === allState.filter);
      });
    }
  }

  function allSectionHTML() {
    return `<div class="section-head" id="uw-all" style="margin-top:32px">
        <div class="section-title">全量升级表 <span class="count">${HM_TOTAL} 词</span></div>
        <span class="tiny faint">高频 ${HM_HIGH} + 中频 ${HM_MID}</span>
      </div>
      <div class="uw-all panel">
        <p class="uw-all-intro">高频和中频 ${HM_TOTAL} 个词全部进表：${UP_TOTAL} 个给出更书面或更精确的写法，其余标「无需升级」——本身已是书面词，或属于具体名词、术语，不硬凑替换。可以按频段筛，也可以直接搜词或中文。</p>
        <div class="uw-all-stats">
          <div class="mini-stat"><strong>${UP_TOTAL}</strong><span>有升级写法</span></div>
          <div class="mini-stat"><strong>${SELF_TOTAL}</strong><span>无需升级</span></div>
          <div class="mini-stat"><strong>${HM_TOTAL}</strong><span>全量覆盖</span></div>
        </div>
        <div class="board-toolbar uw-all-bar">
          <div class="search-wrap">${U.icon("search")}<input id="uwAllSearch" class="search" placeholder="搜词或中文，如 abnormal / 反常" aria-label="搜全量升级表"></div>
          ${allFilterHTML()}
        </div>
        <div id="uwAllList" class="uw-all-list" aria-live="polite"></div>
        <div class="uw-all-foot">
          <span class="tiny faint" id="uwAllCount">${HM_TOTAL} 词</span>
          <div class="uw-all-pager">
            <button class="btn sm ghost" data-action="uw-all-page" data-dir="-1">上一页</button>
            <span class="tiny faint" id="uwAllPage">1 / ${Math.ceil(HM_TOTAL / ALL_PAGE)}</span>
            <button class="btn sm ghost" data-action="uw-all-page" data-dir="1">下一页</button>
          </div>
        </div>
      </div>`;
  }

  function usageRows() { return (S.state && S.state.usageDrill) || {}; }

  function usageStats() {
    const rows = usageRows();
    let known = 0, fuzzy = 0, unknown = 0;
    ITEMS.forEach((it) => {
      const r = rows[it.id];
      if (!r) return;
      if (r.k === "known") known += 1;
      else if (r.k === "fuzzy") fuzzy += 1;
      else if (r.k === "unknown") unknown += 1;
    });
    return {
      total: ITEMS.length,
      practiced: known + fuzzy + unknown,
      known, fuzzy, unknown,
      miss: fuzzy + unknown
    };
  }
  App.usageStats = usageStats;

  function usageMissIds() {
    const rows = usageRows();
    return ITEMS.filter((it) => {
      const r = rows[it.id];
      return r && (r.k === "fuzzy" || r.k === "unknown");
    }).map((it) => it.id);
  }
  App.usageMissIds = usageMissIds;

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function startDrill(ids, back) {
    const clean = (ids || []).filter((id) => ITEM_BY_ID[id]);
    if (!clean.length) { U.toast("这一组还没有可练的条目"); return; }
    App.usageSession = {
      ids: clean,
      i: 0,
      back: back || "#/words/usage",
      revealed: false,
      typed: "",
      results: {}
    };
    location.hash = "#/words/usage/drill";
  }
  App.startUsageDrill = startDrill;
  App.startUsageRandom = (back) => startDrill(shuffle(ITEMS.map((x) => x.id)).slice(0, 20), back || "#/words/usage");

  /* ---------- 板块页 ---------- */

  function searchText(x) {
    const alt = (x.alt || []).join(" ");
    return `${x.cn} ${x.en} ${alt} ${x.example || ""} ${x.exampleCn || ""} ${x.note || ""} ${x.groupTitle || ""}`.toLowerCase();
  }

  function intentCardHTML(x) {
    const alt = (x.alt || []).filter(Boolean);
    return `<article class="uw-card" data-uw-card data-search="${U.esc(searchText(x))}">
      <div class="uw-card-cn"><span>${U.esc(x.cn)}</span></div>
      <div class="uw-card-en">${U.esc(x.en)}</div>
      ${alt.length ? `<div class="uw-card-alt">也可以说：${alt.map((a) => `<code>${U.esc(a)}</code>`).join(" ")}</div>` : ""}
      <div class="uw-card-ex"><p class="en">${U.esc(x.example || "")}</p><p class="zh">${U.esc(x.exampleCn || "")}</p></div>
      <p class="uw-card-note"><b>易错</b>${U.esc(x.note || "")}</p>
      <div class="row uw-card-actions">
        ${x.example ? U.sentenceBtn(x.example, "读例句") : ""}
        <button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(`${x.cn} = ${x.en}\n${x.example || ""}`)}">复制</button>
      </div>
    </article>`;
  }

  function groupHTML(g, idx) {
    const items = g.items || [];
    return `<section class="uw-group" id="uw-${U.esc(g.id)}" data-uw-group>
      <div class="phrase-group-head uw-group-head">
        <div><h3>${U.esc(g.title)}</h3><p>${U.esc(g.hint || "")}</p></div>
        <div class="uw-group-side"><span class="tag gold">${items.length} 条</span>
          <button class="btn sm soft" data-action="uw-practice-group" data-group="${U.esc(g.id)}">练这组</button></div>
      </div>
      <div class="uw-grid">${items.map(intentCardHTML).join("")}</div>
    </section>`;
  }

  function upgradeHTML(u) {
    const to = (u.to || []).filter((x) => x && x.en);
    return `<article class="uw-up" data-uw-up>
      <div class="uw-up-head">
        <code class="uw-up-from">${U.esc(u.from)}</code>
        <span class="uw-up-cn">${U.esc(u.cn || "")}</span>
        <span class="uw-up-arrow" aria-hidden="true">→</span>
        <span class="uw-up-to">${to.map((x) => `<code>${U.esc(x.en)}</code><em>${U.esc(x.cn || "")}</em>`).join("")}</span>
      </div>
      <p class="uw-up-note">${U.esc(u.note || "")}</p>
      <p class="uw-up-ex">${U.esc(u.example || "")}<span>${U.esc(u.exampleCn || "")}</span></p>
    </article>`;
  }

  /* 词级搭配：从 2634 词用法层里查固定搭配。默认给几个常见作文词做引子。 */
  const WORD_CN = {};
  FULL_WORDS.forEach((r) => {
    const w = String(r[0] || "").toLowerCase();
    if (w && !(w in WORD_CN)) WORD_CN[w] = String(r[2] || "");
  });
  const USAGE_KEYS = Object.keys(WORD_USAGE);
  const SUGGEST = [];
  ["achieve", "benefit", "contribute", "decline", "effective", "enhance", "essential", "factor",
    "impact", "improve", "increase", "influence", "maintain", "promote", "reduce", "require",
    "significant", "solution", "tend", "vary"].forEach((w) => {
    if (WORD_USAGE[w] && SUGGEST.length < 8) SUGGEST.push(w);
  });

  function shortCn(word) {
    const raw = WORD_CN[word] || GLOSS_EXTRA[word] || "";
    return String(raw).split(/[;；]/)[0].trim();
  }

  function usageRowHTML(w) {
    const u = WORD_USAGE[w] || {};
    const cols = Array.isArray(u.c) ? u.c.filter((p) => Array.isArray(p) && p[0]) : [];
    const cn = shortCn(w);
    return `<div class="uw-find-row">
      <div class="uw-find-word"><code>${U.esc(w)}</code>${cn ? `<span>${U.esc(cn)}</span>` : ""}</div>
      <div class="chips use-chips">${cols.map(([en, c]) => `<span class="chip use-chip"><span class="en">${U.esc(en)}</span>${c ? ` · ${U.esc(c)}` : ""}</span>`).join("")}</div>
      ${u.t ? `<p class="uw-find-tip">${U.esc(u.t)}</p>` : ""}
    </div>`;
  }

  function intentFindRow(x) {
    const alt = (x.alt || []).filter(Boolean);
    return `<div class="uw-find-row" data-find-intent>
      <div class="uw-find-word"><code>${U.esc(x.en)}</code><span>${U.esc(x.cn)}</span></div>
      ${alt.length ? `<div class="chips use-chips">${alt.map((a) => `<span class="chip use-chip"><span class="en">${U.esc(a)}</span></span>`).join("")}</div>` : ""}
      <p class="uw-find-tip">${U.esc(x.note || "")}</p>
    </div>`;
  }

  function upgradeFindRow(u) {
    const to = (u.to || []).filter((t) => t && t.en);
    return `<div class="uw-find-row" data-find-upgrade>
      <div class="uw-find-word"><code>${U.esc(u.from)} → ${U.esc(to.map((t) => t.en).join(" / "))}</code><span>${U.esc(u.cn || "")}</span></div>
      <div class="chips use-chips">${to.map((t) => `<span class="chip use-chip"><span class="en">${U.esc(t.en)}</span>${t.cn ? ` · ${U.esc(t.cn)}` : ""}</span>`).join("")}</div>
      <p class="uw-find-tip">${U.esc(u.note || "")}</p>
    </div>`;
  }

  /* 检索索引按需建一次：2634 个词连同释义、考点、搭配拼成一条小写串。
     排序按「词本身 → 词以它开头 → 词里含它 → 只在释义/搭配里出现」，
     免得查 promote 先跳出一堆相近词。 */
  let FIND_INDEX = null;
  function findIndex() {
    if (FIND_INDEX) return FIND_INDEX;
    FIND_INDEX = USAGE_KEYS.map((w) => {
      const u = WORD_USAGE[w] || {};
      const cols = Array.isArray(u.c) ? u.c : [];
      const hay = `${w} ${shortCn(w) || ""} ${u.t || ""} ` +
        cols.map((p) => `${p[0] || ""} ${p[1] || ""}`).join(" ");
      return { w, hay: hay.toLowerCase() };
    });
    return FIND_INDEX;
  }

  function findMatches(q) {
    if (!q) return [];
    const low = q.toLowerCase();
    const hits = [];
    findIndex().forEach((row) => {
      if (!row.hay.includes(low)) return;
      const rank = row.w === low ? 0 : row.w.startsWith(low) ? 1 : row.w.includes(low) ? 2 : 3;
      hits.push({ w: row.w, rank });
    });
    hits.sort((a, b) => a.rank - b.rank || a.w.localeCompare(b.w));
    return hits.slice(0, 24).map((h) => h.w);
  }

  function intentHay(x) {
    return `${x.cn} ${x.en} ${(x.alt || []).join(" ")} ${x.example || ""} ${x.exampleCn || ""} ${x.note || ""}`.toLowerCase();
  }
  function upgradeHay(u) {
    return `${u.from} ${u.cn || ""} ${(u.to || []).map((t) => `${t.en} ${t.cn || ""}`).join(" ")} ${u.note || ""} ${u.example || ""}`.toLowerCase();
  }

  function findResultsHTML(q) {
    if (!q) {
      return `<p class="uw-find-hint">试试：${SUGGEST.map((w) => `<button class="chip" data-action="uw-find" data-w="${U.esc(w)}">${U.esc(w)}</button>`).join("")}</p>`;
    }
    /* 先查「意图表达 / 高级替换」，再查 2634 词用法层：
       用户多半是带着一个中文动作或一个想替换的词来的，新板块的内容要能搜到。 */
    const intents = ITEMS.filter((x) => intentHay(x).includes(q)).slice(0, 5);
    const ups = UPGRADES.filter((u) => upgradeHay(u).includes(q)).slice(0, 4);
    const words = findMatches(q);
    if (!intents.length && !ups.length && !words.length) {
      return `<p class="uw-find-hint">两层数据里都没有匹配「${U.esc(q)}」。换个拼写或中文关键词再试。</p>`;
    }
    return `<div class="uw-find-list">${intents.map(intentFindRow).join("")}${ups.map(upgradeFindRow).join("")}${words.map(usageRowHTML).join("")}</div>`;
  }

  function usageLibraryHTML() {
    const st = usageStats();
    return `<div class="page board-page usage-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">词汇 · 用法工坊</p>
          <h1 class="page-title">用法工坊</h1>
          <p class="page-sub">背过意思不等于会写。按「中文动作 → 英文搭配」练产出，模糊和不会的会进复习板。</p>
        </div>
        <div class="head-actions"><a class="btn soft" href="#/words/phrases">去短语库 ${U.icon("arrow")}</a></div>
      </div>
      ${App.wordTabsHTML ? App.wordTabsHTML("usage") : ""}

      <div class="board-summary panel">
        <div class="board-summary-main">
          <div class="eyebrow">怎么用</div>
          <h2>先想动作，再对搭配。</h2>
          <p>写作卡住，多数不是没背过词，而是不知道这个动作该配哪个动词、介词和名词。每张卡先给中文意图，逼你先写一遍，再给出主表达、可接受替换和一句易错提醒。评档只为把没掌握的挑出来，不是打分。</p>
        </div>
        <div class="board-stats">
          <div class="mini-stat"><strong>${ITEMS.length}</strong><span>条意图表达</span></div>
          <div class="mini-stat"><strong>${GROUPS.length}</strong><span>个作文主题</span></div>
          <div class="mini-stat"><strong>${UPGRADES.length}</strong><span>组精讲替换</span></div>
          <div class="mini-stat"><strong>${HM_TOTAL}</strong><span>词全量覆盖</span></div>
        </div>
      </div>

      <div class="uw-modes">
        <article class="uw-mode panel uw-mode-main">
          <div class="uw-mode-top"><span class="tag green">练产出</span><span class="tiny faint">已练 ${st.practiced} / ${ITEMS.length}</span></div>
          <h3>中文想英文</h3>
          <p>遮住答案，按中文写英文。想不起来就看答案，再老实评档。默认随机 20 个；也可以按主题练整组。</p>
          <div class="uw-mode-bar"><i style="width:${Math.round((st.practiced / Math.max(1, ITEMS.length)) * 100)}%"></i></div>
          <p class="tiny faint">会用了 ${st.known} · 还模糊 ${st.fuzzy} · 不会 ${st.unknown}</p>
          <div class="row uw-mode-actions">
            <button class="btn primary sm" data-action="uw-start-random">开始一组 20 个</button>
            ${st.miss ? `<button class="btn soft sm" data-action="uw-start-miss">只练待回炉 ${st.miss}</button>` : ""}
          </div>
        </article>

        <article class="uw-mode panel">
          <div class="uw-mode-top"><span class="tag gold">换得准</span><span class="tiny faint">${UPGRADES.length} 组</span></div>
          <h3>高级替换</h3>
          <p>popular 换成 prevalent，difficult 换成 demanding——先看差别再用，别为了高级把意思写偏。每组配一句建模句。</p>
          <div class="row uw-mode-actions"><button class="btn soft sm" data-action="uw-jump" data-target="uw-upgrades">看 ${UPGRADES.length} 组替换</button><button class="btn ghost sm" data-action="uw-jump" data-target="uw-all">全量 ${HM_TOTAL} 词</button></div>
        </article>

        <article class="uw-mode panel">
          <div class="uw-mode-top"><span class="tag">查搭配</span><span class="tiny faint">2634 词</span></div>
          <h3>词级搭配</h3>
          <p>输入单词或中文动作：先查意图搭配与高级替换，再查 2634 个高频、中频词的固定搭配和一句考点。</p>
          <div class="search-wrap uw-find-wrap">${U.icon("search")}<input id="uwFind" class="search" placeholder="输入单词，如 abandon / contribute" aria-label="查单词搭配"></div>
          <div id="uwFindResults" class="uw-find-results">${findResultsHTML("")}</div>
        </article>
      </div>

      <div class="section-head" style="margin-top:28px">
        <div class="section-title">意图搭配库 <span class="count" id="uwCount">${ITEMS.length} 条</span></div>
        <span class="tiny faint">先看整组，再去练</span>
      </div>
      <div class="board-toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="uwSearch" class="search" placeholder="搜中文意图、英文搭配或例句" aria-label="搜索意图搭配"></div>
        <div class="filter-row board-jump" id="uwGroups">
          ${GROUPS.map((g) => `<button class="chip" data-action="uw-jump" data-target="uw-${U.esc(g.id)}">${U.esc(g.title)} <span>${(g.items || []).length}</span></button>`).join("")}
        </div>
      </div>
      ${GROUPS.map(groupHTML).join("")}
      <div class="empty" id="uwEmpty" hidden><div class="empty-mark">∅</div><p>没有匹配的条目。换个关键词，或清空搜索。</p></div>

      <div class="section-head" id="uw-upgrades" style="margin-top:32px">
        <div class="section-title">高级替换 <span class="count">${UPGRADES.length} 组</span></div>
        <span class="tiny faint">先看差别，再用进句子</span>
      </div>
      <p class="uw-up-intro">替换不是同义词表：同一个词在不同语境里有不同替法。每组只给在该语境下成立的写法，并写清语气差别。</p>
      <div class="uw-up-list">${UPGRADES.map(upgradeHTML).join("")}</div>
      ${allSectionHTML()}
    </div>`;
  }

  function bindUsage() {
    /* 词汇页签在窄屏是横向滚动的：当前页的「用法」必须自己滚进视野，
       否则手机上只看到前三个页签，会以为没有这一页。 */
    const active = document.querySelector(".word-tabs a.active");
    if (active) {
      const tabs = active.closest(".word-tabs");
      if (tabs && tabs.scrollWidth > tabs.clientWidth + 1) {
        active.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
      }
    }
    const input = document.getElementById("uwSearch");
    const cards = Array.from(document.querySelectorAll("[data-uw-card]"));
    const groups = Array.from(document.querySelectorAll("[data-uw-group]"));
    const count = document.getElementById("uwCount");
    const empty = document.getElementById("uwEmpty");
    if (input && cards.length) {
      const apply = () => {
        const q = input.value.trim().toLowerCase();
        let shown = 0;
        cards.forEach((card) => {
          card.hidden = !!q && !card.dataset.search.includes(q);
          if (!card.hidden) shown += 1;
        });
        groups.forEach((g) => {
          g.hidden = !Array.from(g.querySelectorAll("[data-uw-card]")).some((x) => !x.hidden);
        });
        if (count) count.textContent = `${shown} 条`;
        if (empty) empty.hidden = shown !== 0;
      };
      input.addEventListener("input", apply);
    }

    const find = document.getElementById("uwFind");
    const box = document.getElementById("uwFindResults");
    if (find && box) {
      let timer = null;
      const run = () => { box.innerHTML = findResultsHTML(find.value.trim().toLowerCase()); };
      find.addEventListener("input", () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(run, 120);
      });
      find.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); if (timer) clearTimeout(timer); run(); }
      });
    }

    const allInput = document.getElementById("uwAllSearch");
    if (allInput) {
      allInput.value = allState.q;
      allInput.addEventListener("input", () => {
        allState.q = allInput.value;
        allState.page = 0;
        renderAllTable();
      });
    }
    renderAllTable();
  }

  /* ---------- 中文想英文 drill ---------- */

  function drillProgressHTML(s) {
    const n = s.ids.length;
    const pct = Math.round((s.i / Math.max(1, n)) * 100);
    return `<div class="uw-progress" role="group" aria-label="第 ${Math.min(s.i + 1, n)} 个，共 ${n} 个">
      <span>第 ${Math.min(s.i + 1, n)} / ${n} 个</span>
      <div class="uw-progress-track"><i style="width:${pct}%"></i></div>
      <button class="btn sm ghost" data-action="uw-exit">退出</button>
    </div>`;
  }

  function drillCardHTML(s) {
    const x = ITEM_BY_ID[s.ids[s.i]];
    const alt = (x.alt || []).filter(Boolean);
    const ready = s.revealed;
    return `${drillProgressHTML(s)}
    <article class="uw-drill panel">
      <div class="uw-drill-head">
        <span class="tag plain">${U.esc(x.groupTitle)}</span>
        <span class="tiny faint">先自己写，再看答案</span>
      </div>
      <p class="uw-drill-label">这个意思，用英语怎么写？</p>
      <h2 class="uw-drill-cn">${U.esc(x.cn)}</h2>
      ${ready ? "" : `<div class="uw-drill-input">
        <input id="uwInput" class="uw-input" type="text" value="${U.esc(s.typed || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="可以先写一遍，也可以直接看答案" aria-label="先写下你的英文表达">
        <div class="row uw-drill-ask">
          <button class="btn primary" data-action="uw-reveal">看答案</button>
          <span class="tiny faint">按空格看答案</span>
        </div>
      </div>`}
      ${ready ? `<div class="uw-answer">
        <div class="uw-answer-en">${U.esc(x.en)}</div>
        ${alt.length ? `<div class="uw-answer-alt">也可以说：${alt.map((a) => `<code>${U.esc(a)}</code>`).join(" ")}</div>` : ""}
        ${s.typed ? `<p class="uw-answer-typed">你写的是：<span>${U.esc(s.typed)}</span></p>` : ""}
        <div class="uw-answer-ex"><p class="en">${U.esc(x.example || "")}</p><p class="zh">${U.esc(x.exampleCn || "")}</p></div>
        <p class="uw-answer-note"><b>易错</b>${U.esc(x.note || "")}</p>
        <div class="row uw-answer-tools">${x.example ? U.sentenceBtn(x.example, "读例句") : ""}</div>
        <div class="uw-grade">
          <button class="btn grade-known" data-action="uw-grade" data-k="known"><kbd>1</kbd>会用了</button>
          <button class="btn grade-fuzzy" data-action="uw-grade" data-k="fuzzy"><kbd>2</kbd>还模糊</button>
          <button class="btn grade-unknown" data-action="uw-grade" data-k="unknown"><kbd>3</kbd>不会</button>
        </div>
      </div>` : ""}
    </article>
    <p class="tiny faint uw-drill-foot">评档只用来挑出没掌握的：模糊和不会会进复习板，可以单独重练。</p>`;
  }

  function doneHTML(s) {
    const rows = s.ids.map((id) => ITEM_BY_ID[id]).filter(Boolean);
    let known = 0, fuzzy = 0, unknown = 0;
    const miss = [];
    rows.forEach((x) => {
      const k = s.results[x.id];
      if (k === "known") known += 1;
      else if (k === "fuzzy") { fuzzy += 1; miss.push(x); }
      else if (k === "unknown") { unknown += 1; miss.push(x); }
    });
    return `<div class="page board-page usage-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">词汇 · 用法操练</p>
          <h1 class="page-title">这一组练完了</h1>
          <p class="page-sub">会用了 ${known} · 还模糊 ${fuzzy} · 不会 ${unknown}。模糊和不会的条目已记进复习板。</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/words/usage">回用法工坊</a></div>
      </div>
      <div class="uw-done-stats">
        <div class="mini-stat"><strong>${known}</strong><span>会用了</span></div>
        <div class="mini-stat"><strong>${fuzzy}</strong><span>还模糊</span></div>
        <div class="mini-stat"><strong>${unknown}</strong><span>不会</span></div>
      </div>
      ${miss.length ? `<div class="section-head" style="margin-top:26px"><div class="section-title">还没掌握的 <span class="count">${miss.length} 条</span></div><span class="tiny faint">再练一遍，直到会写</span></div>
      <div class="uw-miss-list">${miss.map((x) => `<div class="uw-miss-row">
        <div><span>${U.esc(x.cn)}</span><code>${U.esc(x.en)}</code></div>
        <span class="tag ${s.results[x.id] === "unknown" ? "gold" : "plain"}">${GRADE_LABEL[s.results[x.id]] || ""}</span>
      </div>`).join("")}</div>` : `<p class="uw-done-clean">这一组全部会用了。可以换一组，或去意图搭配库补几条新的。</p>`}
      <div class="row uw-done-actions">
        ${miss.length ? `<button class="btn primary" data-action="uw-retry-miss">只练没掌握的 ${miss.length}</button>` : ""}
        <button class="btn soft" data-action="uw-retry-same">再练这一组</button>
        <a class="btn ghost" href="#/words/usage">回用法工坊</a>
      </div>
    </div>`;
  }

  App.views.usage = function () {
    return { html: usageLibraryHTML(), mount: bindUsage };
  };

  App.views.usageDrill = function () {
    const s = App.usageSession;
    if (!s || !s.ids.length) {
      return {
        html: `<div class="page board-page usage-page">
          <div class="page-head"><div><p class="eyebrow">词汇 · 用法操练</p><h1 class="page-title">中文想英文</h1>
          <p class="page-sub">还没有开始一组。回到用法工坊，选一组开始。</p></div></div>
          <div class="empty"><div class="empty-mark">·</div><p>这一组还没有生成。<a href="#/words/usage">回用法工坊开一组</a>。</p></div>
        </div>`
      };
    }
    if (s.i >= s.ids.length) return { html: doneHTML(s) };
    return {
      html: `<div class="page board-page usage-page"><div class="uw-drill-wrap">${drillCardHTML(s)}</div></div>`,
      mount() {
        const handler = (e) => {
          const tag = String((e.target && e.target.tagName) || "").toLowerCase();
          if (tag === "input" || tag === "textarea" || tag === "select") {
            if (e.target.id === "uwInput" && e.key === "Enter") {
              e.preventDefault();
              App.actions["uw-reveal"]?.();
            } else if (e.target.id === "uwInput" && e.key === "Escape") {
              e.preventDefault();
              App.actions["uw-exit"]?.();
            }
            return;
          }
          if (e.key === "Escape") { e.preventDefault(); App.actions["uw-exit"]?.(); return; }
          if (!s.revealed) {
            if (e.key === " " || e.key === "Enter") { e.preventDefault(); App.actions["uw-reveal"]?.(); }
            return;
          }
          if (e.key === "1") { e.preventDefault(); App.actions["uw-grade"]?.({ dataset: { k: "known" } }); }
          if (e.key === "2") { e.preventDefault(); App.actions["uw-grade"]?.({ dataset: { k: "fuzzy" } }); }
          if (e.key === "3") { e.preventDefault(); App.actions["uw-grade"]?.({ dataset: { k: "unknown" } }); }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
      }
    };
  };

  /* ---------- 动作 ---------- */

  /* 页内跳转一律用按钮 + scrollIntoView：站内路由只认 #/xxx，
     普通锚点 href="#uw-edu" 会把整个 hash 换掉，路由找不到就直接 404。 */
  App.actions["uw-jump"] = (el) => {
    const id = el && el.dataset ? String(el.dataset.target || "") : "";
    const t = id ? document.getElementById(id) : null;
    if (!t) return;
    t.scrollIntoView({ behavior: "instant", block: "start" });
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
    t.focus({ preventScroll: true });
  };

  App.actions["uw-all-filter"] = (el) => {
    const f = el && el.dataset ? String(el.dataset.f || "") : "";
    if (!["all", "high", "mid", "up", "self"].includes(f)) return;
    allState.filter = f;
    allState.page = 0;
    renderAllTable();
  };
  App.actions["uw-all-page"] = (el) => {
    const dir = el && el.dataset ? Number(el.dataset.dir) : 0;
    if (dir !== 1 && dir !== -1) return;
    const pages = Math.max(1, Math.ceil(allFilterRows().length / ALL_PAGE));
    allState.page = Math.max(0, Math.min(allState.page + dir, pages - 1));
    renderAllTable();
  };

  App.actions["uw-start-random"] = () => {    startDrill(shuffle(ITEMS.map((x) => x.id)).slice(0, 20), "#/words/usage");
  };
  App.actions["uw-start-miss"] = () => {
    startDrill(usageMissIds(), "#/words/usage");
  };
  App.actions["uw-practice-group"] = (el) => {
    const g = GROUPS.find((x) => x.id === (el && el.dataset ? el.dataset.group : ""));
    if (!g) return;
    startDrill((g.items || []).map((x) => x.id), "#/words/usage");
  };
  App.actions["uw-reveal"] = () => {
    const s = App.usageSession;
    if (!s || s.revealed) return;
    const input = document.getElementById("uwInput");
    s.typed = input ? String(input.value || "").trim().slice(0, 120) : "";
    s.revealed = true;
    App.render();
  };
  App.actions["uw-grade"] = (el) => {
    const s = App.usageSession;
    if (!s || s.i >= s.ids.length) return;
    const k = el && el.dataset ? el.dataset.k : "";
    if (!GRADE_LABEL[k]) return;
    const id = s.ids[s.i];
    S.setUsageGrade(id, k);
    s.results[id] = k;
    s.i += 1;
    s.revealed = false;
    s.typed = "";
    App.render();
  };
  App.actions["uw-exit"] = () => {
    const s = App.usageSession;
    const back = (s && s.back) || "#/words/usage";
    App.usageSession = null;
    location.hash = back;
  };
  App.actions["uw-retry-same"] = () => {
    const s = App.usageSession;
    if (!s) return;
    App.usageSession = { ids: s.ids.slice(), i: 0, back: s.back, revealed: false, typed: "", results: {} };
    App.render();
  };
  App.actions["uw-retry-miss"] = () => {
    const s = App.usageSession;
    if (!s) return;
    const ids = s.ids.filter((id) => s.results[id] === "fuzzy" || s.results[id] === "unknown");
    if (!ids.length) { U.toast("这一组没有没掌握的"); return; }
    App.usageSession = { ids, i: 0, back: s.back, revealed: false, typed: "", results: {} };
    App.render();
  };
  App.actions["uw-find"] = (el) => {
    const w = el && el.dataset ? String(el.dataset.w || "") : "";
    const find = document.getElementById("uwFind");
    const box = document.getElementById("uwFindResults");
    if (!w || !find || !box) return;
    find.value = w;
    box.innerHTML = findResultsHTML(w.toLowerCase());
    find.focus();
  };
})();
