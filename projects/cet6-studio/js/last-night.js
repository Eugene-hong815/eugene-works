/* 考前一晚与明日考场
   #/last-night —— 流程层，不管知识。渲染 data/last-night.js，页面里不写死规则文本。
   设计约束（沿用 docs/visual-audit-2026-12.md）：不加英文 eyebrow、不做同构卡片阵、
   时间轴用有主次的轨道；灰度与黑白打印下必须仍可区分。 */
App.views = App.views || {};

(function () {
  const U = App.util;

  function data() { return window.CET6_LAST_NIGHT || null; }

  const LV = {
    official: ["官方", "green"],
    semi: ["考试院 / 高校通知", "gold"],
    derived: ["据往年推算", "plain"],
    byVenue: ["以准考证为准", "danger"]
  };

  function chip(level) {
    const L = LV[level] || [level, "plain"];
    return `<span class="tag ${L[1]}">${U.esc(L[0])}</span>`;
  }

  function rich(text) {
    return U.esc(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  /* 打铃节点里真正会卡住人的三个：迟到线、收答题卡 1、连块开始 */
  const KEY = { "15:00": 1, "16:10": 1, "16:15": 1 };

  function sourceList(D) {
    const seen = [];
    const push = (u) => { if (u && seen.indexOf(u) < 0) seen.push(u); };
    (D.timeline || []).forEach((t) => push(t.source));
    (D.redlines || []).forEach((t) => push(t.source));
    (D.pack.need || []).forEach((t) => push(t.source));
    push(D.after.noPaper.source);
    push(D.after.when.source);
    push(D.after.scale.source);
    push(D.dateCorrection.source);
    return seen;
  }

  function shortName(u) {
    const m = /^https?:\/\/([^/]+)/.exec(u);
    const host = m ? m[1].replace(/^www\./, "") : u;
    const MAP = {
      "cet.neea.edu.cn": "中国教育考试网 · CET 官网",
      "shmeea.edu.cn": "上海市教育考试院",
      "neau.edu.cn": "东北农业大学教务处",
      "nwu.edu.cn": "西北大学教务处",
      "jw.dhu.edu.cn": "东华大学教务处",
      "tpxy.usts.edu.cn": "四川科技职业学院",
      "sn.sicnu.edu.cn": "四川师范大学",
      "teach.ustc.edu.cn": "中国科学技术大学",
      "m.sohu.com": "省级考试院通知转载"
    };
    return MAP[host] || host;
  }

  function tonightCol(items, kind) {
    return items.filter((t) => t.kind === kind).map((t) => `<li class="ln-${kind}">
        <p class="ln-t">${U.esc(t.text)}</p>
        ${t.why ? `<p class="ln-why">${U.esc(t.why)}</p>` : ""}
      </li>`).join("");
  }

  function view() {
    const D = data();
    if (!D) {
      return { html: `<div class="page ln-page"><div class="empty panel"><p>考前流程数据没加载出来，刷新一次试试。</p></div></div>` };
    }
    const srcs = sourceList(D);

    /* 十行里八行都是「考试院 / 高校通知」，逐行重复等于没标。
       只标例外，默认口径写在引导句里。 */
    const timeline = D.timeline.map((t) => `<li class="ln-stop${KEY[t.at] ? " is-key" : ""}">
        <span class="ln-at">${U.esc(t.at)}</span>
        <div class="ln-body">
          <p class="ln-do">${U.esc(t.do)}${t.level === "semi" ? "" : chip(t.level)}</p>
          <p class="ln-note">${U.esc(t.note)}</p>
        </div>
      </li>`).join("");

    const redlines = D.redlines.map((r) => `<li>
        <p class="ln-t">${U.esc(r.text)}${chip(r.level)}</p>
        <p class="ln-why">${U.esc(r.why)}${r.source ? ` <a class="ln-src" href="${U.esc(r.source)}" target="_blank" rel="noopener">出处</a>` : ""}</p>
      </li>`).join("");

    const need = D.pack.need.map((n) => `<li>
        <strong>${U.esc(n.text)}</strong>${chip(n.level)}
        <p class="ln-why">${U.esc(n.note || "")}${n.source ? ` <a class="ln-src" href="${U.esc(n.source)}" target="_blank" rel="noopener">出处</a>` : ""}</p>
      </li>`).join("");

    const forbid = D.pack.forbid.map((f) => `<li>${U.esc(f)}</li>`).join("");
    const traps = D.pack.traps.map((t) => `<li>
        <p class="ln-t">${U.esc(t.text)}</p>
        <p class="ln-why">${U.esc(t.fix)}</p>
      </li>`).join("");

    const srcLinks = srcs.map((u) => `<li><a href="${U.esc(u)}" target="_blank" rel="noopener">${U.esc(shortName(u))}</a></li>`).join("");

    return { html: `<div class="page ln-page">
      <div class="page-head">
        <div>
          <h1 class="page-title">考前一晚 · 明日考场</h1>
          <p class="page-sub">这一页不管知识，只管别把分丢在会做以外的地方。目标场次 ${U.esc(App.examLabel())}（周${U.esc(App.examWeekday())}）下午场。分三种口径标：<strong>官方原文</strong>、<strong>考试院与高校通知</strong>、<strong>各考点不同</strong>——最后一种本站不给具体值，只告诉你去哪查。</p>
        </div>
        <div class="head-actions">
          <button class="btn sm soft" data-action="ln-print">${U.icon("printer")} 打印 / 存 PDF</button>
          <a class="btn sm ghost" href="#/exam/rules">分值与规则原文</a>
        </div>
      </div>

      <div class="ln-datefix panel">
        <span class="ln-datefix-k">先纠一个最容易记错的</span>
        <p>${rich(D.dateCorrection.text)} ${chip(D.dateCorrection.level)}<a class="ln-src" href="${U.esc(D.dateCorrection.source)}" target="_blank" rel="noopener">官方公告</a></p>
      </div>

      <section class="panel ln-sec">
        <div class="section-title">今晚做这五件</div>
        <p class="ln-lead">共同点：全是收网，不是撒网。今晚不该再碰没学过的东西。</p>
        <ol class="ln-dos">${tonightCol(D.tonight, "do")}</ol>
      </section>

      <section class="panel ln-sec ln-notsec">
        <div class="section-title">今晚别做</div>
        <ul class="ln-donts">${tonightCol(D.tonight, "dont")}</ul>
        <div class="ln-rescue">
          <div class="section-sub">睡不着 / 睡过头的兜底</div>
          <ul class="ln-rescues">${tonightCol(D.tonight, "rescue")}</ul>
        </div>
        <p class="tiny faint">以上依据是「睡眠参与记忆巩固」这一类研究在国内科普渠道的转述，我们没能回溯到原始论文，所以只给方向、不引用具体百分比。</p>
      </section>

      <section class="panel ln-sec">
        <div class="section-title">明天下午的打铃节点</div>
        <p class="ln-lead">带 ★ 的三行是真正会丢分的地方：15:00 之后进不来，16:10 收答题卡 1 不留誊涂时间，16:15 起阅读和翻译是同一个 70 分钟块。没标口径的节点取自各校考务通知的一致表述；标「以准考证为准」的两项各考点确实不同。</p>
        <ol class="ln-rail">${timeline}</ol>
      </section>

      <section class="panel ln-sec ln-red">
        <div class="section-title">这几条会直接让成绩无效</div>
        <ul class="ln-reds">${redlines}</ul>
      </section>

      <section class="panel ln-sec">
        <div class="section-title">带什么</div>
        <div class="ln-pack">
          <div class="ln-pack-col">
            <div class="section-sub">必带</div>
            <ul class="ln-need">${need}</ul>
          </div>
          <div class="ln-pack-col">
            <div class="section-sub">禁带</div>
            <ul class="ln-forbid">${forbid}</ul>
            <p class="tiny faint">${U.esc(D.pack.forbiddenNote)}</p>
            <div class="section-sub">三个坑</div>
            <ul class="ln-traps">${traps}</ul>
          </div>
        </div>
      </section>

      <section class="panel ln-sec">
        <div class="section-title">考完之后</div>
        <ul class="ln-after">
          <li>${chip(D.after.noPaper.level)}<span>${U.esc(D.after.noPaper.text)} <a class="ln-src" href="${U.esc(D.after.noPaper.source)}" target="_blank" rel="noopener">原文</a></span></li>
          <li>${chip(D.after.when.level)}<span>${U.esc(D.after.when.text)}</span></li>
          <li>${chip(D.after.where.level)}<span>${U.esc(D.after.where.text)}</span></li>
          <li>${chip(D.after.scale.level)}<span>${U.esc(D.after.scale.text)} <a class="ln-src" href="${U.esc(D.after.scale.source)}" target="_blank" rel="noopener">分数解释</a></span></li>
        </ul>
        <a class="btn sm ghost" href="#/exam">明天考完来估分 →</a>
      </section>

      <section class="panel ln-sec ln-srclink">
        <div class="section-title">本页出处</div>
        <p class="tiny faint">核对时间 ${U.esc(D.updated)}。考场细节以准考证与本校教务处通知为准——同一件事不同考点的入场时间和听力频点确实不一样。</p>
        <ul class="ln-srcs">${srcLinks}</ul>
      </section>
    </div>` };
  }

  App.actions = App.actions || {};
  App.actions["ln-print"] = function () { window.print(); };
  App.views.lastNight = view;
})();
