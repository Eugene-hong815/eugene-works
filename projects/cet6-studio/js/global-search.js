/* 全局搜索：顶栏入口 + #/search 搜索页。
   搜核心词书 2742、拓展全词 3991、我的生词、短语；同一词形合并成一条，
   核心词书的释义优先，来源标签并列。 */
(function () {
  const U = App.util;
  const S = App.store;
  const FULL = window.CET6_FULL_WORDS || [];
  const CORE = (window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || [];
  const OVERLAY = window.CET6_FULL_OVERLAY || {};
  const PHRASES = (window.CET6_PHRASE_NOTES && window.CET6_PHRASE_NOTES.groups) || [];
  const BAND_LABEL = { high: "高频", mid: "中频", low: "低频", zero: "未收录", core: "核心补词" };
  const GRADE_LABEL = { familiar: "熟悉", vague: "模糊", unknown: "不认识" };
  App.searchState = App.searchState || { q: "", filter: "all", focus: false };

  let index = null;
  function customCount() {
    const seen = new Set();
    (S.state.customWords || []).concat((App.words || []).filter((w) => w.custom)).forEach((w) => {
      const key = String(w.word || "").toLowerCase();
      if (key) seen.add(key);
    });
    return seen.size;
  }
  function buildIndex() {
    if (index) return index;
    const words = new Map();
    FULL.forEach((row) => {
      const key = String(row[0]).toLowerCase();
      const ov = OVERLAY[key];
      words.set(key, {
        w: row[0], pos: row[1] || "", cn: (ov && ov[0]) || row[2] || "",
        band: row[3] || "zero", full: true, core: false, coreN: 0,
        customId: "", custom: false, fullCn: row[2] || ""
      });
    });
    CORE.forEach((row) => {
      const key = String(row[0]).toLowerCase();
      const old = words.get(key);
      const entry = old || { w: row[0], full: false, customId: "", custom: false };
      entry.w = row[0];
      entry.pos = row[1] || entry.pos || "";
      entry.cn = row[2] || entry.cn || "";
      entry.core = true;
      entry.coreN = row[3] || 0;
      entry.band = row[5] ? row[4] : "core";
      entry.inFull = !!row[5];
      words.set(key, entry);
    });
    /* 我的生词有两层：data/words-custom.js 的内置词 + 本机/云端手收的词。
       App.words 在首屏渲染前才重建，所以这里按调用时读取。 */
    const customList = (S.state.customWords || []).concat((App.words || []).filter((w) => w.custom));
    const customSeen = new Set();
    customList.forEach((item) => {
      const key = String(item.word || "").toLowerCase();
      if (!key || customSeen.has(key)) return;
      customSeen.add(key);
      const old = words.get(key);
      const cn = ((item.senses || [])[0] || {}).cn || "";
      const entry = old || { w: item.word, pos: "", cn: "", band: "core", full: false, core: false, coreN: 0 };
      entry.custom = true;
      entry.customId = item.id || entry.customId || "";
      entry.pos = entry.pos || ((item.senses || [])[0] || {}).pos || "";
      entry.cn = entry.cn || cn;
      words.set(key, entry);
    });
    const phrases = [];
    PHRASES.forEach((group) => {
      (group.items || []).forEach((item) => {
        phrases.push({
          w: item.en || "", cn: item.cn || "", group: group.title || "",
          use: item.use || "", tip: item.tip || "", chunks: item.chunks || [],
          example: item.example || "", exampleCn: item.exampleCn || ""
        });
      });
    });
    index = { words: Array.from(words.values()), phrases };
    return index;
  }

  function scoreWord(entry, q) {
    const w = String(entry.w || "").toLowerCase();
    if (w === q) return 0;
    if (w.indexOf(q) === 0) return 1;
    const wi = w.indexOf(q);
    if (wi > 0) return 2 + wi / 100;
    const cn = String(entry.cn || "").toLowerCase();
    const ci = cn.indexOf(q);
    if (ci >= 0) return 3 + ci / 100;
    return 99;
  }

  function scorePhrase(item, q) {
    const en = String(item.w || "").toLowerCase();
    if (en === q) return 0.5;
    if (en.indexOf(q) === 0) return 1.5;
    if (en.indexOf(q) > 0) return 2.5;
    const cn = String(item.cn || "").toLowerCase();
    if (cn.indexOf(q) >= 0) return 3.2;
    if (String(item.tip || "").toLowerCase().indexOf(q) >= 0) return 4;
    if ((item.chunks || []).some((c) => String(c).toLowerCase().indexOf(q) >= 0)) return 4.5;
    return 99;
  }

  function search(q, filter) {
    const data = buildIndex();
    const query = String(q || "").trim().toLowerCase();
    const out = { words: [], phrases: [], query };
    if (!query) return out;
    if (filter === "all" || filter === "core" || filter === "full" || filter === "custom") {
      data.words.forEach((entry) => {
        if (filter === "core" && !entry.core) return;
        if (filter === "full" && !entry.full) return;
        if (filter === "custom" && !entry.custom) return;
        const sc = scoreWord(entry, query);
        if (sc < 99) out.words.push({ entry, sc: sc + (entry.custom ? -0.2 : 0) + (entry.core ? -0.1 : 0) });
      });
      out.words.sort((a, b) => a.sc - b.sc || String(a.entry.w).localeCompare(String(b.entry.w)));
      out.words = out.words.slice(0, 80).map((x) => x.entry);
    }
    if (filter === "all" || filter === "phrase") {
      data.phrases.forEach((item) => {
        const sc = scorePhrase(item, query);
        if (sc < 99) out.phrases.push({ item, sc });
      });
      out.phrases.sort((a, b) => a.sc - b.sc || String(a.item.w).localeCompare(String(b.item.w)));
      out.phrases = out.phrases.slice(0, 30).map((x) => x.item);
    }
    return out;
  }

  function gradeOf(word) {
    const key = String(word || "").toLowerCase();
    const row = (S.state.fullGrades || {})[key];
    if (row && row.grade) return row.grade;
    if ((S.state.fullKnown || {})[key]) return "familiar";
    return "";
  }

  function wordTags(entry) {
    const tags = [];
    if (entry.custom) tags.push(`<span class="tag gold">我的生词</span>`);
    if (entry.core) tags.push(`<span class="tag green">核心 #${entry.coreN}</span>`);
    if (entry.full) tags.push(`<span class="tag plain">拓展全词</span>`);
    if (entry.band && entry.band !== "core") tags.push(`<span class="full-word-band band-${entry.band}">${BAND_LABEL[entry.band] || ""}</span>`);
    if (entry.band === "core") tags.push(`<span class="full-word-band band-core">核心补词</span>`);
    const tier = App.fullWordTier ? App.fullWordTier(entry.w) : "";
    if (tier === "hot" || tier === "often") tags.push(`<span class="full-word-exam exam-${tier}">${App.examTierLabel(tier)}</span>`);
    const g = gradeOf(entry.w);
    if (g) tags.push(`<span class="full-word-grade grade-${g}">${GRADE_LABEL[g]}</span>`);
    return tags.join("");
  }

  function wordRow(entry) {
    const done = entry.custom;
    return `<article class="search-row" data-action="search-open" data-w="${U.esc(entry.w)}">
      <div class="search-row-main">
        <div class="search-row-head">
          <span class="search-row-word">${U.esc(entry.w)}</span>
          ${entry.pos ? `<span class="search-row-pos">${U.esc(entry.pos)}</span>` : ""}
          ${wordTags(entry)}
        </div>
        <p class="search-row-cn">${U.esc(entry.cn || "—")}</p>
      </div>
      <div class="row search-row-actions">
        <button class="btn sm ghost" data-action="search-open" data-w="${U.esc(entry.w)}">详情</button>
        ${done ? `<a class="btn sm ghost" href="#/words/${encodeURIComponent(entry.customId)}">生词卡</a>` : `<button class="collect-pill row-collect" type="button" data-action="collect-word" data-w="${U.esc(entry.w)}" data-from="全局搜索" aria-label="收进生词 ${U.esc(entry.w)}">${U.icon("book")}<span>收进生词</span></button>`}
        ${U.sentenceBtn(entry.w, "听")}
      </div>
    </article>`;
  }

  function phraseRow(item) {
    return `<article class="search-row search-phrase">
      <div class="search-row-main">
        <div class="search-row-head">
          <span class="search-row-word">${U.esc(item.w)}</span>
          <span class="tag plain">${U.esc(item.group)}</span>
        </div>
        <p class="search-row-cn">${U.esc(item.cn)}${item.use ? ` · ${U.esc(item.use)}` : ""}</p>
        ${(item.chunks || []).length ? `<div class="search-chunks">${item.chunks.slice(0, 3).map((c) => `<span>${U.esc(c)}</span>`).join("")}</div>` : ""}
        ${item.tip ? `<p class="search-tip">${U.esc(item.tip)}</p>` : ""}
        ${item.example ? `<p class="search-ex">${U.esc(item.example)}<span>${U.esc(item.exampleCn)}</span></p>` : ""}
      </div>
    </article>`;
  }

  function resultsHTML() {
    const st = App.searchState;
    const q = String(st.q || "").trim();
    if (!q) {
      const data = buildIndex();
      const custom = customCount();
      return `<div class="search-empty panel">
        <div class="search-empty-copy">
          <div class="eyebrow">从这里开始</div>
          <h2>查英文、中文，或者一个搭配。</h2>
          <p>搜核心词书 2742、拓展全词 3991、我的生词与 120 条短语。输入到一半就能看到释义；点“详情”看词频、例句和用法。</p>
        </div>
        <div class="search-quick">
          <a class="search-quick-card" href="#/words/core"><strong>${CORE.length}</strong><span>核心词书</span><em>按核心顺序 1–2742</em></a>
          <a class="search-quick-card" href="#/words"><strong>${FULL.length}</strong><span>拓展全词</span><em>按真题频度补</em></a>
          <a class="search-quick-card" href="#/words/custom"><strong>${custom}</strong><span>我的生词</span><em>手动收的词</em></a>
          <a class="search-quick-card" href="#/words/phrases"><strong>${data.phrases.length}</strong><span>短语</span><em>搭配与易错</em></a>
        </div>
      </div>`;
    }
    const res = search(q, st.filter);
    if (!res.words.length && !res.phrases.length) {
      return `<div class="search-empty panel">
        <div class="search-empty-copy">
          <div class="eyebrow">无匹配</div>
          <h2>没有找到「${U.esc(q)}」。</h2>
          <p>试试只输入词根、换中文关键词，或把筛选切到“全部”。生词本里也没有的词，可以在全词页手动收一条。</p>
          <div class="row"><a class="btn sm soft" href="#/words">去全词页</a><a class="btn sm ghost" href="#/words/custom">我的生词</a></div>
        </div>
      </div>`;
    }
    return `${res.words.length ? `<section class="search-group">
      <div class="search-group-head"><span>单词</span><span class="tiny faint">${res.words.length} 条</span></div>
      <div class="search-list">${res.words.map(wordRow).join("")}</div>
    </section>` : ""}
    ${res.phrases.length ? `<section class="search-group">
      <div class="search-group-head"><span>短语与搭配</span><span class="tiny faint">${res.phrases.length} 条</span></div>
      <div class="search-list">${res.phrases.map(phraseRow).join("")}</div>
    </section>` : ""}`;
  }

  function filterChips() {
    const st = App.searchState;
    const custom = customCount();
    const items = [
      ["all", "全部"], ["core", "核心 " + CORE.length], ["full", "全词 " + FULL.length],
      ["custom", "生词 " + custom], ["phrase", "短语 " + buildIndex().phrases.length]
    ];
    return items.map(([k, label]) => `<button class="chip ${st.filter === k ? "active" : ""}" data-action="search-filter" data-filter="${k}">${label}</button>`).join("");
  }

  App.views.search = function () {
    const q = App.searchState.q || "";
    const active = String(App.searchState.filter || "all");
    App.searchState.filter = active;
    return {
      html: `<div class="page search-page">
        <div class="search-head">
          <div>
            <p class="eyebrow">全站搜索 · 核心 2742 · 全词 3991</p>
            <h1 class="page-title">搜索</h1>
            <p class="page-sub">一个入口查所有词：核心词书、拓展全词、我的生词和短语。释义直接显示，详情里再展开词频、例句与用法。</p>
          </div>
          <div class="head-actions"><a class="btn sm ghost" href="#/words/core">回核心词书</a></div>
        </div>
        <div class="search-hero panel">
          <div class="search-wrap search-big">
            ${U.icon("search")}
            <input id="globalSearchPage" class="search" type="search" autocomplete="off" spellcheck="false"
              placeholder="输入英文或中文，例如 yearn / 渴望 / broaden" value="${U.esc(q)}" aria-label="全局搜索单词与短语">
            <button class="btn sm ghost search-clear" data-action="search-clear" ${q ? "" : "hidden"}>清空</button>
          </div>
          <div class="search-filters">
            ${filterChips()}
            <span class="tiny faint search-count" id="searchCount">${q ? "输入即搜" : "支持 Ctrl / ⌘ + K 随时打开"}</span>
          </div>
        </div>
        <div id="searchResults">${resultsHTML()}</div>
      </div>`,
      mount() {
        const input = document.getElementById("globalSearchPage");
        if (!input) return;
        const results = document.getElementById("searchResults");
        const count = document.getElementById("searchCount");
        const clear = document.querySelector(".search-clear");
        const update = () => {
          App.searchState.q = input.value;
          if (results) results.innerHTML = resultsHTML();
          if (clear) clear.hidden = !input.value;
          if (count) {
            if (!input.value.trim()) count.textContent = "支持 Ctrl / ⌘ + K 随时打开";
            else {
              const res = search(input.value, App.searchState.filter);
              count.textContent = `${res.words.length + res.phrases.length} 条结果`;
            }
          }
        };
        input.addEventListener("input", update);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            const res = search(input.value, App.searchState.filter);
            const first = res.words[0];
            if (first) App.actions["search-open"]({ dataset: { w: first.w } });
          } else if (e.key === "Escape" && input.value) {
            input.value = "";
            update();
          }
        });
        if (App.searchState.focus) {
          App.searchState.focus = false;
          requestAnimationFrame(() => {
            input.focus();
            const n = input.value.length;
            try { input.setSelectionRange(n, n); } catch (e) {}
          });
        }
        return () => {};
      }
    };
  };

  App.actions["open-search"] = () => {
    App.searchState.focus = true;
    if (location.hash !== "#/search") {
      App.searchState.q = "";
      location.hash = "#/search";
    } else {
      const input = document.getElementById("globalSearchPage");
      if (input) { input.focus(); input.select(); }
    }
  };
  App.actions["search-word"] = (el) => {
    const q = String((el && el.dataset && el.dataset.q) || "").trim();
    App.searchState.q = q;
    App.searchState.filter = "all";
    App.searchState.focus = true;
    if (location.hash !== "#/search") location.hash = "#/search";
    else App.render();
  };
  App.actions["search-filter"] = (el) => {
    App.searchState.filter = el.dataset.filter || "all";
    App.searchState.focus = false;
    App.render();
  };
  App.actions["search-clear"] = () => {
    App.searchState.q = "";
    App.searchState.focus = true;
    App.render();
  };
  App.actions["search-open"] = (el) => {
    const word = String((el && el.dataset && el.dataset.w) || "").trim();
    if (!word) return;
    const data = buildIndex();
    const entry = data.words.find((x) => String(x.w).toLowerCase() === word.toLowerCase());
    if (!entry) return;
    if (entry.customId && !entry.core && !entry.full) {
      location.hash = "#/words/" + encodeURIComponent(entry.customId);
      return;
    }
    const tags = [entry.core ? "核心词书 #" + entry.coreN : "", entry.full ? "拓展全词" : "", entry.custom ? "我的生词" : ""].filter(Boolean).join(" · ");
    U.openSheet(entry.w, `<div class="search-sheet">
      <div class="wm-card-head"><strong>${U.esc(entry.w)}</strong>${entry.pos ? `<span class="tag plain">${U.esc(entry.pos)}</span>` : ""}<span class="tag">${U.esc(tags || "词条")}</span></div>
      <p class="search-sheet-cn">${U.esc(entry.cn || "—")}</p>
      <div class="row search-sheet-actions">
        ${U.sentenceBtn(entry.w, "听")}
        <button class="btn sm soft" data-action="collect-word" data-w="${U.esc(entry.w)}" data-from="全局搜索">收进我的生词</button>
        ${entry.customId ? `<a class="btn sm ghost" href="#/words/${encodeURIComponent(entry.customId)}">生词卡</a>` : ""}
      </div>
      ${App.wordDetail ? App.wordDetail(entry.w, { compact: false }) : ""}
    </div>`);
  };

  /* 顶栏搜索入口：Ctrl/⌘ + K 或 / 打开；输入框里不抢键。 */
  document.addEventListener("keydown", (e) => {
    const tag = String((e.target && e.target.tagName) || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") {
      e.preventDefault();
      App.actions["open-search"]();
      return;
    }
    if (!typing && e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      App.actions["open-search"]();
    }
  });
})();
