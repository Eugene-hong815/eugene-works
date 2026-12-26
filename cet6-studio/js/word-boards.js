/* 词汇库与短语库：把手写笔记里的词、短语按用途整理成可查的板。 */
(function () {
  const U = App.util;
  const S = App.store;
  const V = window.CET6_VOCAB_NOTES || { advanced: [], synonymGroups: [], confusables: [] };
  const P = window.CET6_PHRASE_NOTES || { groups: [] };
  const UE = window.CET6_USAGE_ESSAY || { groups: [], upgrades: [] };
  const THEME = {
    society: "社会", tech: "科技", education: "教育", culture: "文化",
    environment: "环境", health: "健康", career: "职业", growth: "成长"
  };
  App.actions = App.actions || {};

  function baseWords() { return (App.words || []).filter((w) => !w.custom); }
  function customCount() { return (App.words || []).filter((w) => w.custom).length; }
  function phraseTotal() { return (P.groups || []).reduce((n, g) => n + (g.items || []).length, 0); }
  function usageTotal() {
    return (UE.groups || []).reduce((n, g) => n + (g.items || []).length, 0) + (UE.upgrades || []).length;
  }

  function wordTabsHTML(active) {
    const loopCount = ((window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || []).length;
    const items = [
      ["core", "#/words/core", "核心词书", ((window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || []).length],
      ["full", "#/words", "拓展全词", (window.CET6_FULL_WORDS || []).length],
      ["usage", "#/words/usage", "用法", usageTotal()],
      ["offline", "#/words/offline", "线下整理", baseWords().length],
      ["custom", "#/words/custom", "我的生词", customCount()],
      ["phrases", "#/words/phrases", "短语", phraseTotal()],
      ["loop", "#/words/loop", "整表刷词", loopCount]
    ];
    return `<nav class="word-tabs" aria-label="词汇板块">
      ${items.map(([key, href, label, count]) => `<a href="${href}" class="${active === key ? "active" : ""}" ${active === key ? 'aria-current="page"' : ""}>${label}<span>${count}</span></a>`).join("")}
    </nav>`;
  }
  App.wordTabsHTML = wordTabsHTML;

  function baseFor(word) {
    return (App.words || []).find((w) => String(w.word).toLowerCase() === String(word).toLowerCase());
  }

  function advancedCardHTML(v) {
    const base = baseFor(v.word);
    const search = `${v.word} ${v.cn} ${v.note || ""} ${v.example || ""}`.toLowerCase();
    return `<article class="vocab-card" data-vocab-card data-theme="${U.esc(v.theme || "")}" data-search="${U.esc(search)}">
      <div class="vocab-head">
        <div class="vocab-word"><strong>${U.esc(v.word)}</strong><span>${U.esc(v.pos || "")}</span></div>
        <span class="tag plain">${U.esc(THEME[v.theme] || "写作")}</span>
      </div>
      <div class="vocab-cn">${U.esc(v.cn)}</div>
      <p class="vocab-note">${U.esc(v.note || "")}</p>
      <div class="vocab-example">
        <p class="en">${U.esc(v.example || "")}</p>
        <p class="zh">${U.esc(v.exampleCn || "")}</p>
      </div>
      <div class="row vocab-actions">
        ${v.example ? U.sentenceBtn(v.example, "朗读") : ""}
        ${base
          ? `<a class="btn sm ghost" href="#/words/${encodeURIComponent(base.id)}">已在词表</a>`
          : `<button class="btn sm soft" data-action="add-note-word" data-word="${U.esc(v.word)}">加入生词</button>`}
        <button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(`${v.word} ${v.cn}\n${v.example || ""}`)}">复制</button>
      </div>
    </article>`;
  }

  function synonymHTML(groups) {
    return `<div class="synonym-grid" id="synonymGrid">${(groups || []).map((g) => `<section class="synonym-card" data-syn-group>
      <div class="synonym-head"><p class="synonym-title">${U.esc(g.title)}</p><p class="synonym-hint">${U.esc(g.hint)}</p></div>
      <div class="synonym-list">${g.items.map((x) => {
        const search = `${x.word} ${x.cn} ${x.note || ""}`.toLowerCase();
        return `<div class="synonym-item" data-syn-item data-search="${U.esc(search)}">
          <div><strong>${U.esc(x.word)}</strong><span>${U.esc(x.cn)}</span></div>
          ${x.note ? `<em>${U.esc(x.note)}</em>` : ""}
        </div>`;
      }).join("")}</div>
    </section>`).join("")}</div>`;
  }

  function confusableHTML(items) {
    return `<div class="confusable-grid">${(items || []).map((x) => `<div class="confusable-card">
      <div class="confusable-top"><strong>${U.esc(x.pair)}</strong><span>${U.esc(x.cn)}</span></div>
      <p class="confusable-diff">${U.esc(x.diff)}</p>
      <p class="confusable-example">${U.esc(x.example)}</p>
    </div>`).join("")}</div>`;
  }

  function vocabLibraryHTML() {
    const present = new Set((V.advanced || []).map((x) => x.theme));
    const themes = ["society", "tech", "education", "culture", "environment", "health", "career", "growth"].filter((t) => present.has(t));
    return `<div class="page board-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">词汇 · 词库</p>
          <h1 class="page-title">词汇库</h1>
          <p class="page-sub">单字词单独收在这里：高级词、同义替换和易混辨析。卡片上的例句可以直接搬进作文；没进复习队列的词，点“加入生词”就能开始背。</p>
        </div>
        <div class="head-actions"><a class="btn soft" href="#/words/phrases">去短语库 ${U.icon("arrow")}</a></div>
      </div>
      ${wordTabsHTML("library")}

      <div class="board-summary panel">
        <div class="board-summary-main">
          <div class="eyebrow">怎么用</div>
          <h2>先换准，再换难。</h2>
          <p>高级词不是越多越好。写作时先找一个准确的普通词，再从这里挑一个语域合适的替换；同义替换按身份和语境分组，易混辨析放在最后。</p>
        </div>
        <div class="board-stats">
          <div class="mini-stat"><strong>${(V.advanced || []).length}</strong><span>高级词</span></div>
          <div class="mini-stat"><strong>${(V.synonymGroups || []).length}</strong><span>组同义替换</span></div>
          <div class="mini-stat"><strong>${(V.confusables || []).length}</strong><span>组易混辨析</span></div>
        </div>
      </div>

      <div class="section-head" style="margin-top:24px">
        <div class="section-title">高级词 <span class="count" id="vocabCount">${(V.advanced || []).length} 个</span></div>
        <span class="tiny faint">点“加入生词”进入复习队列</span>
      </div>
      <div class="board-toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="vocabSearch" class="search" placeholder="搜英文、中文或搭配" aria-label="搜索词汇"></div>
        <div class="filter-row" id="vocabThemes">
          <button class="chip active" aria-pressed="true" data-theme="all">全部</button>
          ${themes.map((t) => `<button class="chip" aria-pressed="false" data-theme="${U.esc(t)}">${U.esc(THEME[t] || t)}</button>`).join("")}
        </div>
      </div>
      <div class="vocab-grid" id="vocabGrid">${(V.advanced || []).map(advancedCardHTML).join("")}</div>
      <div class="empty" id="vocabEmpty" hidden><div class="empty-mark">∅</div><p>没有匹配的词。换个关键词，或切回“全部”。</p></div>

      <div class="section-head" style="margin-top:30px">
        <div class="section-title">同义替换 <span class="count">${(V.synonymGroups || []).length} 组</span></div>
        <span class="tiny faint">按身份、程度和语境换词</span>
      </div>
      ${synonymHTML(V.synonymGroups)}

      <div class="section-head" style="margin-top:30px">
        <div class="section-title">易混辨析 <span class="count">${(V.confusables || []).length} 组</span></div>
        <span class="tiny faint">只记差别，不背长解释</span>
      </div>
      ${confusableHTML(V.confusables)}
    </div>`;
  }

  function phraseCardHTML(x) {
    const chunks = x.chunks || [];
    const search = `${x.en} ${x.cn} ${x.use || ""} ${chunks.join(" ")} ${x.tip || ""} ${x.example || ""} ${x.exampleCn || ""}`.toLowerCase();
    return `<article class="phrase-note-card" data-phrase-card data-search="${U.esc(search)}">
      <div class="phrase-note-top"><code>${U.esc(x.en)}</code><span class="tag plain">${U.esc(x.use || "")}</span>${x.src ? `<span class="hw-src">${U.esc(x.src)}</span>` : ""}</div>
      <div class="phrase-note-cn">${U.esc(x.cn)}</div>
      ${chunks.length ? `<div class="phrase-note-chunks"><span class="phrase-note-label">搭配</span>${chunks.map((c) => `<span class="chip">${U.esc(c)}</span>`).join("")}</div>` : ""}
      <div class="phrase-note-example"><p class="en">${U.esc(x.example || "")}</p><p class="zh">${U.esc(x.exampleCn || "")}</p></div>
      ${x.tip ? `<p class="phrase-note-tip"><strong>易错</strong>${U.esc(x.tip)}</p>` : ""}
      <div class="row phrase-note-actions">
        ${x.example ? U.sentenceBtn(x.example, "朗读") : ""}
        <button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(`${x.en} ${x.cn}\n${chunks.join("\n")}\n${x.example || ""}`)}">复制</button>
      </div>
    </article>`;
  }

  function phrasesHTML() {
    const total = phraseTotal();
    return `<div class="page board-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">词汇 · 短语</p>
          <h1 class="page-title">短语</h1>
          <p class="page-sub">6 个写作功能组，共 ${total} 条。每条给中文、2–3 个可直接套用的搭配或句框、一句易错提醒和一句能改写的例句，写作与翻译时整块调用。</p>
        </div>
        <div class="head-actions"><a class="btn soft" href="#/words">去词汇 ${U.icon("arrow")}</a></div>
      </div>
      ${wordTabsHTML("phrases")}

      <div class="board-summary panel">
        <div class="board-summary-main">
          <div class="eyebrow">怎么用</div>
          <h2>先看搭配，再套句子。</h2>
          <p>每个短语先看“搭配”里的句框，确认后面接名词还是 doing；再看“易错”，避开介词、可数不可数这类硬伤；最后用例句换掉关键词。写“应该重视”时，不要停在 attach importance to，后面补一个具体动作。</p>
        </div>
        <div class="board-stats">
          <div class="mini-stat"><strong>${total}</strong><span>条短语</span></div>
          <div class="mini-stat"><strong>${(P.groups || []).length}</strong><span>个功能组</span></div>
          <div class="mini-stat"><strong>2–3</strong><span>个搭配 / 句框</span></div>
        </div>
      </div>

      <div class="board-toolbar" style="margin-top:22px">
        <div class="search-wrap">${U.icon("search")}<input id="phraseSearch" class="search" placeholder="搜短语、搭配、易错或例句" aria-label="搜索短语"></div>
        <div class="filter-row board-jump" id="phraseGroups">
          <button class="chip active" data-phrase-group="all" aria-pressed="true">全部 <span>${total}</span></button>
          ${(P.groups || []).map((g) => `<button class="chip" data-phrase-group="${U.esc(g.id)}" aria-pressed="false">${U.esc(g.title)} <span>${(g.items || []).length}</span></button>`).join("")}
          <span class="tiny faint" id="phraseCount">${total} 条</span>
        </div>
      </div>

      ${(P.groups || []).map((g) => `<section class="phrase-group" id="ph-${U.esc(g.id)}" data-phrase-group="${U.esc(g.id)}">
        <div class="phrase-group-head">
          <div><h3>${U.esc(g.title)}</h3><p>${U.esc(g.hint)}</p></div>
          <span class="tag gold">${(g.items || []).length} 条</span>
        </div>
        <div class="phrase-note-grid">${(g.items || []).map(phraseCardHTML).join("")}</div>
      </section>`).join("")}
      <div class="empty" id="phraseEmpty" hidden><div class="empty-mark">∅</div><p>没有匹配的短语。换个关键词试试。</p></div>
    </div>`;
  }

  function bindVocab() {
    const search = document.getElementById("vocabSearch");
    const chips = Array.from(document.querySelectorAll("#vocabThemes .chip"));
    const cards = Array.from(document.querySelectorAll("[data-vocab-card]"));
    const synItems = Array.from(document.querySelectorAll("[data-syn-item]"));
    const synGroups = Array.from(document.querySelectorAll("[data-syn-group]"));
    const count = document.getElementById("vocabCount");
    const empty = document.getElementById("vocabEmpty");
    let theme = "all";
    let q = "";
    const apply = () => {
      let shown = 0;
      cards.forEach((card) => {
        const okTheme = theme === "all" || card.dataset.theme === theme;
        const okQ = !q || card.dataset.search.includes(q);
        card.hidden = !(okTheme && okQ);
        if (!card.hidden) shown += 1;
      });
      synItems.forEach((item) => { item.hidden = !!q && !item.dataset.search.includes(q); });
      synGroups.forEach((group) => { group.hidden = !Array.from(group.querySelectorAll("[data-syn-item]")).some((x) => !x.hidden); });
      if (count) count.textContent = `${shown} 个`;
      if (empty) empty.hidden = shown !== 0;
    };
    if (search) search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); apply(); });
    chips.forEach((chip) => chip.addEventListener("click", () => {
      theme = chip.dataset.theme;
      chips.forEach((c) => {
        c.classList.toggle("active", c === chip);
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      apply();
    }));
  }

  function bindPhrases() {
    const search = document.getElementById("phraseSearch");
    const cards = Array.from(document.querySelectorAll("[data-phrase-card]"));
    const groups = Array.from(document.querySelectorAll(".phrase-group[data-phrase-group]"));
    const chips = Array.from(document.querySelectorAll("#phraseGroups [data-phrase-group]"));
    const count = document.getElementById("phraseCount");
    const empty = document.getElementById("phraseEmpty");
    if (!search) return;
    let active = "all";
    const apply = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      cards.forEach((card) => {
        const section = card.closest(".phrase-group");
        const okGroup = active === "all" || (section && section.dataset.phraseGroup === active);
        const okQ = !q || card.dataset.search.includes(q);
        card.hidden = !(okGroup && okQ);
        if (!card.hidden) shown += 1;
      });
      groups.forEach((group) => { group.hidden = !Array.from(group.querySelectorAll("[data-phrase-card]")).some((x) => !x.hidden); });
      if (count) count.textContent = `${shown} 条`;
      if (empty) empty.hidden = shown !== 0;
    };
    chips.forEach((chip) => chip.addEventListener("click", () => {
      active = chip.dataset.phraseGroup || "all";
      chips.forEach((c) => {
        c.classList.toggle("active", c === chip);
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      apply();
    }));
    search.addEventListener("input", apply);
  }

  App.wordExtrasHTML = function () {
    return `<div class="word-extra-fold">
      <div class="section-head" style="margin-bottom:8px"><div class="section-title" style="font-size:16px">同义替换 <span class="count">${(V.synonymGroups || []).length} 组</span></div><span class="tiny faint">按身份、程度和语境换词</span></div>
      ${synonymHTML(V.synonymGroups)}
      <div class="section-head" style="margin:22px 0 8px"><div class="section-title" style="font-size:16px">易混辨析 <span class="count">${(V.confusables || []).length} 组</span></div><span class="tiny faint">只记差别</span></div>
      ${confusableHTML(V.confusables)}
    </div>`;
  };

  App.views.vocabLibrary = function () {
    return { html: vocabLibraryHTML(), mount: bindVocab };
  };
  App.views.phrases = function () {
    return { html: phrasesHTML(), mount: bindPhrases };
  };

  App.actions["add-note-word"] = (el) => {
    const word = el.dataset.word || "";
    const entry = (V.advanced || []).find((x) => x.word === word);
    if (!entry) return;
    const r = S.addCustomWord({
      word: entry.word,
      cn: entry.cn,
      note: entry.note || "",
      topics: entry.theme && THEME[entry.theme] ? [entry.theme] : []
    });
    U.toast(r.msg);
    if (r.ok) {
      App.rebuildWords();
      App.render();
    }
  };
})();
