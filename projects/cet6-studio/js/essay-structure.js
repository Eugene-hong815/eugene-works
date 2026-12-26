/* 作文正文结构：按题型看完整范文的逐句角色 */
(function () {
  const U = App.util;
  const D = window.CET6_ESSAY_STRUCTURE || { models: [] };
  const models = Array.isArray(D.models) ? D.models : [];
  App.structureType = App.structureType || (models[0] || {}).id;

  const LEGEND = [
    ["lead", "材料 / 衔接"],
    ["thesis", "立场"],
    ["point", "Point"],
    ["explain", "Explain"],
    ["example", "Example"],
    ["concession", "让步"],
    ["conclusion", "结尾 / 方法"]
  ];

  function currentModel() {
    return models.find((m) => m.id === App.structureType) || models[0] || null;
  }

  App.views.essayStructure = function () {
    const model = currentModel();
    if (!model) return { html: `<div class="page"><div class="empty">正文结构正在整理。</div></div>` };
    const tabs = models.map((m) => `<button class="chip ${m === model ? "active" : ""}" data-action="structure-type" data-type="${U.esc(m.id)}">${U.esc(m.typeLabel)}</button>`).join("");
    const promptLink = model.promptId
      ? `<a class="btn sm soft" href="#/essay/write/${model.promptId}">用这题限时写</a>`
      : `<a class="btn sm soft" href="#/essay/letters">看书信模板</a>`;
    return {
      html: `<div class="page structure-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">写作 · 结构</p>
            <h1 class="page-title">正文结构</h1>
            <p class="page-sub">一篇完整范文，逐句看它在段落里做什么。先看角色，再遮住英文复述。</p>
          </div>
          <div class="head-actions">
            <a class="btn sm ghost" href="#/essay">回总览</a>
            ${promptLink}
          </div>
        </div>

        <div class="struct-toolbar">
          <div class="struct-tabs">${tabs}</div>
          <span class="tiny faint">${models.length} 篇 · 按题型切换</span>
        </div>

        <article class="struct-model panel">
          <div class="struct-model-head">
            <div class="row" style="justify-content:space-between;align-items:flex-start">
              <div>
                <span class="tag gold">${U.esc(model.typeLabel)}</span>
                <h2>${U.esc(model.title)}</h2>
              </div>
              <span class="tiny faint">${U.esc(model.level || "")}</span>
            </div>
            ${model.prompt ? `<p class="struct-prompt">${U.esc(model.prompt)}</p>` : ""}
          </div>

          <div class="struct-legend">
            <span class="tiny faint">句子的作用</span>
            ${LEGEND.map(([tone, label]) => `<span class="struct-legend-item tone-${tone}"><i></i>${U.esc(label)}</span>`).join("")}
          </div>

          <div class="struct-essay">
            ${(model.paragraphs || []).map((para) => `<section class="struct-para">
              <div class="struct-para-label">${U.esc(para.label)}</div>
              <div class="struct-lines">
                ${(para.sentences || []).map((s) => `<div class="struct-line tone-${U.esc(s.tone || "lead")}">
                  <p>${U.esc(s.text)}</p>
                  <span class="struct-role">${U.esc(s.role)}</span>
                </div>`).join("")}
              </div>
            </section>`).join("")}
          </div>

          <div class="struct-takeaways">
            <div class="section-title">这篇的结构动作</div>
            <ol>${(model.takeaways || []).map((x) => `<li>${U.esc(x)}</li>`).join("")}</ol>
          </div>
        </article>
      </div>`
    };
  };

  App.actions["structure-type"] = (el) => {
    App.structureType = el.dataset.type || App.structureType;
    App.render();
  };
})();
