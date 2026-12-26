/* 草稿体检：按《长期提分计划》第三节的 A1–E2 标签扫一遍初稿。
   原则：宁可少报也不误报——每条命中都给出原句，让人自己判断。
   规则数据在 data/essay-corpus.js 的 selfCheck 里，改规则不用动这里。 */
(function () {
  const C = window.CET6_ESSAY_CORPUS || {};
  const R = C.selfCheck || {};

  const A_AN_OK = ["uni", "use", "util", "eu", "europe", "one", "ubiquit"];
  const AN_OK = ["hour", "honest", "heir", "honor", "honour"];
  const SPLICERS = ["it", "this", "these", "they", "he", "she", "we", "i", "you", "people", "students", "many", "some", "others", "everyone"];
  const BE = ["is", "are", "was", "were", "has", "have", "had", "can", "could", "will", "would", "should", "may", "might", "must", "does", "do", "did", "tend", "need"];

  /* 动词 → 动名词：去 e、ie→y、双写尾辅音，避免 recognizeing 这种错建议 */
  const DOUBLE_FINAL = ["take", "get", "begin", "prefer", "forget", "run", "sit", "stop"];
  function gerund(v) {
    if (v.endsWith("ie")) return v.slice(0, -2) + "ying";
    if (DOUBLE_FINAL.includes(v.toLowerCase())) return v + v[v.length - 1] + "ing";
    if (v.endsWith("ee") || v.endsWith("ye")) return v + "ing";
    if (v.endsWith("e")) return v.slice(0, -1) + "ing";
    return v + "ing";
  }

  /* 逗号连句只报“前半个分句像完整句”的情况：
     以从属/引入语开头的（Rather than…, Although…, By doing…）后面接逗号是正常写法，不能报。 */
  const INTRO_CUE = /^(rather|although|though|because|since|if|when|whenever|while|unless|once|after|before|as|despite|considering|given|having|by|in|for|on|upon|without|with|to|unlike|where|whereas|and|but|or|so|yet|however|moreover|furthermore|therefore|thus|hence|first|second|third|finally|last|equally|specifically|meanwhile|overall|that said|in short|in addition|for instance|for example)\b/i;

  function spliceHits(sn) {
    const rx = new RegExp(", (" + SPLICERS.join("|") + ") (" + BE.join("|") + ")\\b", "i");
    const m = rx.exec(sn);
    if (!m) return null;
    const left = sn.slice(0, m.index).trim();
    const right = sn.slice(m.index + 1).trim();
    if (left.split(/\s+/).length < 4) return null;
    if (INTRO_CUE.test(left)) return null;
    // 左侧要有自己的谓语痕迹（be / 完成 / 情态 / 过去式 -ed / 三单 -s），否则多半只是同位语
    if (!/\b(is|are|was|were|has|have|had|can|could|will|would|should|may|might|must|[a-z]+ed|[a-z]{3,}s)\b/i.test(left)) return null;
    if (!/\b(is|are|was|were|has|have|had|can|could|will|would|should|may|might|must|do|does|did)\b/i.test(right)) return null;
    return m;
  }

  function norm(t) {
    return String(t || "")
      .replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"')
      .replace(/\s+/g, " ").trim();
  }

  function sentences(t) {
    return norm(t).split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  }

  function paragraphs(t) {
    return String(t || "").split(/\n\s*\n|\n/).map((x) => x.trim()).filter((x) => x.length > 12);
  }

  function wordCount(t) {
    const s = norm(t);
    return s ? s.split(/\s+/).length : 0;
  }

  /* 命中定位：返回包含匹配的那一句，供 UI 直接展示 */
  function find(re, list, tag, make) {
    const out = [];
    const rx = new RegExp(re, "i");
    list.forEach((sn) => {
      const m = rx.exec(sn);
      if (m) out.push(Object.assign({ tag, text: sn, match: m[0] }, make ? make(m, sn) : {}));
    });
    return out;
  }

  function checkDraft(text, prompt) {
    const raw = String(text || "");
    const body = norm(raw);
    const list = sentences(raw);
    const paras = paragraphs(raw);
    const words = wordCount(raw);
    const hits = [];
    const auto = {};

    if (!body) return { words: 0, sentences: [], paragraphs: [], hits: [], auto: {}, empty: true };

    /* A1 给定首句 */
    const given = prompt && (prompt.type === "首句续写" || prompt.typeLabel === "首句续写") ? norm(prompt.promptEn) : "";
    if (given) {
      const head = norm(list[0] || "");
      const ok = head.replace(/[.!?]+$/, "") === given.replace(/[.!?]+$/, "");
      auto.A1 = ok;
      if (!ok) hits.push({ tag: "A1", text: head.slice(0, 160), why: "题目要求以这句开头，但你的第一句不是原句（或没放在开头）。", to: given.slice(0, 160) });
      /* A2 抄完是否顺接 */
      if (ok) {
        const rest = norm(list.slice(0, 2).join(" ")).slice(given.length);
        const tie = /(this|these|such|rather than|which|who|namely|in other words|what|that is)/i.test(rest);
        auto.A2 = tie;
        if (!tie) hits.push({ tag: "A2", text: (list[1] || "").slice(0, 160), why: "给定句之后像是另起一句。用 This + 名词回指、同位语或定语从句接上去。" });
      }
    }

    /* A3 禁用万能开头 */
    const banned = (R.banned || []).reduce((acc, b) => acc.concat(find(b.re, list, "A3", () => ({ why: b.why }))), []);
    auto.A3 = banned.length === 0;
    hits.push(...banned);

    /* A4 词数 */
    auto.A4 = words >= 150 && words <= 200;
    if (words && !auto.A4) {
      hits.push({ tag: "A4", text: "全文 " + words + " 词", why: words < 150 ? "少于 150 词会直接扣分。" : "超过 200 词容易超时且暴露更多错误。" });
    }

    /* B1 主体段是否给了例子 */
    const marks = (R.exampleMarks || []).map((m) => m.toLowerCase());
    const bodies = paras.slice(1, -1).length ? paras.slice(1, -1) : paras.slice(1);
    const noExample = bodies.filter((p) => wordCount(p) >= 40 && !marks.some((m) => p.toLowerCase().includes(m)));
    if (bodies.length) auto.B1 = noExample.length === 0;
    noExample.forEach((p) => hits.push({ tag: "B1", text: p.slice(0, 150) + "…", why: "这一段没有 for instance / such as / 具体场景，属于抽象说理。" }));

    /* B3 连续句子同一起手 */
    const openers = (R.openers || 3);
    for (let i = 0; i + 1 < list.length; i++) {
      const a = norm(list[i]).split(" ").slice(0, 2).join(" ").toLowerCase();
      const b = norm(list[i + 1]).split(" ").slice(0, 2).join(" ").toLowerCase();
      if (a && a === b) {
        hits.push({ tag: "B3", text: list[i + 1].slice(0, 150), why: "连续两句都以 “" + a + "” 开头，换一种起手。" });
        break;
      }
    }

    /* C1 a / an */
    list.forEach((sn) => {
      const rx = /\b(a)\s+([a-z]+)/gi;
      let m;
      while ((m = rx.exec(sn))) {
        const w = m[2].toLowerCase();
        if (/^[aeiou]/.test(w) && !A_AN_OK.some((p) => w.startsWith(p))) {
          hits.push({ tag: "C1", text: sn.slice(0, 150), match: m[0], why: "“" + w + "” 读音以元音开头，要用 an。", to: "an " + m[2] });
        }
      }
      const ry = /\b(an)\s+([a-z]+)/gi;
      while ((m = ry.exec(sn))) {
        const w = m[2].toLowerCase();
        if (!/^[aeiou]/.test(w) && !AN_OK.some((p) => w.startsWith(p))) {
          hits.push({ tag: "C1", text: sn.slice(0, 150), match: m[0], why: "“" + w + "” 读音以辅音开头，要用 a。", to: "a " + m[2] });
        }
      }
    });
    if (auto.C1 === undefined) auto.C1 = !hits.some((h) => h.tag === "C1");

    /* C2 抽象不可数名词误加 the */
    (R.theMass || []).forEach((w) => {
      hits.push(...find("the " + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", list, "C2", () => ({ why: "抽象不可数名词前一般不加 the。", to: w })));
    });

    /* C4 介词后接动词原形 */
    const preps = ["by", "of", "in", "for", "after", "before", "without", "through", "on"];
    (R.prepBare || []).forEach((v) => {
      preps.forEach((pp) => {
        hits.push(...find("\\b" + pp + " +" + v + "\\b", list, "C4", () => ({ why: "介词后面要用动名词。", to: pp + " " + gerund(v) })));
      });
    });

    /* D1 / D2 中式直译与搭配 */
    (R.chinglish || []).forEach((c) => {
      hits.push(...find(c.re, list, c.to && /force|serve|eat|meaning|likely|values|shoes|rather/.test(c.to) ? "D2" : "D1", () => ({ why: c.why, to: c.to })));
    });

    /* D3 口头禅 */
    (R.pets || []).forEach((pt) => {
      const n = (body.match(new RegExp(pt.re, "gi")) || []).length;
      if (n > (pt.limit || 1)) {
        hits.push({ tag: "D3", text: "“" + pt.re + "” 出现 " + n + " 次", why: pt.why, to: pt.to });
      }
    });

    /* E1 拼写（含你历史错词） */
    (R.spelling || []).forEach((sp) => {
      hits.push(...find("\\b" + sp.re + "\\b", list, "E1", () => ({ why: "拼写或用词形式。", to: sp.to })));
    });

    /* E2 逗号连句 */
    list.forEach((sn) => {
      const m = spliceHits(sn);
      if (m) hits.push({ tag: "E2", text: sn.slice(0, 150), match: m[0], why: "逗号两边都是完整句子，要改成分号、句号，或加 and / because / which。" });
    });

    const tagCounts = {};
    hits.forEach((h) => { tagCounts[h.tag] = (tagCounts[h.tag] || 0) + 1; });
    return { words, sentences: list, paragraphs: paras, hits, auto, tagCounts, given: !!given, empty: false };
  }

  App.checkDraft = checkDraft;
  App.selfCheckRules = R;
})();
