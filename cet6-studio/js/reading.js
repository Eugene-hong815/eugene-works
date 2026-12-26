/* 读一段：粘贴英文，标出词库外的词，点词收进我的生词。 */
(function () {
  const U = App.util;
  const S = App.store;
  const LIB = window.CET6_ESSAY_LIBRARY || { themes: [] };
  const THEME = {
    society: "社会", tech: "科技", education: "教育", culture: "文化",
    environment: "环境", health: "健康", career: "职业", growth: "成长"
  };
  const STOP = new Set(("a an the and or but if because so than then that this these those it its they them their there here " +
    "we our you your he she his her i me my mine who whom whose which what when where why how " +
    "is are was were be been being am do does did done have has had having " +
    "to of in on at for with from by about into over under after before between during without within through " +
    "as not no nor too very can could may might must shall should will would just also only more most some any " +
    "all both each few many much other another such same own up down out off again once").split(" "));

  function wordSet() {
    return new Set((App.words || []).map((w) => String(w.word).toLowerCase()));
  }

  function knownToken(raw, set) {
    const w = String(raw || "").toLowerCase().replace(/[’]/g, "'");
    if (w.length < 3 || STOP.has(w)) return true;
    if (set.has(w)) return true;
    const bases = [
      w.replace(/'s$/, ""),
      w.replace(/s$/, ""),
      w.replace(/es$/, ""),
      w.replace(/ed$/, ""),
      w.replace(/d$/, ""),
      w.replace(/ing$/, ""),
      w.replace(/ing$/, "e")
    ];
    return bases.some((b) => b.length > 2 && set.has(b));
  }

  function sentenceFor(text, index) {
    const before = text.slice(0, index);
    const after = text.slice(index);
    const start = Math.max(before.lastIndexOf("."), before.lastIndexOf("!"), before.lastIndexOf("?"), before.lastIndexOf("\n"));
    const m = after.match(/[.!?]/);
    const end = m ? index + m.index + 1 : text.length;
    return text.slice(start + 1, end).trim().replace(/\s+/g, " ");
  }

  function markText(text) {
    const set = wordSet();
    const out = [];
    const re = /[A-Za-z][A-Za-z'’-]*/g;
    let last = 0;
    let m;
    let unknown = 0;
    const seen = new Set();
    while ((m = re.exec(text))) {
      out.push(U.esc(text.slice(last, m.index)));
      const raw = m[0];
      const isKnown = knownToken(raw, set);
      if (isKnown) out.push(U.esc(raw));
      else {
        const sentence = sentenceFor(text, m.index);
        out.push(`<button class="read-word" data-action="read-open" data-word="${U.esc(raw)}" data-sentence="${U.esc(sentence)}">${U.esc(raw)}</button>`);
        if (!seen.has(raw.toLowerCase())) { seen.add(raw.toLowerCase()); unknown += 1; }
      }
      last = m.index + raw.length;
    }
    out.push(U.esc(text.slice(last)));
    return { html: out.join(""), unknown, unique: seen.size, total: (text.match(re) || []).length };
  }

  function readHTML() {
    const text = App.readText || "";
    const result = text.trim() ? markText(text) : null;
    return `<div class="page reading-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">读一段 · 收词</p>
          <h1 class="page-title">读一段</h1>
          <p class="page-sub">粘贴一段英文，标出不在词库里的词。点词直接收进“我的生词”，原句会一起保存。</p>
        </div>
        <div class="head-actions"><a class="btn soft" href="#/words">回词汇</a></div>
      </div>
      <div class="panel reading-input">
        <label class="tiny faint" for="readInput">英文原文</label>
        <textarea id="readInput" class="reading-textarea" placeholder="把今天读到的英文段落粘进来，比如六级阅读、外刊或论文摘要。">${U.esc(text)}</textarea>
        <div class="row reading-actions">
          <button class="btn primary" data-action="read-mark">标出生词</button>
          <button class="btn ghost" data-action="read-clear">清空</button>
          <span class="tiny faint">只标词库外的词；常见虚词和短词会跳过。</span>
        </div>
      </div>
      ${result ? `<div class="reading-stats">
        <span><strong>${result.total}</strong> 个词</span>
        <span><strong>${result.unique}</strong> 个生词</span>
        <span class="faint">点虚线词加入生词</span>
      </div>
      <article class="panel reading-output">${result.html}</article>` : `<div class="empty"><div class="empty-mark">Aa</div><p>粘一段英文，先看看哪些词不在词库里。</p></div>`}
    </div>`;
  }

  function openWord(word, sentence) {
    const themeOptions = (LIB.themes || []).map((t) => `<option value="${U.esc(t.id)}">${U.esc(t.title)}</option>`).join("");
    U.openSheet("收进我的生词", `<div class="read-add">
      <div class="read-add-word">${U.esc(word)}</div>
      <p class="read-add-context">${U.esc(sentence)}</p>
      <form id="readAddForm" class="read-add-form">
        <label><span>中文释义</span><input id="readCn" required placeholder="查词典后填一个准确释义" autocomplete="off"></label>
        <label><span>词性（可选）</span><input id="readPos" placeholder="n. / v. / adj." autocomplete="off"></label>
        <label><span>主题（可选）</span><select id="readTopic"><option value="">不归类</option>${themeOptions}</select></label>
        <label><span>备注（可选）</span><input id="readNote" placeholder="词典释义、搭配或记忆点" autocomplete="off"></label>
        <div class="row">
          <button class="btn soft sm" type="button" data-action="read-lookup">查词典</button>
          <button class="btn primary sm" type="submit">加入生词</button>
        </div>
      </form>
      <div class="read-lookup-status tiny faint" id="readLookupStatus"></div>
    </div>`);
    const form = document.getElementById("readAddForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const cn = document.getElementById("readCn").value.trim();
      const pos = document.getElementById("readPos").value.trim();
      const topic = document.getElementById("readTopic").value;
      const note = document.getElementById("readNote").value.trim();
      const r = S.addCustomWord({ word, cn, pos, note, topics: topic ? [topic] : [], example: sentence, tags: ["读一段"] });
      U.toast(r.msg);
      if (!r.ok) return;
      App.rebuildWords();
      U.closeSheet();
      document.querySelectorAll(`[data-action="read-open"][data-word="${CSS.escape(word)}"]`).forEach((el) => {
        el.classList.add("is-known");
        el.textContent = word;
        el.disabled = true;
      });
    });
    document.getElementById("readCn")?.focus();
  }

  async function lookup(word) {
    const status = document.getElementById("readLookupStatus");
    if (status) status.textContent = "查词典中…";
    try {
      const res = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word), { signal: AbortSignal.timeout(9000) });
      if (!res.ok) throw new Error("没有查到");
      const data = await res.json();
      const entry = Array.isArray(data) ? data[0] : null;
      if (!entry) throw new Error("没有查到");
      let phonetic = entry.phonetic || "";
      let definition = "";
      let example = "";
      for (const m of entry.meanings || []) {
        for (const d of m.definitions || []) {
          if (!definition) definition = d.definition || "";
          if (d.example && !example) example = d.example;
          if (definition && example) break;
        }
        if (definition && example) break;
      }
      const note = document.getElementById("readNote");
      if (note) note.value = [phonetic, definition && "英文释义：" + definition, example && "例：" + example].filter(Boolean).join("；");
      if (status) status.textContent = phonetic ? `音标 ${phonetic}` : "已取到英文释义，中文释义请自己填。";
    } catch (e) {
      if (status) status.textContent = "查不到，手动填中文即可。";
    }
  }

  App.views.wordRead = function () {
    return {
      html: readHTML(),
      mount() {
        const input = document.getElementById("readInput");
        if (input) input.addEventListener("input", () => { App.readText = input.value; });
      }
    };
  };

  App.actions["read-mark"] = () => {
    const input = document.getElementById("readInput");
    App.readText = input ? input.value : (App.readText || "");
    if (!App.readText.trim()) { U.toast("先粘一段英文"); return; }
    App.render();
  };
  App.actions["read-clear"] = () => {
    App.readText = "";
    App.render();
  };
  App.actions["read-open"] = (el) => openWord(el.dataset.word || "", el.dataset.sentence || "");
  App.actions["read-lookup"] = (el) => {
    const word = document.querySelector(".read-add-word")?.textContent || "";
    if (word) lookup(word);
  };
})();
