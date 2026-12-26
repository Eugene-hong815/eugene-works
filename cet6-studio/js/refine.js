/* =========================================================================
   refine.js · UI 增强层（defer，最后加载）
   -------------------------------------------------------------------------
   依据：docs/02-ux-spec.md §10（op-1 … op-12）
   铁律：
     · App.render() 每次都是 app.innerHTML = html，所以本层必须可重入：
       收敛条件写在 page.dataset.rfxReady 上（不是 setTimeout 计数）。
     · 自己插节点会再触发一次 mutation；第二次必须走空转路径。
     · 不改任何 data-action 的语义、不 clone chip、不给行加 tabindex。
     · 不在 enhance 里调 App.render()（自触发死循环）。
   ========================================================================= */
(() => {
  "use strict";

  /* 控制台错误留痕：交付验证时 --eval="JSON.stringify(window.__errors)" 直接读 */
  window.__errors = window.__errors || [];
  window.addEventListener("error", (e) => {
    window.__errors.push(String((e && e.message) || e));
  });

  const doc = document;
  const MQ_NARROW = window.matchMedia("(max-width: 680px)");
  const MQ_TOUCH = window.matchMedia("(hover: none)");
  const MQ_REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 展开状态跨渲染保持：点一个 chip 会整页重渲染，若每次都回到收起态，
     用户就没法连着选第二个条件。这是交互连续性，不是业务状态。 */
  let panelOpen = false;

  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>';

  /* ---------------------------------------------------------------- utils */
  const label = (btn) => (btn.textContent || "").replace(/\s+/g, " ").trim();
  /* 「高频 940」→「高频」：不另写一份标签表，避免与模板文案漂移（02 §2.2） */
  const bare = (btn) => label(btn).replace(/\s*\d+$/, "").trim();

  function stateKey(st) {
    return JSON.stringify([
      st.page || 0, st.letter || "all", st.band || "all", st.tier || "all",
      st.exam ? 1 : 0, st.cet || "all", st.grade || "all"
    ]);
  }

  /* ============================================================ 词汇页 */
  function enhanceWords(page) {
    if (page.dataset.rfxReady) return;          /* op-1 · 收敛（语义 = 本轮已处理） */
    page.dataset.rfxBusy = "1";
    try {
      buildFilterbar(page);                     /* op-2 · op-3 · op-4 · op-5 · op-6 */
      decorateLetters(page);
      decorateRows(page);
      decorateSkipLink(page);
      syncPanel(page);                          /* op-7 */
      syncTabsEdge(page);                       /* op-8 */
      syncLettersEdge(page);
      syncTabsActiveOnce(page);
      moveHiddenCopy(page);                     /* op-13 · 最后一步，搬走被折叠的两段文案 */
      restoreListScroll(page);                  /* op-9 */
    } catch (err) {
      console.error("[refine.words]", err);
      window.__errors.push(String(err && err.message ? err.message : err));
    } finally {
      delete page.dataset.rfxBusy;
      page.dataset.rfxReady = "1";              /* 必须在 op-13 之后才置位 */
    }
  }

  /* op-2 · op-3 · op-4 · op-5 */
  function buildFilterbar(page) {
    if (page.querySelector(":scope > .rfx-filterbar")) return;   /* 幂等 */

    const toolbar = page.querySelector(".full-word-toolbar");
    const bandRow = page.querySelector(".full-band-row");
    if (!toolbar || !bandRow) return;

    const gradeRow = page.querySelector(".full-grade-row");
    const glossRow = page.querySelector(".full-letter-row.gloss-row");
    const daily = page.querySelector(".full-daily");

    /* op-3 · 从词频行拆出「真题频度 3 + 站内材料」成独立组。
       只移动节点，不 clone：两份 active 状态必然漂移。 */
    let tierGroup = bandRow.querySelector(".rfx-group-tier");
    if (!tierGroup) {
      tierGroup = doc.createElement("div");
      tierGroup.className = "rfx-group-tier";
      tierGroup.setAttribute("role", "group");
      tierGroup.setAttribute("aria-label", "按真题频度筛选");
      const tierLabel = bandRow.querySelector(".exam-tier-label");
      if (tierLabel) tierGroup.appendChild(tierLabel);
      bandRow.querySelectorAll('[data-action="full-exam-tier"]').forEach((el) => tierGroup.appendChild(el));
      const examBtn = bandRow.querySelector('[data-action="full-exam-filter"]');
      if (examBtn) tierGroup.appendChild(examBtn);
      /* 「六级新增」（full-cet-filter）留在词频行，是最后一个孩子，
         所以上面的摘取不会影响它 */
      bandRow.appendChild(tierGroup);
    }

    /* 焦点保护：移动工具栏会 reparent #fullWordSearch，浏览器会让它失焦，
       而 fullWords.mount() 只在渲染时 focus 一次 —— 不处理的话用户打一个字
       就掉焦点，搜索直接不可用（02 §10.2 末尾）。 */
    const input = toolbar.querySelector("#fullWordSearch");
    const wasFocused = !!input && doc.activeElement === input;
    let caret = null;
    if (wasFocused) {
      try { caret = [input.selectionStart, input.selectionEnd]; } catch (e) { caret = null; }
    }

    const bar = doc.createElement("div");
    bar.className = "rfx-filterbar";
    bar.dataset.open = panelOpen ? "true" : "false";

    const panel = doc.createElement("div");
    panel.id = "rfx-filter-panel";
    panel.className = "rfx-panel";

    /* 顺序：工具栏（搜索上移）→ 摘要 → 面板（词频 / 真题 / 记忆档 / 释义） */
    bar.appendChild(toolbar);
    bar.appendChild(buildSummary());
    panel.appendChild(bandRow);
    panel.appendChild(tierGroup);
    if (gradeRow) panel.appendChild(gradeRow);
    if (glossRow) panel.appendChild(glossRow);
    bar.appendChild(panel);

    /* 插到 .full-daily 之后、词频行原位置（字母行仍留在 bar 之后） */
    if (daily && daily.parentNode === page) daily.after(bar);
    else page.insertBefore(bar, page.firstChild);

    /* op-4 · 「更多筛选」触发器 */
    const more = doc.createElement("button");
    more.type = "button";
    more.className = "rfx-more";
    more.setAttribute("aria-expanded", "false");
    more.setAttribute("aria-controls", "rfx-filter-panel");
    more.innerHTML = ICON
      + '<span class="rfx-more-label">更多筛选</span>'
      + '<span class="rfx-more-n" hidden></span>';
    toolbar.appendChild(more);

    more.addEventListener("click", () => {
      const open = bar.dataset.open !== "true";
      setOpen(bar, open);
      /* 规则 3：焦点留在触发器上（不抢焦点、不 scroll） */
      more.focus({ preventScroll: true });
    });
    /* 面板内 Esc 收起，焦点回触发器 */
    bar.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || bar.dataset.open !== "true") return;
      if (!panel.contains(doc.activeElement)) return;
      setOpen(bar, false);
      more.focus({ preventScroll: true });
      e.stopPropagation();
    });

    /* op-6 · 清除：只写视图状态 + 一次 render，不碰 store / 数据层 */
    const clear = bar.querySelector(".rfx-clear");
    if (clear) {
      clear.addEventListener("click", () => {
        const st = window.App && window.App.fullWordState;
        if (!st) return;
        st.band = "all"; st.tier = "all"; st.grade = "all"; st.letter = "all";
        st.exam = false; st.cet = "all"; st.page = 0;
        window.App.render();
      });
    }

    /* 焦点还原（必须在节点移动之后） */
    if (wasFocused && input) {
      try {
        input.focus({ preventScroll: true });
        if (caret) input.setSelectionRange(caret[0], caret[1]);
      } catch (e) { /* 忽略 */ }
    }
  }

  function buildSummary() {
    const wrap = doc.createElement("div");
    wrap.className = "rfx-summary";
    wrap.dataset.active = "false";

    const text = doc.createElement("span");
    text.className = "rfx-summary-text";
    /* op-8.3 · 结果数容器即播报源，文本与摘要同一句 */
    text.setAttribute("role", "status");
    text.setAttribute("aria-live", "polite");
    text.setAttribute("aria-atomic", "true");

    const clear = doc.createElement("button");
    clear.type = "button";
    clear.className = "rfx-clear";
    clear.textContent = "清除";

    wrap.appendChild(text);
    wrap.appendChild(clear);
    return wrap;
  }

  /* op-7 · 写 data-open / aria-expanded / 计数 / 摘要（纯属性写入，天然幂等） */
  function syncPanel(page) {
    const bar = page.querySelector(".rfx-filterbar");
    if (!bar) return;
    const panel = bar.querySelector(".rfx-panel");
    const more = bar.querySelector(".rfx-more");
    const summary = bar.querySelector(".rfx-summary");

    bar.dataset.open = panelOpen ? "true" : "false";
    if (more) more.setAttribute("aria-expanded", panelOpen ? "true" : "false");

    /* 徽标 = "现在有几条生效的筛选被藏在面板里"。
       排除「全部 xxx」这类复位 chip（它是"没有筛选"，不是"藏了筛选")。 */
    if (more) {
      const badge = more.querySelector(".rfx-more-n");
      let hidden = 0;
      if (panel) {
        panel.querySelectorAll(".chip.active").forEach((c) => {
          if (c.offsetParent) return;
          if (/^全部/.test(label(c))) return;
          hidden += 1;
        });
      }
      if (badge) {
        badge.textContent = String(hidden);
        badge.hidden = hidden === 0;
      }
    }

    if (summary) {
      const parts = summaryParts(page);
      const txt = summary.querySelector(".rfx-summary-text");
      if (txt && txt.textContent !== parts.text) txt.textContent = parts.text;
      summary.dataset.active = parts.active ? "true" : "false";
    }
  }

  /* 文案顺序（02 §2.2）：字母 → 词频 → 真题档 → 站内材料 → 六级新增 → 记忆档 → 结果数。
     标签一律从对应的 .chip.active 上读（去掉尾部数字），不另写标签表。 */
  function summaryParts(page) {
    const st = (window.App && window.App.fullWordState) || {};
    const parts = [];
    if (st.letter && st.letter !== "all") parts.push("以 " + String(st.letter).toUpperCase() + " 开头");

    const bandBtn = page.querySelector('[data-action="full-band"].chip.active');
    if (bandBtn && !/^全部/.test(label(bandBtn))) parts.push(bare(bandBtn));

    const tierBtn = page.querySelector('[data-action="full-exam-tier"].chip.active');
    if (tierBtn && !/^全部/.test(label(tierBtn))) parts.push(bare(tierBtn));

    const examBtn = page.querySelector('[data-action="full-exam-filter"].chip.active');
    if (examBtn) parts.push(bare(examBtn));

    const cetBtn = page.querySelector('[data-action="full-cet-filter"].chip.active');
    if (cetBtn) parts.push(bare(cetBtn));

    const gradeBtn = page.querySelector('[data-action="full-grade-filter"].chip.active');
    if (gradeBtn && !/^全部/.test(label(gradeBtn))) parts.push(bare(gradeBtn));

    /* 结果数：直接读工具栏里那一份，保持单一数据源 */
    const counter = page.querySelector(".full-word-toolbar > .tiny");
    const count = counter ? label(counter) : "";
    if (count) parts.push(count);

    return { text: parts.join(" · "), active: parts.length > 1 };
  }

  function setOpen(bar, open) {
    panelOpen = !!open;
    const list = doc.querySelector(".full-word-list");
    const before = list ? list.getBoundingClientRect().top : 0;

    bar.dataset.open = open ? "true" : "false";
    const more = bar.querySelector(".rfx-more");
    if (more) more.setAttribute("aria-expanded", open ? "true" : "false");

    /* 规则 2 · 不跳回顶部：展开前后不做任何 scrollTo。
       原生 scroll anchoring 会先做一次校正，这里只在"用户已经滑进列表、
       列表顶已经越过视口上沿"时补一次残余偏差（放在 rAF 后，避免双倍补偿）。
       否则（页面还在顶部、列表只是刚好露在下半屏）一律不动。 */
    if (!list || before >= 0) return;
    requestAnimationFrame(() => {
      const after = list.getBoundingClientRect().top;
      const delta = after - before;
      if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: "auto" });
    });
  }

  /* -------------------------------------------------- op-13 · 被折叠的文案
     `.page-sub` 被 clamp 到 2 行、`.full-daily-copy p` 被隐藏，这两段里有
     "会被藏掉就真丢信息"的句子（"熟悉词以后跳过"、"1308 个词已复核…"）。
     把它们搬进面板末尾的 .rfx-note：收起时零高度，展开时可读。
     全部运行时从 DOM 读原文，不复制硬编码文案（模板改文案这里跟着变）。
     所在节点每轮 render 都重建，所以本函数每轮都要跑；
     `.page-sub` 里「。」的数量必须恒为 1 —— 这是"搬迁成功"的判别式。 */
  function moveHiddenCopy(page) {
    const panel = page.querySelector("#rfx-filter-panel");
    if (!panel || panel.querySelector(".rfx-note")) return;

    const note = doc.createElement("div");
    note.className = "rfx-note";

    /* ① 每日记忆卡的说明段 */
    const gradeSrc = page.querySelector(".full-daily-copy p");
    if (gradeSrc) {
      const t = (gradeSrc.textContent || "").replace(/\s+/g, " ").trim();
      if (t) {
        const line = doc.createElement("span");
        line.className = "rfx-note-grade";
        line.textContent = t;
        note.appendChild(line);
      }
      /* 文本已搬走，原节点删掉（CSS 也隐藏了它，双保险） */
      gradeSrc.remove();
    }

    /* ② 页面导语：第 1 句留下，其余搬走 */
    const sub = page.querySelector(".page-sub");
    if (sub) {
      const raw = (sub.textContent || "").replace(/\s+/g, " ").trim();
      const idx = raw.indexOf("。");
      if (idx > -1 && idx < raw.length - 1) {
        const head = raw.slice(0, idx + 1);
        const tail = raw.slice(idx + 1).trim();
        if (tail) {
          sub.textContent = head;
          const line = doc.createElement("span");
          line.className = "rfx-note-tail";
          line.textContent = tail;
          note.appendChild(line);
        }
      }
    }

    if (note.childNodes.length) panel.appendChild(note);
  }

  /* -------------------------------------------------- 字母条 / 行 / 跳转 */

  function decorateLetters(page) {
    const rows = page.querySelectorAll(".full-letter-row");
    rows.forEach((row) => {
      if (row.classList.contains("gloss-row")) return;
      if (!row.classList.contains("rfx-letters")) row.classList.add("rfx-letters");
      if (!row.getAttribute("role")) {
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", "按字母筛选");
      }
    });
    /* 分组语义（02 §8.3.4）：只在无 role 时加，幂等 */
    page.querySelectorAll(".rfx-panel > .full-band-row, .rfx-panel > .full-grade-row, .rfx-panel > .full-letter-row.gloss-row")
      .forEach((row) => { if (!row.getAttribute("role")) row.setAttribute("role", "group"); });
  }

  function decorateRows(page) {
    const list = page.querySelector(".full-word-list");
    if (list && !list.getAttribute("role")) list.setAttribute("role", "list");

    list && list.querySelectorAll(".full-word-row").forEach((row) => {
      if (row.getAttribute("role") !== "listitem") row.setAttribute("role", "listitem");

      const word = row.dataset.w || "";
      const audio = row.querySelector(".audio-pill");
      if (audio) {
        const want = word ? "朗读 " + word : "朗读";
        /* 只在模板文案原样时覆写（幂等） */
        if (audio.getAttribute("aria-label") === "听") audio.setAttribute("aria-label", want);
        /* 桌面：整行热区等价于点「听」，所以行上给出同一句承诺 */
        if (!MQ_TOUCH.matches && !row.getAttribute("title")) row.setAttribute("title", want);
      }

      const collect = row.querySelector(".collect-pill");
      if (collect) {
        const on = collect.classList.contains("is-done") ? "true" : "false";
        if (collect.getAttribute("aria-pressed") !== on) collect.setAttribute("aria-pressed", on);
      }
    });
  }

  function decorateSkipLink(page) {
    const list = page.querySelector(".full-word-list");
    if (!list) return;
    const target = page.querySelector(".full-word-pager") || page.querySelector(".empty");
    if (!target) return;

    if (!target.id) target.id = "rfx-after-list";
    if (!target.getAttribute("tabindex")) target.setAttribute("tabindex", "-1");

    if (page.querySelector(".rfx-skip")) return;      /* 幂等 */
    const a = doc.createElement("a");
    a.className = "skip-link rfx-skip";
    a.href = "#rfx-after-list";
    a.textContent = "跳过词表，到分页器";
    list.parentNode.insertBefore(a, list);
  }

  /* ------------------------------------------------------------- tabs  */

  function tabsEdge(tabs) {
    const max = tabs.scrollWidth - tabs.clientWidth;
    if (max <= 1) return "none";
    const x = tabs.scrollLeft;
    if (x <= 1) return "end";
    if (x >= max - 1) return "start";
    return "both";
  }

  function syncTabsEdge(page) {
    const tabs = page.querySelector(".word-tabs");
    if (!tabs) return;
    const apply = () => {
      const edge = tabsEdge(tabs);
      if (tabs.dataset.rfxEdge !== edge) {
        tabs.dataset.rfxEdge = edge;
        if (edge === "none") delete tabs.dataset.edge;
        else tabs.dataset.edge = edge;
      }
    };
    apply();
    if (tabs.dataset.rfxBound) return;
    tabs.dataset.rfxBound = "1";
    tabs.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply, { passive: true });
  }

  /* 字母条同理：27 项在 390 下必然横向溢出，末端要能看出"还能滑" */
  function syncLettersEdge(page) {
    const row = page.querySelector(".full-letter-row.rfx-letters");
    if (!row) return;
    const apply = () => {
      const edge = tabsEdge(row);
      if (row.dataset.rfxEdge !== edge) {
        row.dataset.rfxEdge = edge;
        if (edge === "none") delete row.dataset.edge;
        else row.dataset.edge = edge;
      }
    };
    apply();
    if (row.dataset.rfxBound) return;
    row.dataset.rfxBound = "1";
    row.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply, { passive: true });
  }

  /* 当前项必须能被滚进视野（block:"nearest" 是硬约束，否则整页纵向跳一下）。
     #app 每次渲染都重建，所以用模块级变量记住"已经处理过的 active 项"，
     避免每敲一个字都重新平滑滚动一次。 */
  let lastTabsActive = null;
  function syncTabsActiveOnce(page) {
    const tabs = page.querySelector(".word-tabs");
    if (!tabs) return;
    const a = tabs.querySelector("a.active");
    const href = a ? a.getAttribute("href") : "";
    if (href && href === lastTabsActive) return;
    lastTabsActive = href;
    if (!a || tabs.scrollWidth <= tabs.clientWidth + 1) return;
    a.scrollIntoView({
      block: "nearest", inline: "center",
      behavior: MQ_REDUCE.matches ? "auto" : "smooth"
    });
  }

  /* 当前字母居中也同样处理（换字母后必须能看见"当前是 B"） */
  function centerActiveLetter(page) {
    const row = page.querySelector(".full-letter-row.rfx-letters");
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    const a = row.querySelector(".chip.active");
    if (!a) return;
    a.scrollIntoView({
      block: "nearest", inline: "center",
      behavior: MQ_REDUCE.matches ? "auto" : "smooth"
    });
  }

  /* op-9 · 换字母 / 换页 / 换筛选项后把列表顶滚进视野；搜索（q）变化不滚。
     状态快照放模块级（#app 内容每次渲染都重建，挂在 page.dataset 上每次都是空）。 */
  let lastStateKey = null;
  function restoreListScroll(page) {
    const key = stateKey((window.App && window.App.fullWordState) || {});
    const prev = lastStateKey;
    lastStateKey = key;

    centerActiveLetter(page);
    if (!prev || prev === key) return;

    const list = page.querySelector(".full-word-list");
    if (!list) return;
    const rect = list.getBoundingClientRect();
    /* 只有"列表已经在视口上沿之上"才回滚 —— 用户正处在列表里 */
    if (rect.top >= 0) return;

    const row = page.querySelector(".full-letter-row.rfx-letters");
    const barH = row ? Math.round(row.getBoundingClientRect().height) : 44;
    /* offset = 粘性顶栏(57) + 字母条高 + 余量 8（02 §4 / §10.2 op-9）。
       粘性 top 从 computed style 读，不硬编码：≤680 时 row.top = var(--mtop-h) = 57，
       681 以上不粘性，offset 只剩字母条 + 8 */
    const stickyTop = row && getComputedStyle(row).position === "sticky"
      ? (parseFloat(getComputedStyle(row).top) || 0)
      : 0;
    const y = window.scrollY + rect.top - (stickyTop + barH + 8);
    window.scrollTo({ top: Math.max(0, y), behavior: MQ_REDUCE.matches ? "auto" : "smooth" });
  }

  /* ============================================================ 复习页 */
  function enhanceReview(grid) {
    if (grid.dataset.rfxReady) return;
    let total = null;
    try {
      total = window.App && window.App.reviewCounts ? window.App.reviewCounts().total : null;
    } catch (e) { total = null; }

    if (total === 0 && !grid.classList.contains("rfx-empty")) {
      grid.classList.add("rfx-empty");
      const first = grid.querySelector(".review-card");
      if (first && !grid.querySelector(".rfx-empty-note")) {
        const note = doc.createElement("p");
        note.className = "rfx-empty-note";
        note.innerHTML = "<strong>还没有要复习的词。</strong>先过一组每日记忆，标成「模糊 / 不认识」的词会自动进这里。";
        first.after(note);
      }
    }

    /* 掌握曲线：模板在 hasData=false 时本来就不渲染 plot，只剩一行 head，
       02 §6 要的「折叠为一行」已经成立 —— 这里不再插第二句，避免重复。 */
    grid.dataset.rfxReady = "1";
  }

  /* ============================================================ 触屏拦截
     02 §5.1：整行热区只在 (hover: hover) and (pointer: fine) 生效。
     触屏（或无 hover / 窄屏）在 capture 阶段拦掉行点击，不让它冒到
     document 上的 [data-action] 委托（app.js:790，冒泡阶段）。
     不用 stopImmediatePropagation：不影响其他逻辑。
     ------------------------------------------------------------------- */
  const TOUCH_ROW_BLOCK = (e) => {
    if (!MQ_TOUCH.matches && !MQ_NARROW.matches) return;
    const t = e.target;
    if (!t || !t.closest) return;
    const row = t.closest(".full-word-row");
    if (!row) return;
    /* 行内两个真实按钮的点击照常走 —— 只拦"点在行空白处" */
    if (t.closest("button, a, input, label, select, textarea")) return;
    e.stopPropagation();
    e.preventDefault();
  };
  doc.addEventListener("click", TOUCH_ROW_BLOCK, true);

  /* ============================================================ 调度
     合帧收敛：MO 回调里只排一次队，rAF 在绘制前跑，所以不会出现
     "先退回 5 行筛选再变回来"的闪烁。
     但 rAF 在隐藏标签页里会被暂停（Chrome：visibilityState === "hidden" 时
     不派发 rAF）。只挂 rAF 的话，后台标签页里点一次筛选 → 队列永远卡在
     queued=true → 之后整层静默失效（不报错，页面看起来只是"变回原样"）。
     所以再挂一个 setTimeout 兜底：谁先到谁执行，另一个空转。 */
  let queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    let done = false;
    const flush = () => {
      if (done) return;
      done = true;
      queued = false;
      run();
    };
    requestAnimationFrame(flush);
    setTimeout(flush, 90);
  }

  function run() {
    const app = doc.getElementById("app");
    if (!app) return;

    const page = app.querySelector(".page.full-words-page");
    if (page && !page.dataset.rfxBusy) enhanceWords(page);

    const grid = app.querySelector(".review-grid");
    if (grid) enhanceReview(grid);
  }

  /* mount：DOM 已由 defer 保证解析完成 */
  const boot = () => {
    run();
    const app = doc.getElementById("app");
    if (!app) return;
    if (app.dataset.rfxObserved) return;
    app.dataset.rfxObserved = "1";
    new MutationObserver(queue).observe(app, { childList: true });
    window.addEventListener("resize", queue, { passive: true });
    /* 从后台切回来时补一次：rAF 恢复前的最后一帧可能没跑到 */
    doc.addEventListener("visibilitychange", () => { if (!doc.hidden) queue(); });
  };

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.__rfx = { patched: true, version: 1, run, queue };
})();
