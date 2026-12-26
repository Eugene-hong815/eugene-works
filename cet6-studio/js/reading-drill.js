/* 阅读模块 · 三个题型的限时训练
   结构：#/reading 首页（结构 + 时间切分 + 做题动作 + 三个入口）
         #/reading/drill 一套限时练习（选词填空 / 信息匹配 / 仔细阅读共用一个会话机）
   语料来自 data/reading-*.js，全部本项目原创，不含真题原文。 */
(function () {
  const U = App.util;
  const S = App.store;

  function cloze() { return window.CET6_READING_CLOZE || null; }
  function match() { return window.CET6_READING_MATCH || null; }
  function quiz() { return window.CET6_READING_QUIZ || null; }

  /* 语料来源条：原创仿写 ↔ 真题卷。会话机现读全局，所以这里只负责换全局和说明。 */
  /* 某一节现在是真题还是站内原创：装了真题卷但那一节缺答案时，全局留着的是站内原创，
     必须如实标出来，不能让学生以为在做这套真题。 */
  const ogNote = (k) => {
    const o = (App.paperSets && App.paperSets.sectionOrigin(k)) || "original";
    return o === "real" ? "这一节是历年真题原卷"
      : o === "site" ? "本套缺这一节，当前是站内原创语料" : "本项目原创语料，非真题";
  };

  function sourceBar() {
    const PS = App.paperSets;
    if (!PS) return "";
    /* 能进阅读会话机的只有阅读就绪的套；数量按这个口径说，别把仅作文翻译的套也算进来。 */
    const n = PS.index().filter((x) => x.reading !== false).length;
    const on = PS.installed();
    return `<div class="rd-source panel${on ? " is-on" : ""}">
      <div class="rd-source-copy">
        <strong>${on ? `当前：考生回忆版 ${U.esc(PS.current())}` : "当前：本项目原创仿写语料"}</strong>
        <p class="small muted">${on
          ? "题目、选项与解析按公开流传的考生回忆版逐字录入，非官方发布稿，也不是本项目原创。试题著作权归教育部教育考试院，这里仅作个人复习使用，不提供任何下载。换一套或切回原创都在这一条里。"
          : `另有 ${n} 套历年考生回忆版（2021–2026）已过形状与证据闸，逐题答案反向核对过词库与选项，可直接开练。`}</p>
      </div>
      <div class="rd-source-acts">
        <button class="btn sm ${on ? "soft" : "primary"}" data-action="paper-use">${on ? "换一套真题" : "随机抽一套真题"}${U.icon("arrow")}</button>
        ${on ? `<button class="btn sm ghost" data-action="paper-original">切回原创</button>` : ""}
      </div>
    </div>`;
  }

  /* 每套的限时（秒）。刻意给单一默认方案，不给「也可以反过来」的选项：
     同类教辅自己就互相矛盾，说明那是经验谈不是规则，考场只该有一个动作。 */
  const LIMITS = { cloze: 420, match: 720, quiz: 1200 };
  const LABEL = {
    cloze: { name: "词汇理解 · 选词填空", short: "选词填空", n: 10, weight: "5%", each: "3.55", color: "plain" },
    match: { name: "长篇阅读 · 信息匹配", short: "信息匹配", n: 10, weight: "10%", each: "7.1", color: "gold" },
    quiz: { name: "仔细阅读 · 两篇各五题", short: "仔细阅读", n: 10, weight: "20%", each: "14.2", color: "green" }
  };

  App.readSession = null;

  function todayReading() {
    const st = S.statsFor(S.today());
    return st.reading || { right: 0, total: 0 };
  }

  function recordReading(mode, right, total, secs) {
    const st = S.statsFor(S.today());
    const r = st.reading || (st.reading = { right: 0, total: 0, sets: 0, byMode: {} });
    r.right = (Number(r.right) || 0) + right;
    r.total = (Number(r.total) || 0) + total;
    r.sets = (Number(r.sets) || 0) + 1;
    r.byMode = r.byMode || {};
    const m = r.byMode[mode] || (r.byMode[mode] = { right: 0, total: 0, seconds: 0 });
    m.right += right; m.total += total; m.seconds += secs;
    S.markActivity("read");
    S.save();
  }

  function countAnswered(mode) {
    const r = (S.statsFor(S.today()).reading) || { total: 0 };
    return Number(r.total) || 0;
  }

  function methodBlock(data, title) {
    return `<div class="rd-method panel">
      <div class="section-title">${U.esc(title)}</div>
      <ol class="rd-how-list">${(data || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ol>
    </div>`;
  }

  function structureRows() {
    return ["cloze", "match", "quiz"].map((k) => {
      const L = LABEL[k];
      const mins = Math.round(LIMITS[k] / 60);
      return `<div class="rd-struct-row">
        <span class="tag ${L.color}">${U.esc(L.short)}</span>
        <strong>${U.esc(L.name)}</strong>
        <span class="rd-struct-num">${L.n} 题</span>
        <span class="rd-struct-num faint">官方 ${L.weight}</span>
        <span class="rd-struct-num faint">约 ${L.each} 分/题</span>
        <span class="rd-struct-num">${mins} 分钟</span>
      </div>`;
    }).join("");
  }

  function homeHTML() {
    const C = cloze(), M = match(), Q = quiz();
    const readyCount = [C, M, Q].filter(Boolean).length;
    const done = countAnswered();
    const r = todayReading();
    const acc = r.total ? Math.round(r.right / r.total * 100) : null;
    const quizPassages = Q ? (Q.passages || []).length : 0;
    return `<div class="page rd-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">阅读 · 249 / 710</p>
          <h1 class="page-title">阅读</h1>
          <p class="page-sub">六级阅读 35 分、249 分，是三块里最贵也最容易拿分的一块，因为它考的是定位而不是理解深度。这里按三个题型分别限时练，一套做完当场看每题错在哪一类陷阱。</p>
        </div>
        <div class="head-actions">
          <a class="btn sm ghost" href="#/review">回复习板</a>
          <a class="btn sm ghost" href="#/today">回今日</a>
        </div>
      </div>

      <div class="rd-struct panel">
        <div class="section-title">这一块到底考什么</div>
        ${structureRows()}
        <p class="tiny faint">题量与官方比例来自教育考试院公布的试卷结构；<strong>每题分值是按 710 分制换算出来的</strong>，官方没有单独公布单题分数。</p>
      </div>

      <div class="rd-plan panel">
        <div class="section-title">40 分钟只给一个方案</div>
        <div class="rd-plan-flow">
          <div><strong>20 分</strong><span>仔细阅读（2 篇 × 5 题）先做</span></div>
          <div><strong>15 分</strong><span>信息匹配</span></div>
          <div><strong>≤ 7 分</strong><span>选词填空，一空不超 30 秒</span></div>
        </div>
        <p class="small muted">先做仔细阅读，是因为它一题 14.2 分、是选词填空的四倍；把最贵的题放在精神最好的时段，而不是先挑便宜的做。选词填空放最后，但<strong>不要整段放弃</strong>：先把 15 个词的词性标完，一半的空能靠成分判断直接定下来，全蒙的正确率也高于零。</p>
        <p class="tiny faint">三套限时相加 7 + 12 + 20 = 39 分，留 1 分钟给涂卡缓冲；页面上写的分钟数和实际倒计时同源，改一处会一起改。另一个常见方案是「先做选词和匹配」——同一批教辅里两种说法都有，说明这是经验谈不是规则。这里只认一个默认动作，免得你在考场上临时比较。</p>
      </div>

      ${sourceBar()}

      <div class="rd-modes">
        <button class="rd-mode panel" data-action="rd-start" data-mode="cloze" ${C ? "" : "disabled"}>
          <div class="rd-mode-head"><span class="tag plain">10 空 · 15 选</span><strong>选词填空</strong></div>
          <p class="small muted">${C ? `一篇 ${C.words} 词的短文，15 个备选词、5 个多余。练「先标词性，再看空格成分」这套动作。` : "语料还没就绪。"}</p>
          <div class="rd-mode-foot"><span class="btn sm primary">开一套 · 7 分钟</span><span class="tiny faint">${ogNote("cloze")}</span></div>
        </button>

        <button class="rd-mode panel" data-action="rd-start" data-mode="match" ${M ? "" : "disabled"}>
          <div class="rd-mode-head"><span class="tag gold">10 题 · 段落可复用</span><strong>信息匹配</strong></div>
          <p class="small muted">${M ? `${(M.paragraphs || []).length} 段 ${(M.words || 0)} 词，10 条陈述。这一套里有一段要对应两条陈述——故意设的，用来打掉「一个字母只能用一次」的习惯。` : "语料还没就绪。"}</p>
          <div class="rd-mode-foot"><span class="btn sm primary">开一套 · 12 分钟</span><span class="tiny faint">${ogNote("match")}</span></div>
        </button>

        <button class="rd-mode panel" data-action="rd-start" data-mode="quiz" ${Q ? "" : "disabled"}>
          <div class="rd-mode-head"><span class="tag green">2 篇 × 5 题</span><strong>仔细阅读</strong></div>
          <p class="small muted">${Q ? `${quizPassages} 篇各约 440 词，题文同序。每题都带证据句和干扰项类型，做完知道自己是没定位到，还是被原词复现带走了。` : "语料还没就绪。"}</p>
          <div class="rd-mode-foot"><span class="btn sm primary">开一套 · 20 分钟</span><span class="tiny faint">整块最贵 · ${ogNote("quiz")}</span></div>
        </button>
      </div>

      <div class="rd-today panel">
        <div class="section-title">今天</div>
        <p class="small muted">${done
          ? `已练 ${done} 题${acc !== null ? ` · 正确率 ${acc}%` : ""}。阅读提分靠的不是多做一套，是每套把错的题归类到「没定位 / 被原词带走 / 推过头」三种里，下次只治那一种。`
          : readyCount ? "还没开始。建议先开信息匹配那一套，它的动作最容易被练出来。" : "语料未就绪。"}</p>
      </div>

      ${methodBlock(M && M.howto, "信息匹配：六步动作")}
      ${methodBlock(Q && Q.howto, "仔细阅读：七步动作")}
      ${methodBlock(C && C.howto, "选词填空：四步动作")}

      <div class="rd-note panel">
        <p class="tiny faint">这里的语料全部由本项目原创，按六级大纲的题量、词数与比例仿写，<strong>不含任何真题原文</strong>。真题与听力原文的著作权属教育部教育考试院。</p>
      </div>
    </div>`;
  }

  App.views.reading = function () { return { html: homeHTML() }; };
  /* ============ 会话机 ============ */

  function fmtLeft(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function startSession(mode) {
    const limit = LIMITS[mode] || 600;
    App.readSession = {
      mode,
      seconds: limit,
      start: Date.now(),
      deadline: Date.now() + limit * 1000,
      answers: {},
      submitted: false,
      result: null,
      pIndex: 0,
      warned: false
    };
    if (location.hash !== "#/reading/drill") location.hash = "#/reading/drill";
    else App.render();
  }

  function gradeCloze(sess) {
    const C = cloze();
    const items = (C.blanks || []).map((b) => {
      const picked = sess.answers[String(b.id)] || "";
      const line = (C.lines || [])[b.at] || "";
      /* 错题清单只写「第 4 空」没有用，得把那句带答案的话放回去。
         站内语料是 __(4)__，真题逐套转换的是 __26__，两种都认。 */
      const mark = new RegExp("__\\(?" + b.id + "\\)?__");
      const shown = picked ? line.replace(mark, "〔" + picked + "〕")
        : line.replace(mark, "〔空着〕");
      return {
        id: b.id, ok: picked === b.ans, picked, ans: b.ans, why: b.why, pos: b.pos,
        text: shown.replace(/__\(?\d+\)?__/g, "＿＿")
      };
    });
    return { items, right: items.filter((x) => x.ok).length, total: items.length };
  }

  function gradeMatch(sess) {
    const M = match();
    const items = (M.statements || []).map((s) => {
      const picked = sess.answers[String(s.i)] || "";
      return { id: s.i, ok: picked === s.at, picked, ans: s.at, why: s.why, text: s.text };
    });
    return { items, right: items.filter((x) => x.ok).length, total: items.length };
  }

  function gradeQuiz(sess) {
    const Q = quiz();
    const items = [];
    (Q.passages || []).forEach((p, pi) => {
      (p.questions || []).forEach((q, qi) => {
        const key = `${pi}-${qi}`;
        const picked = sess.answers[key];
        items.push({
          id: key, ok: picked === q.ans, picked: picked === undefined ? null : picked,
          ans: q.ans, why: q.why, kinds: q.kinds, q: q.q, opts: q.opts,
          /* 错在哪个陷阱类型，要在错题清单里直接说，不然只知道选错不知道错法 */
          kindLabel: (q.kinds || [])[picked] || (picked === undefined ? "没作答" : ""),
          para: p.paras[q.at] || "", keyFragment: q.key, title: p.title
        });
      });
    });
    return { items, right: items.filter((x) => x.ok).length, total: items.length };
  }

  function submit(sess) {
    if (!sess || sess.submitted) return;
    const result = sess.mode === "cloze" ? gradeCloze(sess)
      : sess.mode === "match" ? gradeMatch(sess) : gradeQuiz(sess);
    result.seconds = Math.round((Date.now() - sess.start) / 1000);
    result.automatic = Date.now() >= sess.deadline;
    sess.result = result;
    sess.submitted = true;
    recordReading(sess.mode, result.right, result.total, result.seconds);
    App.render();
  }

  App.actions["rd-start"] = (el) => {
    const mode = el && el.dataset ? el.dataset.mode : null;
    if (!["cloze", "match", "quiz"].includes(mode)) { U.toast("语料还没就绪"); return; }
    startSession(mode);
  };
  App.actions["rd-pick"] = (el) => {
    const sess = App.readSession;
    if (!sess || sess.submitted) return;
    /* 仔细阅读的选项下标要和数据里的 ans 同型比较，
       dataset 取出来是字符串，"0" === 0 恒假会把整套题判成零分。 */
    sess.answers[el.dataset.id] = sess.mode === "quiz" ? Number(el.dataset.value) : el.dataset.value;
    App.render();
  };
  App.actions["rd-select"] = (el) => {
    const sess = App.readSession;
    if (!sess || sess.submitted) return;
    sess.answers[el.dataset.id] = el.value;
    S.save();
  };
  App.actions["rd-submit"] = () => submit(App.readSession);
  App.actions["rd-quit"] = () => {
    App.readSession = null;
    location.hash = "#/reading";
  };
  App.actions["rd-again"] = () => {
    const mode = App.readSession && App.readSession.mode;
    startSession(mode || "match");
  };
  App.actions["rd-switch"] = (el) => {
    const mode = el && el.dataset ? el.dataset.mode : null;
    if (["cloze", "match", "quiz"].includes(mode)) startSession(mode);
  };
  App.actions["rd-goto"] = (el) => {
    const sess = App.readSession;
    if (!sess) return;
    const target = document.getElementById(el.dataset.target);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  function headHTML(sess, title, sub) {
    return `<div class="page-head rd-head">
      <div>
        <p class="eyebrow">限时套题 · ${U.esc(sess.mode.toUpperCase())}</p>
        <h1 class="page-title">${U.esc(title)}</h1>
        <p class="page-sub">${U.esc(sub)}</p>
      </div>
      <div class="head-actions rd-head-actions">
        <span class="rd-clock" id="rdClock" data-deadline="${sess.deadline}">--:--</span>
        <button class="btn sm primary" data-action="rd-submit">${sess.submitted ? "重新算分" : "交卷判分"}</button>
        <button class="btn sm ghost" data-action="rd-quit">退出这一套</button>
      </div>
    </div>`;
  }

  function timerScript(sess) {
    /* 到点自动交卷：真人考场不会因为你没写完就多给时间。
       只挂一个 interval，返回 cleanup 给 App.render 收尾。 */
    return function () {
      const el = document.getElementById("rdClock");
      let raf = 0;
      function tick() {
        const s = App.readSession;
        if (!s || s.submitted) return;
        const left = s.deadline - Date.now();
        if (el) {
          el.textContent = fmtLeft(left);
          el.classList.toggle("warn", left <= 120000 && left > 30000);
          el.classList.toggle("danger", left <= 30000);
        }
        if (left <= 0) { submit(s); return; }
        if (!s.warned && left <= 120000) { s.warned = true; U.toast("还剩 2 分钟，先涂完已经定的答案"); }
        raf = window.setTimeout(tick, 1000);
      }
      tick();
      return function () { window.clearTimeout(raf); };
    };
  }

  function clozeHTML(sess) {
    const C = cloze();
    if (!C) return notReady();
    const res = sess.result;
    const byId = {};
    if (res) res.items.forEach((x) => { byId[String(x.id)] = x; });
    const bank = (C.bank || []).slice();
    const options = `<option value="">—</option>` + bank.map((b) =>
      `<option value="${U.esc(b.word)}">${U.esc(b.word)}（${U.esc(b.pos)}）</option>`).join("");
    const lines = (C.lines || []).map((line, li) => {
      /* 站内语料用 __(4)__，真题转换产物用 __26__；两种都要变成可选项，
         否则真题选词填空会整段露出裸标记，一个下拉框都没有。 */
      const html = line.replace(/__\(?(\d+)\)?__/g, (m, id) => {
        const picked = sess.answers[id] || "";
        if (!sess.submitted) {
          return `<label class="rd-blank"><span class="rd-blank-n">${id}</span><select class="rd-select" data-action="rd-select" data-id="${id}" aria-label="第 ${id} 空">${
            bank.map((b) => `<option value="${U.esc(b.word)}"${picked === b.word ? " selected" : ""}>${U.esc(b.word)}</option>`).join("")
          }<option value=""${picked ? "" : " selected"}>—</option></select></label>`;
        }
        const it = byId[id] || {};
        return `<span class="rd-blank-done ${it.ok ? "is-ok" : "is-bad"}"><span class="rd-blank-n">${id}</span>${U.esc(it.picked || "—")}${it.ok ? "" : ` <em>${U.esc(it.ans)}</em>`}</span>`;
      });
      const num = (line.match(/__\(?\d+\)?__/g) || []).length;
      return `<p class="rd-line${num ? " has-blank" : ""}">${html}</p>`;
    }).join("");
    return `<div class="page rd-page rd-drill">
      ${headHTML(sess, C.title, `${C.words} 词 · 15 个备选词、5 个多余 · ${Math.round(LIMITS.cloze / 60)} 分钟。${C.meta.rule}`)}
      <article class="panel rd-passage"><div class="rd-passage-body">${lines}</div></article>
      <div class="panel rd-bank">
        <div class="section-title">备选词</div>
        <div class="rd-bank-grid">${bank.map((b) => `<span class="rd-bank-word ${sess.submitted && !b.used ? "is-extra" : ""}"><strong>${U.esc(b.word)}</strong><span>${U.esc(b.pos)} · ${U.esc(b.cn)}</span></span>`).join("")}</div>
        ${sess.submitted ? `<p class="tiny faint">标灰的 ${bank.filter((b) => !b.used).length} 个就是多余词。做这题时先按词性分三堆，再往下看成分——这个动作比读一遍文章省时间。</p>` : ""}
      </div>
      ${res ? resultHTML(sess, res, (it) => `<p class="rd-why">${U.esc(it.why)}</p>`) : ""}
    </div>`;
  }

  function matchHTML(sess) {
    const M = match();
    if (!M) return notReady();
    const letters = (M.paragraphs || []).map((p) => p.L);
    const res = sess.result;
    const byId = {};
    if (res) res.items.forEach((x) => { byId[String(x.id)] = x; });
    const useCount = {};
    (M.statements || []).forEach((s) => {
      const a = sess.submitted ? (byId[String(s.i)] || {}).ans : sess.answers[String(s.i)];
      if (a) useCount[a] = (useCount[a] || 0) + 1;
    });
    const paras = (M.paragraphs || []).map((p) => `<div class="rd-para${useCount[p.L] ? " is-used" : ""}" id="rdp-${p.L}">
        <span class="rd-para-L">${U.esc(p.L)}</span>
        <p class="rd-para-text">${U.esc(p.text)}</p>
        ${useCount[p.L] ? `<span class="rd-para-use">${useCount[p.L]} 条</span>` : ""}
      </div>`).join("");
    const stmts = (M.statements || []).map((s) => {
      const picked = sess.answers[String(s.i)] || "";
      const it = byId[String(s.i)] || {};
      return `<div class="rd-stmt${sess.submitted ? (it.ok ? " is-ok" : " is-bad") : ""}">
        <span class="rd-stmt-n">${s.i}</span>
        <p class="rd-stmt-text">${U.esc(s.text)}</p>
        ${sess.submitted
          ? `<span class="rd-stmt-ans"><strong>${U.esc(it.ans)}</strong>${it.ok ? "" : ` <em>你选了 ${U.esc(it.picked || "—")}</em>`}</span>`
          : `<select class="rd-select sm" data-action="rd-select" data-id="${s.i}" aria-label="第 ${s.i} 题段落">
              <option value=""${picked ? "" : " selected"}>选段落</option>
              ${letters.map((L) => `<option value="${U.esc(L)}"${picked === L ? " selected" : ""}>${U.esc(L)}</option>`).join("")}
            </select>`}
      </div>`;
    }).join("");
    return `<div class="page rd-page rd-drill">
      ${headHTML(sess, M.title, `${M.words} 词 · ${(M.paragraphs || []).length} 段 · 10 条陈述 · ${Math.round(LIMITS.match / 60)} 分钟。段落可以重复用——${sess.submitted ? "本套有 " + Object.keys(useCount).filter((k) => useCount[k] > 1).length + " 段被用了两次。" : "别默认一个字母只能用一次。"}`)}
      <div class="rd-cols">
        <section class="panel rd-paras">
          <div class="section-title">原文（A–${U.esc(letters[letters.length - 1] || "J")}）</div>
          <div class="rd-para-list">${paras}</div>
        </section>
        <section class="panel rd-stmts">
          <div class="section-title">陈述</div>
          <div class="rd-stmt-list">${stmts}</div>
        </section>
      </div>
      ${res ? resultHTML(sess, res, (it) => `<p class="rd-why">${U.esc(it.why)}</p>`) : ""}
      ${!sess.submitted ? methodBlock(M.howto, "做题动作") : ""}
    </div>`;
  }

  function quizHTML(sess) {
    const Q = quiz();
    if (!Q) return notReady();
    const res = sess.result;
    const byId = {};
    if (res) res.items.forEach((x) => { byId[x.id] = x; });
    const body = (Q.passages || []).map((p, pi) => {
      const paras = (p.paras || []).map((t, ti) =>
        `<p class="rd-para-text" id="rdq-${pi}-${ti}">${U.esc(t)}</p>`).join("");
      const qs = (p.questions || []).map((q, qi) => {
        const key = `${pi}-${qi}`;
        const picked = sess.answers[key];
        const it = byId[key] || {};
        const opts = (q.opts || []).map((o, oi) => {
          let cls = "rd-opt";
          if (sess.submitted) {
            if (oi === q.ans) cls += " is-right";
            else if (picked === oi) cls += " is-wrong";
            else cls += " is-dim";
          }
          const kind = (q.kinds || [])[oi] || "";
          return `<button class="${cls}" data-action="rd-pick" data-id="${key}" data-value="${oi}" ${sess.submitted ? "disabled" : ""}>
            <span class="rd-opt-key">${"ABCD"[oi]}</span><span class="rd-opt-text">${U.esc(o)}</span>
            ${sess.submitted && oi === q.ans ? '<span class="tag green">正确</span>' : ""}
            ${sess.submitted && picked === oi && oi !== q.ans ? `<span class="tag danger">${U.esc(kind || "错了")}</span>` : ""}
          </button>`;
        }).join("");
        return `<div class="rd-question${sess.submitted ? (it.ok ? " is-ok" : " is-bad") : ""}">
          <div class="rd-question-top"><span class="rd-stmt-n">${qi + 1}</span><p class="rd-question-text">${U.esc(q.q)}</p></div>
          <div class="rd-opts">${opts}</div>
          ${sess.submitted ? `<div class="rd-explain">
            <p class="rd-why"><strong>为什么是 ${"ABCD"[q.ans]}</strong>${U.esc(q.why)}</p>
            <p class="rd-evidence"><strong>证据在第 ${q.at + 1} 段</strong>「${U.esc(q.key)}」</p>
          </div>` : ""}
        </div>`;
      }).join("");
      return `<section class="panel rd-quiz-block" id="rdq-p${pi}">
        <div class="section-title rd-quiz-title">${U.esc(p.title)} <span class="tiny faint">${p.words} 词 · 5 题 · 建议 10 分钟</span></div>
        <div class="rd-quiz-cols">
          <div class="rd-quiz-pass">${paras}</div>
          <div class="rd-quiz-qs">${qs}</div>
        </div>
      </section>`;
    }).join("");
    return `<div class="page rd-page rd-drill">
      ${headHTML(sess, "仔细阅读 · 两篇", `题文同序：第 1 题的证据在前两段，第 5 题在后段。${Q.meta.rule}`)}
      ${body}
      ${res ? resultHTML(sess, res, (it) => `${it.kindLabel ? `<p class="rd-trap-kind">错在：<strong>${U.esc(it.kindLabel)}</strong></p>` : ""}<p class="rd-why">${U.esc(it.why)}</p>`) : ""}
      ${!sess.submitted ? methodBlock(Q.howto, "做题动作") : ""}
    </div>`;
  }

  function resultHTML(sess, res, extra) {
    const pct = res.total ? Math.round(res.right / res.total * 100) : 0;
    const L = LABEL[sess.mode];
    const score = res.items.filter((x) => x.ok).length * Number(L.each);
    const mins = U.minutesLabel(res.seconds * 1000);
    const wrong = res.items.filter((x) => !x.ok);
    return `<section class="panel rd-result">
      <div class="rd-result-head">
        <div class="rd-result-num"><strong>${res.right}</strong><span>/ ${res.total}</span><em>${pct}%</em></div>
        <div>
          <p class="eyebrow">${res.automatic ? "时间到 · 自动交卷" : "已交卷"}</p>
          <p class="small muted">用时 ${mins} 分钟 · 这一套按换算分值约 <strong>${score.toFixed(1)}</strong> 分（每题约 ${L.each} 分）。${res.automatic ? "时间到就交，考场不会等你写完。" : ""}</p>
        </div>
      </div>
      ${wrong.length ? `<div class="rd-wrong">
        <div class="section-title">错的 ${wrong.length} 题，逐题定位</div>
        ${wrong.map((it) => `<div class="rd-wrong-item">
          <span class="rd-stmt-n">${sess.mode === "quiz" ? it.id.split("-")[1] * 1 + 1 : it.id}</span>
          <div>
            ${it.q ? `<p class="rd-wrong-q">${U.esc(it.q)}</p>` : ""}
            ${it.text ? `<p class="rd-wrong-q">${U.esc(it.text)}</p>` : ""}
            <p class="rd-wrong-ans">答案 <strong>${sess.mode === "quiz" ? "ABCD"[it.ans] : U.esc(it.ans || sess.mode === "cloze" ? it.ans : "")}</strong>${it.picked !== null && it.picked !== "" ? ` · 你选 ${sess.mode === "quiz" ? "ABCD"[it.picked] : U.esc(it.picked)}` : " · 没作答"}</p>
            ${extra(it)}
          </div>
        </div>`).join("")}
      </div>` : `<p class="small muted">全对。这一套的动作已经对了，换另一题型继续。</p>`}
      <div class="row rd-result-actions">
        <button class="btn primary sm" data-action="rd-again">再练一遍这一套</button>
        <button class="btn soft sm" data-action="rd-switch" data-mode="cloze">选词填空</button>
        <button class="btn soft sm" data-action="rd-switch" data-mode="match">信息匹配</button>
        <button class="btn soft sm" data-action="rd-switch" data-mode="quiz">仔细阅读</button>
        <a class="btn ghost sm" href="#/reading">回阅读首页</a>
        <a class="btn ghost sm" href="#/review">错题进复习板</a>
      </div>
    </section>`;
  }

  function notReady() {
    return `<div class="page rd-page"><div class="empty panel">
      <div class="empty-mark">R</div><p>阅读语料没加载出来。刷新一次，或在电脑上跑构建脚本。</p>
      <div class="row"><a class="btn sm soft" href="#/reading">回阅读首页</a></div>
    </div></div>`;
  }

  App.views.readingDrill = function () {
    const sess = App.readSession;
    /* 没有会话时直接渲染阅读首页，不留「先选一个题型」的死胡同页：
       陌生访客从收藏夹或分享链接进来落到这里，看到空页会以为站坏了。 */
    if (!sess) return App.views.reading();
    const html = sess.mode === "cloze" ? clozeHTML(sess)
      : sess.mode === "match" ? matchHTML(sess) : quizHTML(sess);
    return { html, mount: timerScript(sess) };
  };

  App.readingMeta = { LIMITS, LABEL };
  App.readingStart = startSession;
  App.readingStats = function () {
    const C = cloze(), M = match(), Q = quiz();
    return {
      ready: !!(C && M && Q),
      cloze: C ? (C.blanks || []).length : 0,
      match: M ? (M.statements || []).length : 0,
      quiz: Q ? (Q.passages || []).reduce((n, p) => n + (p.questions || []).length, 0) : 0,
      today: todayReading()
    };
  };
})();
