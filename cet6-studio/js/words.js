/* =========================================================
   词汇模块：整理、抽背、词卡、拼写/听写
   ========================================================= */
App.views = App.views || {};
App.wordSession = null;
App.wordList = { q: "", source: "all", theme: "all" };

(function () {
  const U = App.util;
  const S = App.store;
  const LIB = window.CET6_ESSAY_LIBRARY || { themes: [] };

  function allWords() { return App.words || []; }
  function baseWords() { return allWords().filter((w) => !w.custom); }
  function coreWords() { return allWords().filter((w) => !w.custom && !w.advanced); }
  function advancedWords() { return allWords().filter((w) => !w.custom && w.advanced); }
  function customWords() { return allWords().filter((w) => w.custom); }
  function getWord(id) { return allWords().find((w) => w.id === id); }
  const THEME = { society: "社会", tech: "科技", education: "教育", culture: "文化", environment: "环境", health: "健康", career: "职业", growth: "成长" };

  function audioRow(w) {
    const uk = (w.phonetic && w.phonetic.uk) || "";
    const us = (w.phonetic && w.phonetic.us) || "";
    return `<div class="phonetic-row">
      <span class="phonetic">${uk ? `英 ${U.esc(uk)}` : "英音"}</span>
      ${U.audioBtn(w.id, "uk", w.word)}
      <span class="phonetic">${us ? `美 ${U.esc(us)}` : "美音"}</span>
      ${U.audioBtn(w.id, "us", w.word)}
    </div>`;
  }

  function sensesHTML(w) {
    const list = Array.isArray(w.senses) ? w.senses : [];
    return `<div class="word-reveal">
      <div class="sense-list">
        ${list.length ? list.map((s) => `<div class="sense">
          <div class="sense-pos">${U.esc(s.pos)}</div>
          <div><div class="sense-cn">${U.esc(s.cn)}</div><div class="sense-en">${U.esc(s.en)}</div></div>
        </div>`).join("") : `<div class="sense">
          <div class="sense-pos"></div>
          <div><div class="sense-cn">还没有释义</div><div class="sense-en">回到生词列表点「补释义」，补一句中文就能拿它抽背。</div></div>
        </div>`}
      </div>
      ${w.nuance ? `<div class="nuance"><strong>600 分提示 · </strong>${U.inline(w.nuance)}</div>` : ""}
    </div>`;
  }

  function exampleHTML(w, ex) {
    return `<div class="example">
      <div class="example-en">${U.highlight(ex.en, w.word)}</div>
      <div class="example-cn">${U.esc(ex.cn)}</div>
      <div class="example-tools">
        ${U.sentenceBtn(ex.en, "朗读例句")}
        <button class="btn sm ghost" data-action="shadow-open" data-text="${U.esc(ex.en)}">跟读</button>
        <span class="tag ${ex.type === "exam" ? "gold" : "plain"}">${ex.type === "exam" ? "真题例句" : "原创例句"}</span>
      </div>
    </div>`;
  }

  function examplesHTML(w) {
    const list = w.examples || [];
    const collocations = w.collocations || [];
    if (!list.length && !collocations.length) return "";
    const first = list.slice(0, 2);
    const rest = list.slice(2);
    return `<div class="word-reveal">
      ${first.map((ex) => exampleHTML(w, ex)).join("")}
      ${rest.length ? `<details class="more-examples"><summary>更多例句（${rest.length} 条）</summary>${rest.map((ex) => exampleHTML(w, ex)).join("")}</details>` : ""}
      ${collocations.length ? `<div class="colloc-list">${collocations.map((c) => `<div class="colloc"><b>${U.esc(c.en)}</b><span>${U.esc(c.cn)}</span></div>`).join("")}</div>` : ""}
    </div>`;
  }

  function semItemHTML(item) {
    return `<div class="sem-item">
      <div class="sem-word"><b>${U.esc(item.word)}</b><span>${U.esc(item.pos || "")}</span><em>${U.esc(item.cn || "")}</em></div>
      ${item.note ? `<small>${U.esc(item.note)}</small>` : ""}
    </div>`;
  }

  function semBlockHTML(w) {
    const syn = w.synonyms || [];
    const ant = w.antonyms || [];
    if (!syn.length && !ant.length) return "";
    return `<div class="extra-block sem-block">
      <h4>同义 / 反义</h4>
      ${syn.length ? `<div class="sem-group"><span class="sem-label">同义</span><div class="sem-list">${syn.map(semItemHTML).join("")}</div></div>` : ""}
      ${ant.length ? `<div class="sem-group"><span class="sem-label ant">反义</span><div class="sem-list">${ant.map(semItemHTML).join("")}</div></div>` : ""}
    </div>`;
  }

  function writingPatternsHTML(w) {
    const list = w.writingPatterns || [];
    if (!list.length) return "";
    return `<div class="writing-patterns">
      <div class="writing-use-head"><h4>作文搭配 · 六级用法</h4><span class="tag green">直接可套</span></div>
      ${list.map((p) => `<div class="pattern-row">
        <div class="pattern-head"><code>${U.esc(p.pattern)}</code><span>${U.esc(p.cn)}</span></div>
        ${p.note ? `<div class="pattern-note">${U.esc(p.note)}</div>` : ""}
        ${p.example ? `<div class="pattern-example">${U.highlight(p.example, w.word)}</div>` : ""}
        ${p.example ? `<div class="row" style="margin-top:6px">${U.sentenceBtn(p.example, "朗读示范")}</div>` : ""}
      </div>`).join("")}
    </div>`;
  }

  function customExtrasHTML(w) {
    return `<div class="word-reveal">
      ${w.senses && w.senses.length ? "" : `<div class="extra-block">
        <h4>释义</h4>
        <p class="small muted" style="line-height:1.75">这个词还没有释义。<button class="btn sm ghost" data-action="custom-set-cn" data-id="${U.esc(w.id)}">补一个中文释义</button></p>
      </div>`}
      <div class="extra-block">
        <h4>我的备注</h4>
        <p class="small muted" style="line-height:1.75">${w.note ? U.esc(w.note) : "还没有备注。添加生词时在「备注」里写一句；随时想补的搭配记在下面「笔记」一行。"}</p>
      </div>
      <div class="source-line">${U.esc((w.source && w.source.note) || "手动添加，参与双端同步。")}</div>
    </div>`;
  }

  function extrasHTML(w) {
    if (w.custom) return customExtrasHTML(w);
    if (w.advanced) {
      return `<div class="word-reveal">
        <div class="extra-block">
          <h4>补充提示</h4>
          <p class="small muted" style="line-height:1.8">${U.esc(w.note || "没有额外提示。")}</p>
        </div>
        <div class="source-line">${U.esc((w.source && w.source.note) || "来自手写笔记的词汇层。")}</div>
      </div>`;
    }
    const writing = w.writing || [];
    return `<div class="word-reveal">
      <div class="extra-grid">
        <div class="extra-block">
          <h4>形近 / 易混</h4>
          ${(w.confusables || []).length
            ? w.confusables.map((c) => `<div class="confuse-row"><b>${U.esc(c.word)}</b><span>${U.esc(c.note)}</span></div>`).join("")
            : `<p class="muted">没有高频形近词；重点记搭配和语域。</p>`}
        </div>
        <div class="extra-block">
          <h4>派生词族</h4>
          ${(w.family || []).map((f) => `<p><strong>${U.esc(f.word)}</strong> <span class="faint">${U.esc(f.pos || "")}</span> ${U.esc(f.cn || "")}</p>`).join("") || `<p class="muted">—</p>`}
        </div>
      </div>
      ${semBlockHTML(w)}
      ${w.mnemonic ? `<div class="mnemonic"><strong>记忆点：</strong>${U.inline(w.mnemonic)}</div>` : ""}
      ${writingPatternsHTML(w)}
      ${writing.map((item) => {
        const p = U.promptById(item.promptId);
        const label = p ? p.yearLabel : "写作场景";
        const topic = p ? p.promptCn : "";
        return `<div class="writing-use">
          <div class="writing-use-head">
            <h4>真题作文用法</h4>
            <span class="tag gold">${U.esc(label)}</span>
            ${p ? `<span class="tag plain">${U.esc(p.typeLabel || "议论文")}</span>` : ""}
          </div>
          ${topic ? `<div class="writing-prompt"><strong>题目：</strong>${U.esc(topic)}</div>` : ""}
          <div class="writing-use-label">怎么用</div>
          <div class="writing-prompt">${U.esc(item.use)}</div>
          <div class="writing-use-label">示范句（原创）</div>
          <div class="writing-sentence">${U.highlight(item.sentence, w.word)}</div>
          ${item.note ? `<div class="writing-note">${U.esc(item.note)}</div>` : ""}
          <div class="row" style="margin-top:10px">
            ${U.sentenceBtn(item.sentence, "朗读示范句")}
            ${p ? `<a class="btn sm ghost" href="#/essay/write/${p.id}">看这道题 ${U.icon("arrow")}</a>` : ""}
          </div>
        </div>`;
      }).join("")}
      <div class="source-line">参考词典：${U.esc((w.source && w.source.dict) || "Cambridge / Oxford")}。${U.esc((w.source && w.source.note) || "例句为原创，真题题目标注公开回忆来源。")}</div>
    </div>`;
  }

  function cardTop(w) {
    return `<div class="word-top">
      <div class="word-tags">
        <span class="tag green">${w.custom ? "我的生词" : w.advanced ? "写作高级词" : "CET-6 · 600 目标"}</span>
        ${(w.tags || []).filter((t) => !["我的生词", "暂时不熟", "2026-10", "写作高级词"].includes(t)).slice(0, 3).map((t) => `<span class="tag">${U.esc(t)}</span>`).join("")}
      </div>
      <span class="tag plain">${U.esc(w.pos || "")}</span>
    </div>
    <div class="word-main">
      <div class="word-big" role="heading" aria-level="1">${U.esc(w.word)}</div>
      ${audioRow(w)}
      <div class="pos-line">${U.esc(w.exam || "")}</div>
    </div>`;
  }

  function studyCardHTML(w, stage) {
    if (w.custom) {
      const examples = examplesHTML(w);
      return `<div class="word-card">
        ${cardTop(w)}
        ${stage === 0 ? `<button class="reveal-hint" data-action="advance-stage">点击显示释义 <kbd>空格</kbd></button>` : ""}
        ${stage >= 1 ? sensesHTML(w) : ""}
        ${stage === 1 ? `<button class="reveal-hint" data-action="advance-stage">${examples ? "继续看例句与备注" : "继续看备注"} <kbd>空格</kbd></button>` : ""}
        ${stage >= 2 ? (examples || `<div class="word-reveal"><div class="extra-block"><h4>我的备注</h4><p class="small muted">${w.note ? U.esc(w.note) : "这个词还没有备注。"}</p></div></div>`) : ""}
      </div>`;
    }
    return `<div class="word-card">
      ${cardTop(w)}
      ${stage === 0 ? `<button class="reveal-hint" data-action="advance-stage">点击显示释义 <kbd>空格</kbd></button>` : ""}
      ${stage >= 1 ? sensesHTML(w) : ""}
      ${stage === 1 ? `<button class="reveal-hint" data-action="advance-stage">继续看例句与搭配 <kbd>空格</kbd></button>` : ""}
      ${stage >= 2 ? examplesHTML(w) : ""}
      ${stage === 2 ? `<button class="reveal-hint" data-action="advance-stage">展开形近、同反义、派生与作文用法 <kbd>空格</kbd></button>` : ""}
      ${stage >= 3 ? extrasHTML(w) : ""}
    </div>`;
  }

  function detailCardHTML(w) {
    return `<div class="word-card">
      ${cardTop(w)}
      ${sensesHTML(w)}
      ${examplesHTML(w)}
      ${extrasHTML(w)}
      ${(w.custom || w.advanced) && App.wordDetail ? App.wordDetail(w.word, { skipExample: !!(w.examples && w.examples.length) }) : ""}
      <div class="note-editor">
        <label class="tiny faint" for="wordNote">我的笔记（参与双端同步）</label>
        <textarea id="wordNote" data-note-id="${U.esc(w.id)}" placeholder="比如：总把 attribute 的动词和名词重音搞混…">${U.esc(S.state.notes[w.id] || "")}</textarea>
      </div>
      <div class="word-detail-actions">
        <button class="btn primary" data-action="study-one" data-id="${U.esc(w.id)}">${U.icon("book")} 抽背这个词</button>
        <button class="btn soft" data-action="word-audio" data-id="${U.esc(w.id)}" data-accent="${S.state.settings.accent}">${U.icon("speaker")} 再听一遍</button>
        <a class="btn ghost" href="${w.custom ? "#/words/custom" : "#/words/offline"}">${U.icon("back")} 回词汇</a>
        ${w.custom && w.userAdded ? `<button class="btn ghost danger-text" data-action="remove-custom-word" data-id="${U.esc(w.id)}">移出生词</button>` : ""}
      </div>
    </div>`;
  }

  function progressLine(session) {
    const total = Math.max(session.queue.length, 1);
    const pos = Math.min(session.index + 1, total);
    return `<div class="study-progress">
      <div class="row"><span>抽背队列 ${pos} / ${total}</span><span>已抽背 ${session.done} · 没记住 ${session.again}</span></div>
      <div class="progress"><span style="width:${Math.min(100, (session.done / Math.max(total, 1)) * 100)}%"></span></div>
    </div>`;
  }

  function sessionDoneHTML(session) {
    const minutes = U.minutesLabel(Date.now() - session.start);
    const isThree = session.mode === "three";
    const acc = session.done
      ? Math.round((isThree ? (session.spellCorrect || 0) : (session.done - session.again)) / session.done * 100)
      : 0;
    const backHref = session.back || (session.label === "custom" ? "#/words/custom" : "#/words/offline");
    const againAction = session.label === "custom" ? "review-custom" : "review-random";
    const missedCount = session.missedIds ? session.missedIds.size : 0;
    const retryButton = missedCount
      ? `<button class="btn primary" data-action="review-retry-missed">再练本轮错词 ${missedCount}</button>`
      : `<button class="btn primary" data-action="${againAction}">${U.icon("book")} 再抽一轮</button>`;
    return `<div class="page">
      <div class="session-done panel pad">
        <div class="done-mark">${U.icon("check")}</div>
        <p class="eyebrow">本组完成</p>
        <h1 class="page-title" style="margin-top:6px">${isThree ? "三遍过完了" : "这一轮抽背完成"}</h1>
        <p class="page-sub" style="margin-left:auto;margin-right:auto">${isThree ? `每个词都走过看词、看中文、拼写三遍。拼错的词已经进入复习板${session.reviewScope ? "，可以马上再练本轮错词。" : "，下一轮会在复习板里出现。"}` : "没记住的词已经记入复习板；下一轮可以优先回炉。"}</p>
        <div class="done-stats">
          <div class="done-stat"><strong>${session.done}</strong><span>完成词数</span></div>
          <div class="done-stat"><strong>${acc}%</strong><span>${isThree ? "拼写正确率" : "一次认出率"}</span></div>
          <div class="done-stat"><strong>${minutes}</strong><span>分钟</span></div>
        </div>
        ${isThree && session.peekedCorrect ? `<p class="done-peek tiny faint">其中 ${session.peekedCorrect} 个是先看过拼写再拼对的，按「模糊」记，下一轮还会再来。</p>` : ""}
        <div class="row" style="justify-content:center">
          ${isThree && session.history && session.history.length ? `<button class="btn soft" data-action="three-back">← 回看上一个</button>` : ""}
          ${retryButton}
          <a class="btn soft" href="${backHref}">${session.reviewScope ? "回复习" : "回词汇"}</a>
          <a class="btn ghost" href="#/today">回今日</a>
        </div>
      </div>
    </div>`;
  }

  function emptyQueueHTML() {
    return `<div class="page">
      <div class="session-done panel pad">
        <div class="done-mark">${U.icon("book")}</div>
        <h1 class="page-title">还没有选要抽背的词</h1>
        <p class="page-sub" style="margin-left:auto;margin-right:auto">回词汇页筛选来源或主题，再点“抽背当前结果”；也可以直接随机十个。</p>
        <div class="row" style="justify-content:center;margin-top:22px">
          <button class="btn primary" data-action="review-random">随机抽背 10 个</button>
          <a class="btn ghost" href="#/words">回词汇</a>
        </div>
      </div>
    </div>`;
  }


  function hashSeed(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededOrder(list, seed) {
    const out = list.slice();
    let s = seed || 1;
    for (let i = out.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function quizData(w) {
    const correct = ((w.senses || [])[0] || {}).cn || "";
    const pool = allWords()
      .filter((x) => x.id !== w.id)
      .map((x) => ((x.senses || [])[0] || {}).cn || "")
      .filter((cn) => cn && cn !== correct);
    const samePos = pool.filter((cn) => w.pos && cn && allWords().find((x) => x.id !== w.id && ((x.senses || [])[0] || {}).cn === cn && x.pos === w.pos));
    const source = samePos.length >= 3 ? samePos : pool;
    const picks = [];
    const seen = new Set([correct]);
    seededOrder(source, hashSeed(w.id + S.today())).forEach((cn) => {
      if (picks.length >= 3 || seen.has(cn)) return;
      seen.add(cn);
      picks.push(cn);
    });
    const options = seededOrder([{ cn: correct, correct: true }, ...picks.map((cn) => ({ cn, correct: false }))], hashSeed(w.id + "options"));
    return { options, picked: null };
  }

  function quizPanelHTML(w) {
    const session = App.wordSession;
    const q = session.quiz || (session.quiz = quizData(w));
    const picked = q.picked;
    const isCorrect = picked != null && q.options[picked] && q.options[picked].correct;
    const example = (w.examples || [])[0];
    return `<div class="word-card quiz-panel">
      <div class="word-top">
        <div class="word-tags"><span class="tag gold">选义模式</span><span class="tag plain">${U.esc(w.pos || "")}</span></div>
        <span class="tag">看词选义</span>
      </div>
      <div class="quiz-word">${U.esc(w.word)}</div>
      ${audioRow(w)}
      <p class="quiz-instruction">选出正确的中文释义，再评价这个词。</p>
      <div class="quiz-options">
        ${q.options.map((o, i) => `<button class="quiz-option ${picked != null && o.correct ? "correct" : ""} ${picked === i && !o.correct ? "wrong" : ""}" data-action="quiz-answer" data-index="${i}" ${picked != null ? "disabled" : ""}><span>${String.fromCharCode(65 + i)}</span>${U.esc(o.cn)}</button>`).join("")}
      </div>
      ${picked != null ? `<div class="quiz-feedback ${isCorrect ? "ok" : "bad"}">
        <strong>${isCorrect ? "选对了。" : "正确释义："}</strong>
        ${isCorrect ? "" : `<span>${U.esc(((w.senses || [])[0] || {}).cn || "")}</span>`}
        ${example ? `<div class="quiz-example"><span class="en">${U.esc(example.en)}</span><span class="zh">${U.esc(example.cn || "")}</span></div>` : ""}
      </div>` : `<div class="quiz-hint">先选一个答案，再按下方 1 / 2 / 3 评价。</div>`}
    </div>`;
  }

  function spellPanelHTML(w) {
    const session = App.wordSession;
    const sp = session.spell || (session.spell = { input: "", checked: false, correct: false, attempts: 0 });
    const sense = w.senses[0] || { pos: "", cn: "" };
    return `<div class="word-card spell-panel">
      <div class="word-top">
        <div class="word-tags"><span class="tag gold">拼写模式</span><span class="tag plain">${U.esc(sense.pos)}</span></div>
        <span class="tag">${session.mode === "spell" ? (session.continuous ? "连打 · 拼对自动下一个" : "看中文拼英文") : "听写"}</span>
      </div>
      <div class="spell-cn">${U.esc(sense.cn)}</div>
      <div class="spell-pos">${U.esc(w.pos || "")}</div>
      <div class="row" style="margin-top:16px">
        ${U.audioBtn(w.id, S.state.settings.accent, w.word)}
        <button class="btn sm soft" data-action="replay-word" data-id="${U.esc(w.id)}">${U.icon("speaker")} 再听一次</button>
        <span class="tiny faint">${S.state.settings.accent === "uk" ? "英音" : "美音"} · 可在设置里换</span>
      </div>
      <input id="spellInput" class="spell-input" autocomplete="off" autocapitalize="off" spellcheck="false"
        data-enter="check-spell" placeholder="输入单词，回车检查" value="${U.esc(sp.input)}" aria-label="输入单词">
      <div class="row" style="margin-top:10px">
        <button class="btn primary sm" data-action="check-spell">检查</button>
        <span class="tiny faint">或按回车</span>
      </div>
      <div class="spell-feedback ${sp.checked ? (sp.correct ? "ok" : "bad") : ""}">
        ${sp.checked
          ? (sp.correct
            ? `拼对了。${U.icon("check")} 这个词可以进入下一档。`
            : `还差一点。正确拼写：<strong>${U.esc(w.word)}</strong><div class="diff">${charDiff(sp.input, w.word)}</div>`)
          : `先听发音，再凭记忆拼写。拼错不丢人，错一次才会记住。`}
      </div>
      ${sp.checked ? `<div class="row" style="margin-top:14px">
        ${U.sentenceBtn((w.examples[0] || {}).en || w.word, "听例句")}
        <span class="tag plain">${U.esc((w.examples[0] || {}).cn || "")}</span>
      </div>` : ""}
    </div>`;
  }

  function dictationPanelHTML(w) {
    const session = App.wordSession;
    const d = session.dictation || (session.dictation = { input: "", checked: false, score: 0, attempts: 0 });
    const ex = w.examples[0] || { en: w.word, cn: "" };
    return `<div class="word-card spell-panel">
      <div class="word-top">
        <div class="word-tags"><span class="tag gold">例句听写</span><span class="tag plain">600 分听力</span></div>
        <span class="tag">先听再写</span>
      </div>
      <div class="spell-cn">${U.esc(ex.cn)}</div>
      <div class="spell-pos">听整句，尽量写下你听到的每个词；标点可以先不管。</div>
      <div class="row" style="margin-top:16px">
        <button class="btn soft" data-action="replay-sentence" data-text="${U.esc(ex.en)}">${U.icon("speaker")} 播放句子</button>
        <button class="btn ghost sm" data-action="show-dictation-answer">看原文</button>
        <span class="tiny faint">语速在设置里调</span>
      </div>
      <textarea id="dictationInput" class="answer-box" data-enter="check-dictation" placeholder="听到什么写什么；写不完就点“看原文”对照。" aria-label="听写句子">${U.esc(d.input)}</textarea>
      <div class="row" style="margin-top:10px">
        <button class="btn primary sm" data-action="check-dictation">检查</button>
        ${d.checked ? `<span class="accuracy">词面重合度 ${d.score}%</span>` : ""}
      </div>
      ${d.checked ? `<div class="reference">
        <div class="reference-head">参考原文 · 词级对比</div>
        <div class="diff-view">${dictationDiff(d.input, ex.en)}</div>
      </div>` : ""}
    </div>`;
  }

  function bigDiff(a, b, unit) {
    const A = unit === "char" ? Array.from(a) : a.split(/(\s+)/).filter((x) => x !== "");
    const B = unit === "char" ? Array.from(b) : b.split(/(\s+)/).filter((x) => x !== "");
    const n = A.length, m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      dp[i][j] = A[i - 1].toLowerCase() === B[j - 1].toLowerCase() ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    let i = n, j = m;
    const out = [];
    while (i > 0 && j > 0) {
      if (A[i - 1].toLowerCase() === B[j - 1].toLowerCase()) { out.unshift({ t: "same", v: A[i - 1] }); i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) { out.unshift({ t: "del", v: A[i - 1] }); i--; }
      else { out.unshift({ t: "add", v: B[j - 1] }); j--; }
    }
    while (i > 0) { out.unshift({ t: "del", v: A[i - 1] }); i--; }
    while (j > 0) { out.unshift({ t: "add", v: B[j - 1] }); j--; }
    return out;
  }

  function charDiff(a, b) {
    const d = bigDiff(a, b, "char");
    return d.map((x) => x.t === "same" ? U.esc(x.v) : x.t === "del" ? `<del>${U.esc(x.v)}</del>` : `<ins>${U.esc(x.v)}</ins>`).join("");
  }

  function dictationDiff(a, b) {
    const d = bigDiff(a, b, "word");
    const same = d.filter((x) => x.t === "same" && x.v.trim()).length;
    const total = b.split(/\s+/).filter(Boolean).length || 1;
    const score = Math.round((same / total) * 100);
    if (App.wordSession && App.wordSession.dictation) App.wordSession.dictation.score = score;
    return `<div>${d.map((x) => {
      if (x.t === "same") return U.esc(x.v);
      if (x.t === "add") return `<span class="diff-add">${U.esc(x.v)}</span>`;
      return `<span class="diff-del">${U.esc(x.v)}</span>`;
    }).join(" ")}</div><div class="tiny faint" style="margin-top:6px">绿色 = 你漏掉的参考词；红色删除线 = 你多写或写错的词。重合度 ${score}%，只作词面参考，不等于评分。</div>`;
  }

  function gradeBar(w) {
    return `<div class="study-actions" role="group" aria-label="评价这个词">
      <button class="grade-btn again" data-action="grade" data-grade="1">没记住 <kbd>1</kbd></button>
      <button class="grade-btn hard" data-action="grade" data-grade="2">模糊 <kbd>2</kbd></button>
      <button class="grade-btn good" data-action="grade" data-grade="3">记住了 <kbd>3</kbd></button>
    </div>`;
  }

  /* 我的生词与写作高级词没有精讲词那套手写同反义/派生，就把六级全词的明细
     （频率 / 例句 / 同义 / 近义 / 派生 / 反义）补在评档按钮下面。
     抽背会话里不做成可点——跳去查词会打断当前这一组。 */
  function wordDetailBelow(w, session) {
    if (!w || !App.wordDetail) return "";
    if (!w.custom && !w.advanced) return "";
    if (session && session.mode === "card" && (session.stage || 0) < 1) return "";
    return App.wordDetail(w.word, { clickable: false, skipExample: !!(w.examples && w.examples.length) });
  }

  function spellPref() {
    return S.state.settings.spellMode === "letters" ? "letters" : "type";
  }

  function shuffleSpellLetters(word) {
    const letters = String(word || "").split("");
    if (letters.length < 2) return letters;
    const original = letters.join("");
    const sorted = letters.slice().sort().join("");
    for (let attempt = 0; attempt < 12; attempt++) {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      const joined = letters.join("");
      if (joined !== original && joined !== sorted) return letters;
    }
    return letters.slice(1).concat(letters[0]);
  }

  function ensureSpellState(session, w) {
    if (!session.spellMode) session.spellMode = spellPref();
    if (session.spellWordId !== w.id) {
      session.spellWordId = w.id;
      session.spellOrder = shuffleSpellLetters(w.word);
      session.spellPicks = [];
      session.spellInput = "";
      session.checked = false;
      session.correct = false;
    }
    if (!Array.isArray(session.spellOrder) || !session.spellOrder.length) {
      session.spellOrder = shuffleSpellLetters(w.word);
    }
    if (!Array.isArray(session.spellPicks)) session.spellPicks = [];
  }

  function threeProgressLine(session) {
    const total = Math.max(session.queue.length, 1);
    const pos = Math.min(session.index + 1, total);
    const pass = (session.pass || 0) + 1;
    const done = session.done || 0;
    return `<div class="study-progress three-progress">
      <div class="row"><span>第 ${pos} / ${total} 个词 · 第 ${pass} / 3 遍</span><span>已完成 ${done}</span></div>
      <div class="progress"><span style="width:${Math.min(100, (done / total) * 100)}%"></span></div>
    </div>`;
  }

  function threePassHTML() {
    const session = App.wordSession;
    if (!session) return emptyQueueHTML();
    if (session.index >= session.queue.length) return sessionDoneHTML(session);
    const w = getWord(session.queue[session.index]);
    if (!w) { session.index++; return threePassHTML(); }
    const pass = session.pass || 0;
    const cn = ((w.senses || [])[0] || {}).cn || "";
    const history = session.history || [];
    const modeBar = `<div class="seg" role="group" aria-label="学习模式">
      <button class="active" data-action="set-word-mode" data-mode="three">三遍</button>
      <button data-action="set-word-mode" data-mode="quiz">选义</button>
      <button data-action="set-word-mode" data-mode="dictation">听句</button>
    </div>`;
    let body = "";
    if (pass === 0) {
      body = `<div class="three-kicker">第一遍 · 只看词</div>
        <div class="three-word">${U.esc(w.word)}</div>
        <p class="three-hint">先看这个词，想一想它是什么意思。这一遍不显示释义和例句。</p>
        <div class="three-actions"><button class="btn primary lg" data-action="three-next">下一个</button></div>`;
    } else if (pass === 1) {
      body = `<div class="three-kicker">第二遍 · 只看中文</div>
        <div class="three-cn">${U.esc(cn)}</div>
        <p class="three-hint">先在心里回想英文。想不起来再看；这一遍不显示其他内容。</p>
        ${session.reveal ? `<div class="three-answer">${U.esc(w.word)}</div>` : ""}
        <div class="three-actions">
          ${session.reveal ? "" : `<button class="btn soft" data-action="three-reveal">看单词</button>`}
          <button class="btn primary" data-action="three-next">${session.reveal ? "进入拼写" : "记住了"}</button>
        </div>`;
    } else {
      ensureSpellState(session, w);
      const letters = session.spellMode === "letters";
      const result = session.checked ? `<div class="three-result ${session.correct ? "ok" : "bad"}">
        ${session.correct ? "拼对了。" : "对照正确拼写："}
        ${session.correct ? "" : `<strong>${U.esc(w.word)}</strong>`}
        ${!session.correct ? `<div class="diff">${charDiff(session.spellInput || "", w.word)}</div>` : ""}
      </div>` : "";
      const picks = session.spellPicks || [];
      const slots = `<div class="letter-slots" role="group" aria-label="拼写格">
        ${Array.from({ length: w.word.length }, (_, i) => {
          const ch = picks[i] != null ? session.spellOrder[picks[i]] : "";
          return `<span class="letter-slot ${ch ? "filled" : ""}">${U.esc(ch || "")}</span>`;
        }).join("")}
      </div>`;
      const bank = `<div class="letter-bank" role="group" aria-label="乱序字母">
        ${(session.spellOrder || []).map((ch, i) => `<button class="letter-tile" data-action="spell-pick" data-index="${i}" ${(picks.includes(i) || session.checked) ? "disabled" : ""} aria-label="字母 ${U.esc(ch)}">${U.esc(ch)}</button>`).join("")}
      </div>`;
      const answerUI = letters
        ? `${slots}${bank}<div class="letter-tools"><button class="btn sm ghost" data-action="spell-undo" ${!picks.length || session.checked ? "disabled" : ""}>退格</button><span class="tiny faint">${picks.length} / ${w.word.length}</span></div>`
        : `<input id="threeSpellInput" class="three-input" data-enter="three-check" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入英文" value="${U.esc(session.spellInput || "")}" aria-label="拼写单词">`;
      body = `<div class="three-kicker">第三遍 · 拼写</div>
        <div class="three-cn">${U.esc(cn)}</div>
        <p class="three-hint">${letters ? "看中文，从打乱的字母里点出英文；点错可以退格。" : "看中文，把英文拼出来。拼错也没关系，下一轮会再出现。"}</p>
        ${session.peeked ? `<p class="three-peek tiny">刚才看过拼写，这一遍即使拼对也按「模糊」记，不算掌握。</p>` : ""}
        <div class="spell-mode-row">
          <label class="spell-mode-toggle"><input type="checkbox" data-action="toggle-spell-mode" ${letters ? "checked" : ""}> <span>用乱序字母拼</span></label>
          <span class="tiny faint">${letters ? "字母已打乱" : "键盘输入"}</span>
        </div>
        ${answerUI}
        ${result}
        <div class="three-actions">
          ${session.checked ? `<button class="btn primary" data-action="three-next-word">下一个单词</button>` : `<button class="btn primary" data-action="three-check">检查</button><button class="btn ghost" data-action="three-show">不会，看答案</button>`}
        </div>`;
    }
    return `<div class="page study-wrap three-wrap">
      <div class="study-head">
        <a class="btn sm ghost back" href="${session.back || "#/words"}">${U.icon("back")} 退出</a>
        ${threeProgressLine(session)}
        <div class="study-tools">${modeBar}</div>
      </div>
      <div class="three-topbar">
        <button class="btn sm ghost" data-action="three-back" ${history.length ? "" : "disabled"}>← 上一个</button>
        <div class="three-dots">${[0, 1, 2].map((i) => `<span class="${i === pass ? "active" : i < pass ? "done" : ""}"></span>`).join("")}</div>
        <span class="tiny faint">${w.custom ? "我的生词" : w.advanced ? "写作高级词" : "精讲词"}</span>
      </div>
      <div class="panel three-card">${body}</div>
      <div class="study-foot"><span>第 ${pass + 1} 遍 · 共 3 遍</span><span>← 上一个 · 空格下一个 · Esc 退出</span></div>
    </div>`;
  }

  function studyHTML() {
    const session = App.wordSession;
    if (!session) return emptyQueueHTML();
    if (session.mode === "three") return threePassHTML();
    if (session.index >= session.queue.length) return sessionDoneHTML(session);
    const w = getWord(session.queue[session.index]);
    if (!w) { session.index++; return studyHTML(); }
    return `<div class="page study-wrap">
      <div class="study-head">
        <a class="btn sm ghost back" href="${session.back || "#/words"}">${U.icon("back")} 退出</a>
        ${progressLine(session)}
        <div class="study-tools">
          <div class="seg" role="group" aria-label="学习模式">
            <button class="${session.mode === "three" ? "active" : ""}" data-action="set-word-mode" data-mode="three">三遍</button>
            <button class="${session.mode === "quiz" ? "active" : ""}" data-action="set-word-mode" data-mode="quiz">选义</button>
            <button class="${session.mode === "dictation" ? "active" : ""}" data-action="set-word-mode" data-mode="dictation">听句</button>
          </div>
        </div>
      </div>
      ${session.mode === "card" ? studyCardHTML(w, session.stage || 0) : session.mode === "quiz" ? quizPanelHTML(w) : session.mode === "spell" ? spellPanelHTML(w) : dictationPanelHTML(w)}
      ${session.mode === "quiz" && !(session.quiz && session.quiz.picked != null) ? `<div class="quiz-grade-hint">选完答案后，再评价这个词。</div>` : gradeBar(w)}
      ${wordDetailBelow(w, session)}
      <div class="study-foot">
        <span>${w.custom ? "我的生词" : w.advanced ? "写作高级词" : "精讲词"}</span>
        <span>${session.mode === "card" ? "空格 逐层揭示 · 展完再按一次＝记住了 · 1/2/3 评价 · Esc 退出" : "1/2/3 评价 · Esc 退出"}</span>
      </div>
    </div>`;
  }

  function phraseTotal() {
    return (window.CET6_PHRASE_NOTES && window.CET6_PHRASE_NOTES.groups || []).reduce((n, g) => n + (g.items || []).length, 0);
  }

  function wordSearchText(w) {
    return [
      w.word,
      (w.phonetic && w.phonetic.uk) || "",
      ...(w.senses || []).map((s) => `${s.cn || ""} ${s.en || ""}`),
      ...(w.tags || []),
      ...(w.examples || []).map((e) => `${e.en || ""} ${e.cn || ""}`),
      w.note || ""
    ].join(" ").toLowerCase();
  }

  function wordRowHTML(w) {
    return `<a class="word-row" href="#/words/${encodeURIComponent(w.id)}" data-word-id="${U.esc(w.id)}" data-source="core" data-theme="" data-search="${U.esc(wordSearchText(w))}">
      <div class="word-row-main">
        <div><span class="word-row-word">${U.esc(w.word)}</span><span class="word-row-phon">${U.esc((w.phonetic || {}).uk || "")}</span></div>
        <div class="word-row-cn">${U.esc((w.senses[0] || {}).cn || "")}</div>
      </div>
      <div class="word-row-meta">
        <span class="tag plain">精讲</span>
        <span class="tiny faint">${U.esc((w.tags || []).slice(0, 2).join(" · "))}</span>
      </div>
    </a>`;
  }

  function advancedCardHTML(w) {
    const theme = (w.topics || [])[0] || "";
    const ex = (w.examples || [])[0] || {};
    return `<a class="vocab-card advanced-word-card" href="#/words/${encodeURIComponent(w.id)}" data-word-id="${U.esc(w.id)}" data-source="advanced" data-theme="${U.esc(theme)}" data-search="${U.esc(wordSearchText(w))}">
      <div class="vocab-head">
        <div class="vocab-word"><strong>${U.esc(w.word)}</strong><span>${U.esc(w.pos || "")}</span></div>
        <span class="tag gold">${U.esc(THEME[theme] || "高级")}</span>
      </div>
      <div class="vocab-cn">${U.esc((w.senses[0] || {}).cn || "")}</div>
      <p class="vocab-note">${U.esc(w.note || "")}</p>
      ${ex.en ? `<div class="vocab-example"><p class="en">${U.esc(ex.en)}</p><p class="zh">${U.esc(ex.cn || "")}</p></div>` : ""}
      <span class="advanced-card-link">看用法 ${U.icon("arrow")}</span>
    </a>`;
  }

  function applyWordFilters() {
    const q = (App.wordList.q || "").trim().toLowerCase();
    const source = App.wordList.source || "all";
    const theme = App.wordList.theme || "all";
    let visible = 0;
    const coreVisible = [];
    const advancedVisible = [];
    document.querySelectorAll("#wordList [data-word-id], #advancedList [data-word-id]").forEach((el) => {
      const okSource = source === "all" || el.dataset.source === source;
      const okTheme = theme === "all" || el.dataset.theme === theme;
      const okQ = !q || el.dataset.search.includes(q);
      el.hidden = !(okSource && okTheme && okQ);
      if (el.hidden) return;
      visible += 1;
      if (el.dataset.source === "core") coreVisible.push(el.dataset.wordId);
      else advancedVisible.push(el.dataset.wordId);
    });
    const coreSection = document.getElementById("coreSection");
    const advancedSection = document.getElementById("advancedSection");
    if (coreSection) coreSection.hidden = coreVisible.length === 0;
    if (advancedSection) advancedSection.hidden = advancedVisible.length === 0;
    const count = document.getElementById("listCount");
    if (count) count.textContent = `${visible} 个词`;
    const empty = document.getElementById("wordEmpty");
    if (empty) empty.hidden = visible !== 0;
  }

  function collectVisibleIds() {
    return Array.from(document.querySelectorAll("#wordList [data-word-id], #advancedList [data-word-id]"))
      .filter((el) => !el.hidden)
      .map((el) => el.dataset.wordId);
  }

  function wordHomeHTML() {
    const total = baseWords().length;
    const core = coreWords().length;
    const advanced = advancedWords().length;
    const customCount = customWords().length;
    const phrases = phraseTotal();
    const themeCounts = {};
    advancedWords().forEach((w) => {
      const t = (w.topics || [])[0];
      if (t) themeCounts[t] = (themeCounts[t] || 0) + 1;
    });
    const themes = ["society", "tech", "education", "culture", "environment", "health", "career", "growth"].filter((t) => themeCounts[t]);
    const corePct = total ? Math.round((core / total) * 100) : 0;
    const advancedPct = total ? Math.max(0, 100 - corePct) : 0;
    const activeTheme = App.wordList.theme || "all";
    return `<div class="page word-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">离线 · 精讲与写作</p>
          <h1 class="page-title">线下整理</h1>
          <p class="page-sub">当前 ${total} 个精讲词与写作高级词，带例句、搭配和作文用法；完整词表在“六级全词”，我的生词另有一页。</p>
        </div>
        <div class="head-actions">
          <button class="btn primary" data-action="review-random">${U.icon("book")} 随机抽背 10 个</button>
          <a class="btn soft" href="#/words/read">读一段收词</a>
          <a class="btn ghost" href="#/words">六级全词</a>
        </div>
      </div>
      ${App.wordTabsHTML ? App.wordTabsHTML("offline") : ""}

      <div class="word-map panel">
        <div class="word-map-main">
          <div class="eyebrow">线下整理范围</div>
          <div class="word-map-total"><strong class="count-up" data-count="${total}">${total}</strong><span>个词</span></div>
          <p>精讲 ${core} · 高级 ${advanced}</p>
          <div class="composition-bar" aria-hidden="true">
            <span class="core" style="width:${corePct}%"></span>
            <span class="advanced" style="width:${advancedPct}%"></span>
          </div>
          <div class="composition-legend">
            <span><i class="dot core"></i>精讲 ${core}</span>
            <span><i class="dot advanced"></i>高级 ${advanced}</span>
          </div>
          <p class="tiny faint" style="margin-top:10px">我的生词 <a href="#/words/custom"><strong>${customCount}</strong> 个单独练</a>，不计入这里的抽背。</p>
        </div>
        <div class="word-map-side">
          <div class="eyebrow">按主题找高级词</div>
          <div class="theme-pills">
            ${themes.map((t) => `<button class="theme-pill ${activeTheme === t ? "active" : ""}" data-action="filter-theme" data-theme="${U.esc(t)}" data-theme-chip>${U.esc(THEME[t] || t)}<span>${themeCounts[t]}</span></button>`).join("")}
          </div>
          <p class="tiny faint">短语 ${phrases} 条在“短语”页；完整句在作文的“句型与例句”里。</p>
        </div>
      </div>

      <div class="section-head word-list-head" style="margin-top:24px">
        <div class="section-title">精讲与高级词 <span class="count" id="listCount">${total} 个</span></div>
        <div class="row"><span class="tiny faint">每轮最多 30 个</span><button class="btn sm soft" data-action="review-filtered">抽背当前结果</button></div>
      </div>
      <div class="toolbar word-toolbar">
        <div class="search-wrap">
          ${U.icon("search")}
          <input id="wordSearch" class="search" placeholder="搜英文、中文释义或标签" value="${U.esc(App.wordList.q)}" aria-label="搜索单词">
        </div>
        <div class="filter-row" id="sourceRow">
          ${[["all", "全部"], ["core", "精讲"], ["advanced", "高级"]].map(([k, label]) => `<button class="chip ${(App.wordList.source || "all") === k ? "active" : ""}" data-action="filter-source" data-source="${k}" data-source-chip>${label}</button>`).join("")}
        </div>
        <div class="filter-row" id="themeRow">
          <button class="chip ${activeTheme === "all" ? "active" : ""}" data-action="filter-theme" data-theme="all" data-theme-chip>全部主题</button>
          ${themes.map((t) => `<button class="chip ${activeTheme === t ? "active" : ""}" data-action="filter-theme" data-theme="${U.esc(t)}" data-theme-chip>${U.esc(THEME[t] || t)}</button>`).join("")}
        </div>
      </div>

      <section class="word-section" id="coreSection">
        <div class="word-section-head"><span>精讲词</span><span>${core}</span></div>
        <div class="word-list" id="wordList">${coreWords().map(wordRowHTML).join("")}</div>
      </section>

      <section class="word-section" id="advancedSection">
        <div class="word-section-head"><span>写作高级词</span><span>${advanced}</span></div>
        <div class="vocab-grid" id="advancedList">${advancedWords().map(advancedCardHTML).join("")}</div>
      </section>

      <details class="content-fold word-extra-fold">
        <summary><div class="content-fold-copy"><strong>同义替换与易混辨析</strong><span>${((window.CET6_VOCAB_NOTES || {}).synonymGroups || []).length} 组替换 · ${((window.CET6_VOCAB_NOTES || {}).confusables || []).length} 组易混，写作前查一次</span></div></summary>
        <div class="content-fold-body">${App.wordExtrasHTML ? App.wordExtrasHTML() : ""}</div>
      </details>

      <div class="empty" id="wordEmpty" hidden><div class="empty-mark">∅</div><p>没有匹配的词。换个关键词或筛选条件。</p></div>
    </div>`;
  }


  function customCategory(w) {
    return (w.tags || []).find((t) => !["我的生词", "暂时不熟", "2026-10"].includes(t)) || "";
  }

  const CUSTOM_PAGE = 48;
  const CUSTOM_VIEW = {
    both: { label: "中英", title: "英文和中文都显示" },
    en: { label: "只看英文", title: "隐藏中文释义，只留英文" },
    cn: { label: "只看中文", title: "隐藏英文单词，只留中文释义" }
  };
  const CUSTOM_STATUS = {
    new: { label: "未抽背", cls: "st-new" },
    learning: { label: "没记住", cls: "st-learning" },
    due: { label: "到期", cls: "st-due" },
    mastered: { label: "已掌握", cls: "st-mastered" },
    review: { label: "复习中", cls: "st-review" }
  };
  App.customState = App.customState || { q: "", cat: "all", status: "all", page: 0, view: "both" };

  /* 我的生词和核心词书共用一套「先弱后新、到期优先」的抽背节奏。
     状态直接读 S.statusOf(id)，不另建一份进度，避免和整站复习板分叉。 */
  function customStatusOf(w) {
    const st = S.statusOf(w.id);
    if (st.key === "new") return "new";
    if (st.key === "learning") return "learning";
    if (st.key === "mastered") return "mastered";
    return st.due ? "due" : "review";
  }

  function customCounts(words) {
    const c = { total: words.length, new: 0, learning: 0, due: 0, mastered: 0, review: 0, tagged: 0, pending: 0 };
    words.forEach((w) => {
      c[customStatusOf(w)] += 1;
      if ((w.topics || []).length) c.tagged += 1;
      if (!((w.senses || [])[0] || {}).cn) c.pending += 1;
    });
    return c;
  }

  function customFilteredWords(words) {
    const q = String(App.customState.q || "").trim().toLowerCase();
    const cat = App.customState.cat || "all";
    const status = App.customState.status || "all";
    return words.filter((w) => {
      if (cat !== "all" && customCategory(w) !== cat) return false;
      if (status !== "all" && customStatusOf(w) !== status) return false;
      if (!q) return true;
      const theme = (LIB.themes || []).find((x) => (w.topics || []).includes(x.id));
      const cn = ((w.senses || [])[0] || {}).cn || "";
      return `${w.word} ${cn} ${w.note || ""} ${customCategory(w)} ${theme ? theme.title : ""}`.toLowerCase().indexOf(q) >= 0;
    });
  }

  function customRowHTML(w, n) {
    const cat = customCategory(w);
    const sense = (w.senses || [])[0] || {};
    const cn = sense.cn || "";
    const pos = sense.pos || w.pos || "";
    const status = CUSTOM_STATUS[customStatusOf(w)] || CUSTOM_STATUS.new;
    const view = CUSTOM_VIEW[App.customState.view] ? App.customState.view : "both";
    const cnHTML = cn ? U.esc(cn) : `<span class="tag gold">待补释义</span>`;
    const href = `#/words/${encodeURIComponent(w.id)}`;
    const label = view === "cn" ? (cn || w.word) : w.word;
    return `<div class="full-word-row custom-word-row" data-w="${U.esc(w.word)}">
      <span class="custom-index">${n}</span>
      <a class="full-word-main custom-word-main" href="${href}" aria-label="打开 ${U.esc(label)} 的词卡">
        <div class="custom-word-line">
          ${view === "cn"
            ? `<span class="custom-cn-lead">${cnHTML}</span>`
            : `<span class="full-word-word">${U.esc(w.word)}</span>${pos ? `<span class="full-word-pos">${U.esc(pos)}</span>` : ""}`}
          <span class="full-word-grade custom-grade ${status.cls}">${status.label}</span>
          ${view !== "en" && cat ? `<span class="tag plain custom-cat-tag">${U.esc(cat)}</span>` : ""}
        </div>
        ${view === "both" ? `<div class="full-word-cn">${cnHTML}</div>` : ""}
      </a>
      <div class="row-actions custom-row-actions">
        ${!cn && view !== "en" ? `<button class="btn sm ghost custom-set-cn" data-action="custom-set-cn" data-id="${U.esc(w.id)}">补释义</button>` : ""}
        ${U.sentenceBtn(w.word, "听")}
        ${w.userAdded ? `<button class="icon-btn custom-remove" data-action="remove-custom-word" data-id="${U.esc(w.id)}" title="移出生词" aria-label="移出 ${U.esc(w.word)}">${U.icon("trash")}</button>` : ""}
      </div>
    </div>`;
  }

  /* 抽背队列：没记住 → 到期 → 未抽背 → 复习中 → 已掌握。
     同一档内按到期日、词形排，既不会每次随机换一批，也不会一直卡在旧词。 */
  function customPool(mode) {
    const all = customWords().slice();
    const rank = (w) => {
      const key = customStatusOf(w);
      return key === "learning" ? 0 : key === "due" ? 1 : key === "new" ? 2 : key === "review" ? 3 : 4;
    };
    const dueKey = (w) => {
      const p = S.progressFor(w.id);
      return (p && p.due) || "9999-99-99";
    };
    let pool = all.sort((a, b) =>
      rank(a) - rank(b) || String(dueKey(a)).localeCompare(String(dueKey(b))) || String(a.word).localeCompare(String(b.word))
    );
    if (mode === "weak") pool = pool.filter((w) => customStatusOf(w) === "learning");
    if (mode === "new") pool = pool.filter((w) => customStatusOf(w) === "new");
    return pool;
  }

  function startCustomStudy(mode) {
    const pool = customPool(mode);
    if (!pool.length) {
      U.toast(mode === "weak" ? "暂时没有「没记住」的生词" : mode === "new" ? "暂时没有未抽背的生词" : "还没有我的生词");
      return;
    }
    App.startWordSession("single", pool.slice(0, 20).map((w) => w.id), { back: "#/words/custom" });
  }

  /* 导入时没查到释义的词：点一下就补。补完立即能抽背、跟着同步走。 */
  App.actions["custom-set-cn"] = (el) => {
    const id = el && el.dataset ? el.dataset.id : "";
    const w = (S.state.customWords || []).find((x) => x.id === id);
    if (!w) return;
    const cur = (w.senses && w.senses[0] && w.senses[0].cn) || "";
    const next = window.prompt("给「" + w.word + "」补一个中文释义", cur);
    if (next == null) return;
    const cn = String(next).trim().slice(0, 60);
    if (!cn) { U.toast("释义不能为空"); return; }
    w.senses = [{ pos: (w.senses && w.senses[0] && w.senses[0].pos) || "", cn, en: "" }];
    if (/^导入词表 · 释义待补$/.test(String(w.note || ""))) w.note = "";
    S.save();
    App.rebuildWords();
    App.render();
    U.toast("「" + w.word + "」已补上释义");
  };

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1200);
  }

  function csvCell(v) {
    const s = String(v == null ? "" : v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function customExportRows() {
    return customWords().map((w) => {
      const sense = (w.senses || [])[0] || {};
      const ex = (w.examples || [])[0] || {};
      return {
        word: w.word,
        pos: sense.pos || w.pos || "",
        cn: sense.cn || "",
        note: w.note || "",
        topic: (w.topics || [])[0] || "",
        category: customCategory(w),
        example: ex.en || ""
      };
    });
  }

  function parseDelimited(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "");
    const lines = clean.split(/\r?\n/).filter((l) => l.trim());
    if (!lines.length) return [];
    const delim = lines[0].includes("\t") ? "\t" : ",";
    return lines.map((line) => {
      const cells = [];
      let cur = "";
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quoted) {
          if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
          else if (ch === '"') quoted = false;
          else cur += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === delim) { cells.push(cur); cur = ""; }
        else cur += ch;
      }
      cells.push(cur);
      return cells.map((x) => x.trim());
    });
  }

  function normalizeImportTopic(raw) {
    if (!raw) return "";
    const s = String(raw).trim().toLowerCase();
    if (THEME[s]) return s;
    const found = Object.entries(THEME).find(([, label]) => label === String(raw).trim());
    return found ? found[0] : "";
  }

  /* ---------- 词表导入：CSV / TSV / JSON / Word（.docx） ---------- */

  /* docx 本质是个 zip。这里只做读：找中央目录 → 取 word/document.xml → 解压。
     deflate 用浏览器自带的 DecompressionStream，不引第三方库，离线也能用。 */
  function u16(dv, at) { return dv.getUint16(at, true); }
  function u32(dv, at) { return dv.getUint32(at, true); }

  function docxEntry(bytes, want) {
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let eocd = -1;
    for (let i = bytes.length - 22, min = Math.max(0, bytes.length - 66000); i >= min; i--) {
      if (u32(dv, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return null;
    const count = u16(dv, eocd + 10);
    let at = u32(dv, eocd + 16);
    for (let n = 0; n < count && at + 46 <= bytes.length; n++) {
      if (u32(dv, at) !== 0x02014b50) return null;
      const method = u16(dv, at + 10);
      const compSize = u32(dv, at + 20);
      const nameLen = u16(dv, at + 28);
      const extraLen = u16(dv, at + 30);
      const commentLen = u16(dv, at + 32);
      const localAt = u32(dv, at + 42);
      const name = new TextDecoder("utf-8").decode(bytes.subarray(at + 46, at + 46 + nameLen));
      if (name === want && u32(dv, localAt) === 0x04034b50) {
        const lNameLen = u16(dv, localAt + 26);
        const lExtraLen = u16(dv, localAt + 28);
        const dataAt = localAt + 30 + lNameLen + lExtraLen;
        return { method, data: bytes.subarray(dataAt, dataAt + compSize) };
      }
      at += 46 + nameLen + extraLen + commentLen;
    }
    return null;
  }

  /* 段落 → 换行；单元格 → 制表符（表格型词表 word|释义 也能读成 TSV） */
  function docxPlain(xml) {
    const withBreaks = String(xml || "")
      .replace(/<w:tab[^>]*\/>/g, "\t")
      .replace(/<w:br[^>]*\/>/g, "\n")
      .replace(/<\/w:tc>/g, "\t")
      .replace(/<\/w:tr>/g, "\n")
      .replace(/<\/w:p>/g, "\n");
    return withBreaks.replace(/<[^>]+>/g, "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(Number(d)))
      .replace(/&amp;/g, "&");
  }

  async function docxText(bytes) {
    const hit = docxEntry(bytes, "word/document.xml");
    if (!hit) throw new Error("no-document");
    let data = hit.data;
    if (hit.method === 8) {
      if (typeof DecompressionStream !== "function") throw new Error("no-inflate");
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else if (hit.method !== 0) {
      throw new Error("unsupported-compression");
    }
    return docxPlain(new TextDecoder("utf-8").decode(data));
  }

  /* 纯英文词表：从站内词库拿释义（高频用复核版），查不到返回空串。
     六级全词表之外再查「词表外补充释义」：四级词表那批词 + 生词本词典里的词，
     这样导入 comprise / emit / vaccine 这类词也不会空着。 */
  const SITE_GLOSS = new Map();
  function siteGloss(word) {
    const w = String(word || "").toLowerCase();
    if (SITE_GLOSS.has(w)) return SITE_GLOSS.get(w);
    const row = (window.CET6_FULL_WORDS || []).find((r) => String(r[0]).toLowerCase() === w);
    let out = "";
    if (row) {
      const base = String(row[2] || "");
      out = String((App.fullWordGloss ? App.fullWordGloss(w, base) : base) || "").trim();
    }
    if (!out) out = String((window.CET6_GLOSS_EXTRA || {})[w] || "").trim();
    SITE_GLOSS.set(w, out);
    return out;
  }

  /* 已收进生词、但还没有释义的词：打开「我的生词」时自动补一次，补得到就存盘并同步 */
  let glossFillToasted = false;
  function fillCustomGloss() {
    let filled = 0;
    (S.state.customWords || []).forEach((cw) => {
      const sense = (cw.senses || [])[0] || {};
      if (String(sense.cn || "").trim()) return;
      const gloss = siteGloss(cw.word);
      if (!gloss) return;
      cw.senses = [{ pos: String(sense.pos || ""), cn: gloss, en: "" }];
      if (cw.note === "导入词表 · 释义待补") cw.note = "";
      filled += 1;
    });
    if (filled) {
      S.save();
      App.rebuildWords();
      if (!glossFillToasted) {
        glossFillToasted = true;
        U.toast(`已补上 ${filled} 个词的释义`);
      }
    }
    return filled;
  }

  function importCustomText(text, filename) {
    const raw = String(text || "").replace(/^\uFEFF/, "");
    let rows = [];
    if (/\.json$/i.test(filename) || /^\s*[\[{]/.test(raw)) {
      try {
        const data = JSON.parse(raw);
        const list = Array.isArray(data) ? data : (data.words || data.items || []);
        rows = list.map((x) => {
          const sense = (x.senses && x.senses[0]) || {};
          return [x.word || x.term || "", x.pos || sense.pos || "", x.cn || sense.cn || x.meaning || "", x.note || "", x.topic || (x.topics && x.topics[0]) || "", x.category || "", x.example || ((x.examples && x.examples[0]) || {}).en || ""];
        });
      } catch (e) {
        U.toast("JSON 解析失败");
        return;
      }
    } else {
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      /* 一行一个词、没有分隔符的表（Word 直接导出来的最常见）：
         只有英文也认，释义后面自动补；「word 中文」这种空格分隔的也认。 */
      const looksBare = lines.length > 0 && lines.every((l) => !/[\t,，;；]/.test(l));
      if (looksBare) {
        rows = lines.map((line) => {
          const cleaned = line.replace(/^\s*(?:[-*•·]|\d+[.)、])\s*/, "").replace(/[.。;；]\s*$/, "").trim();
          const pair = cleaned.match(/^([A-Za-z][A-Za-z'’ -]*?)\s+([\u4e00-\u9fa5][\s\S]*)$/);
          if (pair) return [pair[1].trim(), "", pair[2].trim(), "", "", "", ""];
          return [cleaned, "", "", "", "", "", ""];
        });
      } else {
        const table = parseDelimited(raw);
        if (!table.length) { U.toast("文件是空的"); return; }
        const head = table[0].map((x) => x.toLowerCase());
        const hasHeader = head.some((x) => ["word", "term", "单词", "英文"].includes(x));
        if (hasHeader) {
          const find = (names) => head.findIndex((x) => names.includes(x));
          const wi = find(["word", "term", "单词", "英文"]);
          const pi = find(["pos", "词性"]);
          const ci = find(["cn", "meaning", "definition", "释义", "中文"]);
          const ni = find(["note", "备注"]);
          const ti = find(["topic", "主题"]);
          const cati = find(["category", "类别"]);
          const ei = find(["example", "例句"]);
          rows = table.slice(1).map((r) => [r[wi] || "", r[pi] || "", r[ci] || r[wi + 1] || "", r[ni] || "", r[ti] || "", r[cati] || "", r[ei] || ""]);
        } else {
          rows = table.map((r) => [r[0] || "", "", r[1] || "", r[2] || "", "", "", ""]);
        }
      }
    }
    const seen = new Set();
    let added = 0;
    let skipped = 0;
    let autoGloss = 0;
    let pending = 0;
    let inLib = 0;
    rows.forEach(([word, pos, cn, note, topic, category, example]) => {
      const w = String(word || "").trim().replace(/\s+/g, " ").toLowerCase();
      let meaning = String(cn || "").trim();
      if (!w) { skipped += 1; return; }
      if (!/^[a-z][a-z' -]*$/.test(w)) { skipped += 1; return; }
      if (seen.has(w)) return;
      seen.add(w);
      if ((S.state.customWords || []).some((x) => String(x.word || "").toLowerCase() === w)) { skipped += 1; return; }
      if ((App.words || []).some((x) => String(x.word || "").toLowerCase() === w)) { inLib += 1; return; }
      if (!meaning) {
        meaning = siteGloss(w);
        if (meaning) autoGloss += 1;
      }
      if (!meaning) pending += 1;
      const r = S.addCustomWord({
        word: w, cn: meaning, pos: String(pos || ""),
        note: String(note || "") || (meaning ? "" : "导入词表 · 释义待补"),
        allowEmptyCn: !meaning,
        topics: normalizeImportTopic(topic) ? [normalizeImportTopic(topic)] : [],
        example: example || "",
        tags: ["导入", ...(category ? [category] : [])]
      });
      if (r.ok) added += 1; else skipped += 1;
    });
    App.rebuildWords();
    App.render();
    if (!rows.length) { U.toast("没读到词，看看文件里是不是一行一个词"); return; }
    const extra = [];
    if (autoGloss) extra.push(`${autoGloss} 个自动补了释义`);
    if (pending) extra.push(`${pending} 个待补释义`);
    if (inLib) extra.push(`${inLib} 个词库里已有`);
    U.toast(`导入 ${added} 个${skipped ? `，跳过 ${skipped} 个` : ""}${extra.length ? " · " + extra.join(" · ") : ""}`);
  }

  App.importCustomText = importCustomText;
  App.docxText = docxText;
  App.fillCustomGloss = fillCustomGloss;

  function customWordsHTML() {
    fillCustomGloss();
    const words = customWords();
    const counts = customCounts(words);
    const catMap = {};
    words.forEach((w) => { const c = customCategory(w); if (c) catMap[c] = (catMap[c] || 0) + 1; });
    const catOrder = ["学术", "情绪", "社会", "文化", "自然", "职场", "日常", "科技", "健康", "成长"];
    const cats = catOrder.filter((c) => catMap[c]).map((c) => [c, catMap[c]]);
    const state = App.customState;
    const view = CUSTOM_VIEW[state.view] ? state.view : "both";
    const filtered = customFilteredWords(words);
    const totalPages = Math.max(1, Math.ceil(filtered.length / CUSTOM_PAGE));
    if (state.page >= totalPages) state.page = totalPages - 1;
    const page = Math.max(0, state.page);
    const slice = filtered.slice(page * CUSTOM_PAGE, page * CUSTOM_PAGE + CUSTOM_PAGE);
    const started = counts.total - counts.new;
    const statusChips = [
      ["all", "全部 " + counts.total],
      ["new", "未抽背 " + counts.new],
      ["learning", "没记住 " + counts.learning],
      ["due", "到期 " + counts.due],
      ["mastered", "已掌握 " + counts.mastered],
      ["review", "复习中 " + counts.review]
    ];
    return `<div class="page custom-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">我的生词 · ${counts.total} 词</p>
          <h1 class="page-title">我的生词</h1>
          <p class="page-sub">把暂时不熟的词收在这里。按状态和类别筛选，每页 48 个；抽背按「没记住 → 到期 → 新词」排队，20 个一组。</p>
        </div>
        <div class="head-actions"><button class="btn soft" data-action="focus-custom-add">添加生词</button><a class="btn ghost" href="#/words">回词汇</a></div>
      </div>
      ${App.wordTabsHTML ? App.wordTabsHTML("custom") : ""}

      ${words.length ? `<div class="core-hero panel custom-hero">
        <div class="core-hero-main">
          <div class="eyebrow">抽背 · 每组 20 · 每页 48</div>
          <strong>已抽背 ${started} / ${counts.total}</strong>
          <div class="progress" aria-hidden="true"><span style="width:${Math.min(100, (started / Math.max(1, counts.total)) * 100)}%"></span></div>
          <p>未抽背 ${counts.new} · 没记住 ${counts.learning} · 到期 ${counts.due} · 已掌握 ${counts.mastered}；已归主题 ${counts.tagged} 个。先抽没记住和到期，再补新词。</p>
        </div>
        <div class="core-hero-actions">
          <button class="btn primary" data-action="review-custom">${U.icon("book")} ${started ? "继续抽背 20 个" : "抽背 20 个"}</button>
          ${counts.learning ? `<button class="btn soft" data-action="review-custom-weak">只背没记住 ${counts.learning}</button>` : ""}
          ${counts.new ? `<button class="btn ghost" data-action="review-custom-new">背未抽过 ${counts.new}</button>` : ""}
        </div>
      </div>` : ""}

      ${words.length ? `<div class="core-toolbar custom-toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="customSearch" class="search" placeholder="搜英文、中文或备注" aria-label="搜索我的生词" value="${U.esc(state.q)}"></div>
        <div class="custom-view-row">
          <div class="custom-view" role="group" aria-label="列表显示语言">
            <span class="tiny faint">显示</span>
            ${Object.keys(CUSTOM_VIEW).map((k) => `<button class="chip ${view === k ? "active" : ""}" data-action="custom-view" data-view="${k}" aria-pressed="${view === k}" title="${CUSTOM_VIEW[k].title}">${CUSTOM_VIEW[k].label}</button>`).join("")}
          </div>
          <span class="tiny faint" id="customCount">${filtered.length} 个结果</span>
        </div>
      </div>
      ${filtered.length ? `<div class="full-word-pager custom-pager custom-pager-top">
        <button class="btn sm ghost" data-action="custom-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""}>上一页</button>
        <span class="tiny faint">第 ${page + 1} / ${totalPages} 页 · 共 ${filtered.length} 词</span>
        <button class="btn sm ghost" data-action="custom-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""}>下一页</button>
      </div>` : ""}
      <div class="full-grade-row core-grade-row custom-status-row" aria-label="按抽背状态筛选">
        <span class="tiny faint">状态</span>
        ${statusChips.map(([k, label]) => `<button class="chip ${state.status === k ? "active" : ""}" data-action="custom-status" data-status="${k}">${label}</button>`).join("")}
      </div>
      <div class="filter-row custom-cat-row" id="customCats">
        <button class="chip ${state.cat === "all" ? "active" : ""}" data-action="custom-cat" data-cat="all">全部 ${words.length}</button>
        ${cats.map(([c, n]) => `<button class="chip ${state.cat === c ? "active" : ""}" data-action="custom-cat" data-cat="${U.esc(c)}">${U.esc(c)} ${n}</button>`).join("")}
      </div>
      <div class="custom-word-list" id="customList" data-view="${view}">${slice.map((w, i) => customRowHTML(w, page * CUSTOM_PAGE + i + 1)).join("")}</div>
      ${filtered.length ? "" : `<div class="empty custom-empty"><div class="empty-mark">∅</div><p>没有匹配的词。换个关键词、状态或类别。</p></div>`}
      ${filtered.length ? `<div class="full-word-pager custom-pager">
        <button class="btn sm ghost" data-action="custom-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""}>上一页</button>
        <span class="tiny faint">第 ${page + 1} / ${totalPages} 页 · 共 ${filtered.length} 词</span>
        <button class="btn sm ghost" data-action="custom-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""}>下一页</button>
      </div>` : ""}` : `<div class="empty custom-empty"><div class="empty-mark">Aa</div><p>还没有自己的生词。先加一个今天卡住的词。</p><button class="btn sm soft" data-action="focus-custom-add">去添加</button></div>`}
      <details class="content-fold custom-add-fold">
        <summary><div class="content-fold-copy"><strong>添加一个生词</strong><span>单词、释义、主题和备注；点开填写</span></div></summary>
        <div class="content-fold-body"><div class="custom-add">
        <div class="custom-add-copy">
          <div class="section-title">添加一个生词</div>
          <p>写下单词和释义。选一个主题，这个词会同时出现在对应主题素材页。</p>
        </div>
        <form class="custom-form" data-form="custom-word">
          <label><span>单词</span><input id="customWord" name="customWord" placeholder="例如：conducive" autocomplete="off" spellcheck="false" required></label>
          <label><span>中文释义</span><input id="customMeaning" name="customMeaning" placeholder="有助于……的" autocomplete="off" required></label>
          <label><span>主题（可选）</span><select id="customTheme" name="customTheme"><option value="">不归类</option>${(LIB.themes || []).map((t) => `<option value="${U.esc(t.id)}">${U.esc(t.title)}</option>`).join("")}</select></label>
          <label class="custom-note-field"><span>备注（可选）</span><input id="customNote" name="customNote" placeholder="例如：2024.12 阅读里卡住的那句" autocomplete="off"></label>
          <button class="btn primary" type="submit">加入生词</button>
        </form>
        <p class="tiny faint custom-add-hint">批量整理时，把整批词直接发我，我按精讲卡格式补进代码版词库。</p>
        </div></div>
      </details>

      <details class="content-fold custom-io-fold">
        <summary><div class="content-fold-copy"><strong>导入 / 导出</strong><span>Word / CSV / TSV / JSON；一行一个词，释义自动补</span></div></summary>
        <div class="content-fold-body"><div class="custom-io">
          <div>
            <p>Word（.docx）、CSV、TSV、JSON 都行。<b>一行一个英文词就够了</b>，释义会自动从本站词库补（六级全词 + 四级常用词 + 生词本词典里的词）；补不到的标「待补释义」，点一下就能补。CSV 列名用 word、pos、cn、note、topic、example，Anki 可直接导入 TSV；旧版 .doc 请先在 Word 里另存为 .docx。</p>
          </div>
          <div class="row">
            <button class="btn sm soft" data-action="export-custom-csv">导出 CSV</button>
            <button class="btn sm soft" data-action="export-custom-anki">导出 Anki</button>
            <button class="btn sm ghost" data-action="export-custom-json">导出 JSON</button>
            <button class="btn sm ghost" data-action="import-custom">导入词表</button>
            <input id="customImportFile" type="file" accept=".docx,.doc,.csv,.tsv,.txt,.json,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/csv,text/tab-separated-values,text/plain,application/json" hidden>
          </div>
        </div></div>
      </details>

    </div>`;
  }

  function bindStudyKeys() {
    const handler = (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      const isField = tag === "input" || tag === "textarea" || tag === "select";
      if (isField) {
        /* 词卡上的「记用法」输入框：回车保存、Esc 收起，跟全词背诵卡一致 */
        if (e.target.id === "wuInput" && e.key === "Enter") {
          e.preventDefault();
          App.actions["wu-save"]?.(e.target);
        } else if (e.target.id === "wuInput" && e.key === "Escape") {
          e.preventDefault();
          App.actions["wu-cancel"]?.();
        }
        if (e.key === "Enter" && e.target.dataset.enter === "check-spell") {
          e.preventDefault();
          App.actions["check-spell"]?.();
        }
        if (e.key === "Enter" && (e.target.dataset.enter === "check-dictation") && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          App.actions["check-dictation"]?.();
        }
        if (e.key === "Enter" && e.target.dataset.enter === "three-check") {
          e.preventDefault();
          App.actions["three-check"]?.();
        }
        return;
      }
      if (App.wordSession && App.wordSession.mode === "three") {
        const s = App.wordSession;
        if (s.pass === 2 && s.spellMode === "letters" && !s.checked) {
          if (e.key === "Backspace") {
            e.preventDefault();
            App.actions["spell-undo"]?.();
            return;
          }
          if (/^[a-zA-Z]$/.test(e.key)) {
            const idx = (s.spellOrder || []).findIndex((ch, i) => String(ch).toLowerCase() === e.key.toLowerCase() && !(s.spellPicks || []).includes(i));
            if (idx >= 0) {
              e.preventDefault();
              App.actions["spell-pick"]?.({ dataset: { index: String(idx) } });
              return;
            }
          }
        }
        if (e.key === "ArrowLeft" || e.key === "Backspace") {
          e.preventDefault();
          App.actions["three-back"]?.();
          return;
        }
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          const pass = App.wordSession.pass || 0;
          if (pass < 2) App.actions["three-next"]?.();
          else if (!App.wordSession.checked) App.actions["three-check"]?.();
          else App.actions["three-next-word"]?.();
          return;
        }
      }
      /* 抽背卡（线下整理 / 我的生词 / 写作高级词）空格两步：
         还有没展开的内容就先展开一层；整张卡都展开后再按一次空格＝判「记住了」并跳下一个。
         判据是卡上还有没有 .reveal-hint 那颗「点击显示释义」按钮，不写死层数——
         精讲词有四层、生词只有两层。选义（quiz）不拦空格，焦点在选项上时仍能用空格选中。 */
      if ((e.key === " " || e.key === "Enter") && App.wordSession && App.wordSession.mode === "card") {
        e.preventDefault();
        const card = document.querySelector(".word-card");
        if (card && card.querySelector(".reveal-hint")) { App.actions["advance-stage"]?.(); return; }
        App.actions.grade({ dataset: { grade: "3" } });
        return;
      }
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        if (App.wordSession && App.wordSession.mode === "three") return;
        e.preventDefault();
        App.actions.grade(Number(e.key));
      }
      if (e.key === "Escape") location.hash = "#/words";
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }

  App.views.words = function () {
    return {
      html: wordHomeHTML(),
      mount() {
        const search = document.getElementById("wordSearch");
        if (search) {
          search.addEventListener("input", () => {
            App.wordList.q = search.value;
            applyWordFilters();
          });
        }
        applyWordFilters();
      }
    };
  };

  App.views.customWords = function () {
    return {
      html: customWordsHTML(),
      mount() {
        /* 从六级全词的"搜不到"跳过来：展开添加表单、预填词形，用户只补释义 */
        if (App.customSeed) {
          const fold = document.querySelector(".custom-add-fold");
          const word = document.getElementById("customWord");
          if (fold) fold.open = true;
          if (word) {
            word.value = App.customSeed;
            setTimeout(() => {
              const m = document.getElementById("customMeaning");
              (m || word).focus();
            }, 40);
          }
          App.customSeed = null;
        }
        const search = document.getElementById("customSearch");
        if (search) {
          search.value = App.customState.q || "";
          let timer = null;
          search.addEventListener("input", () => {
            App.customState.q = search.value;
            App.customState.page = 0;
            clearTimeout(timer);
            timer = setTimeout(() => {
              App.customFocusSearch = true;
              App.render();
            }, 160);
          });
        }
        if (App.customFocusSearch) {
          App.customFocusSearch = false;
          const again = document.getElementById("customSearch");
          if (again) {
            again.focus();
            const end = again.value.length;
            try { again.setSelectionRange(end, end); } catch (e) {}
          }
        }
        const importFile = document.getElementById("customImportFile");
        if (importFile) {
          importFile.addEventListener("change", async () => {
            const f = importFile.files && importFile.files[0];
            importFile.value = "";
            if (!f) return;
            let bytes;
            try {
              bytes = new Uint8Array(await f.arrayBuffer());
            } catch (e) { U.toast("这个文件没读出来，换一个试试"); return; }
            const head = bytes.length >= 2 ? ((bytes[0] << 8) | bytes[1]) : 0;
            if (head === 0x504b) {
              /* zip（.docx / .docm） */
              try {
                importCustomText(await docxText(bytes), f.name);
              } catch (e) {
                U.toast("这个 Word 没读出来，试试另存为 .docx 或 .txt");
              }
              return;
            }
            if (head === 0xd0cf) { U.toast("这是旧版 .doc，请先在 Word 里另存为 .docx 或 .txt"); return; }
            importCustomText(new TextDecoder("utf-8").decode(bytes), f.name);
          });
        }
        const form = document.querySelector('[data-form="custom-word"]');
        if (!form) return;
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const word = document.getElementById("customWord");
          const meaning = document.getElementById("customMeaning");
          const note = document.getElementById("customNote");
          const theme = document.getElementById("customTheme");
          const r = S.addCustomWord({ word: word.value, cn: meaning.value, note: note.value, topics: theme && theme.value ? [theme.value] : [] });
          U.toast(r.msg);
          if (!r.ok) return;
          App.rebuildWords();
          App.customState = { q: "", cat: "all", status: "all", page: 9999, view: App.customState.view || "both" };
          App.render();
          setTimeout(() => document.getElementById("customWord")?.focus(), 40);
        });
      }
    };
  };

  App.views.wordDetail = function (id) {
    const w = getWord(id);
    if (!w) return { html: `<div class="page"><div class="empty">没有找到这个词。<p><a class="btn sm ghost" href="#/words">回词汇</a></p></div></div>` };
    const kind = w.custom ? "我的生词" : w.advanced ? "写作高级词" : "精讲词";
    return {
      html: `<div class="page study-wrap">
        <div class="page-head" style="margin-bottom:16px">
          <div><p class="eyebrow">词条详情</p><h1 class="page-title">${U.esc(w.word)}</h1></div>
          <div class="head-actions"><span class="tag green">${kind}</span></div>
        </div>
        ${detailCardHTML(w)}
      </div>`,
      mount() {
        const note = document.getElementById("wordNote");
        if (note) {
          let t;
          note.addEventListener("input", () => {
            clearTimeout(t);
            t = setTimeout(() => S.setNote(id, note.value), 350);
          });
        }
        /* 点开词卡就读一遍：有本地真人 mp3 的用本地，没有的自动回落到词典发音 */
        if (S.state.settings.autoAudio) {
          App.audio.word(w.id, S.state.settings.accent, document.querySelector('[data-action="word-audio"]'));
        }
      }
    };
  };

  App.views.wordStudy = function () {
    if (!App.wordSession) {
      App.wordSession = {
        queue: S.buildQueue("due"),
        index: 0,
        pass: 0,
        stage: 0,
        mode: "three",
        done: 0,
        again: 0,
        spellCorrect: 0,
        reinserted: new Set(),
        graded: new Set(),
        history: [],
        reveal: false,
        peeked: false,
        checked: false,
        correct: false,
        spellInput: "",
        spellMode: spellPref(),
        spellWordId: "",
        spellOrder: [],
        spellPicks: [],
        start: Date.now(),
        spell: null,
        dictation: null,
        quiz: null
      };
    }
    return {
      html: studyHTML(),
      mount() {
        const cleanupKeys = bindStudyKeys();
        const input = document.getElementById("spellInput");
        const dInput = document.getElementById("dictationInput");
        const threeInput = document.getElementById("threeSpellInput");
        if (input) input.focus();
        if (dInput) dInput.focus();
        if (threeInput) threeInput.focus();
        /* 进入这张卡就读一遍，受"打开词卡自动发音"控制。
           原来分两段 setTimeout(220/260ms) 再读、靠比对下标防快翻串词；
           现在同一帧内直接读——App.audio 内部先 stop()，不需要延时，也不会读到别的词。 */
        const ses = App.wordSession;
        if (ses && (ses.mode === "card" || ses.mode === "quiz" || ses.mode === "spell") && S.state.settings.autoAudio) {
          const w = getWord(ses.queue[ses.index]);
          if (w) App.audio.word(w.id, S.state.settings.accent,
            document.querySelector('[data-action="word-audio"], [data-action="replay-word"]'));
        }
        return cleanupKeys;
      }
    };
  };

  App.startWordSession = function (mode, ids, meta = {}) {
    const queue = ids && ids.length ? ids.slice() : S.buildQueue(mode || "due");
    App.wordSession = {
      queue,
      index: 0,
      pass: 0,
      stage: 0,
      mode: "three",
      done: 0,
      again: 0,
      spellCorrect: 0,
      reinserted: new Set(),
      graded: new Set(),
      history: [],
      reveal: false,
      peeked: false,
      checked: false,
      correct: false,
      spellInput: "",
      spellMode: spellPref(),
      spellWordId: "",
      spellOrder: [],
      spellPicks: [],
      start: Date.now(),
      spell: null,
      dictation: null,
      quiz: null,
      continuous: false,
      missedIds: new Set(),
      reviewScope: meta.reviewScope || null,
      label: (mode === "single" && ids && ids.length && (App.words || []).find((w) => w.id === ids[0])?.custom) ? "custom" : (mode || "due"),
      back: meta.back || ((mode === "single" && ids && ids.length && (App.words || []).find((w) => w.id === ids[0])?.custom) ? "#/words/custom" : "#/words/offline")
    };
    if (location.hash === "#/words/learn") App.render();
    else location.hash = "#/words/learn";
  };

  function threeSnapshot(s) {
    return {
      index: s.index,
      pass: s.pass || 0,
      reveal: !!s.reveal,
      peeked: !!s.peeked,
      checked: !!s.checked,
      correct: !!s.correct,
      spellInput: s.spellInput || "",
      spellMode: s.spellMode || "type",
      spellWordId: s.spellWordId || "",
      spellOrder: Array.isArray(s.spellOrder) ? s.spellOrder.slice() : [],
      spellPicks: Array.isArray(s.spellPicks) ? s.spellPicks.slice() : []
    };
  }

  App.actions["three-next"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    if ((s.pass || 0) >= 2) return;
    s.history = s.history || [];
    s.history.push(threeSnapshot(s));
    s.pass = (s.pass || 0) + 1;
    s.reveal = false;
    s.checked = false;
    s.correct = false;
    s.spellInput = "";
    s.spellPicks = [];
    App.render();
  };
  App.actions["three-back"] = () => {
    const s = App.wordSession;
    if (!s || !s.history || !s.history.length) return;
    const prev = s.history.pop();
    s.index = prev.index;
    s.pass = prev.pass;
    s.reveal = prev.reveal;
    s.peeked = prev.peeked;
    s.checked = prev.checked;
    s.correct = prev.correct;
    s.spellInput = prev.spellInput;
    s.spellMode = prev.spellMode || "type";
    s.spellWordId = prev.spellWordId || "";
    s.spellOrder = Array.isArray(prev.spellOrder) ? prev.spellOrder.slice() : [];
    s.spellPicks = Array.isArray(prev.spellPicks) ? prev.spellPicks.slice() : [];
    App.render();
  };
  App.actions["three-reveal"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    s.reveal = true;
    // 看过拼写再拼对不算「记住」，否则掌握曲线能被自己刷高
    s.peeked = true;
    App.render();
  };
  App.actions["three-check"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    const input = document.getElementById("threeSpellInput");
    s.spellInput = s.spellMode === "letters"
      ? (s.spellPicks || []).map((i) => (s.spellOrder || [])[i] || "").join("")
      : (input ? input.value : (s.spellInput || ""));
    const w = getWord(s.queue[s.index]);
    if (!w) return;
    s.correct = String(s.spellInput).trim().toLowerCase() === String(w.word).toLowerCase();
    s.checked = true;
    App.render();
  };
  App.actions["three-show"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    s.spellInput = "";
    s.spellPicks = [];
    s.correct = false;
    s.checked = true;
    App.render();
  };
  App.actions["toggle-spell-mode"] = (el) => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    s.spellMode = el && el.checked ? "letters" : "type";
    S.setSetting("spellMode", s.spellMode);
    s.spellInput = "";
    s.spellPicks = [];
    s.checked = false;
    s.correct = false;
    App.render();
  };
  App.actions["spell-pick"] = (el) => {
    const s = App.wordSession;
    if (!s || s.mode !== "three" || s.pass !== 2 || s.checked || s.spellMode !== "letters") return;
    const idx = Number(el && el.dataset ? el.dataset.index : -1);
    if (!Number.isInteger(idx) || idx < 0 || !(s.spellOrder || [])[idx]) return;
    if ((s.spellPicks || []).includes(idx)) return;
    s.spellPicks = [...(s.spellPicks || []), idx];
    s.spellInput = s.spellPicks.map((i) => s.spellOrder[i]).join("");
    App.render();
  };
  App.actions["spell-undo"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three" || s.checked || s.spellMode !== "letters") return;
    s.spellPicks = (s.spellPicks || []).slice(0, -1);
    s.spellInput = s.spellPicks.map((i) => (s.spellOrder || [])[i] || "").join("");
    App.render();
  };
  App.actions["three-next-word"] = () => {
    const s = App.wordSession;
    if (!s || s.mode !== "three") return;
    const id = s.queue[s.index];
    const w = getWord(id);
    if (!w) return;
    s.history = s.history || [];
    s.history.push(threeSnapshot(s));
    if (!s.graded.has(id)) {
      const clean = s.correct && !s.peeked;
      if (!s.correct) {
        S.markWordMiss(id, 1);
        if (s.missedIds) s.missedIds.add(id);
      } else if (clean) {
        S.markWordMiss(id, -1);
        if (s.missedIds) s.missedIds.delete(id);
      }
      /*  peeked 这一档：拼对了但刚看过答案，按「模糊」记，不回退错词计数，
          免得第二遍的「看单词」变成掌握曲线的后门。 */
      S.gradeWord(id, clean ? 3 : 2);
      s.graded.add(id);
      s.done += 1;
      if (clean) s.spellCorrect += 1;
      if (s.correct && s.peeked) s.peekedCorrect = (s.peekedCorrect || 0) + 1;
    }
    s.index += 1;
    s.pass = 0;
    s.reveal = false;
    s.peeked = false;
    s.checked = false;
    s.correct = false;
    s.spellInput = "";
    s.spellWordId = "";
    s.spellOrder = [];
    s.spellPicks = [];
    App.render();
  };

  App.actions["quiz-answer"] = (el) => {
    if (!App.wordSession || !App.wordSession.quiz) return;
    if (App.wordSession.quiz.picked != null) return;
    App.wordSession.quiz.picked = Number(el.dataset.index);
    const w = getWord(App.wordSession.queue[App.wordSession.index]);
    const picked = App.wordSession.quiz.options[App.wordSession.quiz.picked];
    if (w && picked) {
      // 选义答对只说明“认得出”，不清除错词计数；只有三遍拼写或“记住了”才消
      if (picked.correct) {
        if (App.wordSession.missedIds) App.wordSession.missedIds.delete(w.id);
      } else {
        S.markWordMiss(w.id, 1);
        if (App.wordSession.missedIds) App.wordSession.missedIds.add(w.id);
      }
    }
    App.render();
  };

  App.actions["remove-custom-word"] = (el) => {
    const id = el.dataset.id;
    if (!id || !confirm("把这个词移出我的生词？复习记录也会一起删除。")) return;
    const r = S.removeCustomWord(id);
    U.toast(r.msg);
    if (!r.ok) return;
    App.rebuildWords();
    if (location.hash.includes("/words/") && !location.hash.endsWith("/custom")) location.hash = "#/words/custom";
    else App.render();
  };
  App.actions["focus-custom-add"] = () => {
    const fold = document.querySelector(".custom-add-fold");
    if (fold) {
      fold.open = true;
      try { fold.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { fold.scrollIntoView(); }
    }
    setTimeout(() => document.getElementById("customWord")?.focus(), 60);
  };

  App.actions = App.actions || {};
  App.actions["filter-source"] = (el) => {
    App.wordList.source = el.dataset.source || "all";
    document.querySelectorAll("[data-source-chip]").forEach((c) => c.classList.toggle("active", c === el));
    applyWordFilters();
  };
  App.actions["filter-theme"] = (el) => {
    App.wordList.theme = el.dataset.theme || "all";
    document.querySelectorAll("[data-theme-chip]").forEach((c) => c.classList.toggle("active", c.dataset.theme === App.wordList.theme));
    applyWordFilters();
  };
  App.actions["review-filtered"] = () => {
    const ids = collectVisibleIds();
    if (!ids.length) { U.toast("当前筛选没有词"); return; }
    App.startWordSession("single", ids.slice(0, 30));
  };
  App.actions["review-random"] = () => {
    const pool = baseWords().slice();
    if (!pool.length) { U.toast("六级词库还是空的"); return; }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    App.startWordSession("single", pool.slice(0, 10).map((w) => w.id));
  };
  App.actions["review-custom"] = () => startCustomStudy("mix");
  App.actions["review-custom-weak"] = () => startCustomStudy("weak");
  App.actions["review-custom-new"] = () => startCustomStudy("new");
  App.actions["custom-view"] = (el) => {
    const v = el && el.dataset ? el.dataset.view : "";
    App.customState.view = CUSTOM_VIEW[v] ? v : "both";
    App.render();
  };
  App.actions["custom-status"] = (el) => {
    App.customState.status = (el && el.dataset ? el.dataset.status : "") || "all";
    App.customState.page = 0;
    App.render();
  };
  App.actions["custom-cat"] = (el) => {
    App.customState.cat = (el && el.dataset ? el.dataset.cat : "") || "all";
    App.customState.page = 0;
    App.render();
  };
  App.actions["custom-page"] = (el) => {
    const n = Number(el && el.dataset ? el.dataset.page : NaN);
    if (!Number.isFinite(n)) return;
    App.customState.page = Math.max(0, n);
    App.render();
  };

  App.actions["export-custom-csv"] = () => {
    const rows = customExportRows();
    const header = ["word", "pos", "cn", "note", "topic", "category", "example"];
    const body = rows.map((r) => header.map((k) => csvCell(r[k])).join(",")).join("\n");
    downloadText("cet6-my-words.csv", "\uFEFF" + header.join(",") + "\n" + body, "text/csv;charset=utf-8");
  };
  App.actions["export-custom-anki"] = () => {
    const body = customExportRows().map((r) => {
      const back = [r.pos, r.cn, r.note].filter(Boolean).join(" · ").replace(/\t/g, " ");
      return `${r.word}\t${back}\t我的生词 2026-10`;
    }).join("\n");
    downloadText("cet6-my-words-anki.txt", body, "text/tab-separated-values;charset=utf-8");
  };
  App.actions["export-custom-json"] = () => {
    downloadText("cet6-my-words.json", JSON.stringify(customExportRows(), null, 2), "application/json;charset=utf-8");
  };
  App.actions["import-custom"] = () => document.getElementById("customImportFile")?.click();

  App.views.wordsHome = App.views.words;
  App.views.renderWordList = applyWordFilters;
})();
