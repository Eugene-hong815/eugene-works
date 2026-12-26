/* =========================================================
   作文模块：核心包、背诵模式、作文题库、限时写作
   ========================================================= */
App.views = App.views || {};
App.essayMode = "read";
App.promptTopic = "all";

(function () {
  const U = App.util;
  const S = App.store;
  const E = window.CET6_ESSAY || { meta: {}, sections: [], prompts: [], phrases: [] };
  const sections = E.sections || [];
  const X = window.CET6_ESSAY_EXTRA || { quotes: [], figures: [], swaps: [], phrases: [], frameworks: [], pee: null };
  const C = window.CET6_ESSAY_CORPUS || { teacherTypes: [], insertions: [], insertionMistakes: [], corrections: [], roadmap: [] };
  const L = window.CET6_ESSAY_LIBRARY || { themes: [] };
  const N = window.CET6_ESSAY_NOTES || { patterns: [], connectors: [], paragraphs: [], proverbs: [], corrections: [], letters: null };

  function sectionById(id) { return sections.find((s) => s.id === id); }
  function promptById(id) { return (E.prompts || []).find((p) => p.id === id); }

  function wordsForPrompt(id) {
    return (App.words || []).filter((w) => (w.writing || []).some((x) => x.promptId === id));
  }

  function wordChip(id) {
    const w = U.wordById(id);
    if (!w) return "";
    return `<a class="word-chip" href="#/words/${encodeURIComponent(w.id)}">${U.esc(w.word)}<span>${U.esc((w.senses[0] || {}).cn || "")}</span></a>`;
  }

  function wordsStrip(ids) {
    if (!ids || !ids.length) return "";
    return `<div class="words-strip">${ids.map(wordChip).join("")}</div>`;
  }

  function inlineCloze(text, mode) {
    return U.cloze(U.inline(text), mode);
  }

  function tableHTML(b) {
    return `<div class="table-wrap"><table class="data-table">
      <thead><tr>${b.head.map((h) => `<th>${U.esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${U.inline(c)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  }


  function quotesHTML(items) {
    return `<div class="quote-grid">${(items || []).map((q) => `<div class="quote-card">
      <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(q.tag)}</span><span class="tiny faint">${U.esc(q.source)}${q.confidence ? " · " + U.esc(q.confidence) : ""}</span></div>
      <blockquote class="en">${U.esc(q.en)}</blockquote>
      <div class="zh quote-cn">${U.esc(q.cn)}</div>
      <div class="quote-use">用在：${U.esc(q.use)}</div>
      <div class="row">${U.sentenceBtn(q.en, "朗读")}</div>
    </div>`).join("")}</div>`;
  }

  function figuresHTML(items) {
    return `<div class="figure-grid">${(items || []).map((f) => `<div class="figure-card">
      <div class="figure-head"><div><p class="figure-name">${U.esc(f.name)} <span class="figure-en">${U.esc(f.en)}</span></p><span class="tag">${U.esc(f.field)}</span></div></div>
      <div class="zh figure-achievement">${U.esc(f.achievement)}</div>
      <div class="en figure-example">${U.esc(f.example)}</div>
      <div class="figure-use">适用：${U.esc(f.use)}</div>
      <div class="row">${U.sentenceBtn(f.example, "朗读")}</div>
      <div class="tiny faint">${U.esc(f.source)}</div>
    </div>`).join("")}</div>`;
  }

  function swapsHTML(items) {
    return `<div class="table-wrap"><table class="data-table swap-table">
      <thead><tr><th>基础表达</th><th>高级替换</th><th>中文</th><th>提示</th></tr></thead>
      <tbody>${(items || []).map((x) => `<tr><td>${U.esc(x.basic)}</td><td class="swap-advanced">${U.esc(x.advanced)}</td><td>${U.esc(x.cn)}</td><td>${U.esc(x.note)}</td></tr>`).join("")}</tbody>
    </table></div>`;
  }

  function vocabHTML(items) {
    return `<div class="vocab-grid">${(items || []).map((v) => `<div class="vocab-card">
      <div class="row" style="justify-content:space-between"><code class="en vocab-phrase">${U.esc(v.en)}</code><span class="tiny faint">${U.esc(v.use)}</span></div>
      <div class="zh vocab-cn">${U.esc(v.cn)}</div>
      <div class="en vocab-example">${U.esc(v.example)}</div>
      <div class="row">${U.sentenceBtn(v.example, "朗读")}</div>
    </div>`).join("")}</div>`;
  }

  function outlineBankHTML(items) {
    const list = items || [];
    return `<div class="outline-grid">${list.map((o, i) => {
      const pts = o.points || [];
      return `<details class="outline-card" ${i === 0 ? "open" : ""}>
        <summary>
          <div>
            <div class="outline-title"><span class="tag gold">${U.esc(o.title)}</span><span class="outline-kicker">${U.esc(o.kicker || "")}</span></div>
            <div class="outline-topic">${U.esc(o.topic || "")}</div>
          </div>
        </summary>
        <div class="outline-body">
          <div class="outline-flow" aria-label="结构：首段 → ${pts.length} 条分论点">
            <span class="of-step of-head">首段</span>
            ${pts.map((p) => `<span class="of-arrow" aria-hidden="true">→</span><span class="of-step${p.gap ? " of-gap" : ""}">${U.esc(p.no)}</span>`).join("")}
          </div>
          ${o.opening ? `<div class="outline-block"><p class="outline-label">首段 · 立场</p><p class="en">${U.esc(o.opening.en)}</p><p class="zh">${U.esc(o.opening.cn)}</p></div>` : ""}
          ${(o.frames || []).length ? `<div class="outline-block"><p class="outline-label">句框 · 需自己补全</p>${o.frames.map((f) => `<div class="outline-frame"><p class="en">${U.esc(f.en)}</p><p class="zh">${U.esc(f.cn)}</p></div>`).join("")}</div>` : ""}
          <div class="outline-block"><p class="outline-label">分论点</p>
            <ol class="outline-points">${pts.map((p) => `<li class="outline-point${p.gap ? " is-gap" : ""}">
              <span class="op-no">${U.esc(p.no)}</span>
              <div class="op-text">
                <p class="en">${U.esc(p.en)}</p>
                <p class="zh">${U.esc(p.cn)}</p>
                ${p.gap ? `<span class="op-gap">原页未写完</span>` : ""}
              </div>
            </li>`).join("")}</ol>
          </div>
          ${o.extra ? `<div class="outline-block"><p class="outline-label">补充句</p><p class="en">${U.esc(o.extra.en)}</p><p class="zh">${U.esc(o.extra.cn)}</p></div>` : ""}
          ${o.tip ? `<div class="note-box plain">${U.esc(o.tip)}</div>` : ""}
        </div>
      </details>`;
    }).join("")}</div>`;
  }

  function chainFlowHTML(items) {
    const list = items || [];
    return `<div class="chain-list">${list.map((c) => {
      const nodes = c.nodes || [];
      return `<article class="chain-card" data-chain-kind="${U.esc(c.kind || "risk")}">
        <div class="chain-top"><span class="tag gold">${U.esc(c.title)}</span><span class="outline-kicker">${U.esc(c.kicker || "")}</span></div>
        <div class="chain-flow">${nodes.map((n, j) => `${j ? `<span class="chain-arrow" aria-hidden="true">→</span>` : ""}<div class="chain-node${n.gap ? " is-gap" : ""}">
          <p class="en">${U.esc(n.en)}</p>
          ${n.cn ? `<p class="zh">${U.esc(n.cn)}</p>` : ""}
          ${n.gap ? `<span class="op-gap">原页存疑</span>` : ""}
        </div>`).join("")}</div>
        ${c.tip ? `<div class="note-box plain">${U.esc(c.tip)}</div>` : ""}
      </article>`;
    }).join("")}</div>`;
  }

  function hwNotesHTML(items) {
    const list = items || [];
    return `<div class="hw-note-list">${list.map((n) => `<div class="hw-note">
      <p class="en">${U.esc(n.en)}</p>
      <p class="zh">${U.esc(n.cn)}</p>
      ${n.kicker ? `<p class="tiny faint">${U.esc(n.kicker)}</p>` : ""}
      ${n.tip ? `<div class="note-box plain">${U.esc(n.tip)}</div>` : ""}
    </div>`).join("")}</div>`;
  }

  function frameworksHTML(items) {
    return `<div class="framework-grid">${(items || []).map((f, i) => `<details class="framework-card" ${i === 0 ? "open" : ""}>
      <summary>
        <div>
          <div class="framework-title"><span class="tag gold">${U.esc(f.title)}</span></div>
          <div class="framework-when">${U.esc(f.when)}</div>
        </div>
      </summary>
      <div class="framework-body">
        <div class="framework-block"><p class="block-label">第一段 · 衔接材料</p><p>${U.esc(f.material)}</p></div>
        <div class="framework-block"><p class="block-label">第一段 · 一句三论点</p><div class="thesis-line">${U.esc(f.thesis)}</div><p class="tiny faint" style="margin-top:6px">开头骨架：${U.esc(f.opening)}</p></div>
        <div class="framework-block"><p class="block-label">主体 · PEE</p><p>${U.esc(f.body)}</p></div>
        <div class="framework-block"><p class="block-label">结尾 · 总结 + 方法 + 鼓励</p><p>${U.esc(f.conclusion)}</p></div>
        <div class="framework-sample"><div class="tiny faint">示范开头</div><p class="en">${U.esc(f.sample)}</p><p class="zh">${U.esc(f.sampleCn)}</p></div>
        <div class="note-box plain">${U.esc(f.tip)}</div>
      </div>
    </details>`).join("")}</div>`;
  }

  function peeHTML(data) {
    if (!data) return "";
    const card = (label, text, cls) => `<div class="pee-card ${cls || ""}"><span>${label}</span><p>${U.esc(text)}</p></div>`;
    return `<div class="pee-block">
      <div class="pee-flow"><div><b>P</b><span>Point 论点</span></div><div><b>E</b><span>Explain 解释</span></div><div><b>E</b><span>Example 例子</span></div></div>
      <div class="pee-grid">
        ${card("P", data.full.point, "p")}
        ${card("E", data.full.explain, "e")}
        ${card("E", data.full.example, "e")}
      </div>
      <div class="pee-model"><p class="block-label">完整 PEE · 第一段</p><p class="en">${U.esc(data.full.paragraph)}</p></div>
      <div class="pee-light-grid">
        <div class="pee-model"><p class="block-label">${U.esc(data.lightExplain.label)}</p><p class="en">${U.esc(data.lightExplain.paragraph)}</p></div>
        <div class="pee-model"><p class="block-label">${U.esc(data.lightExample.label)}</p><p class="en">${U.esc(data.lightExample.paragraph)}</p></div>
      </div>
      <div class="note-box gold">${U.esc(data.note)}</div>
    </div>`;
  }


  function compareHTML(items) {
    return `<div class="compare-list">${(items || []).map((c) => `<div class="compare-card ${c.lang === "en" ? "compare-en" : ""}">
      <div class="compare-cell bad">${U.esc(c.bad)}</div>
      <div class="compare-cell good">${U.esc(c.good)}</div>
      <div class="compare-why">${U.esc(c.why)}</div>
    </div>`).join("")}</div>`;
  }

  function taskTypesHTML(items) {
    return `<div class="tasktype-grid">${(items || []).map((t, i) => `<details class="tasktype-card" ${i === 0 ? "open" : ""}>
      <summary>
        <div class="tasktype-head">
          <div><span class="tag gold">${U.esc(t.title)}</span><span class="tasktype-en">${U.esc(t.en || "")}</span></div>
          <span class="tasktype-logic">${U.esc(t.logic)}</span>
        </div>
        <p class="tasktype-when">${U.esc(t.when)}</p>
      </summary>
      <div class="tasktype-body">
        <div class="tasktype-block"><p class="block-label">文章骨架</p><ol>${(t.structure || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ol></div>
        <div class="tasktype-block"><p class="block-label">关键动作</p>${(t.moves || []).map((m) => `<div class="move-row"><strong>${U.esc(m.h)}</strong><p class="en">${U.esc(m.text)}</p></div>`).join("")}</div>
        <div class="tasktype-example">
          <div class="tiny faint">${U.esc(t.exampleLabel || "讲义示例")}</div>
          <p class="en">“${U.esc(t.excerpt)}”</p>
          <p class="zh">${U.esc(t.excerptCn)}</p>
          <div class="row">${U.sentenceBtn(t.excerpt, "朗读")}</div>
        </div>
        <div class="tasktype-watch"><p class="block-label">阅卷风险</p><ul>${(t.watch || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ul></div>
        <div class="row">${t.promptHref ? `<a class="btn sm soft" href="${t.promptHref}">用这道题练一次 ${U.icon("arrow")}</a>` : ""}${t.moreHref ? `<a class="btn sm ghost" href="${t.moreHref}">${U.esc(t.moreLabel || "看完整方法")}</a>` : ""}</div>
      </div>
    </details>`).join("")}</div>`;
  }

  function insertionIntroHTML() {
    const W = C.insertionWhy;
    const M = C.insertionMarks;
    if (!W && !M) return "";
    return `${W ? `<div class="ins-why">
      <p class="ins-essence">${U.esc(W.essence)}</p>
      <div class="ins-layers">${W.layers.map((l, i) => `<div class="ins-layer">
        <span class="ins-layer-no">${i + 1}</span>
        <div><strong>${U.esc(l.key)}</strong><p>${U.esc(l.text)}</p>
        ${l.demo ? `<div class="ins-demo">
          ${(l.demo.before || []).map((b) => `<p class="old">${U.esc(b)}</p>`).join("")}
          <p class="new">${U.esc(l.demo.after)}</p>
          <span class="tiny faint">${U.esc(l.demo.note || "")}</span>
        </div>` : ""}</div>
      </div>`).join("")}</div>
      <div class="ins-scenes">${W.scenes.map((s) => `<div class="ins-scene"><span class="tiny faint">${U.esc(s.use)}</span><strong>${U.esc(s.form)}</strong></div>`).join("")}</div>
      <p class="ins-pos">插入位置：<strong>${U.esc(W.position)}</strong></p>
    </div>` : ""}
    ${M ? `<div class="ins-marks">
      <div class="section-title">${U.esc(M.title)}</div>
      <div class="ins-mark-rules">${M.rules.map((r) => `<div class="ins-mark-rule"><span class="tag ${r.mark === "破折号" ? "gold" : "green"}">${U.esc(r.mark)}</span><p>${U.esc(r.text)}</p></div>`).join("")}</div>
      <div class="ins-mark-pair">${M.pair.map((x) => `<div class="insertion-example">
        <p class="en">${U.esc(x.en)}</p>
        <div class="row"><span class="tag plain">${U.esc(x.note)}</span>${U.sentenceBtn(x.en, "朗读")}</div>
      </div>`).join("")}</div>
    </div>` : ""}`;
  }

  function insertionsHTML(items) {
    return `${insertionIntroHTML()}<div class="insertion-grid">${(items || []).map((x, i) => `<details class="insertion-card" ${i === 0 ? "open" : ""}>
      <summary>
        <div><span class="tag gold">${U.esc(x.type)}</span><p class="insertion-form">${U.esc(x.form)}</p></div>
      </summary>
      <div class="insertion-body">
        ${(x.examples || []).map((e) => `<div class="insertion-example">
          <p class="en">${U.esc(e.en)}</p>
          <div class="row insertion-example-row"><span class="tag plain">${U.esc(e.use || "")}</span>${e.upgrade ? `<span class="tag green" title="讲义手写批注">升级 · ${U.esc(e.upgrade)}</span>` : ""}${U.sentenceBtn(e.en, "朗读")}</div>
        </div>`).join("")}
        <p class="insertion-note">${U.esc(x.note)}</p>
      </div>
    </details>`).join("")}</div>`;
  }

  function hookCardsHTML(items) {
    return `<div class="hook-grid">${(items || []).map((h) => `<div class="hook-card">
      <div class="hook-head"><span class="tag gold">${U.esc(h.label)}</span><span class="hook-dir">${U.esc(h.direction)}</span></div>
      <p class="hook-when">${U.esc(h.when)}</p>
      <div class="hook-opening">${U.esc(h.opening)}</div>
      ${h.tail ? `<div class="hook-tail"><span class="tiny faint">句尾接</span><code>${U.esc(h.tail)}</code></div>` : ""}
      ${(h.swaps || []).length ? `<div class="hook-swaps">${h.swaps.map((sw) => `<div class="hook-swap">
        <b>${U.esc(sw.word)}</b><span class="arrow">→</span>${sw.alts.map((a) => `<i>${U.esc(a)}</i>`).join("")}
        ${sw.note ? `<span class="tiny faint hook-swap-note">${U.esc(sw.note)}</span>` : ""}
      </div>`).join("")}</div>` : ""}
      <p class="hook-risk"><strong>风险</strong>${U.esc(h.risk)}</p>
    </div>`).join("")}</div>`;
  }

  function peeBankHTML() {
    const B = C.peeBank;
    if (!B) return "";
    return `<div class="pee-bank">
      <p class="pee-lead">${U.esc(B.note)}</p>
      <div class="pee-layers">${B.layers.map((l, i) => `<div class="pee-layer">
        <div class="pee-role"><span class="pee-no">${i + 1}</span>${U.esc(l.role)}</div>
        <p class="pee-job">${U.esc(l.job)}</p>
        <div class="pee-links">${l.link.map((k) => `<code>${U.esc(k)}</code>`).join("")}</div>
      </div>`).join("")}</div>
      ${B.demo ? `<div class="pee-demo">
        <div class="pee-demo-head"><span class="tag plain">${U.esc(B.demo.point)}</span><span class="tiny faint">三层展开长这样</span></div>
        ${B.demo.rows.map((r) => `<div class="pee-row">
          <span class="pee-row-role">${U.esc(r.role)}</span>
          <div class="pee-row-body"><p class="en">${U.esc(r.en)}</p>${U.sentenceBtn(r.en, "朗读")}</div>
        </div>`).join("")}
        <p class="tiny faint pee-demo-note">${U.esc(B.demo.note)}</p>
      </div>` : ""}
    </div>`;
  }

  function correctionsHTML(items) {
    return `<div class="drill-list">${(items || []).map((x, i) => `<article class="drill-item">
      <div class="drill-head"><span class="tag">${U.esc(x.tag)}</span><span class="drill-no">${String(i + 1).padStart(2, "0")}</span></div>
      <p class="drill-q">${U.esc(x.q)}</p>
      <textarea class="drill-input" rows="2" placeholder="先写你的修改，再对答案" aria-label="第 ${i + 1} 题修改" spellcheck="false"></textarea>
      <details class="drill-answer">
        <summary>对答案</summary>
        <div class="drill-answer-body"><div class="drill-a">${U.esc(x.a)}</div><p>${U.esc(x.why)}</p></div>
      </details>
    </article>`).join("")}</div>`;
  }

  function roadmapHTML(items) {
    /* 周区间跟着目标场次走：数据里只留 W1–W6，日期由 examDate 反推 */
    return `<ol class="roadmap-list">${(items || []).map((x) => `<li class="roadmap-item">
      <div class="roadmap-marker">${U.esc(x.phase)}</div>
      <div class="roadmap-card">
        <div class="roadmap-head"><span class="tag gold">${U.esc(App.weekRange(x.phase) || x.date)}</span><p class="roadmap-title">${U.esc(x.title)}</p></div>
        <p class="roadmap-goal">${U.esc(x.goal)}</p>
        <ul>${(x.actions || []).map((a) => `<li>${U.esc(a)}</li>`).join("")}</ul>
        <div class="roadmap-standard"><strong>达标</strong><span>${U.esc(x.standard)}</span></div>
      </div>
    </li>`).join("")}</ol>`;
  }

  function foldHTML(b, mode, sectionId) {
    return `<details class="content-fold">
      <summary><div class="content-fold-copy"><strong>${U.esc(b.title)}</strong><span>${U.esc(b.hint || "展开")}</span></div></summary>
      <div class="content-fold-body">${(b.blocks || []).map((x) => blockHTML(x, mode, sectionId)).join("")}</div>
    </details>`;
  }

  function linksHTML(b) {
    if (!b.items || !b.items.length) return "";
    return `<div class="section-links">${b.items.map((x) => `<a class="btn sm ${x.tone === "primary" ? "primary" : "ghost"}" href="${U.esc(x.href)}">${U.esc(x.label)} ${U.icon("arrow")}</a>`).join("")}</div>`;
  }



  function annotatedEssayHTML(data) {
    if (!data) return "";
    const p = data.promptId ? promptById(data.promptId) : null;
    const notes = new Map((data.notes || []).map((n) => [n.n, n]));
    return `<div class="annotated-wrap">
      <div class="annotated-top">
        <div>
          <div class="row"><span class="tag gold">范文精读</span>${p ? `<span class="tag plain">${U.esc(p.yearLabel)}</span>` : ""}</div>
          <h2 class="annotated-title">${U.esc(data.title)}</h2>
          <p class="annotated-intro">${U.esc(data.intro || "")}</p>
        </div>
        <div class="row">
          ${p ? `<a class="btn sm soft" href="#/essay/write/${p.id}">看题目 / 限时写</a>` : ""}
        </div>
      </div>
      <div class="annotated-legend"><span><b>1</b> 段落作用</span><span><i class="ann-swatch"></i> 标记句</span><span>右侧批注对应编号</span></div>
      <div class="annotated-layout">
        <article class="annotated-paper">
          ${(data.paragraphs || []).map((par) => `<div class="annotated-para">
            <div class="annotated-para-label">${U.esc(par.label)}</div>
            <p>${(par.sentences || []).map((s) => s.note ? `<mark class="ann-mark">${U.esc(s.text)}<sup class="ann-num">${s.note}</sup></mark>` : `<span>${U.esc(s.text)}</span>`).join(" ")}</p>
            <div class="row">${U.sentenceBtn((par.sentences || []).map((s) => s.text).join(" "), "朗读本段")}</div>
          </div>`).join("")}
        </article>
        <aside class="annotated-notes" aria-label="范文批注">
          <div class="annotated-notes-head">逐句批注</div>
          ${(data.notes || []).map((n) => `<div class="annotated-note" data-note="${n.n}">
            <span class="ann-num">${n.n}</span>
            <div><strong>${U.esc(n.label)}</strong><p>${U.esc(n.text)}</p></div>
          </div>`).join("")}
        </aside>
      </div>
      ${data.takeaways && data.takeaways.length ? `<div class="annotated-takeaways"><p class="takeaways-label">这篇可以复用的四件事</p><ol>${data.takeaways.map((t) => `<li>${U.esc(t)}</li>`).join("")}</ol></div>` : ""}
      ${data.words && data.words.length ? `<div class="annotated-words"><span class="tiny faint">相关词：</span>${data.words.map((id) => wordChip(id)).join("")}</div>` : ""}
    </div>`;
  }


  function typeMaterialsHTML(items) {
    return `<div class="type-material-grid">${(items || []).map((t) => `<div class="type-material-card">
      <div class="type-material-head"><p class="type-material-title">${U.esc(t.title)}</p><span class="tiny faint">${U.esc(t.logic)}</span></div>
      <div class="type-material-lines">
        ${(t.lines || []).map((line) => `<div class="type-material-line"><span class="tag plain">${U.esc(line.use)}</span><div class="en">${U.esc(line.en)}</div><div class="row">${U.sentenceBtn(line.en, "朗读")}</div></div>`).join("")}
      </div>
      <div class="row type-material-links">${(t.themes || []).map((x) => `<a class="tag" href="${U.esc(x.href)}">${U.esc(x.label)}</a>`).join("")}</div>
    </div>`).join("")}</div>`;
  }

  function themeWords(theme) {
    const ids = (theme.wordIds || []).map((id) => U.wordById(id)).filter(Boolean);
    const seen = new Set(ids.map((w) => w.id));
    const custom = (App.words || []).filter((w) => w.custom && !seen.has(w.id) && (w.topics || []).includes(theme.id));
    return [...ids, ...custom];
  }

  function themeQuotes(theme) {
    return (theme.quoteIds || []).map((id) => (X.quotes || []).find((q) => q.id === id)).filter(Boolean);
  }

  function themeFigures(theme) {
    return (theme.figureIds || []).map((id) => (X.figures || []).find((f) => f.id === id)).filter(Boolean);
  }

  function themeLibraryHTML(items) {
    return `<div class="theme-library-grid">${(items || []).map((t) => {
      const quotes = themeQuotes(t);
      const figures = themeFigures(t);
      const words = themeWords(t);
      return `<a class="theme-library-card" href="#/essay/library-${U.esc(t.id)}">
        <div class="theme-library-head"><span class="tag gold">${U.esc(t.title)}</span><span class="theme-library-en">${U.esc(t.en)}</span></div>
        <p class="theme-library-thesis">${U.esc(t.thesis)}</p>
        <div class="theme-library-counts">${(t.promptAngles || []).length} 个真题角度 · ${quotes.length} 句名言 · ${figures.length} 个人物 · ${words.length} 个主题词</div>
        ${quotes[0] ? `<blockquote class="theme-library-quote">“${U.esc(quotes[0].en)}”</blockquote>` : ""}
        <div class="row theme-library-tags">${words.slice(0, 4).map((w) => `<span class="tag plain">${U.esc(w.word)}</span>`).join("")}</div>
        <span class="theme-library-link">打开主题 ${U.icon("arrow")}</span>
      </a>`;
    }).join("")}</div>`;
  }

  function themeQuickHTML(items) {
    return `<div class="theme-quick-grid">${(items || []).map((t) => {
      const quotes = themeQuotes(t);
      const figures = themeFigures(t);
      const words = themeWords(t);
      return `<a class="theme-quick-card" href="#/essay/library-${U.esc(t.id)}">
        <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(t.title)}</span><span class="tiny faint">${(t.promptAngles || []).length} 题 · ${words.length} 词</span></div>
        <p>${U.esc(t.thesis)}</p>
        ${quotes[0] ? `<div class="theme-quick-quote">“${U.esc(quotes[0].en)}”</div>` : ""}
        <div class="row theme-quick-foot"><span>${figures.length} 个人物</span><span>${quotes.length} 句名言 ${U.icon("arrow")}</span></div>
      </a>`;
    }).join("")}</div>`;
  }

  function libSentenceHTML(s) {
    return `<div class="lib-sentence">
      <div class="row" style="justify-content:space-between"><span class="tag plain">${U.esc(s.use || "句子")}</span></div>
      <div class="en">${U.esc(s.en)}</div>
      <div class="zh">${U.esc(s.cn || "")}</div>
      <div class="row">${U.sentenceBtn(s.en, "朗读")}</div>
    </div>`;
  }

  function themeDetailHTML(t) {
    const quotes = themeQuotes(t);
    const figures = themeFigures(t);
    const words = themeWords(t);
    const sentences = t.sentences || [];
    const opening = sentences.filter((s) => String(s.use || "").includes("开头"));
    const body = sentences.filter((s) => String(s.use || "").includes("主体"));
    const ending = sentences.filter((s) => String(s.use || "").includes("结尾"));
    const prompts = (t.promptAngles || []).map((a) => {
      const p = a.promptId ? promptById(a.promptId) : null;
      return { ...a, p };
    });
    return `<div class="lib-detail">
      <div class="lib-top">
        <a class="btn sm ghost" href="#/essay/library">${U.icon("back")} 回主题素材库</a>
        <p class="lib-thesis">${U.esc(t.thesis)}</p>
        <div class="lib-outline-inline"><strong>一分钟提纲</strong><span>${(t.outline || []).map((x) => U.esc(x)).join(" · ")}</span></div>
      </div>

      <h2>真题与角度</h2>
      <div class="lib-prompt-grid">${prompts.map((a) => {
        const p = a.p;
        return `<div class="lib-prompt-card">
          <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(p ? p.yearLabel : (a.label || "主题练习"))}</span>${p ? `<span class="tag plain">${U.esc(p.typeLabel || "")}</span>` : ""}</div>
          <div class="lib-prompt-text">${U.esc(p ? p.promptCn : a.label || "")}</div>
          <div class="lib-angle">${U.esc(a.angle)}</div>
          ${p ? `<a class="btn sm ghost" href="#/essay/write/${p.id}">用这道题练 ${U.icon("arrow")}</a>` : ""}
        </div>`;
      }).join("")}</div>

      <h2>开头 / 立场</h2>
      ${quotes.length ? quotesHTML(quotes) : ""}
      ${opening.length ? `<div class="lib-sentence-grid">${opening.map(libSentenceHTML).join("")}</div>` : ""}

      <h2>主体 / 例证</h2>
      ${figures.length ? figuresHTML(figures) : ""}
      ${body.length ? `<div class="lib-sentence-grid">${body.map(libSentenceHTML).join("")}</div>` : ""}
      ${t.pee ? `<div class="lib-pee">
        <div class="lib-pee-head"><span class="tag gold">PEE 示例</span><span class="tiny faint">把这一段改成你的题目</span></div>
        <div class="lib-pee-grid">
          <div><b>P</b><p>${U.esc(t.pee.point)}</p></div>
          <div><b>E</b><p>${U.esc(t.pee.explain)}</p></div>
          <div><b>E</b><p>${U.esc(t.pee.example)}</p></div>
        </div>
        <div class="lib-pee-cn">${U.esc(t.pee.cn || "")}</div>
      </div>` : ""}

      <h2>结尾 / 收束</h2>
      ${ending.length ? `<div class="lib-sentence-grid">${ending.map(libSentenceHTML).join("")}</div>` : ""}

      <h2>主题词</h2>
      <div class="lib-word-grid">${words.map((w) => {
        const pattern = (w.writingPatterns || [])[0] || (w.collocations || [])[0] || {};
        return `<a class="lib-word" href="#/words/${encodeURIComponent(w.id)}">
          <strong>${U.esc(w.word)}</strong>
          <span>${U.esc((w.senses[0] || {}).cn || "")}</span>
          ${pattern.pattern || pattern.en ? `<em>${U.esc(pattern.pattern || pattern.en)}</em>` : ""}
        </a>`;
      }).join("")}</div>

      <div class="row" style="margin-top:18px">
        <a class="btn sm ghost" href="#/essay/patterns">句型与例句 ${U.icon("arrow")}</a>
        <a class="btn sm ghost" href="#/essay/proverbs">名言与谚语 ${U.icon("arrow")}</a>
      </div>
    </div>`;
  }

  function matrixHTML(items) {
    return `<div class="theme-grid">${(items || []).map((t) => {
      const prompts = (t.promptIds || []).map((id) => promptById(id)).filter(Boolean);
      const quotes = (t.quoteIds || []).map((id) => (X.quotes || []).find((q) => q.id === id)).filter(Boolean);
      const figures = (t.figureIds || []).map((id) => (X.figures || []).find((f) => f.id === id)).filter(Boolean);
      const fw = (X.frameworks || []).find((f) => f.id === t.frameworkId);
      return `<div class="theme-card panel">
        <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(t.title)}</span><span class="tiny faint">${U.esc(t.en || "")}</span></div>
        <div class="theme-thesis">${U.esc(t.thesis)}</div>
        <div class="theme-label">真题 / 练习</div>
        <div class="row">${prompts.map((p) => `<a class="tag" href="#/essay/write/${p.id}">${U.esc(p.yearLabel)}</a>`).join("")}${t.practice ? `<span class="tag plain">${U.esc(t.practice)}</span>` : ""}</div>
        <div class="theme-label">一句名言</div>
        ${quotes.map((q) => `<div class="theme-quote">“${U.esc(q.en)}”<span>— ${U.esc(q.source)}</span></div>`).join("")}
        <div class="theme-label">人物</div>
        <div class="row">${figures.map((f) => `<span class="tag">${U.esc(f.name)}</span>`).join("")}</div>
        <div class="theme-label">高级词</div>
        <div class="row">${(t.phrases || []).map((x) => `<span class="tag plain">${U.esc(x)}</span>`).join("")}</div>
        <div class="row" style="margin-top:auto;padding-top:10px">
          ${fw ? `<a class="btn sm ghost" href="#/essay/frameworks">${U.esc(fw.title)} 框架 ${U.icon("arrow")}</a>` : ""}
          <a class="btn sm ghost" href="#/essay/proverbs">名言与谚语</a>
        </div>
      </div>`;
    }).join("")}</div>`;
  }

  function patternText(text) {
    return U.esc(text).replace(/\{\{(.+?)\}\}/g, '<span class="pattern-slot">$1</span>');
  }

  function patternBankHTML(items) {
    const list = items || [];
    const funcs = [];
    list.forEach((p) => { if (!funcs.includes(p.func)) funcs.push(p.func); });
    return `<div class="proverb-toolbar pattern-toolbar">
      <div class="proverb-filters pattern-filters" role="group" aria-label="句型筛选">
        <button class="chip active" aria-pressed="true" data-action="filter-patterns" data-filter="all">全部 ${list.length}</button>
        ${list.some((p) => p.level === "加分") ? `<button class="chip" aria-pressed="false" data-action="filter-patterns" data-filter="__advanced">加分 ${list.filter((p) => p.level === "加分").length}</button>` : ""}
        ${funcs.map((f) => `<button class="chip" aria-pressed="false" data-action="filter-patterns" data-filter="${U.esc(f)}">${U.esc(f)} ${list.filter((p) => p.func === f).length}</button>`).join("")}
      </div>
      <span class="tiny faint">点标签只看这一类</span>
    </div>
    <div class="pattern-grid" id="patternGrid">${list.map((p, i) => {
      const copy = p.en.replace(/\{\{(.+?)\}\}/g, "___");
      return `<article class="pattern-card" data-pattern-card data-func="${U.esc(p.func)}" data-level="${U.esc(p.level || "")}">
        <div class="pattern-top"><span class="tag gold">${U.esc(p.func)}</span>${p.level ? `<span class="tag green">${U.esc(p.level)}</span>` : ""}${p.src ? `<span class="hw-src">${U.esc(p.src)}</span>` : ""}<span class="pattern-no">${String(i + 1).padStart(2, "0")}</span></div>
        <div class="pattern-en">${patternText(p.en)}</div>
        <div class="pattern-cn">${U.esc(p.cn)}</div>
        <p class="pattern-note">${U.esc(p.note)}</p>
        <div class="pattern-example"><span>示范</span><p class="en">${U.esc(p.example)}</p><p class="zh">${U.esc(p.exampleCn)}</p></div>
        <div class="row pattern-actions">
          ${U.sentenceBtn(p.example, "朗读")}
          <button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(copy)}">复制骨架</button>
        </div>
      </article>`;
    }).join("")}</div>`;
  }

  function connectorBankHTML(groups) {
    return `<div class="connector-grid">${(groups || []).map((g) => {
      const copy = g.items.map((x) => `${x.en}（${x.cn}）`).join("\n");
      return `<section class="connector-card">
        <div class="connector-head"><div><p class="connector-title">${U.esc(g.func)}</p><p>${U.esc(g.hint)}</p></div><button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(copy)}">复制本组</button></div>
        <div class="connector-list">${g.items.map((x) => `<div class="connector-item"><code>${U.esc(x.en)}</code><span>${U.esc(x.cn)}</span></div>`).join("")}</div>
      </section>`;
    }).join("")}</div>`;
  }

  function paragraphBankHTML(items) {
    return `<div class="paragraph-bank">${(items || []).map((p, i) => `<article class="paragraph-demo">
      <div class="paragraph-head">
        <div><span class="tag gold">${U.esc(p.use)}</span><p class="paragraph-title">${U.esc(p.title)}</p></div>
        <span class="pattern-no">${String(i + 1).padStart(2, "0")}</span>
      </div>
      <div class="paragraph-parts">${p.parts.map((part) => `<div class="paragraph-part">
        <div class="paragraph-role">${U.esc(part.role)}</div>
        <div><div class="en">${U.esc(part.en)}</div><div class="zh">${U.esc(part.cn)}</div></div>
      </div>`).join("")}</div>
      <div class="paragraph-takeaway">${U.esc(p.takeaway)}</div>
      <div class="row">${U.sentenceBtn(p.parts.map((x) => x.en).join(" "), "朗读整段")}<button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(p.parts.map((x) => x.en).join(" "))}">复制整段</button></div>
    </article>`).join("")}</div>`;
  }

  function correctionListHTML(items) {
    return `<div class="correction-list">${(items || []).map((x) => `<div class="correction-row">
      <div class="correction-wrong">${U.esc(x.wrong)}</div>
      <div class="correction-right">${U.esc(x.right)}</div>
      <div class="correction-why">${U.esc(x.why)}</div>
    </div>`).join("")}</div>`;
  }

  function quoteKind(q) {
    if (String(q.source || "").includes("中国")) return "china";
    return q.kind === "谚语" ? "proverb" : "quote";
  }

  function quoteBank() {
    const seen = new Set();
    const out = [];
    const push = (q, kind) => {
      const key = String(q.en || "").toLowerCase().replace(/[^a-z]+/g, " ").trim();
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push({ ...q, kind: q.kind || kind, source: q.source || "常被引用" });
    };
    (X.quotes || []).forEach((q) => push(q, "名言"));
    (N.proverbs || []).forEach((q) => push(q, q.kind || "谚语"));
    return out;
  }

  function proverbBankHTML(items) {
    const all = quoteBank();
    const counts = { quote: 0, proverb: 0, china: 0 };
    all.forEach((q) => { counts[quoteKind(q)] += 1; });
    return `<div class="proverb-toolbar">
      <div class="proverb-filters" role="group" aria-label="名言筛选">
        <button class="chip active" aria-pressed="true" data-action="filter-proverbs" data-filter="all">全部 ${all.length}</button>
        <button class="chip" aria-pressed="false" data-action="filter-proverbs" data-filter="quote">名言 ${counts.quote}</button>
        <button class="chip" aria-pressed="false" data-action="filter-proverbs" data-filter="proverb">英语谚语 ${counts.proverb}</button>
        <button class="chip" aria-pressed="false" data-action="filter-proverbs" data-filter="china">中国谚语 ${counts.china}</button>
      </div>
      <span class="tiny faint">引用后加一句解释，再接到论点上。</span>
    </div>
    <div class="proverb-grid" id="proverbGrid">${all.map((q) => {
      const kind = quoteKind(q);
      const label = kind === "china" ? "中国谚语" : kind === "proverb" ? "英语谚语" : "名言";
      return `<article class="proverb-card" data-proverb data-kind="${kind}">
        <div class="proverb-mark" aria-hidden="true">“</div>
        <blockquote>${U.esc(q.en)}</blockquote>
        <p class="proverb-cn">${U.esc(q.cn)}</p>
        <div class="proverb-meta"><span class="tag ${kind === "quote" ? "gold" : "plain"}">${label}</span><span>${U.esc(q.source || "常被引用")}${q.confidence ? " · " + U.esc(q.confidence) : ""}</span></div>
        <div class="proverb-use">用在：${U.esc(q.use || "开头或结尾")}</div>
        ${q.note ? `<p class="proverb-note">${U.esc(q.note)}</p>` : ""}
        <div class="row">${U.sentenceBtn(q.en, "朗读")}<button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(`“${q.en}” — ${q.source || "常被引用"}\n${q.cn}`)}">复制</button></div>
      </article>`;
    }).join("")}</div>`;
  }

  function letterKitHTML(data) {
    if (!data) return "";
    return `<div class="letter-kit">
      <div class="letter-structure">${data.structure.map((x, i) => `<div class="letter-step">
        <span class="letter-step-no">${String(i + 1).padStart(2, "0")}</span>
        <div><strong>${U.esc(x.step)}</strong><p>${U.esc(x.text)}</p></div>
      </div>`).join("")}</div>
      <div class="letter-formula-grid">${data.formulas.map((g) => `<div class="letter-formula-card">
        <p class="letter-formula-title">${U.esc(g.group)}</p>
        ${g.items.map((x) => `<div class="letter-formula"><div class="en">${U.esc(x.en)}</div><span>${U.esc(x.cn)}</span></div>`).join("")}
      </div>`).join("")}</div>
      <p class="letter-subhead">六类常见书信</p>
      <div class="letter-scenario-grid">${data.scenarios.map((s) => `<div class="letter-scenario">
        <div class="row" style="justify-content:space-between"><strong>${U.esc(s.title)}</strong><span class="tag plain">${U.esc(s.purpose)}</span></div>
        <div class="letter-scenario-line"><b>开头</b><span>${U.esc(s.opening)}</span></div>
        <div class="letter-scenario-line"><b>正文</b><span>${U.esc(s.body)}</span></div>
        <div class="letter-scenario-line"><b>收尾</b><span>${U.esc(s.closing)}</span></div>
      </div>`).join("")}</div>
    </div>`;
  }

  function letterSampleHTML(sample) {
    if (!sample) return "";
    const full = sample.paragraphs.map((p) => p.en).join("\n\n");
    return `<div class="letter-sample-wrap">
      <div class="letter-sample-head">
        <div><span class="tag gold">${U.esc(sample.label)}</span><h2>${U.esc(sample.title)}</h2><p>${U.esc(sample.prompt)}</p></div>
        <button class="btn sm ghost" data-action="copy-text" data-text="${U.esc(full)}">复制全文</button>
      </div>
      <div class="letter-paper">
        ${sample.paragraphs.map((p) => `<div class="letter-para">
          <div class="letter-para-label">${U.esc(p.label)}</div>
          <p class="en">${U.esc(p.en)}</p>
          <div class="letter-note">${U.esc(p.note)}</div>
        </div>`).join("")}
      </div>
      <div class="letter-takeaways"><p class="takeaways-label">这封信可以复用的三件事</p><ol>${sample.takeaways.map((t) => `<li>${U.esc(t)}</li>`).join("")}</ol></div>
    </div>`;
  }

  /* ---------- 分步练句（讲义三组引导练习） ---------- */
  const BUILD = window.CET6_ESSAY_BUILD || { drills: [] };

  function gerundForm(verb) {
    const v = String(verb).toLowerCase();
    if (v.endsWith("ie")) return v.slice(0, -2) + "ying";
    if (["take", "get", "begin", "prefer", "forget", "run", "sit", "stop"].indexOf(v) >= 0) return v + v[v.length - 1] + "ing";
    if (v.endsWith("ee") || v.endsWith("ye")) return v + "ing";
    if (v.endsWith("e")) return v.slice(0, -1) + "ing";
    return v + "ing";
  }

  function judgeStep(step, value) {
    const raw = String(value || "").trim();
    const text = raw.toLowerCase();
    const ck = step.check || { type: "self" };
    if (!raw) return { state: "empty" };
    if (ck.type === "ing") {
      const want = gerundForm(ck.verb);
      const got = text.replace(/[^a-z]/g, "");
      return got === want
        ? { state: "ok", say: "对，" + want + " 作主语。" }
        : { state: "no", say: "要的是 " + ck.verb + " 的 -ing 形式（" + want + "），先找核心动作再变形。" };
    }
    if (ck.type === "byIng") {
      // 题干已经把 by 印在外面，所以这里不该再要求输入里有 by；反过来，重复写 by 要提示
      if (/^\s*by\b/i.test(text)) return { state: "no", say: "题干里已经有 by 了，这里只填 by 后面的内容。" };
      if (!/^\s*[a-z]+ing\b/.test(text)) return { state: "no", say: "by 后面要接动名词（-ing 开头），不能接原形或裸名词。" };
      if ((ck.minWords || 1) > text.split(/\s+/).length) return { state: "no", say: "太短了，写出具体动作才有画面。" };
      return { state: "ok", say: "by + 动名词，结构对了。具体不具体看参考答案。" };
    }
    if (ck.type === "contains") {
      const hit = (ck.any || []).some((w) => text.indexOf(String(w).toLowerCase()) >= 0);
      return hit
        ? { state: "ok", say: "用上了关键结构。" }
        : { state: "no", say: "得出现 " + (ck.any || []).slice(0, 3).join(" / ") + " 之一，才算用了这个手法。" };
    }
    return { state: "self" };
  }

  function buildDrillHTML() {
    if (!BUILD.drills || !BUILD.drills.length) return "";
    const saved = S.getChecks("essay-build");
    let n = 0;
    const done = saved.filter(Boolean).length;
    const total = BUILD.drills.reduce((a, d) => a + d.steps.length, 0);
    return `<div class="bd-wrap">
      <div class="bd-head">
        <div><span class="tag gold">分步练句</span><p class="tiny faint">讲义里的三组分步引导练习：每个空先自己写，能客观判的机器直接判，开放题对参考答案后自己评。</p></div>
        <span class="bd-progress ${done === total ? "is-done" : ""}">${done} / ${total}</span>
      </div>
      ${BUILD.drills.map((d) => `<div class="bd-drill">
        <div class="bd-drill-head"><strong>${U.esc(d.method)}</strong><span class="bd-source">${U.esc(d.source)}</span></div>
        <p class="tiny faint bd-goal">${U.esc(d.goal)}</p>
        <div class="bd-steps">${d.steps.map((st) => {
          const i = n++;
          const checked = !!saved[i];
          const fill = st.frame.replace("____", `<span class="bd-slot"><input id="bd-${i}" class="bd-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${U.esc(st.hint)}" placeholder="自己写"></span>`);
          return `<div class="bd-step ${checked ? "is-done" : ""}" data-bd-idx="${i}">
            <span class="bd-no">${d.steps.indexOf(st) + 1}</span>
            <div class="bd-step-body">
              <p class="bd-hint">${U.esc(st.hint)}</p>
              <div class="bd-frame">${fill}</div>
              <div class="bd-tools">
                <button class="btn sm soft" data-action="bd-check" data-idx="${i}">检查</button>
                ${st.check && st.check.type === "self" ? `<span class="bd-self"><button class="btn xs ghost" data-action="bd-self" data-idx="${i}" data-v="1">达标</button><button class="btn xs ghost" data-action="bd-self" data-idx="${i}" data-v="0">没写到</button></span>` : ""}
                <details class="bd-answer"><summary>参考答案</summary>
                  <p class="bd-ans">${U.esc(st.answer)}</p>
                  <p class="tiny faint">${U.esc(st.why || "")}</p>
                </details>
              </div>
              <p class="bd-verdict" id="bdv-${i}" ${checked ? "" : "hidden"}>${checked ? "已标记完成" : ""}</p>
            </div>
          </div>`;
        }).join("")}</div>
      </div>`).join("")}
    </div>`;
  }

  function bdCheck(el) {
    const idx = Number(el.dataset.idx);
    const flat = [];
    (BUILD.drills || []).forEach((d) => d.steps.forEach((s) => flat.push(s)));
    const step = flat[idx];
    const box = document.getElementById("bd-" + idx);
    const out = document.getElementById("bdv-" + idx);
    if (!step || !box || !out) return;
    const r = judgeStep(step, box.value);
    out.hidden = false;
    const row = out.closest(".bd-step");
    if (r.state === "ok") {
      out.className = "bd-verdict is-ok";
      out.textContent = r.say;
      row.classList.add("is-done");
      S.setCheck("essay-build", idx, true);
    } else if (r.state === "no") {
      out.className = "bd-verdict is-no";
      out.textContent = r.say;
      S.setCheck("essay-build", idx, false);
      row.classList.remove("is-done");
    } else if (r.state === "empty") {
      out.className = "bd-verdict";
      out.textContent = "先写一个答案。";
    } else {
      out.className = "bd-verdict is-self";
      out.textContent = "这空没有唯一答案，对一下参考答案自己评。";
    }
    const total = flat.length;
    const done = S.getChecks("essay-build").filter(Boolean).length;
    const bar = document.querySelector(".bd-progress");
    if (bar) {
      bar.textContent = done + " / " + total;
      bar.classList.toggle("is-done", done === total);
    }
  }

  function bdSelf(el) {
    const idx = Number(el.dataset.idx);
    const ok = el.dataset.v === "1";
    S.setCheck("essay-build", idx, ok);
    const out = document.getElementById("bdv-" + idx);
    const row = el.closest(".bd-step");
    if (out) {
      out.hidden = false;
      out.className = "bd-verdict " + (ok ? "is-ok" : "is-no");
      out.textContent = ok ? "记为达标。" : "没写到，重看一遍步骤再写一次。";
    }
    if (row) row.classList.toggle("is-done", ok);
    const flat = [];
    (BUILD.drills || []).forEach((d) => d.steps.forEach((s) => flat.push(s)));
    const done = S.getChecks("essay-build").filter(Boolean).length;
    const bar = document.querySelector(".bd-progress");
    if (bar) {
      bar.textContent = done + " / " + flat.length;
      bar.classList.toggle("is-done", done === flat.length);
    }
  }

  function blockHTML(b, mode, sectionId) {
    switch (b.type) {
      case "p": return `<p>${inlineCloze(b.text, mode)}</p>`;
      case "h": return `<h2>${U.inline(b.text)}</h2>`;
      case "list": return `<ul>${b.items.map((x) => `<li>${inlineCloze(x, mode)}</li>`).join("")}</ul>`;
      case "table": return tableHTML(b);
      case "note": return `<div class="note-box ${b.tone || ""}">${b.title ? `<strong>${U.esc(b.title)} · </strong>` : ""}${inlineCloze(b.text, mode)}</div>`;
      case "template": return `<div class="template-box">
        <p class="template-title">${U.esc(b.title)}</p>
        <div class="template-body">${inlineCloze(b.body, mode).replace(/\n/g, "<br>")}</div>
        <div class="template-slots">${(b.slots || []).map((s) => `<span class="slot">${U.esc(s.label)}：${U.esc(s.hint)}</span>`).join("")}</div>
        ${b.example ? `<div class="writing-note" style="margin-top:12px"><strong>示例：</strong>${U.esc(b.example)}</div>` : ""}
      </div>`;
      case "cards": return `<div class="phrase-grid">${b.items.map((c) => `<div class="phrase-card">
        <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(c.tag)}</span><span class="use">${U.esc(c.use || "")}</span></div>
        <div class="en" data-reveal>${U.esc(c.en)}</div>
        <div class="zh" data-reveal>${U.esc(c.cn)}</div>
        <div class="row">${U.sentenceBtn(c.en, "朗读")}</div>
      </div>`).join("")}</div>`;
      case "topics": return b.items.map((t) => `<div class="topic-pack">
        <div class="topic-head"><div><p class="topic-title">${U.esc(t.title)}</p><p class="topic-thesis">${U.esc(t.thesis)}</p></div><span class="tag gold">${U.esc(t.tag)}</span></div>
        <div class="topic-points">${t.points.map((p) => `<div class="topic-point"><strong>${U.esc(p.h)}</strong><span>${U.esc(p.text)}</span></div>`).join("")}</div>
        ${wordsStrip(t.words)}
      </div>`).join("");
      case "compare": return compareHTML(b.items);
      case "hookCards": return hookCardsHTML(b.items);
      case "peeBank": return peeBankHTML();
      case "buildDrill": return buildDrillHTML();
      case "checklist": {
        const saved = S.getChecks("section:" + sectionId);
        return `<div class="checklist">${b.items.map((item, i) => `<label class="check-item"><input id="section-check-${sectionId}-${i}" name="section-check-${sectionId}-${i}" type="checkbox" data-check-idx="${i}" ${saved[i] ? "checked" : ""}><span>${U.esc(item)}</span></label>`).join("")}</div>`;
      }
      case "matrix": return matrixHTML(b.items);
      case "themeLibrary": return themeLibraryHTML(b.items);
      case "themeDetail": return themeDetailHTML(b.data);
      case "typeMaterials": return typeMaterialsHTML(b.items);
      case "annotatedEssay": return annotatedEssayHTML(b.data);
      case "patternBank": return patternBankHTML(b.items);
      case "connectorBank": return connectorBankHTML(b.groups);
      case "paragraphBank": return paragraphBankHTML(b.items);
      case "correctionList": return correctionListHTML(b.items);
      case "proverbBank": return proverbBankHTML(b.items);
      case "letterKit": return letterKitHTML(b.data);
      case "letterSample": return letterSampleHTML(b.data);
      case "quotes": return quotesHTML(b.items);
      case "figures": return figuresHTML(b.items);
      case "swaps": return swapsHTML(b.items);
      case "vocab": return vocabHTML(b.items);
      case "frameworks": return frameworksHTML(b.items);
      case "outlineBank": return outlineBankHTML(b.items);
      case "chainFlow": return chainFlowHTML(b.items);
      case "hwNotes": return hwNotesHTML(b.items);
      case "pee": return peeHTML(b.data);
      case "taskTypes": return taskTypesHTML(b.items);
      case "insertions": return insertionsHTML(b.items);
      case "corrections": return correctionsHTML(b.items);
      case "roadmap": return roadmapHTML(b.items);
      case "fold": return foldHTML(b, mode, sectionId);
      case "links": return linksHTML(b);
      case "essay": return essayBlockHTML(b, mode);
      default: return "";
    }
  }

  function essayMeta(b) {
    const p = b.promptId ? promptById(b.promptId) : null;
    return b.label || (p ? `${p.yearLabel} · ${p.promptCn}` : "原创示范");
  }

  function essayBodyHTML(b, mode, opts) {
    /* 写作页上范文挂在 h1 页面下，标题若仍用 h4 会跳级（h1→h4），
       只在这一处换成 h2；其他列表页沿用 h4 的既有视觉。 */
    const titleTag = (opts && opts.titleTag) || "h2";
    return `<${titleTag} class="essay-model-title">${U.esc(b.title)}</${titleTag}>
      <div class="prompt-line">${U.esc(essayMeta(b))}</div>
      ${b.paragraphs.map((para) => `<div class="para">
        <div class="en" data-reveal>${U.esc(para.en)}</div>
        ${para.zh ? `<div class="zh" data-reveal>${U.esc(para.zh)}</div>` : ""}
        ${para.note ? `<div class="para-note">批注：${U.esc(para.note)}</div>` : ""}
        <div class="row" style="margin-top:5px">${U.sentenceBtn(para.en, "朗读本段")}</div>
      </div>`).join("")}
      ${b.takeaways && b.takeaways.length ? `<div class="takeaways"><p class="takeaways-label">可复用</p><ul>${b.takeaways.map((t) => `<li>${U.esc(t)}</li>`).join("")}</ul></div>` : ""}
      ${wordsStrip(b.words)}`;
  }

  function essayHTML(b, mode, opts) {
    return `<div class="essay-model">${essayBodyHTML(b, mode, opts)}</div>`;
  }

  function essayBlockHTML(b, mode) {
    if (!b.collapsible) return essayHTML(b, mode);
    return `<details class="essay-fold">
      <summary>
        <div class="essay-fold-copy"><strong>${U.esc(b.title)}</strong><span>${U.esc(essayMeta(b))}</span></div>
        <span class="essay-fold-hint">展开</span>
      </summary>
      <div class="essay-fold-body">${essayBodyHTML(b, mode)}</div>
    </details>`;
  }

  function modeBar() {
    const modes = [["read", "阅读"], ["hide-zh", "遮中文"], ["hide-en", "遮英文"], ["blank", "挖空"]];
    return `<div class="mode-bar">
      <span class="tiny faint">背诵模式</span>
      <div class="seg">${modes.map(([k, l]) => `<button class="${App.essayMode === k ? "active" : ""}" data-action="essay-mode" data-mode="${k}">${l}</button>`).join("")}</div>
      <span class="tiny faint">${App.essayMode === "blank" ? "点虚线空白揭示答案" : App.essayMode === "hide-zh" ? "点中文揭示" : App.essayMode === "hide-en" ? "点英文揭示" : "按功能调用句子"}</span>
    </div>`;
  }

  function navHTML(activeId, mode) {
    const visible = sections.filter((s) => !s.hidden);
    const groups = [];
    visible.forEach((s) => { const g = s.group || "结构逻辑"; if (!groups.includes(g)) groups.push(g); });
    const link = (href, text, active) => `<a href="${href}" class="${active ? "active" : ""}"${active ? ' aria-current="page"' : ""}>${U.esc(text)}</a>`;
    const group = (label, links) => `<section class="essay-nav-group">
      <div class="nav-group">${U.esc(label)}</div>
      ${links.join("")}
    </section>`;
    const start = group("开始", [
      link("#/essay", "总览", !activeId),
      link("#/essay/structure", "正文结构", activeId === "__structure")
    ]);
    const rest = groups.map((g) => group(g, visible.filter((s) => (s.group || "结构逻辑") === g).map((s) => link(`#/essay/${s.id}`, s.title, activeId === s.id))));
    const practice = group("练习", [link("#/essay/prompts", "作文题库", activeId === "__prompts")]);
    return `<div class="essay-nav-wrap ${App.essayNavOpen ? "open" : ""}">
      <div class="essay-toolbar">
        <button class="essay-nav-toggle" data-action="toggle-essay-nav" aria-expanded="${App.essayNavOpen ? "true" : "false"}" aria-controls="essayNav">${U.icon("book")} 目录 <span>${App.essayNavOpen ? "收起" : "展开"}</span></button>
        ${mode || ""}
      </div>
      <nav class="essay-nav" id="essayNav" aria-label="作文目录">${start}${rest.join("")}${practice}</nav>
    </div>`;
  }

  function overviewHTML() {
    const day = Math.abs(Math.floor((new Date() - new Date(2026, 0, 1)) / 86400000));
    const phrase = (E.phrases || [])[day % Math.max(1, (E.phrases || []).length)] || null;
    const quoteCount = (X.quotes || []).length + (N.proverbs || []).length;
    const figureCount = (X.figures || []).length;
    const patternCount = (N.patterns || []).length;
    const modelCount = (() => {
      const section = sections.find((s) => s.id === "models");
      return section ? (section.blocks || []).filter((b) => b.type === "essay").length : 0;
    })();
    return `<div class="page essay-home">
      <div class="page-head">
        <div>
          <p class="eyebrow">写作 · 106.5 / 710</p>
          <h1 class="page-title">作文</h1>
          <p class="page-sub">先看结构，再取素材；考场上只调用能改写的骨架。</p>
        </div>
        <div class="head-actions">
          <a class="btn primary" href="#/essay/prompts">${U.icon("pen")} 作文题库</a>
          <a class="btn soft" href="#/essay/write/w2025-12-3">限时写一篇</a>
        </div>
      </div>

      <div class="essay-daily">
        <div>
          <div class="essay-daily-label">今日一句</div>
          ${phrase ? `<p class="en">${U.esc(phrase.en)}</p><p class="cn">${U.esc(phrase.cn)}</p>` : `<p class="cn">句式库正在整理。</p>`}
        </div>
        <div class="essay-daily-side">
          <div class="btns">
            ${phrase ? U.sentenceBtn(phrase.en, "朗读") : ""}
            ${phrase && phrase.tag ? `<span class="tag gold">${U.esc(phrase.tag)}</span>` : ""}
          </div>
          <a class="tiny" style="color:var(--accent)" href="#/essay/patterns">去句型库 →</a>
        </div>
      </div>

      <div class="essay-stats-row">
        <span class="essay-stat"><strong>${(E.prompts || []).length}</strong><span>道题目</span></span>
        <span class="essay-stat"><strong>${patternCount}</strong><span>个句型</span></span>
        <span class="essay-stat"><strong>${quoteCount}</strong><span>句名言</span></span>
        <span class="essay-stat"><strong>${figureCount}</strong><span>个事例</span></span>
        <span class="essay-stat"><strong>${modelCount}</strong><span>篇范文</span></span>
      </div>

      <div class="essay-shortcuts">
        <a href="#/essay/patterns">句型</a>
        <a href="#/essay/proverbs">名言</a>
        <a href="#/essay/figures">人物</a>
        <a href="#/essay/structure">结构</a>
        <a href="#/essay/prompts">题库</a>
        <a href="#/essay/write/w2025-12-3">限时写</a>
      </div>

      <div class="essay-boards">
        <article class="essay-board panel material-card">
          <a class="essay-board-hit" href="#/essay/patterns" aria-label="进入句子素材"></a>
          <span class="tag gold">句式</span>
          <h2>句子素材</h2>
          <p>按功能查句型、连接与句子升级。先看骨架，再换关键词。</p>
          <div class="essay-board-preview">
            <div class="essay-board-preview-label">加分结构</div>
            <div class="essay-board-examples"><code>in which case...</code><code>For all its...</code><code>Only when... can...</code><code>What makes... is...</code></div>
            <p class="essay-board-mini">让步、倒装、强调结构都已补进句型库。</p>
          </div>
          <div class="essay-board-links">
            <a href="#/essay/patterns">${patternCount} 个句型</a>
            <a href="#/essay/sentence-upgrade">句子升级</a>
            <a href="#/essay/phrases">24 个完整句</a>
          </div>
        </article>

        <article class="essay-board panel material-card">
          <a class="essay-board-hit" href="#/essay/proverbs" aria-label="进入名言谚语与人物"></a>
          <span class="tag gold">引用与人物</span>
          <h2>名言·谚语·人物</h2>
          <p>开头引用、结尾收束，或用一个具体人物撑住 PEE 的 Example。</p>
          <div class="essay-board-preview">
            <div class="essay-board-preview-label">可用人物</div>
            <p class="essay-board-mini">爱迪生试了上千种灯丝材料；曼德拉把 27 年监禁转成和解；司马迁忍辱完成《史记》。</p>
          </div>
          <div class="essay-board-links">
            <a href="#/essay/proverbs">${quoteCount} 句名言谚语</a>
            <a href="#/essay/figures">${figureCount} 个名人事例</a>
          </div>
        </article>

        <article class="essay-board panel">
          <a class="essay-board-hit" href="#/essay/structure" aria-label="进入正文结构"></a>
          <span class="tag green">结构</span>
          <h2>正文结构</h2>
          <p>三篇完整范文，逐句标出材料衔接、立场、PEE、让步和结尾。按题型切换。</p>
          <div class="essay-board-links">
            <a href="#/essay/structure">观点 / 现象 / 书信</a>
            <a href="#/essay/models">${modelCount} 篇完整范文</a>
          </div>
        </article>

        <article class="essay-board panel">
          <a class="essay-board-hit" href="#/essay/library" aria-label="进入其他作文入口"></a>
          <span class="tag">其他</span>
          <h2>其他入口</h2>
          <p>主题素材、书信模板、评分路线、批改复盘和题库都收在这里。</p>
          <div class="essay-board-links">
            <a href="#/essay/library">主题素材库</a>
            <a href="#/essay/letters">书信模板</a>
            <a href="#/essay/roadmap">评分与路线</a>
            <a href="#/essay/review">批改复盘</a>
            <a href="#/essay/prompts">题库</a>
          </div>
        </article>
      </div>
    </div>`;
  }

  function sectionHTML(section) {
    const mode = App.essayMode || "read";
    const cls = mode === "read" ? "" : mode;
    const eyebrow = section.id === "annotated" ? "写作 · 范文批注"
      : section.id === "patterns" ? "WRITING · PATTERNS"
      : section.id === "proverbs" ? "WRITING · QUOTES"
      : section.id === "letters" ? "WRITING · LETTERS"
      : section.id === "figures" ? "WRITING · PEOPLE"
      : section.group === "复盘与改错" ? "WRITING · REVIEW"
      : section.group === "素材与范文" ? "WRITING · LIBRARY"
      : section.group === "范文" ? "WRITING · MODELS"
      : section.group === "语言与练习" ? "WRITING · LANGUAGE"
      : section.group === "主题素材" ? "WRITING · THEMES"
      : "WRITING · ROADMAP";
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">${eyebrow}</p>
          <h1 class="page-title">${U.esc(section.title)}</h1>
          <p class="page-sub">${U.esc(section.kicker || "")}</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/essay">回总览</a></div>
      </div>
      <div class="essay-layout">
        ${navHTML(section.id, section.id === "figures" ? "" : modeBar())}
        <div class="essay-content ${cls}">
          <div class="panel essay-reader prose">
            ${section.blocks.map((b) => blockHTML(b, mode, section.id)).join("")}
          </div>
        </div>
      </div>
    </div>`;
  }

  App.essayNavOpen = false;

  App.actions["bd-check"] = (el) => bdCheck(el);
  App.actions["bd-self"] = (el) => bdSelf(el);

  App.actions["toggle-essay-nav"] = () => {
    App.essayNavOpen = !App.essayNavOpen;
    App.render();
  };

  App.views.essay = function (sectionId) {
    const section = sectionId ? sectionById(sectionId) : null;
    if (sectionId && !section) {
      return { html: `<div class="page"><div class="empty"><div class="empty-mark">404</div><p>没有这一节。</p><p style="margin-top:12px"><a class="btn sm ghost" href="#/essay">回作文总览</a></p></div></div>` };
    }
    const html = section ? sectionHTML(section) : overviewHTML();
    return {
      html,
      mount() {
        if (section) S.markEssayRead(section.id);
        const nav = document.querySelector(".essay-nav");
        if (nav) {
          nav.addEventListener("click", (e) => {
            if (!e.target.closest("a[href]")) return;
            App.essayNavOpen = false;
            const wrap = nav.closest(".essay-nav-wrap");
            if (!wrap) return;
            wrap.classList.remove("open");
            const btn = wrap.querySelector(".essay-nav-toggle");
            if (btn) {
              btn.setAttribute("aria-expanded", "false");
              const hint = btn.querySelector("span");
              if (hint) hint.textContent = "展开";
            }
          });
        }
        const content = document.querySelector(".essay-content");
        if (content) {
          content.addEventListener("click", (e) => {
            const t = e.target.closest(".zh, .en");
            if (!t) return;
            if (!content.classList.contains("hide-zh") && !content.classList.contains("hide-en")) return;
            t.classList.toggle("revealed");
          });
        }
        const checks = document.querySelectorAll("[data-check-idx]");
        checks.forEach((c) => c.addEventListener("change", () => {
          if (section) S.setCheck("section:" + section.id, Number(c.dataset.checkIdx), c.checked);
        }));
      }
    };
  };

  const promptTopicLabels = { technology: "科技", education: "教育", culture: "文化", society: "社会", environment: "环境", career: "就业", media: "媒体", growth: "成长", health: "健康" };

  App.views.essayPrompts = function () {
    const all = E.prompts || [];
    const topics = ["all", ...Array.from(new Set(all.map((p) => p.topic).filter(Boolean)))];
    const list = App.promptTopic === "all" ? all : all.filter((p) => p.topic === App.promptTopic);
    return {
      html: `<div class="page">
        <div class="page-head">
          <div>
            <p class="eyebrow">作文真题 · 2020–2026</p>
            <h1 class="page-title">作文题库</h1>
            <p class="page-sub">题目来自公开考试回忆，题干为整理版。先判断题型和主题，再选择框架与素材；写完对照评分标准自查。</p>
          </div>
          <div class="head-actions"><a class="btn sm ghost" href="#/essay">回总览</a></div>
        </div>
        <div class="note-box gold" style="margin-bottom:18px"><strong>用法：</strong>按题型和主题练。先判断题目动作（观点/现象/名言/首句续写/措施），再从素材地图挑一句名言、一个人物、三个短语，最后调用骨架。</div>
        ${(App.paperSets && App.paperSets.bannerHTML) ? App.paperSets.bannerHTML("essay", "真题写作") : ""}
        <div class="toolbar">
          <div class="filter-row">
            ${topics.map((t) => `<button class="chip ${App.promptTopic === t ? "active" : ""}" data-action="prompt-topic" data-topic="${t}">${t === "all" ? "全部" : U.esc(promptTopicLabels[t] || t)}</button>`).join("")}
          </div>
          <span class="tiny faint">${list.length} 道</span>
        </div>
        <div class="prompt-list">
          ${list.map((p) => {
            const ws = wordsForPrompt(p.id);
            return `<div class="prompt-card panel">
              <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(p.yearLabel)}</span><span class="tag plain">${U.esc(p.typeLabel)}</span></div>
              <div class="prompt-en">${U.esc(p.promptEn)}</div>
              <div class="prompt-cn">${U.esc(p.promptCn)}</div>
              <div class="row">
                <span class="tag">${U.esc(promptTopicLabels[p.topic] || p.topic || "主题")}</span>
                ${ws.slice(0, 4).map((w) => `<a class="tag" href="#/words/${encodeURIComponent(w.id)}">${U.esc(w.word)}</a>`).join("")}
              </div>
              <div class="row" style="margin-top:auto">
                <a class="btn sm primary" href="#/essay/write/${p.id}">限时写这道</a>
                <a class="btn sm ghost" href="#/essay/library">看主题素材</a>
                ${ws[0] ? `<a class="btn sm ghost" href="#/words/${encodeURIComponent(ws[0].id)}">看词卡</a>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`
    };
  };

  function modelForPrompt(promptId) {
    const models = sections.find((s) => s.id === "models");
    if (!models) return null;
    return (models.blocks || []).find((b) => b.type === "essay" && b.promptId === promptId) || null;
  }

  /* 交卷前自查：直接用《长期计划》第三节的 A1–E2 标签表 */
  function checkGroups() {
    const SC = (C.selfCheck && C.selfCheck.tags) ? C.selfCheck : null;
    if (!SC) return [];
    const flat = [];
    const groups = SC.layers.map((layer) => {
      const items = SC.tags.filter((t) => t.layer === layer.key).map((t, i) => {
        const row = Object.assign({}, t, { _i: flat.length });
        flat.push(row);
        return row;
      });
      return { key: layer.key, name: layer.name, note: layer.note, items };
    });
    checkGroups.flat = flat;
    return groups;
  }
  const checkGroups_ = checkGroups();
  const checklistFlat = checkGroups.flat || [];

  App.views.essayWrite = function (promptId) {
    const p = promptById(promptId);
    if (!p) return { html: `<div class="page"><div class="empty"><div class="empty-mark">404</div><p>没有这道题。</p><p style="margin-top:12px"><a class="btn sm ghost" href="#/essay/prompts">回题库</a></p></div></div>` };
    const draft = S.getDraft(p.id);
    const checks = S.getChecks(p.id);
    const model = modelForPrompt(p.id);
    const ws = wordsForPrompt(p.id);
    return {
      html: `<div class="page practice-wrap">
        <div class="page-head">
          <div>
            <p class="eyebrow">限时写作 · 30 分钟</p>
            <h1 class="page-title">限时写作</h1>
            <p class="page-sub">先花 5 分钟列提纲，再写。写作过程中保持连续，写完再查词和对照评分标准。</p>
          </div>
          <div class="head-actions"><a class="btn sm ghost" href="#/essay">回总览</a><a class="btn sm ghost" href="#/essay/prompts">回题库</a></div>
        </div>
        <div class="panel practice-card">
          <div class="row" style="justify-content:space-between">
            <span class="tag gold">${U.esc(p.yearLabel)}</span>
            <div class="row">
              <div class="timer" id="writeTimer">${U.icon("clock")}<span>30:00</span></div>
              <button class="btn sm soft" id="timerToggle">开始计时</button>
              <button class="btn sm ghost" id="timerReset">重置</button>
            </div>
          </div>
          <h2 class="sentence-cn" style="margin-top:16px;font-size:22px">${U.esc(p.promptEn)}</h2>
          <p class="small muted" style="margin-top:8px">${U.esc(p.promptCn)}</p>
          <div class="words-strip" style="margin-top:12px">${ws.map((w) => `<a class="word-chip" href="#/words/${encodeURIComponent(w.id)}">${U.esc(w.word)}<span>${U.esc((w.senses[0] || {}).cn || "")}</span></a>`).join("")}</div>
          <textarea id="writingPad" class="writing-pad" placeholder="在这里写。建议：开头 3 句，主体两段各 4–6 句，结尾 2–3 句。">${U.esc(draft)}</textarea>
          <div class="writing-meta">
            <span id="wordCount">${draft.trim() ? draft.trim().split(/\s+/).length : 0} 词 · 目标 150–200</span>
            <span>草稿自动保存在本机</span>
          </div>
          <div class="row">
            <button class="btn primary sm" id="saveDraft">${U.icon("check")} 保存草稿</button>
            <button class="btn soft sm" id="clearDraft">清空</button>
          </div>
        </div>

        <div class="panel practice-card" style="margin-top:16px">
          <div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
            <div>
              <div class="section-title">交卷前自查 <span class="count">A1–E2 · 19 项</span></div>
              <p class="small muted" style="margin-top:6px">来自你的长期计划第三节标签表。先点「一键体检」让机器扫掉能扫的，剩下的自己勾。</p>
            </div>
            <div class="row">
              <button class="btn primary sm" id="draftCheck">${U.icon("target")} 一键体检</button>
              <button class="btn ghost sm" id="draftLog">记一笔</button>
            </div>
          </div>
          <div class="draft-report" id="draftReport" hidden></div>
          <div class="check-group">${checkGroups_.map((grp) => `<div class="check-layer">
            <div class="check-layer-head"><strong>${U.esc(grp.name)}</strong><span class="tiny faint">${U.esc(grp.note)}</span></div>
            <div class="checklist">${grp.items.map((t) => {
              const i = t._i;
              return `<label class="check-item" data-tag="${U.esc(t.id)}"><input id="prompt-check-${i}" name="prompt-check-${i}" type="checkbox" data-prompt-check="${i}" ${checks[i] ? "checked" : ""}><span><em>${U.esc(t.id)}</em>${U.esc(t.q)}</span></label>`;
            }).join("")}</div>
          </div>`).join("")}</div>
        </div>

        ${model ? `<div class="panel practice-card" style="margin-top:16px">
          <details>
            <summary class="section-title" style="cursor:pointer">看同题范文与批注</summary>
            <div style="margin-top:16px">${essayHTML(model, "read", { titleTag: "h2" })}</div>
          </details>
        </div>` : ""}
      </div>`,
      mount() {
        const pad = document.getElementById("writingPad");
        const count = document.getElementById("wordCount");
        const saveBtn = document.getElementById("saveDraft");
        const clearBtn = document.getElementById("clearDraft");
        let saveTimer = null;
        function updateCount() {
          const n = pad.value.trim() ? pad.value.trim().split(/\s+/).length : 0;
          count.textContent = `${n} 词 · 目标 150–200`;
        }
        function save() {
          S.setDraft(p.id, pad.value);
          updateCount();
        }
        if (pad) {
          pad.addEventListener("input", () => {
            updateCount();
            clearTimeout(saveTimer);
            saveTimer = setTimeout(save, 500);
          });
        }
        if (saveBtn) saveBtn.addEventListener("click", () => { save(); U.toast("草稿已保存"); });
        if (clearBtn) clearBtn.addEventListener("click", () => {
          if (!confirm("清空这篇草稿？")) return;
          pad.value = "";
          save();
          updateCount();
          U.toast("已清空");
        });
        const checksEls = document.querySelectorAll("[data-prompt-check]");
        checksEls.forEach((c) => c.addEventListener("change", () => {
          S.setCheck(p.id, Number(c.dataset.promptCheck), c.checked);
        }));

        /* 一键体检 */
        const report = document.getElementById("draftReport");
        const runBtn = document.getElementById("draftCheck");
        let lastResult = null;
        function renderReport(r) {
          lastResult = r;
          if (!report) return;
          if (r.empty) {
            report.hidden = false;
            report.innerHTML = `<p class="small muted">先写点东西再体检。</p>`;
            return;
          }
          const byTag = {};
          r.hits.forEach((h) => { (byTag[h.tag] = byTag[h.tag] || []).push(h); });
          const order = checklistFlat.filter((t) => byTag[t.id]);
          const passed = checklistFlat.filter((t) => r.auto[t.id] === true).map((t) => t.id);
          report.hidden = false;
          report.innerHTML = `
            <div class="dr-sum">
              <strong>${r.hits.length}</strong><span>处待改</span>
              <em>${r.words} 词</em>
              ${order.length ? `<div class="dr-tags">${order.map((t) => `<span class="tag ${t.layer <= "B" ? "danger" : "gold"}">${U.esc(t.id)} ${byTag[t.id].length}</span>`).join("")}</div>` : ""}
            </div>
            ${r.hits.length ? `<div class="dr-list">${r.hits.map((h) => {
              const meta = checklistFlat.find((t) => t.id === h.tag) || {};
              return `<div class="dr-item">
                <span class="dr-tag">${U.esc(h.tag)}</span>
                <div class="dr-body">
                  <p class="dr-text">${U.esc(h.text)}</p>
                  ${h.why ? `<p class="dr-why">${U.esc(h.why)}</p>` : ""}
                  ${h.to ? `<p class="dr-to">改法：<strong>${U.esc(h.to)}</strong></p>` : ""}
                </div>
                ${h.text && /[a-z]{3}/i.test(h.text) ? U.sentenceBtn(h.text.replace(/…$/, ""), "朗读") : ""}
              </div>`;
            }).join("")}</div>` : `<p class="dr-clean">机器没扫到问题。${passed.length ? "已自动勾掉 " + passed.length + " 项：" + passed.join("、") + "。" : ""}剩下的 B2 / B4 / C3 / C5 / C6 仍要自己读一遍。</p>`}
            <p class="tiny faint dr-note"><a href="#/essay/plan">标签说明</a> · 机器只扫得准形式问题（首句、词数、口头禅、a/an、介词后动词、拼写、逗号连句、已记录的中式搭配）；论证是否具体、谓语数是否被插入语带偏，还得自己判断。</p>`;
          // 自动勾掉机器判通过的项
          passed.forEach((id) => {
            const row = checklistFlat.find((t) => t.id === id);
            if (!row) return;
            const box = document.querySelector('[data-prompt-check="' + row._i + '"]');
            if (box && !box.checked) { box.checked = true; S.setCheck(p.id, row._i, true); }
          });
        }
        if (runBtn) runBtn.addEventListener("click", () => {
          if (!App.checkDraft) { U.toast("体检模块没加载"); return; }
          renderReport(App.checkDraft(pad.value, p));
          U.toast("体检完成");
        });

        /* 记一笔：把这次体检结果写进训练日志 */
        const logBtn = document.getElementById("draftLog");
        if (logBtn) logBtn.addEventListener("click", () => {
          const r = lastResult || (App.checkDraft ? App.checkDraft(pad.value, p) : null);
          if (!r || r.empty) { U.toast("先写草稿再记录"); return; }
          if (!S.logWriting) { U.toast("日志模块未就绪"); return; }
          const manual = checklistFlat.filter((t) => {
            const box = document.querySelector('[data-prompt-check="' + t._i + '"]');
            return box && !box.checked && r.auto[t.id] !== true;
          }).map((t) => t.id);
          const rec = S.logWriting({
            type: "写作",
            topic: p.yearLabel + " · " + (p.typeLabel || p.type || ""),
            words: r.words,
            errTags: Object.keys(r.tagCounts).concat(manual.filter((id) => !r.tagCounts[id])),
            note: "自动体检"
          });
          renderReport(r);
          U.toast(rec.duplicated ? "已更新今天的记录" : "已记入训练日志");
        });

        // 计时器
        let left = 30 * 60;
        let running = false;
        let tick = null;
        const display = document.querySelector("#writeTimer span");
        const timerBox = document.getElementById("writeTimer");
        const toggle = document.getElementById("timerToggle");
        const reset = document.getElementById("timerReset");
        function renderTime() {
          const m = Math.floor(left / 60);
          const s = left % 60;
          display.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
          timerBox.classList.toggle("warn", left <= 5 * 60);
        }
        function start() {
          if (running || left <= 0) return;
          running = true;
          toggle.textContent = "暂停";
          tick = setInterval(() => {
            left -= 1;
            renderTime();
            if (left <= 0) {
              clearInterval(tick);
              running = false;
              toggle.textContent = "时间到";
              U.toast("30 分钟到，停笔检查");
            }
          }, 1000);
        }
        function pause() {
          running = false;
          clearInterval(tick);
          toggle.textContent = "继续计时";
        }
        if (toggle) toggle.addEventListener("click", () => { running ? pause() : start(); });
        if (reset) reset.addEventListener("click", () => { pause(); left = 30 * 60; renderTime(); toggle.textContent = "开始计时"; });
        renderTime();
        return () => {
          clearInterval(tick);
          clearTimeout(saveTimer);
          if (pad) S.setDraft(p.id, pad.value);
        };
      }
    };
  };
})();
