/* =========================================================
   翻译模块：段落、逐句练习、词级对照、表达库、错误清单
   ========================================================= */
App.views = App.views || {};
App.transState = null;
App.transTopic = "all";
App.expState = { q: "", topic: "all", hideCn: false, coreOnly: false, page: 1 };
App.classicsState = { topic: "all", hideCn: false, q: "", page: 1 };
App.termsState = { q: "", cat: "all", hideCn: false, coreOnly: false, page: 1 };

(function () {
  const U = App.util;
  const S = App.store;
  const T = window.CET6_TRANSLATION || { topics: [], passages: [], expressions: [], errors: [] };
  const A = window.CET6_TRANSLATION_ANNOTATED || { models: [] };

  function topicName(id) {
    const t = (T.topics || []).find((x) => x.id === id);
    return t ? t.name : id;
  }
  function topicsWith(key, items) {
    return (T.topics || []).filter((t) => (items || []).some((x) => x[key] === t.id));
  }
  function groupedByTopic(items, key) {
    return (T.topics || []).map((topic) => ({
      topic,
      items: (items || []).filter((x) => x[key] === topic.id)
    })).filter((group) => group.items.length);
  }
  function pageInfo(list, key, state, size) {
    const ordered = groupedByTopic(list, key).reduce((all, group) => all.concat(group.items), []);
    const total = ordered.length;
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(pages, Math.max(1, Number(state.page) || 1));
    state.page = page;
    const start = (page - 1) * size;
    return { items: ordered.slice(start, start + size), page, pages, total, start, end: Math.min(total, start + size) };
  }
  function pagerHTML(kind, info, unit, className, placement) {
    if (!info.total) return "";
    const atTop = placement === "top";
    const label = atTop ? "页首素材分页" : "页尾素材分页";
    const modifier = atTop ? "pager-top" : "pager-bottom";
    if (info.pages === 1) {
      return `<nav class="library-pager ${className || kind}-pager ${modifier}" aria-label="${label}"><span class="library-pager-status" tabindex="-1">共 ${info.total} ${unit}<span>当前仅 1 页</span></span></nav>`;
    }
    return `<nav class="library-pager ${className || kind}-pager ${modifier}" aria-label="${label}">
      <button class="btn sm ghost" data-action="${kind}-page" data-page="${Math.max(1, info.page - 1)}" aria-label="上一页，第 ${Math.max(1, info.page - 1)} 页" ${info.page === 1 ? "disabled" : ""}>上一页</button>
      <span class="library-pager-status" tabindex="-1" aria-live="polite">第 <strong>${info.page}</strong> / ${info.pages} 页<span>· 本页 ${info.total ? info.start + 1 : 0}–${info.end} / 共 ${info.total} ${unit}</span></span>
      <button class="btn sm primary" data-action="${kind}-page" data-page="${Math.min(info.pages, info.page + 1)}" aria-label="下一页，第 ${Math.min(info.pages, info.page + 1)} 页" ${info.page === info.pages ? "disabled" : ""}>下一页</button>
    </nav>`;
  }
  function pagerId(kind) { return kind === "classics" ? "classicPager" : kind + "Pager"; }
  function pagerPairHTML(kind, info, unit, className) {
    const id = pagerId(kind);
    return `<div id="${id}Top">${pagerHTML(kind, info, unit, className, "top")}</div><div id="${id}">${pagerHTML(kind, info, unit, className, "bottom")}</div>`;
  }
  function updatePagers(kind, info, unit, className) {
    const id = pagerId(kind);
    const top = document.getElementById(id + "Top");
    const bottom = document.getElementById(id);
    if (top) top.innerHTML = pagerHTML(kind, info, unit, className, "top");
    if (bottom) bottom.innerHTML = pagerHTML(kind, info, unit, className, "bottom");
  }
  function focusPager(className) {
    const status = document.querySelector("." + className + " .library-pager-status");
    if (status) status.focus({ preventScroll: true });
  }
  function passageById(id) { return (T.passages || []).find((p) => p.id === id); }

  function sourceBadge(src) {
    if (!src) return "";
    const isReal = !!src.verified;
    const label = src.type === "模拟" ? "模拟" : isReal ? "真题话题改编" : "话题改编";
    return `<span class="source-badge ${isReal ? "" : "sim"}">${U.esc(label)}</span>`;
  }

  function resetsTransState(passage) {
    App.transState = {
      passageId: passage.id,
      index: 0,
      inputs: {},
      revealed: {},
      grades: {},
      start: Date.now()
    };
  }

  function tokenize(s) {
    return String(s).split(/\s+/).filter(Boolean);
  }
  function norm(t) {
    return t.toLowerCase().replace(/[^a-z0-9']/g, "");
  }

  function wordDiff(user, reference) {
    const A = tokenize(user);
    const B = tokenize(reference);
    const na = A.map(norm);
    const nb = B.map(norm);
    const n = na.length, m = nb.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      dp[i][j] = na[i - 1] === nb[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    let i = n, j = m;
    const out = [];
    while (i > 0 && j > 0) {
      if (na[i - 1] === nb[j - 1]) { out.unshift({ t: "same", v: A[i - 1] }); i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) { out.unshift({ t: "del", v: A[i - 1] }); i--; }
      else { out.unshift({ t: "add", v: B[j - 1] }); j--; }
    }
    while (i > 0) { out.unshift({ t: "del", v: A[i - 1] }); i--; }
    while (j > 0) { out.unshift({ t: "add", v: B[j - 1] }); j--; }
    const same = out.filter((x) => x.t === "same").length;
    const score = Math.round((same / Math.max(1, B.length)) * 100);
    const userHTML = out.map((x) => x.t === "same" ? U.esc(x.v) : x.t === "del" ? `<span class="diff-del">${U.esc(x.v)}</span>` : "").join(" ");
    const refHTML = out.map((x) => x.t === "same" ? U.esc(x.v) : x.t === "add" ? `<span class="diff-add">${U.esc(x.v)}</span>` : "").join(" ");
    return { score, userHTML, refHTML, missing: out.filter((x) => x.t === "add").map((x) => x.v) };
  }

  function transHomeHTML() {
    const passages = T.passages || [];
    const filtered = App.transTopic === "all" ? passages : passages.filter((p) => p.topic === App.transTopic);
    const coreTerms = (T.terms || []).filter((t) => t.core);
    const corePhrases = (T.expressions || []).filter((e) => e.core);
    const politicsTerms = (T.terms || []).filter((t) => t.cat === "politics");
    const politicsPhrases = (T.expressions || []).filter((e) => e.topic === "politics");
    const doneSentences = Object.keys(S.state.attempts || {}).reduce((n, pid) => {
      const a = S.state.attempts[pid] || {};
      return n + Object.keys(a).filter((k) => k.startsWith("s")).length;
    }, 0);
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">翻译 · 106.5 / 710</p>
          <h1 class="page-title">翻译</h1>
          <p class="page-sub">30 分钟，180–200 汉字。以句子为单位练：先自己译，再对照参考译文，看漏了什么、为什么漏。</p>
        </div>
        <div class="head-actions">
          <a class="btn primary" href="#/translation/annotated">${U.icon("translate")} 经典译文</a>
          <a class="btn soft" href="#/translation/review">翻译抽背</a>
          <a class="btn ghost" href="#/translation/expressions">高频表达</a>
        </div>
      </div>

      <div class="panel trans-hero compact">
        <div>
          <div class="eyebrow">怎么练</div>
          <h2>先句子，再整段。</h2>
          <p>一句只解决 1–2 个难点；翻顺了，整段自然稳。每句都有参考译文和拆解。</p>
        </div>
        <div class="trans-hero-stats">
          <div class="mini-stat"><strong>${passages.length}</strong><span>话题段落</span></div>
          <div class="mini-stat"><strong>${(A.models || []).length}</strong><span>篇经典精读</span></div>
          <div class="mini-stat"><strong>${doneSentences}</strong><span>句已练</span></div>
        </div>
      </div>

      <p class="tiny faint" style="margin-top:9px;padding:0 2px">已补 2025.06 / 2026.06 六篇科技民生话题；餐桌礼仪、尊师、送礼保留在经典句与术语里。</p>

      ${(App.paperSets && App.paperSets.bannerHTML) ? App.paperSets.bannerHTML("trans", "真题翻译") : ""}

      <div class="trans-path" aria-label="翻译学习路径">
        <div class="trans-path-card panel">
          <span class="trans-path-no">01</span>
          <div class="eyebrow">先背词块</div>
          <h2>术语 + 固定表达</h2>
          <p>先记准文化、科技、民生话题的固定译法，再换主语和谓语。</p>
          <div class="row">
            <a class="btn sm primary" href="#/translation/terms" data-action="open-core-terms">核心术语 ${coreTerms.length}</a>
            <a class="btn sm soft" href="#/translation/expressions" data-action="open-core-phrases">高频表达 ${corePhrases.length}</a>
          </div>
        </div>
        <a class="trans-path-card panel" href="#/translation/practice/${passages[0].id}">
          <span class="trans-path-no">02</span>
          <div class="eyebrow">逐句练</div>
          <h2>一句只解决 1–2 个难点</h2>
          <p>先自己译，再对照参考译文；看漏词、选词和句子结构。</p>
          <span class="core-link">从第一句开始 ${U.icon("arrow")}</span>
        </a>
        <a class="trans-path-card panel" href="#/translation/passage/${passages[0].id}">
          <span class="trans-path-no">03</span>
          <div class="eyebrow">整段模拟</div>
          <h2>30 分钟写完再对照</h2>
          <p>训练时间分配和长句拆分；用词不同，不按词面判分。</p>
          <span class="core-link">进入整段练习 ${U.icon("arrow")}</span>
        </a>
        <div class="trans-path-card panel">
          <span class="trans-path-no">04</span>
          <div class="eyebrow">复盘</div>
          <h2>把错过的再抽一遍</h2>
          <p>抽背没记住的词块，回看常见错误和经典译文的处理方式。</p>
          <div class="row">
            <a class="btn sm primary" href="#/translation/review">翻译抽背</a>
            <a class="btn sm ghost" href="#/translation/errors">常见错误</a>
          </div>
        </div>
      </div>

      <div class="trans-core-card panel trans-politics-card" style="margin-top:12px">
        <div class="row" style="justify-content:space-between"><span class="tag gold">时政与国情</span><span class="tiny faint">${politicsTerms.length} 个术语 · ${politicsPhrases.length} 条表达</span></div>
        <h2>中国特征表达</h2>
        <p>地理位置、战略地位、科技、权益，以及改革开放、中国式现代化、共同富裕、高质量发展。先记固定译法，再放进整段。</p>
        <div class="core-chips">
          <span>具有得天独厚的地理位置</span>
          <span>具有重要的战略地位</span>
          <span>科技 · science and technology</span>
          <span>权益 · rights and interests</span>
          <span>改革开放 · reform and opening-up</span>
          <span>共同富裕 · common prosperity</span>
        </div>
        <div class="row" style="margin-top:4px">
          <a class="btn sm soft" href="#/translation/terms" data-action="open-politics-terms">看时政术语</a>
          <a class="btn sm ghost" href="#/translation/expressions" data-action="open-politics-phrases">看时政句式</a>
        </div>
      </div>

      <div class="section-head" style="margin-top:26px">
        <div class="section-title">经典译文 <span class="count">${(A.models || []).length} 篇精读</span></div>
        <a class="btn sm ghost" href="#/translation/annotated">全部精读 ${U.icon("arrow")}</a>
      </div>
      <div class="classic-home-grid">
        ${(A.models || []).slice(0, 3).map((m) => {
          const p = passageById(m.passageId);
          if (!p) return "";
          return `<a class="classic-home-card panel" href="#/translation/annotated/${m.passageId}">
            <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(topicName(p.topic))}</span><span class="tiny faint">${p.sentences.length} 句</span></div>
            <strong>${U.esc(String(m.title || "").replace("译文精读：", ""))}</strong>
            <p>${U.esc(m.learn || "")}</p>
            <span>看逐句批注 ${U.icon("arrow")}</span>
          </a>`;
        }).join("")}
      </div>

      <div class="section-head" style="margin-top:26px">
        <div class="section-title">话题段落 <span class="count">逐句练 / 整段模拟</span></div>
        <span class="tiny faint">参考译文供练习对照</span>
      </div>
      <div class="topic-tabs">
        <button class="chip ${App.transTopic === "all" ? "active" : ""}" data-action="trans-topic" data-topic="all">全部</button>
        ${topicsWith("topic", passages).map((t) => `<button class="chip ${App.transTopic === t.id ? "active" : ""}" data-action="trans-topic" data-topic="${t.id}">${U.esc(t.name)}</button>`).join("")}
      </div>
      <div class="passage-list">
        ${filtered.map((p) => `<div class="passage-row panel">
          <div class="passage-row-main">
            <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(topicName(p.topic))}</span><span class="tiny faint">${(p.sentences && p.sentences.length) ? p.sentences.length + " 句" : "整段"} · ${p.cn.length} 字</span></div>
            <a class="passage-row-title" href="#/translation/passage/${p.id}">${U.esc(p.title)}</a>
            <p class="tiny faint">${U.esc(p.source && p.source.label ? p.source.label : "")}</p>
          </div>
          <div class="passage-row-actions">
            ${(p.sentences && p.sentences.length)
              ? `<a class="btn sm primary" href="#/translation/practice/${p.id}">逐句练</a>`
              : `<a class="btn sm primary" href="#/translation/passage/${p.id}">整段模拟</a>`}
            <a class="btn sm soft" href="#/translation/passage/${p.id}">全文对照</a>
          </div>
        </div>`).join("")}
      </div>

      <div class="section-head" style="margin-top:26px">
        <div class="section-title">先背这些 <span class="count">表达与句式</span></div>
        <div class="row">
          <a class="btn sm ghost" href="#/translation/classics">经典素材 ${(T.classics || []).length}</a>
          <a class="btn sm ghost" href="#/translation/expressions">全部表达 ${U.icon("arrow")}</a>
        </div>
      </div>
      <div class="exp-grid">
        ${(T.expressions || []).slice(0, 4).map((e) => `<div class="exp-card">
          <div class="row" style="justify-content:space-between"><span class="tag">${U.esc(topicName(e.topic))}</span></div>
          <div class="cn">${U.esc(e.cn)}</div>
          <div class="en">${U.esc(e.en)}</div>
          <div class="note">${U.esc(e.note || "")}</div>
          <div class="row">${U.sentenceBtn(e.en, "朗读")}</div>
        </div>`).join("")}
      </div>

      <div class="panel practice-card" style="margin-top:16px">
        <div class="row" style="justify-content:space-between">
          <div><div class="section-title">常见错误</div><p class="small muted" style="margin-top:4px">时态、主谓一致、冠词、拼写、中式直译。</p></div>
          <a class="btn sm ghost" href="#/translation/errors">看清单 ${U.icon("arrow")}</a>
        </div>
      </div>
    </div>`;
  }

  function passageHTML(p) {
    const saved = (S.state.attempts[p.id] || {}).full || null;
    /* 站内段落逐句拆好；真题整段只有一份参考译文，en 直接给整篇，别拆。 */
    const refEn = p.en || (p.sentences || []).map((x) => x.en).join(" ");
    const hasSent = !!(p.sentences || []).length;
    return `<div class="page practice-wrap">
      <div class="page-head">
        <div>
          <p class="eyebrow">段落 · ${U.esc(topicName(p.topic))}</p>
          <h1 class="page-title">${U.esc(p.title)}</h1>
          <p class="page-sub">${U.esc(p.source && p.source.label ? p.source.label : "")} · ${hasSent ? p.sentences.length + " 句 · " : "整段 · "}${p.cn.length} 字</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/translation">回翻译</a></div>
      </div>
      <div class="note-box gold" style="margin-bottom:16px"><strong>说明：</strong>${U.esc((p.source && p.source.note) || "参考译文供练习对照。")}</div>
      <div class="panel practice-card">
        <div class="row" style="justify-content:space-between;align-items:baseline">
          <div class="section-title">全文翻译对照</div>
          <span class="tiny faint">先自己译，再对照</span>
        </div>
        <div class="trans-compare-grid" style="border-top:0;padding-top:12px">
          <section>
            <div class="trans-compare-label">中文原文</div>
            <p class="trans-compare-cn">${U.esc(p.cn)}</p>
          </section>
          <section>
            <div class="trans-compare-label">英文参考译文</div>
            <p class="trans-compare-en">${U.esc(refEn)}</p>
            <div class="row">${U.sentenceBtn(refEn, "朗读全文")}</div>
          </section>
        </div>
        <p class="tiny faint" style="margin-top:6px">参考译文为学习对照，非官方答案；考试时以准确、完整、通顺为先。</p>
        <div class="row" style="margin-top:16px">
          ${hasSent ? `<a class="btn primary" href="#/translation/practice/${p.id}">${U.icon("translate")} 逐句练</a>`
            : `<span class="tiny faint" style="align-self:center">真题段落没有逐句对齐拆分，按整段练。</span>`}
          <button class="btn soft" data-action="trans-full-toggle">整段 30 分钟模拟</button>
        </div>
        <div id="fullMode" hidden style="margin-top:22px">
          <div class="row" style="justify-content:space-between">
            <div class="row">
              <div class="timer" id="fullTimer">${U.icon("clock")}<span>30:00</span></div>
              <button class="btn sm soft" id="fullTimerToggle">开始计时</button>
              <button class="btn sm ghost" id="fullTimerReset">重置</button>
            </div>
            <span class="tiny faint">不查词，先写完</span>
          </div>
          <textarea id="fullAnswer" class="answer-box" style="min-height:210px" placeholder="把整段译成英文。写完后点“对照参考译文”。">${U.esc(saved ? saved.text : "")}</textarea>
          <div class="row" style="margin-top:10px">
            <button class="btn primary sm" id="fullCheck">对照参考译文</button>
            <button class="btn soft sm" id="fullSave">保存草稿</button>
          </div>
          <div id="fullReference" hidden style="margin-top:18px">
            <div class="reference-head">参考译文 · 非官方</div>
            <div class="reference-en">${U.esc(refEn)}</div>
            <div class="note-box plain" style="margin-top:12px"><strong>自查：</strong>先看每句主干是否完整，再看时态和单复数；用词不同不影响判断。</div>
            <div class="row" style="margin-top:12px">
              <button class="btn sm soft" data-action="full-grade" data-passage="${p.id}" data-grade="3">准确</button>
              <button class="btn sm soft" data-action="full-grade" data-passage="${p.id}" data-grade="2">基本准确</button>
              <button class="btn sm ghost" data-action="full-grade" data-passage="${p.id}" data-grade="1">需要重译</button>
            </div>
          </div>
        </div>
      </div>
      ${hasSent ? `<div class="panel practice-card" style="margin-top:16px">
        <div class="section-title">逐句准备</div>
        <div class="notes" style="margin-top:12px">
          ${p.sentences.map((s, i) => `<div class="note-item"><span class="note-label">${String(i + 1).padStart(2, "0")}</span><span>${U.esc(s.cn)}</span></div>`).join("")}
        </div>
        <div class="row" style="margin-top:16px"><a class="btn primary sm" href="#/translation/practice/${p.id}">开始逐句练</a></div>
      </div>` : ""}
      ${p.takeaways ? `<div class="note-box gold" style="margin-top:16px"><strong>这一段的关键：</strong>${U.esc(p.takeaways)}</div>` : ""}
    </div>`;
  }

  function practiceHTML(p) {
    const st = App.transState;
    const idx = st.index;
    const s = p.sentences[idx];
    const saved = S.getAttempt(p.id, "s" + idx);
    const revealed = !!st.revealed[idx];
    const input = st.inputs[idx] != null ? st.inputs[idx] : (saved ? saved.text : "");
    const diff = revealed ? wordDiff(input, s.en) : null;
    const grade = st.grades[idx];
    return `<div class="page practice-wrap">
      <div class="study-head">
        <a class="btn sm ghost back" href="#/translation">${U.icon("back")} 退出</a>
        <div class="study-progress">
          <div class="row"><span>${U.esc(p.title)} · 第 ${idx + 1} / ${p.sentences.length} 句</span><span>${U.esc(topicName(p.topic))}</span></div>
          <div class="progress"><span style="width:${((idx + (revealed ? 1 : 0)) / p.sentences.length) * 100}%"></span></div>
        </div>
        <div class="sentence-dots">${p.sentences.map((_, i) => `<span class="sentence-dot ${i < idx || st.grades[i] ? "done" : ""} ${i === idx ? "current" : ""}"></span>`).join("")}</div>
      </div>

      <div class="panel practice-card">
        <div class="sentence-meta">
          <span class="tag gold">${String(idx + 1).padStart(2, "0")} / ${String(p.sentences.length).padStart(2, "0")}</span>
          <span class="tiny faint">${U.esc(p.source && p.source.label ? p.source.label : "")}</span>
        </div>
        <div class="sentence-cn">${U.esc(s.cn)}</div>
        <textarea id="transAnswer" class="answer-box" placeholder="先自己译，写完再查词、对照参考译文。">${U.esc(input)}</textarea>
        <div class="row" style="margin-top:12px">
          <button class="btn primary" data-action="trans-reveal">${U.icon("check")} 对照参考译文</button>
          <button class="btn soft" data-action="trans-clear">清空</button>
          ${saved && saved.text ? `<span class="tiny faint">上次：${U.esc(saved.date || "")} · ${saved.grade === 3 ? "准确" : saved.grade === 2 ? "基本准确" : "需重译"}</span>` : ""}
        </div>

        ${revealed ? `<div class="reference">
          <div class="reference-head">参考译文 · 非官方</div>
          <div class="reference-en">${U.esc(s.en)}</div>
          <div class="row" style="margin-top:8px">${U.sentenceBtn(s.en, "朗读参考译文")}</div>
          <div class="diff-view">
            <div class="label">你的译文（红色 = 多写或写错）</div>
            <div>${diff.userHTML || "<span class='faint'>（还没写）</span>"}</div>
            <div class="label" style="margin-top:9px">参考译文（绿色 = 你漏掉的词）</div>
            <div>${diff.refHTML}</div>
            <div class="accuracy" style="margin-top:7px">词面重合度 ${diff.score}% · 只作参考，不按词面判分</div>
          </div>
          <div class="notes">
            ${(s.notes || []).map((n) => `<div class="note-item"><span class="note-label ${n.type === "选词" ? "gold" : n.type === "语法" ? "danger" : ""}">${U.esc(n.type)}</span><span>${U.esc(n.text)}</span></div>`).join("")}
          </div>
          ${(s.expressions || []).length ? `<div class="row" style="margin-top:12px">${s.expressions.map((x) => `<span class="tag gold">${U.esc(x)}</span>`).join("")}</div>` : ""}
          <div class="self-grade">
            <span class="label">自评这一句</span>
            <button class="btn sm soft" data-action="trans-grade" data-grade="3">准确</button>
            <button class="btn sm soft" data-action="trans-grade" data-grade="2">基本准确</button>
            <button class="btn sm ghost" data-action="trans-grade" data-grade="1">需要重译</button>
            ${grade ? `<span class="tag ${grade === 3 ? "green" : grade === 2 ? "gold" : "danger"}">已记录</span>` : ""}
          </div>
        </div>` : ""}
      </div>

      <div class="row" style="margin-top:14px;justify-content:space-between">
        <button class="btn soft sm" data-action="trans-prev" ${idx === 0 ? "disabled" : ""}>${U.icon("back")} 上一句</button>
        <button class="btn primary sm" data-action="trans-next">${idx === p.sentences.length - 1 ? "完成这一段" : "下一句"} ${U.icon("arrow")}</button>
      </div>
      <p class="tiny faint" style="margin-top:12px;text-align:center">参考译文为原创整理，非官方答案；词面重合度不代表得分。</p>
    </div>`;
  }

  function practiceDoneHTML(p) {
    const st = App.transState;
    const grades = Object.values(st.grades);
    const good = grades.filter((g) => g === 3).length;
    const mid = grades.filter((g) => g === 2).length;
    return `<div class="page">
      <div class="session-done panel pad">
        <div class="done-mark">${U.icon("check")}</div>
        <p class="eyebrow">本篇完成</p>
        <h1 class="page-title">这一段过完了</h1>
        <p class="page-sub" style="margin-left:auto;margin-right:auto">${U.esc(p.title)} · ${p.sentences.length} 句。下一步：把“需要重译”的句子再做一遍，或者去整段模拟。</p>
        <div class="done-stats">
          <div class="done-stat"><strong>${good}</strong><span>准确</span></div>
          <div class="done-stat"><strong>${mid}</strong><span>基本准确</span></div>
          <div class="done-stat"><strong>${grades.filter((g) => g === 1).length}</strong><span>需重译</span></div>
        </div>
        <div class="row" style="justify-content:center">
          <a class="btn primary" href="#/translation/passage/${p.id}">整段模拟</a>
          <button class="btn soft" data-action="trans-restart">再逐句练一遍</button>
          <a class="btn ghost" href="#/translation">回翻译</a>
        </div>
      </div>
    </div>`;
  }

  function filteredExpressions() {
    const q = (App.expState.q || "").trim().toLowerCase();
    const topic = App.expState.topic || "all";
    return (T.expressions || []).filter((e) => {
      if (App.expState.coreOnly && !e.core) return false;
      if (topic !== "all" && e.topic !== topic) return false;
      if (!q) return true;
      return e.cn.includes(q) || e.en.toLowerCase().includes(q)
        || (e.note || "").toLowerCase().includes(q) || (e.example || "").toLowerCase().includes(q);
    });
  }
  function filteredExpressionCount() { return filteredExpressions().length; }

  function expPageInfo() { return pageInfo(filteredExpressions(), "topic", App.expState, 12); }
  function expGridHTML() {
    const info = expPageInfo();
    if (!info.items.length) return `<div class="empty">没有匹配的表达。</div>`;
    return groupedByTopic(info.items, "topic").map((group) => `<section class="exp-group">
      <div class="library-group-head"><h2>${U.esc(group.topic.name)}</h2><span>${group.items.length} 条</span></div>
      <div class="exp-grid">${group.items.map((e) => `<div class="exp-card">
        <div class="row exp-card-top"><span class="tag">${U.esc(group.topic.name)}</span>${e.core ? `<span class="tag green">核心</span>` : ""}</div>
        <div class="cn" data-reveal>${U.esc(e.cn)}</div>
        <div class="en" data-reveal>${U.esc(e.en)}</div>
        ${e.note ? `<div class="exp-memory"><strong>记</strong><span>${U.esc(e.note)}</span></div>` : ""}
        ${e.example ? `<div class="exp-example"><strong>例</strong><span>${U.esc(e.example)}</span></div>` : ""}
        <div class="row">${U.sentenceBtn(e.en, "朗读")}</div>
      </div>`).join("")}</div>
    </section>`).join("");
  }

  function expressionsHTML() {
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">表达库</p>
          <h1 class="page-title">翻译高频表达</h1>
          <p class="page-sub">按话题背，不按字母背。每个表达都配一个例句；先看中文想英文，再点开对照。</p>
        </div>
        <div class="head-actions">
          <button class="btn soft" data-action="toggle-exp-cn">${App.expState.hideCn ? "显示中文" : "遮住中文"}</button>
          <a class="btn sm ghost" href="#/translation">回翻译</a>
        </div>
      </div>
      <div class="toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="expSearch" class="search" placeholder="搜中文、英文或用法" value="${U.esc(App.expState.q)}" aria-label="搜索表达"></div>
        <div class="filter-row">
          <button class="chip ${App.expState.topic === "all" && !App.expState.coreOnly ? "active" : ""}" data-action="exp-topic" data-topic="all">全部</button>
          <button class="chip ${App.expState.coreOnly ? "active" : ""}" data-action="exp-core">核心 ${(T.expressions || []).filter((e) => e.core).length}</button>
          ${topicsWith("topic", T.expressions).map((t) => `<button class="chip ${App.expState.topic === t.id ? "active" : ""}" data-action="exp-topic" data-topic="${t.id}">${U.esc(t.name)}</button>`).join("")}
        </div>
        <span class="tiny faint" id="expResultCount">${filteredExpressionCount()} / ${(T.expressions || []).length}</span>
      </div>
      <p class="library-study-note">先看中文想 5 秒，再核对英文；页首与页尾都能翻页。</p>
      <div id="expPagerTop">${pagerHTML("exp", expPageInfo(), "条", "", "top")}</div>
      <div class="exp-groups ${App.expState.hideCn ? "hide-zh" : ""}" id="expGrid">${expGridHTML()}</div>
      <div id="expPager">${pagerHTML("exp", expPageInfo(), "条", "", "bottom")}</div>
    </div>`;
  }

  function errorsHTML() {
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">常见错误</p>
          <h1 class="page-title">翻译常见错误</h1>
          <p class="page-sub">先把这些明显的错改掉。六级翻译看准确、完整、语法稳；华丽表达可以少一点。</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/translation">回翻译</a></div>
      </div>
      <div class="error-grid">
        ${(T.errors || []).map((e) => `<div class="error-card">
          <div class="bad">✗ ${U.esc(e.bad)}</div>
          <div class="good">✓ ${U.esc(e.good)}</div>
          <div class="why">${U.esc(e.why)}</div>
        </div>`).join("")}
      </div>
    </div>`;
  }


  App.views.translationAnnotated = function (id) {
    const models = Array.isArray(A.models) ? A.models : [];
    const selected = models.find((m) => m.passageId === id) || models[0] || null;
    if (!selected) return { html: `<div class="page"><div class="empty">译文精读正在整理。</div></div>` };
    const p = passageById(selected.passageId);
    if (!p) return { html: `<div class="page"><div class="empty">没有找到这篇译文。</div></div>` };
    const notes = p.sentences || [];
    const picks = models.map((m) => `<a class="classic-pick ${m === selected ? "active" : ""}" href="#/translation/annotated/${m.passageId}">
      <strong>${U.esc(String(m.title || "").replace("译文精读：", ""))}</strong>
      <span>${U.esc(m.learn || "")}</span>
    </a>`).join("");
    return {
      html: `<div class="page practice-wrap trans-annotated-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">译文精读 · ${U.esc(topicName(p.topic))}</p>
            <h1 class="page-title">${U.esc(selected.title || p.title)}</h1>
            <p class="page-sub">${U.esc(selected.kicker || "")}</p>
          </div>
          <div class="head-actions">
            <a class="btn sm ghost" href="#/translation">回翻译</a>
            <a class="btn sm soft" href="#/translation/passage/${p.id}">全文对照</a>
            <a class="btn sm ghost" href="#/translation/practice/${p.id}">自己译一遍</a>
          </div>
        </div>

        <div class="classic-picker" aria-label="经典译文">
          <div class="classic-picker-head"><span class="tiny faint">经典译文 · ${models.length} 篇</span><span class="tiny faint">切换题材</span></div>
          <div class="classic-picks">${picks}</div>
        </div>

        <div class="note-box gold">${U.esc(selected.intro || "")}</div>
        <div class="trans-structure">
          ${(selected.structure || []).map((x) => `<div class="trans-structure-card"><strong>${U.esc(x.h)}</strong><p>${U.esc(x.text)}</p></div>`).join("")}
        </div>
        <div class="trans-sentence-list">
          ${notes.map((sent, i) => `<section class="trans-annotated-row">
            <div class="trans-source">
              <div class="row" style="justify-content:space-between"><span class="trans-no">${String(i + 1).padStart(2, "0")}</span><span class="tiny faint">${U.esc(topicName(p.topic))} · 第 ${i + 1} 句</span></div>
              <p class="trans-cn">${U.esc(sent.cn)}</p>
              <p class="trans-en">${U.esc(sent.en)}</p>
              <div class="row">
                ${U.sentenceBtn(sent.en, "朗读译文")}
                ${(sent.expressions || []).slice(0, 4).map((x) => `<span class="tag plain">${U.esc(x)}</span>`).join("")}
              </div>
            </div>
            <aside class="trans-notes">
              ${(sent.notes || []).map((n) => `<div class="trans-note"><span class="tag gold">${U.esc(n.type)}</span><p>${U.esc(n.text)}</p></div>`).join("")}
            </aside>
          </section>`).join("")}
        </div>
        <div class="trans-takeaways">
          <div class="section-title">这篇可以复用的四件事</div>
          <ol>${(selected.takeaways || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ol>
        </div>
        <div class="row" style="margin-top:16px">
          <a class="btn primary" href="#/translation/practice/${p.id}">回逐句练</a>
          <a class="btn soft" href="#/translation/passage/${p.id}">整段模拟</a>
          <a class="btn ghost" href="#/translation/annotated">看其他经典译文</a>
        </div>
      </div>`
    };
  };

  App.views.translation = function () {
    return { html: transHomeHTML() };
  };

  App.views.translationPassage = function (id) {
    const p = passageById(id);
    if (!p) return { html: `<div class="page"><div class="empty"><div class="empty-mark">404</div><p>没有这一段。</p><p style="margin-top:12px"><a class="btn sm ghost" href="#/translation">回翻译</a></p></div></div>` };
    return {
      html: passageHTML(p),
      mount() {
        const toggle = document.querySelector('[data-action="trans-full-toggle"]');
        const box = document.getElementById("fullMode");
        if (toggle && box) toggle.addEventListener("click", () => { box.hidden = !box.hidden; if (!box.hidden) document.getElementById("fullAnswer")?.focus(); });
        const ans = document.getElementById("fullAnswer");
        const saved = (S.state.attempts[p.id] || {}).full || null;
        const check = document.getElementById("fullCheck");
        const ref = document.getElementById("fullReference");
        const save = document.getElementById("fullSave");
        const currentGrade = () => {
          const a = (S.state.attempts[p.id] || {}).full;
          return (a && a.grade) || 0;
        };
        let t = null;
        if (ans) {
          ans.addEventListener("input", () => {
            clearTimeout(t);
            t = setTimeout(() => {
              S.setAttempt(p.id, "full", { text: ans.value, grade: currentGrade(), date: S.today() });
            }, 500);
          });
        }
        if (check && ref) check.addEventListener("click", () => { ref.hidden = false; S.setAttempt(p.id, "full", { text: ans.value, grade: currentGrade(), date: S.today() }); });
        if (save && ans) save.addEventListener("click", () => { S.setAttempt(p.id, "full", { text: ans.value, grade: currentGrade(), date: S.today() }); U.toast("草稿已保存"); });

        // 整段计时
        let left = 30 * 60, running = false, tick = null;
        const display = document.querySelector("#fullTimer span");
        const timerBox = document.getElementById("fullTimer");
        const tToggle = document.getElementById("fullTimerToggle");
        const tReset = document.getElementById("fullTimerReset");
        function renderTime() {
          display.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
          timerBox.classList.toggle("warn", left <= 5 * 60);
        }
        function start() {
          if (running || left <= 0) return;
          running = true; tToggle.textContent = "暂停";
          tick = setInterval(() => {
            left -= 1; renderTime();
            if (left <= 0) { clearInterval(tick); running = false; tToggle.textContent = "时间到"; U.toast("30 分钟到，停笔对照"); }
          }, 1000);
        }
        function pause() { running = false; clearInterval(tick); tToggle.textContent = "继续计时"; }
        if (tToggle) tToggle.addEventListener("click", () => running ? pause() : start());
        if (tReset) tReset.addEventListener("click", () => { pause(); left = 30 * 60; renderTime(); tToggle.textContent = "开始计时"; });
        renderTime();
        return () => { clearInterval(tick); clearTimeout(t); if (ans) S.setAttempt(p.id, "full", { text: ans.value, grade: currentGrade(), date: S.today() }); };
      }
    };
  };

  App.views.translationPractice = function (id) {
    const p = passageById(id);
    if (!p) return { html: `<div class="page"><div class="empty"><div class="empty-mark">404</div><p>没有这一段。</p><p style="margin-top:12px"><a class="btn sm ghost" href="#/translation">回翻译</a></p></div></div>` };
    /* 真题整段没有逐句拆分，逐句机没有可练的句子，直接指回整段对照。 */
    if (!p.sentences || !p.sentences.length) {
      return { html: `<div class="page"><div class="empty"><div class="empty-mark">整段</div><p>这一段没有逐句拆分，请回段落页用「整段 30 分钟模拟」。</p><p style="margin-top:12px"><a class="btn sm ghost" href="#/translation/passage/${encodeURIComponent(p.id)}">回这一段</a></p></div></div>` };
    }
    if (!App.transState || App.transState.passageId !== p.id) resetsTransState(p);
    const done = App.transState.index >= p.sentences.length;
    return {
      html: done ? practiceDoneHTML(p) : practiceHTML(p),
      mount() {
        const ans = document.getElementById("transAnswer");
        if (ans) {
          ans.addEventListener("input", () => {
            if (!App.transState) return;
            App.transState.inputs[App.transState.index] = ans.value;
          });
          ans.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); App.actions["trans-reveal"](); }
          });
          ans.focus();
        }
      }
    };
  };

  App.views.translationExpressions = function () {
    return {
      html: expressionsHTML(),
      mount() {
        const search = document.getElementById("expSearch");
        if (search) {
          search.addEventListener("input", () => {
            App.expState.q = search.value;
            App.expState.page = 1;
            const grid = document.getElementById("expGrid");
            if (grid) grid.innerHTML = expGridHTML();
            updatePagers("exp", expPageInfo(), "条", "");
            const count = document.getElementById("expResultCount");
            if (count) count.textContent = `${filteredExpressionCount()} / ${(T.expressions || []).length}`;
          });
        }
        const grid = document.getElementById("expGrid");
        if (grid) {
          grid.addEventListener("click", (e) => {
            const t = e.target.closest("[data-reveal]");
            if (!t) return;
            if (!grid.classList.contains("hide-zh")) return;
            t.classList.toggle("revealed");
          });
        }
      }
    };
  };

  function filteredClassics() {
    const t = App.classicsState.topic || "all";
    const q = (App.classicsState.q || "").trim().toLowerCase();
    return (T.classics || []).filter((c) => {
      if (t !== "all" && c.topic !== t) return false;
      if (!q) return true;
      return c.cn.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)
        || (c.note || "").toLowerCase().includes(q);
    });
  }

  function classicPageInfo() { return pageInfo(filteredClassics(), "topic", App.classicsState, 12); }
  function classicGroupsHTML(list) {
    if (!list.length) return `<div class="empty">没有匹配的经典素材。</div>`;
    return groupedByTopic(list, "topic").map((group) => `<section class="classic-group">
      <div class="library-group-head"><h2>${U.esc(group.topic.name)}</h2><span>${group.items.length} 句</span></div>
      <div class="classic-grid">${group.items.map((c) => `<div class="classic-card panel">
        <div class="row" style="justify-content:space-between"><span class="tag gold">${U.esc(group.topic.name)}</span><span class="source-badge sim">经典素材</span></div>
        <div class="zh classic-cn">${U.esc(c.cn)}</div>
        <div class="en classic-en">${U.esc(c.en)}</div>
        <div class="classic-memory"><strong>拆</strong><span>${U.esc(c.note)}</span></div>
        <div class="row">${U.sentenceBtn(c.en, "朗读参考译文")}<button class="btn sm ghost" data-action="shadow-open" data-text="${U.esc(c.en)}">跟读</button></div>
      </div>`).join("")}</div>
    </section>`).join("");
  }

  function classicsHTML() {
    const list = filteredClassics();
    const hide = !!App.classicsState.hideCn;
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">经典素材</p>
          <h1 class="page-title">翻译经典素材</h1>
          <p class="page-sub">按话题背高频句：先看中文想英文，再对照参考译文和拆解。参考译文为原创整理，非官方答案。</p>
        </div>
        <div class="head-actions">
          <button class="btn soft sm" data-action="toggle-classics-cn">${hide ? "显示中文" : "遮住中文"}</button>
          <a class="btn sm ghost" href="#/translation">回翻译</a>
        </div>
      </div>
      <div class="toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="classicSearch" class="search" placeholder="搜中文、英文或注释" value="${U.esc(App.classicsState.q || "")}" aria-label="搜索经典素材"></div>
        <div class="filter-row">
          <button class="chip ${App.classicsState.topic === "all" ? "active" : ""}" data-action="classics-topic" data-topic="all">全部</button>
          ${topicsWith("topic", T.classics).map((t) => `<button class="chip ${App.classicsState.topic === t.id ? "active" : ""}" data-action="classics-topic" data-topic="${t.id}">${U.esc(t.name)}</button>`).join("")}
        </div>
        <span class="tiny faint" id="classicResultCount">${list.length} / ${(T.classics || []).length}</span>
      </div>
      <p class="library-study-note">先遮住中文自测，再看拆解；翻页入口在列表上下各一处。</p>
      <div id="classicPagerTop">${pagerHTML("classics", classicPageInfo(), "句", "classic", "top")}</div>
      <div class="classic-groups ${hide ? "hide-zh" : ""}" id="classicGrid">${classicGroupsHTML(classicPageInfo().items)}</div>
      <div id="classicPager">${pagerHTML("classics", classicPageInfo(), "句", "classic", "bottom")}</div>
      <p class="tiny faint" style="margin-top:12px">经典素材为原创整理，参考译文非官方；考试时以准确、完整、通顺为先。</p>
    </div>`;
  }

  function filteredTerms() {
    const q = (App.termsState.q || "").trim().toLowerCase();
    const cat = App.termsState.cat || "all";
    return (T.terms || []).filter((t) => {
      if (App.termsState.coreOnly && !t.core) return false;
      if (cat !== "all" && t.cat !== cat) return false;
      if (!q) return true;
      return t.cn.toLowerCase().includes(q) || t.en.toLowerCase().includes(q)
        || (t.note || "").toLowerCase().includes(q) || (t.example || "").toLowerCase().includes(q);
    });
  }

  function termPageInfo() { return pageInfo(filteredTerms(), "cat", App.termsState, 24); }
  function termCardsHTML() {
    const info = termPageInfo();
    if (!info.items.length) return `<div class="empty">没有匹配的术语。</div>`;
    return groupedByTopic(info.items, "cat").map((group) => `<section class="term-group">
      <div class="library-group-head"><h2>${U.esc(group.topic.name)}</h2><span>${group.items.length} 个</span></div>
      <div class="term-grid">${group.items.map((t) => `<div class="term-card">
        <div class="row" style="justify-content:space-between"><span class="tag">${U.esc(group.topic.name)}</span>${t.core ? `<span class="tag green">必背</span>` : ""}</div>
        <div class="zh term-cn">${U.esc(t.cn)}</div>
        <div class="en term-en">${U.esc(t.en)}</div>
        ${t.note ? `<div class="term-memory"><strong>记</strong><span>${U.esc(t.note)}</span></div>` : ""}
        ${t.example ? `<div class="term-example"><strong>例</strong><span>${U.esc(t.example)}</span></div>` : ""}
      </div>`).join("")}</div>
    </section>`).join("");
  }

  function termsHTML() {
    const hide = !!App.termsState.hideCn;
    return `<div class="page">
      <div class="page-head">
        <div>
          <p class="eyebrow">专有名词与术语</p>
          <h1 class="page-title">六级常考专有名词</h1>
          <p class="page-sub">节日、非遗、文化符号、国家工程、科技热词。采用通行译法；正式场合请再核对官方译名。</p>
        </div>
        <div class="head-actions">
          <button class="btn soft sm" data-action="toggle-terms-cn">${hide ? "显示中文" : "遮住中文"}</button>
          <button class="btn soft sm" data-action="copy-terms">复制当前列表</button>
          <a class="btn sm ghost" href="#/translation">回翻译</a>
        </div>
      </div>
      <div class="toolbar">
        <div class="search-wrap">${U.icon("search")}<input id="termSearch" class="search" placeholder="搜中文或英文术语" value="${U.esc(App.termsState.q)}" aria-label="搜索术语"></div>
        <div class="filter-row">
          <button class="chip ${App.termsState.cat === "all" && !App.termsState.coreOnly ? "active" : ""}" data-action="terms-cat" data-cat="all">全部</button>
          <button class="chip ${App.termsState.coreOnly ? "active" : ""}" data-action="terms-core">必背核心 ${(T.terms || []).filter((t) => t.core).length}</button>
          ${topicsWith("cat", T.terms).map((t) => `<button class="chip ${App.termsState.cat === t.id ? "active" : ""}" data-action="terms-cat" data-cat="${t.id}">${U.esc(t.name)}</button>`).join("")}
        </div>
        <span class="tiny faint" id="termResultCount">${filteredTerms().length} / ${(T.terms || []).length}</span>
      </div>
      <p class="library-study-note">术语连搭配一起记；页首与页尾都有“下一页”。</p>
      <div id="termPagerTop">${pagerHTML("terms", termPageInfo(), "个", "term", "top")}</div>
      <div class="term-groups ${hide ? "hide-zh" : ""}" id="termGrid">${termCardsHTML()}</div>
      <div id="termPager">${pagerHTML("terms", termPageInfo(), "个", "term", "bottom")}</div>
      <p class="tiny faint" style="margin-top:12px">共 ${(T.terms || []).length} 个术语，其中 ${(T.terms || []).filter((t) => t.core).length} 个标为必背核心。文化类优先用通行译法，避免逐字直译。</p>
    </div>`;
  }

  App.views.translationClassics = function () {
    return {
      html: classicsHTML(),
      mount() {
        const grid = document.getElementById("classicGrid");
        const search = document.getElementById("classicSearch");
        if (search && grid) {
          search.addEventListener("input", () => {
            App.classicsState.q = search.value;
            App.classicsState.page = 1;
            const list = filteredClassics();
            grid.innerHTML = classicGroupsHTML(classicPageInfo().items);
            updatePagers("classics", classicPageInfo(), "句", "classic");
            const count = document.getElementById("classicResultCount");
            if (count) count.textContent = `${list.length} / ${(T.classics || []).length}`;
          });
        }
        if (grid) {
          grid.addEventListener("click", (e) => {
            const t = e.target.closest(".zh");
            if (!t) return;
            if (!grid.classList.contains("hide-zh")) return;
            t.classList.toggle("revealed");
          });
        }
      }
    };
  };

  App.views.translationTerms = function () {
    return {
      html: termsHTML(),
      mount() {
        const search = document.getElementById("termSearch");
        const grid = document.getElementById("termGrid");
        if (search && grid) {
          search.addEventListener("input", () => {
            App.termsState.q = search.value;
            App.termsState.page = 1;
            grid.innerHTML = termCardsHTML();
            updatePagers("terms", termPageInfo(), "个", "term");
            const count = document.getElementById("termResultCount");
            if (count) count.textContent = `${filteredTerms().length} / ${(T.terms || []).length}`;
          });
        }
        if (grid) {
          grid.addEventListener("click", (e) => {
            const t = e.target.closest(".zh");
            if (!t) return;
            if (!grid.classList.contains("hide-zh")) return;
            t.classList.toggle("revealed");
          });
        }
      }
    };
  };

  App.views.translationErrors = function () {
    return { html: errorsHTML() };
  };

  /* actions */
  App.actions["classics-topic"] = (el) => {
    App.classicsState.topic = el.dataset.topic;
    App.classicsState.page = 1;
    App.render();
  };
  App.actions["classics-page"] = (el) => {
    App.classicsState.page = Number(el.dataset.page) || 1;
    App.render();
    const grid = document.getElementById("classicGrid");
    if (grid) grid.scrollIntoView({ block: "start" });
    focusPager("classic-pager");
  };
  App.actions["toggle-classics-cn"] = () => {
    App.classicsState.hideCn = !App.classicsState.hideCn;
    App.render();
  };
  App.actions["terms-cat"] = (el) => {
    App.termsState.cat = el.dataset.cat;
    App.termsState.page = 1;
    App.render();
  };
  App.actions["terms-page"] = (el) => {
    App.termsState.page = Number(el.dataset.page) || 1;
    App.render();
    const grid = document.getElementById("termGrid");
    if (grid) grid.scrollIntoView({ block: "start" });
    focusPager("term-pager");
  };
  App.actions["terms-core"] = () => {
    App.termsState.coreOnly = !App.termsState.coreOnly;
    App.termsState.cat = "all";
    App.termsState.page = 1;
    App.render();
  };
  App.actions["open-core-terms"] = () => {
    App.termsState.coreOnly = true;
    App.termsState.cat = "all";
    App.termsState.q = "";
    App.termsState.page = 1;
  };
  App.actions["open-core-phrases"] = () => {
    App.expState.coreOnly = true;
    App.expState.topic = "all";
    App.expState.q = "";
    App.expState.page = 1;
  };
  App.actions["open-politics-terms"] = () => {
    App.termsState.coreOnly = false;
    App.termsState.cat = "politics";
    App.termsState.q = "";
    App.termsState.page = 1;
  };
  App.actions["open-politics-phrases"] = () => {
    App.expState.coreOnly = false;
    App.expState.topic = "politics";
    App.expState.q = "";
    App.expState.page = 1;
  };
  App.actions["toggle-terms-cn"] = () => {
    App.termsState.hideCn = !App.termsState.hideCn;
    App.render();
  };
  App.actions["copy-terms"] = () => {
    const list = filteredTerms();
    if (!list.length) { U.toast("当前列表是空的"); return; }
    U.copy(list.map((t) => `${t.cn}\t${t.en}`).join("\n"));
  };
  App.actions["trans-topic"] = (el) => {
    App.transTopic = el.dataset.topic;
    App.render();
  };
  App.actions["exp-topic"] = (el) => {
    App.expState.topic = el.dataset.topic;
    App.expState.page = 1;
    App.render();
  };
  App.actions["exp-page"] = (el) => {
    App.expState.page = Number(el.dataset.page) || 1;
    App.render();
    const grid = document.getElementById("expGrid");
    if (grid) grid.scrollIntoView({ block: "start" });
    focusPager("exp-pager");
  };
  App.actions["exp-core"] = () => {
    App.expState.coreOnly = !App.expState.coreOnly;
    App.expState.topic = "all";
    App.expState.page = 1;
    App.render();
  };
  App.actions["toggle-exp-cn"] = () => {
    App.expState.hideCn = !App.expState.hideCn;
    App.render();
  };
  App.actions["trans-reveal"] = () => {
    const p = passageById(App.transState.passageId);
    if (!p) return;
    const ans = document.getElementById("transAnswer");
    if (ans) App.transState.inputs[App.transState.index] = ans.value;
    const input = App.transState.inputs[App.transState.index] || "";
    if (!input.trim()) { U.toast("先写一句再对照"); ans?.focus(); return; }
    App.transState.revealed[App.transState.index] = true;
    App.render();
  };
  App.actions["trans-clear"] = () => {
    App.transState.inputs[App.transState.index] = "";
    App.transState.revealed[App.transState.index] = false;
    App.render();
  };
  App.actions["trans-grade"] = (el) => {
    const p = passageById(App.transState.passageId);
    if (!p) return;
    const idx = App.transState.index;
    const g = Number(el.dataset.grade);
    App.transState.grades[idx] = g;
    S.setAttempt(p.id, "s" + idx, { text: App.transState.inputs[idx] || "", grade: g, date: S.today() });
    if (idx < p.sentences.length - 1) {
      App.transState.index = idx + 1;
      App.transState.revealed[idx + 1] = false;
    } else {
      App.transState.index = p.sentences.length;
    }
    App.render();
  };
  App.actions["trans-next"] = () => {
    const p = passageById(App.transState.passageId);
    if (!p) return;
    if (App.transState.index < p.sentences.length - 1) {
      App.transState.index += 1;
      App.transState.revealed[App.transState.index] = false;
      App.render();
    } else {
      App.transState.index = p.sentences.length;
      App.render();
    }
  };
  App.actions["trans-prev"] = () => {
    if (!App.transState) return;
    App.transState.index = Math.max(0, App.transState.index - 1);
    App.render();
  };
  App.actions["trans-restart"] = () => {
    const p = passageById(App.transState.passageId);
    if (p) resetsTransState(p);
    App.render();
  };
  App.actions["full-grade"] = (el) => {
    const pp = passageById(el.dataset.passage);
    if (!pp) return;
    const ans = document.getElementById("fullAnswer");
    const saved = (S.state.attempts[pp.id] || {}).full || {};
    S.setAttempt(pp.id, "full", { text: ans ? ans.value : saved.text || "", grade: Number(el.dataset.grade), date: S.today() });
    U.toast("已记录自评");
  };
})();
