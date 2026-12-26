/* 复习板：把全词弱词、线下/生词错词、翻译待回炉与 30 天掌握曲线收在一个入口。 */
(function () {
  const U = App.util;
  const S = App.store;
  const SOURCE = { offline: "线下整理", custom: "我的生词" };

  function sourceOf(w) {
    if (!w) return "";
    return w.custom ? "我的生词" : w.advanced ? "写作高级词" : "精讲词";
  }

  function reviewCounts() {
    const core = App.coreStats ? App.coreStats() : null;
    const fw = core || (App.fullWordStats ? App.fullWordStats() : { total: 0, graded: 0, weak: 0, vague: 0, unknown: 0, familiar: 0 });
    const ids = S.missWordIds ? S.missWordIds() : [];
    const words = ids.map((id) => (App.words || []).find((w) => w.id === id)).filter(Boolean);
    const trans = S.transMissItems ? S.transMissItems() : [];
    const usage = App.usageMissIds ? App.usageMissIds().length : 0;
    return {
      fw,
      core,
      ids,
      words,
      trans,
      usage,
      offline: words.filter((w) => !w.custom).length,
      custom: words.filter((w) => w.custom).length,
      total: fw.weak + words.length + trans.length + usage
    };
  }
  App.reviewCounts = reviewCounts;

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function startScope(scope) {
    const pool = (App.words || []).filter((w) => scope === "custom" ? w.custom : !w.custom);
    if (!pool.length) { U.toast("这一池还没有词"); return; }
    const missed = new Set(S.missWordIds ? S.missWordIds() : []);
    const missedPool = pool.filter((w) => missed.has(w.id));
    const list = missedPool.length ? missedPool : shuffle(pool);
    const limit = scope === "custom" ? 20 : 10;
    App.startWordSession("single", list.slice(0, limit).map((w) => w.id), { reviewScope: scope, back: "#/review" });
  }

  function missedRows(words) {
    if (!words.length) {
      return `<div class="review-empty">还没有错词。去抽背一组，拼错或标为“没记住”的词会自动收进来。</div>`;
    }
    return `<div class="review-miss-list">${words.slice(0, 10).map((w) => {
      const p = S.progressFor(w.id) || {};
      const miss = p.misses !== undefined ? (p.misses || 0) : (p.lapses || 0);
      const cn = ((w.senses || [])[0] || {}).cn || "";
      return `<div class="review-miss-row">
        <div class="review-miss-main">
          <a href="#/words/${encodeURIComponent(w.id)}"><strong>${U.esc(w.word)}</strong><span>${U.esc(cn)}</span></a>
          <div class="review-miss-meta"><span class="tag plain">${U.esc(sourceOf(w))}</span><span>错 ${miss} 次</span></div>
        </div>
        ${U.sentenceBtn(w.word, "听")}
      </div>`;
    }).join("")}</div>`;
  }

  function niceMax(v) {
    if (v <= 20) return 20;
    const step = v <= 100 ? 20 : v <= 400 ? 50 : v <= 1200 ? 200 : 500;
    return Math.ceil(v / step) * step;
  }

  /* 掌握曲线（首答口径）：柱子是每天首次判熟悉的个数，两条线是“首次过词”和“曾判熟悉”累计到多少；
     按首次评档的时间累计，改判不回溯。当前掌握另看下方分档条。 */
  function curveHTML(p) {
    const W = 660, H = 168, TOP = 10, BOT = 8;
    const n = p.series.length || 1;
    const maxCum = niceMax(Math.max(p.graded, ...p.series.map((d) => d.cumGraded), 1));
    const maxDaily = Math.max(1, ...p.series.map((d) => d.familiar));
    const x = (i) => ((i + 0.5) * W) / n;
    const y = (v) => TOP + (1 - v / maxCum) * (H - TOP - BOT);
    const line = (key) => p.series.map((d, i) => x(i).toFixed(1) + "," + y(d[key]).toFixed(1)).join(" ");
    const zone = p.series.length ? `M${x(0).toFixed(1)},${y(p.series[0].cumFamiliar).toFixed(1)} L${line("cumFamiliar")} L${x(n - 1).toFixed(1)},${H - BOT} L${x(0).toFixed(1)},${H - BOT} Z` : "";
    const bars = p.series.map((d, i) => {
      const h = d.familiar ? Math.max(2, (d.familiar / maxDaily) * 38) : 0;
      return h ? `<rect class="rc-bar" x="${(x(i) - W / n / 2 + 1).toFixed(1)}" y="${(H - BOT - h).toFixed(1)}" width="${Math.max(2, W / n - 2).toFixed(1)}" height="${h.toFixed(1)}"><title>${U.esc(d.date)} 新判熟悉 ${d.familiar} 个</title></rect>` : "";
    }).join("");
    const activity = p.series.map((d) => {
      const st = S.statsFor(d.date);
      const cls = st.essay && st.trans ? "both" : st.essay ? "essay" : st.trans ? "trans"
        : (st.listen || st.listening) ? "listen" : (d.familiar || d.graded ? "words" : "none");
      return `<i class="${cls}" title="${U.esc(d.date)} ${cls === "none" ? "没记录" : ""}${st.essay ? "作文 " + st.essay + " 次 " : ""}${st.trans ? "翻译 " + st.trans + " 次 " : ""}${st.listening ? "听力 " + st.listening + " 题 " : ""}${st.listeningMock ? "整篇模考 " : ""}${(d.familiar || d.graded) ? "词汇 " + (d.familiar || d.graded) + " 个" : ""}"></i>`;
    }).join("");
    const essayDays = p.series.filter((d) => S.statsFor(d.date).essay).length;
    const transDays = p.series.filter((d) => S.statsFor(d.date).trans).length;
    const listenDays = p.series.filter((d) => S.statsFor(d.date).listening || S.statsFor(d.date).listen).length;
    const ticks = [0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1];
    const hasData = p.graded > 0;
    return `<div class="review-week-head">
        <div><div class="section-title">掌握曲线 <span class="count">最近 ${p.span} 天 · 首答口径</span></div>
        <p class="tiny faint">${hasData ? `首答熟悉 ${p.firstFamiliarRate}% · 新判熟悉 ${p.addedFamiliar} 个 · 当前掌握 ${p.familiar} / ${p.total} · 曾判熟悉 ${p.everFamiliar}，过过 ${p.graded} 个 · 作文 ${essayDays} 天 · 翻译 ${transDays} 天 · 听力 ${listenDays} 天` : "还没有记录。抽一组每日记忆，标完档这条线就会动起来。"}</p>
        ${hasData ? `<p class="tiny faint">曲线只认第一次评档，改判不回溯、不洗掉历史；当前掌握看下方分档条。</p>` : ""}</div>
        <span class="tiny faint review-week-key"><span><i class="key-bar"></i>每天新判熟悉</span><span><i class="key-line"></i>曾判熟悉</span><span><i class="key-line soft"></i>首次过词</span></span>
      </div>
      ${hasData ? `<div class="review-curve-plot">
        <span class="rc-axis-val" style="bottom:${(((H - y(maxCum / 2)) / H) * 100).toFixed(2)}%">${Math.round(maxCum / 2)}</span>
        <svg class="review-curve-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="最近 ${p.span} 天新判熟悉 ${p.addedFamiliar} 个词，曾判熟悉 ${p.everFamiliar} 个，当前掌握 ${p.familiar} 个，共 ${p.total} 个词">
          <defs><linearGradient id="rcFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style="stop-color:var(--accent);stop-opacity:.24"></stop>
            <stop offset="100%" style="stop-color:var(--accent);stop-opacity:0"></stop>
          </linearGradient></defs>
          <line class="rc-grid" x1="0" y1="${y(maxCum / 2).toFixed(1)}" x2="${W}" y2="${y(maxCum / 2).toFixed(1)}"></line>
          <line class="rc-grid" x1="0" y1="${H - BOT}" x2="${W}" y2="${H - BOT}"></line>
          ${bars}
          <path class="rc-zone" d="${zone}"></path>
          <polyline class="rc-line soft" points="${line("cumGraded")}"></polyline>
          <polyline class="rc-line" points="${line("cumFamiliar")}"></polyline>
        </svg>
        <i class="rc-end soft" style="left:${((x(n - 1) / W) * 100).toFixed(2)}%;top:${((y(p.series[n - 1].cumGraded) / H) * 100).toFixed(2)}%" title="过过 ${p.series[n - 1].cumGraded} 个"></i>
        <i class="rc-end" style="left:${((x(n - 1) / W) * 100).toFixed(2)}%;top:${((y(p.series[n - 1].cumFamiliar) / H) * 100).toFixed(2)}%" title="曾判熟悉 ${p.series[n - 1].cumFamiliar} 个"></i>
      </div>
      <div class="review-curve-axis">${ticks.map((i) => `<span>${U.esc(p.series[i].label)}</span>`).join("")}</div>
      <div class="review-activity" aria-label="最近 ${p.span} 天每天的记录">${activity}</div>
      <div class="review-activity-key tiny faint"><span><i class="a-essay"></i>作文</span><span><i class="a-trans"></i>翻译</span><span><i class="a-listen"></i>听力</span><span><i class="a-words"></i>只过了词</span></div>` : ""}`;
  }

  /* 频段分布：四个频段各自的三档堆叠条，剩下的浅色就是还没过到的。 */
  function bandsHTML(p) {
    const sum = (k) => (p.bands || []).reduce((n, b) => n + (Number(b[k]) || 0), 0);
    const sumF = sum("familiar"), sumV = sum("vague"), sumU = sum("unknown"), sumG = sum("ungraded");
    return `<div class="review-week-head">
        <div><div class="section-title">频段分布</div><p class="tiny faint">柱子越长越接近过完；浅色是还没标过的词。</p></div>
        <a class="btn sm ghost" href="#/words/map">看词墙</a>
      </div>
      <div class="rb-legend" aria-label="分档图例">
        <span class="rb-seg-label"><i class="familiar"></i>熟悉 ${sumF}</span>
        <span class="rb-seg-label"><i class="vague"></i>模糊 ${sumV}</span>
        <span class="rb-seg-label"><i class="unknown"></i>不认识 ${sumU}</span>
        <span class="rb-seg-label rb-seg-rest"><i></i>未标过 ${sumG}</span>
      </div>
      <div class="rb-list">${p.bands.map((b) => {
        const pct = (v) => ((v / Math.max(1, b.total)) * 100).toFixed(2) + "%";
        return `<div class="rb-row">
          <span class="rb-label">${b.label}<em>${b.total}</em></span>
          <div class="rb-track" title="熟悉 ${b.familiar} · 模糊 ${b.vague} · 不认识 ${b.unknown} · 未标记 ${b.ungraded}">
            <i class="familiar" style="width:${pct(b.familiar)}" aria-hidden="true">${b.familiar ? `<b>${b.familiar}</b>` : ""}</i><i class="vague" style="width:${pct(b.vague)}" aria-hidden="true">${b.vague ? `<b>${b.vague}</b>` : ""}</i><i class="unknown" style="width:${pct(b.unknown)}" aria-hidden="true">${b.unknown ? `<b>${b.unknown}</b>` : ""}</i>
          </div>
          <span class="rb-num"><strong>${b.familiar}</strong><span>弱 ${b.weak}</span></span>
        </div>`;
      }).join("")}</div>`;
  }

  /* 写作错误标签：来自限时写作「一键体检 + 记一笔」的训练日志 */
  function tagsHTML() {
    if (!S.logStats) return "";
    const st = S.logStats(30);
    if (!st.sessions) {
      return `<div class="review-week-head"><div><div class="section-title">错误标签 <span class="count">最近 30 天</span></div>
        <p class="tiny faint">还没有记录。去限时写作写一篇，点「一键体检」再点「记一笔」，这里就会按 A1–E2 统计你反复犯的是哪几类。</p></div>
        <a class="btn sm soft" href="#/essay/prompts">去写一篇</a></div>`;
    }
    const max = Math.max(1, ...st.tagList.map((r) => r[1]));
    const layerOf = (id) => String(id)[0];
    const LAYER_NAME = { A: "任务", B: "结构", C: "语法", D: "词汇", E: "收尾" };
    return `<div class="review-week-head">
        <div><div class="section-title">错误标签 <span class="count">最近 ${st.span} 天</span></div>
        <p class="tiny faint">${st.sessions} 次记录（写作 ${st.writing} · 翻译 ${st.translating}）· 平均 ${st.avgWords} 词${st.topTag ? ` · 最多是 ${st.topTag}` : ""}</p></div>
        <a class="btn sm ghost" href="#/essay/plan">标签说明</a>
      </div>
      ${st.tagList.length ? `<div class="rt-list">${st.tagList.map(([tag, n]) => `<div class="rt-row">
        <span class="rt-tag l${layerOf(tag)}">${U.esc(tag)}</span>
        <span class="rt-name tiny faint">${LAYER_NAME[layerOf(tag)] || ""}</span>
        <div class="rt-bar"><i class="l${layerOf(tag)}" style="width:${Math.max(4, Math.round((n / max) * 100))}%"></i></div>
        <span class="rt-n">${n}</span>
      </div>`).join("")}</div>` : `<p class="dr-clean">最近 30 天的记录里没有命中任何标签。</p>`}
      <div class="rt-log">${st.rows.slice(-5).reverse().map((r) => `<div class="rt-log-row">
        <span class="rt-date">${U.esc(r.date.slice(5))}</span>
        <span class="rt-type">${U.esc(r.type)}</span>
        <span class="rt-topic">${U.esc(r.topic || "未命名")}</span>
        <span class="rt-words">${r.words} 词</span>
        <span class="rt-tags">${(r.tags || []).map((t) => `<i>${U.esc(t)}</i>`).join("")}</span>
      </div>`).join("")}</div>`;
  }

  App.views.review = function () {
    const c = reviewCounts();
    const fw = c.fw;
    const p = App.fullWordProgress ? App.fullWordProgress(30) : null;
    return {
      html: `<div class="page review-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">复习 · 弱词</p>
            <h1 class="page-title">复习</h1>
            <p class="page-sub">把模糊、不认识和拼错过的词收在这里；按来源开一组，练到记住为止。</p>
          </div>
          <div class="head-actions"><a class="btn sm ghost" href="#/today">回今日</a></div>
        </div>

        <div class="review-grid">
          <article class="review-card panel">
            <div class="review-card-top"><span class="tag green">${c.core ? "核心词书" : "拓展全词"}</span><span class="tiny faint">${fw.graded} / ${fw.total}</span></div>
            <div class="review-count"><strong>${fw.weak}</strong><span>弱词</span></div>
            <p>模糊 ${fw.vague} · 不认识 ${fw.unknown}；复习时不认识优先，其次是最久没碰的。${c.core ? "核心 2742 词之外的进度在拓展全词里。" : ""}</p>
            <div class="review-card-actions">
              ${fw.weak ? `<button class="btn primary sm" data-action="${c.core ? "core-review-weak" : "review-start-full"}">优先复习 ${fw.weak}</button>` : `<a class="btn primary sm" href="#/words/full-study">开始每日记忆</a>`}
              <a class="btn ghost sm" href="${c.core ? "#/words/core" : "#/words"}">${c.core ? "核心词书" : "全词检索"}</a>
            </div>
          </article>

          <article class="review-card panel">
            <div class="review-card-top"><span class="tag gold">线下整理</span><span class="tiny faint">拼写 / 选义错词</span></div>
            <div class="review-count"><strong>${c.offline}</strong><span>错词</span></div>
            <p>精讲词和写作高级词里，拼错或标为没记住的词。</p>
            <div class="review-card-actions">
              <button class="btn ${c.offline ? "primary" : "soft"} sm" data-action="review-start-scope" data-scope="offline">${c.offline ? `抽背错词 ${c.offline}` : "随机抽背 10 个"}</button>
              <a class="btn ghost sm" href="#/words/offline">线下整理</a>
            </div>
          </article>

          <article class="review-card panel">
            <div class="review-card-top"><span class="tag">我的生词</span><span class="tiny faint">自己收的词</span></div>
            <div class="review-count"><strong>${c.custom}</strong><span>错词</span></div>
            <p>我的生词里拼错或标为没记住的词，优先回炉。</p>
            <div class="review-card-actions">
              <button class="btn ${c.custom ? "primary" : "soft"} sm" data-action="review-start-scope" data-scope="custom">${c.custom ? `抽背错词 ${c.custom}` : "随机抽背 20 个"}</button>
              <a class="btn ghost sm" href="#/words/custom">我的生词</a>
            </div>
          </article>

          <article class="review-card panel">
            <div class="review-card-top"><span class="tag gold">用法</span><span class="tiny faint">中文想英文</span></div>
            <div class="review-count"><strong>${c.usage}</strong><span>待回炉</span></div>
            <p>中文意图对不上英文搭配的条目；重练一遍并评档后就会移出。</p>
            <div class="review-card-actions">
              <button class="btn ${c.usage ? "primary" : "soft"} sm" data-action="review-start-usage">${c.usage ? `重练待回炉 ${c.usage}` : "随机练 20 条"}</button>
              <a class="btn ghost sm" href="#/words/usage">用法工坊</a>
            </div>
          </article>

          <article class="review-card panel">
            <div class="review-card-top"><span class="tag">翻译</span><span class="tiny faint">术语 / 表达 / 经典句</span></div>
            <div class="review-count"><strong>${c.trans}</strong><span>待回炉</span></div>
            <p>标过“没记住”或“模糊”的词块会排在下一组前面；每组仍补齐 20 个。</p>
            <div class="review-card-actions">
              <a class="btn ${c.trans ? "primary" : "soft"} sm" href="#/translation/review">${c.trans ? "重抽待回炉" : "翻译抽背"}</a>
              <a class="btn ghost sm" href="#/translation/terms">术语表</a>
            </div>
          </article>
        </div>

        <section class="review-curve panel">${p ? curveHTML(p) : ""}</section>

        <div class="review-lower">
          <section class="review-bands panel">${p ? bandsHTML(p) : ""}</section>
          <section class="review-missed panel">
            <div class="section-head" style="margin-bottom:10px">
              <div class="section-title">最近错词 <span class="count">${c.words.length} 个</span></div>
              <span class="tiny faint">拼错或没记住</span>
            </div>
            ${missedRows(c.words)}
          </section>
        </div>

        <section class="review-tags panel">${tagsHTML()}</section>

        <p class="tiny faint review-note">不设到期队列和连续天数。错词来自三遍拼写和“没记住”评级（选义答对不清除计数）；全词弱词按三档记录，翻译待回炉来自抽背评级，错误标签来自限时写作的自动体检与手动记录。</p>
      </div>`
    };
  };

  App.actions["review-start-full"] = () => {
    if (App.startWeakReview) App.startWeakReview();
  };
  App.actions["review-start-scope"] = (el) => {
    startScope(el && el.dataset ? el.dataset.scope : "offline");
  };
  App.actions["review-start-usage"] = () => {
    if (!App.startUsageDrill) return;
    const miss = App.usageMissIds ? App.usageMissIds() : [];
    if (miss.length) App.startUsageDrill(miss, "#/review");
    else if (App.startUsageRandom) App.startUsageRandom("#/review");
  };
  App.actions["review-retry-missed"] = () => {
    const session = App.wordSession;
    if (!session) return;
    const ids = Array.from(session.missedIds || []);
    if (!ids.length) { U.toast("这一轮没有留下错词"); return; }
    App.startWordSession("single", ids, {
      reviewScope: session.reviewScope || "offline",
      back: session.back || "#/review"
    });
  };
})();
