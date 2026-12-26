/* 考试信息与来源页
   #/exam/rules   官方结构、分值、百分位、考场规则、明确撤下的说法
   #/exam/sources 数据从哪来、许可边界、版权口径、隐私
   两个页面都只渲染 data/cet-facts.js 与 data/source-ledger.js，页面里不写死数字。 */
(function () {
  const U = App.util;

  function facts() { return window.CET6_FACTS || null; }
  function ledger() { return window.CET6_SOURCES || null; }

  const LEVEL = {
    official: ["官方", "green"],
    semi: ["半官方", "gold"],
    derived: ["换算值", "plain"],
    recall: ["考生回忆", "plain"],
    conflict: ["口径不一", "danger"],
    reject: ["不采信", "danger"]
  };

  function chip(level) {
    const L = LEVEL[level] || [level, "plain"];
    return `<span class="tag ${L[1]}">${U.esc(L[0])}</span>`;
  }

  /* 先转义整段，再把 **…** 还原成 strong：数据文件里可以写粗体，
     但不可能因此塞进标签。 */
  function rich(text) {
    return U.esc(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function daysToExam() {
    const d = App.examDate();
    const target = new Date(d + "T15:00:00");
    const ms = target - new Date();
    if (isNaN(ms)) return null;
    if (ms <= 0) return { past: true, text: "考试已结束" };
    const hours = Math.floor(ms / 3600000);
    return { past: false, days: Math.ceil(hours / 24), hours, text: hours >= 24 ? `${Math.floor(hours / 24)} 天 ${hours % 24} 小时` : `${hours} 小时` };
  }

  function rulesHTML() {
    const F = facts();
    if (!F) return { html: `<div class="page fx-page"><div class="empty panel"><p>考试事实层没加载出来。</p></div></div>` };
    const left = daysToExam();
    const maxBlock = Math.max.apply(null, F.scoring.blocks.map((b) => b.max));

    const structure = F.structure.map((s) => `<tr>
        <td class="fx-td-name">${U.esc(s.part)}</td>
        <td>${U.esc(s.forms)}</td>
        <td class="fx-num">${s.q}</td>
        <td class="fx-num">${U.esc(s.weight)}</td>
        <td class="fx-num">${s.mins} 分</td>
        <td>${chip(s.level)}</td>
      </tr>`).join("");

    const listen = F.listening.levels.map((l) => `<div class="fx-lv">
        <strong>${U.esc(l.name)}</strong>
        <span class="fx-num">${l.q} 题</span>
        <span class="fx-num faint">${U.esc(l.weight)}</span>
        <span class="fx-num faint">每题 ${U.esc(l.per)}</span>
      </div>`).join("");

    const blocks = F.scoring.blocks.map((b) => `<div class="fx-bar-row">
        <span class="fx-bar-name">${U.esc(b.name)}</span>
        <span class="fx-bar-track"><i style="width:${Math.round(b.max / maxBlock * 100)}%"></i></span>
        <strong class="fx-num">${b.max}</strong>
        ${chip(b.level)}
      </div>`).join("");

    const derived = F.scoring.derived.map((d) => `<div class="fx-deriv">
        <strong>${U.esc(d.name)}</strong><em>${U.esc(d.value)}</em>
        <p class="tiny faint">${U.esc(d.note)}</p>
      </div>`).join("");

    const pct = F.percentiles.map((p) => `<div class="fx-pct" style="--p:${p.pct}">
        <span class="fx-pct-bar"></span><strong>${p.score}</strong><span class="tiny faint">${p.pct}%</span>
      </div>`).join("");

    const rules = F.rules.map((r) => `<li class="${r.hard ? "is-hard" : ""}">
        ${chip(r.level)}<span>${U.esc(r.text)}${r.source
          ? ` <a class="fx-rule-src" href="${U.esc(r.source)}" target="_blank" rel="noopener" title="${U.esc((r.srcName || "") + " · " + (r.sourceDate || ""))}">出处</a>`
          : ""}</span></li>`).join("");

    const history = F.topicHistory.map((h) => `<div class="fx-hist">
        <div class="fx-hist-head"><strong>${U.esc(h.sitting)}</strong>${chip(h.level)}</div>
        <p class="fx-hist-line"><span>作文</span>${h.essay.map((x) => `<em>${U.esc(x)}</em>`).join("")}</p>
        ${h.translation ? `<p class="fx-hist-line"><span>翻译</span>${h.translation.map((x) => `<em>${U.esc(x)}</em>`).join("")}</p>` : ""}
        ${h.note ? `<p class="tiny faint">${U.esc(h.note)}</p>` : ""}
      </div>`).join("");

    const rejected = F.rejected.map((r) => `<div class="fx-rej">
        <p class="fx-rej-claim">${U.esc(r.claim)}</p>
        <p class="fx-rej-why">${U.esc(r.why)}</p>
      </div>`).join("");

    return { html: `<div class="page fx-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">考试信息 · ${U.esc(F.updated)}</p>
          <h1 class="page-title">考试信息与考场规则</h1>
          <p class="page-sub">这一页只放查得到出处的内容，并把「官方公布的」和「我们换算出来的」分开标。考前看到的所有数字，应该能回到这里核对。</p>
        </div>
        <div class="head-actions">
          ${left ? `<div class="fx-count ${left.past ? "is-past" : ""}">
            <strong>${U.esc(left.text)}</strong><span>${left.past ? "已考完" : "距考试"}</span></div>` : ""}
          <a class="btn sm ghost" href="#/exam">回真题与计时</a>
          <a class="btn sm ghost" href="#/exam/sources">来源与版权</a>
        </div>
      </div>

      <div class="fx-when panel">
        <div><span class="tiny faint">目标场次</span><strong>${U.esc(App.examLabel())}（周${U.esc(App.examWeekday())}）</strong></div>
        <div><span class="tiny faint">总题量</span><strong>${F.structure.reduce((n, s) => n + s.q, 0)} 题 · 130 分钟净时长</strong></div>
        <div><span class="tiny faint">满分</span><strong>${F.scoring.total}</strong></div>
        <p class="tiny faint">${U.esc(App.examSessionNote())} 最近一次官方公告：${U.esc(F.sitting.label)}。${U.esc(F.sitting.note)} <a href="${U.esc(F.sitting.source)}" target="_blank" rel="noopener">官方通知</a></p>
      </div>

      <section class="panel fx-sec">
        <div class="section-title">试卷结构</div>
        <div class="fx-table-wrap"><table class="fx-table">
          <thead><tr><th>部分</th><th>题型</th><th>题量</th><th>比例</th><th>时间</th><th>口径</th></tr></thead>
          <tbody>${structure}</tbody>
        </table></div>
        <div class="fx-trap">
          <p class="fx-trap-k">最容易练错的一点</p>
          <p>${U.esc(F.timingTrap.text)}</p>
        </div>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">听力：三档题量，没有新闻</div>
        <div class="fx-lv-list">${listen}</div>
        <ul class="fx-warns">${F.listening.warns.map((w) => `<li>${chip(w.level)}<span>${U.esc(w.text)}</span></li>`).join("")}</ul>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">分值：官方只公布这三档</div>
        <div class="fx-bars">${blocks}</div>
        <p class="small muted">${U.esc(F.scoring.rule)}</p>
        <p class="small muted">${U.esc(F.scoring.passline)}</p>
        <div class="section-sub">下面这些是换算值，不是官方数字</div>
        <div class="fx-deriv-grid">${derived}</div>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">600 分意味着什么</div>
        <p class="small muted">${U.esc(F.percentileNote)}</p>
        <div class="fx-pct-grid">${pct}</div>
        <p class="tiny faint">百分位来自教育考试院公布的分数解释页。<a href="${U.esc(F.scoring.source)}" target="_blank" rel="noopener">原文</a></p>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">2026 年唯一确认的规则变化</div>
        <p class="small">${chip(F.changed.level)}${U.esc(F.changed.text)}</p>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">考场规则（红标 = 会被判违规或进不了场）</div>
        <ul class="fx-rules">${rules}</ul>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">最近三次考过的题目（全部是考生回忆）</div>
        <p class="tiny faint">${U.esc(F.topicNote)}</p>
        <div class="fx-hist-grid">${history}</div>
      </section>

      <section class="panel fx-sec fx-rej-sec">
        <div class="section-title">明确撤下、不写进产品的说法</div>
        <div class="fx-rej-grid">${rejected}</div>
      </section>
    </div>` };
  }

  function sourcesHTML() {
    const S = ledger();
    if (!S) return { html: `<div class="page fx-page"><div class="empty panel"><p>来源账本没加载出来。</p></div></div>` };
    const ext = S.external.map((e) => `<div class="fx-src">
        <div class="fx-src-head"><strong>${U.esc(e.name)}</strong><span class="tag gold">${U.esc(e.license)}</span></div>
        <p class="fx-src-used">${U.esc(e.used)}</p>
        <p class="fx-src-bound">${U.esc(e.boundary)}</p>
        ${e.licenseFile ? `<p class="tiny faint">许可文本：${U.esc(e.licenseFile)}</p>` : ""}
      </div>`).join("");
    const self = S.selfBuilt.map((e) => `<div class="fx-src is-self">
        <div class="fx-src-head"><strong>${U.esc(e.name)}</strong><span class="tag green">本项目</span></div>
        <p class="fx-src-used">${U.esc(e.how)}</p>
        <p class="fx-src-bound">${U.esc(e.ships)}</p>
        <p class="tiny faint">${U.esc(e.cross)}</p>
      </div>`).join("");
    const cover = (S.coverage || []).map((c) => `<div class="fx-cov">
        <div class="fx-cov-head"><strong>${U.esc(c.scope)}</strong><span class="tag ${/原创/.test(c.kind) ? "green" : "gold"}">${U.esc(c.kind)}</span></div>
        <p class="fx-cov-detail">${U.esc(c.detail)}</p>
      </div>`).join("");
    const takedown = (S.takedown || []).map((t) => `<li>${U.esc(t)}</li>`).join("");
    const refs = S.officialRefs.map((r) => `<li><a href="${U.esc(r.url)}" target="_blank" rel="noopener">${U.esc(r.what)}</a><span class="tiny faint">${U.esc(r.url)}</span></li>`).join("");

    return { html: `<div class="page fx-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">来源 · ${U.esc(S.updated)}</p>
          <h1 class="page-title">来源与版权</h1>
          <p class="page-sub">这个站是免费公益的，但公益不等于没有版权。这一页说清楚每层数据从哪来、许可是什么、以及哪些东西我们刻意不放。</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/exam/rules">回考试信息</a></div>
      </div>

      <section class="panel fx-sec">
        <div class="section-title">立场</div>
        <ul class="fx-stance">${S.stance.map((x) => `<li>${rich(x)}</li>`).join("")}</ul>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">站内放了什么、没放什么</div>
        <p class="small muted">一张表说完：哪类内容是谁写的、是不是官方文本、能不能下载。这一页和仓库内容必须对得上。</p>
        <div class="fx-cov-grid">${cover}</div>
      </section>

      <section class="panel fx-sec fx-right-sec">
        <div class="section-title">权利人请看这里</div>
        <p class="small muted">本站不主张"非商业就算合理使用"。回忆版题面逐字录入这件事本身就站在灰色地带，所以我们不辩解、只处理。</p>
        <ol class="fx-stance fx-takedown">${takedown}</ol>
        <p class="tiny faint">反馈入口在<a href="#/settings">设置页</a>底部，通过仓库 GitHub Issues 提交。公开页面不展示个人邮箱；请写清卷次和位置。</p>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">第三方数据源与许可</div>
        <div class="fx-src-grid">${ext}</div>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">本项目自建的部分</div>
        <div class="fx-src-grid">${self}</div>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">官方出处</div>
        <ul class="fx-refs">${refs}</ul>
      </section>

      <section class="panel fx-sec">
        <div class="section-title">隐私</div>
        <ul class="fx-stance">${S.privacy.map((x) => `<li>${U.esc(x)}</li>`).join("")}</ul>
      </section>
    </div>` };
  }

  App.views.examRules = rulesHTML;
  App.views.examSources = sourcesHTML;
})();
