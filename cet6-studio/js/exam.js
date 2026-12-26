/* 真题索引与 30 分钟单项计时。 */
(function () {
  const U = App.util;
  const S = App.store;

  const SESSIONS = [
    "2026.06", "2025.12", "2025.06", "2024.12",
    "2024.06", "2023.12", "2023.06"
  ];
  const ESSAY_CHECKS = [
    "题目要求全部回应，立场明确",
    "主体有具体例子或机制，不是空话",
    "至少一处让步，段落之间有推进",
    "第一段和最后一段没有明显语法错",
    "词数在 150–200 之间"
  ];
  const TRANS_CHECKS = [
    "每个信息点都译到，没有漏译",
    "主谓、时态、单复数基本正确",
    "专有名词和固定搭配准确",
    "句子之间逻辑清楚，不只是逐字翻",
    "中文里没有残留的英文语序"
  ];

  function state() {
    if (!App.exam) App.exam = { mode: "essay", id: "", running: false, deadline: 0, left: 1800 };
    /* 到点后把状态真正落回「未运行」：否则页面重开时按钮还写着暂停，
       点一下只是暂停一个已经归零的计时。 */
    if (App.exam.running && App.exam.deadline && Date.now() >= App.exam.deadline) {
      App.exam.running = false;
      App.exam.left = 0;
      App.exam.deadline = 0;
    }
    return App.exam;
  }

  function items() {
    return state().mode === "essay" ? (App.prompts || []) : (App.translation.passages || []);
  }

  function currentItem() {
    const s = state();
    const list = items();
    return list.find((x) => x.id === s.id) || list[0];
  }

  function ensureItem() {
    const s = state();
    const list = items();
    if (!list.length) return;
    if (!s.id || !list.some((x) => x.id === s.id)) s.id = list[0].id;
    if (s.left == null) s.left = 1800;
  }

  function recordId() {
    const s = state();
    return "exam-" + s.mode + "-" + s.id;
  }

  function latest() {
    return S.getAttempt(recordId(), "latest");
  }

  function remaining() {
    const s = state();
    if (!s.running || !s.deadline) return s.left || 0;
    return Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
  }

  function timerLabel() {
    const left = remaining();
    return `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  }

  function promptBlock(item) {
    if (!item) return "";
    if (state().mode === "essay") {
      /* 题目正文不是标题：用 p 承载，避免 h1 后直接 h3 跳级，也免得屏幕阅读器把整题念成标题 */
      return `<p class="exam-prompt-en">${U.esc(item.promptEn)}</p>
        <p class="small muted">${U.esc(item.promptCn)}</p>
        <div class="row"><span class="tag gold">${U.esc(item.yearLabel)}</span><span class="tag plain">${U.esc(item.typeLabel || "议论文")}</span></div>`;
    }
    return `<p class="exam-prompt-cn">${U.esc(item.cn)}</p>
      <p class="small muted">${U.esc(item.title)} · ${U.esc((item.source && item.source.label) || "自编段落")}</p>`;
  }

  function latestHTML(rec) {
    if (!rec) return "";
    return `<div class="exam-latest">
      <div class="row" style="justify-content:space-between"><span class="tag green">上次保存</span><span class="tiny faint">${U.esc(rec.at || "")}</span></div>
      <p class="small muted" style="margin-top:6px">${U.esc(rec.note || "没有填失分点。")}</p>
      <details><summary class="tiny faint">看上次的文本</summary><div class="exam-last-text">${U.esc(rec.text || "")}</div></details>
    </div>`;
  }

  function pageHTML() {
    ensureItem();
    const s = state();
    const item = currentItem();
    const rec = latest();
    const checks = S.getChecks(recordId());
    const checklist = s.mode === "essay" ? ESSAY_CHECKS : TRANS_CHECKS;
    const draft = S.getDraft(recordId()) || "";
    const count = s.mode === "essay"
      ? `${draft.trim() ? draft.trim().split(/\s+/).length : 0} 词 · 目标 150–200`
      : `${draft.trim() ? draft.trim().length : 0} 字 · 写完对照译文`;
    return `<div class="page exam-page">
      <div class="page-head">
        <div>
          <p class="eyebrow">考试 · 30 分钟</p>
          <h1 class="page-title">真题与计时</h1>
          <p class="page-sub">单项计时，不是整套自动评分。选作文或翻译，30 分钟写完，再按自查表标失分点。</p>
        </div>
        <div class="head-actions"><a class="btn sm ghost" href="#/today">回今日</a></div>
      </div>

      <div class="exam-grid">
        <div class="panel exam-timer-panel">
          <div class="row" style="justify-content:space-between">
            <div class="seg">
              <button class="${s.mode === "essay" ? "active" : ""}" data-action="exam-mode" data-mode="essay">作文 30 分钟</button>
              <button class="${s.mode === "translation" ? "active" : ""}" data-action="exam-mode" data-mode="translation">翻译 30 分钟</button>
            </div>
            <div class="timer ${remaining() <= 300 ? "warn" : ""}" id="examTimer">${U.icon("clock")}<span>${timerLabel()}</span></div>
          </div>
          <div class="row exam-item-row">
            <select id="examItem" class="input" aria-label="选择题目">
              ${items().map((x) => `<option value="${U.esc(x.id)}" ${x.id === s.id ? "selected" : ""}>${U.esc(s.mode === "essay" ? `${x.yearLabel} · ${x.promptCn}` : x.title)}</option>`).join("")}
            </select>
            <button class="btn sm soft" data-action="exam-start">${s.running ? "暂停" : "开始计时"}</button>
            <button class="btn sm ghost" data-action="exam-reset">重置</button>
          </div>
          <div class="exam-prompt">${promptBlock(item)}</div>
          <textarea id="examPad" class="writing-pad exam-pad" placeholder="${s.mode === "essay" ? "在这里写作文。" : "在这里写英文译文。"}">${U.esc(draft)}</textarea>
          <div class="writing-meta"><span id="examCount">${count}</span><span>自动保存草稿</span></div>
          <div class="row exam-save-row">
            <input id="examNote" class="input" placeholder="失分点：漏译 / 主谓 / 搭配 / 例子空" value="${U.esc((rec && rec.note) || "")}" aria-label="失分点">
            <button class="btn primary sm" data-action="exam-save">保存本次</button>
            <button class="btn soft sm" data-action="ai-feedback">AI 批改</button>
          </div>
        </div>

        <aside class="panel exam-side">
          <div class="section-title" style="font-size:16px">交卷自查</div>
          <p class="small muted" style="margin-top:5px">勾选你确认做到的项；没做到的写进失分点。</p>
          <div class="checklist exam-checklist">
            ${checklist.map((c, i) => `<label class="check-item"><input type="checkbox" data-exam-check="${i}" ${checks[i] ? "checked" : ""}><span>${U.esc(c)}</span></label>`).join("")}
          </div>
          ${latestHTML(rec)}
          <div class="hr"></div>
          <div class="section-title" style="font-size:16px">真题覆盖</div>
          <p class="small muted" style="margin-top:5px">词汇那块的真题频度统计覆盖了这些考期。站内另外存了这些考期的<b>考生回忆版题面</b>用于做题：文本按公开流传的回忆版逐字录入，不是官方发布稿，也不是我们写的；<b>没有</b>听力真题录音与听力原文，也不提供任何真题 PDF 或扫描件。</p>
          <div class="row exam-sessions">${SESSIONS.map((x) => `<span class="tag plain">${x}</span>`).join("")}</div>
          <p class="tiny faint" style="margin-top:8px">要整套听力和阅读，走学校或教务的渠道拿卷；这一页只做作文和翻译的单项计时。</p>
        </aside>
      </div>
    </div>`;
  }

  App.views.exam = function () {
    return {
      html: pageHTML(),
      mount() {
        const s = state();
        const pad = document.getElementById("examPad");
        const count = document.getElementById("examCount");
        const note = document.getElementById("examNote");
        let saveTimer = null;
        const saveDraft = () => {
          if (!pad) return;
          S.setDraft(recordId(), pad.value);
        };
        if (pad) {
          pad.addEventListener("input", () => {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(saveDraft, 500);
            if (count) {
              const text = pad.value.trim();
              count.textContent = s.mode === "essay"
                ? `${text ? text.split(/\s+/).length : 0} 词 · 目标 150–200`
                : `${text.length} 字 · 写完对照译文`;
            }
          });
        }
        const itemSelect = document.getElementById("examItem");
        if (itemSelect) itemSelect.addEventListener("change", () => {
          saveDraft();
          App.exam.id = itemSelect.value;
          App.exam.left = 1800;
          App.exam.running = false;
          App.render();
        });
        document.querySelectorAll("[data-exam-check]").forEach((c) => {
          c.addEventListener("change", () => S.setCheck(recordId(), Number(c.dataset.examCheck), c.checked));
        });
        if (!s.running || !s.deadline) return;
        const display = document.querySelector("#examTimer span");
        const box = document.getElementById("examTimer");
        const tick = setInterval(() => {
          s.left = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
          if (display) display.textContent = timerLabel();
          if (box) box.classList.toggle("warn", s.left <= 300);
          if (s.left <= 0) {
            clearInterval(tick);
            s.running = false;
            s.deadline = 0;
            const startBtn = document.querySelector('[data-action="exam-start"]');
            if (startBtn) startBtn.textContent = "开始计时";
            U.toast("30 分钟到，停笔检查");
          }
        }, 500);
        return () => clearInterval(tick);
      }
    };
  };

  App.actions["exam-mode"] = (el) => {
    const s = state();
    const pad = document.getElementById("examPad");
    if (pad) S.setDraft(recordId(), pad.value);
    s.mode = el.dataset.mode || "essay";
    s.id = "";
    s.left = 1800;
    s.running = false;
    App.render();
  };
  App.actions["exam-start"] = () => {
    const s = state();
    const pad = document.getElementById("examPad");
    if (pad) S.setDraft(recordId(), pad.value);
    if (s.running) {
      s.left = remaining();
      s.running = false;
    } else {
      s.left = s.left || 1800;
      s.deadline = Date.now() + s.left * 1000;
      s.running = true;
    }
    App.render();
  };
  App.actions["exam-reset"] = () => {
    const s = state();
    const pad = document.getElementById("examPad");
    if (pad) S.setDraft(recordId(), pad.value);
    s.left = 1800;
    s.running = false;
    s.deadline = 0;
    App.render();
  };
  App.actions["exam-save"] = () => {
    const pad = document.getElementById("examPad");
    const note = document.getElementById("examNote");
    const s = state();
    S.setDraft(recordId(), pad ? pad.value : "");
    S.setAttempt(recordId(), "latest", {
      text: pad ? pad.value : "",
      note: note ? note.value.trim() : "",
      at: new Date().toLocaleString("zh-CN", { hour12: false }),
      mode: s.mode,
      item: s.id
    });
    U.toast("已保存本次");
    App.render();
  };
  App.actions["ai-feedback"] = () => {
    const s = state();
    const item = currentItem();
    if (!item) return;
    const pad = document.getElementById("examPad");
    const text = pad ? pad.value.trim() : "";
    if (!text) { U.toast("先写一点内容"); return; }
    const note = document.getElementById("examNote")?.value.trim() || "";
    const words = text.split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter((x) => x.trim()).length;
    const paragraphs = text.split(/\n\s*\n/).filter((x) => x.trim()).length;
    const connectors = ["however", "therefore", "moreover", "furthermore", "in addition", "for example", "for instance", "in conclusion", "although", "while", "despite", "as a result", "on the other hand", "admittedly"];
    const used = connectors.filter((c) => text.toLowerCase().includes(c));
    const stop = new Set("the a an and or but if of to in on for with as is are was were be been being it its this that these those i you we they he she his her their our not no do does did have has had can could may might should would will just also very more most some any all both each few many much other another such same own up down out off again once".split(" "));
    const freq = {};
    words.forEach((w) => {
      const k = w.toLowerCase().replace(/[^a-z']/g, "");
      if (k.length < 4 || stop.has(k)) return;
      freq[k] = (freq[k] || 0) + 1;
    });
    const repeated = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w, n]) => `${w} ×${n}`);
    const stats = s.mode === "essay"
      ? `${words.length} 词 · ${sentences} 句 · ${paragraphs} 段 · 连接词 ${used.length ? used.join(" / ") : "未检出"}`
      : `${text.length} 字 · ${sentences} 句 · ${paragraphs} 段`;
    const task = s.mode === "essay"
      ? "请按六级作文 15 分档评分，从内容、结构、语言、词汇四项各给一句判断；指出 3 个最值得改的问题；再给一段改写示范。不要只夸，要具体到句子。"
      : "请按六级翻译评分，先指出漏译、搭配、语法和语序问题；再给一版更自然的参考译文，并标出 3 个可复用的表达。";
    const title = s.mode === "essay"
      ? `${item.yearLabel}：${item.promptEn}`
      : `翻译段落：${item.title}`;
    const prompt = `你是一名六级阅卷老师。${task}\n\n题目：${title}\n${s.mode === "essay" ? "要求：150–200 词，30 分钟。" : "要求：准确、完整、通顺。"}\n\n学生文本：\n${text}\n\n学生自评：${note || "未填写"}。\n请用中文回答，按“分数档—三个问题—改写示范”的结构输出。`;
    U.openSheet("AI 批改", `<div class="ai-feedback">
      <div class="ai-stats">${U.esc(stats)}${repeated.length ? ` · 高频词：${U.esc(repeated.join("、"))}` : ""}</div>
      <p class="small muted">本地先做词数、句数、连接词和高频词检查。下面的提示词复制到你常用的 AI（ChatGPT、DeepSeek、豆包等）即可批改；本站不直接上传你的作文。</p>
      <pre class="ai-prompt">${U.esc(prompt)}</pre>
      <div class="row"><button class="btn primary sm" data-action="copy-text" data-text="${U.esc(prompt)}">复制批改提示词</button><a class="btn ghost sm" href="#/exam">回计时页</a></div>
    </div>`);
  };
})();
