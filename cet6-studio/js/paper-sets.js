/* 真题卷接入层
 *
 * 会话机（js/reading-drill.js）每次都是现读 window.CET6_READING_* 全局，
 * 所以接真题不需要改它：把一套真题换成同样的形状、临时顶掉那三个全局即可。
 * 真题数据按需加载，不进首屏——站内首屏本来就已经 3.8MB，13 套卷子不能白占。
 */
App.paperSets = (function () {
  const U = App.util;
  const KEY = "cet6.paperSource";
  let installed = null;   // {cloze, match, quiz, id}
  let pending = null;

  function index() { return window.CET6_PAPER_INDEX || []; }

  function current() { return installed ? installed.id : "original"; }

  function script(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("取不到 " + src));
      document.head.appendChild(s);
    });
  }

  /* 一套卷子按节顶掉全局：这套没有的那一节保留站内原创语料，
     绝不能把 null 塞进 CET6_READING_*——会话机会当场拿空数据开局。
     原对象留在 installed.backup 里，restore 时逐节放回。 */
  const SECTIONS = [["cloze", "CET6_READING_CLOZE"], ["match", "CET6_READING_MATCH"], ["quiz", "CET6_READING_QUIZ"]];

  function install(set) {
    if (!installed) {
      const backup = {};
      SECTIONS.forEach(([, g]) => { backup[g] = window[g]; });
      installed = { backup: backup, applied: [] };
    }
    SECTIONS.forEach(([key, g]) => {
      if (set[key]) { window[g] = set[key]; installed.applied.push(g); }
    });
    installed.id = set.id;
    installed.set = set;
    try { App.store.state.settings.paperSource = set.id; App.store.save(); } catch (e) {}
    return set;
  }

  function restore() {
    if (!installed) return;
    const b = installed.backup;
    SECTIONS.forEach(([, g]) => { window[g] = b[g]; });
    installed = null;
    undoInject("essay");
    undoInject("trans");
    try { App.store.state.settings.paperSource = "original"; App.store.save(); } catch (e) {}
  }

  function load(id, opts) {
    if (pending) return pending;
    pending = script("data/paper-sets/" + encodeURIComponent(id) + ".js")
      .then(() => {
        const set = window.CET6_PAPER_SET;
        window.CET6_PAPER_SET = null;
        if (!set) throw new Error("取不到这套卷子");
        if (set.readingReady && !(set.cloze || set.match || set.quiz)) {
          throw new Error("这套卷子标了阅读可用但三节全空");
        }
        pending = null;
        /* 作文/翻译只要题面：install 会把阅读全局顶掉并记下 paperSource，
           学生只是打开了作文页，不该连带换掉阅读语料。 */
        return (opts && opts.install === false) ? set : install(set);
      })
      .catch((e) => { pending = null; throw e; });
    return pending;
  }

  /* 只有阅读校验通过的套能进阅读会话机；仅作文翻译的套必须被挡在外面。 */
  function pickRandom(readingOnly) {
    const ix = index().filter((x) => (readingOnly ? x.reading !== false : true));
    if (!ix.length) return null;
    return ix[Math.floor(Math.random() * ix.length)].id;
  }

  /* 切到真题：随机一场；再点一次换一场。 */
  function useRandom() {
    if (installed) return load(pickRandom(true));
    const saved = (App.store.state.settings || {}).paperSource;
    const id = saved && saved !== "original" ? saved : pickRandom(true);
    return id ? load(id) : Promise.reject(new Error("还没有可用的真题卷"));
  }

  /* ── 作文 / 翻译：把一套真题就地注进各自模块的数据 ──────────────
     两个模块在加载期把全局存进了 const 别名（essay.js:10 的 E、
     translation.js:14 的 T），换掉 window.* 对它们无效；
     但同一个对象上改数组内容，两边调用期都看得见。 */
  let injected = { essay: null, trans: null };

  function essayPromptFor(set) {
    return {
      id: "real-" + set.id,
      yearLabel: set.sitting.replace("-", ".") + " · 真题第" + set.set + "套",
      promptCn: "真题原题：题干即下方英文 Directions，考卷上同为英文，本站不另编中文题干。",
      promptEn: set.writing,
      type: "真题写作",
      typeLabel: "真题原题",
      topic: "technology",
      note: set.id + " 真题原题，Directions 全文照录。"
    };
  }

  /* 真题自带的达标范文，按 models 段的 essay 块形状挂上，
     限时写作交卷后 modelForPrompt 就能取到。 */
  function essayModelBlock(set) {
    const m = set.model || {};
    if (!m.en || m.en.length < 200) return null;
    return {
      type: "essay",
      title: "真题达标范文 · " + set.sitting.replace("-", ".") + " 第" + set.set + "套",
      promptId: "real-" + set.id,
      collapsible: false,
      paragraphs: [{
        en: m.en,
        zh: m.cn || "",
        note: "答案解析给出的达标范文" + (m.words ? "，卷面标注 " + m.words + " 词" : "") +
          "。写作是生产性任务，无唯一标准答案。"
      }],
      takeaways: []
    };
  }

  function transPassageFor(set) {
    const m = set.model || {};
    return {
      id: "real-" + set.id,
      title: set.sitting.replace("-", ".") + " 真题 · 第" + set.set + "套",
      topic: "society",
      source: {
        type: "真题",
        label: set.id + " 真题原题",
        verified: true,
        note: "中文原文与整篇英文参考译文均取自真题与答案解析，未改写。"
      },
      cn: set.translation,
      en: m.transRef || "",
      sentences: [],
      takeaways: []
    };
  }

  function injectFor(kind, set) {
    if (kind === "essay") {
      const E = window.CET6_ESSAY;
      if (!E) throw new Error("作文数据没加载");
      if (!injected.essay) injected.essay = { ref: E.prompts };
      E.prompts = [essayPromptFor(set)].concat(injected.essay.ref || []);
      injected.essay.now = "real-" + set.id;
      injected.essay.setId = set.id;
      const ms = (E.sections || []).find((s) => s.id === "models");
      if (ms && !injected.essay.models) {
        injected.essay.models = ms.blocks;
        const blk = essayModelBlock(set);
        ms.blocks = blk ? [blk].concat(ms.blocks) : ms.blocks;
      }
      return injected.essay.now;
    }
    const T = window.CET6_TRANSLATION;
    if (!T) throw new Error("翻译数据没加载");
    if (!injected.trans) injected.trans = { ref: T.passages };
    T.passages = [transPassageFor(set)].concat(injected.trans.ref || []);
    injected.trans.now = "real-" + set.id;
    injected.trans.setId = set.id;
    return injected.trans.now;
  }

  function undoInject(kind) {
    if (kind === "essay" && injected.essay) {
      if (window.CET6_ESSAY) {
        window.CET6_ESSAY.prompts = injected.essay.ref;
        if (injected.essay.models) {
          const ms = (window.CET6_ESSAY.sections || []).find((s) => s.id === "models");
          if (ms) ms.blocks = injected.essay.models;
        }
      }
      injected.essay = null;
    }
    if (kind === "trans" && injected.trans) {
      if (window.CET6_TRANSLATION) window.CET6_TRANSLATION.passages = injected.trans.ref;
      injected.trans = null;
    }
  }

  /* 进作文/翻译页时随机一场真题：加载卷子 → 注入 → 返回该题 id。
     阅读语料不跟着换，只有阅读页的入口才装全局。 */
  function useRandomFor(kind) {
    const id = pickRandom(false);
    if (!id) return Promise.reject(new Error("还没有可用的真题卷"));
    return load(id, { install: false }).then((set) => injectFor(kind, set));
  }

  App.actions = App.actions || {};
  App.actions["paper-use"] = (el) => {
    const id = el && el.dataset ? el.dataset.id : null;
    const job = id ? load(id) : useRandom();
    Promise.resolve(job).then(() => {
      App.toast("已切到真题卷 " + current());
      App.render();
    }).catch((e) => { App.toast(e.message || "真题卷加载失败"); });
  };
  App.actions["paper-original"] = () => {
    restore();
    App.toast("已切回原创仿写语料");
    App.render();
  };

  /* 换一道真题：作文 / 翻译各自随机一场 */

  App.actions["paper-reshuffle"] = (el) => {
    const kind = (el && el.dataset && el.dataset.kind) || "essay";
    useRandomFor(kind).then(() => {
      App.toast("已换到 " + current());
      App.render();
    }).catch((e) => App.toast(e.message || "真题加载失败"));
  };
  App.actions["paper-drop"] = (el) => {
    const kind = (el && el.dataset && el.dataset.kind) || "essay";
    undoInject(kind);
    App.toast("已回到站内自编题");
    App.render();
  };

  /* 视图用的横幅：显示当前注入的真题卷，给「换一道 / 回到自编」两个动作 */
  /* 某一节现在到底是真题还是站内原创。装了真题卷但那节缺答案时，
     全局保留的是站内原创语料——必须如实告诉学生，不能让他以为在做这套真题。 */
  function sectionOrigin(kind) {
    if (!installed) return "original";
    const g = { cloze: "CET6_READING_CLOZE", match: "CET6_READING_MATCH", quiz: "CET6_READING_QUIZ" }[kind];
    return g && installed.applied.indexOf(g) >= 0 ? "real" : "site";
  }

  function bannerHTML(kind, label) {
    const cur = injected[kind] && injected[kind].now;
    const n = index().length;
    if (!cur) {
      return `<div class="paper-banner" data-paper-banner>
        <div class="pb-copy"><strong>${U.esc(label)}</strong>
          <span>站内已收 ${n} 套历年考生回忆版的作文题干与翻译段落</span></div>
        <button class="btn sm primary" data-action="paper-reshuffle" data-kind="${kind}">随机来一道真题</button>
      </div>`;
    }
    return `<div class="paper-banner is-on" data-paper-banner>
      <div class="pb-copy"><strong>${U.esc(label)}</strong>
        <span>当前是 ${U.esc((injected[kind] && injected[kind].setId) || current())} 的真题原题</span></div>
      <div class="row">
        <button class="btn sm soft" data-action="paper-reshuffle" data-kind="${kind}">换一道</button>
        <button class="btn sm ghost" data-action="paper-drop" data-kind="${kind}">回到自编题</button>
      </div>
    </div>`;
  }

  return {
    index, current, load, install, restore, useRandom, pickRandom,
    installed: () => !!installed,
    useRandomFor, injectFor, undoInject, essayPromptFor, transPassageFor, sectionOrigin,
    bannerHTML,
    injected: () => ({ essay: injected.essay && injected.essay.now, trans: injected.trans && injected.trans.now })
  };
})();
