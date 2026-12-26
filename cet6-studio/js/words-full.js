/* 六级全词：完整词表检索，不进入精讲/SRS */
(function () {
  const U = App.util;
  const S = App.store;
  const WORDS = window.CET6_FULL_WORDS || [];
  const META = window.CET6_FULL_WORDS_META || {};
  const OVERLAY = window.CET6_FULL_OVERLAY || {};
  const OVERLAY_COUNT = Object.keys(OVERLAY).length;
  /* 非核心词的主释义复核层：多来源按词性归组、去重后只留常用义（scripts/build_word_gloss_review.js）。
     核心词书与 overlay 已有人工释义，优先级见下面的 glossOf。 */
  const REVIEW = window.CET6_GLOSS_REVIEW || {};
  const EXAM = window.CET6_FULL_EXAM || {};
  /* 计数口径和筛选走同一条路：只算词表里真能筛出来的词，避免 chip 数字与结果数差一个 */
  const EXAM_COUNT = WORDS.filter((row) => Number(EXAM[String(row[0]).toLowerCase()]) > 0).length;
  const REL = window.CET6_WORD_RELATIONS || {};
  const REL_COUNT = Object.keys(REL).length;
  /* 核心词书补全层：只给原先没有例句 / 用法 / 关系数据的核心词补料。
     已有精讲层、用法层、关系层优先，这里只填缺口，不覆盖原数据。 */
  const DEEP = window.CET6_CORE_DEEP || {};
  const DEEP_COUNT = Object.keys(DEEP).length;
  function deepOf(word) {
    const d = DEEP[String(word || "").toLowerCase()];
    return d && typeof d === "object" ? d : null;
  }
  const CN_OF = new Map(WORDS.map((row) => [String(row[0]).toLowerCase(), String(row[2] || "")]));
  const BAND_OF = new Map(WORDS.map((row) => [String(row[0]).toLowerCase(), String(row[3] || "zero")]));
  /* 核心词书 2742 词：其中 431 个不在 3991 全词里。收词、释义、发音要能查到这里。 */
  const CORE = (window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words) || [];
  const CORE_BY = new Map(CORE.map((row) => [String(row[0]).toLowerCase(), row]));
  function rowOf(word) {
    const key = String(word || "").toLowerCase();
    return WORDS.find((r) => String(r[0]).toLowerCase() === key) || CORE_BY.get(key) || null;
  }


  /* 官方四六级词表的归属：c4 = 四级基础（四级词表里也有），c6 = 六级新增，out = 六级表外。
     数据由 scripts/build_cet_level.py 生成，词表本体与本站同一个上游仓库。 */
  const CET_LEVEL = window.CET6_CET_LEVEL || {};
  function cetLevel(word) { return CET_LEVEL[String(word || "").toLowerCase()] || ""; }
  const CET_LABEL = { c4: "四级基础", c6: "六级新增", out: "六级表外" };
  const CET_COUNT = { c4: 0, c6: 0, out: 0 };
  Object.keys(CET_LEVEL).forEach((w) => { const v = CET_LEVEL[w]; if (CET_COUNT[v] !== undefined) CET_COUNT[v] += 1; });

  /* 英/美音标：ipa-dict（MIT），由 scripts/build_word_ipa.py 生成，只留本站词表里的词。
     数据缺一个口音就只显示另一个；整条都没有时不渲染这一行。 */
  const IPA = window.CET6_WORD_IPA || {};
  function ipaOf(word) {
    const r = IPA[String(word || "").toLowerCase()];
    return Array.isArray(r) ? r : null;
  }
  function ipaLine(word, compact) {
    const r = ipaOf(word);
    if (!r) return "";
    const uk = r[0] || "", us = r[1] || "";
    if (!uk && !us) return "";
    const parts = [];
    if (uk) parts.push(`<span class="ipa-item"><i>英</i>${U.esc(uk)}</span>`);
    if (us) parts.push(`<span class="ipa-item"><i>美</i>${U.esc(us)}</span>`);
    return `<span class="ipa-line${compact ? " compact" : ""}">${parts.join("")}</span>`;
  }

  /* 把例句里的目标词换成可点的空位（复用 .cloze / reveal-cloze），用于主动回忆 */
  function clozeExample(text, word) {
    const safe = U.esc(text);
    if (!word) return safe;
    const pattern = new RegExp(`(${String(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*)`, "gi");
    return safe.replace(pattern, (m) => `<button class="cloze" data-action="reveal-cloze" data-answer="${m}" aria-label="揭示答案">点击揭示</button>`);
  }

  function examHits(word) {
    return Number(EXAM[String(word).toLowerCase()]) || 0;
  }

  /* 六级真题频度：本项目自己对历年六级真题文本做的词频统计，
     语料与阈值口径全部写在 data/words-cet-freq.js 的 META 里（由 scripts/build_cet_frequency.py 生成，
     频度统计在本地跑，只留计数）。
     它回答「这个词在六级卷里出现得多不多」，和 FrequencyWords 那条「在通用英语里常不常见」
     是两件事（eliminate 通用中频、卷面上并不多；environment 两边都高），所以两栏并列，不合并。
     一批考卷指令词（question / section / choice…）的高频来自 Directions 与题干，不给档。 */
  const CFREQ = window.CET6_CET_FREQ || {};
  const CTIER = window.CET6_CET_TIER || {};
  const CFM = window.CET6_CET_FREQ_META || {};
  /* 语料口径由数据层给，文案不自己写死数字——换语料、换套数时不会出现"页面说 35 套、数据是 52 套"这种漂移 */
  const CORPUS = {
    label: CFM.corpusLabel || "这批六级真题",
    sets: Number(CFM.sets) || 0,
    hotSets: Number(CFM.hotSets) || 0,
    oftenSets: Number(CFM.oftenSets) || 0
  };
  App.examCorpus = CORPUS;
  App.examUngradedCount = (CFM.ungraded || []).length;
  App.wordIpaOf = ipaOf;
  const TIER_LABEL = { hot: "频考", often: "常考", seen: "偶考", meta: "不评级" };
  const TIER_ORDER = ["hot", "often", "seen"];
  const TIER_SET = CFM.ungraded || [];
  const TIER_COUNT = (() => {
    const c = { hot: 0, often: 0, seen: 0 };
    Object.keys(CTIER).forEach((w) => { if (c[CTIER[w]] !== undefined) c[CTIER[w]] += 1; });
    return c;
  })();
  function examFreq(word) {
    const r = CFREQ[String(word || "").toLowerCase()];
    return r ? [r[0], r[1], r[2]] : null;
  }
  function examTier(word) {
    const key = String(word || "").toLowerCase();
    if (CTIER[key]) return CTIER[key];
    return TIER_SET.indexOf(key) >= 0 ? "meta" : "";
  }

  /* ---------- 一键收进「我的生词」 ---------- */
  function inCustom(word) {
    const key = String(word || "").toLowerCase();
    return (S.state.customWords || []).some((w) => String(w.word).toLowerCase() === key);
  }

  /* 线下精讲词不在 customWords 里但已在 App.words，addCustomWord 会拒收，
     所以先给一条说得过去的回执，而不是那句"词库里已有这个词"。 */
  function inOffline(word) {
    const key = String(word || "").toLowerCase();
    return (App.words || []).some((w) => String(w.word).toLowerCase() === key) && !inCustom(key);
  }

  function collectWord(word, from) {
    const key = String(word || "").toLowerCase().trim();
    if (!key) return false;
    if (inCustom(key)) { U.toast("「" + key + "」已经在生词本里"); return false; }
    if (inOffline(key)) { U.toast("「" + key + "」是线下精讲词，去「线下整理」背它"); return false; }
    const row = rowOf(key);
    const ov = overlay(key);
    const res = S.addCustomWord({
      word: key,
      pos: row ? String(row[1] || "") : "",
      cn: (ov && ov.cn) || (row ? String(row[2] || "") : ""),
      example: ov ? ov.ex : "",
      exampleCn: ov ? ov.exCn : "",
      tags: ["六级全词"],
      note: "从" + (from || "六级全词") + "收进来 · " + (BAND_LABEL[row ? row[3] : ""] || "未收录")
    });
    if (!res.ok) { U.toast(res.msg); return false; }
    App.rebuildWords();
    U.toast("已收进「我的生词」");
    App.render();
    return true;
  }

  /* 静默收词：每日记忆判「模糊 / 不认识」、刷词标「没听出来」时用。
     不重绘当前页（会打断这一组），只写存储 + 重建词索引；已在生词本里的不重复加，
     线下精讲词按原规则不去抢（它们本来就在词库里）。 */
  function collectWordSilent(word, from) {
    const key = String(word || "").toLowerCase().trim();
    if (!key || inCustom(key)) return false;
    if (inOffline(key)) return false;
    const row = rowOf(key);
    const ov = overlay(key);
    const res = S.addCustomWord({
      word: key,
      pos: row ? String(row[1] || "") : "",
      cn: (ov && ov.cn) || (row ? String(row[2] || "") : ""),
      example: ov ? ov.ex : "",
      exampleCn: ov ? ov.exCn : "",
      tags: ["六级全词"],
      note: "从" + (from || "每日记忆") + "自动收进来 · " + (BAND_LABEL[row ? row[3] : ""] || "未收录")
    });
    if (!res.ok) return false;
    App.rebuildWords();
    return true;
  }
  App.autoCollect = collectWordSilent;

  /* 英 / 美两颗发音按钮：点哪颗就用哪种口音读，并把该口音记成全局默认，
     之后"显示释义自动读音""朗读例句""地图和列表里的听"都跟着走。 */
  function accentBtns(word) {
    const a = S.state.settings.accent === "uk" ? "uk" : "us";
    const one = (k, label) => `<button class="accent-btn${a === k ? " is-on" : ""}" type="button" data-action="fs-accent" data-accent="${k}" aria-label="用${label}读 ${U.esc(word)}">${label}</button>`;
    return `<span class="accent-pair" role="group" aria-label="选择口音" title="点一下用该口音读这个词，并记为默认口音">${one("uk", "英")}${one("us", "美")}</span>`;
  }

  App.actions["fs-accent"] = (el) => {
    const a = el && el.dataset && el.dataset.accent === "uk" ? "uk" : "us";
    const s = App.fullStudy;
    S.setSetting("accent", a);
    App.render();
    if (!s) return;
    const row = s.queue[s.browse == null ? s.index : s.browse];
    if (!row) return;
    const btn = document.querySelector('.full-study-audio .accent-btn[data-accent="' + a + '"]');
    s.spoke = App.audio.say(row[0], a, btn);
  };


  function collectPill(word, from, cls) {
    const done = inCustom(word);
    /* Phase 3 · refine：文字前补一个书签图标，CSS 才能在桌面把它收成 28×28 图标按钮
       （01 §5.5 / 02 §5.3 的 76px 右列只在图标化后成立）。aria-label 已带完整语义。 */
    return `<button class="${cls || "collect-pill"}${done ? " is-done" : ""}" type="button" data-action="collect-word" data-w="${U.esc(word)}" data-from="${U.esc(from || "")}" aria-label="${done ? "已收 " + U.esc(word) : "收进生词 " + U.esc(word)}">${U.icon("book")}<span>${done ? "已收" : "收进生词"}</span></button>`;
  }

  App.actions["seed-custom"] = (el) => {
    const w = String((el && el.dataset.w) || "").toLowerCase();
    if (!w) return;
    App.customSeed = w;
    location.hash = "#/words/custom";
  };

  App.actions["collect-word"] = (el) => {
    if (!el || !el.dataset) return;
    collectWord(el.dataset.w, el.dataset.from || "六级全词");
  };

  /* 由词表自身派生的同族词：剥掉常见派生后缀得到词干，只有词干本身也在词表里才成组。 */
  const SUFFIXES = ["ements", "ations", "ments", "ness", "ities", "tion", "sion", "ment", "ance", "ence", "ant", "ent", "ing", "ies", "ied", "ize", "ise", "ate", "ive", "ous", "ful", "less", "ly", "al", "ic", "er", "or", "ed", "s"];
  const FAMILY_INDEX = (() => {
    const byLower = new Map(WORDS.map((row) => [String(row[0]).toLowerCase(), row[0]]));
    const groups = new Map();
    byLower.forEach((original, lower) => {
      for (const suffix of SUFFIXES) {
        if (!lower.endsWith(suffix) || lower.length - suffix.length < 4) continue;
        const stem = lower.slice(0, lower.length - suffix.length);
        const head = byLower.get(stem);
        if (!head || head === original) continue;
        if (!groups.has(stem)) groups.set(stem, [head]);
        const list = groups.get(stem);
        if (list.indexOf(original) < 0) list.push(original);
        break;
      }
    });
    const byWord = new Map();
    groups.forEach((list) => {
      if (list.length < 2) return;
      list.forEach((word) => {
        byWord.set(String(word).toLowerCase(), list.filter((x) => x !== word).slice(0, 4));
      });
    });
    return byWord;
  })();

  function familyOf(word) {
    return FAMILY_INDEX.get(String(word).toLowerCase()) || [];
  }

  function overlay(word) {
    const row = OVERLAY[String(word).toLowerCase()];
    if (!Array.isArray(row) || row.length < 3) return null;
    return { cn: String(row[0] || ""), ex: String(row[1] || ""), exCn: String(row[2] || "") };
  }

  /* 主释义优先级：精讲复核 > 非核心复核层 > 核心词书原释义 > 词表原释义。
     核心词书自带的常用义（如 strand 的「使滞留／使搁浅」）比全词表拼接的义项干净，
     放在词表原释义之前，避免 3991 全词把多个来源的同一条义重复拼进背词卡。 */
  function glossOf(word, fallback) {
    const key = String(word || "").toLowerCase();
    const ov = overlay(key);
    if (ov && ov.cn) return ov.cn;
    if (REVIEW[key]) return REVIEW[key];
    const core = CORE_BY.get(key);
    if (core && core[2]) return core[2];
    return fallback;
  }

  /* 卡片下方的明细区：词频、例句、同义 / 近义 / 派生 / 反义。
     只在显示释义之后出现；哪一栏没有数据就整行不渲染，不留空标签。 */
  const REL_LABEL = { syn: "同义", near: "近义", drv: "派生", ant: "反义" };
  const BAND_SHORT = { high: "高", mid: "中", low: "低", zero: "未" };

  function relChips(list, clickable, compact) {
    return list.map((w) => {
      const cn = CN_OF.get(w) || "";
      const band = BAND_OF.get(w) || "zero";
      const bandText = compact ? (BAND_SHORT[band] || "未") : (BAND_LABEL[band] || "未收录");
      const inner = `<b>${U.esc(w)}</b>${cn && !compact ? `<i>${U.esc(cn.length > 14 ? cn.slice(0, 14) + "…" : cn)}</i>` : ""}`
        + `<span class="rel-band band-${band}">${bandText}</span>`;
      return clickable
        ? `<button class="rel-chip" data-action="fs-lookup" data-w="${U.esc(w)}" title="${U.esc(w + " " + cn)} · 在六级全词里查">${inner}</button>`
        : `<span class="rel-chip is-static" title="${U.esc(w + " " + cn)}">${inner}</span>`;
    }).join("");
  }

  function relRow(label, body, cls) {
    return `<div class="fs-detail-row${cls ? " " + cls : ""}"><span class="fs-detail-label">${label}</span><div class="fs-detail-body">${body}</div></div>`;
  }

  /* 自动用法层（data/word-usage.js）：固定搭配 + 一句考点，覆盖高频/中频词。
     没有这一层数据的词整行不渲染，不留空标签。 */
  const WORD_USAGE = window.CET6_WORD_USAGE || {};
  function usageData(key) {
    const u = WORD_USAGE[key];
    const deep = deepOf(key);
    if (!u) {
      if (deep && ((deep.use && deep.use.length) || deep.tip)) {
        return {
          cols: Array.isArray(deep.use) ? deep.use.filter((p) => Array.isArray(p) && p[0]) : [],
          tip: String(deep.tip || "")
        };
      }
      return null;
    }
    const cols = Array.isArray(u.c) ? u.c.filter((p) => Array.isArray(p) && p[0]) : [];
    const tip = String(u.t || "");
    if (!cols.length && !tip) {
      if (deep && ((deep.use && deep.use.length) || deep.tip)) {
        return {
          cols: Array.isArray(deep.use) ? deep.use.filter((p) => Array.isArray(p) && p[0]) : [],
          tip: String(deep.tip || "")
        };
      }
      return null;
    }
    return { cols, tip };
  }
  function autoUsageRow(key) {
    const u = usageData(key);
    if (!u) return "";
    const chips = u.cols.map(([en, cn]) => `<span class="chip use-chip"><span class="en">${U.esc(en)}</span>${cn ? ` · ${U.esc(cn)}` : ""}</span>`).join("");
    return relRow("用法",
      `<div class="chips use-chips">${chips}</div>`
      + (u.tip ? `<div class="fs-use-tip">${U.esc(u.tip)}</div>` : ""), "fs-row-use");
  }

  /* 词汇工坊：这个词在站内材料里真实出现过的句子。索引只存「引用 + 指纹」，
     解析不到或指纹不符的条目由 App.wordSentences 丢掉，所以这里只渲染拿得到的；
     一条都拿不到就整行不出现，不留空面板。 */
  function sentenceRow(key, compact, clickable) {
    const list = App.wordSentences ? App.wordSentences.forWord(key) : [];
    if (!list.length) return "";
    const shown = compact ? list.slice(0, 1) : list.slice(0, 3);
    const items = shown.map((s) => `<div class="ws-item">`
      + `<div class="ws-en">${U.highlight(s.en, s.matched || key)}</div>`
      + (s.cn ? `<div class="ws-cn">${U.esc(s.cn)}</div>` : "")
      + `<div class="ws-meta"><span class="ws-tag ws-${s.kind.toLowerCase()}">${U.esc(s.label)}</span>`
      + (clickable && s.play ? `<button class="btn sm ghost" data-action="le-jump" data-pid="${U.esc(s.play.pid)}" data-i="${s.play.i}">去精听这句</button>` : "")
      + (clickable && s.href ? `<a class="ws-link" href="${s.href}">看出处</a>` : "")
      + `</div></div>`).join("");
    const rest = list.length - shown.length;
    return relRow("站内原句", items
      + (rest > 0 ? `<div class="tiny faint ws-more">另有 ${rest} 处命中</div>` : ""), "fs-row-sent");
  }

  /* 易混辨析就地进词卡：内容本来就收在词汇库板块，这里只是在「轮到这个词」的时候
     把差别递到眼前，不用用户自己想起去翻。按整词匹配，rest 不会被 restrain / restrict 命中。 */
  function confusableRow(key) {
    const list = ((window.CET6_VOCAB_NOTES || {}).confusables) || [];
    const hits = list.filter((x) => {
      const sides = String((x && x.pair) || "").split("/").map((s) => s.trim().toLowerCase());
      return sides.indexOf(key) >= 0;
    }).slice(0, 2);
    if (!hits.length) return "";
    const body = hits.map((x) => `<div class="cf-item">`
      + `<div class="cf-top"><strong class="cf-pair">${U.esc(x.pair)}</strong>${x.cn ? `<span class="cf-cn">${U.esc(x.cn)}</span>` : ""}</div>`
      + `<p class="cf-diff">${U.esc(x.diff)}</p></div>`).join("");
    return relRow("易混", body, "fs-row-confuse");
  }

  /* 笔记一行：任何词（含 3991 全词里的）都能自己记一条，比如 date ＝ date back to。
     编辑态是会话内的 App.usageDraft，不落盘；保存写进 state.wordUsage 并随同步走。 */
  function noteRow(key, compact) {
    const text = S.wordUsageOf(key);
    const draft = App.usageDraft;
    if (draft && draft.word === key) {
      return relRow("笔记",
        `<div class="wu-edit"><input id="wuInput" class="wu-input" type="text" maxlength="200" data-w="${U.esc(key)}" value="${U.esc(draft.value == null ? text : draft.value)}" placeholder="${compact ? "比如：＝ date back to" : "比如：date ＝ date back to 追溯到；老师课上补过的那句"}">`
        + `<div class="wu-actions"><button class="btn sm primary" type="button" data-action="wu-save" data-w="${U.esc(key)}">保存</button>`
        + `<button class="btn sm ghost" type="button" data-action="wu-cancel" data-w="${U.esc(key)}">取消</button>`
        + (text ? `<button class="btn sm ghost" type="button" data-action="wu-del" data-w="${U.esc(key)}">删掉</button>` : "")
        + `</div></div>`, "fs-row-usage is-editing");
    }
    if (text) {
      return relRow("笔记",
        `<div class="wu-text"><span>${U.esc(text)}</span>`
        + `<button class="wu-mini" type="button" data-action="wu-edit" data-w="${U.esc(key)}" aria-label="修改 ${U.esc(key)} 的笔记">改</button>`
        + `<button class="wu-mini" type="button" data-action="wu-del" data-w="${U.esc(key)}" aria-label="删掉 ${U.esc(key)} 的笔记">删</button></div>`,
        "fs-row-usage");
    }
    return relRow("笔记",
      `<button class="wu-add" type="button" data-action="wu-edit" data-w="${U.esc(key)}">＋ ${compact ? "记笔记" : "记一条笔记（如 date ＝ date back to 追溯到）"}</button>`,
      "fs-row-usage is-empty");
  }

  App.actions["wu-edit"] = (el) => {
    const key = String(el.dataset.w || "").toLowerCase();
    if (!key) return;
    App.usageDraft = { word: key, value: null };
    App.render();
    const input = document.getElementById("wuInput");
    if (input) { input.focus(); input.select(); }
  };
  App.actions["wu-cancel"] = () => { App.usageDraft = null; App.render(); };
  App.actions["wu-save"] = (el) => {
    const key = String(el.dataset.w || "").toLowerCase();
    const input = document.getElementById("wuInput");
    if (!key || !input) return;
    const res = S.setWordUsage(key, input.value);
    if (!res.ok) { U.toast(res.msg); return; }
    App.usageDraft = null;
    U.toast(res.msg);
    App.render();
  };
  App.actions["wu-del"] = (el) => {
    const key = String(el.dataset.w || "").toLowerCase();
    if (!key) return;
    S.setWordUsage(key, "");
    App.usageDraft = null;
    U.toast("已删掉这条笔记");
    App.render();
  };

  /* 明细区：频率 / 音标 / 例句 / 用法 / 笔记 / 同义 / 近义 / 派生 / 反义。每日记忆卡片与线下词卡共用这一份，
     哪一栏没数据就整行不渲染；一行都没有时返回空串，不留空面板。
     opts.clickable=false 用于抽背会话中——跳走会打断当前这一组。
     opts.skipExample=true 用于词卡本身已有手写例句的场合，避免同屏两条例句。 */
  App.wordDetail = function (word, opts) {
    const o = opts || {};
    const key = String(word || "").toLowerCase();
    const rel = REL[key] || {};
    const deep = deepOf(key);
    const ov = overlay(key);
    const band = BAND_OF.get(key) || "";
    const hits = examHits(key);
    const clickable = o.clickable !== false;
    const compact = !!o.compact;
    const rows = [];
    const ct = examTier(key);
    const cf = examFreq(key);
    const coreRow = CORE_BY.get(key);
    const coreOnly = !!coreRow && !band && !hits && !cf;
    /* 关系：词义关系层优先，核心补全层只补缺；词表外的常用关系词也保留，卡片上会标「未收录」 */
    const relList = (kind) => {
      const base = Array.isArray(rel[kind]) ? rel[kind] : [];
      const extra = deep && Array.isArray(deep[kind]) ? deep[kind] : [];
      const seen = [];
      return base.concat(extra).filter((w) => {
        const t = String(w || "");
        if (!t || t === key || seen.indexOf(t) >= 0) return false;
        seen.push(t);
        return true;
      }).slice(0, kind === "ant" ? 2 : (kind === "drv" ? 6 : 4));
    };
    if (band || hits || cf || coreRow) {
      const tierTag = ct && ct !== "meta" ? `<span class="full-word-exam exam-${ct}">${TIER_LABEL[ct]}</span>` : "";
      const bandTag = band ? `<span class="full-word-band band-${band}">${BAND_LABEL[band] || "未收录"}</span>`
        : (coreOnly ? `<span class="full-word-band band-core" title="不在站内 3991 全词里，核心词书单独补入">核心词书</span>` : "");
      const batch = CORPUS.sets;
      const examNote = coreOnly
        ? (compact ? "第 " + coreRow[3] + " 个" : `词书第 ${coreRow[3]} / ${CORE.length} 个`)
        : (ct === "meta" ? "考卷指令词，不计入频度"
          : (cf ? (compact ? "真题 " + cf[0] + " 次 / " + cf[1] + " 套"
              : `${CORPUS.label}里出现 ${cf[0]} 次，覆盖 ${cf[1]}${batch ? " / " + batch : ""} 套`)
            : (compact ? "这批真题没统计到" : `${CORPUS.label}文本里没统计到（不等于不考）`)));
      const generalNote = coreOnly ? (compact ? "" : "；不在 3991 全词表里，单独补入")
        : (compact ? "" : `；通用英语 ${BAND_LABEL[band] || "未收录"}`);
      const innerNote = hits ? ` · 站内材料 ${hits} 次` : "";
      const lv = cetLevel(key);
      rows.push(relRow("频率", tierTag + bandTag
        + `<span class="fs-detail-note">${examNote}${generalNote}${innerNote}</span>`
        + (lv ? ` <span class="fs-cet cet-${lv}">${CET_LABEL[lv]}</span>` : ""), "fs-row-freq"));
    }
    if (ipaLine(key)) {
      rows.push(relRow("音标", ipaLine(key, compact), "fs-row-ipa"));
    }
    const exEn = ov && ov.ex ? ov.ex : String((deep && deep.ex) || "");
    const exCn = ov && ov.exCn ? ov.exCn : String((deep && deep.exCn) || "");
    if (exEn && !o.skipExample) {
      /* 主动回忆：把例句里的目标词换成可点的空位，点一下揭示原词 */
      const clozeOn = !!(App.exampleCloze && App.exampleCloze[key]);
      const exHTML = clozeOn ? clozeExample(exEn, key) : U.highlight(exEn, key);
      rows.push(relRow("例句",
        `<div class="fs-ex"><div class="full-study-ex-en">${exHTML}</div>`
        + `<div class="full-study-ex-cn">${U.esc(exCn)}</div></div>`
        + `<div class="fs-ex-audio">${U.sentenceBtn(exEn, "朗读例句")}`
        + `<button class="btn sm ghost fs-cloze-btn" data-action="word-example-cloze" data-w="${U.esc(key)}" aria-pressed="${clozeOn ? "true" : "false"}">${clozeOn ? "显示原词" : "遮住这个词"}</button></div>`, "fs-row-ex"));
    }
    const usageRow = autoUsageRow(key);
    if (usageRow) rows.push(usageRow);
    const sentRow = sentenceRow(key, compact, clickable);
    if (sentRow) rows.push(sentRow);
    const confuseRow = confusableRow(key);
    if (confuseRow) rows.push(confuseRow);
    rows.push(noteRow(key, compact));
    ["syn", "near", "ant"].forEach((kind) => {
      const list = relList(kind);
      if (list.length) rows.push(relRow(REL_LABEL[kind], `<div class="rel-chips">${relChips(list, clickable, compact)}</div>`, "fs-row-" + kind));
    });
    const drv = relList("drv").concat(familyOf(key)).filter((w, i, arr) => w !== key && arr.indexOf(w) === i).slice(0, 6);
    if (drv.length) rows.push(relRow("派生", `<div class="rel-chips">${relChips(drv, clickable, compact)}</div>`, "fs-row-drv"));
    if (!rows.length) return "";
    /* 3 行以内算「薄资料」：超大屏右栏拉平到词卡高度后，这几行在栏内居中，
       不贴着栏顶、也不给栏底留一大片空。 */
    return `<div class="fs-detail panel${compact ? " is-compact" : ""}${rows.length <= 3 ? " is-short" : ""}">${rows.join("")}</div>`;
  };


  const PAGE_SIZE = 80;
  App.fullWordState = App.fullWordState || { q: "", letter: "all", band: "all", grade: "all", page: 0, focusSearch: false, random: true, exam: false, cet: "all", tier: "all" };
  App.fullStudy = null;
  let searchTimer = null;
  const DAILY_SIZE = 30;

  const GRADE_LABEL = { familiar: "熟悉", vague: "模糊", unknown: "不认识" };
  const GRADE_ORDER = ["familiar", "vague", "unknown"];

  function gradeOf(word) {
    const key = String(word || "").toLowerCase();
    const row = (S.state.fullGrades || {})[key];
    if (row && row.grade) return row.grade;
    if ((S.state.fullKnown || {})[key]) return "familiar";
    return "";
  }

  let countsCache = { stamp: "", value: null };

  function gradeCounts() {
    const stamp = S.getRevision ? S.getRevision() : (S.state.meta && S.state.meta.localUpdatedAt) || "";
    if (countsCache.value && countsCache.stamp === stamp) return countsCache.value;
    const counts = { familiar: 0, vague: 0, unknown: 0, ungraded: 0 };
    WORDS.forEach(([word]) => {
      const g = gradeOf(word);
      if (counts[g] != null) counts[g] += 1;
      else counts.ungraded += 1;
    });
    counts.weak = counts.vague + counts.unknown;
    countsCache = { stamp, value: counts };
    return counts;
  }

  function isWeakGrade(grade) {
    return grade === "vague" || grade === "unknown";
  }

  function gradeAt(word) {
    const row = (S.state.fullGrades || {})[String(word || "").toLowerCase()];
    return row && Number(row.at) || 0;
  }

  const WEAK_RANK = { unknown: 0, vague: 1 };

  function weakPriority(pool) {
    return pool.slice().sort((a, b) => {
      const ra = WEAK_RANK[gradeOf(a[0])];
      const rb = WEAK_RANK[gradeOf(b[0])];
      if (ra !== rb) return ra - rb;
      const ta = gradeAt(a[0]);
      const tb = gradeAt(b[0]);
      return ta - tb || String(a[0]).localeCompare(String(b[0]));
    });
  }

  function weakWords() {
    return weakPriority(WORDS.filter(([word]) => isWeakGrade(gradeOf(word))));
  }

  function gradeLabel(grade) {
    return grade === "weak" ? "弱词" : GRADE_LABEL[grade] || "";
  }

  function fullKnownCount() { return gradeCounts().familiar; }

  function shuffled(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* 抽组顺序：组内仍然乱序，但整组按「六级真题频度 → 四六级归属 → 通用频段」推进——
     先频考，再常考，再偶考，最后这批真题没统计到的；同一档里先背六级新增词，再背四级基础词，
     同归属内再按 高频 → 中频 → 低频 → 未收录。
     为什么要插一层归属：卷面频度量的是"这个词在真题文本里出没出现"，而真题文本是普通英文，
     过半数卷子都出现的词里绝大多数是四级就学过的基础词（频考档 72 词里 69 个是四级词）。
     只按频度推进，等于让要冲 600 分的人先把熟词过一遍，所以同档内先给六级新增让路。
     做法是先洗牌、再按 (档, 归属, 频段) 做稳定排序（ES2019 起 Array#sort 保证稳定），
     于是同键内保持随机、键与键之间不回头。弱词复习不走这条路。 */
  const TIER_RANK = { hot: 0, often: 1, seen: 2, meta: 3 };
  const BAND_RANK = { high: 0, mid: 1, low: 2, zero: 3 };
  const CET_RANK = { c6: 0, out: 1, c4: 2 };
  function tierRank(word) {
    const t = examTier(word);
    return TIER_RANK[t] === undefined ? 4 : TIER_RANK[t];
  }

  function cetRank(word) {
    const lv = cetLevel(word);
    return CET_RANK[lv] === undefined ? 3 : CET_RANK[lv];
  }

  function priorityProgressed(list) {
    return shuffled(list).sort((a, b) => {
      const ta = tierRank(a[0]);
      const tb = tierRank(b[0]);
      if (ta !== tb) return ta - tb;
      const ca = cetRank(a[0]);
      const cb = cetRank(b[0]);
      if (ca !== cb) return ca - cb;
      const ra = BAND_RANK[a[3]] === undefined ? 9 : BAND_RANK[a[3]];
      const rb = BAND_RANK[b[3]] === undefined ? 9 : BAND_RANK[b[3]];
      return ra - rb;
    });
  }

  function spansTiers(list) {
    const seen = {};
    for (let i = 0; i < list.length; i++) seen[tierRank(list[i][0])] = 1;
    return Object.keys(seen).length > 1;
  }

  function spansOrder(list) {
    const seen = {};
    for (let i = 0; i < list.length; i++) {
      seen[tierRank(list[i][0]) + ":" + cetRank(list[i][0]) + ":" + (BAND_RANK[list[i][3]] === undefined ? 9 : BAND_RANK[list[i][3]])] = 1;
    }
    return Object.keys(seen).length > 1;
  }

  function beginFullStudy(pool, meta = {}) {
    if (!pool.length) {
      U.toast(meta.empty || "这里还没有可以复习的词");
      return false;
    }
    const random = App.fullWordState.random !== false && !meta.sequence;
    const byBand = !meta.ordered && !meta.sequence && random && meta.bandOrder !== false && spansOrder(pool);
    const queue = byBand ? priorityProgressed(pool) : (meta.ordered || meta.sequence || !random ? pool.slice() : shuffled(pool));
    const band = meta.band || "all";
    const gradeFilter = meta.gradeFilter || "all";
    const tierMixed = spansTiers(pool);
    const orderText = meta.sequence ? (meta.sequenceLabel || "核心顺序")
      : meta.ordered ? "不认识优先"
      : (!random ? "顺序"
        : (byBand ? (tierMixed ? "乱序 · 按真题频度推进（频考→常考→偶考→没统计到），同档先六级新增"
                              : "乱序 · 先六级新增，再按高频→中频→低频推进")
          : "随机"));
    const tierText = meta.tier && meta.tier !== "all" ? " · 真题" + (TIER_LABEL[meta.tier] || "") : "";
    const label = (meta.label
      || (band === "all" ? "全部词" : BAND_LABEL[band] || "全词")
      + (meta.examOnly ? " · 站内材料" : "")
      + tierText
      + (meta.cetNew ? " · 六级新增" : "")
      + (gradeFilter === "all" ? "" : " · " + gradeLabel(gradeFilter)))
      + (meta.label && meta.label.indexOf(orderText) >= 0 ? "" : " · " + orderText);
    App.fullStudy = {
      queue: queue.slice(0, meta.limit || DAILY_SIZE),
      index: 0,
      revealed: false,
      done: 0,
      again: 0,
      results: {},
      start: Date.now(),
      band,
      gradeFilter,
      label,
      byBand,
      source: meta.source || "full",
      browse: null,
      undo: null
    };
    if (location.hash === "#/words/full-study") App.render();
    else location.hash = "#/words/full-study";
    return true;
  }

  function startFullStudy() {
    const band = App.fullWordState.band || "all";
    const gradeFilter = App.fullWordState.grade || "all";
    const examOnly = !!App.fullWordState.exam;
    const tier = App.fullWordState.tier || "all";
    const cetNew = App.fullWordState.cet === "new";
    const pool = WORDS.filter(([word, , , freq]) => {
      if (band !== "all" && freq !== band) return false;
      if (examOnly && !examHits(word)) return false;
      if (tier !== "all" && examTier(word) !== tier) return false;
      if (cetNew && cetLevel(word) === "c4") return false;
      const g = gradeOf(word);
      if (gradeFilter === "weak") return isWeakGrade(g);
      if (gradeFilter === "all") return g !== "familiar";
      return g === gradeFilter;
    });
    /* 抽组用的筛选必须和列表上显示的是同一套，否则"看到 3 个词、抽出 30 个词" */
    const scope = [].concat(
      tier === "all" ? [] : ["真题" + (TIER_LABEL[tier] || tier)],
      cetNew ? ["六级新增"] : [],
      examOnly ? ["站内材料"] : [],
      band === "all" ? [] : [BAND_LABEL[band] || band]
    ).join(" · ");
    const empty = gradeFilter !== "all" ? "这个档次还没有词"
      : (scope ? scope + " 里已经没有新词了" : "全词都已经过完了");
    if (gradeFilter === "weak") {
      beginFullStudy(weakPriority(pool), { band, gradeFilter, examOnly, tier, cetNew, ordered: true, label: "弱词复习 · 不认识优先", empty });
      return;
    }
    beginFullStudy(pool, { band, gradeFilter, examOnly, tier, cetNew, empty });
  }

  function startWeakReview() {
    const pool = weakWords();
    if (!pool.length) { U.toast("还没有模糊或不认识的词"); return; }
    App.fullWordState.band = "all";
    App.fullWordState.grade = "weak";
    beginFullStudy(pool, { band: "all", gradeFilter: "weak", ordered: true, label: "弱词复习 · 不认识优先" });
  }

  function startSessionWeak() {
    const s = App.fullStudy;
    if (!s) return;
    const pool = weakPriority(s.queue.filter(([word]) => isWeakGrade(s.results[word])));
    if (!pool.length) { U.toast("这一组没有留下弱词"); return; }
    beginFullStudy(pool, { band: s.band, gradeFilter: s.gradeFilter, ordered: true, label: "本组弱词 · 不认识优先" });
  }

  App.startFullStudy = startFullStudy;
  App.startWeakReview = startWeakReview;
  App.startFullPool = (pool, meta) => beginFullStudy(pool.slice(), meta || {});
  App.startFullStudy = startFullStudy;
  App.examHits = examHits;
  App.examFreq = examFreq;
  App.examTier = examTier;
  App.cetLevel = cetLevel;
  App.examTierLabel = (t) => TIER_LABEL[t] || "";
  App.examTierCounts = TIER_COUNT;
  App.examTierOrder = TIER_ORDER;
  App.fullWordStats = function () {
    const counts = gradeCounts();
    return { total: WORDS.length, graded: counts.familiar + counts.vague + counts.unknown, ...counts };
  };

  const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
  const BAND_LABEL = { high: "高频", mid: "中频", low: "低频", zero: "未收录" };
  const BAND_ORDER = ["high", "mid", "low", "zero"];
  const BAND_COUNTS = (() => {
    const counts = { all: WORDS.length };
    BAND_ORDER.forEach((band) => { counts[band] = WORDS.filter((row) => row[3] === band).length; });
    return counts;
  })();

  /* 给「整表刷词」复用的三个只读入口：释义叠加、真题命中、弱词排序。
     只是把已有函数挂出去，不改它们的行为。 */
  App.fullWordWhy = matchWhy;
  App.fullWordGloss = glossOf;
  App.fullWordExam = examHits;
  App.fullWordTier = examTier;
  App.fullWordFreq = examFreq;
  App.fullWordWeak = weakWords;
  App.fullWordBands = BAND_LABEL;

  let progressCache = { stamp: "", value: null };

  /* 复习板用的两条曲线（首答口径）：30 天里“首次过词”和“曾判熟悉”各自累计到多少，
     外加四个频段各自的当前三档分布。时间戳来自 fullGrades 的 firstAt/familiarAt（只记第一次），
     改判不回溯；老数据（fullKnown 或没有首答时间）算作起点基线，不假装是今天学的。 */
  App.fullWordProgress = function (days) {
    const span = Math.max(7, Number(days) || 30);
    const stamp = (S.getRevision ? S.getRevision() : 0) + ":" + span;
    if (progressCache.value && progressCache.stamp === stamp) return progressCache.value;

    const familiarAt = [];
    const gradedAt = [];
    let familiarBase = 0;
    let gradedBase = 0;
    let everFamiliar = 0;
    WORDS.forEach(([word]) => {
      const grade = gradeOf(word);
      if (!grade) return;
      const row = (S.state.fullGrades || {})[String(word || "").toLowerCase()] || {};
      /* 首答口径：曲线按「首次评档 / 首次熟悉」的时间累计，改判不回溯、不洗掉历史。
         旧数据（只有 grade/at、无首答字段）回落到 at，与旧行为一致。 */
      const fAt = Number(row.firstAt) || gradeAt(word);
      const famAt = Number(row.familiarAt) || (grade === "familiar" ? gradeAt(word) : 0);
      if (fAt) gradedAt.push(fAt); else gradedBase += 1;
      if (famAt) { familiarAt.push(famAt); everFamiliar += 1; }
      else if (grade === "familiar") { familiarBase += 1; everFamiliar += 1; }
    });

    const dayMs = 86400000;
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
    const series = [];
    const bucket = (list, lo, hi) => list.filter((t) => t > lo && t <= hi).length;
    for (let i = span - 1; i >= 0; i--) {
      const hi = todayEnd.getTime() - i * dayMs;
      const lo = hi - dayMs;
      const label = new Date(hi);
      const date = S.dateStr(label);
      series.push({
        date,
        label: i === 0 ? "今天" : (span > 10 ? String(label.getDate()) : S.weekdayLabel(date)),
        graded: bucket(gradedAt, lo, hi),
        familiar: bucket(familiarAt, lo, hi)
      });
    }
    let runG = gradedBase;
    let runF = familiarBase;
    series.forEach((d) => {
      runG += d.graded; runF += d.familiar;
      d.cumGraded = runG; d.cumFamiliar = runF;
    });

    const bands = BAND_ORDER.map((band) => {
      const pool = WORDS.filter((row) => row[3] === band);
      const row = { key: band, label: BAND_LABEL[band], total: pool.length, familiar: 0, vague: 0, unknown: 0, ungraded: 0 };
      pool.forEach(([word]) => {
        const grade = gradeOf(word);
        if (grade) row[grade] = (row[grade] || 0) + 1; else row.ungraded += 1;
      });
      row.weak = row.vague + row.unknown;
      return row;
    });

    const counts = gradeCounts();
    const value = {
      span,
      series,
      bands,
      total: WORDS.length,
      familiar: counts.familiar,
      weak: counts.weak,
      graded: counts.familiar + counts.vague + counts.unknown,
      addedFamiliar: series.reduce((n, d) => n + d.familiar, 0),
      addedGraded: series.reduce((n, d) => n + d.graded, 0),
      everFamiliar,
      firstFamiliarRate: (counts.familiar + counts.vague + counts.unknown)
        ? Math.round((everFamiliar / (counts.familiar + counts.vague + counts.unknown)) * 100) : 0
    };
    progressCache = { stamp, value };
    return value;
  };

  /* 搜索同时看词形、中文释义、词性和原创例句。
     只靠例句或释义命中的，行上要写清楚为什么出现——否则搜 date 冒出 caution 看着像结果错了。 */
  function matchWhy(row, q) {
    if (!q) return "";
    const word = String(row[0] || "").toLowerCase();
    if (word.includes(q)) return "";
    const ov = overlay(row[0]);
    const cn = String(row[2] || "").toLowerCase();
    if (cn.includes(q) || (ov && ov.cn.toLowerCase().includes(q))) return "释义含「" + q + "」";
    if (String(row[1] || "").toLowerCase().includes(q)) return "词性含「" + q + "」";
    if (ov && ov.ex.toLowerCase().includes(q)) return "例句含「" + q + "」";
    return "";
  }

  function filteredRows() {
    const q = String(App.fullWordState.q || "").trim().toLowerCase();
    const letter = App.fullWordState.letter || "all";
    const band = App.fullWordState.band || "all";
    const grade = App.fullWordState.grade || "all";
    return WORDS.filter(([word, pos, cn, freq]) => {
      if (band !== "all" && freq !== band) return false;
      if (App.fullWordState.exam && !examHits(word)) return false;
      if (App.fullWordState.tier && App.fullWordState.tier !== "all" && examTier(word) !== App.fullWordState.tier) return false;
      if (App.fullWordState.cet === "new" && cetLevel(word) === "c4") return false;
      const wordGrade = gradeOf(word);
      if (grade === "weak") {
        if (!isWeakGrade(wordGrade)) return false;
      } else if (grade !== "all" && wordGrade !== grade) return false;
      if (letter !== "all" && String(word).charAt(0).toLowerCase() !== letter) return false;
      if (!q) return true;
      const ov = overlay(word);
      const gloss = String(cn).toLowerCase();
      return String(word).toLowerCase().includes(q) || gloss.includes(q) || String(pos).toLowerCase().includes(q)
        || (ov && ov.cn.toLowerCase().includes(q)) || (ov && ov.ex.toLowerCase().includes(q));
    });
  }

  App.views.fullWords = function () {
    const rows = filteredRows();
    const qNow = String(App.fullWordState.q || "").trim().toLowerCase();
    const glossMode = S.state.settings.fullGloss === "word" ? "word" : "all";
    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const page = Math.min(Math.max(0, Number(App.fullWordState.page) || 0), totalPages - 1);
    App.fullWordState.page = page;
    const slice = rows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
    const activeLetter = App.fullWordState.letter || "all";
    const activeBand = App.fullWordState.band || "all";
    const activeGrade = App.fullWordState.grade || "all";
    const activeTier = App.fullWordState.tier || "all";
    const gCounts = gradeCounts();
    const bandCounts = BAND_COUNTS;
    let bandPool = WORDS;
    if (App.fullWordState.exam) bandPool = bandPool.filter((row) => examHits(row[0]));
    if (activeTier !== "all") bandPool = bandPool.filter((row) => examTier(row[0]) === activeTier);
    if (App.fullWordState.cet === "new") bandPool = bandPool.filter((row) => cetLevel(row[0]) !== "c4");
    const scopedPool = activeBand === "all" ? bandPool : bandPool.filter((row) => row[3] === activeBand);
    const knownInBand = scopedPool.filter(([word]) => gradeOf(word) === "familiar").length;
    /* 六级词表是"六级及以上"的分级表，date / day / know 这类基础词本来就不在里面。
       搜不到又像个英文词时，给一条直接收进「我的生词」的路，别让人卡在空状态。 */
    const qWord = String(App.fullWordState.q || "").trim().toLowerCase();
    /* 搜索是子串匹配，搜 date 会捞出 candidate / update，所以"没搜到"不等于"不在词表"。
       只要搜的是一个词表里没有的完整英文词形，就在结果上方说清楚，并给一条收词的路。 */
    const looksEnglish = /^[a-z][a-z' -]{1,31}$/.test(qWord) && qWord.length > 1;
    const outsideBanner = looksEnglish && !WORDS.some((r) => String(r[0]).toLowerCase() === qWord)
      ? `<div class="outside-word"><span>「<b>${U.esc(qWord)}</b>」不在六级词表里（六级表只收六级及以上词，date / day / know 这类基础词不在内），下面是含这几个字母的词。</span>`
        + `<button class="btn sm soft" data-action="seed-custom" data-w="${U.esc(qWord)}">收进我的生词</button></div>`
      : "";
    /* 点卡片上的同义词跳过来查词时，给一条回到本组的通道——不然背诵进度就断在这儿了 */
    const live = App.fullStudy;
    const resume = live && live.queue && live.index < live.queue.length
      ? `<div class="fs-resume"><span>${String(live.source || "").indexOf("core") === 0 ? "核心词书 · " : ""}本组背到第 ${Math.min(live.index + 1, live.queue.length)} / ${live.queue.length} 个</span>`
        + `<a class="btn sm soft" href="#/words/full-study">继续背诵</a></div>`
      : "";
    return {
      html: `<div class="page full-words-page">
        ${resume}
        <div class="page-head">
          <div>
            <p class="eyebrow">词汇 · ${WORDS.length} 词</p>
            <h1 class="page-title">拓展全词</h1>
            <p class="page-sub">完整六级词表，按字母或关键词查；也可以按词频记忆，模糊和不认识的词会进入弱词复习。全部 ${WORDS.length} 个词都给出一条常用释义，其中 ${OVERLAY_COUNT} 个词已复核主释义并配原创例句（含全部 ${BAND_COUNTS.high} 个高频词），${DEEP_COUNT} 个原先资料较薄的核心词补了例句、搭配与词义关系，${EXAM_COUNT} 个词在站内材料里出现过；${REL_COUNT} 个词带同义 / 近义 / 派生 / 反义关系（词义关系来自 WordNet，只在词表内的词才列）。</p>
          </div>
          <div class="head-actions">
            <a class="btn soft" href="#/words/map">词汇地图</a>
            <a class="btn ghost" href="#/words/offline">线下整理 ${(App.words || []).filter((w) => !w.custom).length}</a>
            <a class="btn ghost" href="#/words/custom">我的生词</a>
          </div>
        </div>
        ${App.wordTabsHTML ? App.wordTabsHTML("full") : ""}

        <div class="full-archive-note panel">
          <span><strong>拓展词库</strong>　核心词书 2742 是默认每日记忆；这 3991 个词先搁置，用来查词、按真题频度补。</span>
          <a class="btn sm soft" href="#/words/core">回核心词书</a>
        </div>

        <div class="full-daily panel">
          <div class="full-daily-copy">
            <div class="eyebrow">每日记忆 · ${App.fullWordState.exam ? "站内材料" : (activeBand === "all" ? "全部" : BAND_LABEL[activeBand])}${activeTier === "all" ? "" : " · 真题" + (TIER_LABEL[activeTier] || activeTier)}${App.fullWordState.cet === "new" ? " · 六级新增" : ""}${activeGrade === "all" ? "" : " · " + gradeLabel(activeGrade)}</div>
            <strong>每次 30 个，${activeGrade === "weak" ? "不认识优先，最久没碰的在前" : (App.fullWordState.random !== false ? "组内乱序，先频考、再常考、再偶考，同档内先背六级新增" : "顺序记忆")}</strong>
            <p>熟悉、模糊、不认识三档；熟悉词以后跳过，模糊和不认识进入弱词，可以单独多轮复习。</p>
          </div>
          <div class="full-daily-stats">
            <strong>${knownInBand}</strong><span>已掌握 / ${scopedPool.length}</span>
            <div class="progress" aria-hidden="true"><span style="width:${Math.min(100, (knownInBand / Math.max(1, scopedPool.length)) * 100)}%"></span></div>
          </div>
          <div class="full-daily-actions">
            <div class="full-daily-main-actions">
              <button class="btn primary" data-action="full-daily-start">开始 30 个</button>
              ${gCounts.weak ? `<button class="btn sm soft" data-action="full-review-weak">复习弱词 ${gCounts.weak}</button>` : ""}
            </div>
            <div class="full-daily-mode-actions">
              <button class="btn sm ${App.fullWordState.random !== false ? "soft" : "ghost"}" data-action="full-mode" data-mode="random">随机</button>
              <button class="btn sm ${App.fullWordState.random === false ? "soft" : "ghost"}" data-action="full-mode" data-mode="sequence">顺序</button>
              <button class="btn sm ghost" data-action="full-reset">重置</button>
            </div>
          </div>
        </div>

        <div class="full-band-row" aria-label="按词频筛选">
          <span class="tiny faint" title="通用英语词频（FrequencyWords），回答『这个词在英语里常不常见』，不是六级真题频度">通用词频</span>
          <button class="chip ${activeBand === "all" ? "active" : ""}" data-action="full-band" data-band="all">全部 ${bandCounts.all}</button>
          ${BAND_ORDER.map((b) => `<button class="chip ${activeBand === b ? "active" : ""}" data-action="full-band" data-band="${b}">${BAND_LABEL[b]} ${bandCounts[b]}</button>`).join("")}
          <span class="tiny faint exam-tier-label" title="真题频度：本项目对 ${CORPUS.label}文本自己统计的词频（统计在本地跑，只留计数；做题用的回忆版题面另见来源与版权页），和上面的通用词频是两个口径">真题频度</span>
          ${TIER_ORDER.map((t) => `<button class="chip exam-tier ${activeTier === t ? "active" : ""}" data-action="full-exam-tier" data-tier="${t}">${TIER_LABEL[t]} ${TIER_COUNT[t]}</button>`).join("")}
          <button class="chip ${App.fullWordState.exam ? "active" : ""}" data-action="full-exam-filter" title="另一个口径：站内作文 / 翻译 / 听力材料里出现过的词，和左边的真题频度不是同一份数据">站内材料 ${EXAM_COUNT}</button>
          <button class="chip ${App.fullWordState.cet === "new" ? "active" : ""}" data-action="full-cet-filter" title="去掉四级基础词，只留六级新增">六级新增 ${CET_COUNT.c6}</button>
        </div>

        <div class="full-grade-row" aria-label="按记忆档次筛选">
          <span class="tiny faint">记忆档</span>
          <button class="chip ${activeGrade === "all" ? "active" : ""}" data-action="full-grade-filter" data-grade="all">全部 ${WORDS.length}</button>
          ${GRADE_ORDER.map((g) => `<button class="chip ${activeGrade === g ? "active" : ""}" data-action="full-grade-filter" data-grade="${g}">${GRADE_LABEL[g]} ${gCounts[g]}</button>`).join("")}
          <button class="chip ${activeGrade === "weak" ? "active" : ""}" data-action="full-grade-filter" data-grade="weak">弱词 ${gCounts.weak}</button>
        </div>

        <div class="full-word-toolbar">
          <div class="search-wrap">
            ${U.icon("search")}
            <input id="fullWordSearch" class="search" placeholder="搜英文、中文、词性或例句" value="${U.esc(App.fullWordState.q)}" aria-label="搜索六级全词">
          </div>
          <span class="tiny faint">${rows.length} 个结果</span>
        </div>

        <div class="full-letter-row gloss-row" aria-label="释义显示方式">
          <span class="tiny faint">释义</span>
          <button class="chip ${glossMode !== "word" ? "active" : ""}" data-action="full-gloss" data-gloss="all">全部显示</button>
          <button class="chip ${glossMode === "word" ? "active" : ""}" data-action="full-gloss" data-gloss="word">只看单词</button>
        </div>

        <div class="full-letter-row" aria-label="按字母筛选">
          <button class="chip ${activeLetter === "all" ? "active" : ""}" data-action="full-word-letter" data-letter="all">全部</button>
          ${LETTERS.map((l) => `<button class="chip ${activeLetter === l ? "active" : ""}" data-action="full-word-letter" data-letter="${l}">${l.toUpperCase()}</button>`).join("")}
        </div>

        ${outsideBanner}
        <div class="full-word-body">
          <button class="page-side prev" data-action="full-word-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""} aria-label="上一页"><span>←</span><small>上一页</small></button>
          <div class="full-word-list">
          ${slice.map(([word, pos, cn, freq]) => `<div class="full-word-row" data-action="full-word-speak" data-w="${U.esc(word)}">
            <div class="full-word-main">
              <div><span class="full-word-word">${U.esc(word)}</span>${pos ? `<span class="full-word-pos">${U.esc(pos)}</span>` : ""}<span class="full-word-band band-${freq || "zero"}">${BAND_LABEL[freq] || "未收录"}</span>${(["hot", "often"].indexOf(examTier(word)) >= 0 ? `<span class="full-word-exam exam-${examTier(word)}">${TIER_LABEL[examTier(word)]}</span>` : "")}${cetLevel(word) ? `<span class="full-word-cet cet-${cetLevel(word)}">${CET_LABEL[cetLevel(word)]}</span>` : ""}${gradeOf(word) ? `<span class="full-word-grade grade-${gradeOf(word)}">${GRADE_LABEL[gradeOf(word)]}</span>` : ""}${(why => why ? `<span class="full-word-why">${U.esc(why)}</span>` : "")(matchWhy([word, pos, cn, freq], qNow))}</div>
              ${glossMode === "word" ? "" : `<div class="full-word-cn">${U.esc(glossOf(word, cn))}</div>`}
            </div>
            <div class="row-actions">${collectPill(word, "六级全词", "collect-pill row-collect")}${U.sentenceBtn(word, "听")}</div>
          </div>`).join("")}
          </div>
          <button class="page-side next" data-action="full-word-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""} aria-label="下一页"><span>→</span><small>下一页</small></button>
        </div>

        ${rows.length ? `<div class="full-word-pager">
          <button class="btn sm ghost" data-action="full-word-page" data-page="${page - 1}" ${page <= 0 ? "disabled" : ""}>上一页</button>
          <span class="tiny faint">第 ${page + 1} / ${totalPages} 页</span>
          <button class="btn sm ghost" data-action="full-word-page" data-page="${page + 1}" ${page >= totalPages - 1 ? "disabled" : ""}>下一页</button>
        </div>` : `<div class="empty"><p>没有匹配的词。</p></div>`}

        <p class="tiny faint full-word-source">词表来源：<a href="licenses/english-vocabulary-BSD-3-Clause.txt">KyleBing/english-vocabulary（BSD-3-Clause）</a>；四级 / 六级归属按同仓库的官方四级、六级词表（3991 词全部在六级表内，其中 1873 个同时是四级基础）。两个词频维度分开算：<b>通用词频</b>参考 <a href="licenses/frequencywords-MIT.txt">FrequencyWords（MIT）</a>，说通用英语里常不常见；<b>真题频度</b>是本项目对 ${CORPUS.label}文本自己做的词频统计：覆盖 ${CORPUS.sets} 套里的 ${CORPUS.hotSets} 套以上算<b>频考</b>（${TIER_COUNT.hot} 个），${CORPUS.oftenSets} 套以上算<b>常考</b>（${TIER_COUNT.often} 个），出现过但没到线算<b>偶考</b>（${TIER_COUNT.seen} 个）；${CFM.noEvidence} 个词这批没统计到，不等于不考；${CFM.ungraded ? CFM.ungraded.length : 0} 个考卷指令词（question / answer / section 这类）不给档。回忆版题面本身是普通英文，所以频考档里多数是四级就学过的基础词——要冲 600 分，请把「六级新增」和档叠起来筛，每日记忆也会在同档里先给六级新增让路。语料范围与分档阈值都写在这页数据层的 META 里；这些题面是按公开流传的考生回忆版逐字录入的，存在站内用于做题、不提供下载，归属见来源与版权页。同义 / 近义 / 派生 / 反义取自 <a href="licenses/wordnet-3.0.txt">Princeton WordNet 3.0</a>，只保留落在本词表内的关系词。英 / 美音标来自 <a href="licenses/ipa-dict-MIT.txt">ipa-dict（MIT）</a>，只保留本站词表里的词，一个词有多个读音时只取第一条。合并同一词形，仅作检索与线下复习。</p>
      </div>`,
      mount() {
        const search = document.getElementById("fullWordSearch");
        if (search) {
          if (App.fullWordState.focusSearch) {
            search.focus();
            const n = search.value.length;
            try { search.setSelectionRange(n, n); } catch (e) {}
            App.fullWordState.focusSearch = false;
          }
          search.addEventListener("input", () => {
            App.fullWordState.q = search.value;
            App.fullWordState.letter = "all";
            App.fullWordState.page = 0;
            App.fullWordState.focusSearch = true;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => App.render(), 140);
          });
        }
      }
    };
  };

  /* 长词保持整词一行：先按卡片可用宽度量一次，量不下就把字号收到刚好放下。
     只用在本页的单词大字上；其他词卡仍是普通换行。 */
  function fitStudyWord() {
    const el = document.querySelector(".full-study-word");
    const card = document.querySelector(".full-study-card");
    if (!el || !card) return;
    el.style.fontSize = "";
    el.style.whiteSpace = "";
    const cs = getComputedStyle(el);
    const base = parseFloat(cs.fontSize);
    const padL = parseFloat(getComputedStyle(card).paddingLeft) || 0;
    const padR = parseFloat(getComputedStyle(card).paddingRight) || 0;
    const avail = card.clientWidth - padL - padR;
    if (!avail || !base) return;
    const probe = el.cloneNode(true);
    probe.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;"
      + "display:inline-block;width:auto;max-width:none;white-space:nowrap;font-size:" + base + "px;";
    card.appendChild(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    if (!width) return;
    if (width > avail) {
      const size = Math.max(26, Math.floor(base * avail / width * 0.97));
      el.style.fontSize = size + "px";
      el.dataset.fit = "1";
    } else {
      delete el.dataset.fit;
    }
    el.style.whiteSpace = "nowrap";
  }
  App.fitStudyWord = fitStudyWord;

  App.views.fullStudy = function () {
    const s = App.fullStudy;
    if (!s) {
      const cs = App.coreStats ? App.coreStats() : null;
      const fw = cs || (App.fullWordStats ? App.fullWordStats() : { total: 0, graded: 0, weak: 0 });
      return {
        html: `<div class="page full-study-page">
          <div class="page-head"><div><p class="eyebrow">核心 · 每日记忆</p><h1 class="page-title">每日记忆</h1><p class="page-sub">${cs ? "默认按核心 2742 词推进；每次 30 个，模糊和不认识进入弱词。" : "每次 30 个，先过一遍；模糊和不认识进入复习板，熟悉词以后跳过。"}</p></div><div class="head-actions"><a class="btn sm ghost" href="#/words/core">核心词书</a><a class="btn sm ghost" href="#/words">拓展全词</a></div></div>
          <div class="full-empty panel">
            <div class="full-empty-art" aria-hidden="true">
              <span class="fe-card fe-1">abandon<small>放弃</small></span>
              <span class="fe-card fe-2">brisk<small>轻快的</small></span>
              <span class="fe-card fe-3">candid<small>坦率的</small></span>
            </div>
            <div class="full-empty-copy">
              <div class="eyebrow">${cs ? "核心词书 · 2742" : "每日记忆 · 30 词"}</div>
              <h2>先过一组，再回炉。</h2>
              <p>${cs ? "核心词按站内顺序往下走；每次 30 个，看词回忆中文，显示释义时自动读一遍。熟悉词以后跳过，模糊和不认识单独回炉。" : "看词回忆中文，显示释义时自动读一遍；每组 30 个，组内乱序，整组先按六级真题频度推进（频考 → 常考 → 偶考 → 本批没统计到），同一档里再按高频 → 中频 → 低频。判错了点上方词条回看改判，不设到期队列，随时可以停。"}</p>
              <div class="full-empty-stats">
                <span><strong>${fw.graded}</strong> 已过</span>
                <span><strong>${fw.weak}</strong> 弱词</span>
                <span><strong>${cs ? fw.total : 30}</strong> ${cs ? "核心词" : "个 / 组"}</span>
              </div>
              <div class="full-empty-actions">
                <button class="btn primary" data-action="${cs ? "core-daily-start" : "full-daily-start"}">开始 30 个</button>
                ${fw.weak ? `<button class="btn soft" data-action="${cs ? "core-review-weak" : "full-review-weak"}">复习弱词 ${fw.weak}</button>` : ""}
                <a class="btn ghost" href="#/review">复习板</a>
              </div>
              <p class="tiny faint full-empty-note">30 个词约 6 分钟。评级保存在本机；开启同步后双端一致。核心词书之外的 ${App.fullWordStats ? App.fullWordStats().total : 0} 个词仍在「拓展全词」里按真题频度抽。</p>
            </div>
          </div>
        </div>`
      };
    }
    if (s.index >= s.queue.length) {
      const minutes = U.minutesLabel(Date.now() - s.start);
      const rc = { familiar: 0, vague: 0, unknown: 0 };
      Object.values(s.results || {}).forEach((g) => { if (rc[g] != null) rc[g] += 1; });
      const weakQueue = s.queue.filter(([word]) => isWeakGrade(s.results[word]));
      const fromCore = String(s.source || "").indexOf("core") === 0 && App.coreStats;
      const totalWeak = fromCore ? App.coreStats().weak : gradeCounts().weak;
      return {
        html: `<div class="page full-study-page">
          <div class="page-head"><div><p class="eyebrow">每日记忆</p><h1 class="page-title">这一组过完了</h1><p class="page-sub">按三档看看这一组的结果，也可以单独进入某一档继续背。</p></div><div class="head-actions"><a class="btn sm ghost" href="${fromCore ? "#/words/core" : "#/words"}">${fromCore ? "回核心词书" : "回拓展全词"}</a></div></div>
          <div class="session-done panel pad">
            <div class="done-mark">${U.icon("check")}</div>
            <h2 class="page-title" style="margin-top:6px">这一组 ${Object.keys(s.results || {}).length} 个</h2>
            <div class="full-grade-summary">
              ${GRADE_ORDER.map((g) => `<button class="full-grade-summary-card grade-${g}" data-action="full-view-grade" data-grade="${g}"><strong>${rc[g]}</strong><span>${GRADE_LABEL[g]}</span><em>查看这一档</em></button>`).join("")}
            </div>
            <div class="done-stats" style="margin-top:16px">
              <div class="done-stat"><strong>${minutes}</strong><span>分钟</span></div>
              <div class="done-stat"><strong>${s.queue.length}</strong><span>本组词数</span></div>
            </div>
            <p class="tiny faint" style="margin-top:8px;text-align:center">范围：${U.esc(s.label || "每日记忆")}</p>
            <div class="row" style="justify-content:center">
              ${fromCore
                ? `<button class="btn primary" data-action="core-daily-start">继续背核心词汇，不复习错词</button>`
                : (weakQueue.length
                  ? `<button class="btn primary" data-action="full-review-session-weak">再练本组弱词 ${weakQueue.length} 个</button>`
                  : `<button class="btn primary" data-action="full-daily-start">再抽 30 个</button>`)}
              ${fromCore && weakQueue.length ? `<button class="btn soft" data-action="full-review-session-weak">再练本组弱词 ${weakQueue.length} 个</button>` : ""}
              ${totalWeak ? `<button class="btn soft" data-action="${fromCore ? "core-review-weak" : "full-review-weak"}">复习${fromCore ? "核心" : "全部"}弱词 ${totalWeak}</button>` : ""}
              ${s.undo ? `<button class="btn ghost sm" data-action="full-undo">撤回最后一词</button>` : ""}
              <a class="btn ghost" href="${fromCore ? "#/words/core" : "#/words"}">${fromCore ? "回核心词书" : "回拓展全词"}</a>
            </div>
          </div>
        </div>`
      };
    }
    /* browse 可能不存在（旧状态或别的入口构造的会话），queue 下标也可能越界，
       这里一律退回当前游标，不让整页崩掉。 */
    const browsing = s.browse !== null && s.browse !== undefined && !!s.queue[s.browse];
    const at = browsing ? s.browse : Math.max(0, Math.min(s.index, s.queue.length - 1));
    const [word, pos, cn] = s.queue[at] || [];
    if (!word) return { html: '<div class="page"><div class="empty"><p>这一组已经结束了。</p><p style="margin-top:10px"><a class="btn sm soft" href="#/words/full-study">再抽一组</a></p></div></div>' };
    const gloss = glossOf(word, cn);
    const total = s.queue.length;
    const posText = Math.min(s.index + 1, total);
    const shown = s.revealed || browsing;
    const pct = Math.min(100, (s.index / Math.max(1, total)) * 100);
    const gradeBtn = (g) => `<button class="grade-btn ${g}" data-action="full-word-grade" data-grade="${g}" aria-keyshortcuts="${g === "familiar" ? "1" : g === "vague" ? "2" : "3"}"><b class="gk" aria-hidden="true">${g === "familiar" ? "1" : g === "vague" ? "2" : "3"}</b><strong>${GRADE_LABEL[g]}</strong><span>${g === "familiar" ? "以后跳过" : g === "vague" ? "还要再看" : "重点复习"}</span></button>`;
    const regradeBtn = (g) => `<button class="grade-btn ${g} ${g === s.results[word] ? "is-picked" : ""}" data-action="fs-regrade" data-grade="${g}" aria-keyshortcuts="${g === "familiar" ? "1" : g === "vague" ? "2" : "3"}"><b class="gk" aria-hidden="true">${g === "familiar" ? "1" : g === "vague" ? "2" : "3"}</b><strong>${g === s.results[word] ? "已是" : "改判为"}${GRADE_LABEL[g]}</strong><span>${g === "familiar" ? "以后跳过" : g === "vague" ? "进弱词回炉" : "重点复习"}</span></button>`;
    const chips = s.queue.map((row, i) => {
      const g = s.results[row[0]];
      const isNow = i === at;
      const clickable = g !== undefined;
      return `<button class="fs-chip ${g ? "grade-" + g : "todo"}${isNow ? " is-now" : ""}${clickable ? "" : " is-off"}"
        data-action="fs-browse" data-i="${i}" title="${U.esc(row[0])}${g ? " · " + GRADE_LABEL[g] : " · 未判"}"
        ${clickable ? "" : "disabled"}>${U.esc(row[0])}</button>`;
    }).join("");
    const detailHTML = shown ? App.wordDetail(word) : "";
    const hasDetail = !!detailHTML;
    return {
      html: `<div class="page study-wrap full-study-page">
        <div class="fs-focus-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
        <button class="fs-focus-exit" type="button" data-action="study-focus-toggle" aria-label="退出专注模式">退出专注 · Esc</button>
        <div class="full-study-head">
          <a class="btn sm ghost back" href="#/words/core">${U.icon("back")} 退出</a>
          <div class="full-study-meta">
            <div class="row"><span>${U.esc(s.label || "每日记忆")} · 第 ${posText} / ${total} 个</span></div>
            <div class="progress" role="progressbar" aria-valuemin="0" aria-valuenow="${posText}" aria-valuemax="${total}" aria-label="本组进度"><span style="width:${pct}%"></span></div>
          </div>
          <div class="full-study-tools">
            <button class="btn sm ghost full-study-focus" data-action="study-focus-toggle" title="专注模式（F）" aria-pressed="false">专注</button>
            <button class="btn sm ghost full-study-undo" data-action="full-undo" ${s.undo ? "" : "disabled"}>撤回</button>
            ${shown ? collectPill(word, browsing ? "每日记忆回看" : "每日记忆", "collect-pill study-collect") : ""}
          </div>
        </div>
        <div class="fs-strip panel">
          <div class="fs-strip-main">
            <span class="fs-strip-count"><b>${posText}</b> / ${total}</span>
            <div class="fs-strip-bar" role="progressbar" aria-valuemin="0" aria-valuenow="${posText}" aria-valuemax="${total}" aria-label="本组进度"><i style="width:${pct}%"></i></div>
            <button class="btn sm ghost fs-strip-toggle" data-action="study-chips-toggle" aria-expanded="false" aria-controls="fsChips">本组</button>
          </div>
          <div class="fs-chips" id="fsChips" role="group" aria-label="本组 ${total} 个词，点已判过的词可回看改判" hidden>${chips}</div>
        </div>
        ${browsing ? `<div class="fs-banner">
          <span>回看第 ${at + 1} 个 · 当前判为 <strong class="grade-${s.results[word]}">${GRADE_LABEL[s.results[word]]}</strong>，改判只挪计数，不会重复算一次复习</span>
          <button class="btn sm soft" data-action="fs-back">回到第 ${posText} 个</button>
        </div>` : ""}
        <div class="fs-main${hasDetail ? " has-detail" : ""}">
          <div class="fs-left">
            <div class="panel full-study-card" aria-live="polite">
              <span class="sr-only">第 ${posText} 个，共 ${total} 个，${word}</span>
              <div class="three-kicker">${browsing ? "回看这个词" : shown ? "读音、释义、用法一起记" : "先看词，回忆中文"}</div>
              <div class="full-study-word">${U.esc(word)}</div>
              ${ipaLine(word) ? `<div class="full-study-ipa">${ipaLine(word)}</div>` : ""}
              ${pos ? `<div class="full-study-pos">${U.esc(pos)}</div>` : ""}
              <div class="full-study-audio">${accentBtns(word)}</div>
              ${shown ? `<div class="full-study-cn" aria-live="polite">${U.esc(gloss)}</div>` : `<p class="three-hint">先在心里回想释义，再看答案。</p>`}
            </div>
            <div class="full-study-actions full-grade-actions" role="group" aria-label="评价这个词">
              ${browsing ? GRADE_ORDER.map(regradeBtn).join("")
                : shown ? GRADE_ORDER.map(gradeBtn).join("")
                : `<button class="btn primary lg" data-action="full-reveal">显示释义</button>`}
            </div>
          </div>
          ${detailHTML}
        </div>
        <div class="study-foot"><span>熟悉 ${gradeCounts().familiar} · 模糊 ${gradeCounts().vague} · 不认识 ${gradeCounts().unknown}</span><span>${browsing ? "<kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> 改判 · <kbd>Esc</kbd> 回到当前词" : (s.revealed ? "<kbd>空格</kbd> 判熟悉并下一个 · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> 评档 · <kbd>←</kbd> 撤回" : "<kbd>空格</kbd> 显示释义并读音 · <kbd>A</kbd> 听 · <kbd>F</kbd> 专注 · <kbd>?</kbd> 键位")}</span></div>
        <div class="fs-help panel" id="fsHelp" hidden>
          <div><kbd>空格</kbd> <strong>显示释义</strong>，已显示则判熟悉并下一个</div>
          <div><kbd>Enter</kbd> <strong>下一个</strong>（已揭示时）</div>
          <div><kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> 熟悉 / 模糊 / 不认识</div>
          <div><kbd>Backspace</kbd> 或 <kbd>←</kbd> <strong>撤回</strong>上一次评价</div>
          <div><kbd>A</kbd> <strong>朗读当前词</strong>，不跳出页面</div>
          <div><kbd>F</kbd> 进入 / 退出 <strong>专注模式</strong></div>
          <div><kbd>+</kbd> / <kbd>−</kbd> 字号档位加 / 减</div>
          <div><kbd>?</kbd> 打开 / 关闭本面板，<kbd>Esc</kbd> 逐层退出</div>
        </div>
      </div>`,
      mount() {
        const handler = (e) => {
          /* 卡片上有「记用法」输入框：在框里打字时，快捷键一个都不该生效。
             否则输入 1/2/3 会当场把词评档，回车会显示释义，← 会撤回，Esc 会跳走。 */
          const tag = String((e.target && e.target.tagName) || "").toLowerCase();
          if (tag === "input" || tag === "textarea" || tag === "select") {
            if (e.target.id === "wuInput" && e.key === "Enter") {
              e.preventDefault();
              App.actions["wu-save"]?.(e.target);
            } else if (e.target.id === "wuInput" && e.key === "Escape") {
              e.preventDefault();
              App.actions["wu-cancel"]?.();
            }
            return;
          }
          /* 按住空格 / 回车 / A 时浏览器会连续发 keydown：不拦就会
             一张张揭示、判档并逐词朗读，听起来像网页自己在不停读词。 */
          if (e.repeat && (e.key === " " || e.key === "Enter" || e.key.toLowerCase() === "a")) return;
          const help = document.getElementById("fsHelp");
          const inFocus = document.body.classList.contains("study-focus");
          if (e.key === "Escape") {
            e.preventDefault();
            if (help && !help.hidden) { help.hidden = true; return; }
            if (s.browse != null) { App.actions["fs-back"]?.(); return; }
            if (inFocus) { App.actions["study-focus-toggle"]?.(); return; }
            location.hash = "#/words/core";
            return;
          }
          if (String(e.key).toLowerCase() === "f") {
            e.preventDefault();
            App.actions["study-focus-toggle"]?.();
            return;
          }
          if (e.key === "?") {
            e.preventDefault();
            App.actions["study-help-toggle"]?.();
            return;
          }
          if (String(e.key).toLowerCase() === "a") {
            e.preventDefault();
            const row = s.queue[at];
            if (row) {
              const a = S.state.settings.accent === "uk" ? "uk" : "us";
              const btn = document.querySelector('.full-study-audio .accent-btn[data-accent="' + a + '"]');
              App.audio.say(row[0], a, btn);
            }
            return;
          }
          if (e.key === "+" || e.key === "=") {
            e.preventDefault();
            App.studyV2?.bumpScale(1);
            return;
          }
          if (e.key === "-" || e.key === "_") {
            e.preventDefault();
            App.studyV2?.bumpScale(-1);
            return;
          }
          if (e.key === "Backspace") {
            e.preventDefault();
            App.actions["full-undo"]?.();
            return;
          }
          if (s.browse != null) {
            // 回看态：← 回到当前词，空格/回车重听，1/2/3 改判
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              App.actions["fs-back"]?.();
              return;
            }
            if (e.key === " " || e.key === "Enter") { e.preventDefault(); playCurrentWord(); return; }
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            App.actions["full-undo"]?.();
            return;
          }
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            /* 两步走：第一次空格出释义（并自动读音），第二次空格判「熟悉」直接跳下一个。
               回看态在上面已经拦截成「重听」，所以这里只会落到当前这个词。 */
            if (!s.revealed) { App.actions["full-reveal"]?.(); return; }
            const cur = s.queue[s.index];
            if (s.browse == null && cur && s.results[cur[0]] === undefined) {
              App.actions["full-word-grade"]?.({ dataset: { grade: "familiar" } });
            }
            return;
          }
          if (!s.revealed && s.browse == null) return;
          if (e.key === "1") { e.preventDefault(); App.actions["full-word-grade"]?.({ dataset: { grade: "familiar" } }); }
          if (e.key === "2") { e.preventDefault(); App.actions["full-word-grade"]?.({ dataset: { grade: "vague" } }); }
          if (e.key === "3") { e.preventDefault(); App.actions["full-word-grade"]?.({ dataset: { grade: "unknown" } }); }
        };
        document.addEventListener("keydown", handler);
        let fitRaf = 0;
        const refit = () => {
          cancelAnimationFrame(fitRaf);
          fitRaf = requestAnimationFrame(fitStudyWord);
        };
        let ro = null;
        const cardEl = document.querySelector(".full-study-card");
        if (window.ResizeObserver && cardEl) {
          ro = new ResizeObserver(refit);
          ro.observe(cardEl);
        }
        const onScale = () => refit();
        const onResize = () => refit();
        document.addEventListener("study-scale-change", onScale);
        window.addEventListener("resize", onResize);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit).catch(() => {});
        fitStudyWord();
        return () => {
          document.removeEventListener("keydown", handler);
          document.removeEventListener("study-scale-change", onScale);
          window.removeEventListener("resize", onResize);
          cancelAnimationFrame(fitRaf);
          if (ro) ro.disconnect();
        };
      }
    };
  };

  App.actions["full-daily-start"] = () => {
    const source = App.fullStudy && App.fullStudy.source;
    if (source === "core" && App.startCoreStudy) App.startCoreStudy();
    else if (source === "core-weak" && App.startCoreWeak) App.startCoreWeak();
    else startFullStudy();
  };
  /* 整行可点：点哪一行就读哪个词。行里的"听"按钮是显式播放，不受开关影响；
     点行属于"打开一个词"，跟着"打开词卡自动发音"这个开关走。 */
  App.actions["full-word-speak"] = (el) => {
    const w = el && el.dataset ? String(el.dataset.w || "") : "";
    if (!w) return;
    if (!S.state.settings.autoAudio) { U.toast("自动发音是关着的，设置里可以打开"); return; }
    App.autoSpeak(w, el.querySelector(".audio-pill"));
  };
  App.actions["full-start-all"] = () => {
    if (App.startCoreStudy) { App.startCoreStudy(); return; }
    App.fullWordState.band = "all";
    App.fullWordState.grade = "all";
    startFullStudy();
  };
  App.actions["full-review-weak"] = () => startWeakReview();
  App.actions["full-review-session-weak"] = () => startSessionWeak();
  /* 显示释义时顺手读一遍单词：走发音链，纯词形会命中词典真人发音。
     在 App.render() 之后调用，这样能把"正在播放"挂到卡片上那颗发音按钮。 */
  function playCurrentWord() {
    const s = App.fullStudy;
    if (!s || !S.state.settings.revealAudio) return;
    const row = s.queue[s.browse == null ? s.index : s.browse];
    if (!row) return;
    const a = S.state.settings.accent === "uk" ? "uk" : "us";
    const btn = document.querySelector('.full-study-audio .accent-btn[data-accent="' + a + '"]');
    s.spoke = App.audio.say(row[0], a, btn);
  }

  App.actions["full-reveal"] = () => {
    const s = App.fullStudy;
    if (!s) return;
    s.revealed = true;
    App.render();
    playCurrentWord();
  };
  /* 回看本组任意一个已判过的词，并允许改判 */
  App.actions["fs-browse"] = (el) => {
    const s = App.fullStudy;
    if (!s || !el) return;
    const i = Number(el.dataset.i);
    if (!Number.isInteger(i) || i < 0 || i >= s.queue.length) return;
    if (s.results[s.queue[i][0]] === undefined) return;   // 没判过的不能跳，避免提前评档
    s.browse = i;
    App.render();
    playCurrentWord();
  };
  App.actions["fs-back"] = () => {
    const s = App.fullStudy;
    if (!s || s.browse == null) return;
    s.browse = null;
    App.render();
  };
  /* 明细里的同义/派生词点一下：跳到六级全词里查它，并留一条回到本组的通道 */
  App.actions["fs-lookup"] = (el) => {
    const w = el && el.dataset ? String(el.dataset.w || "") : "";
    if (!w) return;
    App.fullWordState.q = w;
    App.fullWordState.page = 0;
    App.fullWordState.band = "all";
    App.fullWordState.grade = "all";
    App.fullWordState.letter = "all";
    /* 带着上一组的档筛跳转查词，很容易"点了没反应"——词不在那一档就直接 0 个结果 */
    App.fullWordState.tier = "all";
    App.fullWordState.exam = false;
    App.fullWordState.cet = "all";
    location.hash = "#/words";
  };
  /* 例句挖空：只做"当前这张卡"的开关，不改设置、不落盘，点一下换一种练法 */
  App.actions["word-example-cloze"] = (el) => {
    const w = el && el.dataset ? String(el.dataset.w || "").toLowerCase() : "";
    if (!w) return;
    App.exampleCloze = App.exampleCloze || {};
    App.exampleCloze[w] = !App.exampleCloze[w];
    App.render();
  };
  App.actions["fs-regrade"] = (el) => {
    const s = App.fullStudy;
    if (!s || s.browse == null || !el) return;
    const grade = el.dataset.grade;
    if (!GRADE_LABEL[grade]) return;
    const word = s.queue[s.browse][0];
    const prev = s.results[word];
    if (prev === grade) { U.toast("这本就是「" + GRADE_LABEL[grade] + "」"); return; }
    const st = S.ensureStat();
    /* 同一组里改判只挪模糊/不认识的计数：fullReviewed 是一次复习，不重复加 */
    const sub = (key) => { st[key] = Math.max(0, (st[key] || 0) - 1); };
    const add = (key) => { st[key] = (st[key] || 0) + 1; };
    if (prev === "vague") sub("fullVague");
    if (prev === "unknown") sub("fullAgain");
    if (grade === "vague") add("fullVague");
    if (grade === "unknown") add("fullAgain");
    S.setFullGrade(word, grade);
    s.results[word] = grade;
    S.save();
    /* 改判成「模糊 / 不认识」也算没记住，和首次评档一个口径：收进我的生词 */
    if ((grade === "vague" || grade === "unknown") && App.autoCollect) {
      if (App.autoCollect(word, "每日记忆改判·" + GRADE_LABEL[grade])) {
        U.toast("已改判为" + GRADE_LABEL[grade] + "，并收进我的生词");
        App.render();
        return;
      }
    }
    U.toast("已改判为" + GRADE_LABEL[grade]);
    App.render();
  };
  App.actions["full-word-grade"] = (el) => {
    const s = App.fullStudy;
    if (!s || !s.revealed) return;
    if (s.browse != null) { App.actions["fs-regrade"](el); return; }
    if (s.index >= s.queue.length) return;
    const grade = el && el.dataset ? el.dataset.grade : "";
    if (!GRADE_LABEL[grade]) return;
    const word = s.queue[s.index][0];
    const statDelta = { fullReviewed: 1 };
    if (grade === "vague") statDelta.fullVague = 1;
    if (grade === "unknown") statDelta.fullAgain = 1;
    s.undo = {
      word,
      index: s.index,
      prev: S.state.fullGrades[String(word).toLowerCase()] ? { ...S.state.fullGrades[String(word).toLowerCase()] } : null,
      hadResult: Object.prototype.hasOwnProperty.call(s.results, word),
      result: s.results[word],
      stats: statDelta
    };
    S.setFullGrade(word, grade);
    const st = S.ensureStat();
    Object.entries(statDelta).forEach(([key, value]) => { st[key] = (st[key] || 0) + value; });
    S.save();
    /* 模糊 / 不认识 = 没记住，顺手收进「我的生词」，省得再手动点一次。
       静默版不重绘，评档后的 App.render 会一并带上新计数。 */
    if (grade === "vague" || grade === "unknown") {
      const added = App.autoCollect ? App.autoCollect(word, "每日记忆·" + GRADE_LABEL[grade]) : false;
      if (added) U.toast("「" + word + "」已收进我的生词 · " + GRADE_LABEL[grade]);
    }
    s.results[word] = grade;
    s.index += 1;
    s.revealed = false;
    App.render();
  };
  App.actions["full-undo"] = () => {
    const s = App.fullStudy;
    if (!s || !s.undo) return;
    const undo = s.undo;
    const undoKey = String(undo.word || "").toLowerCase();
    if (undo.prev) S.state.fullGrades[undoKey] = undo.prev;
    else delete S.state.fullGrades[undoKey];
    if (undo.stats) {
      const st = S.ensureStat();
      Object.entries(undo.stats).forEach(([key, value]) => { st[key] = Math.max(0, (st[key] || 0) - value); });
    }
    if (undo.hadResult) s.results[undo.word] = undo.result;
    else delete s.results[undo.word];
    s.index = undo.index;
    s.revealed = true;
    s.undo = null;
    S.save();
    App.render();
  };
  App.actions["full-view-grade"] = (el) => {
    App.fullWordState.grade = el.dataset.grade || "all";
    App.fullWordState.band = "all";
    App.fullWordState.letter = "all";
    App.fullWordState.q = "";
    App.fullWordState.tier = "all";
    App.fullWordState.exam = false;
    App.fullWordState.cet = "all";
    App.fullWordState.page = 0;
    location.hash = "#/words";
    App.render();
  };
  App.actions["full-reset"] = () => {
    if (!confirm("清空全词的记忆分档？熟悉/模糊/不认识和进度都会重置。")) return;
    S.state.fullGrades = {};
    S.state.fullKnown = {};
    S.save();
    U.toast("已重置全词记忆");
    App.render();
  };
  App.actions["full-grade-filter"] = (el) => {
    App.fullWordState.grade = el.dataset.grade || "all";
    App.fullWordState.page = 0;
    App.render();
  };
  App.actions["full-mode"] = (el) => {
    App.fullWordState.random = el.dataset.mode !== "sequence";
    App.render();
  };
  App.actions["full-band"] = (el) => {
    App.fullWordState.band = el.dataset.band || "all";
    App.fullWordState.page = 0;
    App.render();
  };
  App.actions["full-exam-filter"] = () => {
    App.fullWordState.exam = !App.fullWordState.exam;
    App.fullWordState.page = 0;
    App.render();
  };
  /* 真题频度档：再点一次同一档回到全部；频段、四六级归属、真题词都能和它叠加 */
  App.actions["full-exam-tier"] = (el) => {
    const t = el.dataset.tier || "all";
    App.fullWordState.tier = App.fullWordState.tier === t ? "all" : t;
    App.fullWordState.page = 0;
    App.render();
  };
  App.actions["full-cet-filter"] = () => {
    App.fullWordState.cet = App.fullWordState.cet === "new" ? "all" : "new";
    App.fullWordState.page = 0;
    App.render();
  };

  App.actions["full-gloss"] = (el) => {
    S.setSetting("fullGloss", el.dataset.gloss === "word" ? "word" : "all");
    App.render();
  };

  App.actions["full-word-letter"] = (el) => {
    App.fullWordState.letter = el.dataset.letter || "all";
    App.fullWordState.q = "";
    App.fullWordState.page = 0;
    App.render();
  };
  App.actions["full-word-page"] = (el) => {
    const next = Number(el.dataset.page);
    if (Number.isFinite(next)) {
      App.fullWordState.page = Math.max(0, next);
      App.render();
    }
  };
})();
