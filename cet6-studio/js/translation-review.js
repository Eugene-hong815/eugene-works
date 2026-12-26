/* 翻译词块抽背：术语 / 表达 / 经典句，翻卡或默写。 */
(function () {
  const U = App.util;
  const S = App.store;
  const T = window.CET6_TRANSLATION || { terms: [], expressions: [], classics: [] };
  const TYPE_LABEL = { terms: "术语", expressions: "高频表达", classics: "经典句" };

  function pool(type) {
    if (type === "terms") return (T.terms || []).map((x) => ({ ...x, note: x.note || "专有名词" }));
    if (type === "expressions") return (T.expressions || []).map((x) => ({ ...x, note: x.note || "", example: x.example || "" }));
    return (T.classics || []).map((x) => ({ ...x, note: x.note || "" }));
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function start(type, mode) {
    const kind = type || "terms";
    const backlog = (S.transMissItems ? S.transMissItems(kind) : []).slice(0, 20);
    const seen = new Set(backlog.map((row) => String(row.cn || "")));
    const rest = shuffle(pool(kind).filter((item) => !seen.has(String(item.cn || ""))));
    const items = backlog.concat(rest).slice(0, 20);
    App.transReview = {
      type: kind,
      mode: mode || "reveal",
      items,
      index: 0,
      revealed: false,
      checked: false,
      input: "",
      lastCorrect: false,
      correct: 0,
      again: 0,
      backlog: backlog.length
    };
  }

  function current() {
    const s = App.transReview;
    return s && s.items[s.index];
  }

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
  }

  function topHTML() {
    const s = App.transReview;
    if (!s) return "";
    const done = s.index >= s.items.length;
    return `<div class="page translation-review-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">翻译 · 抽背</p>
          <h1 class="page-title">翻译抽背</h1>
          <p class="page-sub">先看中文想英文，再对照参考译文。术语、表达和经典句分开抽，每次 20 个。</p>
        </div>
        <div class="head-actions"><a class="btn soft" href="#/translation">回翻译</a></div>
      </div>
      <div class="board-toolbar trans-review-toolbar">
        <div class="filter-row">
          ${["terms", "expressions", "classics"].map((t) => `<button class="chip ${s.type === t ? "active" : ""}" data-action="trans-review-type" data-type="${t}">${TYPE_LABEL[t]}</button>`).join("")}
        </div>
        <div class="filter-row">
          <button class="chip ${s.mode === "reveal" ? "active" : ""}" data-action="trans-review-mode" data-mode="reveal">翻卡</button>
          <button class="chip ${s.mode === "write" ? "active" : ""}" data-action="trans-review-mode" data-mode="write">默写</button>
        </div>
        <button class="btn sm ghost" data-action="trans-review-restart">换一组</button>
      </div>
      ${done ? doneHTML() : cardHTML()}
    </div>`;
  }

  function cardHTML() {
    const s = App.transReview;
    const item = current();
    if (!item) return "";
    const cn = item.cn || "";
    const en = item.en || "";
    return `<div class="trans-review-progress"><span>第 ${s.index + 1} / ${s.items.length} 个${s.backlog ? ` · 前 ${Math.min(s.backlog, s.items.length)} 个是没记住过的` : ""}</span><span>记住 ${s.correct} · 没记住 ${s.again}</span></div>
      <div class="panel trans-review-card">
        <div class="row" style="justify-content:space-between"><span class="tag gold">${TYPE_LABEL[s.type]}</span><span class="tiny faint">${s.mode === "write" ? "默写" : "翻卡"}</span></div>
        <div class="trans-review-prompt">${U.esc(cn)}</div>
        ${s.mode === "write" ? `<div class="trans-review-write">
          <input id="transReviewInput" class="input" placeholder="写出英文" value="${U.esc(s.input || "")}" autocomplete="off" spellcheck="false">
          <button class="btn primary sm" data-action="trans-review-check">检查</button>
        </div>` : ""}
        ${s.revealed ? `<div class="trans-review-answer">
          <div class="en">${U.esc(en)}</div>
          ${item.note ? `<p class="small muted">${U.esc(item.note)}</p>` : ""}
          ${item.example ? `<p class="small muted">例：${U.esc(item.example)}</p>` : ""}
          <div class="row">${U.sentenceBtn(en, "朗读")}</div>
        </div>` : ""}
        ${s.mode === "write" && s.checked ? `<div class="trans-review-result ${s.lastCorrect ? "ok" : "bad"}">${s.lastCorrect ? "写对了。" : "对照参考译文，再记一遍。"}</div>` : ""}
        <div class="trans-review-actions">
          ${!s.revealed && s.mode === "reveal" ? `<button class="btn primary" data-action="trans-review-reveal">看英文</button>` : ""}
          ${s.mode === "write" && !s.checked ? `<span class="tiny faint">写完点“检查”</span>` : ""}
          ${s.checked || s.revealed ? `<button class="btn soft sm" data-action="trans-review-grade" data-grade="1">没记住</button><button class="btn soft sm" data-action="trans-review-grade" data-grade="2">模糊</button><button class="btn primary sm" data-action="trans-review-grade" data-grade="3">记住了</button>` : ""}
        </div>
      </div>`;
  }

  function doneHTML() {
    const s = App.transReview;
    return `<div class="panel trans-review-done">
      <div class="eyebrow">本轮完成</div>
      <h2>这一组过完了</h2>
      <p class="small muted">记住 ${s.correct} 个，没记住 ${s.again} 个。换一组继续，或回翻译素材页重新看。</p>
      <div class="row"><button class="btn primary" data-action="trans-review-restart">再抽一组</button><a class="btn ghost" href="#/translation">回翻译</a></div>
    </div>`;
  }

  App.views.translationReview = function () {
    if (!App.transReview) start("terms", "reveal");
    return {
      html: topHTML(),
      mount() {
        const input = document.getElementById("transReviewInput");
        if (input) {
          input.addEventListener("input", () => { if (App.transReview) App.transReview.input = input.value; });
          input.focus();
          input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); App.actions["trans-review-check"]?.(); }
          });
        }
      }
    };
  };

  App.actions["trans-review-type"] = (el) => {
    start(el.dataset.type || "terms", App.transReview?.mode || "reveal");
    App.render();
  };
  App.actions["trans-review-mode"] = (el) => {
    start(App.transReview?.type || "terms", el.dataset.mode || "reveal");
    App.render();
  };
  App.actions["trans-review-restart"] = () => {
    start(App.transReview?.type || "terms", App.transReview?.mode || "reveal");
    App.render();
  };
  App.actions["trans-review-reveal"] = () => {
    if (!App.transReview) return;
    App.transReview.revealed = true;
    App.render();
  };
  App.actions["trans-review-check"] = () => {
    const s = App.transReview;
    if (!s) return;
    const input = document.getElementById("transReviewInput");
    s.input = input ? input.value : s.input;
    const item = current();
    s.lastCorrect = norm(s.input) === norm(item.en);
    s.checked = true;
    s.revealed = true;
    App.render();
  };
  App.actions["trans-review-grade"] = (el) => {
    const s = App.transReview;
    if (!s) return;
    const g = Number(el.dataset.grade) || 3;
    const item = current();
    if (item && S.markTransMiss) S.markTransMiss(s.type, item, g !== 3);
    if (g === 3) s.correct += 1;
    else s.again += 1;
    s.index += 1;
    s.revealed = false;
    s.checked = false;
    s.lastCorrect = false;
    s.input = "";
    App.render();
  };
})();
