/* 听力 · 同义替换速判与信号词
   一屏一题：朗读录音原文（本机语音合成）→ 三选一 → 当场看替换点。
   选项顺序每题随机，避免正确答案总在同一位置。 */
(function () {
  const U = App.util;
  const S = App.store;
  const L = window.CET6_LISTENING || { pairs: [], signals: [], moves: [], howto: [] };

  App.listenState = App.listenState || { mode: null };

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function optionsFor(item) {
    return shuffle([
      { text: item.right, ok: true, kind: "right" },
      { text: item.trap, ok: false, kind: "trap" },
      { text: item.extra, ok: false, kind: "extra" }
    ]);
  }

  function start(count) {
    const size = Math.min(count || 8, L.pairs.length);
    if (!size) { U.toast("还没有题目"); return; }
    const queue = shuffle(L.pairs).slice(0, size);
    App.listenState = {
      mode: "drill", queue, index: 0, picked: null,
      options: optionsFor(queue[0]), right: 0, wrongIds: [], start: Date.now()
    };
    if (location.hash !== "#/listening/drill") location.hash = "#/listening/drill";
    else App.render();
  }

  function statToday() {
    const st = S.statsFor(S.today());
    return Number(st.listening) || 0;
  }

  function homeHTML() {
    const total = L.pairs.length;
    const done = statToday();
    const ex = App.listeningExam ? App.listeningExam() : { ready: 0, total: 0, questions: 0, best: null, heard: 0 };
    const missed = Object.keys(App.store.state.listenIntensive || {}).reduce((n, id) =>
      n + ((App.store.state.listenIntensive[id] || {}).missed || []).length, 0);
    const mockCount = (App.store.state.listenMocks || []).length;
    return `<div class="page ls-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">听力 · 三种练法</p>
          <h1 class="page-title">听力</h1>
          <p class="page-sub">六级听力真正考的是同一句话换个说法还认得出来。三种练法按需要挑：速判练反应，精听练一句都不放过，整篇模考练考场节奏。</p>
        </div>
        <div class="head-actions">
          <a class="btn sm ghost" href="#/listening/signals">信号词与结构</a>
          <a class="btn sm ghost" href="#/today">回今日</a>
        </div>
      </div>

      <div class="ls-modes">
        <div class="ls-mode panel">
          <div class="ls-mode-head"><span class="tag green">最小单位</span><strong>同义替换速判</strong></div>
          <p class="small muted">${total} 组自写题：听一句，三选一，两个错误项是原词复现陷阱和对象错。用本机语音朗读，没有音频文件也能练。</p>
          <div class="ls-mode-actions">
            <button class="btn primary sm" data-action="ls-start" data-count="${Math.min(8, total)}">开始 8 题</button>
            <button class="btn soft sm" data-action="ls-start" data-count="${total}">一次刷完 ${total} 题</button>
          </div>
          <span class="tiny faint">今天已练 ${done} 题 · 共 ${total} 题</span>
        </div>

        <a class="ls-mode panel ${ex.ready ? "" : "is-off"}" href="${ex.ready ? "#/listening/intensive" : "#/listening/intensive"}">
          <div class="ls-mode-head"><span class="tag gold">一句一句</span><strong>逐句精听</strong></div>
          <p class="small muted">${ex.ready ? ex.ready : 0} / ${ex.total} 篇有真人语速音频：单句循环、放慢、听写后逐词标出漏写和多余。</p>
          <div class="ls-mode-actions"><span class="btn sm soft">进入精听 →</span></div>
          <span class="tiny faint">${ex.ready ? `已精听 ${ex.heard} 句${missed ? ` · 生疏句 ${missed}` : ""}` : "音频还没生成，先在电脑上跑构建脚本"}</span>
        </a>

        <a class="ls-mode panel ${ex.ready ? "" : "is-off"}" href="#/listening/mock">
          <div class="ls-mode-head"><span class="tag plain">考场节奏</span><strong>整篇模考</strong></div>
          <p class="small muted">${ex.questions} 题一整套：长对话、听力篇章、讲座三档，每篇只播一遍，播时不给原文。</p>
          <div class="ls-mode-actions"><span class="btn sm soft">开始这一套 →</span></div>
          <span class="tiny faint">${ex.best ? `最好报告分 ${ex.best.reported} · ${ex.best.date}` : mockCount ? `已做 ${mockCount} 次` : "还没做过"}</span>
        </a>
      </div>

      <div class="ls-how panel">
        <div class="section-title">做题动作</div>
        <ol class="ls-how-list">${(L.howto || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ol>
      </div>
    </div>`;
  }

  function drillHTML() {
    const s = App.listenState;
    if (!s || s.mode !== "drill" || !s.queue) return homeHTML();
    if (s.index >= s.queue.length) {
      const pct = Math.round((s.right / s.queue.length) * 100);
      const mins = U.minutesLabel(Date.now() - s.start);
      return `<div class="page ls-page">
        <div class="page-head"><div><p class="eyebrow">本组完成</p><h1 class="page-title">这一组做完了</h1></div>
          <div class="head-actions"><a class="btn sm ghost" href="#/listening">回听力</a></div></div>
        <div class="ls-done panel">
          <div class="ls-done-num"><strong>${s.right}</strong><span>/ ${s.queue.length}</span><em>${pct}%</em></div>
          <p class="small muted">用时 ${mins} 分钟。错的那 ${s.wrongIds.length} 题建议当场重看替换点，比再刷十题有用。</p>
          <div class="row">
            ${s.wrongIds.length ? `<button class="btn primary sm" data-action="ls-retry">重练错的 ${s.wrongIds.length} 题</button>` : ""}
            <button class="btn soft sm" data-action="ls-start" data-count="8">再来一组</button>
            <a class="btn ghost sm" href="#/listening/signals">看信号词</a>
          </div>
        </div>
        ${s.wrongIds.length ? `<div class="ls-review panel">
          <div class="section-title">刚才错的</div>
          ${s.wrongIds.map((id) => {
            const it = L.pairs.find((x) => x.id === id);
            return it ? `<div class="ls-review-item">
              <p class="en">${U.esc(it.audio)}</p>
              <p class="right-line"><strong>正确改写</strong>${U.esc(it.right)}</p>
              <p class="tiny faint">${U.esc(it.note)}</p>
            </div>` : "";
          }).join("")}
        </div>` : ""}
      </div>`;
    }

    const item = s.queue[s.index];
    const picked = s.picked;
    const answered = picked !== null;
    return `<div class="page ls-page">
      <div class="page-head">
        <div><p class="eyebrow">第 ${s.index + 1} / ${s.queue.length} 题</p><h1 class="page-title">听一句，选同义项</h1></div>
        <div class="head-actions"><button class="btn sm ghost" data-action="ls-quit">退出这一组</button></div>
      </div>
      <div class="ls-card panel">
        <div class="ls-card-top">
          <span class="tag gold">${U.esc(item.scene)}</span>
          <span class="tiny faint">已答对 ${s.right}</span>
        </div>
        <div class="ls-audio">
          ${U.sentenceBtn(item.audio, "朗读原句")}
          ${U.sentenceBtn(item.audio, "慢速再读")}
          <span class="tiny faint ls-audio-hint">${answered ? "" : "先听，再选；听完整句再判断。"}</span>
        </div>
        <div class="ls-opts">
          ${s.options.map((o, i) => {
            let cls = "ls-opt";
            if (answered) {
              if (o.ok) cls += " is-right";
              else if (picked === i) cls += " is-wrong";
              else cls += " is-dim";
            }
            return `<button class="${cls}" data-action="ls-pick" data-i="${i}" ${answered ? "disabled" : ""}>
              <span class="ls-opt-key">${"ABC"[i]}</span>
              <span class="ls-opt-text">${U.esc(o.text)}</span>
              ${answered && o.ok ? '<span class="tag green">正确改写</span>' : ""}
              ${answered && !o.ok && picked === i ? `<span class="tag danger">${o.kind === "trap" ? "原词复现陷阱" : "对象错了"}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
        ${answered ? `<div class="ls-explain">
          <p class="ls-explain-audio"><strong>录音原文</strong>${U.esc(item.audio)}</p>
          <p class="ls-explain-note">${U.esc(item.note)}</p>
          <div class="row"><button class="btn primary sm" data-action="ls-next">${s.index + 1 >= s.queue.length ? "看结果" : "下一题"}</button></div>
        </div>` : ""}
      </div>
    </div>`;
  }

  function signalsHTML() {
    return `<div class="page ls-page">
      <div class="page-head">
        <div><p class="eyebrow">听力 · 信号词</p><h1 class="page-title">信号词与结构</h1>
        <p class="page-sub">听到什么，就该预期什么。这份清单和上面的速判题配套：做题时卡在哪个信号词，回来查对应那一行。</p></div>
        <div class="head-actions"><a class="btn sm ghost" href="#/listening">去速判</a></div>
      </div>
      <div class="ls-signals">
        ${L.signals.map((g) => `<div class="ls-signal panel">
          <div class="ls-signal-head"><strong>${U.esc(g.group)}</strong></div>
          <div class="ls-signal-words">${g.words.map((w) => `<code>${U.esc(w)}</code>`).join("")}</div>
          <p class="tiny faint">${U.esc(g.expect)}</p>
        </div>`).join("")}
      </div>
      <div class="ls-moves panel">
        <div class="section-title">篇章结构与做题动作</div>
        <div class="ls-move-list">${L.moves.map((m) => `<div class="ls-move">
          <span class="ls-move-when">${U.esc(m.when)}</span>
          <div><p class="ls-move-what">${U.esc(m.what)}</p><p class="tiny faint ls-move-act">${U.esc(m.act)}</p></div>
        </div>`).join("")}</div>
      </div>
    </div>`;
  }

  App.views.listening = function () {
    return { html: homeHTML() };
  };
  App.views.listeningDrill = function () {
    return { html: drillHTML() };
  };
  App.views.listeningSignals = function () {
    return { html: signalsHTML() };
  };

  function finishSession() {
    const st = S.ensureStat(S.today());
    const s = App.listenState;
    st.listening = (Number(st.listening) || 0) + s.queue.length;
    S.save();
  }

  App.actions["ls-start"] = (el) => start(Number(el && el.dataset && el.dataset.count) || 8);
  App.actions["ls-quit"] = () => {
    App.listenState = { mode: null };
    location.hash = "#/listening";
  };
  App.actions["ls-pick"] = (el) => {
    const s = App.listenState;
    if (!s || s.mode !== "drill" || s.picked !== null) return;
    const i = Number(el.dataset.i);
    const item = s.queue[s.index];
    const opt = s.options[i];
    s.picked = i;
    if (opt.ok) s.right += 1;
    else if (s.wrongIds.indexOf(item.id) < 0) s.wrongIds.push(item.id);
    App.render();
  };
  App.actions["ls-next"] = () => {
    const s = App.listenState;
    if (!s) return;
    s.index += 1;
    s.picked = null;
    if (s.index >= s.queue.length) finishSession();
    else s.options = optionsFor(s.queue[s.index]);
    App.render();
  };
  App.actions["ls-retry"] = () => {
    const s = App.listenState;
    if (!s || !s.wrongIds.length) return;
    const queue = s.wrongIds.map((id) => L.pairs.find((x) => x.id === id)).filter(Boolean);
    App.listenState = {
      mode: "drill", queue, index: 0, picked: null, options: optionsFor(queue[0]),
      right: 0, wrongIds: [], start: Date.now()
    };
    App.render();
  };

  /* 给今日页和复习板用的入口数据 */
  App.listeningStats = function () {
    return { total: L.pairs.length, today: statToday() };
  };
})();
