/* 词汇地图：把 3991 个全词画成一整面词墙，两副镜片（记忆档 / 真题频度），
   可以直接在墙上标档、按区域抽一组；下面挂题域词表，按主题看“这个词到底会不会用”。 */
(function () {
  const U = App.util;
  const S = App.store;
  const WORDS = window.CET6_FULL_WORDS || [];
  const CORE = (window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || [];
  const CORE_MAP = CORE.map((row) => [row[0], row[1], row[2], row[5] ? row[4] : "core", row[3]]);
  const CORE_BY = new Map(CORE_MAP.map((row) => [String(row[0]).toLowerCase(), row]));
  const OVERLAY = window.CET6_FULL_OVERLAY || {};
  const EXAM = window.CET6_FULL_EXAM || {};
  const EXAM_SRC = window.CET6_FULL_EXAM_SRC || {};
  const TOPICS = window.CET6_EXAM_TOPICS || [];
  const BANDS = ["high", "mid", "low", "zero"];
  const BAND_LABEL = { high: "高频", mid: "中频", low: "低频", zero: "未收录", core: "核心补词" };

  App.wordMapState = App.wordMapState || { lens: "grade", scope: "core", band: "all", topic: null, picked: null };

  function gradeOf(word) {
    const key = String(word || "").toLowerCase();
    const row = (S.state.fullGrades || {})[key];
    if (row && row.grade) return row.grade;
    if ((S.state.fullKnown || {})[key]) return "familiar";
    return "";
  }
  function rowOf(word) {
    const key = String(word || "").toLowerCase();
    return WORDS.find((r) => String(r[0]).toLowerCase() === key) || CORE_BY.get(key) || [word, "", "", "zero"];
  }
  function scopeRows() {
    return App.wordMapState.scope === "core" ? CORE_MAP : WORDS;
  }
  function examHits(word) { return Number(EXAM[word]) || 0; }
  /* 墙上的颜色深浅改用「真题频度」档（data/words-cet-freq.js，本项目对历年六级真题文本自己统计），
     它比站内材料计数更能说明"这个词考得多不多"。 */
  function examTier(word) { return App.examTier ? App.examTier(word) : ""; }
  function examCorpusLabel() { return (App.examCorpus && App.examCorpus.label) || "这批六级真题"; }
  function examSets() { return (App.examCorpus && App.examCorpus.sets) || 0; }
  function tierHeat(t) {
    if (t === "hot") return 1;
    if (t === "often") return 0.72;
    if (t === "seen") return 0.42;
    return 0;
  }
  function glossOf(word, fallback) {
    if (App.fullWordGloss) return App.fullWordGloss(word, fallback);
    const row = OVERLAY[String(word).toLowerCase()];
    return row && row[0] ? row[0] : fallback;
  }

  /* ---------- 词墙 ---------- */
  function cells() {
    if (App.wordMapState.scope === "core") {
      /* 核心词书就按 1–2742 的核心顺序铺一整面墙，不再二次分频段；
         顺序就是站内复习顺序。 */
      return [{ label: "核心词书 · " + CORE_MAP.length + " 词 · 按核心顺序", rows: CORE_MAP.slice() }];
    }
    const band = App.wordMapState.band;
    const pool = WORDS.filter((row) => band === "all" || row[3] === band);
    if (band !== "all") return [{ label: BAND_LABEL[band], rows: pool.slice().sort(byLetter) }];
    return BANDS.map((b) => ({
      label: BAND_LABEL[b] + " · " + WORDS.filter((r) => r[3] === b).length,
      rows: pool.filter((r) => r[3] === b).sort(byLetter)
    })).filter((block) => block.rows.length);
  }
  function byLetter(a, b) { return a[0].localeCompare(b[0]); }

  function cssVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function tile(g, x, y, size, r) {
    g.beginPath();
    if (typeof g.roundRect === "function") g.roundRect(x, y, size, size, r);
    else g.rect(x, y, size, size);
    g.fill();
  }

  function paint(canvas, blocks) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const wrap = canvas.parentElement;
    const style = getComputedStyle(wrap);
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const width = Math.max(240, wrap.clientWidth - padX);
    const gap = 2;
    /* 一格约 17px：比旧版 14px 大一号，词墙仍然放得下，指得准也看得清。 */
    const cols = Math.max(12, Math.floor(width / 17));
    const size = Math.floor((width - gap * (cols - 1)) / cols);
    const labelH = 20;
    const blockGap = 14;

    const colors = {
      quiet: cssVar("--line", "#e0d3bd"),
      familiar: cssVar("--mastery-1", "#a1b28a"),
      vague: cssVar("--mastery-2", "#778b5b"),
      unknown: cssVar("--mastery-3", "#455034"),
      ink: cssVar("--ink", "#2c2a23"),
      faint: cssVar("--faint", "#6b6251"),
      picked: cssVar("--ink", "#2c2a23")
    };
    const lens = App.wordMapState.lens;

    let height = 0;
    blocks.forEach((block, i) => {
      block._y = height;
      height += labelH + Math.ceil(block.rows.length / cols) * (size + gap);
      if (i < blocks.length - 1) height += blockGap;
    });

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    g.font = '500 11px "Iowan Old Style", "Palatino Linotype", Georgia, serif';
    g.textBaseline = "alphabetic";

    const rects = [];
    blocks.forEach((block, blockIndex) => {
      g.globalAlpha = 1;
      g.fillStyle = colors.faint;
      g.fillText(block.label, 1, block._y + 12);
      block.rows.forEach((row, i) => {
        const [word] = row;
        const col = i % cols;
        const rowIndex = Math.floor(i / cols);
        const x = col * (size + gap);
        const y = block._y + labelH + rowIndex * (size + gap);
        let fill = colors.quiet;
        let alpha = lens === "exam" ? 0.25 : 0.85;
        if (lens === "grade") {
          const grade = gradeOf(word);
          if (grade) { fill = colors[grade] || colors.quiet; alpha = 1; }
        } else {
          const heat = tierHeat(examTier(word));
          if (heat) {
            fill = colors.vague;
            alpha = 0.18 + heat * 0.8;
          }
        }
        g.globalAlpha = alpha;
        g.fillStyle = fill;
        tile(g, x, y, size, Math.min(3, size / 3));
        if (App.wordMapState.picked === word) {
          g.globalAlpha = 1;
          g.strokeStyle = colors.picked;
          g.lineWidth = 2;
          g.beginPath();
          if (typeof g.roundRect === "function") g.roundRect(x + 1, y + 1, size - 2, size - 2, 2);
          else g.rect(x + 1, y + 1, size - 2, size - 2);
          g.stroke();
        }
        rects.push({ word, x, y, size, block: blockIndex, row: rowIndex, col });
      });
      block._rows = Math.ceil(block.rows.length / cols);
      block._start = rects.length - block.rows.length;
    });
    g.globalAlpha = 1;
    canvas._rects = rects;
    canvas._blocks = blocks;
    canvas._cols = cols;
    canvas._colors = colors;
    return { cols, size, gap };
  }

  function ipaHTML(word) {
    const r = (window.CET6_WORD_IPA || {})[String(word || "").toLowerCase()];
    if (!Array.isArray(r)) return "";
    const parts = [];
    if (r[0]) parts.push(`<span class="ipa-item"><i>英</i>${U.esc(r[0])}</span>`);
    if (r[1]) parts.push(`<span class="ipa-item"><i>美</i>${U.esc(r[1])}</span>`);
    return parts.length ? `<span class="ipa-line compact">${parts.join("")}</span>` : "";
  }

  function detailHTML(word) {
    if (!word) return `<p class="small muted">点墙上的任意一格看这个词；也可以用方向键换词。</p>`;
    const row = rowOf(word);
    const core = CORE_BY.get(String(word).toLowerCase());
    const ov = OVERLAY[word.toLowerCase()];
    const grade = gradeOf(word);
    const src = EXAM_SRC[word] || [0, 0, 0];
    const order = core ? `<span class="wm-card-no">核心 #${core[4]}</span>` : "";
    return `<div class="wm-detail wm-card">
      <div class="wm-card-kicker">${order || "词汇地图"}</div>
      <div class="wm-card-word">${U.esc(word)}</div>
      ${ipaHTML(word) ? `<div class="wm-card-ipa">${ipaHTML(word)}</div>` : ""}
      ${row[1] ? `<div class="wm-card-pos">${U.esc(row[1])}</div>` : ""}
      <div class="wm-card-tags">
        ${grade ? `<span class="tag ${grade === "familiar" ? "green" : grade === "vague" ? "gold" : "danger"}">${{ familiar: "熟悉", vague: "模糊", unknown: "不认识" }[grade]}</span>` : `<span class="tag">未标记</span>`}
        ${row[3] ? `<span class="tag plain">${BAND_LABEL[row[3]] || "未收录"}</span>` : ""}
      </div>
      <div class="wm-card-gloss">${U.esc(glossOf(word, row[2]))}</div>
      ${ov && ov[1] ? `<p class="wm-card-ex"><em>${U.esc(ov[1])}</em><span>${U.esc(ov[2])}</span></p>` : ""}
      <div class="row wm-detail-actions">
        <button class="btn sm ${grade === "familiar" ? "primary" : "ghost"}" data-action="wm-grade" data-word="${U.esc(word)}" data-grade="familiar">熟悉</button>
        <button class="btn sm ${grade === "vague" ? "primary" : "ghost"}" data-action="wm-grade" data-word="${U.esc(word)}" data-grade="vague">模糊</button>
        <button class="btn sm ${grade === "unknown" ? "primary" : "ghost"}" data-action="wm-grade" data-word="${U.esc(word)}" data-grade="unknown">不认识</button>
        ${U.sentenceBtn(word, "听")}
      </div>
      <p class="wm-card-freq">${(() => {
        const t = examTier(word);
        const fr = App.examFreq ? App.examFreq(word) : null;
        if (t === "meta") return "考卷指令词，不计入真题频度";
        if (fr) return `${App.examTierLabel(t) || "偶考"} · ${examCorpusLabel()}里出现 ${fr[0]} 次，覆盖 ${fr[1]} / ${examSets()} 套`;
        return `${examCorpusLabel()}文本里没统计到`;
      })()} · 站内材料 ${examHits(word)} 次（翻译 ${src[0]} · 作文 ${src[1]} · 素材 ${src[2]}）</p>
      <p class="wm-card-keys">← → ↑ ↓ 换词 · 空格读音 · 1 / 2 / 3 标档</p>
      ${App.wordDetail ? App.wordDetail(word, { compact: true, skipExample: !!(ov && ov[1]) }) : ""}
    </div>`;
  }

  function lensCounts() {
    const blank = () => ({ familiar: 0, vague: 0, unknown: 0, ungraded: 0, exam: 0, hot: 0, often: 0, seen: 0 });
    function tally(c, word) {
      const g = gradeOf(word);
      if (g) c[g] = (c[g] || 0) + 1; else c.ungraded += 1;
      const t = examTier(word);
      if (t && c[t] !== undefined) { c[t] += 1; c.exam += 1; }
      return c;
    }
    const all = blank();
    const scope = scopeRows();
    scope.forEach(([word]) => tally(all, word));
    if (App.wordMapState.scope === "core") return { total: CORE_MAP.length, c: all };
    const band = App.wordMapState.band;
    if (band === "all") return { total: WORDS.length, c: all };
    const pool = WORDS.filter((r) => r[3] === band);
    const sub = blank();
    pool.forEach(([word]) => tally(sub, word));
    return { total: pool.length, c: sub };
  }

  function topicPanel() {
    if (!TOPICS.length) return "";
    const active = App.wordMapState.topic || (TOPICS[0] || {}).id;
    const topic = TOPICS.find((t) => t.id === active) || TOPICS[0];
    if (!topic) return "";
    const rows = topic.words.map(([word, n]) => {
      const found = rowOf(word);
      const grade = gradeOf(word);
      return `<button class="wm-topic-row" data-action="wm-pick" data-word="${U.esc(word)}">
        <span class="dot ${grade || "none"}"></span>
        <span class="w">${U.esc(word)}</span>
        <span class="g">${U.esc(glossOf(word, found ? found[2] : "").slice(0, 18))}</span>
        <span class="n">${n} 次</span>
      </button>`;
    }).join("");
    const weak = topic.words.filter(([word]) => gradeOf(word) !== "familiar").length;
    return `<div class="wm-topic panel">
      <div class="wm-topic-tabs">
        ${TOPICS.map((t) => `<button class="chip ${t.id === active ? "active" : ""}" data-action="wm-topic" data-topic="${U.esc(t.id)}">${t.kind === "translation" ? "译" : "作"} ${U.esc(t.name)} <span>${t.words.length}</span></button>`).join("")}
      </div>
      <div class="wm-topic-head">
        <div>
          <div class="eyebrow">${topic.kind === "translation" ? "翻译主题" : "作文主题"}</div>
          <strong>${U.esc(topic.name)}</strong>
          <p class="tiny faint">这些词在本主题的真题材料里出现两次以上；标了“熟悉”的会淡掉，剩下的就是你要补的表达。</p>
        </div>
        <div class="wm-topic-actions">
          <button class="btn primary sm" data-action="wm-topic-start" data-topic="${U.esc(topic.id)}">抽这一组 ${Math.min(30, topic.words.length)}</button>
          <span class="tiny faint">未掌握 ${weak} / ${topic.words.length}</span>
        </div>
      </div>
      <div class="wm-topic-list">${rows}</div>
    </div>`;
  }

  App.views.wordMap = function () {
    if (!App.wordMapState.scope) App.wordMapState.scope = "core";
    const pool = scopeRows();
    if (!App.wordMapState.picked || !pool.some((r) => r[0] === App.wordMapState.picked)) {
      App.wordMapState.picked = pool[0] ? pool[0][0] : null;
    }
    const { total, c } = lensCounts();
    const lens = App.wordMapState.lens;
    const inCore = App.wordMapState.scope === "core";
    return {
      html: `<div class="page wm-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">词汇地图 · ${total} 格</p>
            <h1 class="page-title">词汇地图</h1>
            <p class="page-sub">左边词墙、右边大词卡：方向键换词，空格读音，1 / 2 / 3 标档。${inCore ? "核心 2742 词按站内顺序铺；" : ""}镜片可切记忆档与真题频度，也能按题域抽一组。</p>
          </div>
          <div class="head-actions">
            <a class="btn sm ghost" href="#/words/core">核心词书</a>
            <a class="btn sm ghost" href="#/words">全词</a>
            <a class="btn sm ghost" href="#/review">复习板</a>
          </div>
        </div>

        <div class="wm-toolbar">
          <div class="filter-row">
            <button class="chip ${inCore ? "active" : ""}" data-action="wm-scope" data-scope="core">核心词书 ${CORE_MAP.length}</button>
            <button class="chip ${!inCore ? "active" : ""}" data-action="wm-scope" data-scope="full">拓展全词 ${WORDS.length}</button>
          </div>
          <div class="filter-row">
            <button class="chip ${lens === "grade" ? "active" : ""}" data-action="wm-lens" data-lens="grade">记忆档</button>
            <button class="chip ${lens === "exam" ? "active" : ""}" data-action="wm-lens" data-lens="exam">真题频度</button>
          </div>
          ${inCore ? "" : `<div class="filter-row">
            <button class="chip ${App.wordMapState.band === "all" ? "active" : ""}" data-action="wm-band" data-band="all">全部 ${WORDS.length}</button>
            ${BANDS.map((b) => `<button class="chip ${App.wordMapState.band === b ? "active" : ""}" data-action="wm-band" data-band="${b}">${BAND_LABEL[b]} ${WORDS.filter((r) => r[3] === b).length}</button>`).join("")}
          </div>`}
          <div class="filter-row">
            <button class="btn sm soft" data-action="wm-start" data-scope="weak">补未掌握 ${total - c.familiar}</button>
            ${inCore
              ? (c.exam ? `<button class="btn sm ghost" data-action="wm-start" data-scope="core">只背真题出现过的 ${c.exam}</button>` : "")
              : `<button class="btn sm ghost" data-action="wm-start" data-scope="core">只背频考+常考 ${c.hot + c.often}</button>`}
          </div>
        </div>

        <div class="wm-layout">
          <div class="wm-canvas-wrap panel">
            <canvas id="wmCanvas" role="img" aria-label="词汇地图：${total} 个格子，颜色表示${lens === "grade" ? "记忆档" : "真题频度（" + examCorpusLabel() + "）"}；方向键换词"></canvas>
            <div class="wm-legend">
              ${lens === "grade"
                ? `<span><i style="background:var(--mastery-1)"></i>熟悉 ${c.familiar}</span><span><i style="background:var(--mastery-2)"></i>模糊 ${c.vague}</span><span><i style="background:var(--mastery-3)"></i>不认识 ${c.unknown}</span><span><i class="none"></i>未标记 ${c.ungraded}</span>`
                : `<span><i class="heat-3"></i>频考 ${c.hot}</span><span><i class="heat-2"></i>常考 ${c.often}</span><span><i class="heat-1"></i>偶考 ${c.seen}</span><span class="tiny faint">共 ${c.exam} 个词有真题频度记录（${Math.max(0, total - c.exam - App.examUngradedCount)} 个${examCorpusLabel()}没统计到 · ${App.examUngradedCount} 个考卷指令词不给档）</span>`}
            </div>
            <div class="wm-tip" id="wmTip" hidden></div>
          </div>
          <aside class="wm-side panel">${detailHTML(App.wordMapState.picked)}</aside>
        </div>

        ${topicPanel()}
      </div>`,
      mount() {
        const canvas = document.getElementById("wmCanvas");
        if (!canvas) return;
        const tip = document.getElementById("wmTip");
        paint(canvas, cells());

        const side = () => document.querySelector(".wm-side");
        const cellOf = (word) => (canvas._rects || []).find((cell) => cell.word === word) || null;
        /* 词墙是标档的主手势，但格子只有约 17px，精确落在方块内几乎点不中。
           改成「取最近的格子，容差 12px」：手指落在缝里也能命中，
           而 3991 格铺满画布，最近格基本就是视觉上那一格。 */
        const hitAt = (event) => {
          const rect = canvas.getBoundingClientRect();
          const sx = rect.width ? canvas.width / rect.width : 1;
          const sy = rect.height ? canvas.height / rect.height : 1;
          const x = (event.clientX - rect.left) * sx;
          const y = (event.clientY - rect.top) * sy;
          let best = null, bestD = Infinity;
          for (const cell of canvas._rects || []) {
            const cx = cell.x + cell.size / 2, cy = cell.y + cell.size / 2;
            const d = Math.max(Math.abs(x - cx) - cell.size / 2, 0) ** 2
                    + Math.max(Math.abs(y - cy) - cell.size / 2, 0) ** 2;
            if (d < bestD) { bestD = d; best = cell; }
          }
          return best && Math.sqrt(bestD) <= 12 ? best : null;
        };
        const scrollToCell = (cell) => {
          if (!cell) return;
          const rect = canvas.getBoundingClientRect();
          const top = rect.top + cell.y;
          const bottom = top + cell.size;
          if (top < 110) window.scrollBy(0, top - 150);
          else if (bottom > window.innerHeight - 30) window.scrollBy(0, bottom - window.innerHeight + 90);
        };
        const select = (word, speak) => {
          if (!word) return;
          App.wordMapState.picked = word;
          paint(canvas, cells());
          const box = side();
          if (box) {
            box.innerHTML = detailHTML(word);
            box.scrollTop = 0;
          }
          scrollToCell(cellOf(word));
          if (speak !== false && App.autoSpeak) {
            const btn = box && box.querySelector('[data-action="sentence-audio"]');
            App.autoSpeak(word, btn);
          }
        };

        /* 方向键按视觉位置走：左右换相邻格，上下换同一列；到段尾就进下一段。
           格子有 block / row / col 三个坐标，跨段时保持列号，短行退到最后一格。 */
        const step = (key) => {
          const cells = canvas._rects || [];
          if (!cells.length) return;
          let index = cells.findIndex((cell) => cell.word === App.wordMapState.picked);
          if (index < 0) index = 0;
          const cur = cells[index];
          if (key === "ArrowRight" || key === "ArrowLeft") {
            const next = cells[Math.max(0, Math.min(cells.length - 1, index + (key === "ArrowRight" ? 1 : -1)))];
            if (next && next.word !== cur.word) select(next.word);
            return;
          }
          const dir = key === "ArrowDown" ? 1 : -1;
          const block = (canvas._blocks || [])[cur.block];
          if (!block) return;
          const pickInRow = (blockIndex, rowIndex) => {
            const rowCells = cells.filter((cell) => cell.block === blockIndex && cell.row === rowIndex);
            return rowCells.find((cell) => cell.col === cur.col) || rowCells[rowCells.length - 1] || null;
          };
          let target = null;
          const nextRow = cur.row + dir;
          if (nextRow >= 0 && nextRow < block._rows) target = pickInRow(cur.block, nextRow);
          else {
            const nextBlock = (canvas._blocks || [])[cur.block + dir];
            if (!nextBlock) return;
            target = pickInRow(cur.block + dir, dir > 0 ? 0 : nextBlock._rows - 1);
          }
          if (target) select(target.word);
        };

        const hover = (event) => {
          const hit = hitAt(event);
          if (!hit) { tip.hidden = true; return; }
          const row = rowOf(hit.word);
          const grade = gradeOf(hit.word);
          const rect = canvas.getBoundingClientRect();
          tip.hidden = false;
          tip.style.left = Math.max(0, Math.min(rect.width - 200, hit.x + hit.size + 6)) + "px";
          tip.style.top = Math.max(0, hit.y - 6) + "px";
          const tf = App.examTier ? App.examTier(hit.word) : "";
          const fr = App.examFreq ? App.examFreq(hit.word) : null;
          const examText = tf === "meta" ? "考卷指令词" : (fr ? `真题 ${fr[0]} 次 / ${fr[1]} 套` : "这批真题没统计到");
          tip.innerHTML = `<strong>${U.esc(hit.word)}</strong><span>${grade ? { familiar: "熟悉", vague: "模糊", unknown: "不认识" }[grade] : "未标记"} · ${BAND_LABEL[row[3]] || "未收录"} · ${examText}${tf && tf !== "meta" ? "（" + (App.examTierLabel(tf) || tf) + "）" : ""}</span><em>${U.esc(glossOf(hit.word, row[2]).slice(0, 34))}</em>`;
        };

        const onClick = (event) => {
          const hit = hitAt(event);
          if (!hit) return;
          select(hit.word, true);
        };
        const onLeave = () => { tip.hidden = true; };
        const onKey = (event) => {
          const tag = String((event.target && event.target.tagName) || "").toLowerCase();
          if (tag === "input" || tag === "textarea" || tag === "select") return;
          if (event.metaKey || event.ctrlKey || event.altKey) return;
          /* 空格 / 回车是"再读一遍"：按住不放不该把同一个词反复重播 */
          if (event.repeat && (event.key === " " || event.key === "Enter")) return;
          if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(event.key) >= 0) {
            event.preventDefault();
            step(event.key);
            return;
          }
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            const w = App.wordMapState.picked;
            if (w && App.autoSpeak) App.autoSpeak(w, side() && side().querySelector('[data-action="sentence-audio"]'));
            return;
          }
          const grades = { "1": "familiar", "2": "vague", "3": "unknown" };
          if (grades[event.key] && App.wordMapState.picked) {
            event.preventDefault();
            App.actions["wm-grade"]({ dataset: { word: App.wordMapState.picked, grade: grades[event.key] } });
          }
        };

        canvas.addEventListener("mousemove", hover);
        canvas.addEventListener("mouseleave", onLeave);
        canvas.addEventListener("click", onClick);
        document.addEventListener("keydown", onKey);
        const onResize = () => { paint(canvas, cells()); };
        window.addEventListener("resize", onResize);
        return () => {
          canvas.removeEventListener("mousemove", hover);
          canvas.removeEventListener("mouseleave", onLeave);
          canvas.removeEventListener("click", onClick);
          document.removeEventListener("keydown", onKey);
          window.removeEventListener("resize", onResize);
        };
      }
    };
  };

  /* ---------- actions ---------- */
  /* 地图上的「模糊 / 不认识」与每日记忆同一个口径：判完顺手收进我的生词。
     返回是否新收了词，让调用方把两件事写在同一条提示里，不连弹两次。 */
  function setGrade(word, grade) {
    if (!word) return false;
    S.state.fullGrades = S.state.fullGrades || {};
    S.setFullGrade(word, grade);
    S.save();
    if ((grade === "vague" || grade === "unknown") && App.autoCollect) {
      return App.autoCollect(word, "词汇地图·" + (grade === "vague" ? "模糊" : "不认识"));
    }
    return false;
  }

  /* 选中一格 = 打开这个词：右侧词卡换词，并按"打开词卡自动发音"读一遍 */
  function pickWord(word) {
    App.wordMapState.picked = word || null;
    App.render();
    if (!word) return;
    App.autoSpeak(word, document.querySelector('.wm-detail [data-action="sentence-audio"]'));
  }

  App.actions["wm-lens"] = (el) => {
    App.wordMapState.lens = el.dataset.lens === "exam" ? "exam" : "grade";
    App.render();
  };
  App.actions["wm-scope"] = (el) => {
    const scope = el.dataset.scope === "full" ? "full" : "core";
    if (App.wordMapState.scope === scope) return;
    App.wordMapState.scope = scope;
    App.wordMapState.band = "all";
    App.wordMapState.picked = null;
    App.render();
  };
  App.actions["wm-band"] = (el) => {
    App.wordMapState.band = el.dataset.band || "all";
    App.render();
  };
  App.actions["wm-pick"] = (el) => {
    pickWord(el.dataset.word || null);
  };
  App.actions["wm-grade"] = (el) => {
    const word = el.dataset.word;
    const grade = el.dataset.grade;
    if (!word || !grade) return;
    const collected = setGrade(word, grade);
    const label = { familiar: "熟悉", vague: "模糊", unknown: "不认识" }[grade];
    U.toast(collected ? `${word} · ${label}，已收进我的生词` : `${word} · ${label}`);
    App.render();
  };
  App.actions["wm-topic"] = (el) => {
    App.wordMapState.topic = el.dataset.topic;
    App.render();
  };
  App.actions["wm-start"] = (el) => {
    const mode = el.dataset.scope;
    const band = App.wordMapState.band;
    const rows = scopeRows();
    const base = App.wordMapState.scope === "core" || band === "all" ? rows : rows.filter((r) => r[3] === band);
    const coreScope = App.wordMapState.scope === "core";
    const pool = mode === "core"
      ? base.filter((row) => coreScope ? !!examTier(row[0]) : ["hot", "often"].indexOf(examTier(row[0])) >= 0)
      : base.filter((row) => gradeOf(row[0]) !== "familiar");
    if (!App.startFullPool) { U.toast("先打开词汇页"); return; }
    const where = App.wordMapState.scope === "core" ? "核心词书" : (band === "all" ? "" : BAND_LABEL[band]);
    App.startFullPool(pool.map((row) => [row[0], row[1], row[2], row[3]]), {
      label: (where ? where + " · " : "") + (mode === "core" ? "真题常考" : "未掌握词"),
      empty: mode === "core" ? "这一池里没有真题常考词" : "这一池没有词了"
    });
  };
  App.actions["wm-topic-start"] = (el) => {
    const topic = TOPICS.find((t) => t.id === el.dataset.topic);
    if (!topic) return;
    const pool = topic.words.map(([word]) => rowOf(word)).filter((row) => row && row[2]);
    if (!App.startFullPool) { U.toast("先打开词汇页"); return; }
    App.startFullPool(pool, { label: topic.name + " · 题域词", empty: "这个主题还没有词" });
  };
})();
