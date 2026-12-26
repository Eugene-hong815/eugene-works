/* 听力 · 逐句精听与整篇模考
 *
 * 音频是整篇一个文件，句级定位靠 data/listening-audio.js 里的时间表 seek，
 * 不额外存几十个小文件。时间表由 scripts/build_listening_audio.py 实测生成，
 * 构建时按大纲 140–160 wpm 卡过语速。
 */
(function () {
  const U = App.util;
  const S = App.store;
  const EX = window.CET6_LISTENING_EXAM || { passages: [], meta: {} };
  const AU = window.CET6_LISTENING_AUDIO || { passages: [] };

  const byId = {};
  EX.passages.forEach((p) => { byId[p.id] = p; });
  const audio = {};
  AU.passages.forEach((r) => { audio[r.id] = r; });

  const SECTION = { conv: "长对话", passage: "听力篇章", talk: "讲座/讲话" };
  function weight(sec) { return (EX.meta.scoring || {})[sec] || 1; }
  function words(pid) {
    const p = byId[pid];
    return p ? p.lines.map((l) => l.en).join(" ") : "";
  }
  /* 一篇能不能用：语料、音频、句数三者对齐 */
  function ready(pid) {
    const p = byId[pid];
    const a = audio[pid];
    return !!(p && a && Array.isArray(a.clips) && a.clips.length === p.lines.length);
  }
  const usable = EX.passages.filter((p) => ready(p.id));

  /* ---------- 播放器 ---------- */
  const el = new Audio();
  let tick = null;

  function range(pid, i) {
    const c = audio[pid] && audio[pid].clips[i];
    return c ? { start: c.start, end: c.start + c.dur } : null;
  }

  function stopPlay() {
    if (tick) { el.removeEventListener("timeupdate", tick); tick = null; }
    try { el.pause(); } catch (e) {}
  }

  function play(pid, i, opts) {
    const o = opts || {};
    const r = range(pid, i);
    const src = audio[pid].file;
    if (el.src.indexOf(src) < 0) { el.src = src; el.load(); }
    stopPlay();
    el.playbackRate = o.rate || 1;
    let armed = false;
    const seek = () => {
      if (armed) return;
      armed = true;
      el.removeEventListener("seeked", seek);
      el.play().catch(() => { App.toast("音频没加载好，稍后再试"); });
    };
    const onTime = () => {
      if (!armed || el.currentTime < r.start - 0.05) return;
      if (el.currentTime >= r.end - 0.02) {
        if (o.loop) { el.currentTime = r.start; }
        else { stopPlay(); if (o.onEnd) o.onEnd(); }
      }
    };
    tick = onTime;
    el.addEventListener("seeked", seek);
    el.addEventListener("timeupdate", onTime);
    const start = () => { el.currentTime = r.start; };
    if (el.readyState >= 1) start();
    else el.addEventListener("loadedmetadata", start, { once: true });
  }

  /* ---------- 听写比对 ---------- */
  function tokens(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
  }

  function diffWords(orig, typed) {
    const a = tokens(orig);
    const b = tokens(typed);
    const n = a.length;
    const m = b.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { out.push({ t: a[i], k: "ok" }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ t: a[i], k: "miss" }); i++; }
      else { out.push({ t: b[j], k: "extra" }); j++; }
    }
    while (i < n) out.push({ t: a[i++], k: "miss" });
    while (j < m) out.push({ t: b[j++], k: "extra" });
    return out;
  }

  function accuracy(orig, typed) {
    const a = tokens(orig);
    if (!a.length) return 100;
    const ok = diffWords(orig, typed).filter((x) => x.k === "ok").length;
    return Math.round((ok / a.length) * 100);
  }

  /* ---------- 精听状态 ---------- */
  App.intensive = App.intensive || { pid: null, idx: 0, loop: false, rate: 1, showCn: false, checked: {} };
  function ensureIntensive(pid) {
    const st = App.intensive;
    if (st.pid !== pid) {
      st.pid = pid; st.idx = 0; st.loop = false; st.showCn = false; st.checked = {};
      st.rate = Number(S.state.settings.listenRate) || 1;
    }
    return st;
  }

  function intensiveListHTML() {
    const rows = EX.passages.map((p) => {
      const ok = ready(p.id);
      const prog = ok ? (S.state.listenIntensive[p.id] || {}) : {};
      const total = p.lines.length;
      const heard = (prog.heard || []).length;
      const missed = (prog.missed || []).length;
      const a = audio[p.id];
      return `<a class="le-item panel ${ok ? "" : "is-off"}" href="${ok ? "#/listening/intensive/" + p.id : "#/listening/intensive"}">
        <div class="le-item-top"><span class="tag ${p.section === "talk" ? "gold" : "green"}">${SECTION[p.section]}</span>
          <strong>${U.esc(p.title)}</strong>
          ${ok ? `<span class="tiny faint">${a.words} 词 · ${Math.round(a.seconds / 60 * 10) / 10} 分钟 · ${a.wpm} wpm</span>` : '<span class="tag danger">音频未生成</span>'}</div>
        <p class="small muted">${U.esc(p.scene)} · ${total} 句 · ${p.questions.length} 题</p>
        ${ok ? `<div class="le-bar"><span style="width:${Math.round(heard / total * 100)}%"></span></div>
        <p class="tiny faint">已精听 ${heard} / ${total} 句${missed ? ` · 标记没听出来 ${missed} 句` : ""}</p>` : ""}
      </a>`;
    }).join("");
    return `<div class="page le-page">
      <div class="page-head">
        <div><p class="eyebrow">听力 · 精听</p><h1 class="page-title">逐句精听</h1>
        <p class="page-sub">一句一句来：听 → 写 → 对。英文默认遮住，提交听写后自动展开并标出漏写和多余的字。音频按大纲语速生成，可以单句循环和放慢。</p></div>
        <div class="head-actions"><a class="btn sm ghost" href="#/listening/mock">整篇模考</a><a class="btn sm ghost" href="#/listening">回听力</a></div>
      </div>
      ${usable.length ? "" : '<div class="panel le-warn">还没生成音频。在电脑上跑 <code>python scripts/build_listening_audio.py</code>，再把 <code>data/listening-audio.js</code> 和 <code>audio/listening/</code> 一起发布。</div>'}
      <div class="le-list">${rows}</div>
    </div>`;
  }

  function intensiveHTML(pid) {
    if (!byId[pid] || !ready(pid)) return intensiveListHTML();
    const p = byId[pid];
    const a = audio[pid];
    const st = ensureIntensive(pid);
    const prog = S.listenProgress(pid);
    const idx = Math.min(st.idx, p.lines.length - 1);
    const rows = p.lines.map((l, i) => {
      const revealed = st.checked[i] || (prog.dict && prog.dict[i]) || (st.showEn && false);
      const dict = st.checked[i] ? st.checked[i].typed : (prog.dict ? prog.dict[i] || "" : "");
      const diff = st.checked[i] ? st.checked[i].diff : null;
      const isMiss = (prog.missed || []).indexOf(i) >= 0;
      const isNow = i === idx;
      return `<div class="le-line ${isNow ? "is-now" : ""} ${isMiss ? "is-miss" : ""}" data-line="${i}">
        <div class="le-line-head">
          <button class="le-play" data-action="li-play" data-i="${i}" aria-label="播放第 ${i + 1} 句">
            ${U.icon("speaker")}<span>${String(i + 1).padStart(2, "0")}</span></button>
          <span class="le-spk">${U.esc(p.speakers[l.spk] || l.spk)}</span>
          <span class="le-dur tiny faint">${Math.round(a.clips[i].dur * 10) / 10}s</span>
          <button class="le-flag ${isMiss ? "on" : ""}" data-action="li-miss" data-i="${i}">${isMiss ? "已标记没听出来" : "这句没听出来"}</button>
        </div>
        <div class="le-en ${revealed ? "is-open" : ""}">${revealed ? U.esc(l.en) : '<span class="le-hidden">原文已遮住——听完写一遍，提交后展开对照</span>'}</div>
        ${l.note ? `<p class="le-note tiny">${U.esc(l.note)}</p>` : ""}
        ${st.showCn ? `<p class="le-cn small">${U.esc(l.cn)}</p>` : ""}
        <div class="le-dict">
          <textarea data-input="dict" data-i="${i}" rows="2" spellcheck="false" placeholder="听写这句…">${U.esc(dict)}</textarea>
          <div class="row">
            <button class="btn sm soft" data-action="li-check" data-i="${i}">提交这句</button>
            ${diff ? `<span class="tiny ${diff.acc >= 90 ? "le-good" : diff.acc >= 60 ? "le-mid" : "le-bad"}">命中 ${diff.acc}%</span>
              <span class="tiny faint">漏 ${diff.miss} · 多 ${diff.extra}</span>` : ""}
          </div>
          ${diff ? `<p class="le-diff">${diff.html}</p>` : ""}
        </div>
      </div>`;
    }).join("");

    const total = p.lines.length;
    const heard = (prog.heard || []).length;
    return `<div class="page le-page">
      <div class="page-head">
        <div><p class="eyebrow">精听 · ${SECTION[p.section]}</p><h1 class="page-title">${U.esc(p.title)}</h1>
        <p class="page-sub">${U.esc(p.scene)} · ${total} 句 · ${a.words} 词 · 整篇 ${Math.round(a.seconds / 60 * 10) / 10} 分钟 · 净语速 ${a.wpm} wpm</p></div>
        <div class="head-actions"><a class="btn sm ghost" href="#/listening/intensive">换一篇</a><a class="btn sm ghost" href="#/listening/mock">去模考</a></div>
      </div>
      <div class="le-bar-top panel">
        <div class="le-bar"><span style="width:${Math.round(heard / total * 100)}%"></span></div>
        <span class="tiny faint">已精听 ${heard} / ${total}</span>
      </div>
      <div class="le-tools panel">
        <button class="btn sm ${st.loop ? "primary" : "soft"}" data-action="li-loop">单句循环 ${st.loop ? "开" : "关"}</button>
        <button class="btn sm soft" data-action="li-rate">语速 ${st.rate === 1 ? "原速" : st.rate + "×"}</button>
        <button class="btn sm ${st.showCn ? "primary" : "soft"}" data-action="li-cn">中文提示</button>
        <button class="btn sm soft" data-action="li-all">整篇连播</button>
        <button class="btn sm soft" data-action="li-stop">停</button>
        <span class="le-cur tiny">第 ${idx + 1} 句</span>
        <span class="row"><button class="btn sm ghost" data-action="li-prev">上一句</button><button class="btn sm ghost" data-action="li-next">下一句</button></span>
      </div>
      <div class="le-lines">${rows}</div>
      <div class="le-foot panel">
        <p class="small muted">英文原文只在你提交听写后展开；想整篇看一遍，用模考做完之后的逐题回顾。</p>
        <div class="row"><a class="btn sm soft" href="#/listening/mock">做这一篇的题</a><button class="btn sm ghost" data-action="li-reset">清掉本篇进度</button></div>
      </div>
    </div>`;
  }

  /* ---------- 整篇模考 ---------- */
  const ORDER = ["c1", "c2", "p1", "p2", "l1", "l2", "l3"].filter((id) => ready(id));
  App.mock = null;

  function newMock() {
    return {
      order: ORDER.slice(), pos: 0, answers: {}, played: {}, phase: "play",
      startedAt: Date.now(), strict: false, left: 0, revealed: false
    };
  }
  function mockScore(m) {
    let raw = 0;
    let full = 0;
    const by = {};
    m.order.forEach((pid) => {
      const p = byId[pid];
      const w = weight(p.section);
      let right = 0;
      p.questions.forEach((q, qi) => {
        full += w;
        if (m.answers[pid] && m.answers[pid][qi] === q.ans) right += 1;
      });
      by[pid] = { right, total: p.questions.length };
      raw += right * w;
    });
    return { raw, full, by, reported: Math.round(raw / full * (EX.meta.reportedFull || 249)) };
  }

  function mockQuestionBlock(m, pid) {
    const p = byId[pid];
    const ans = m.answers[pid] || (m.answers[pid] = {});
    return p.questions.map((q, qi) => `<div class="le-q">
      <p class="le-q-text">${qi + 1}. ${U.esc(q.q)}</p>
      ${q.opts.map((o, oi) => `<label class="le-opt ${ans[qi] === oi ? "is-on" : ""}">
        <input type="radio" name="q-${pid}-${qi}" data-action="le-pick" data-pid="${pid}" data-q="${qi}" data-o="${oi}" ${ans[qi] === oi ? "checked" : ""}>
        <span>${U.esc(o)}</span></label>`).join("")}
    </div>`).join("");
  }

  function mockHTML() {
    if (!ORDER.length) {
      return `<div class="page le-page"><div class="page-head"><div><p class="eyebrow">听力 · 模拟</p>
        <h1 class="page-title">整篇模考</h1></div></div>
        <div class="panel le-warn">还没生成音频，暂时做不了整篇。先在电脑上跑 <code>python scripts/build_listening_audio.py</code>。</div></div>`;
    }
    let m = App.mock;
    if (!m) {
      const best = S.bestListenMock();
      const done = (S.state.listenMocks || []).length;
      return `<div class="page le-page">
        <div class="page-head">
          <div><p class="eyebrow">听力 · 模拟</p><h1 class="page-title">整篇模考</h1>
          <p class="page-sub">按考场流程来：${ORDER.length} 篇 ${ORDER.reduce((n, pid) => n + byId[pid].questions.length, 0)} 题，
          每篇只播一遍，播的时候看不到原文。长对话和听力篇章每题 1 分，讲座每题 2 分，满分 ${EX.meta.rawFull} 分，再换算成 ${EX.meta.reportedFull} 分制的报告分。</p></div>
          <div class="head-actions"><a class="btn sm ghost" href="#/listening/intensive">去精听</a><a class="btn sm ghost" href="#/listening">回听力</a></div>
        </div>
        <div class="le-start panel">
          <div class="le-start-copy">
            <div class="eyebrow">这一套</div>
            <strong>${ORDER.map((id) => SECTION[byId[id].section]).filter((x, i, arr) => arr.indexOf(x) === i).join(" · ")}</strong>
            <p class="tiny faint">文本与题目由本项目原创；音频为神经语音，按大纲 140–160 wpm 生成。</p>
          </div>
          <div class="le-start-actions">
            <button class="btn primary" data-action="le-start">开始这一套</button>
            ${best ? `<span class="tiny faint">最好成绩 ${best.raw}/${EX.meta.rawFull} 分 · 报告分 ${best.reported} · ${best.date}</span>` : ""}
            ${done ? `<span class="tiny faint">已做 ${done} 次</span>` : ""}
          </div>
        </div>
        <div class="le-order panel">
          <div class="section-title">顺序</div>
          ${ORDER.map((pid, i) => `<div class="le-order-row"><span>${i + 1}</span>
            <strong>${U.esc(byId[pid].title)}</strong>
            <span class="tiny faint">${byId[pid].questions.length} 题 · ${weight(byId[pid].section)} 分/题 · 约 ${Math.round(audio[pid].seconds / 60 * 10) / 10} 分钟</span></div>`).join("")}
        </div>
      </div>`;
    }

    if (m.phase === "done") {
      const sc = mockScore(m);
      const secs = Math.round((Date.now() - m.startedAt) / 1000);
      return `<div class="page le-page">
        <div class="page-head"><div><p class="eyebrow">模拟完成</p><h1 class="page-title">这一套做完了</h1></div>
        <div class="head-actions"><a class="btn sm ghost" href="#/listening/mock">再做一套</a></div></div>
        <div class="le-result panel">
          <div class="le-result-num"><strong>${sc.raw}</strong><span>/ ${sc.full} 分</span><em>报告分 ${sc.reported}</em></div>
          <p class="small muted">用时 ${Math.floor(secs / 60)} 分 ${secs % 60} 秒。换算按 ${sc.full} 分原始分对应 ${EX.meta.reportedFull} 分报告分，比例与真卷一致。</p>
          <div class="le-split">${m.order.map((pid) => `<div class="le-split-item">
            <span class="tiny faint">${U.esc(byId[pid].title.split(" · ")[0])}</span>
            <strong>${sc.by[pid].right}/${sc.by[pid].total}</strong></div>`).join("")}</div>
        </div>
        ${m.order.map((pid) => reviewBlock(m, pid)).join("")}
      </div>`;
    }

    const pid = m.order[m.pos];
    const p = byId[pid];
    const played = !!m.played[pid];
    const totalQ = p.questions.length;
    return `<div class="page le-page">
      <div class="page-head">
        <div><p class="eyebrow">模拟 ${m.pos + 1} / ${m.order.length} · ${SECTION[p.section]}</p>
        <h1 class="page-title">${U.esc(p.title)}</h1>
        <p class="page-sub">只播一遍。${m.strict ? `本篇章剩 <strong class="le-clock">${Math.ceil(m.left / 10)} 秒</strong>自动交。` : "不限时，播完自己交。"}</p></div>
        <div class="head-actions">
          <button class="btn sm ghost" data-action="le-strict">${m.strict ? "关闭 13 秒限时" : "按考场 13 秒限时"}</button>
          <button class="btn sm ghost" data-action="le-quit">退出这一套</button>
        </div>
      </div>
      <div class="le-mock panel">
        <div class="le-mock-top">
          <button class="btn ${played ? "soft" : "primary"}" data-action="le-play" ${played ? "disabled" : ""}>
            ${played ? "已播过一遍" : "播放录音（只此一遍）"}</button>
          <span class="tiny faint">${audio[pid].words} 词 · 约 ${Math.round(audio[pid].seconds / 60 * 10) / 10} 分钟 · ${audio[pid].wpm} wpm</span>
        </div>
        <p class="le-dir small muted">Directions: In this section, you will hear ${p.section === "conv" ? "a long conversation" : p.section === "passage" ? "a passage" : "a talk"} followed by questions. The recordings will be played only once. After you hear a question, you must choose the best answer.</p>
        ${mockQuestionBlock(m, pid)}
        <div class="row le-mock-foot">
          <button class="btn primary sm" data-action="le-submit" ${played ? "" : "disabled"}>${m.pos + 1 === m.order.length ? "提交并看成绩" : "提交本篇，下一篇"}</button>
          ${played ? "" : '<span class="tiny faint">播完才能交——这就是考场的约束</span>'}
        </div>
      </div>
    </div>`;
  }

  function reviewBlock(m, pid) {
    const p = byId[pid];
    const ans = m.answers[pid] || {};
    return `<div class="le-review panel">
      <div class="section-title">${U.esc(p.title)}</div>
      ${p.questions.map((q, qi) => {
        const got = ans[qi];
        const right = got === q.ans;
        return `<div class="le-rq ${right ? "is-ok" : "is-no"}">
          <p class="le-q-text">${qi + 1}. ${U.esc(q.q)}</p>
          <p class="small">你选：${got === undefined ? '<span class="faint">没作答</span>' : U.esc(q.opts[got])}</p>
          <p class="small le-good">正确：${U.esc(q.opts[q.ans])}</p>
          <p class="tiny faint">${U.esc(q.why)}</p>
          <div class="row">
            <button class="btn sm ghost" data-action="le-jump" data-pid="${pid}" data-i="${q.at}">听答案那句（第 ${q.at + 1} 句）</button>
            ${right ? "" : `<button class="btn sm soft" data-action="le-to-intensive" data-pid="${pid}" data-i="${q.at}">记进精听生疏句</button>`}
          </div>
          <p class="le-rq-en tiny">${U.esc(p.lines[q.at].en)}</p>
        </div>`;
      }).join("")}
    </div>`;
  }

  /* ---------- 视图 ---------- */
  App.views.listeningIntensive = function (id) {
    if (!id) return { html: intensiveListHTML() };
    return {
      html: intensiveHTML(id),
      mount: id && byId[id] && ready(id) ? function () {
        const st = ensureIntensive(id);
        const node = document.querySelector('.le-line[data-line="' + st.idx + '"]');
        if (node && node.scrollIntoView) node.scrollIntoView({ block: "center" });
        return function () { stopPlay(); };
      } : null
    };
  };

  App.views.listeningMock = function () {
    return {
      html: mockHTML(),
      mount: function () {
        return function () { stopPlay(); };
      }
    };
  };

  /* ---------- 动作 ---------- */
  function scrollLine(i) {
    const node = document.querySelector('.le-line[data-line="' + i + '"]');
    if (node && node.scrollIntoView) node.scrollIntoView({ block: "center" });
  }

  App.actions["li-play"] = (btn) => {
    const st = App.intensive;
    const i = Number(btn.dataset.i);
    play(st.pid, i, {
      rate: st.rate,
      loop: st.loop,
      onEnd: () => { S.markHeard(st.pid, i); }
    });
    st.idx = i;
    App.render();
  };
  App.actions["li-next"] = () => {
    const st = App.intensive;
    const p = byId[st.pid];
    if (!p) return;
    st.idx = Math.min(p.lines.length - 1, st.idx + 1);
    scrollLine(st.idx);
    App.render();
  };
  App.actions["li-prev"] = () => {
    const st = App.intensive;
    st.idx = Math.max(0, st.idx - 1);
    scrollLine(st.idx);
    App.render();
  };
  App.actions["li-loop"] = () => { App.intensive.loop = !App.intensive.loop; App.render(); };
  App.actions["li-cn"] = () => { App.intensive.showCn = !App.intensive.showCn; App.render(); };
  App.actions["li-rate"] = () => {
    const st = App.intensive;
    st.rate = st.rate === 1 ? 0.75 : st.rate === 0.75 ? 1.25 : 1;
    el.playbackRate = st.rate;
    S.setSetting("listenRate", st.rate);
    App.render();
  };
  App.actions["li-stop"] = () => { stopPlay(); };
  App.actions["li-all"] = () => {
    const st = App.intensive;
    const p = byId[st.pid];
    if (!p) return;
    let i = st.idx;
    const step = () => {
      if (i >= p.lines.length) { S.markHeard(st.pid, i - 1); return; }
      st.idx = i;
      play(st.pid, i, {
        rate: st.rate,
        onEnd: () => { S.markHeard(st.pid, i); i += 1; setTimeout(step, 260); }
      });
      App.render();
    };
    step();
  };
  App.actions["li-check"] = (btn) => {
    const st = App.intensive;
    const i = Number(btn.dataset.i);
    const box = document.querySelector('textarea[data-input="dict"][data-i="' + i + '"]');
    const typed = box ? box.value : "";
    const p = byId[st.pid];
    const d = diffWords(p.lines[i].en, typed);
    st.checked[i] = {
      typed,
      diff: {
        acc: accuracy(p.lines[i].en, typed),
        miss: d.filter((x) => x.k === "miss").length,
        extra: d.filter((x) => x.k === "extra").length,
        html: d.map((x) => x.k === "ok" ? U.esc(x.t)
          : x.k === "miss" ? '<s class="le-miss">' + U.esc(x.t) + "</s>"
            : '<s class="le-extra">' + U.esc(x.t) + "</s>").join(" ")
      }
    };
    S.setDictation(st.pid, i, typed);
    S.markHeard(st.pid, i);
    App.render();
  };
  App.actions["li-miss"] = (btn) => {
    const st = App.intensive;
    const i = Number(btn.dataset.i);
    S.toggleMissed(st.pid, i);
    App.render();
  };
  App.actions["li-reset"] = () => {
    const st = App.intensive;
    if (!confirm("清掉这一篇的精听进度、听写和生疏句？")) return;
    delete S.state.listenIntensive[st.pid];
    st.checked = {};
    st.idx = 0;
    S.save();
    U.toast("已清掉");
    App.render();
  };

  let strictTimer = null;
  function armStrict(m, pid) {
    if (strictTimer) { clearInterval(strictTimer); strictTimer = null; }
    if (!m.strict) return;
    m.left = byId[pid].questions.length * 13 * 10;   // 0.1 秒一格，便于显示
    strictTimer = setInterval(() => {
      const cur = App.mock;
      if (!cur || !cur.strict) { clearInterval(strictTimer); strictTimer = null; return; }
      cur.left -= 1;
      const label = document.querySelector(".le-clock");
      if (label) label.textContent = String(Math.ceil(cur.left / 10));
      if (cur.left <= 0) {
        clearInterval(strictTimer);
        strictTimer = null;
        submitMock();
      }
    }, 100);
  }

  function submitMock() {
    const m = App.mock;
    if (!m) return;
    const pid = m.order[m.pos];
    m.played[pid] = true;
    if (m.pos + 1 >= m.order.length) {
      const sc = mockScore(m);
      stopPlay();
      if (strictTimer) { clearInterval(strictTimer); strictTimer = null; }
      S.logListenMock({
        raw: sc.raw, reported: sc.reported, byPassage: sc.by,
        seconds: Math.round((Date.now() - m.startedAt) / 1000)
      });
      const st = S.statsFor(S.today());
      st.listeningMock = 1;
      S.save();
      m.phase = "done";
      App.render();
      return;
    }
    m.pos += 1;
    m.phase = "play";
    m.revealed = false;
    App.render();
  }

  App.actions["le-start"] = () => { App.mock = newMock(); App.render(); };
  App.actions["le-quit"] = () => {
    stopPlay();
    if (strictTimer) { clearInterval(strictTimer); strictTimer = null; }
    App.mock = null;
    location.hash = "#/listening/mock";
    App.render();
  };
  App.actions["le-pick"] = (btn) => {
    const m = App.mock;
    if (!m) return;
    const pid = btn.dataset.pid;
    const qi = Number(btn.dataset.q);
    const oi = Number(btn.dataset.o);
    m.answers[pid] = m.answers[pid] || {};
    m.answers[pid][qi] = oi;
    App.render();
  };
  App.actions["le-play"] = () => {
    const m = App.mock;
    if (!m) return;
    const pid = m.order[m.pos];
    if (m.played[pid]) { U.toast("这一篇已经播过一遍了"); return; }
    const r = { start: 0, end: audio[pid].seconds + 0.4 };
    if (el.src.indexOf(audio[pid].file) < 0) { el.src = audio[pid].file; el.load(); }
    stopPlay();
    el.playbackRate = 1;
    let armed = false;
    const onTime = () => {
      if (!armed) return;
      if (el.currentTime >= r.end - 0.05 || el.ended) {
        stopPlay();
        m.played[pid] = true;
        armStrict(m, pid);
        App.render();
      }
    };
    tick = onTime;
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("ended", onTime);
    const go = () => { armed = true; el.play().catch(() => U.toast("音频没加载好")); };
    if (el.readyState >= 1) go();
    else el.addEventListener("loadedmetadata", go, { once: true });
  };
  App.actions["le-submit"] = () => {
    const m = App.mock;
    if (!m) return;
    const pid = m.order[m.pos];
    if (!m.played[pid]) { U.toast("先播完一遍再交"); return; }
    submitMock();
  };
  App.actions["le-strict"] = () => {
    const m = App.mock;
    if (!m) return;
    m.strict = !m.strict;
    if (!m.strict && strictTimer) { clearInterval(strictTimer); strictTimer = null; }
    if (m.strict && m.played[m.order[m.pos]]) armStrict(m, m.order[m.pos]);
    App.render();
  };
  App.actions["le-jump"] = (btn) => {
    const pid = btn.dataset.pid;
    const i = Number(btn.dataset.i);
    App.intensive = { pid: null };
    ensureIntensive(pid);
    App.intensive.idx = i;
    App.intensive.checked[i] = { typed: "", diff: null };
    location.hash = "#/listening/intensive/" + pid;
  };
  App.actions["le-to-intensive"] = (btn) => {
    const pid = btn.dataset.pid;
    const i = Number(btn.dataset.i);
    const prog = S.listenProgress(pid);
    if (prog && prog.missed.indexOf(i) < 0) prog.missed.push(i);
    if (prog) prog.heard = [...new Set((prog.heard || []).concat([i]))];
    S.save();
    U.toast("已记进生疏句");
  };

  /* 给今日页、复习板和回归测试用的对外接口 */
  App.listeningRange = range;
  App.listenDiff = diffWords;
  App.listenAccuracy = accuracy;
  App.listenUsable = function () { return usable.map((p) => p.id); };
  App.listeningExam = function () {
    return {
      ready: usable.length,
      total: EX.passages.length,
      questions: EX.passages.reduce((n, p) => n + p.questions.length, 0),
      seconds: usable.reduce((n, p) => n + (audio[p.id].seconds || 0), 0),
      best: S.bestListenMock(),
      heard: Object.keys(S.state.listenIntensive || {})
        .reduce((n, id) => n + ((S.state.listenIntensive[id] || {}).heard || []).length, 0)
    };
  };
})();
