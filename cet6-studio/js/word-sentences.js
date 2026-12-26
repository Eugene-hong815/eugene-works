/* =========================================================
   词汇工坊：一个词在站内材料里到底怎么被用的
   ---------------------------------------------------------
   索引（data/word-sentence-index.js）只存「类型 + 定位 + 8 字符指纹」，
   正文仍从各自的语料文件读，避免把句子复制两份。解析时指纹必须对得上，
   对不上就丢掉这一条——所以不会因为数据文件挪了位置而显示错句。
   ========================================================= */
App.wordSentences = (function () {
  const PACK = window.CET6_WORD_SENTENCES || { meta: {}, index: {} };
  const FP = 8;

  const KIND = {
    L: { label: "听力精听", href: null },
    T: { label: "翻译段落", href: (r) => "#/translation/passage/" + r[1] },
    C: { label: "经典句", href: () => "#/translation/classics" },
    E: { label: "作文范文", href: () => "#/essay/models" },
    P: { label: "短语库", href: () => "#/words/phrases" },
    M: { label: "固定搭配", href: () => "#/translation/expressions" },
    A: { label: "高级词", href: () => "#/words/offline" }
  };

  function splitSentences(text) {
    return String(text || "").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  }

  function byId(lists, pick) {
    const map = {};
    lists.forEach((src) => {
      ((src && pick(src)) || []).forEach((row, i) => {
        if (row && row.id && !map[row.id]) map[row.id] = { row: row, order: i };
      });
    });
    return map;
  }

  function transSources() {
    return [window.CET6_TRANSLATION, window.CET6_TRANSLATION_2026, window.CET6_TRANSLATION_ENRICHMENT];
  }
  function classicSources() {
    return [window.CET6_TRANSLATION, window.CET6_TRANSLATION_EXTRA, window.CET6_TRANSLATION_ENRICHMENT];
  }

  function passageMap() {
    return byId(transSources(), (s) => s.passages);
  }
  function classicMap() {
    return byId(classicSources(), (s) => s.classics);
  }

  /* 把一条引用还原成正文；返回 null 表示这一条不可用（缺数据或指纹不符）。 */
  function resolve(ref) {
    if (!Array.isArray(ref) || ref.length < 2) return null;
    const kind = ref[0];
    const fp = String(ref[ref.length - 1] || "");
    let en = "", cn = "", href = null, play = null;

    if (kind === "L") {
      const ps = ((window.CET6_LISTENING_EXAM || {}).passages) || [];
      const p = ps.filter((x) => x.id === ref[1])[0];
      const line = p && (p.lines || [])[ref[2]];
      if (!line) return null;
      en = line.en; cn = line.cn || "";
      play = { pid: ref[1], i: ref[2] };
    } else if (kind === "T") {
      const hit = passageMap()[ref[1]];
      const row = hit && hit.row && (hit.row.sentences || [])[ref[2]];
      if (!row) return null;
      en = row.en; cn = row.cn || "";
    } else if (kind === "C") {
      const hit = classicMap()[ref[1]];
      if (!hit || !hit.row) return null;
      en = hit.row.en; cn = hit.row.cn || "";
    } else if (kind === "E") {
      const models = window.CET6_ESSAY_MODELS_EXTRA || [];
      const host = ref[1] === "ann"
        ? window.CET6_ESSAY_ANNOTATED
        : (String(ref[1]).indexOf("m#") === 0
          ? models.filter((m) => m && "m#" + String(m.title) === ref[1])[0]
          : models[Number(String(ref[1]).slice(1))]);
      if (!host) return null;
      /* 范文不按下标取句：把整篇的句子摊平后按指纹定位，段落被拆开或调序也不会指错 */
      const flat = [];
      ((host.paragraphs) || []).forEach((para) => {
        splitSentences(para && para.en).forEach((s) => flat.push(s));
      });
      en = flat.filter((s) => s.indexOf(fp) === 0)[0];
      if (!en) return null;
    } else if (kind === "P") {
      /* 短语按「组 id + 短语本身」找，高级词按词形找，搭配按中文键找：
         运行时会把多个素材文件并进同一个数组，数组下标在浏览器里不可靠。 */
      const g = ((((window.CET6_PHRASE_NOTES || {}).groups) || []).filter((x) => x && x.id === ref[1])[0]);
      const it = g && ((g.items || []).filter((x) => x && x.en === ref[2])[0]);
      if (!it) return null;
      en = it.example; cn = it.exampleCn || "";
    } else if (kind === "M") {
      const it = ((((window.CET6_TRANSLATION || {}).expressions) || []).filter((x) => x && x.cn === ref[1])[0]);
      if (!it) return null;
      en = it.example; cn = it.cn || "";
    } else if (kind === "A") {
      const it = ((((window.CET6_VOCAB_NOTES || {}).advanced) || []).filter((x) => x && String(x.word).toLowerCase() === String(ref[1]).toLowerCase())[0]);
      if (!it) return null;
      en = it.example; cn = it.exampleCn || "";
    } else {
      return null;
    }

    en = String(en || "").trim();
    /* 指纹不符＝数据文件里这句话已经不是当年那句，宁可不显示也不给错句。 */
    if (!en || en.slice(0, FP) !== fp) return null;
    const conf = KIND[kind] || null;
    if (!conf) return null;
    return {
      kind: kind,
      label: conf.label,
      en: en,
      cn: cn,
      href: conf.href ? conf.href(ref) : null,
      play: play
    };
  }

  /* 与构建脚本同一套屈折规则：解析出句子后回传「真正命中的词形」，
     高亮才能落在 argues / studies 这种实际出现的形状上，而不是原形。 */
  function inflections(word) {
    const set = new Set([word, word + "s", word + "es", word + "d", word + "ed", word + "ing"]);
    if (word.endsWith("e")) set.add(word + "s");
    if (word.endsWith("y") && word.length > 2 && !"aeiou".includes(word[word.length - 2])) {
      set.add(word.slice(0, -1) + "ies");
      set.add(word.slice(0, -1) + "ied");
      set.add(word.slice(0, -1) + "ying");
    }
    if (/[^aeiou]$/.test(word) && word.length <= 6) {
      set.add(word + word.slice(-1) + "ing");
      set.add(word + word.slice(-1) + "ed");
    }
    return Array.from(set).filter((f) => f.length > 2);
  }

  function matchedForm(en, key) {
    const lower = " " + String(en || "").toLowerCase() + " ";
    const forms = inflections(key).sort((a, b) => b.length - a.length);
    for (let i = 0; i < forms.length; i++) {
      if (lower.indexOf(" " + forms[i]) >= 0 || lower.indexOf(forms[i] + " ") >= 0) return forms[i];
    }
    return key;
  }

  function forWord(word) {
    const key = String(word || "").toLowerCase();
    const refs = ((PACK.index || {})[key]) || [];
    const out = [];
    refs.forEach((ref) => {
      const hit = resolve(ref);
      if (hit) {
        hit.matched = matchedForm(hit.en, key);
        out.push(hit);
      }
    });
    return out;
  }

  function stat() {
    return PACK.meta || {};
  }

  App.wordSentencesFor = forWord;
  return { forWord: forWord, resolve: resolve, stat: stat, split: splitSentences, forms: inflections };
})();
