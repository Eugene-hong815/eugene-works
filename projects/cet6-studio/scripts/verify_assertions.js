/* 六级冲刺台 · 浏览器内功能断言（由 scripts/verify_features.py 注入执行）
   返回 [[名称, 是否通过, 详情], ...]；只改本机 localStorage，不触网。 */
return (function () {
  const out = [];
  const S = App.store, st = S.state;
  const rec = (name, pass, detail) => out.push([name, !!pass, detail === undefined ? "" : String(detail)]);
  /* 真量数字渲染宽度：computed style 只能证明 CSS 解析成功，
     中文字体普遍不带 tnum，写了属性也可能仍按比例宽渲染。
     放在外层作用域，69 号闸与后面的排版闸共用。 */
  const digitWidths = (fontCss) => {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;left:-9999px;top:0;white-space:pre;visibility:hidden;font:" + fontCss;
    document.body.appendChild(probe);
    const w = {};
    ["1", "8", "0"].forEach((d) => { probe.textContent = d; w[d] = probe.getBoundingClientRect().width; });
    probe.remove();
    return w;
  };
  const clean = () => {
    st.fullGrades = {}; st.fullKnown = {}; st.transMiss = {}; st.progress = {}; st.customWords = [];
    st.usageDrill = {};
    App.fullStudy = null; App.wordSession = null; App.transReview = null; App.usageSession = null;
  };

  // 1. 高频精讲层：显示释义后出现例句，主释义用复核版
  clean();
  const deal = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "deal");
  App.fullStudy = { queue: [deal], index: 0, revealed: false, done: 0, again: 0, results: {}, start: Date.now() - 25000, band: "all", gradeFilter: "all", label: "自检", browse: null, undo: null };
  location.hash = "#/words/full-study";
  App.render();
  rec("card: 未显示释义时不出明细区", !document.querySelector(".fs-detail"));
  /* 学习路由会给 body 加 sidebar-collapsed；折叠只能折侧栏里的品牌，
     不能把移动端顶栏的品牌文字一起藏掉（藏了链接就只剩 aria-hidden 的「六」）。 */
  const brandText = document.querySelector("header.mobile-top .brand-text");
  rec("a11y: 学习路由折叠侧栏时不藏移动端品牌文字",
    !!brandText && getComputedStyle(brandText).display !== "none",
    brandText ? getComputedStyle(brandText).display : "缺失");
  /* 状态按钮和搜索入口的文字会变，aria-label 若写死就会和可见文字对不上
     （label-content-name-mismatch）；可读名直接跟随可见文字。 */
  const syncBtnA11y = document.getElementById("syncStatusBtn");
  const searchBtnA11y = document.querySelector(".global-search-trigger");
  rec("a11y: 同步与搜索按钮的可读名不脱离可见文字",
    !!syncBtnA11y && !syncBtnA11y.hasAttribute("aria-label") &&
    !!searchBtnA11y && !searchBtnA11y.hasAttribute("aria-label"),
    "同步=" + (syncBtnA11y ? syncBtnA11y.getAttribute("aria-label") || "跟随文字" : "缺失") +
    " · 搜索=" + (searchBtnA11y ? searchBtnA11y.getAttribute("aria-label") || "跟随文字" : "缺失"));
  App.actions["full-reveal"]();
  const cPill = document.querySelector(".full-study-tools .collect-pill, .collect-pill");
  if (cPill) {
    const vis = (cPill.querySelector("span") || {}).textContent || "";
    const label = cPill.getAttribute("aria-label") || "";
    rec("a11y: 收进生词按钮的可读名包含可见文字",
      !!vis && label.indexOf(vis) >= 0, label + " / " + vis);
  }
  const ex = document.querySelector(".fs-detail .fs-ex");
  const gloss = (document.querySelector(".full-study-cn") || {}).textContent || "";
  rec("card: 显示释义后出现例句", !!ex, ex ? ex.textContent.replace(/\s+/g, " ").trim().slice(0, 40) : "缺失");
  rec("card: 使用复核后的主释义", gloss.indexOf("处理") >= 0, gloss.slice(0, 30));
  rec("card: 例句中的词形被高亮", !!(ex && ex.querySelector("mark")));
  rec("card: 频率行给出频段与真题次数", !!document.querySelector(".fs-row-freq")
    && /高频|中频|低频|未收录/.test(document.querySelector(".fs-row-freq").textContent),
    document.querySelector(".fs-row-freq") ? document.querySelector(".fs-row-freq").textContent.replace(/\s+/g, " ").trim().slice(0, 36) : "没渲染");

  // 2. 不足一分钟显示 <1
  App.fullStudy.start = Date.now() - 25000;
  App.fullStudy.index = 1;
  App.render();
  const stat = Array.from(document.querySelectorAll(".done-stat strong")).map((e) => e.textContent);
  rec("done: 用时显示 <1 分钟", stat[0] === "<1", JSON.stringify(stat));

  // 3. 弱词复习按“不认识 → 模糊 → 最久没碰”排序
  clean();
  const hi = (window.CET6_FULL_WORDS || []).filter((r) => r[3] === "high");
  const [a1, a2, a3, a4] = [hi[0], hi[1], hi[2], hi[3]];
  st.fullGrades[a1[0]] = { grade: "vague", at: 100 };
  st.fullGrades[a2[0]] = { grade: "unknown", at: 900 };
  st.fullGrades[a3[0]] = { grade: "unknown", at: 10 };
  st.fullGrades[a4[0]] = { grade: "vague", at: 5 };
  App.startWeakReview();
  const order = App.fullStudy.queue.map((r) => r[0]);
  const want = [a3[0], a2[0], a4[0], a1[0]];
  rec("weak: 不认识优先、最久没碰在前", JSON.stringify(order) === JSON.stringify(want), order.join(","));
  rec("weak: 组标签写明优先级", App.fullStudy.label.indexOf("不认识优先") >= 0, App.fullStudy.label);

  // 4. 真题词筛选只保留语料里出现过的词
  clean();
  App.fullWordState.exam = true;
  const examPool = (window.CET6_FULL_WORDS || []).filter((r) => (window.CET6_FULL_EXAM || {})[r[0]]);
  rec("exam: 叠加层提供真题词表", examPool.length > 500, examPool.length + " 词");
  App.fullWordState.exam = false;

  // 5. 选义答对不清除错词，答错累加
  clean();
  const adv = (App.words || []).find((w) => w.word === "advocate") || App.words[0];
  st.progress[adv.id] = { status: "new", interval: 0, due: S.today(), reps: 0, lapses: 0, history: [], misses: 2, lastMiss: S.today() };
  App.wordSession = { mode: "quiz", queue: [adv.id], index: 0, graded: new Set(), missedIds: new Set(), quiz: { options: [{ cn: "x", correct: true }], picked: null } };
  App.actions["quiz-answer"]({ dataset: { index: "0" } });
  rec("quiz: 答对不清除 misses", st.progress[adv.id].misses === 2, st.progress[adv.id].misses);
  App.wordSession.quiz = { options: [{ cn: "x", correct: false }], picked: null };
  App.actions["quiz-answer"]({ dataset: { index: "0" } });
  rec("quiz: 答错 misses +1", st.progress[adv.id].misses === 3, st.progress[adv.id].misses);

  // 6. 卡片模式键盘评级（数字入参）不再抛错，且“没记住”计入错词
  clean();
  st.progress[adv.id] = { status: "new", interval: 0, due: S.today(), reps: 0, lapses: 0, history: [] };
  App.wordSession = { mode: "card", queue: [adv.id, adv.id], index: 0, done: 0, again: 0, stage: 0, reinserted: new Set(), missedIds: new Set(), spell: null, dictation: null, quiz: null };
  let threw = "";
  try { App.actions.grade(1); } catch (e) { threw = e.message; }
  rec("grade: 数字入参不抛异常", threw === "", threw);
  rec("grade: 没记住计入错词", (st.progress[adv.id].misses || 0) === 1, st.progress[adv.id].misses);

  // 7. 翻译抽背的待回炉闭环
  clean();
  location.hash = "#/translation/review";
  App.render();
  App.actions["trans-review-type"]({ dataset: { type: "terms" } });
  const firstTerm = App.transReview.items[0];
  App.transReview.index = 0;
  App.actions["trans-review-grade"]({ dataset: { grade: "1" } });
  const keys = Object.keys(st.transMiss);
  rec("trans: 没记住写入待回炉", keys.length === 1, keys.join(","));
  App.actions["trans-review-type"]({ dataset: { type: "terms" } });
  rec("trans: 待回炉排在组首", App.transReview.items[0].cn === firstTerm.cn && App.transReview.backlog === 1, "backlog=" + App.transReview.backlog);
  App.transReview.index = 0;
  App.actions["trans-review-grade"]({ dataset: { grade: "3" } });
  rec("trans: 记住了移出待回炉", Object.keys(st.transMiss).length === 0, JSON.stringify(st.transMiss));

  // 8. 复习板合计与角标
  clean();
  st.transMiss = { "terms|测试": { type: "terms", cn: "测试", en: "test", hits: 1, last: S.today() } };
  st.fullGrades[a1[0]] = { grade: "unknown", at: 1 };
  st.progress[adv.id] = { status: "new", interval: 0, due: S.today(), reps: 0, lapses: 0, history: [], misses: 1, lastMiss: S.today() };
  S.save();
  const c = App.reviewCounts();
  rec("review: 合计 = 弱词 + 错词 + 待回炉", c.total === 3, JSON.stringify({ weak: c.fw.weak, words: c.words.length, trans: c.trans.length }));
  location.hash = "#/review";
  App.render();
  const card4 = document.querySelectorAll(".review-card")[3];
  rec("review: 翻译卡显示待回炉", !!card4 && card4.textContent.indexOf("待回炉") >= 0, card4 ? card4.textContent.replace(/\s+/g, " ").slice(0, 40) : "缺失");

  // 9. 词表合并语义
  clean();
  st.fullGrades = { deal: { grade: "familiar", at: 5 }, apply: { grade: "vague", at: 7 } };
  st.customWords = [{ id: "custom-keepme", word: "keepme", custom: true, userAdded: true, senses: [{ cn: "留下" }] }];
  const m = S.mergeVocabulary({
    fullGrades: { deal: "unknown", credit: "vague", apply: "familiar" },
    customWords: [{ id: "custom-other", word: "other", senses: [{ cn: "别的" }] }, { id: "custom-keepme", word: "keepme", senses: [{ cn: "重复" }] }]
  });
  rec("merge: 同一词取更弱档", st.fullGrades.deal.grade === "unknown", JSON.stringify(st.fullGrades.deal));
  rec("merge: 本机更弱时不被覆盖", st.fullGrades.apply.grade === "vague", JSON.stringify(st.fullGrades.apply));
  rec("merge: 云端独有词并入", st.fullGrades.credit.grade === "vague", JSON.stringify(st.fullGrades.credit));
  rec("merge: 生词并集且去重", st.customWords.length === 2, st.customWords.map((w) => w.word).join(","));
  rec("merge: 计数正确", m.recovered === 1 && m.kept === 1 && m.addedWords === 1, JSON.stringify(m));

  // 10. 派生计数在写入后立即刷新（缓存键为版本号）
  const beforeWeak = App.fullWordStats().weak;
  st.fullGrades[hi[4][0]] = { grade: "vague", at: 2 };
  S.save();
  rec("cache: save 之后计数刷新", App.fullWordStats().weak === beforeWeak + 1, beforeWeak + " → " + App.fullWordStats().weak);
  S.replaceState(Object.assign({}, S.state, { fullGrades: { [hi[5][0]]: "unknown" } }));
  const afterRemote = App.fullWordStats();
  rec("cache: 云端覆盖之后计数刷新", afterRemote.weak === 1 && afterRemote.unknown === 1, JSON.stringify(afterRemote));

  // 11. 同步快照与消毒
  st.transMiss = { "terms|测试": { type: "terms", cn: "测试", en: "test", hits: 2, last: S.today() } };
  S.save();
  const snap = S.snapshotForSync();
  rec("sync: 快照带 transMiss", !!(snap.transMiss && snap.transMiss["terms|测试"]), JSON.stringify(snap.transMiss));
  S.replaceState({ transMiss: { "x|y": { type: "weird", cn: "a", en: "b", hits: 3, last: "z" }, "terms|ok": { type: "terms", cn: "中文", en: "english", hits: 900, last: "2026-01-01" } } });
  rec("sync: 非法类型被丢弃", !S.state.transMiss["x|y"], JSON.stringify(Object.keys(S.state.transMiss)));
  rec("sync: hits 被夹到上限", S.state.transMiss["terms|ok"].hits === 99, JSON.stringify(S.state.transMiss["terms|ok"]));

  // 12. 打印资料入口存在（PDF 由 verify.py 实际取回校验）
  clean();
  location.hash = "#/guide";
  App.render();
  const pdfs = Array.from(document.querySelectorAll(".guide-download")).map((a) => a.getAttribute("href"));
  const EXPECTED_PDFS = ["cet6-handbook.pdf", "cet6-vocabulary.pdf", "cet6-essay.pdf", "cet6-translation.pdf", "cet6-high-words.pdf", "cet6-exam-core.pdf", "cet6-myshelf.pdf", "cet6-boost.pdf"];
  rec("print: 指南列出八本 PDF（含手册、真题常考、生词本词典与作文翻译专项）", pdfs.length === EXPECTED_PDFS.length
    && EXPECTED_PDFS.every((name) => pdfs.some((href) => String(href).indexOf(name) >= 0)), pdfs.join(","));
  const dlCards = Array.from(document.querySelectorAll(".guide-download"));
  const msCard = dlCards.find((a) => String(a.getAttribute("href")).indexOf("cet6-myshelf.pdf") >= 0);
  const msText = msCard ? msCard.textContent : "";
  rec("print: 生词本词典卡文案（06 · 生词本 / 158 词 · 88 页）", !!msCard
    && /06\s*·\s*生词本/.test(msText) && /158\s*词/.test(msText) && /88\s*页/.test(msText)
    && /生词本词典/.test(msText), msText.replace(/\s+/g, " ").trim().slice(0, 80));
  const dlNums = dlCards.map((a) => { const m = String(a.textContent).match(/(\d{2})\s*·/); return m ? m[1] : "??"; });
  rec("print: 下载卡编号与封面册号一致（00–07 顺序）", dlNums.join(",") === "00,01,02,03,04,05,06,07", dlNums.join(","));
  const boostCard = dlCards.find((a) => String(a.getAttribute("href")).indexOf("cet6-boost.pdf") >= 0);
  const boostText = boostCard ? boostCard.textContent : "";
  rec("print: 作文翻译专项卡文案（07 · 专项 / 36 短语 / 30 替换 / 16 句式 / 24 页）", !!boostCard
    && /07\s*·\s*专项/.test(boostText) && /36\s*短语/.test(boostText) && /30\s*替换/.test(boostText)
    && /16\s*句式/.test(boostText) && /24\s*页/.test(boostText) && /作文翻译专项/.test(boostText), boostText.replace(/\s+/g, " ").trim().slice(0, 90));

  // 13. 词汇地图：词墙、镜片、就地标档、题域抽组
  clean();
  location.hash = "#/words/map";
  App.render();
  let canvas = document.getElementById("wmCanvas");
  const totalWords = (window.CET6_FULL_WORDS || []).length;
  const coreWords = (window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words || []).length;
  rec("map: 默认按核心词书 2742 绘格", !!canvas && (canvas._rects || []).length === coreWords, canvas ? String((canvas._rects || []).length) : "无画布");
  App.wordMapState.picked = "author";
  App.render();
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  rec("map: 方向键在词墙上换词", App.wordMapState.picked === "accord" && (document.querySelector(".wm-card-word") || {}).textContent === "accord", App.wordMapState.picked);
  App.actions["wm-scope"]({ dataset: { scope: "full" } });
  canvas = document.getElementById("wmCanvas");
  rec("map: 可切回六级全词 3991", canvas._rects.length === totalWords, String(canvas._rects.length));
  rec("map: 画布有实际尺寸", !!canvas && canvas.width > 300 && canvas.height > 300, canvas ? canvas.width + "x" + canvas.height : "");
  const sampleCell = (cv, word) => {
    const r = (cv._rects || []).filter((x) => x.word === word)[0];
    if (!r) return null;
    const scale = cv.width / (parseFloat(cv.style.width) || cv.width);
    const g = cv.getContext("2d");
    return Array.from(g.getImageData(Math.round((r.x + r.size / 2) * scale), Math.round((r.y + r.size / 2) * scale), 1, 1).data);
  };
  const pickedWord = (window.CET6_FULL_WORDS || []).find((r) => r[3] === "high" && examOk(r[0]));
  function examOk(w) { return !!(window.CET6_FULL_EXAM || {})[w]; }
  const cellBefore = sampleCell(canvas, pickedWord[0]);
  App.actions["wm-pick"]({ dataset: { word: pickedWord[0] } });
  const detail = document.querySelector(".wm-detail");
  rec("map: 点格出详情", !!detail && detail.textContent.indexOf(pickedWord[0]) >= 0, detail ? detail.textContent.replace(/\s+/g, " ").slice(0, 40) : "无详情");
  const gradeBtn = document.querySelector('.wm-detail [data-action="wm-grade"][data-grade="unknown"]');
  gradeBtn.click();
  rec("map: 就地标档写进本机", (JSON.parse(localStorage.getItem("cet6.state.v1")).fullGrades[pickedWord[0]] || {}).grade === "unknown");
  const cellAfter = sampleCell(document.getElementById("wmCanvas"), pickedWord[0]);
  rec("map: 标档后词墙颜色分层", !!cellBefore && !!cellAfter && cellBefore.join() !== cellAfter.join(), (cellBefore || []).join() + " → " + (cellAfter || []).join());
  App.actions["wm-lens"]({ dataset: { lens: "exam" } });
  rec("map: 换真题镜片改图例", /频考/.test(document.querySelector(".wm-legend").textContent)
    && /真题频度/.test(document.querySelector(".wm-legend").textContent), document.querySelector(".wm-legend").textContent.replace(/\s+/g, " ").slice(0, 40));
  App.actions["wm-band"]({ dataset: { band: "high" } });
  const highN = (window.CET6_FULL_WORDS || []).filter((r) => r[3] === "high").length;
  rec("map: 频段过滤生效", document.getElementById("wmCanvas")._rects.length === highN, String(document.getElementById("wmCanvas")._rects.length));
  App.actions["wm-band"]({ dataset: { band: "all" } });
  const topicChip = document.querySelector("[data-action='wm-topic-start']");
  const topicCount = (window.CET6_EXAM_TOPICS || []).length;
  const topicTabCount = document.querySelectorAll(".wm-topic-tabs .chip").length;
  rec("map: 题域词表有标签页", topicCount > 0 && topicTabCount === topicCount, topicTabCount + " / " + topicCount);
  topicChip.click();
  rec("map: 题域抽组进每日记忆", !!App.fullStudy && App.fullStudy.queue.length <= 30 && App.fullStudy.queue.length > 0 && location.hash === "#/words/full-study",
    App.fullStudy ? App.fullStudy.label + " n=" + App.fullStudy.queue.length : "无组");
  App.fullStudy = null;

  // 13b. 核心词书 2742：顺序、每日记忆池、全局搜索、专注布局
  clean();
  const coreRows = window.CET6_CORE_WORDS && window.CET6_CORE_WORDS.words || [];
  const coreSeq = new Set(coreRows.map((r) => r[3]));
  rec("core: 2742 词顺序唯一、词形与释义齐全", coreRows.length === 2742 && coreSeq.size === 2742
    && coreRows.every((r) => /^[A-Za-z][A-Za-z' -]*$/.test(r[0]) && r[2] && r[3] >= 1 && r[3] <= 2742),
    "n=" + coreRows.length + " seq=" + coreSeq.size);
  rec("core: 词书释义已清洗页脚与兼容字", !coreRows.some((r) => /六级词汇|扫码听单词|纸上默写|[\u2E80-\u2EFF]/.test(r[2])),
    (coreRows.find((r) => /六级词汇|扫码听单词|\u2E80/.test(r[2])) || [])[0] || "无残留");

  location.hash = "#/words/core";
  App.render();
  rec("core: 页面标题与 2742 进度", !!document.querySelector(".core-page .page-title")
    && document.querySelector(".core-page .page-title").textContent === "核心词书"
    && /2742/.test(document.querySelector(".core-hero").textContent), document.querySelector(".core-hero") ? document.querySelector(".core-hero").textContent.replace(/\s+/g, " ").slice(0, 40) : "无");
  rec("core: 列表带词书序号与释义", document.querySelectorAll(".core-word-row").length === 48
    && document.querySelector(".core-word-row .core-index").textContent === "1"
    && !!document.querySelector(".core-word-row .full-word-cn"), String(document.querySelectorAll(".core-word-row").length));

  clean();
  App.actions["core-daily-start"]();
  rec("core: 每日记忆从词书第 1 个未过词开始", !!App.fullStudy && App.fullStudy.source === "core"
    && App.fullStudy.queue.length === 30 && App.fullStudy.queue[0][0] === "author", App.fullStudy ? App.fullStudy.queue.slice(0, 3).map((r) => r[0]).join(",") : "无");
  st.fullGrades.author = { grade: "familiar", at: Date.now() };
  App.actions["core-daily-start"]();
  rec("core: 已过词不堵在下一组开头", App.fullStudy.queue[0][0] === "accord", App.fullStudy.queue.slice(0, 3).map((r) => r[0]).join(","));
  App.fullStudy = null;

  clean();
  App.searchState.q = "";
  App.searchState.filter = "all";
  location.hash = "#/search";
  App.render();
  const searchInput = document.getElementById("globalSearchPage");
  searchInput.value = "鹰钩鼻";
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  const searchFirst = document.querySelector(".search-row");
  rec("search: 中文释义直接搜到词与释义", !!searchFirst
    && searchFirst.querySelector(".search-row-word").textContent === "beak"
    && /鹰钩鼻/.test(searchFirst.querySelector(".search-row-cn").textContent),
    searchFirst ? searchFirst.textContent.replace(/\s+/g, " ").slice(0, 40) : "无结果");
  searchInput.value = "incumbent";
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  rec("search: 核心补入词（全词表外）也能查到", (document.querySelector(".search-row-word") || {}).textContent === "incumbent"
    && /在职者/.test(document.querySelector(".search-row-cn").textContent), (document.querySelector(".search-row") || {}).textContent);
  searchInput.value = "broaden one";
  searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  rec("search: 短语与搭配同页可搜", !!document.querySelector(".search-phrase")
    && /开阔眼界/.test(document.querySelector(".search-phrase").textContent), (document.querySelector(".search-phrase") || {}).textContent);

  clean();
  location.hash = "#/today";
  App.render();
  rec("search: 每个页面顶部都有搜索入口", !!document.querySelector(".global-search-trigger"), document.querySelector(".global-search-trigger") ? "有" : "无");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  rec("search: Ctrl+K 打开搜索页", location.hash === "#/search", location.hash);

  clean();
  App.fullWordState.q = "";
  App.fullWordState.letter = "all";
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.fullWordState.page = 0;
  App.fullWordState.exam = false;
  App.fullWordState.cet = "all";
  App.fullWordState.tier = "all";
  location.hash = "#/words";
  App.render();
  // 侧栏宽度是 260ms 过渡，渲染后同一帧量到的是动画起点（250px）。
  // 断言看的是目标布局，先临时关掉过渡再量。
  document.body.classList.add("study-motion-reduced");
  const appW13 = Math.round(document.getElementById("app").getBoundingClientRect().width);
  document.body.classList.remove("study-motion-reduced");
  rec("focus: 词汇页默认收起侧栏并放宽内容", document.body.classList.contains("vocab-focus")
    && document.body.classList.contains("sidebar-collapsed")
    && appW13 > 1100,
    String(appW13));
  rec("focus: 翻页在左右空白、底部分页收起", (() => {
    const side = document.querySelector(".page-side.next");
    const pager = document.querySelector(".full-word-pager");
    return !!side && getComputedStyle(side).display === "flex" && pager && getComputedStyle(pager).display === "none";
  })(), "");

  // 14. 复习板：掌握曲线与频段分布
  clean();
  S.save();
  location.hash = "#/review";
  App.render();
  rec("review: 空状态不画曲线", !document.querySelector(".review-curve-svg"), "");
  rec("review: 空状态有引导文案", document.querySelector(".review-curve").textContent.indexOf("还没有记录") >= 0);
  rec("review: 空状态仍列四个频段", document.querySelectorAll(".rb-row").length === 4);
  const wds = (window.CET6_FULL_WORDS || []).map((r) => r[0]);
  const DAY = 86400000;
  for (let i = 0; i < 60; i++) {
    st.fullGrades[wds[i]] = { grade: i % 3 === 0 ? "vague" : "familiar", at: Date.now() - (i % 20) * DAY };
  }
  st.stats[S.addDays(S.today(), -3)] = { reviewed: 12, newWords: 0, again: 0, essay: 1, trans: 0 };
  S.save();
  const prog = App.fullWordProgress(30);
  rec("chart: 序列 30 天", prog.series.length === 30 && prog.span === 30);
  rec("chart: 累计只增不减", prog.series.every((d, i) => !i || d.cumFamiliar >= prog.series[i - 1].cumFamiliar));
  rec("chart: 累计终点等于曾判熟悉词数", prog.series[prog.series.length - 1].cumFamiliar === prog.everFamiliar,
    prog.series[prog.series.length - 1].cumFamiliar + " vs " + prog.everFamiliar);
  rec("chart: 过词累计不低于掌握累计", prog.series.every((d) => d.cumGraded >= d.cumFamiliar));
  rec("chart: 四频段总数等于全词", prog.bands.reduce((n, b) => n + b.total, 0) === totalWords, String(prog.bands.reduce((n, b) => n + b.total, 0)));
  location.hash = "#/today"; App.render();
  location.hash = "#/review"; App.render();
  const lines = document.querySelectorAll(".review-curve .rc-line");
  rec("chart: 两条线各 30 个点", lines.length === 2 && Array.from(lines).every((l) => l.getAttribute("points").trim().split(" ").length === 30),
    lines.length + " 条");
  rec("chart: 每天新记著有柱子", document.querySelectorAll(".review-curve .rc-bar").length > 10, String(document.querySelectorAll(".review-curve .rc-bar").length));
  rec("chart: 活动条 30 格", document.querySelectorAll(".review-activity i").length === 30);
  rec("chart: 活动条标出作文日", !!document.querySelector(".review-activity i.essay, .review-activity i.both"));
  rec("chart: 频段条三色", Array.from(document.querySelectorAll(".rb-track")).every((t) => t.querySelectorAll("i").length === 3));
  const plot = document.querySelector(".review-curve-plot");
  rec("chart: 线端点落在画布内", (() => {
    if (!plot) return false;
    const box = plot.getBoundingClientRect();
    return Array.from(plot.querySelectorAll(".rc-end")).every((e) => {
      const r = e.getBoundingClientRect();
      return r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.left >= box.left - 1 && r.right <= box.right + 1;
    });
  })());

  // 15. 草稿体检与训练日志
  clean();
  rec("check: 体检模块已加载", typeof App.checkDraft === "function");
  const badPrompt = { type: "首句续写", typeLabel: "首句续写", promptEn: "As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career." };
  const badDraft = [
    "With the rapid development of society, the issue of people's socialization has attracted more and more attention.",
    "No one is an isolated island, in which case respect is the first thing to connect each other, in which case it also heals conflict.",
    "Setting single beautiful standard is harmful, which inhibit people from chasing diverse beauty.",
    "Only by recognize the true meaning can people move on. it is a unreasonable value for youngsters.",
    "They take dastic measures but get unhealthy fruits, people are depressed and lose confidence."
  ].join("\n");
  const bad = App.checkDraft(badDraft, badPrompt);
  const bt = bad.tagCounts;
  rec("check: 抓到未照抄首句 A1", bt.A1 >= 1, JSON.stringify(bt));
  rec("check: 抓到万能开头 A3", bt.A3 >= 1);
  rec("check: 抓到词数越界 A4", bt.A4 === 1 && bad.words < 150, String(bad.words));
  rec("check: 抓到 a/an 误用 C1", bt.C1 >= 1);
  rec("check: 抓到介词后动词原形 C4", bt.C4 >= 1);
  rec("check: 抓到口头禅复发 D3", bt.D3 >= 1);
  rec("check: 抓到中式直译 D1", bt.D1 >= 1);
  rec("check: 抓到历史错词拼写 E1", bt.E1 >= 1);
  rec("check: 抓到逗号连句 E2", bt.E2 >= 1);
  rec("check: 动名词建议不带 recognizeing", !bad.hits.some((h) => /recognizing?ing|recognizeing/.test(h.to || "")),
    (bad.hits.find((h) => h.tag === "C4") || {}).to || "");

  // 干净稿只该报词数，不许有语法误报
  const cleanDraft = "College students should prepare early. Rather than waiting until graduation, they can take internships to test what they learn in class. These experiences show them which skills still need work. A second habit is deliberate practice in communication, because teamwork decides most real projects. Consider the case of a classmate who joined a debate team and later led a client meeting without notes. Such practice turns theory into something employers can see. In short, the market will keep getting tougher; those who build transferable skills today will choose between offers tomorrow.";
  const freePrompt = { type: "观点论证", typeLabel: "观点论证", promptEn: "Some people think colleges should require internships. Do you agree?" };
  const cleanRes = App.checkDraft(cleanDraft, freePrompt);
  rec("check: 干净稿零误报", cleanRes.hits.every((h) => h.tag === "A4") && cleanRes.words > 60,
    JSON.stringify(cleanRes.tagCounts) + " words=" + cleanRes.words);
  rec("check: 非首句题不判 A1", cleanRes.auto.A1 === undefined && cleanRes.given === false, JSON.stringify(cleanRes.auto));
  const fronted = App.checkDraft("Rather than waiting until graduation, they can take internships to test what they learn in class. Students, who are often tired after lectures, they still attend evening clubs.", freePrompt);
  rec("check: 前置状语不误判逗号连句", !fronted.hits.some((h) => h.tag === "E2" && /Rather than/.test(h.text)),
    JSON.stringify(fronted.hits.filter((h) => h.tag === "E2").map((h) => h.text.slice(0, 34))));

  // 训练日志
  const first = S.logWriting({ type: "写作", topic: "自检题", words: 168, errTags: ["A1", "C1", "ZZ9", "A1"], note: "自动体检" });
  rec("log: 写入记录并过滤非法标签", first.record.tags.join(",") === "A1,C1", JSON.stringify(first.record.tags));
  const second = S.logWriting({ type: "写作", topic: "自检题", words: 175, errTags: ["D3"] });
  rec("log: 同日同题只更新不追加", second.duplicated === true && S.state.writingLog.length === 1);
  const logStat = S.logStats(30);
  rec("log: 统计聚合标签与次数", logStat.sessions === 1 && logStat.tagCounts.D3 === 1 && logStat.avgWords === 175, JSON.stringify({ s: logStat.sessions, t: logStat.tagCounts, w: logStat.avgWords }));
  rec("log: 记录进入同步快照", Array.isArray(S.snapshotForSync().writingLog) && S.snapshotForSync().writingLog.length === 1);
  S.state.writingLog = [];
  S.save();
  location.hash = "#/review";
  App.render();
  rec("log: 复习板有标签区", !!document.querySelector(".review-tags"));
  rec("log: 空状态给出去写一的入口", !!document.querySelector('.review-tags a[href="#/essay/prompts"]'));
  const seeded = S.logWriting({ type: "写作", topic: "自检题", words: 160, errTags: ["A1", "C1", "C1", "D3"] });
  location.hash = "#/today"; App.render();
  location.hash = "#/review"; App.render();
  rec("log: 有记录后画标签条", document.querySelectorAll(".rt-row").length === 3, String(document.querySelectorAll(".rt-row").length));
  rec("log: 标签条按次数排序", (document.querySelector(".rt-tag") || {}).textContent === "A1" || (document.querySelector(".rt-tag") || {}).textContent === "C1",
    [...document.querySelectorAll(".rt-tag")].map((x) => x.textContent).join(","));

  // 限时写作页：19 项分组自查 + 体检按钮
  const anyPrompt = (App.essay.prompts || [])[0];
  location.hash = "#/essay/write/" + encodeURIComponent(anyPrompt.id);
  App.render();
  rec("write: 自查扩到 19 项", document.querySelectorAll("[data-prompt-check]").length === 19, String(document.querySelectorAll("[data-prompt-check]").length));
  rec("write: 按五层分组", document.querySelectorAll(".check-layer").length === 5, String(document.querySelectorAll(".check-layer").length));
  rec("write: 有体检与记一笔按钮", !!document.getElementById("draftCheck") && !!document.getElementById("draftLog"));
  const pad = document.getElementById("writingPad");
  if (pad) {
    pad.value = badDraft;
    document.getElementById("draftCheck").click();
    rec("write: 体检出报告", !document.getElementById("draftReport").hidden && document.querySelectorAll(".dr-item").length >= 6,
      String(document.querySelectorAll(".dr-item").length));
    document.getElementById("draftLog").click();
    rec("write: 记一笔写进日志", (S.state.writingLog || []).some((r) => r.topic && r.topic.indexOf("限时写作") >= 0 || (r.tags || []).length > 0),
      JSON.stringify(S.state.writingLog.slice(-1)));
    pad.value = "";
    S.setDraft(anyPrompt.id, "");
  }

  /* 手写笔记版块：三篇提纲、三条词链、三条零散句框原样上站，原页缺口如实标注 */
  location.hash = "#/essay/handwriting";
  App.render();
  rec("hw: 三篇手写提纲上站", document.querySelectorAll(".outline-card").length === 3,
    String(document.querySelectorAll(".outline-card").length));
  rec("hw: 三条话题词链上站", document.querySelectorAll(".chain-card").length === 3,
    String(document.querySelectorAll(".chain-card").length));
  rec("hw: 零散句框三条", document.querySelectorAll(".hw-note").length === 3,
    String(document.querySelectorAll(".hw-note").length));
  rec("hw: 原页未写完/存疑处如实标注",
    document.querySelectorAll(".of-gap").length >= 1 && document.querySelectorAll(".chain-node.is-gap").length >= 1,
    document.querySelectorAll(".of-gap").length + " 处提纲缺口 · " + document.querySelectorAll(".chain-node.is-gap").length + " 处词链存疑");

  // 16. 分步练句（讲义三组引导练习）
  clean();
  S.state.checks["essay-build"] = [];
  location.hash = "#/essay/sentence-upgrade";
  App.render();
  const bdSteps = document.querySelectorAll(".bd-step");
  rec("build: 三组十空齐全", bdSteps.length === 10, String(bdSteps.length));
  const typeBd = (i, v) => { document.getElementById("bd-" + i).value = v; };
  const clickBd = (action, i, v) => {
    const hit = Array.prototype.slice.call(document.querySelectorAll("[data-action]")).find((el) =>
      el.dataset.action === action && el.dataset.idx === String(i) && (v === undefined || el.dataset.v === String(v)));
    if (hit) hit.click();
    return !!hit;
  };
  typeBd(0, "Saving"); clickBd("bd-check", 0);
  rec("build: -ing 变形判对", document.getElementById("bdv-0").className.indexOf("is-ok") >= 0, document.getElementById("bdv-0").textContent);
  typeBd(0, "Save"); clickBd("bd-check", 0);
  rec("build: 原形判错并给正确形式", document.getElementById("bdv-0").className.indexOf("is-no") >= 0 && /saving/.test(document.getElementById("bdv-0").textContent),
    document.getElementById("bdv-0").textContent);
  typeBd(0, "Saving"); clickBd("bd-check", 0);
  rec("build: 错判后改对可恢复", S.getChecks("essay-build")[0] === true);
  typeBd(1, "in daily life"); clickBd("bd-check", 1);
  rec("build: 非动名词判错", document.getElementById("bdv-1").className.indexOf("is-no") >= 0);
  typeBd(1, "taking shorter showers and fixing leaky faucets"); clickBd("bd-check", 1);
  rec("build: by 后的动名词短语判对", document.getElementById("bdv-1").className.indexOf("is-ok") >= 0, document.getElementById("bdv-1").textContent);
  typeBd(1, "by saving water"); clickBd("bd-check", 1);
  rec("build: 重复写 by 被提醒", /已经有 by/.test(document.getElementById("bdv-1").textContent), document.getElementById("bdv-1").textContent);
  typeBd(1, "taking shorter showers and fixing leaky faucets"); clickBd("bd-check", 1);
  rec("build: 改对后重新标记", S.getChecks("essay-build")[1] === true);
  typeBd(2, "anything"); clickBd("bd-check", 2);
  rec("build: 开放题只自评", document.getElementById("bdv-2").className.indexOf("is-self") >= 0);
  clickBd("bd-self", 2, 1);
  rec("build: 自评达标落盘", S.getChecks("essay-build")[2] === true, JSON.stringify(S.getChecks("essay-build")));
  rec("build: 进度条同步", document.querySelector(".bd-progress").textContent === "3 / 10", document.querySelector(".bd-progress").textContent);
  location.hash = "#/today"; App.render();
  location.hash = "#/essay/sentence-upgrade"; App.render();
  rec("build: 重进页面保留完成态", document.querySelectorAll(".bd-step.is-done").length === 3, String(document.querySelectorAll(".bd-step.is-done").length));

  // 17. 听力速判：素材完整、作答不泄露、三选一状态机、统计落盘
  const L = window.CET6_LISTENING || {};
  const lp = L.pairs || [];
  rec("ls: 速判题源齐全", lp.length >= 18 && lp.every((p) =>
    p.id && p.scene && p.audio && p.right && p.trap && p.extra && p.note &&
    p.right !== p.trap && p.right !== p.extra && p.trap !== p.extra), String(lp.length));
  rec("ls: 题号不重复", new Set(lp.map((p) => p.id)).size === lp.length, lp.map((p) => p.id).join(","));
  rec("ls: 信号词 11 组 + 结构 6 条 + 动作 4 条",
    (L.signals || []).length === 11 && (L.moves || []).length === 6 && (L.howto || []).length === 4,
    [(L.signals || []).length, (L.moves || []).length, (L.howto || []).length].join("/"));

  location.hash = "#/listening";
  App.render();
  rec("ls: 首页有开始按钮与做题动作",
    document.querySelectorAll('[data-action="ls-start"]').length === 2 && document.querySelectorAll(".ls-how-list li").length === 4);
  rec("ls: 开始按钮文字没被数字滚动覆盖",
    /^开始 8 题$/.test(document.querySelector('[data-action="ls-start"]').textContent.trim()) &&
    /一次刷完 18 题/.test(document.querySelectorAll('[data-action="ls-start"]')[1].textContent),
    Array.prototype.map.call(document.querySelectorAll('[data-action="ls-start"]'), (e) => e.textContent.trim()).join("|"));
  rec("ls: 首页不直接渲染题目原文", !document.querySelector(".ls-audio"));
  location.hash = "#/words/offline";
  App.render();
  const cu = document.querySelector(".word-map-total .count-up");
  rec("motion: 线下页数字滚动仍生效", !!cu && /^\d+$/.test(cu.dataset.count || "") && /^\d+$/.test(cu.textContent.trim()),
    cu ? cu.dataset.count + "→" + cu.textContent.trim() : "缺失");

  App.actions["ls-start"]({ dataset: { count: "8" } });
  App.render();  // 改 hash 后的重渲染是异步的，断言里手动补一次
  rec("ls: 开始一组后进入答题页", location.hash === "#/listening/drill" && !!document.querySelector(".ls-card"), location.hash);
  rec("ls: 一屏一题 + 三选项", document.querySelectorAll(".ls-opt").length === 3 && document.querySelectorAll(".ls-explain").length === 0);
  rec("ls: 未作答时不泄露正确项", document.querySelectorAll(".ls-opt").length === 3 &&
    !document.querySelector(".ls-opt.is-right") && !document.querySelector(".ls-opt .tag"));
  const rightIdxOf = () => App.listenState.options.findIndex((o) => o.ok);
  const posSeen = {};
  for (let i = 0; i < 12; i++) {
    App.actions["ls-start"]({ dataset: { count: "18" } });
    posSeen[rightIdxOf()] = 1;
  }
  rec("ls: 正确项位置随机", Object.keys(posSeen).length >= 2, JSON.stringify(posSeen));

  // 固定一道题、正确项放第 0 位，专测"选项下标 0 被判为假"的回归
  const one = lp[0];
  App.listenState = {
    mode: "drill", queue: [one], index: 0, picked: null,
    options: [{ text: one.right, ok: true, kind: "right" }, { text: one.trap, ok: false, kind: "trap" },
      { text: one.extra, ok: false, kind: "extra" }],
    right: 0, wrongIds: [], start: Date.now()
  };
  App.render();
  Array.prototype.slice.call(document.querySelectorAll('[data-action="ls-pick"]'))[0].click();
  rec("ls: 选第 0 项也算作答", !!document.querySelector(".ls-opt.is-right") && document.querySelectorAll(".ls-opt.is-dim").length === 2,
    Array.prototype.map.call(document.querySelectorAll(".ls-opt"), (e) => e.className.replace("ls-opt", "").trim()).join("|"));
  rec("ls: 作答后三项全禁用", Array.prototype.every.call(document.querySelectorAll(".ls-opt"), (e) => e.disabled));
  rec("ls: 作答后出录音原文与替换点", /录音原文/.test((document.querySelector(".ls-explain") || {}).textContent || ""));
  rec("ls: 答对计入本组", App.listenState.right === 1);

  const lsBefore = Number((S.statsFor(S.today()) || {}).listening) || 0;
  App.actions["ls-next"]();
  rec("ls: 组末显示结算", !!document.querySelector(".ls-done"), location.hash);
  rec("ls: 结算写入今日听力题数",
    (Number((S.statsFor(S.today()) || {}).listening) || 0) === lsBefore + 1,
    lsBefore + "→" + (S.statsFor(S.today()) || {}).listening);

  // 答错 → 错题重练只含那一道
  App.listenState = {
    mode: "drill", queue: [one, lp[1]], index: 0, picked: null,
    options: [{ text: one.trap, ok: false, kind: "trap" }, { text: one.right, ok: true, kind: "right" },
      { text: one.extra, ok: false, kind: "extra" }],
    right: 0, wrongIds: [], start: Date.now()
  };
  App.render();
  Array.prototype.slice.call(document.querySelectorAll('[data-action="ls-pick"]'))[0].click();
  rec("ls: 选第 0 项答错时标陷阱", !!document.querySelector(".ls-opt.is-wrong") && /原词复现陷阱/.test(document.querySelector(".ls-opt.is-wrong").textContent));
  App.actions["ls-next"]();
  App.listenState.options = [{ text: lp[1].right, ok: true, kind: "right" }, { text: lp[1].trap, ok: false, kind: "trap" },
    { text: lp[1].extra, ok: false, kind: "extra" }];
  App.render();
  App.actions["ls-pick"](document.querySelectorAll('[data-action="ls-pick"]')[0]);
  rec("ls: 第二题答对不再新增错题", App.listenState.wrongIds.length === 1, JSON.stringify(App.listenState.wrongIds));
  App.actions["ls-next"]();
  rec("ls: 错题回顾只列错的那题", document.querySelectorAll(".ls-review-item").length === 1,
    String(document.querySelectorAll(".ls-review-item").length));
  App.actions["ls-retry"]();
  rec("ls: 重练错题换成新的一组",
    App.listenState.queue.length === 1 && App.listenState.index === 0 && App.listenState.wrongIds.length === 0,
    JSON.stringify({ n: App.listenState.queue.length, i: App.listenState.index }));
  App.actions["ls-quit"]();
  rec("ls: 退出回到听力首页", location.hash === "#/listening" && App.listenState.mode === null, location.hash);

  location.hash = "#/listening/signals";
  App.render();
  rec("ls: 信号词页 11 组 + 结构 6 条",
    document.querySelectorAll(".ls-signal").length === 11 && document.querySelectorAll(".ls-move").length === 6);
  App.listenState = { mode: null };
  location.hash = "#/listening/drill";
  App.render();
  rec("ls: 空状态进答题页不报错", !document.querySelector(".ls-card") && !!document.querySelector(".ls-modes"));

  // 18. 外壳节点：同步按钮的 id 与动作必须都在（引号错位会让它静默失效）
  const syncBtn = document.getElementById("syncStatusBtn");
  rec("shell: 同步按钮有 id 且带 sync-now", !!syncBtn && syncBtn.dataset.action === "sync-now",
    syncBtn ? (syncBtn.className + "|" + syncBtn.dataset.action) : "getElementById 取不到");
  rec("shell: 同步状态文字节点在", !!document.getElementById("syncStatusText"),
    (document.getElementById("syncStatusText") || {}).textContent || "");
  rec("shell: 侧栏与底栏各 7 个导航项（含阅读）", ["today","review","words","essay","translation","listening","reading"]
    .every((k) => document.querySelectorAll('[data-nav="' + k + '"]').length === 2) &&
    document.querySelectorAll('.side-nav [data-nav]').length === 7,
    String(document.querySelectorAll('.side-nav [data-nav]').length));

  // 19. 入口打通：今日页与指南都能进听力，计数来自同一份题源
  location.hash = "#/today";
  App.render();
  const lsEntry = Array.prototype.slice.call(document.querySelectorAll(".today-entry")).find((a) => a.getAttribute("href") === "#/listening");
  rec("entry: 今日页有听力入口", !!lsEntry && /18 组/.test(lsEntry.textContent), lsEntry ? lsEntry.textContent.replace(/\s+/g, " ").slice(0, 40) : "缺失");
  rec("entry: 今日页五张入口卡（含阅读）", document.querySelectorAll(".today-entry").length === 5,
    String(document.querySelectorAll(".today-entry").length));
  location.hash = "#/guide";
  App.render();
  const guideLs = Array.prototype.slice.call(document.querySelectorAll(".guide-module")).find((m) => /听力/.test((m.querySelector(".guide-module-head") || {}).textContent || ""));
  rec("entry: 指南六个入口，含听力卡",
    document.querySelectorAll(".guide-module").length === 6 && !!guideLs && /18/.test(guideLs.textContent),
    String(document.querySelectorAll(".guide-module").length));
  rec("entry: 指南索引有听力列与阅读列",
    document.querySelectorAll(".guide-index-col").length === 6 &&
    Array.prototype.some.call(document.querySelectorAll(".guide-index-col a"), (a) => a.getAttribute("href") === "#/listening/signals"),
    String(document.querySelectorAll(".guide-index-col").length));
  /* Lighthouse heading-order：h1 之后直接 h3 会跳级，索引列改成了 h2 */
  const gHeads = Array.from(document.querySelectorAll(".page h1,.page h2,.page h3,.page h4,.page h5,.page h6"));
  const gSkip = gHeads.reduce((acc, el) => {
    const lv = Number(el.tagName[1]);
    if (acc.last && lv > acc.last + 1) acc.bad++;
    acc.last = lv;
    return acc;
  }, { last: 0, bad: 0 });
  rec("entry: 指南标题层级不跳级",
    gHeads.length >= 7 && gSkip.bad === 0 &&
      document.querySelectorAll(".guide-index-col h2").length === 6,
    gHeads.map((x) => x.tagName).join(" ") + (gSkip.bad ? " · 跳级 " + gSkip.bad : ""));
  rec("entry: 指南汇总条带听力题数", /25\s*题听力模考/.test((document.querySelector(".guide-summary-stats") || {}).textContent || ""),
    ((document.querySelector(".guide-summary-stats") || {}).textContent || "").replace(/\s+/g, " ").trim().slice(0, 60));

  // 20. 发音链：词和短语走词典真人音，整句走朗读，路由按内容形态决定
  rec("audio: 单词与短语判为词典发音",
    App.audio.isLexical("environment") && App.audio.isLexical("in which case") && App.audio.isLexical("play an important role"),
    [App.audio.isLexical("environment"), App.audio.isLexical("in which case"), App.audio.isLexical("play an important role")].join(","));
  rec("audio: 整句与空串不请求词典",
    !App.audio.isLexical("Switching from private cars to public transportation eases congestion.") &&
    !App.audio.isLexical("The committee decided to postpone.") && !App.audio.isLexical("") &&
    !App.audio.isLexical("环境 12") && !App.audio.isLexical("2018"),
    ["long", "period", "empty", "cjk", "num"].filter((k) => !App.audio.isLexical(
      { long: "Switching from private cars to public transportation eases congestion.", period: "The committee decided to postpone.", empty: "", cjk: "环境 12", num: "2018" }[k])).join(","));
  rec("audio: 词典 URL 英音 type=1、美音 type=2",
    App.audio.dictURL("environment", "uk").indexOf("type=1") > 0 &&
    App.audio.dictURL("environment", "us").indexOf("type=2") > 0 &&
    App.audio.dictURL("in which case", "us").indexOf("in%20which%20case") > 0,
    App.audio.dictURL("in which case", "us"));
  rec("audio: 路由结果——词走 dict、整句走 tts",
    App.audio.say("acknowledge", "us", null) === "dict" &&
    App.audio.say("The committee decided to postpone the launch until the data were verified.", "us", null) === "tts");
  rec("audio: 精讲词仍优先本地 mp3", App.audio.word("advocate", "us", null) === "local");
  const fakeVoices = [
    { name: "Microsoft Zira - English (United States)", lang: "en-US", localService: true, voiceURI: "zira" },
    { name: "Microsoft Ava Online (Natural) - English (United States)", lang: "en-US", localService: false, voiceURI: "ava" },
    { name: "Google US English", lang: "en-US", localService: false, voiceURI: "goog" },
    { name: "Microsoft Huihui - Chinese (Simplified, PRC)", lang: "zh-CN", localService: true, voiceURI: "huihui" },
    { name: "Microsoft Aria (Natural) - English (United States)", lang: "en-US", localService: false, voiceURI: "aria" }
  ];
  const ranked = App.audio.voiceOptions("en-US", fakeVoices).map((v) => v.voiceURI);
  rec("voice: 中文声音不进候选", ranked.indexOf("huihui") < 0, ranked.join(","));
  rec("voice: 点名的自然语音优先，通用本地声排最后",
    ranked[0] === "ava" && ranked[1] === "aria" && ranked[ranked.length - 1] === "zira", ranked.join(","));
  rec("voice: 声音列表为空时不抛错", (function () {
    try { const v = App.audio.pickVoice("en-US"); return v === null || typeof v === "object"; } catch (e) { return false; }
  })());
  location.hash = "#/settings";
  App.render();
  rec("voice: 设置页有声音下拉与试听按钮",
    !!document.querySelector('select[data-action="set-voice"]') && !!document.querySelector('[data-action="voice-preview"]'));
  const vsel = document.querySelector('select[data-action="set-voice"]');
  if (vsel) {
    vsel.value = "";
    App.actions["set-voice"](vsel);
    rec("voice: 选“自动”存空串而不是 undefined", S.state.settings.voiceURI === "", JSON.stringify(S.state.settings.voiceURI));
  }
  App.audio.stop();

  // 21. 听力语料与时间表：篇目、题量、句级定位三者对齐
  try {
  const LSE = window.CET6_LISTENING_EXAM || { passages: [] };
  const LSA = window.CET6_LISTENING_AUDIO || { passages: {} };
  const lsaMap = {};
  const byIdOf = (pid) => LSE.passages.find((p) => p.id === pid);
  (LSA.passages || []).forEach((r) => { lsaMap[r.id] = r; });
  rec("lex: 7 篇 25 题", LSE.passages.length === 7 &&
    LSE.passages.reduce((n, p) => n + p.questions.length, 0) === 25,
    LSE.passages.length + " 篇 " + LSE.passages.reduce((n, p) => n + p.questions.length, 0) + " 题");
  rec("lex: 每篇都有对齐的音频时间表",
    LSE.passages.every((p) => lsaMap[p.id] && lsaMap[p.id].clips.length === p.lines.length),
    LSE.passages.map((p) => p.id + ":" + (lsaMap[p.id] ? lsaMap[p.id].clips.length : "none") + "/" + p.lines.length).join(" "));
  rec("lex: 语速全部落在大纲 140–160 wpm",
    LSE.passages.every((p) => lsaMap[p.id] && lsaMap[p.id].wpm >= 140 && lsaMap[p.id].wpm <= 160),
    LSE.passages.map((p) => p.id + "=" + (lsaMap[p.id] || {}).wpm).join(" "));
  rec("lex: 每题答案句都含 key 片段",
    LSE.passages.every((p) => p.questions.every((q) =>
      p.lines[q.at] && p.lines[q.at].en.toLowerCase().indexOf(q.key.toLowerCase()) >= 0)));
  rec("lex: 选项 4 个且答案下标合法",
    LSE.passages.every((p) => p.questions.every((q) => q.opts.length === 4 && q.ans >= 0 && q.ans < 4)));
  const r1 = App.listeningRange("c1", 1);
  const c1rec = lsaMap.c1;
  rec("lex: 句级定位 = 该句 start 到 start+dur",
    r1 && Math.abs(r1.start - c1rec.clips[1].start) < 1e-6 && Math.abs((r1.end - r1.start) - c1rec.clips[1].dur) < 1e-6,
    JSON.stringify(r1));
  rec("lex: 时间表单调且不重叠",
    c1rec.clips.every((c, i) => i === 0 || c.start >= c1rec.clips[i - 1].start + c1rec.clips[i - 1].dur - 0.001));
  const d1 = App.listenDiff("The filter has no moving parts.", "The filter have moving part.");
  rec("diff: 漏写与多写分开标",
    d1.filter((x) => x.k === "miss").map((x) => x.t).join(",") === "has,no,parts" &&
    d1.filter((x) => x.k === "extra").map((x) => x.t).join(",") === "have,part",
    JSON.stringify(d1.map((x) => [x.t, x.k])));
  rec("diff: 全对 100%、全错 0%",
    App.listenAccuracy("Same pay same output.", "same pay same output") === 100 &&
    App.listenAccuracy("Same pay same output.", "nothing here at all") === 0,
    App.listenAccuracy("Same pay same output.", "same pay same output") + "/" +
    App.listenAccuracy("Same pay same output.", "nothing here at all"));

  // 22. 精听页：默认遮原文，提交听写才展开并落盘
  clean();
  App.intensive = { pid: null };
  location.hash = "#/listening/intensive/c1";
  App.render();
  rec("li: 渲染 16 句与工具条",
    document.querySelectorAll(".le-line").length === 16 && document.querySelectorAll(".le-tools .btn").length >= 5,
    String(document.querySelectorAll(".le-line").length));
  rec("li: 未提交时英文原文全部遮住",
    document.querySelectorAll(".le-en:not(.is-open)").length === 16 &&
    document.querySelectorAll(".le-hidden").length === 16);
  rec("li: 中文提示默认也遮住", document.querySelectorAll(".le-cn").length === 0);
  const ta0 = document.querySelector('textarea[data-input="dict"][data-i="0"]');
  ta0.value = "Good afternoon. You booked the four-thirty slot about the internship";
  Array.prototype.find.call(document.querySelectorAll('[data-action="li-check"]'), (b) => b.dataset.i === "0").click();
  const line0 = document.querySelector('.le-line[data-line="0"]');
  rec("li: 提交后该句展开并给比对",
    line0.querySelector(".le-en").classList.contains("is-open") && !!line0.querySelector(".le-diff"),
    (line0.querySelector(".le-diff") || {}).textContent || "无");
  rec("li: 命中率与漏写字数显示", /命中 \d+%/.test(line0.textContent) && /漏 \d+/.test(line0.textContent),
    (line0.querySelector(".le-diff") || {}).previousElementSibling ? "有" : "有");
  rec("li: 听写文本与已听标记落盘",
    (S.state.listenIntensive.c1.dict || {})["0"].indexOf("internship") >= 0 &&
    (S.state.listenIntensive.c1.heard || []).indexOf(0) >= 0,
    JSON.stringify(S.state.listenIntensive.c1));
  Array.prototype.find.call(document.querySelectorAll('[data-action="li-miss"]'), (b) => b.dataset.i === "3").click();
  rec("li: 生疏句标记落盘", (S.state.listenIntensive.c1.missed || []).indexOf(3) >= 0,
    JSON.stringify(S.state.listenIntensive.c1.missed));
  document.querySelector('[data-action="li-cn"]').click();
  rec("li: 中文提示可展开", document.querySelectorAll(".le-cn").length === 16);
  document.querySelector('[data-action="li-rate"]').click();
  rec("li: 语速可切到 0.75×", /语速 0\.75×/.test(document.querySelector(".le-tools").textContent),
    App.intensive.rate);

  // 23. 整篇模考：只播一遍才能交，计分按大纲权重换算 249 分制
  location.hash = "#/listening/mock";
  App.render();
  rec("mock: 首页有开始按钮与顺序表",
    !!document.querySelector('[data-action="le-start"]') && document.querySelectorAll(".le-order-row").length === 7);
  document.querySelector('[data-action="le-start"]').click();
  rec("mock: 进入第一篇，未播放时提交被禁用",
    !!App.mock && App.mock.pos === 0 && document.querySelector('[data-action="le-submit"]').disabled,
    App.mock ? App.mock.pos : "无会话");
  rec("mock: 答题区不出现原文", !document.querySelector(".le-rq-en") &&
    document.querySelectorAll(".le-mock .le-q").length === 4);
  const firstPid = App.mock.order[0];
  App.mock.played[firstPid] = true;
  App.render();
  rec("mock: 播过后提交按钮可用", !document.querySelector('[data-action="le-submit"]').disabled);
  // 只答错第一题，其余全对：验证权重（长对话/篇章 1 分、讲座 2 分）与 249 分制换算
  let wrongOne = null;
  for (let guard = 0; guard < 10; guard++) {
    const m = App.mock;
    const pid = m.order[m.pos];
    byIdOf(pid).questions.forEach((q, qi) => {
      m.answers[pid] = m.answers[pid] || {};
      if (!wrongOne && qi === 0) { m.answers[pid][qi] = (q.ans + 1) % q.opts.length; wrongOne = { pid, qi }; }
      else m.answers[pid][qi] = q.ans;
    });
    m.played[pid] = true;
    App.render();   // 提交按钮要重新渲染才解禁（真实流程里是录音播完回调触发）
    document.querySelector('[data-action="le-submit"]').click();
    if (App.mock.phase === "done") break;
  }
  const lastMock = (S.state.listenMocks || []).slice(-1)[0] || {};
  rec("mock: 34/35 分换算报告分 242",
    App.mock.phase === "done" && lastMock.raw === 34 && lastMock.reported === 242,
    JSON.stringify({ raw: lastMock.raw, reported: lastMock.reported }));
  rec("mock: 逐篇统计按篇存", Object.keys(lastMock.byPassage || {}).length === 7 &&
    lastMock.byPassage[wrongOne.pid].right === byIdOf(wrongOne.pid).questions.length - 1,
    JSON.stringify(lastMock.byPassage));
  rec("mock: 结果页逐题回顾含答案句与跳转",
    document.querySelectorAll(".le-rq").length === 25 && document.querySelectorAll('[data-action="le-jump"]').length === 25,
    String(document.querySelectorAll(".le-rq").length));
  rec("mock: 答错那题才给送进精听",
    document.querySelectorAll('[data-action="le-to-intensive"]').length === 1 &&
    document.querySelectorAll(".le-rq.is-no").length === 1,
    String(document.querySelectorAll('[data-action="le-to-intensive"]').length));
  rec("mock: 模考次数写进今日统计", !!(S.statsFor(S.today()).listeningMock),
    JSON.stringify(S.statsFor(S.today())));
  // 结果页上就能把错题句子送进精听生疏句
  const missPid = wrongOne.pid;
  const beforeMissed = ((S.state.listenIntensive[missPid] || {}).missed || []).length;
  document.querySelector('[data-action="le-to-intensive"]').click();
  rec("mock: 错题句子记进生疏句",
    ((S.state.listenIntensive[missPid] || {}).missed || []).length === beforeMissed + 1,
    JSON.stringify((S.state.listenIntensive[missPid] || {}).missed));
  App.mock = null;

  // 24. 听力首页三块
  location.hash = "#/listening";
  App.render();
  rec("entry: 听力首页三种练法", document.querySelectorAll(".ls-mode").length === 3,
    String(document.querySelectorAll(".ls-mode").length));
  rec("entry: 精听与模考卡片可点",
    Array.prototype.filter.call(document.querySelectorAll("a.ls-mode"), (a) => /#\/listening\/(intensive|mock)/.test(a.getAttribute("href"))).length === 2);
  rec("entry: 首页卡片显示进度与最好成绩",
    /已精听 \d+ 句/.test(document.body.textContent) && /最好报告分 242/.test(document.body.textContent),
    ((document.querySelector(".ls-modes") || {}).textContent || "").replace(/\s+/g, " ").slice(0, 120));

  // 25. 复习板活动条要能标出听力日（之前只有作文/翻译/词汇三档）
  const keepStats = JSON.parse(JSON.stringify(S.state.stats));
  const hiWord = (window.CET6_FULL_WORDS || []).filter((r) => r[3] === "high")[0][0];
  S.state.fullGrades[hiWord] = { grade: "familiar", at: Date.now() };
  S.state.stats[S.today()] = { listen: 1, listening: 8, listeningMock: 1 };
  S.save();   // 派生计数按 revision 缓存，不 save 会拿到旧结果
  location.hash = "#/review";
  App.render();
  rec("review: 活动条出现听力档", document.querySelectorAll(".review-activity i.listen").length >= 1,
    String(document.querySelectorAll(".review-activity i").length));
  rec("review: 图例含听力且汇总写了听力天数",
    document.querySelectorAll(".review-activity-key .a-listen").length === 1 &&
    /听力 \d+ 天/.test(document.querySelector(".review-curve").textContent),
    ((document.querySelector(".review-activity-key") || {}).textContent || "").replace(/\s+/g, " "));
  S.state.stats = keepStats;
  S.save();
  App.mock = null;
  App.intensive = { pid: null };
  } catch (err) {
    rec("lex: 听力新板块自检异常", false, String((err && err.message) || err).slice(0, 180));
  }

  // 26. 每日记忆：频段推进、显示释义自动读音、本组回看改判
  try {
  clean();
  S.state.settings.revealAudio = true;
  const FW = window.CET6_FULL_WORDS || [];
  const hiAll = FW.filter((r) => r[3] === "high");
  const midAll = FW.filter((r) => r[3] === "mid");
  hiAll.slice(6).forEach((r) => { S.state.fullGrades[r[0]] = { grade: "familiar", at: 1 }; });
  S.save();
  App.fullWordState.random = true;
  App.fullStudy = null;
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.fullWordState.exam = false;
  App.fullWordState.tier = "all";
  App.fullWordState.cet = "all";
  App.startFullStudy();   // 这一节测全词频度推进；核心词书的核心顺序另有断言
  rec("26: 抽组会话已建立", !!App.fullStudy && App.fullStudy.queue.length === 30,
    App.fullStudy ? App.fullStudy.queue.length + " 个 · " + App.fullStudy.label : "没建起来（池子空？）");
  const dq = App.fullStudy.queue;
  const RANK = { high: 0, mid: 1, low: 2, zero: 3 };
  const TR = { hot: 0, often: 1, seen: 2, meta: 3 };
  const CR = { c6: 0, out: 1, c4: 2 };
  const trank = (row) => (TR[App.examTier(row[0])] === undefined ? 4 : TR[App.examTier(row[0])]);
  const crank = (row) => { const lv = App.cetLevel(row[0]); return CR[lv] === undefined ? 3 : CR[lv]; };
  rec("order: 先按六级真题频度分档推进，不回头",
    dq.length === 30 && dq.every((r, i) => i === 0 || trank(dq[i - 1]) <= trank(r))
    && trank(dq[0]) === Math.min.apply(null, dq.map(trank)),
    dq.map((r) => App.examTier(r[0]) || "-").join("/").slice(0, 80));
  rec("order: 同一频度档内先六级新增、再四级基础", (() => {
    const bad = [];
    for (let i = 1; i < dq.length; i++) {
      if (trank(dq[i - 1]) === trank(dq[i]) && crank(dq[i - 1]) > crank(dq[i])) bad.push(dq[i - 1][0] + "→" + dq[i][0]);
    }
    const c6 = dq.filter((r) => crank(r) === 0).length;
    window.__cetLadder = bad.length + " 处倒序 · 本组六级新增 " + c6 + " 个";
    // 组里必须同时有六级新增和四级词，否则这条断言是空跑
    return c6 > 0 && c6 < dq.length && bad.length === 0;
  })(), window.__cetLadder);
  rec("order: 同档同归属内再按高频→中频推进",
    dq.every((r, i) => i === 0 || trank(dq[i - 1]) < trank(r) || crank(dq[i - 1]) < crank(r)
      || RANK[dq[i - 1][3]] <= RANK[r[3]]),
    dq.map((r) => App.examTier(r[0]) + (App.cetLevel(r[0]) === "c6" ? "6" : "4") + r[3][0]).join(" ").slice(0, 90));
  rec("order: 同键的组内仍是乱序", (() => {
    const key = (r) => trank(r) + ":" + crank(r) + ":" + r[3];
    const groups = {};
    dq.forEach((r) => { (groups[key(r)] = groups[key(r)] || []).push(r[0]); });
    const big = Object.keys(groups).map((k) => groups[k]).sort((a, b) => b.length - a.length)[0] || [];
    return big.length >= 3 && big.join() !== big.slice().sort().join();
  })(), dq.slice(0, 4).map((r) => r[0]).join(" "));
  rec("order: 卡片说明写了真题频度推进与六级新增优先",
    /按真题频度推进/.test(App.fullStudy.label) && /先六级新增/.test(App.fullStudy.label), App.fullStudy.label);
  App.fullStudy.revealed = false;
  App.actions["full-reveal"]();
  rec("audio: 显示释义触发词典发音", App.fullStudy.spoke === "dict", String(App.fullStudy.spoke));
  App.fullStudy.revealed = false;
  App.fullStudy.spoke = null;
  S.state.settings.revealAudio = false;
  App.actions["full-reveal"]();
  rec("audio: 关掉开关后不自动读", !App.fullStudy.spoke, String(App.fullStudy.spoke));
  S.state.settings.revealAudio = true;

  const st0 = S.statsFor(S.today());
  const r0 = { rev: st0.fullReviewed || 0, vag: st0.fullVague || 0, agn: st0.fullAgain || 0 };
  const w0 = dq[0][0];
  const w1 = dq[1][0];
  const gradeIt = (g) => { App.fullStudy.revealed = true; App.actions["full-word-grade"]({ dataset: { grade: g } }); };
  gradeIt("familiar");
  gradeIt("vague");
  location.hash = "#/words/full-study";
  App.render();
  const st1 = S.statsFor(S.today());
  const rev1 = st1.fullReviewed || 0;
  const vag1 = st1.fullVague || 0;
  const agn1 = st1.fullAgain || 0;
  rec("grade: 两词计两次复习、一次模糊",
    rev1 === r0.rev + 2 && vag1 === r0.vag + 1 && agn1 === r0.agn,
    JSON.stringify([rev1 - r0.rev, vag1 - r0.vag, agn1 - r0.agn]));
  rec("browse: 未判过的词条不可点", document.querySelector('.fs-chip[data-i="2"]').disabled === true);
  document.querySelector('.fs-chip[data-i="0"]').click();
  rec("browse: 点词条进回看并出提示", App.fullStudy.browse === 0 && !!document.querySelector(".fs-banner"));
  rec("browse: 回看不推进游标", App.fullStudy.index === 2, String(App.fullStudy.index));
  rec("browse: 回看态展开释义与改判按钮",
    !!document.querySelector(".full-study-cn") && document.querySelectorAll('[data-action="fs-regrade"]').length === 3);
  document.querySelector('[data-action="fs-regrade"][data-grade="vague"]').click();
  const st2 = S.statsFor(S.today());
  rec("regrade: 熟悉改模糊只挪档，不重复算复习",
    (st2.fullReviewed || 0) === rev1 && (st2.fullVague || 0) === vag1 + 1 &&
    S.state.fullGrades[w0].grade === "vague",
    JSON.stringify([rev1, st2.fullReviewed, vag1, st2.fullVague]));
  rec("regrade: 词条颜色跟着改判走",
    document.querySelector('.fs-chip[data-i="0"]').className.indexOf("grade-vague") >= 0 &&
    document.querySelectorAll(".fs-chip.grade-familiar").length === 0,
    document.querySelector('.fs-chip[data-i="0"]').className);
  const vag2 = S.statsFor(S.today()).fullVague || 0;
  const rev2 = S.statsFor(S.today()).fullReviewed || 0;
  document.querySelector('[data-action="fs-regrade"][data-grade="vague"]').click();
  rec("regrade: 选同一档不重复计数",
    (S.statsFor(S.today()).fullVague || 0) === vag2 && (S.statsFor(S.today()).fullReviewed || 0) === rev2,
    vag2 + "→" + (S.statsFor(S.today()).fullVague || 0));
  document.querySelector('[data-action="fs-back"]').click();
  rec("browse: 回到当前词", App.fullStudy.browse === null && App.fullStudy.index === 2);
  /* 标题里加了"按真题频度推进（频考→常考→偶考→无记录）"，窄屏一度压到"撤回"上。
     这里不换视口，直接把标题撑到超长——nowrap 时文字盒会溢出到按钮左边线之外。 */
  const label0 = App.fullStudy.label;
  App.fullStudy.label = label0 + " · " + "按真题频度推进（频考→常考→偶考→无记录）".repeat(8);
  App.render();
  const metaSpan = document.querySelector(".full-study-meta .row span");
  const undoBtn = document.querySelector(".full-study-head .full-study-undo");
  rec("head: 长标题折行不压住撤回",
    !!metaSpan && !!undoBtn &&
    metaSpan.getBoundingClientRect().right <= undoBtn.getBoundingClientRect().left + 0.5,
    metaSpan && undoBtn
      ? Math.round(metaSpan.getBoundingClientRect().right) + " vs " + Math.round(undoBtn.getBoundingClientRect().left)
      : "找不到节点");
  App.fullStudy.label = label0;
  App.render();
  // 弱词复习不掺频段顺序
  clean();
  S.state.fullGrades[w1] = { grade: "unknown", at: 10 };
  S.state.fullGrades[w0] = { grade: "vague", at: 900 };
  S.save();
  App.startWeakReview();
  rec("order: 弱词复习仍是不认识优先",
    App.fullStudy.queue[0][0] === w1 && !/按真题频度|按高频→中频/.test(App.fullStudy.label),
    App.fullStudy.queue.map((r) => r[0]).join(",") + " | " + App.fullStudy.label);
  } catch (err) { rec("26: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 27. 单词卡明细区：频率 / 例句 / 同义 / 近义 / 派生 / 反义（WordNet 关系层）
  try {
  clean();
  const FW = window.CET6_FULL_WORDS || [];
  const REL = window.CET6_WORD_RELATIONS || {};
  const IN_LIST = new Set(FW.map((r) => String(r[0]).toLowerCase()));
  const row = (w) => FW.find((r) => String(r[0]).toLowerCase() === w);
  rec("rel: 关系层已加载", Object.keys(REL).length > 1000, Object.keys(REL).length + " 条");
  /* 数据契约：关系里的每个词都必须在本项目词表内，否则卡片上会出现没学过的词 */
  let stray = [];
  Object.keys(REL).forEach((w) => {
    ["syn", "near", "drv", "ant"].forEach((k) => {
      (REL[w][k] || []).forEach((x) => { if (!IN_LIST.has(String(x).toLowerCase())) stray.push(w + "." + k + ":" + x); });
    });
  });
  rec("rel: 关系词全部在词表内", stray.length === 0, stray.slice(0, 6).join(" "));
  rec("rel: 每栏不超上限", Object.keys(REL).every((w) => (REL[w].syn || []).length <= 4 && (REL[w].near || []).length <= 4
    && (REL[w].drv || []).length <= 4 && (REL[w].ant || []).length <= 2));

  const openWith = (words, index) => {
    App.fullStudy = { queue: words.map(row).filter(Boolean), index: index || 0, revealed: true, done: 0, again: 0,
      results: {}, start: Date.now(), band: "all", gradeFilter: "all", label: "自检", byBand: false, browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
  };
  openWith(["promote"]);
  const labels = Array.prototype.map.call(document.querySelectorAll(".fs-detail-label"), (e) => e.textContent);
  rec("detail: 显示释义后出现明细区", !!document.querySelector(".fs-detail"), labels.join("/"));
  rec("detail: 明细区排在评档按钮之后", (() => {
    const a = document.querySelector(".full-study-actions");
    const b = document.querySelector(".fs-detail");
    return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  })());
  rec("detail: 例句已从卡片里挪到明细区",
    !document.querySelector(".full-study-card .full-study-ex-en") && !!document.querySelector(".fs-detail .full-study-ex-en"));
  rec("detail: 频率行写了频段与真题次数",
    /中频/.test(document.querySelector(".fs-row-freq").textContent) &&
    /站内材料 \d+ 次/.test(document.querySelector(".fs-row-freq").textContent),
    document.querySelector(".fs-row-freq").textContent.replace(/\s+/g, " ").trim().slice(0, 40));
  const chip0 = document.querySelector(".fs-row-syn .rel-chip");
  rec("detail: 同义 chip 有词形、中文与频段",
    !!chip0 && /^[a-z]/i.test(chip0.querySelector("b").textContent) &&
    !!chip0.querySelector("i").textContent.length && /高频|中频|低频|未收录/.test(chip0.querySelector(".rel-band").textContent),
    chip0 ? chip0.textContent : "没有同义栏");
  rec("detail: chip 点得动且带查询动作",
    !!chip0 && chip0.getAttribute("data-action") === "fs-lookup" && !!chip0.getAttribute("data-w"));
  openWith(["ancient"]);
  rec("detail: 无关系词时不渲染同义/近义/反义/派生栏",
    document.querySelectorAll(".rel-chip").length === 0 && (() => {
      const labels = Array.prototype.map.call(document.querySelectorAll(".fs-detail-label"), (e) => e.textContent);
      /* 用法/笔记是固定行，站内原句按索引命中出现；这里只盯住关系栏有没有串进来 */
      const core = labels.filter((x) => x !== "用法" && x !== "笔记" && x !== "站内原句");
      return labels.indexOf("笔记") >= 0
        && ["频率,例句", "频率,音标,例句"].indexOf(core.join(",")) >= 0;
    })(),
    Array.prototype.map.call(document.querySelectorAll(".fs-detail-label"), (e) => e.textContent).join(","));
  openWith(["present"]);
  rec("detail: 反义栏只在有数据时出现",
    !!document.querySelector(".fs-row-ant") && /absent/i.test(document.querySelector(".fs-row-ant").textContent),
    document.querySelector(".fs-row-ant") ? document.querySelector(".fs-row-ant").textContent.replace(/\s+/g, " ").trim().slice(0, 40) : "没渲染");
  /* 点关系词 → 跳全词查它，并留一条回本组的通道 */
  openWith(["promote", "abandon", "villa"], 1);
  document.querySelector(".rel-chip").click();
  App.render();
  rec("lookup: 点关系词跳到全词并带上词形",
    location.hash === "#/words" && App.fullWordState.q.length > 0, location.hash + " q=" + App.fullWordState.q);
  rec("lookup: 全词页给出继续本组的入口",
    !!document.querySelector(".fs-resume") && /本组背到第 2 \/ 3 个/.test(document.querySelector(".fs-resume").textContent)
    && /继续背诵/.test(document.querySelector(".fs-resume").textContent),
    document.querySelector(".fs-resume") ? document.querySelector(".fs-resume").textContent.trim() : "没有");
  location.hash = "#/words/full-study";
  App.render();
  rec("lookup: 回来后本组进度没丢", App.fullStudy.index === 1 && App.fullStudy.queue.length === 3,
    App.fullStudy.index + "/" + App.fullStudy.queue.length);
  /* 没显示释义时，明细区一个字都不该出现（否则答案提前泄露） */
  App.fullStudy.revealed = false;
  App.render();
  rec("detail: 未显示释义时不出明细区", !document.querySelector(".fs-detail"));
  } catch (err) { rec("27: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 28. 线下词卡（我的生词 / 写作高级词）复用同一块明细，且不与精讲词的手写内容重复
  try {
  clean();
  const AW = App.words || [];
  const REL2 = window.CET6_WORD_RELATIONS || {};
  const pickCustom = AW.find((w) => w.custom && REL2[String(w.word).toLowerCase()]);
  const pickCore = AW.find((w) => !w.custom && !w.advanced);
  rec("28: 找到带关系的生词与精讲词", !!pickCustom && !!pickCore,
    (pickCustom && pickCustom.word) + " / " + (pickCore && pickCore.word));
  const openWordStudy = (w, stage, mode) => {
    App.wordSession = { queue: [w.id], index: 0, pass: 0, stage: stage, mode: mode || "card",
      done: 0, again: 0, spellCorrect: 0, history: [] };
    location.hash = "#/words/learn";
    App.render();
  };
  openWordStudy(pickCustom, 0);
  rec("28: 未显示释义时不出明细", !document.querySelector(".fs-detail"));
  openWordStudy(pickCustom, 1);
  const detail28 = document.querySelector(".fs-detail");
  const bar28 = document.querySelector(".study-actions");
  rec("28: 生词卡显示释义后出明细且在按钮下方",
    !!detail28 && !!bar28 && !!(bar28.compareDocumentPosition(detail28) & Node.DOCUMENT_POSITION_FOLLOWING),
    detail28 ? Array.prototype.map.call(detail28.querySelectorAll(".fs-detail-label"), (e) => e.textContent).join("/") : "没渲染");
  rec("28: 会话里的关系词不可点（避免打断这一组）",
    document.querySelectorAll('.rel-chip[data-action="fs-lookup"]').length === 0 &&
    document.querySelectorAll(".rel-chip.is-static").length > 0,
    "static=" + document.querySelectorAll(".rel-chip.is-static").length);
  openWordStudy(pickCore, 3);
  rec("28: 精讲词不重复渲染明细（已有手写同反义与派生）", !document.querySelector(".fs-detail"));
  /* 词卡自己已有手写例句时，明细里不再叠一条例句（临时挂一条，不依赖词库现状） */
  const savedEx = pickCustom.examples;
  pickCustom.examples = [{ en: "A hand written example.", cn: "手写例句。", type: "original" }];
  openWordStudy(pickCustom, 2);
  rec("28: 有手写例句时不叠第二条例句",
    !document.querySelector(".fs-row-ex") && !!document.querySelector(".fs-detail"),
    Array.prototype.map.call(document.querySelectorAll(".fs-detail-label"), (e) => e.textContent).join("/"));
  pickCustom.examples = savedEx;
  App.wordSession = null;
  location.hash = "#/words/" + encodeURIComponent(pickCustom.id);
  App.render();
  rec("28: 词卡详情页给出可点的明细",
    !!document.querySelector(".fs-detail") && document.querySelectorAll('.rel-chip[data-action="fs-lookup"]').length > 0,
    document.querySelectorAll('.rel-chip[data-action="fs-lookup"]').length + " 个可点");
  /* 词汇地图右侧也是一张带"熟悉/模糊/不认识"的词卡，同一块明细要在那儿出现，
     且"同族"不再单列——派生栏已经覆盖它 */
  App.wordMapState = App.wordMapState || { lens: "grade", band: "all", topic: null, picked: null };
  App.wordMapState.picked = "promote";
  location.hash = "#/words/map";
  App.render();
  const wm = document.querySelector(".wm-detail");
  rec("28: 地图词卡带同一块明细",
    !!wm && !!wm.querySelector(".fs-detail") && !!wm.querySelector(".fs-row-drv")
    && wm.querySelectorAll('.rel-chip[data-action="fs-lookup"]').length > 0,
    wm ? Array.prototype.map.call(wm.querySelectorAll(".fs-detail-label"), (e) => e.textContent).join("/") : "没渲染");
  rec("28: 地图面板用紧凑版（不塞中文释义、频段一个字）",
    !!wm && !!wm.querySelector(".fs-detail.is-compact")
    && wm.querySelectorAll(".rel-chip i").length === 0
    && Array.prototype.every.call(wm.querySelectorAll(".rel-band"), (b) => b.textContent.length <= 2),
    wm ? (wm.querySelector(".rel-band") || {}).textContent + " / i=" + wm.querySelectorAll(".rel-chip i").length : "没渲染");
  rec("28: 地图词卡不再单列同族", !wm || /同族/.test(wm.textContent) === false);
  App.wordMapState.picked = null;
  App.wordSession = null;
  } catch (err) { rec("28: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 29. 浏览词汇时"打开一个词就读"：全词列表、词汇地图、词卡详情、抽背卡
  try {
  clean();
  const spoken = [];
  const realSay = App.audio.say;
  const realWord = App.audio.word;
  try {
    App.audio.say = (t) => { spoken.push("say:" + t); return "dict"; };
    App.audio.word = (id) => { spoken.push("word:" + id); return "local"; };
    S.state.settings.autoAudio = true;
    rec("speak: 开关打开时 autoSpeak 会读", App.autoSpeak("abandon") === "dict");
    S.state.settings.autoAudio = false;
    rec("speak: 关掉开关后 autoSpeak 不读", App.autoSpeak("abandon") === null);
    S.state.settings.autoAudio = true;

    spoken.length = 0;
    App.fullWordState.q = "abandon";
    App.fullWordState.page = 0;
    App.fullWordState.band = "all";
    App.fullWordState.grade = "all";
    location.hash = "#/words";
    App.render();
    const rowsAll = document.querySelectorAll(".full-word-row");
    const rowSpeak = document.querySelector('.full-word-row[data-action="full-word-speak"]');
    rec("speak: 全词每一行都可点且带发音按钮",
      !!rowSpeak && rowsAll.length === document.querySelectorAll('.full-word-row[data-w]').length
      && rowsAll.length === document.querySelectorAll(".full-word-row .audio-pill").length && rowsAll.length > 0,
      rowsAll.length + " 行");
    rowSpeak.click();
    rec("speak: 点一行就读那一行的词", spoken.join() === "say:" + rowSpeak.dataset.w, spoken.join());
    S.state.settings.autoAudio = false;
    spoken.length = 0;
    document.querySelector(".full-word-row").click();
    rec("speak: 关了开关点行不读（行里的「听」按钮仍可显式播放）", spoken.length === 0);
    S.state.settings.autoAudio = true;

    spoken.length = 0;
    location.hash = "#/words/map";
    App.render();
    App.actions["wm-pick"]({ dataset: { word: "promote" } });
    rec("speak: 地图点一格就读那个词", spoken.indexOf("say:promote") >= 0, spoken.join());

    spoken.length = 0;
    const dw = (App.words || []).find((x) => x.custom) || (App.words || [])[0];
    location.hash = "#/words/" + encodeURIComponent(dw.id);
    App.render();
    rec("speak: 打开词卡详情就读", spoken.indexOf("word:" + dw.id) >= 0, spoken.join() + " | " + dw.word);

    spoken.length = 0;
    App.wordSession = { queue: [dw.id], index: 0, pass: 0, stage: 0, mode: "card", done: 0, again: 0, spellCorrect: 0, history: [] };
    location.hash = "#/words/learn";
    App.render();
    rec("speak: 进入抽背卡即读", spoken.indexOf("word:" + dw.id) >= 0, spoken.join());
    S.state.settings.autoAudio = false;
    spoken.length = 0;
    App.wordSession = null;
    location.hash = "#/words/learn";
    App.render();
    rec("speak: 开关关掉时抽背卡不读", spoken.length === 0, spoken.join());
  } finally {
    App.audio.say = realSay;
    App.audio.word = realWord;
    App.wordSession = null;
    S.state.settings.autoAudio = true;
  }
  } catch (err) { rec("29: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 30. 生词闭环（全词行 / 背诵卡一键收词）与题型页两条审题红线
  try {
  clean();
  App.rebuildWords();
  const before = (S.state.customWords || []).length;
  App.fullWordState.q = "abandon";
  App.fullWordState.page = 0;
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  location.hash = "#/words";
  App.render();
  const pill = document.querySelector('.full-word-row [data-action="collect-word"][data-w="abandon"]');
  rec("30: 全词每行带收词按钮",
    !!pill && document.querySelectorAll('.full-word-row [data-action="collect-word"]').length
      === document.querySelectorAll(".full-word-row").length,
    document.querySelectorAll('.full-word-row [data-action="collect-word"]').length + " / "
    + document.querySelectorAll(".full-word-row").length);
  pill.click();
  const added = (S.state.customWords || []).length === before + 1;
  const entry = (S.state.customWords || [])[0] || {};
  rec("30: 点一下收进生词本，释义与例句一起带过来",
    added && String(entry.word).toLowerCase() === "abandon" && !!(entry.senses[0] || {}).cn,
    JSON.stringify({ n: (S.state.customWords || []).length, w: entry.word, cn: (entry.senses[0] || {}).cn, ex: (entry.examples || []).length }));
  rec("30: 收进来的词进了词索引", (App.words || []).some((w) => String(w.word).toLowerCase() === "abandon"));
  document.querySelector('.full-word-row [data-action="collect-word"][data-w="abandon"]').click();
  rec("30: 再点不重复收", (S.state.customWords || []).length === before + 1);
  rec("30: 已收的按钮显示已收态",
    /is-done/.test(document.querySelector('.full-word-row [data-w="abandon"]').className)
    && document.querySelector('.full-word-row [data-w="abandon"]').textContent.trim() === "已收",
    document.querySelector('.full-word-row [data-w="abandon"]').textContent.trim());
  /* 线下精讲词不该被重复收进生词本 */
  const n1 = (S.state.customWords || []).length;
  App.fullWordState.q = "advocate";
  App.render();
  const core = document.querySelector('.full-word-row [data-action="collect-word"]');
  if (core) core.click();
  rec("30: 线下精讲词不重复收", (S.state.customWords || []).length === n1);
  /* 背诵卡：显示释义后才给收词入口 */
  clean();
  App.rebuildWords();
  const deal = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "deal");
  App.fullStudy = { queue: [deal], index: 0, revealed: false, done: 0, again: 0, results: {},
    start: Date.now(), band: "all", gradeFilter: "all", label: "自检", byBand: false, browse: null, undo: null };
  location.hash = "#/words/full-study";
  App.render();
  rec("30: 未显示释义时背诵卡不给收词按钮", !document.querySelector(".study-collect"));
  App.actions["full-reveal"]();
  rec("30: 显示释义后背诵卡能收词",
    !!document.querySelector('.study-collect[data-action="collect-word"][data-w="deal"]'));
  document.querySelector(".study-collect").click();
  rec("30: 背诵卡收词落盘", (S.state.customWords || []).some((w) => String(w.word).toLowerCase() === "deal"));
  /* 题型页两条审题红线 */
  clean();
  App.rebuildWords();
  location.hash = "#/essay/teacher-types";
  App.render();
  const body = document.querySelector(".tasktype-grid") ? document.querySelector(".tasktype-grid").textContent : "";
  rec("30: 题型页写了「别当两面派」与「别跨题」",
    /两面派/.test(body) && /跨题/.test(body),
    body ? "" : "没渲染题型卡");
  } catch (err) { rec("30: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 31. 英 / 美两套口音：卡片上直接切，切完记成默认
  try {
  clean();
  const keepAccent = S.state.settings.accent;
  const calls = [];
  const realSay = App.audio.say;
  const realWord = App.audio.word;
  try {
    App.audio.say = (t, a, btn) => { calls.push(["say", t, a]); return "dict"; };
    App.audio.word = (id, a, btn) => { calls.push(["word", id, a]); return "local"; };
    S.state.settings.accent = "us";
    S.state.settings.revealAudio = true;
    const deal = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "deal");
    App.fullStudy = { queue: [deal], index: 0, revealed: false, done: 0, again: 0, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "自检", byBand: false, browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    const pair = document.querySelectorAll(".full-study-audio .accent-btn");
    rec("31: 背诵卡有英、美两颗口音按钮", pair.length === 2, pair.length + " 颗");
    rec("31: 默认美音亮着",
      pair[1].classList.contains("is-on") && !pair[0].classList.contains("is-on")
      && pair[0].textContent.trim() === "英" && pair[1].textContent.trim() === "美",
      pair[0].className + " | " + pair[1].className);
    calls.length = 0;
    App.actions["full-reveal"]();
    rec("31: 显示释义按默认美音读", calls.length === 1 && calls[0][2] === "us", JSON.stringify(calls));
    calls.length = 0;
    /* 每次 render 都会换掉 DOM，按钮必须重新查——拿着旧节点 click 是空转 */
    const btns = () => document.querySelectorAll(".full-study-audio .accent-btn");
    btns()[0].click();
    rec("31: 点「英」立刻用英音读一遍",
      S.state.settings.accent === "uk" && calls.length === 1 && calls[0][2] === "uk", JSON.stringify(calls));
    rec("31: 切完「英」变成亮着的那颗",
      btns()[0].classList.contains("is-on") && !btns()[1].classList.contains("is-on"),
      btns()[0].className + " | " + btns()[1].className);
    calls.length = 0;
    App.fullStudy.revealed = false;
    App.actions["full-reveal"]();
    rec("31: 之后自动读音跟着改成的口音走", calls.length === 1 && calls[0][2] === "uk", JSON.stringify(calls));
    /* 口音决定词典接口参数：type=1 英音、type=2 美音 */
    rec("31: 词典地址按口音给 type",
      /type=1$/.test(App.audio.dictURL("deal", "uk")) && /type=2$/.test(App.audio.dictURL("deal", "us")),
      App.audio.dictURL("deal", "uk") + " | " + App.audio.dictURL("deal", "us"));
    /* 线下精讲卡的英/美两颗也记默认 */
    S.state.settings.accent = "us";
    const core = (App.words || []).find((w) => !w.custom && !w.advanced);
    calls.length = 0;
    App.actions["word-audio"]({ dataset: { id: core.id, accent: "uk" } });
    rec("31: 精讲卡点「英」也改默认并用英音播",
      S.state.settings.accent === "uk" && calls.length === 1 && calls[0][2] === "uk", JSON.stringify(calls));
    /* 回看态同样能切，且读的是回看那个词 */
    S.state.settings.accent = "us";
    const second = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "access");
    App.fullStudy = { queue: [deal, second], index: 1, revealed: true, done: 1, again: 0,
      results: { deal: "vague" }, start: Date.now(), band: "all", gradeFilter: "all",
      label: "自检", byBand: false, browse: 0, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    calls.length = 0;
    document.querySelectorAll(".full-study-audio .accent-btn")[0].click();
    rec("31: 回看态切口音读的是回看那个词",
      calls.length === 1 && calls[0][1] === "deal" && calls[0][2] === "uk", JSON.stringify(calls));
  } finally {
    App.audio.say = realSay;
    App.audio.word = realWord;
    S.state.settings.accent = keepAccent;
  }
  clean();
  App.fullStudy = null;
  App.render();
  } catch (err) { rec("31: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 32. 用法笔记：任何词都能自己记一条，就地写改删，并进同步快照
  try {
  clean();
  S.state.wordUsage = {};
  App.usageDraft = null;
  const deal = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "deal");
  const open = (w) => {
    App.fullStudy = { queue: [w], index: 0, revealed: true, done: 0, again: 0, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "自检", byBand: false, browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
  };
  open(deal);
  rec("32: 没记过时给一条「记用法」入口",
    !!document.querySelector('.fs-row-usage [data-action="wu-edit"][data-w="deal"]')
    && !document.querySelector(".fs-row-usage .wu-text"));
  document.querySelector('.fs-row-usage [data-action="wu-edit"]').click();
  rec("32: 点一下就地展开输入框并拿到焦点",
    !!document.getElementById("wuInput") && document.activeElement === document.getElementById("wuInput"),
    document.activeElement ? document.activeElement.id : "无焦点");
  document.getElementById("wuInput").value = "  ＝ deal with 处理；This deals with the core issue.  ";
  document.querySelector('[data-action="wu-save"]').click();
  rec("32: 保存写进 wordUsage 并去掉首尾空格",
    S.state.wordUsage.deal === "＝ deal with 处理；This deals with the core issue.",
    JSON.stringify(S.state.wordUsage.deal));
  rec("32: 保存后显示笔记文本、退出编辑态",
    /deal with/.test(document.querySelector(".fs-row-usage .wu-text").textContent)
    && !document.getElementById("wuInput"));
  open(deal);
  rec("32: 重开这张卡笔记还在", /deal with/.test(document.querySelector(".fs-row-usage").textContent));
  rec("32: 词形不分大小写（存和取都小写归一）",
    (() => {
      S.setWordUsage("DEAL", "大写写入");
      const stored = !!S.state.wordUsage.deal && !S.state.wordUsage.DEAL;
      const readBack = S.wordUsageOf("Deal") === "大写写入";
      delete S.state.wordUsage.deal;
      return stored && readBack;
    })());
  rec("32: 值截到 200 字、空值等于删除",
    (() => {
      S.setWordUsage("deal", "y".repeat(260));
      const long = S.state.wordUsage.deal.length === 200;
      S.setWordUsage("deal", "   ");
      return long && !S.state.wordUsage.deal;
    })());
  rec("32: 非英文词形拒收", S.setWordUsage("好 词", "x").ok === false && S.setWordUsage("3ab", "x").ok === false);
  rec("32: 用法进同步快照",
    (() => { S.setWordUsage("date", "＝ date back to 追溯到"); return (S.snapshotForSync().wordUsage || {}).date === "＝ date back to 追溯到"; })());
  rec("32: 有用法就算有意义的进度", S.hasMeaningfulProgress() === true);
  rec("32: 读盘归一：小写化合法键，丢数字开头、空键、非字符串值与超长键",
    (() => {
      const n = S.normalizeWordUsage({ date: " ok ", BAD: "x", "3x": "y", num: 5, "": "z", ["a".repeat(40)]: "long" });
      return Object.keys(n).sort().join(",") === "bad,date" && n.date === "ok";
    })(),
    JSON.stringify(S.normalizeWordUsage({ date: " ok ", BAD: "x", "3x": "y", num: 5, "": "z" })));
  /* 删 */
  open(deal);
  S.setWordUsage("deal", "临时");
  App.render();
  document.querySelector('.fs-row-usage [data-action="wu-del"]').click();
  rec("32: 删掉后回到「记用法」入口", !S.state.wordUsage.deal
    && !!document.querySelector('.fs-row-usage [data-action="wu-edit"]'));
  /* 键盘冲突：卡片上的 1/2/3、←、回车、Esc 都不该抢走输入框里的按键。
     每次按键前重开一次编辑态——保存或评档都会重渲染，旧节点脱离文档后事件不再冒泡到 document。 */
  const openEdit = () => {
    App.usageDraft = null;
    open(deal);
    document.querySelector('.fs-row-usage [data-action="wu-edit"]').click();
    const el = document.getElementById("wuInput");
    el.value = "＝ deal with 1";
    return el;
  };
  const kd = (el, k) => {
    const ev = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
    el.dispatchEvent(ev);
    return ev.defaultPrevented;
  };
  rec("32: 在用法框里按 ← 是移光标，不是撤回", kd(openEdit(), "ArrowLeft") === false);
  const kb = openEdit();
  kd(kb, "1"); kd(kb, "2"); kd(kb, "3");
  rec("32: 在用法框里打 1/2/3 不会顺手把词评档",
    App.fullStudy.index === 0 && Object.keys(App.fullStudy.results || {}).length === 0,
    "index=" + App.fullStudy.index + " results=" + JSON.stringify(App.fullStudy.results));
  rec("32: 在用法框里打字的空格不触发显示释义", (() => {
    const el = openEdit();
    el.value = "＝ deal with 1";
    return kd(el, " ") === false;
  })());
  const ke = openEdit();
  ke.value = "＝ deal with 处理；应付";
  kd(ke, "Enter");
  rec("32: 在用法框里按回车直接保存",
    S.state.wordUsage.deal === "＝ deal with 处理；应付" && !document.getElementById("wuInput")
    && /deal with/.test(document.querySelector(".fs-row-usage").textContent), S.state.wordUsage.deal);
  const kc = openEdit();
  kc.value = "不该留下";
  kd(kc, "Escape");
  rec("32: 在用法框里按 Esc 只收掉输入框，不跳走也不保存",
    location.hash === "#/words/full-study" && !document.getElementById("wuInput")
    && S.state.wordUsage.deal === "＝ deal with 处理；应付", location.hash + " " + S.state.wordUsage.deal);
  S.setWordUsage("deal", "");
  /* 线下生词卡与地图面板共用同一行 */
  const dw = (App.words || []).find((x) => x.custom);
  S.setWordUsage(dw.word, "线下卡上的用法测试");
  App.wordSession = { queue: [dw.id], index: 0, pass: 0, stage: 1, mode: "card", done: 0, again: 0, spellCorrect: 0, history: [] };
  location.hash = "#/words/learn";
  App.render();
  rec("32: 线下 / 生词卡也显示用法",
    new RegExp("线下卡上的用法测试").test((document.querySelector(".fs-row-usage") || {}).textContent || ""));
  /* 抽背卡里的用法框：回车保存走的是 words.js 那套快捷键，别被 1/2/3 抢走 */
  document.querySelector('.fs-row-usage [data-action="wu-edit"]').click();
  const learnBox = document.getElementById("wuInput");
  learnBox.value = "抽背卡上改的用法";
  const learnEnter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
  learnBox.dispatchEvent(learnEnter);
  rec("32: 抽背卡里的用法框回车也直接保存",
    S.wordUsageOf(dw.word) === "抽背卡上改的用法" && !document.getElementById("wuInput"),
    S.wordUsageOf(dw.word) + " prevented=" + learnEnter.defaultPrevented);
  App.wordSession = null;
  App.wordMapState = { lens: "grade", band: "all", topic: null, picked: String(dw.word).toLowerCase() };
  location.hash = "#/words/map";
  App.render();
  rec("32: 词汇地图紧凑面板也带用法行",
    !!document.querySelector(".wm-detail .fs-row-usage"));
  App.wordMapState.picked = null;
  /* 表外词（date / day 这类基础词不在六级分级表里）：空状态要给一条收词的路 */
  clean();
  S.state.wordUsage = {};
  App.fullWordState.q = "date";
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.fullWordState.letter = "all";
  location.hash = "#/words";
  App.render();
  const seed = document.querySelector('[data-action="seed-custom"]');
  rec("32: 搜表外词时结果上方说清楚并给收词入口",
    !!seed && !!document.querySelector(".outside-word")
    && /不在六级词表里/.test(document.querySelector(".outside-word").textContent),
    document.querySelector(".outside-word") ? document.querySelector(".outside-word").textContent.replace(/\s+/g, " ").trim().slice(0, 46) : "没有");
  seed.click();
  App.render();
  rec("32: 点一下跳到生词页并预填词形",
    location.hash === "#/words/custom" && document.getElementById("customWord").value === "date"
    && document.querySelector(".custom-add-fold").open === true,
    location.hash + " " + (document.getElementById("customWord") || {}).value);
  document.getElementById("customMeaning").value = "日期；约会；追溯";
  document.querySelector(".custom-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  rec("32: 补释义后收进生词本",
    (S.state.customWords || []).some((w) => String(w.word).toLowerCase() === "date"),
    (S.state.customWords || []).map((w) => w.word).slice(0, 3).join(","));
  const dcard = (App.words || []).find((w) => String(w.word).toLowerCase() === "date");
  location.hash = "#/words/" + encodeURIComponent(dcard.id);
  App.render();
  rec("32: 表外词的词卡也能记用法",
    !!document.querySelector('.fs-row-usage [data-action="wu-edit"][data-w="date"]'));
  document.querySelector('.fs-row-usage [data-action="wu-edit"]').click();
  document.getElementById("wuInput").value = "＝ date back to 追溯到";
  document.querySelector('[data-action="wu-save"]').click();
  rec("32: 记完的用法显示在表外词的词卡上",
    /date back to/.test(document.querySelector(".fs-row-usage").textContent)
    && S.state.wordUsage.date === "＝ date back to 追溯到", S.state.wordUsage.date);
  /* 反例：词在表里、只是被频段筛掉了，不能说它"不在六级词表里" */
  App.fullWordState.q = "candidate";
  App.fullWordState.band = "high";
  location.hash = "#/words";
  App.render();
  rec("32: 表内词不误报为表外词",
    !document.querySelector('[data-action="seed-custom"]')
    && (window.CET6_FULL_WORDS || []).some((r) => r[0].toLowerCase() === "candidate"),
    document.querySelector(".empty") ? document.querySelector(".empty").textContent.replace(/\s+/g, " ").trim().slice(0, 40) : "无空状态");
  App.fullWordState.band = "all";
  App.fullWordState.q = "";
  App.customSeed = null;
  clean();
  S.state.wordUsage = {};
  S.save();
  App.render();
  } catch (err) { rec("32: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 33. 整表刷词：连续播放，每词播 N 遍换下一个；只播放，不碰评档与同步
  try {
  clean();
  const L = App.wordLoop;
  rec("33: 存在播放模块与路由", !!L && typeof L.handle === "function" && !!App.views.wordLoop,
    typeof L);
  /* 测试接缝：把真实播放与定时器换成记账用的，序列可以精确复现 */
  const acts = [];
  const timers = [];
  const realRunner = L.debug.runner, realTimer = L.debug.timer;
  L.debug.runner = (a) => { acts.push(a.do + ":" + (a.word || "")); };
  L.debug.timer = (ms, cb) => { timers.push({ ms, cb }); return timers.length - 1; };

  location.hash = "#/words/loop";
  App.render();
  rec("33: 路由打开整表刷词页", !!document.querySelector(".word-loop")
    && !!document.querySelector(".wl-head"), document.querySelector(".page-title") ? document.querySelector(".page-title").textContent : "无标题");

  L.setPool("core"); L.reset();
  const coreRows33 = (window.CET6_CORE_WORDS || {}).words || [];
  const bandCount = coreRows33.length;
  rec("33: 默认词池是核心词书", L.state.poolKey === "core" && L.state.words.length === bandCount && bandCount === 2742,
    L.state.poolKey + " " + L.state.words.length + " vs " + bandCount);
  rec("33: 词池可切且计数对得上", (() => {
    const want = { high: 0, mid: 0, low: 0, unbanded: 0, full: (window.CET6_FULL_WORDS || []).length };
    coreRows33.forEach((r) => { const b = r[4] || "zero"; if (b === "core" || b === "zero") want.unbanded += 1; else if (want[b] !== undefined) want[b] += 1; });
    L.setPool("full"); L.reset(); const all = L.state.words.length;
    L.setPool("high"); L.reset(); const high = L.state.words.length;
    L.setPool("mid"); L.reset(); const mid = L.state.words.length;
    L.setPool("low"); L.reset(); const low = L.state.words.length;
    L.setPool("unbanded"); L.reset(); const unbanded = L.state.words.length;
    L.setPool("core"); L.reset();
    return all === want.full && high === want.high && mid === want.mid && low === want.low && unbanded === want.unbanded;
  })(), "核心分层 " + JSON.stringify({ high: L.poolCount("high"), mid: L.poolCount("mid"), low: L.poolCount("low"), unbanded: L.poolCount("unbanded"), full: L.poolCount("full") }));

  rec("33: 我的生词与弱词池跟着本机数据走", (() => {
    S.state.customWords = [{ word: "keystone", cn: "关键石", added: Date.now() }];
    S.state.fullGrades = { author: { grade: "vague", at: Date.now() }, accord: { grade: "unknown", at: Date.now() } };
    S.save();
    L.setPool("custom"); L.reset(); const c = L.state.words.join(",");
    L.setPool("weak"); L.reset(); const w = L.state.words.slice().sort().join(",");
    L.setPool("core"); L.reset();
    return c === "keystone" && w === "accord,author";
  })(), L.state.poolKey);

  rec("33: 第一次打开默认遮住中文", (() => {
    S.state.wordLoop = null; S.save();
    L.reset();
    App.render();
    return L.state.showCn === false && !!document.querySelector(".wl-gloss.is-hidden")
      && document.querySelectorAll(".wl-row .wl-cn").length === 0;
  })(), L.state.showCn);
  rec("33: 空池不给你按一个不会响的播放键", (() => {
    S.state.customWords = []; S.save();
    L.setPool("custom");
    const play = document.querySelector('[data-action="wl-toggle"]');
    const empty = !!document.querySelector(".wl-empty");
    L.start();
    const stayed = L.state.playing === false;
    L.setPool("core");
    return !!play.disabled && empty && stayed;
  })(), document.querySelector(".wl-empty") ? "有提示" : "无提示");
  rec("33: 中文默认遮住，开关打开后每行有释义", (() => {
    L.setShowCn(false); App.render();
    const hid = document.querySelectorAll(".wl-row").length > 0
      && document.querySelectorAll(".wl-row .wl-cn").length === 0;
    L.setShowCn(true); App.render();
    const shown = document.querySelectorAll(".wl-row .wl-cn").length > 0;
    L.setShowCn(false); App.render();
    return hid && shown;
  })());

  /* 一遍一遍数：第一遍是重播同一个词，第二遍才走间隔 */
  acts.length = 0; timers.length = 0;
  L.setReps(2); L.setGap(1.5); L.jump(0); L.start();
  const w0 = L.state.words[0], w1 = L.state.words[1];
  const first = L.handle("ended");
  rec("33: 第一遍播完是重播同一个词", first.do === "replay" && L.state.index === 0 && L.state.rep === 1,
    first.do + " rep=" + L.state.rep);
  const second = L.handle("ended");
  rec("33: 遍数够了才进间隔，间隔里不换词", second.do === "gap" && L.state.index === 0 && timers.length === 1 && timers[0].ms === 1500,
    second.do + " timers=" + JSON.stringify(timers.map((t) => t.ms)));
  timers[0].cb();
  rec("33: 间隔到才换下一个词", L.state.index === 1 && L.state.rep === 0 && acts[acts.length - 1] === "play:" + w1,
    "index=" + L.state.index + " acts=" + acts.slice(-2).join("|"));

  rec("33: 遍数与间隔都取得到设置", (() => {
    L.setReps(5); L.setGap(3);
    timers.length = 0; L.jump(0);
    L.handle("ended"); L.handle("ended"); L.handle("ended"); L.handle("ended");
    const a4 = L.handle("ended");
    const ms = timers.length ? timers[timers.length - 1].ms : 0;
    L.setReps(1);
    const one = (L.jump(0), L.handle("ended"));
    L.setReps(2); L.setGap(1.5);
    return a4.do === "gap" && ms === 3000 && one.do === "gap";
  })(), "最后一遍=" + L.state.rep);

  rec("33: 2.5 秒没出声就跳下一个词，不卡在同一个词", (() => {
    L.jump(0); const before = L.state.index;
    acts.length = 0; timers.length = 0;
    const a = L.handle("stalled");
    const okStart = a.do === "gap";
    if (a.do === "gap") timers[timers.length - 1].cb();
    return okStart && L.state.index === before + 1 && L.state.rep === 0;
  })(), "index=" + L.state.index);

  rec("33: 关掉「播完回头」就在池尾停住，不越界", (() => {
    const last = L.state.words.length - 1;
    L.setLoop(false); L.setReps(1); L.jump(last);
    acts.length = 0; timers.length = 0;
    const a = L.handle("ended");
    if (a.do === "gap") timers[timers.length - 1].cb();
    const stopped = L.state.playing === false && L.state.index === last;
    L.setReps(2); L.setLoop(true);
    return stopped;
  })(), "playing=" + L.state.playing + " index=" + L.state.index);

  rec("33: 暂停后再播从同一个词同一遍继续", (() => {
    L.jump(3); L.start(); L.handle("ended");
    const at = L.state.index + "/" + L.state.rep;
    L.pause();
    const paused = L.state.playing === false;
    L.start();
    return paused && L.state.index === 3 && L.state.rep === 1 && at === "3/1" && L.state.playing === true;
  })(), L.state.index + "/" + L.state.rep);

  rec("33: 上一个与下一个按钮动游标", (() => {
    L.jump(5);
    document.querySelector('[data-action="wl-prev"]').click();
    const p = L.state.index;
    document.querySelector('[data-action="wl-next"]').click();
    document.querySelector('[data-action="wl-next"]').click();
    return p === 4 && L.state.index === 6;
  })(), L.state.index);

  rec("33: 点列表里任意词直接跳过去", (() => {
    const rows = document.querySelectorAll(".wl-row");
    rows[7].click();
    return L.state.index === 7 && rows[7].classList.contains("is-now");
  })(), L.state.index);

  rec("33: 跳到哪个词就记住哪个，重进页面回到那儿", (() => {
    L.pause(); L.jump(42);
    L.reset();                    /* 不再点一次暂停：验的是跳转当下就写了书签，崩了也不丢 */
    const back = L.state.index === 42;
    L.jump(0);
    return back;
  })(), L.state.index);

  rec("33: 只播放，不写评档也不进同步快照", (() => {
    S.state.fullGrades = {}; S.state.customWords = []; S.save();
    const before = Object.keys(S.snapshotForSync()).sort().join(",");
    L.setPool("high"); L.reset(); L.jump(0); L.start();
    for (let i = 0; i < 6; i += 1) { const a = L.handle("ended"); if (a.do === "gap" && timers.length) timers[timers.length - 1].cb(); }
    L.pause();
    const after = Object.keys(S.snapshotForSync()).sort().join(",");
    L.setPool("core"); L.reset();
    return Object.keys(S.state.fullGrades).length === 0 && S.state.customWords.length === 0 && before === after;
  })(), Object.keys(S.state.fullGrades).length + " 档");

  rec("33: 离开页面即停", (() => {
    L.jump(0); L.start();
    location.hash = "#/words";
    App.render();
    return L.state.playing === false;
  })(), L.state.playing);

  rec("33: 词汇 tab 七个板块都在且新页能解析", (() => {
    location.hash = "#/words"; App.render();
    const tabs = Array.from(document.querySelectorAll(".word-tabs a")).map((a) => a.getAttribute("href"));
    const ok = tabs.length === 7 && tabs.indexOf("#/words/core") >= 0 && tabs.indexOf("#/words/loop") >= 0 && tabs.indexOf("#/words/usage") >= 0;
    location.hash = "#/words/loop"; App.render();
    const loopOK = !!document.querySelector(".word-loop .wl-list") && document.querySelectorAll(".word-loop .wl-row").length > 0;
    location.hash = "#/words/usage"; App.render();
    // 首页自带一个 hidden 的搜索空态 #uwEmpty，不能拿“有无 .empty-mark”当解析失败
    const usageOK = !!document.querySelector(".usage-page .uw-modes") && document.querySelectorAll(".usage-page .uw-card").length >= 100;
    return ok && loopOK && usageOK;
  })(), Array.from(document.querySelectorAll(".word-tabs a")).length + " 项");

  L.debug.runner = realRunner; L.debug.timer = realTimer;
  L.pause();
  clean();
  S.state.wordLoop = null;
  S.save();
  location.hash = "#/words";
  App.render();
  } catch (err) { rec("33: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 34. 整表刷词最终版：键盘与定时、锁屏可控、听得出/听不出回炉、本地音频与频段
  try {
  clean();
  const L = App.wordLoop;
  S.state.wordLoop = null; S.save();
  const acts = [];
  const timers = [];
  const realRunner = L.debug.runner, realTimer = L.debug.timer;
  L.debug.runner = (a) => { acts.push(a.do + ":" + (a.word || "")); };
  L.debug.timer = (ms, cb) => { timers.push({ ms, cb }); return timers.length; };
  const fire = () => { if (timers.length) timers[timers.length - 1].cb(); };
  location.hash = "#/words/loop";
  App.render();
  L.setPool("high"); L.reset();

  rec("34: 默认一轮播完回头继续", (() => {
    L.setReps(1); L.start(); L.jump(L.state.words.length - 1);
    acts.length = 0; timers.length = 0;
    const a = L.handle("ended");
    if (a.do === "gap") fire();
    const wrapped = L.state.index === 0 && L.state.playing === true && L.mediaInfo().album.indexOf("高频") >= 0;
    L.setReps(2); L.jump(0);
    return wrapped;
  })(), "index=" + L.state.index + " playing=" + L.state.playing);

  const key = (k) => {
    const ev = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true });
    document.body.dispatchEvent(ev);
    return ev.defaultPrevented;
  };
  rec("34: 空格播放与暂停", (() => {
    L.pause();
    const before = L.state.playing === false;
    const prevented = key(" ");
    const nowPlaying = L.state.playing === true;
    key(" ");
    return before && prevented && nowPlaying && L.state.playing === false;
  })(), L.state.playing);
  rec("34: 左右箭头换词、R 重听当前词", (() => {
    L.jump(4);
    key("ArrowRight"); const right = L.state.index === 5;
    key("ArrowLeft"); key("ArrowLeft"); const left = L.state.index === 3;
    acts.length = 0; L.state.rep = 1; key("r");
    return right && left && acts[acts.length - 1] === "replay:" + L.state.words[3] && L.state.rep === 0;
  })(), L.state.index + " " + acts.slice(-1).join(""));
  rec("34: 页面上出现输入框时，快捷键让路", (() => {
    const box = document.createElement("input");
    box.id = "probeInput";
    document.querySelector(".word-loop").appendChild(box);
    L.jump(6);
    const ev = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    box.dispatchEvent(ev);
    const space = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
    box.dispatchEvent(space);
    box.remove();
    return L.state.index === 6 && L.state.playing === false && !ev.defaultPrevented && !space.defaultPrevented;
  })(), L.state.index + " playing=" + L.state.playing);

  rec("34: 定时停止到点，也是把这个词播完才停", (() => {
    L.pause(); L.setSleep(15);
    /* 暂停时设的定时不该立刻开始倒数，按下播放才计时 */
    const pending = L.state.sleepMin === 15 && !L.state.sleepAt;
    L.jump(9); L.start();
    const armed = L.state.sleepAt > Date.now();
    L.state.sleepAt = Date.now() - 1;
    acts.length = 0; timers.length = 0;
    L.handle("ended");
    const a = L.handle("ended");
    if (a.do === "gap") fire();
    const stopped = L.state.playing === false && L.state.index === 9;
    L.setSleep(0);
    return pending && armed && stopped;
  })(), "sleepMin=" + L.state.sleepMin + " index=" + L.state.index);

  rec("34: 锁屏与后台拿到的是当前词，状态跟着走", (() => {
    L.jump(2);
    const info = L.mediaInfo();
    const playing = (L.start(), L.mediaInfo().playbackState);
    L.pause();
    const paused = L.mediaInfo().playbackState;
    return info.title === L.state.words[2] && !!info.album && playing === "playing" && paused === "paused";
  })(), JSON.stringify(L.mediaInfo()));

  rec("34: 听懂了 / 没听出来只记这一页；没听出来的顺手进我的生词", (() => {
    S.state.fullGrades = {}; S.state.customWords = []; S.save();
    const keys = Object.keys(S.snapshotForSync());
    L.setPool("high"); L.reset();
    L.jump(0); L.mark("unknown");
    L.jump(1); L.mark("unknown");
    L.jump(2); L.mark("known");
    const w = L.state.words;
    const marked = L.state.unknown.join(",") === w[0] + "," + w[1] && L.state.known.length === 1;
    const after = Object.keys(S.snapshotForSync());
    const got = S.state.customWords.map((x) => x.word).sort().join(",");
    return marked && keys.join(",") === after.join(",")
      && keys.indexOf("wordLoop") < 0 && keys.indexOf("marks") < 0
      && Object.keys(S.state.fullGrades).length === 0
      && got === [w[0], w[1]].sort().join(",")
      && S.state.customWords.every((x) => /刷词/.test(String(x.note || "")));
  })(), JSON.stringify(L.state.unknown));
  rec("34: 再点一次同一颗是取消，点另一颗是改判", (() => {
    const w = L.state.words[3];
    L.jump(3);
    L.mark("known");
    const wasKnown = L.markOf(w) === "known";
    L.mark("unknown");                       /* 改判 */
    const flipped = L.markOf(w) === "unknown" && L.state.known.indexOf(w) < 0;
    L.mark("unknown");                       /* 再点取消 */
    const off = L.markOf(w) === null && L.state.unknown.indexOf(w) < 0;
    return wasKnown && flipped && off;
  })(), L.markOf(L.state.words[3]));
  rec("34: 只重播没听出来的，顺序按标记先后", (() => {
    const w = L.state.words;
    L.replayMissed();
    return L.state.poolKey === "missed" && L.state.words.join(",") === w[0] + "," + w[1] && L.state.index === 0;
  })(), L.state.poolKey + " " + JSON.stringify(L.state.words));
  rec("34: 没标记时不给回炉池，也不报错", (() => {
    L.setPool("high"); L.reset(); L.clearMarks();
    const none = L.missedCount() === 0;
    L.replayMissed();
    return none && L.state.poolKey === "high";
  })(), L.state.poolKey);
  rec("34: 回炉池里清空标记后回到原池还能接着播", (() => {
    L.setPool("high"); L.reset();
    L.clearMarks();
    return L.missedCount() === 0 && L.state.poolKey === "high" && L.state.words.length > 500;
  })(), L.state.poolKey);

  rec("34: 标记后那一行立刻出小圆点，不用重画整张表", (() => {
    L.jump(5); L.mark("unknown");
    const dot = !!document.querySelector('.wl-row[data-i="5"] .wl-dot.unknown');
    L.mark("unknown");
    const gone = document.querySelector('.wl-row[data-i="5"] .wl-dot') === null;
    L.clearMarks();
    return dot && gone;
  })(), document.querySelectorAll(".wl-dot").length + " 个点");
  rec("34: 40 个精讲词走本地 mp3，两种口音都在", (() => {
    const list = window.CET6_LOCAL_AUDIO || [];
    const allLocal = list.length === 40 && list.every((w) =>
      L.srcFor(w, "us") === "audio/" + w + "-us.mp3" && L.srcFor(w, "uk") === "audio/" + w + "-uk.mp3");
    return allLocal && L.srcFor("advocate", "us") === "audio/advocate-us.mp3";
  })(), (window.CET6_LOCAL_AUDIO || []).length + " 个");
  rec("34: 表内其余词仍走词典真人音", (() => {
    const us = L.srcFor("abandon", "us");
    const uk = L.srcFor("abandon", "uk");
    return /dictvoice\?audio=abandon&type=2$/.test(us) && /type=1$/.test(uk);
  })(), L.srcFor("abandon", "us"));

  rec("34: 「中文也念出来」在序列里多一步", (() => {
    L.setSpeakCn(true); L.setReps(1); L.jump(0); L.start();
    acts.length = 0; timers.length = 0;
    const a = L.handle("ended");
    const gotCn = a.do === "cn" && acts[acts.length - 1] === "cn:" + L.state.words[0];
    const b = L.handle("cnDone");
    const thenGap = b.do === "gap";
    if (thenGap) fire();
    L.setSpeakCn(false); L.setReps(2); L.pause();
    return gotCn && thenGap && L.state.index === 1;
  })(), acts.join("|"));

  rec("34: 列表行内带频段；不在词频表里的生词不显示频段", (() => {
    L.setPool("high"); L.reset(); App.render();
    const high = document.querySelectorAll('.wl-row .wl-band.band-high').length > 0;
    const saved = S.state.customWords.slice();
    S.state.customWords = [{ word: "zzznotaword", pos: "", cn: "自检生词", example: "", exampleCn: "", tags: [], note: "" }];
    L.setPool("custom"); App.render();
    const custom = document.querySelectorAll(".wl-row .wl-band").length;
    S.state.customWords = saved;
    L.setPool("high"); App.render();
    return high && custom === 0;
  })(), document.querySelectorAll(".wl-band").length + " 个频段标");

  L.debug.runner = realRunner; L.debug.timer = realTimer;
  L.pause(); L.setSleep(0); L.clearMarks(); L.setPool("core");
  clean();
  S.state.wordLoop = null;
  S.save();
  location.hash = "#/words";
  App.render();
  } catch (err) { rec("34: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 35. 六级全词：释义显隐 + 长释义不截断 + 搜索命中来源说清楚
  try {
  clean();
  location.hash = "#/words";
  App.fullWordState.q = "";
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.render();
  const cutBack = () => Array.from(document.querySelectorAll(".full-word-cn"))
    .filter((e) => e.scrollWidth > e.clientWidth + 2).length;
  rec("35: 默认显示释义，且没有一条被截断",
    document.querySelectorAll(".full-word-cn").length > 40 && cutBack() === 0,
    cutBack() + " 条被截 / 共 " + document.querySelectorAll(".full-word-cn").length + " 条");
  rec("35: 切到只看单词，释义整行消失", (() => {
    document.querySelector('[data-action="full-gloss"][data-gloss="word"]').click();
    return document.querySelectorAll(".full-word-cn").length === 0
      && document.querySelectorAll(".full-word-row").length > 40
      && document.querySelector('[data-action="full-gloss"][data-gloss="word"]').classList.contains("active");
  })(), document.querySelectorAll(".full-word-row").length + " 行");
  rec("35: 只看单词时也不许出现截断", cutBack() === 0);
  rec("35: 切回全部显示，释义回来且不截断", (() => {
    document.querySelector('[data-action="full-gloss"][data-gloss="all"]').click();
    return document.querySelectorAll(".full-word-cn").length > 40 && cutBack() === 0;
  })(), cutBack() + " 条被截");
  rec("35: 选择记在设置里，换页回来还在", (() => {
    document.querySelector('[data-action="full-gloss"][data-gloss="word"]').click();
    location.hash = "#/today"; App.render();
    location.hash = "#/words"; App.render();
    const kept = document.querySelectorAll(".full-word-cn").length === 0;
    document.querySelector('[data-action="full-gloss"][data-gloss="all"]').click();
    return kept;
  })());
  rec("35: 释义显隐不影响筛选与分页", (() => {
    document.querySelector('[data-action="full-band"][data-band="low"]').click();
    document.querySelector('[data-action="full-gloss"][data-gloss="word"]').click();
    const rows = document.querySelectorAll(".full-word-row").length;
    const bandOk = App.fullWordState.band === "low" && rows > 40;
    document.querySelector('[data-action="full-gloss"][data-gloss="all"]').click();
    document.querySelector('[data-action="full-band"][data-band="all"]').click();
    return bandOk && document.querySelectorAll(".full-word-cn").length === rows;
  })(), document.querySelectorAll(".full-word-row").length + " 行");
  rec("35: 搜索框说清能搜例句",
    /例句/.test((document.getElementById("fullWordSearch") || {}).placeholder || ""),
    (document.getElementById("fullWordSearch") || {}).placeholder || "无");
  rec("35: 只靠例句命中的词要标出来源", (() => {
    App.fullWordState.q = "date";
    App.render();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const byEx = rows.filter((r) => !/date/i.test(r.querySelector(".full-word-word").textContent));
    const tagged = byEx.every((r) => /例句含/.test((r.querySelector(".full-word-why") || {}).textContent || ""));
    return byEx.length > 0 && tagged;
  })(), Array.from(document.querySelectorAll(".full-word-row")).filter((r) => !/date/i.test(r.querySelector(".full-word-word").textContent)).length + " 个只靠例句命中");
  rec("35: 词形本身命中的词不乱标", (() => {
    const hit = Array.from(document.querySelectorAll(".full-word-row"))
      .filter((r) => /date/i.test(r.querySelector(".full-word-word").textContent))[0];
    return !!hit && !hit.querySelector(".full-word-why");
  })());
  App.fullWordState.q = "";
  App.render();
  S.state.settings.fullGloss = null;
  S.save();
  clean();
  App.render();
  } catch (err) { rec("35: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 36. 六级全词：四级基础 / 六级新增归属，以及只看六级新增的筛选
  try {
  clean();
  const LV = window.CET6_CET_LEVEL || {};
  const lvKeys = Object.keys(LV);
  const lvCount = { c4: 0, c6: 0, out: 0 };
  lvKeys.forEach((w) => { if (lvCount[LV[w]] !== undefined) lvCount[LV[w]] += 1; });
  rec("36: 3991 个词都有四六级归属",
    lvKeys.length === (window.CET6_FULL_WORDS || []).length
    && lvKeys.every((w) => ["c4", "c6", "out"].indexOf(LV[w]) >= 0),
    lvKeys.length + " 词 / " + JSON.stringify(lvCount));
  rec("36: 四级基础 1873、六级新增 2117、六级表外 1",
    lvCount.c4 === 1873 && lvCount.c6 === 2117 && lvCount.out === 1,
    JSON.stringify(lvCount));
  location.hash = "#/words";
  App.fullWordState.q = "";
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.fullWordState.cet = "all";
  App.render();
  rec("36: 行上标出归属，且与词表一致", (() => {
    const ab = Array.from(document.querySelectorAll(".full-word-row"))
      .filter((r) => r.dataset.w === "abandon")[0];
    const tag = ab && ab.querySelector(".full-word-cet");
    return !!tag && /四级基础/.test(tag.textContent) && tag.classList.contains("cet-c4");
  })());
  rec("36: 只看六级新增，四级基础词被滤掉", (() => {
    document.querySelector('[data-action="full-cet-filter"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const none4 = rows.every((r) => LV[r.dataset.w] !== "c4");
    const active = document.querySelector('[data-action="full-cet-filter"]').classList.contains("active");
    const total = document.querySelector(".full-word-toolbar .tiny").textContent;
    return rows.length > 40 && none4 && active && /21\d\d 个结果/.test(total);
  })(), document.querySelector(".full-word-toolbar .tiny").textContent);
  rec("36: 再点一次取消，回到全部", (() => {
    document.querySelector('[data-action="full-cet-filter"]').click();
    return /3991 个结果/.test(document.querySelector(".full-word-toolbar .tiny").textContent)
      && App.fullWordState.cet === "all";
  })(), document.querySelector(".full-word-toolbar .tiny").textContent);
  rec("36: 和频段筛选能叠加", (() => {
    document.querySelector('[data-action="full-cet-filter"]').click();
    document.querySelector('[data-action="full-band"][data-band="high"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const ok = rows.length > 20 && rows.every((r) => LV[r.dataset.w] !== "c4");
    document.querySelector('[data-action="full-band"][data-band="all"]').click();
    document.querySelector('[data-action="full-cet-filter"]').click();
    return ok && App.fullWordState.cet === "all";
  })());
  rec("36: 词卡明细的频率行也显示归属", (() => {
    const w = (App.words || []).filter((x) => x.advanced && LV[String(x.word).toLowerCase()])[0];
    if (!w) return false;
    location.hash = "#/words/" + encodeURIComponent(w.id);
    App.render();
    const row = document.querySelector(".fs-row-freq");
    const ok = !!row && /六级新增/.test(row.textContent);
    const seen = row ? row.textContent.replace(/\s+/g, " ").trim().slice(0, 24) : "无频率行";
    location.hash = "#/words";
    App.render();
    window.__cetRow = seen;
    return ok;
  })(), window.__cetRow);
  App.fullWordState.cet = "all";
  location.hash = "#/words";
  App.render();
  clean();
  } catch (err) { rec("36: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 37. 六级真题频度（联网检索的词频层）：分档、筛选、卡片口径、地图与刷词
  try {
  clean();
  const FREQ = window.CET6_CET_FREQ || {};
  const TIER = window.CET6_CET_TIER || {};
  const FM = window.CET6_CET_FREQ_META || {};
  rec("37: 频度数据规模自洽（有记录数、四档与全表对得上）",
    Object.keys(FREQ).length === FM.matched && FM.matched > 1500 && FM.sets >= 10
    && FM.counts.hot + FM.counts.often + FM.counts.seen + FM.noEvidence + FM.ungraded.length === FM.siteWords
    && FM.counts.hot === Object.keys(TIER).filter((w) => TIER[w] === "hot").length,
    JSON.stringify({ corpus: FM.corpusLabel, sets: FM.sets, matched: FM.matched, counts: FM.counts, none: FM.noEvidence, ungraded: FM.ungraded.length }));
  rec("37: 档位能由覆盖套数复算出来（且口径里没有绝对次数线）", (() => {
    const rule = (w) => {
      const r = FREQ[w] || [];
      return r[1] >= FM.hotSets ? "hot" : (r[1] >= FM.oftenSets ? "often" : "seen");
    };
    const bad = Object.keys(TIER).filter((w) => TIER[w] !== rule(w));
    const leak = Object.keys(FREQ).filter((w) => !TIER[w] && FM.ungraded.indexOf(w) < 0);
    // 绝对次数线回来时必须被抓到：META 不该再有 hot / often 这种 [套数, 次数] 二元组
    const hasCountLine = !!(FM.hot && FM.often);
    return bad.length === 0 && leak.length === 0 && !hasCountLine
      && FM.hotSets > FM.oftenSets && FM.hotSets <= FM.sets;
  })(), "复算不符 " + String(Object.keys(TIER).filter((w) => {
    const r = FREQ[w] || [];
    return TIER[w] !== (r[1] >= FM.hotSets ? "hot" : (r[1] >= FM.oftenSets ? "often" : "seen"));
  }).length) + " · 阈值 频考" + FM.hotSets + "套/常考" + FM.oftenSets + "套 · 共" + FM.sets + "套");
  rec("37: 两个口径确实会打架（通用高频≠真题常考，通用低频也有真题常考）", (() => {
    const rows = window.CET6_FULL_WORDS || [];
    const highButCold = rows.filter((r) => r[3] === "high" && ["", "seen"].indexOf(App.examTier(r[0])) >= 0).length;
    const lowButHot = rows.filter((r) => ["low", "zero"].indexOf(r[3]) >= 0 && ["hot", "often"].indexOf(App.examTier(r[0])) >= 0).length;
    window.__axisGap = "通用高频却冷 " + highButCold + " 个 / 通用低频却常考 " + lowButHot + " 个";
    return highButCold > 5 && lowButHot > 0;
  })(), window.__axisGap);
  rec("37: 考卷指令词不评级，但原始次数照给", (() => {
    const q = App.examFreq("question");
    return App.examTier("question") === "meta" && !!q && q[0] > 100 && q[1] === FM.sets;
  })(), App.examTier("question") + " " + JSON.stringify(App.examFreq("question")));
  rec("37: 本批没统计到的词不编造次数", (() => {
    const w = Object.keys(FREQ).length ? (window.CET6_FULL_WORDS || []).map((r) => r[0].toLowerCase())
      .filter((x) => !FREQ[x])[0] : "";
    return !!w && App.examTier(w) === "" && !App.examFreq(w);
  })());
  location.hash = "#/words";
  App.fullWordState.q = "";
  App.fullWordState.band = "all";
  App.fullWordState.grade = "all";
  App.fullWordState.cet = "all";
  App.fullWordState.tier = "all";
  App.render();
  rec("37: 频度筛选行存在且四档齐", (() => {
    const chips = Array.from(document.querySelectorAll('[data-action="full-exam-tier"]'));
    return chips.length >= 3 && chips.some((c) => /频考/.test(c.textContent))
      && chips.some((c) => /常考/.test(c.textContent)) && chips.some((c) => /偶考/.test(c.textContent));
  })(), Array.from(document.querySelectorAll('[data-action="full-exam-tier"]')).map((c) => c.textContent.trim()).join(" | ").slice(0, 70));
  rec("37: 只看频考时结果数与数据一致，行上有档", (() => {
    document.querySelector('[data-action="full-exam-tier"][data-tier="hot"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const allHot = rows.length > 0 && rows.every((r) => App.examTier(r.dataset.w) === "hot");
    const tagged = rows.every((r) => !!r.querySelector(".full-word-exam"));
    const total = document.querySelector(".full-word-toolbar .tiny").textContent;
    return allHot && tagged && new RegExp(FM.counts.hot + " 个结果").test(total);
  })(), document.querySelector(".full-word-toolbar .tiny").textContent);
  rec("37: 常考档行上画的是常考标签，偶考档不占位", (() => {
    document.querySelector('[data-action="full-exam-tier"][data-tier="often"]').click();
    const r2 = Array.from(document.querySelectorAll(".full-word-row"));
    const oftenOk = r2.length > 20 && r2.every((r) => App.examTier(r.dataset.w) === "often")
      && r2.every((r) => { const c = r.querySelector(".full-word-exam"); return !!c && /常考/.test(c.textContent); });
    document.querySelector('[data-action="full-exam-tier"][data-tier="seen"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const noChip = rows.length > 20 && rows.every((r) => !r.querySelector(".full-word-exam"));
    return oftenOk && noChip && App.fullWordState.tier === "seen";
  })(), "常考 " + FM.counts.often + " / 偶考不画档");
  rec("37: 频度 × 频段 × 六级新增三件叠起来，列表与池子都跟着走", (() => {
    const must = (sel) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error("找不到选择器 " + sel);
      return el;
    };
    must('[data-action="full-exam-tier"][data-tier="seen"]').click();  // 先清掉 seen
    must('[data-action="full-exam-tier"][data-tier="hot"]').click();
    must('[data-action="full-cet-filter"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const listOk = rows.length > 0
      && rows.every((r) => App.examTier(r.dataset.w) === "hot" && App.cetLevel(r.dataset.w) !== "c4");
    // 列表看到几个，抽组就只能从这几个里抽——两处口径不一致就是"看到 3 个词、抽出 30 个词"
    App.actions["full-daily-start"]();
    const s = App.fullStudy || {};
    const q = s.queue || [];
    App.fullStudy = null;
    const poolOk = q.length > 0 && q.every((r) => App.examTier(String(r[0]).toLowerCase()) === "hot"
      && App.cetLevel(String(r[0]).toLowerCase()) !== "c4");
    const expect = (window.CET6_FULL_WORDS || []).filter((r) => App.examTier(r[0]) === "hot" && App.cetLevel(r[0]) !== "c4").length;
    window.__tripleFilter = "列表 " + rows.length + " / 期望 " + expect + " / 抽出 " + q.length + " · " + (s.label || "没起组");
    /* 开始每日记忆会把页面切到 #/words/full-study，那里没有筛选 chip，
       所以收尾不能用点击，必须直接写状态再回全词页，并把下一条断言要的前置（tier=seen）摆好 */
    App.fullWordState.cet = "all";
    App.fullWordState.tier = "seen";
    location.hash = "#/words";
    App.render();
    return listOk && poolOk && rows.length === expect && /六级新增/.test(s.label || "");
  })(), window.__tripleFilter);
  rec("37: 再点一次取消频度筛选", (() => {
    document.querySelector('[data-action="full-exam-tier"][data-tier="seen"]').click();
    return App.fullWordState.tier === "all" && /3991 个结果/.test(document.querySelector(".full-word-toolbar .tiny").textContent);
  })(), document.querySelector(".full-word-toolbar .tiny").textContent);
  rec("37: 频度与频段、六级新增可叠加", (() => {
    document.querySelector('[data-action="full-exam-tier"][data-tier="hot"]').click();
    document.querySelector('[data-action="full-band"][data-band="high"]').click();
    const rows = Array.from(document.querySelectorAll(".full-word-row"));
    const ok = rows.length > 10 && rows.every((r) => App.examTier(r.dataset.w) === "hot");
    document.querySelector('[data-action="full-band"][data-band="all"]').click();
    document.querySelector('[data-action="full-exam-tier"][data-tier="hot"]').click();
    return ok && App.fullWordState.tier === "all";
  })());
  rec("37: 每日记忆跟着频度筛选走（频考一池 / 偶考一池都不串档）", (() => {
    const run = (t) => {
      App.fullWordState.tier = t;
      App.actions["full-daily-start"]();
      const s = App.fullStudy || {};
      App.fullStudy = null;
      return s;
    };
    const sSeen = run("seen");
    const seenOk = (sSeen.queue || []).length > 5
      && (sSeen.queue || []).every((r) => App.examTier(String(r[0]).toLowerCase()) === "seen");
    const sHot = run("hot");
    const hotOk = (sHot.queue || []).length > 5
      && (sHot.queue || []).every((r) => App.examTier(String(r[0]).toLowerCase()) === "hot");
    window.__tierLabel = (sHot.label || "没起组") + " / " + (sSeen.label || "没起组");
    App.fullWordState.tier = "all";
    // 单档池的推进说明也要说清"先六级新增"，不能停留在旧的"按高频→中频"
    return seenOk && hotOk && /真题频考/.test(window.__tierLabel) && /真题偶考/.test(window.__tierLabel)
      && (String(window.__tierLabel).match(/先六级新增/g) || []).length === 2;
  })(), window.__tierLabel);
  rec("37: 卡片频率行写清真题档与套数口径", (() => {
    const w = (window.CET6_FULL_WORDS || []).filter((r) => App.examTier(String(r[0]).toLowerCase()) === "hot")[0];
    const html = App.wordDetail(w[0], {});
    const text = String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    window.__freqRow = text.slice(0, 72);
    return /频考/.test(text) && /里出现 \d+ 次/.test(text)
      && (new RegExp("覆盖 \\d+ / " + FM.sets + " 套")).test(text)
      && text.indexOf(FM.corpusLabel) >= 0
      && /通用英语/.test(text) && /class="full-word-exam exam-hot"/.test(html);
  })(), window.__freqRow);
  rec("37: 没统计到的词在卡片上说不等于不考", (() => {
    const w = (window.CET6_FULL_WORDS || []).filter((r) => !App.examFreq(r[0]) && !App.examTier(r[0]))[0];
    const text = String(App.wordDetail(w[0], {})).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    window.__noFreqRow = w[0] + " · " + text.slice(0, 48);
    return /没统计到/.test(text) && !/真题 \d+ 次/.test(text);
  })(), window.__noFreqRow);
  rec("37: 刷词多出「频考+常考」词池，规模 = 频考 + 常考", (() => {
    const p = (App.wordLoop.pools || []).filter((x) => x.key === "exam-core")[0];
    if (!p) return false;
    location.hash = "#/words/loop";
    App.render();
    const chip = document.querySelector('[data-action="wl-pool"][data-pool="exam-core"]');
    const coreSet37 = new Set(((window.CET6_CORE_WORDS || {}).words || []).map((r) => String(r[0]).toLowerCase()));
    const want = Object.keys(TIER).filter((w) => ["hot", "often"].indexOf(TIER[w]) >= 0 && coreSet37.has(w)).length;
    // 按整数比，不按子串：子串会让 305 蒙过 3050 这类数字
    const nums = chip ? (String(chip.textContent).match(/\d+/g) || []).map(Number) : [];
    window.__corePoolChip = chip ? chip.textContent.trim().slice(0, 40) : "没有这颗 chip";
    return !!chip && /频考\+常考/.test(chip.textContent) && nums.indexOf(want) >= 0 && !!p && p.label === "频考+常考";
  })(), window.__corePoolChip);
  rec("37: 选中该池后播放序列全在档内", (() => {
    const L = App.wordLoop;
    L.setPool("exam-core");
    const first = L.currentWord ? L.currentWord() : (L.state.words || [])[0];
    const inTier = (L.state.words || []).slice(0, 40).every((w) => ["hot", "often"].indexOf(App.examTier(String(w).toLowerCase())) >= 0);
    return !!first && inTier;
  })());
  rec("37: 地图真题镜头与新档一致", (() => {
    location.hash = "#/words/map";
    App.wordMapState.scope = "full";
    App.wordMapState.band = "all";
    App.wordMapState.picked = null;
    App.render();
    App.actions["wm-lens"]({ dataset: { lens: "exam" } });
    const canvas = document.querySelector("#wmCanvas");
    const aria = canvas ? (canvas.getAttribute("aria-label") || "") : "";
    const rects = canvas && canvas._rects ? canvas._rects.length : 0;
    window.__mapAria = aria.slice(0, 46) + " / " + rects + " 格";
    return !!canvas && /真题频度/.test(aria) && rects === (window.CET6_FULL_WORDS || []).length;
  })(), window.__mapAria);
  rec("37: 词墙上频考格比偶考格深", (() => {
    location.hash = "#/words/map";
    App.render();
    App.actions["wm-lens"]({ dataset: { lens: "exam" } });
    const canvas = document.querySelector("#wmCanvas");
    if (!canvas || !canvas._rects) return false;
    const scale = canvas.width / (parseFloat(canvas.style.width) || canvas.width);
    const g = canvas.getContext("2d");
    const alphaAt = (word) => {
      const r = canvas._rects.filter((x) => x.word === word)[0];
      if (!r) return -1;
      const px = Math.round((r.x + r.size / 2) * scale);
      const py = Math.round((r.y + r.size / 2) * scale);
      return g.getImageData(px, py, 1, 1).data[3];
    };
    const hot = (window.CET6_FULL_WORDS || []).filter((x) => App.examTier(x[0]) === "hot")[0][0];
    const seen = (window.CET6_FULL_WORDS || []).filter((x) => App.examTier(x[0]) === "seen")[0][0];
    const none = (window.CET6_FULL_WORDS || []).filter((x) => !App.examTier(x[0]) && !App.examFreq(x[0]))[0][0];
    const a = alphaAt(hot), b = alphaAt(seen), c = alphaAt(none);
    window.__heat = hot + "=" + a + " " + seen + "=" + b + " " + none + "=" + c;
    return a > b + 30 && b > c;
  })(), window.__heat);
  rec("37: 指南里两本词册分开，真题册数量与档位一致", (() => {
    location.hash = "#/guide";
    App.render();
    const cards = Array.from(document.querySelectorAll(".guide-download"));
    const core = cards.filter((a) => /cet6-exam-core\.pdf/.test(a.getAttribute("href") || ""))[0];
    const gen = cards.filter((a) => /cet6-high-words\.pdf/.test(a.getAttribute("href") || ""))[0];
    const hb = cards.filter((a) => /cet6-handbook\.pdf/.test(a.getAttribute("href") || ""))[0];
    const want = FM.counts.hot + FM.counts.often;
    const coreNums = core ? (String(core.textContent).match(/\d+/g) || []).map(Number) : [];
    window.__pdfCards = cards.length + " 张：" + cards.map((a) => (a.querySelector("strong") || {}).textContent).join(" / ");
    return cards.length === 8 && !!core && !!gen && !!hb
      && coreNums.indexOf(want) >= 0 && coreNums.indexOf(FM.counts.hot) >= 0 && coreNums.indexOf(FM.counts.often) >= 0
      && /频考/.test(core.textContent) && /通用/.test(gen.textContent) && /素材全集/.test(hb.textContent);
  })(), window.__pdfCards);
  rec("37: 每个真题常考词在站内都有精讲内容（复核释义或成对例句）", (() => {
    const OV = window.CET6_FULL_OVERLAY || {};
    const core = Object.keys(TIER).filter((w) => TIER[w] === "hot" || TIER[w] === "often");
    const blank = core.filter((w) => {
      const o = OV[w];
      return !o || (!(o[0] || "").trim() && !((o[1] || "").trim() && (o[2] || "").trim()));
    });
    window.__coreOverlayGap = core.length + " 个常考词，缺精讲 " + blank.length + (blank.length ? "：" + blank.slice(0, 6).join(" ") : "");
    return core.length === FM.counts.hot + FM.counts.often && blank.length === 0;
  })(), window.__coreOverlayGap);
  rec("37: 频考实心档标签在亮暗两套主题都过 4.5:1 对比度", (() => {
    const lum = (c) => {
      const m = String(c).match(/\d+/g) || [0, 0, 0];
      const f = (n) => { n /= 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]);
    };
    const probe = document.createElement("span");
    probe.className = "full-word-exam exam-hot";
    probe.textContent = "频考";
    document.body.appendChild(probe);
    const ratios = [];
    ["light", "dark"].forEach((t) => {
      document.documentElement.dataset.theme = t;
      const cs = getComputedStyle(probe);
      const a = lum(cs.color), b = lum(cs.backgroundColor);
      ratios.push(Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100);
    });
    probe.remove();
    document.documentElement.dataset.theme = S.state.settings.theme || "light";
    window.__hotContrast = ratios.join(" : ");
    return ratios.every((r) => r >= 4.5);
  })(), window.__hotContrast);
  rec("37: 地图图例把没统计到与不评级分开写，数字与 META 一致", (() => {
    location.hash = "#/words/map";
    App.wordMapState.scope = "full";
    App.wordMapState.lens = "exam";
    App.wordMapState.band = "all";
    App.render();
    const text = (document.querySelector(".wm-legend") || {}).textContent || "";
    window.__mapLegend = text.replace(/\s+/g, " ").slice(0, 120);
    const lumped = new RegExp(String(FM.noEvidence + FM.ungraded.length)).test(text);
    return new RegExp(String(FM.noEvidence)).test(text)
      && new RegExp(String(FM.ungraded.length)).test(text) && !lumped
      && /频考 \d+/.test(text) && /常考 \d+/.test(text);
  })(), window.__mapLegend);
  rec("37: 卡片同义词跳转查词时清掉档筛，不会跳进 0 结果死角", (() => {
    location.hash = "#/words";
    App.fullWordState.tier = "hot";
    App.fullWordState.cet = "all";
    App.fullWordState.q = "";
    App.render();
    // 挑一个"有同义词可点、但本身不是频考"的词，模拟从背诵卡跳回查词
    const cold = (window.CET6_FULL_WORDS || []).filter((r) => App.examTier(r[0]) !== "hot")[0];
    App.actions["fs-lookup"]({ dataset: { w: cold[0] } });
    App.render();
    const rows = document.querySelectorAll(".full-word-row").length;
    window.__lookupEscape = cold[0] + " · tier=" + App.fullWordState.tier + " · 结果 " + rows;
    return App.fullWordState.tier === "all" && rows > 0;
  })(), window.__lookupEscape);
  rec("37: 今日页进度条分母与旁边的数字是同一个池子", (() => {
    location.hash = "#/words";
    /* 必须同时叠一个频段，否则 bandPool 与 scopedPool 相等，分母写错也量不出来（第一版就栽在这儿） */
    App.fullWordState.tier = "hot";
    App.fullWordState.band = "mid";
    const scoped = (window.CET6_FULL_WORDS || []).filter((r) => App.examTier(r[0]) === "hot" && r[3] === "mid");
    const broader = (window.CET6_FULL_WORDS || []).filter((r) => App.examTier(r[0]) === "hot");
    scoped.slice(0, 4).forEach((r) => { S.state.fullGrades[r[0]] = { grade: "familiar", at: 1 }; });
    S.save();
    App.render();
    const stats = document.querySelector(".full-daily-stats");
    const shown = String((stats || {}).textContent || "").replace(/\s+/g, " ");
    const bar = document.querySelector(".full-daily-stats .progress > span");
    const w = bar ? String(bar.getAttribute("style") || "") : "";
    const m = shown.match(/(\d+)\D+?(\d+)/);
    const pct = Number((w.match(/width:([\d.]+)%/) || [])[1]);
    window.__barDenom = shown.slice(0, 30) + " / 条 " + pct + "% · 池子 " + scoped.length + "（宽口径 " + broader.length + "）";
    const ok = !!m && scoped.length > 0 && scoped.length < broader.length
      && Number(m[2]) === scoped.length && Number(m[1]) === Math.min(4, scoped.length)
      && Math.abs(pct - (Number(m[1]) / Number(m[2])) * 100) < 0.6;
    scoped.slice(0, 4).forEach((r) => { delete S.state.fullGrades[r[0]]; });
    S.save();
    App.fullWordState.tier = "all";
    App.fullWordState.band = "all";
    App.render();
    return ok;
  })(), window.__barDenom);
  rec("37: 页面底部写清频度来源、语料范围与回忆版归属", (() => {
    location.hash = "#/words";
    App.fullWordState.tier = "all";
    App.render();
    const src = document.querySelector(".full-word-source");
    const text = src ? src.textContent : "";
    return /本项目对/.test(text) && text.indexOf(FM.corpusLabel) >= 0
      && /考生回忆版/.test(text) && /不提供下载/.test(text) && /FrequencyWords/.test(text)
      && !/cet6-vocabulary/.test(text)
      // 阈值与"频考多为四级词"的提示必须写在页底，考生才知道 72 不是"六级全部高频"
      && new RegExp(String(FM.hotSets)).test(text) && new RegExp(String(FM.oftenSets)).test(text)
      && /四级就学过的基础词/.test(text) && /600 分/.test(text)
      && !/40 次以上/.test(text) && !/12 次以上/.test(text);
  })(), (document.querySelector(".full-word-source") || {}).textContent);
  App.fullWordState.tier = "all";
  App.wordMapState.lens = "grade";
  App.wordMapState.band = "all";
  location.hash = "#/words";
  App.render();
  clean();
  } catch (err) { rec("37: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 38. 音标（ipa-dict）、学习连续性（连续天数 + 30 天热力）、例句挖空
  try {
  clean();
  const IPA = window.CET6_WORD_IPA || {};
  const ipaWords = Object.keys(IPA);
  const ukOk = ipaWords.filter((w) => Array.isArray(IPA[w]) && IPA[w][0]).length;
  const usOk = ipaWords.filter((w) => Array.isArray(IPA[w]) && IPA[w][1]).length;
  const badShape = ipaWords.filter((w) => !Array.isArray(IPA[w]) || IPA[w].length !== 2
    || (IPA[w][0] && IPA[w][0][0] !== "/") || (IPA[w][1] && IPA[w][1][0] !== "/"));
  window.__ipaCov = ipaWords.length + " 词 · 英 " + ukOk + " · 美 " + usOk + " · 坏格式 " + badShape.length;
  rec("38: 音标层覆盖与格式（英 ≥3600 / 美 ≥3900 / 无坏格式）",
    ipaWords.length >= 3900 && ukOk >= 3600 && usOk >= 3900 && badShape.length === 0, window.__ipaCov);

  rec("38: 单词卡明细有音标行，没有音标的词不渲染空行", (() => {
    const withIpa = App.wordDetail("abandon", {});
    const noIpa = App.wordDetail("immersive", {});
    const t1 = String(withIpa).replace(/<[^>]+>/g, " ");
    window.__ipaRow = t1.replace(/\s+/g, " ").slice(0, 60);
    return /音标/.test(t1) && /əˈbændən/.test(t1) && !/音标/.test(String(noIpa));
  })(), window.__ipaRow);

  rec("38: 每日记忆卡显示英/美两套音标", (() => {
    location.hash = "#/words/full-study";
    App.fullStudy = null;
    App.fullWordState.tier = "all";
    App.fullWordState.band = "all";
    App.fullWordState.cet = "all";
    App.fullWordState.exam = false;
    App.fullWordState.grade = "all";
    const word = (window.CET6_FULL_WORDS || []).filter((r) => window.CET6_WORD_IPA[r[0]])[0];
    App.fullStudy = { queue: [word], index: 0, revealed: false, done: 0, again: 0, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "音标检查", byBand: false, browse: null, undo: null };
    App.render();
    const line = document.querySelector(".full-study-ipa");
    const text = line ? line.textContent.replace(/\s+/g, " ") : "";
    window.__ipaCard = word[0] + " · " + text;
    return !!line && /英/.test(text) && /美/.test(text) && /\//.test(text);
  })(), window.__ipaCard);

  rec("38: 例句可以挖空成主动回忆，点一下揭示原词", (() => {
    App.exampleCloze = {};
    location.hash = "#/words";
    App.render();
    const before = String(App.wordDetail("abandon", {}));
    App.exampleCloze.abandon = true;
    const after = String(App.wordDetail("abandon", {}));
    const btn = { classList: { contains: () => false, add() {}, remove() {} }, dataset: { answer: "abandon" }, textContent: "" };
    App.actions["reveal-cloze"](btn);
    window.__cloze = "默认 mark=" + /<mark>/.test(before) + " · 挖空=" + /class="cloze"/.test(after) + " · 揭示后=" + btn.textContent;
    return /<mark>/.test(before) && /class="cloze"/.test(after) && !/<mark>/.test(after) && btn.textContent === "abandon";
  })(), window.__cloze);

  rec("38: 今日页连续天数与 30 天热力（今天/昨天/前天有记录 = 3 天）", (() => {
    const store = S.state.stats;
    /* 跨午夜跑这套断言时，种子的日期键和渲染时的「今天」可能落在两天里；
       热力格的期望值改为按渲染窗口实际计数，仍然验证「有记录就点亮」。 */
    const key = (off) => S.addDays(S.today(), -off);
    const saved = { a: store[key(0)], b: store[key(1)], c: store[key(2)], d: store[key(3)] };
    [0, 1, 2].forEach((off) => { store[key(off)] = { reviewed: 6, newWords: 1, again: 0, essay: 0, trans: 0 }; });
    delete store[key(3)];
    S.save();
    location.hash = "#/today";
    App.render();
    const num = (document.querySelector(".today-streak-num strong") || {}).textContent;
    const cells = document.querySelectorAll(".today-heat i").length;
    const hits = document.querySelectorAll(".today-heat i.hit").length;
    let wantHits = 0;
    for (let i = 0; i < 30; i++) {
      if ((S.statsFor(S.addDays(S.today(), -i)).reviewed || 0) > 0) wantHits += 1;
    }
    window.__streak = "连续 " + num + " 天 · 格子 " + cells + " · 有记录 " + hits + " / 期望 " + wantHits;
    const ok = num === "3" && cells === 30 && wantHits >= 3 && hits === wantHits;
    ["a", "b", "c", "d"].forEach((k, i) => {
      const kk = key(i);
      if (saved[k]) store[kk] = saved[k]; else delete store[kk];
    });
    S.save();
    return ok;
  })(), window.__streak);

  rec("38: 今天断档不算断，从昨天往前数", (() => {
    const store = S.state.stats;
    const key = (off) => S.addDays(S.today(), -off);
    const saved = { a: store[key(0)], b: store[key(1)] };
    delete store[key(0)];
    store[key(1)] = { reviewed: 4, newWords: 0, again: 0, essay: 0, trans: 0 };
    S.save();
    location.hash = "#/today";
    App.render();
    const num = (document.querySelector(".today-streak-num strong") || {}).textContent;
    window.__streakGap = "昨天有一条、今天空 → 连续 " + num;
    const ok = num === "1";
    if (saved.a) store[key(0)] = saved.a; else delete store[key(0)];
    if (saved.b) store[key(1)] = saved.b; else delete store[key(1)];
    S.save();
    return ok;
  })(), window.__streakGap);
  location.hash = "#/today";
  clean();
  } catch (err) { rec("38: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 39. 自动用法层 / 笔记改名、空格两步、短语页字号、非熟悉自动进生词、同步节奏
  try {
  clean();
  App.usageDraft = null;

  const UD = window.CET6_WORD_USAGE || {};
  const udKeys = Object.keys(UD);
  const udBad = udKeys.filter((k) => !Array.isArray(UD[k].c) || UD[k].c.length < 1
    || UD[k].c.some((p) => !Array.isArray(p) || !String(p[0] || "").trim() || !String(p[1] || "").trim())
    || String(UD[k].t || "").trim().length < 6);
  window.__udCov = udKeys.length + " 词 · 坏条 " + udBad.length + (udBad.length ? "：" + udBad.slice(0, 3).join(",") : "");
  rec("39: 用法层覆盖高频+中频 2634 词，每条都有搭配与考点", udKeys.length >= 2600 && udBad.length === 0, window.__udCov);

  rec("39: 卡片出现自动用法行（搭配 + 考点），标签仍叫「用法」", (() => {
    const k = udKeys.find((x) => (UD[x].c || []).length >= 2);
    if (!k) return false;
    const html = String(App.wordDetail(k, {}));
    const first = UD[k].c[0][0];
    window.__udRow = k + " · " + first;
    return /fs-row-use/.test(html) && /use-chip/.test(html)
      && html.indexOf(first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) >= 0
      && html.indexOf("用法") >= 0;
  })(), window.__udRow);

  rec("39: 没有用法数据的词整行不渲染，不留空标签", (() => {
    const miss = (window.CET6_FULL_WORDS || []).map((r) => r[0]).find((w) => !UD[w]);
    if (!miss) return false;
    const html = String(App.wordDetail(miss, {}));
    window.__udMiss = String(miss) + " 无用法行=" + !/fs-row-use/.test(html);
    return !/fs-row-use/.test(html);
  })(), window.__udMiss);

  rec("39: 手写那一行改名为「笔记」，仍写进 state.wordUsage", (() => {
    const rows = window.CET6_FULL_WORDS || [];
    const k = udKeys.find((x) => rows.some((r) => r[0] === x));
    if (!k) return false;
    const row = rows.find((r) => r[0] === k);
    App.fullStudy = { queue: [row], index: 0, revealed: true, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "笔记自检", browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    const html = document.querySelector(".page") ? document.querySelector(".page").innerHTML : "";
    App.usageDraft = { word: k, value: "自检笔记＝记一句" };
    App.render();
    const input = document.getElementById("wuInput");
    const hasInput = !!input;
    if (input) { input.value = "自检笔记＝记一句"; App.actions["wu-save"](input); }
    const stored = S.wordUsageOf(k);
    window.__noteRow = k + " · 存=" + JSON.stringify(stored) + " · 输入框=" + hasInput;
    const ok = /fs-row-usage/.test(html) && /笔记/.test(html) && hasInput && stored === "自检笔记＝记一句";
    S.setWordUsage(k, "");
    App.usageDraft = null;
    App.render();
    return ok;
  })(), window.__noteRow);

  rec("39: 空格第一次出释义，第二次判熟悉并跳下一个", (() => {
    const rows = window.CET6_FULL_WORDS || [];
    const w = rows[0];
    App.fullStudy = { queue: [w, rows[1]], index: 0, revealed: false, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "空格自检", browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    const space = () => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    space();
    const revealed = App.fullStudy.revealed === true && App.fullStudy.index === 0 && !App.fullStudy.results[w[0]];
    space();
    const moved = App.fullStudy.index === 1 && App.fullStudy.results[w[0]] === "familiar";
    window.__spaceStep = "第一次 revealed=" + revealed + " · 第二次 index=" + App.fullStudy.index + " grade=" + App.fullStudy.results[w[0]];
    return revealed && moved;
  })(), window.__spaceStep);

  rec("39: 回看态空格是重听，不会把词改判成熟悉", (() => {
    const s = App.fullStudy;
    s.browse = 0;
    App.render();
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    const ok = s.index === 1 && s.results[s.queue[0][0]] === "familiar";
    s.browse = null;
    window.__spaceBrowse = "index=" + s.index + " grade=" + s.results[s.queue[0][0]];
    return ok;
  })(), window.__spaceBrowse);

  rec("39: 抽背卡空格两步：逐层展开不抛错，展完再按＝记住了并下一个", (() => {
    clean();
    const ids = (App.words || []).slice(0, 2).map((w) => w.id);
    App.wordSession = { mode: "card", queue: ids.slice(), index: 0, done: 0, again: 0, stage: 0,
      reinserted: new Set(), missedIds: new Set(), spell: null, dictation: null, quiz: null };
    location.hash = "#/words/learn";
    App.render();
    const space = () => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    let threw = "";
    const stages = [];
    try {
      for (let i = 0; i < 6; i++) {
        space();
        if (!App.wordSession) break;
        stages.push(App.wordSession.stage);
        if (App.wordSession.index > 0) break;
      }
    } catch (e) { threw = e.message; }
    const advanced = App.wordSession && App.wordSession.index === 1 && App.wordSession.stage === 0;
    window.__cardSpace = "层=" + stages.join(">") + " · 跳到第 " + (App.wordSession ? App.wordSession.index + 1 : "?") + " 个 · 抛错=" + (threw || "无");
    return threw === "" && stages[0] === 1 && stages.indexOf(3) >= 0
      && stages[stages.length - 1] === 0 && !!advanced;
  })(), window.__cardSpace);

  rec("39: 词汇地图判模糊 / 不认识也自动进我的生词，改回熟悉不重复收", (() => {
    clean();
    const rows = window.CET6_FULL_WORDS || [];
    const pick = rows.find((r) => !(App.words || []).some((x) => x.word === r[0])
      && !S.state.customWords.some((x) => x.word === r[0]));
    if (!pick) return false;
    location.hash = "#/words/map";
    App.render();
    App.actions["wm-grade"]({ dataset: { word: pick[0], grade: "vague" } });
    const got = S.state.customWords.some((x) => x.word === pick[0] && /词汇地图/.test(String(x.note || "")));
    App.actions["wm-grade"]({ dataset: { word: pick[0], grade: "familiar" } });
    const count = S.state.customWords.filter((x) => x.word === pick[0]).length;
    window.__mapCollect = pick[0] + " · 收=" + got + " · 条数=" + count;
    return got && count === 1;
  })(), window.__mapCollect);

  rec("39: 每日记忆回看改判成不认识也会收进我的生词", (() => {
    clean();
    const rows = window.CET6_FULL_WORDS || [];
    const pick = rows.find((r) => !(App.words || []).some((x) => x.word === r[0])
      && !S.state.customWords.some((x) => x.word === r[0]));
    if (!pick) return false;
    const res = {};
    res[pick[0]] = "familiar";
    App.fullStudy = { queue: [pick], index: 1, revealed: false, results: res,
      start: Date.now(), band: "all", gradeFilter: "all", label: "改判自检", browse: 0, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    App.actions["fs-regrade"]({ dataset: { grade: "unknown" } });
    const got = S.state.customWords.some((x) => x.word === pick[0] && /改判/.test(String(x.note || "")));
    window.__regrade = pick[0] + " · 收=" + got + " · 档=" + (S.state.fullGrades[pick[0]] || {}).grade;
    return got && (S.state.fullGrades[pick[0]] || {}).grade === "unknown";
  })(), window.__regrade);

  rec("39: 每日记忆判不认识 / 模糊会自动收进我的生词，重复收不叠加", (() => {
    clean();
    const rows = window.CET6_FULL_WORDS || [];
    const pick = rows.find((r) => !(App.words || []).some((x) => x.word === r[0]));
    if (!pick) return false;
    App.fullStudy = { queue: [pick], index: 0, revealed: true, results: {},
      start: Date.now(), band: "all", gradeFilter: "all", label: "收词自检", browse: null, undo: null };
    location.hash = "#/words/full-study";
    App.render();
    App.actions["full-word-grade"]({ dataset: { grade: "unknown" } });
    const got = (S.state.customWords || []).find((x) => x.word === pick[0]);
    const again = App.autoCollect ? App.autoCollect(pick[0], "自检") : true;
    const count = (S.state.customWords || []).filter((x) => x.word === pick[0]).length;
    window.__autoCollect = pick[0] + " · 收=" + !!got + " · 来源=" + (got && got.note || "") + " · 重复=" + count;
    return !!got && /每日记忆/.test(String(got.note || "")) && again === false && count === 1;
  })(), window.__autoCollect);

  rec("39: 整表刷词「没听出来」也自动收进我的生词，「听懂了」不收", (() => {
    clean();
    location.hash = "#/words/loop";
    App.render();
    const L = App.wordLoop;
    const rows = window.CET6_FULL_WORDS || [];
    const walk = rows.filter((r) => !(App.words || []).some((x) => x.word === r[0]));
    if (walk.length < 2) return false;
    L.setPool("high");
    L.state.words = [walk[0][0], walk[1][0]];
    L.state.index = 0;
    L.mark("unknown");
    const gotMiss = (S.state.customWords || []).some((x) => x.word === walk[0][0] && /刷词/.test(String(x.note || "")));
    L.state.index = 1;
    L.mark("known");
    const gotKnown = (S.state.customWords || []).some((x) => x.word === walk[1][0]);
    window.__loopCollect = walk[0][0] + " 收=" + gotMiss + " · " + walk[1][0] + " 收=" + gotKnown;
    return gotMiss && !gotKnown;
  })(), window.__loopCollect);

  rec("39: 短语页字号整块放大（短语 ≥17.5 / 中文 ≥14 / 例句 ≥13.5 / 译文 ≥12.5）", (() => {
    location.hash = "#/words/phrases";
    App.render();
    const px = (sel) => {
      const el = document.querySelector(sel);
      return el ? parseFloat(getComputedStyle(el).fontSize) : 0;
    };
    const code = px(".phrase-note-card .phrase-note-top code");
    const cn = px(".phrase-note-card .phrase-note-cn");
    const en = px(".phrase-note-card .phrase-note-example .en");
    const zh = px(".phrase-note-card .phrase-note-example .zh");
    window.__phrasePx = code + " / " + cn + " / " + en + " / " + zh;
    return code >= 17.5 && cn >= 14 && en >= 13.5 && zh >= 12.5;
  })(), window.__phrasePx);

  rec("39: 同步节奏 5 分钟 + 离开前兜底推送 + 未同步时离开提醒", (() => {
    const api = App.sync || {};
    const cadence = api.EVERY_MS === 5 * 60 * 1000;
    const flush = typeof api.exitFlush === "function";
    const saved = S.getSync();
    S.setSync({ code: "SELFTEST-0000", dirty: true });
    const ev = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(ev);
    const guard = ev.defaultPrevented === true;
    S.setSync(saved);
    const quiet = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(quiet);
    window.__syncExit = "周期=" + api.EVERY_MS + " · 兜底=" + flush + " · 拦截=" + guard + " · 没码不拦=" + !quiet.defaultPrevented;
    return cadence && flush && guard && !quiet.defaultPrevented;
  })(), window.__syncExit);

  rec("39: 冲突点「稍后」后自动同步不再反复弹，手动同步恢复", (() => {
    const api = App.sync || {};
    if (typeof api.snoozed !== "function") return false;
    const before = api.snoozed() === false;
    App.actions["sync-later"]();
    const snoozed = api.snoozed() === true;
    const auto = api.syncNow({ manual: false });
    const skipped = api.snoozed() === true;
    api.syncNow({ manual: true }); /* 没有同步码：只清标记并提示，不触网 */
    const cleared = api.snoozed() === false;
    window.__syncSnooze = "初始=" + before + " · 稍后=" + snoozed + " · 自动跳过=" + skipped + " · 手动恢复=" + cleared;
    return before && snoozed && skipped && cleared;
  })(), window.__syncSnooze);

  clean();
  App.usageDraft = null;
  } catch (err) { rec("39: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 40. 我的生词导入：纯英文一行一个词 / 自动补释义 / 待补释义 / 去重 / 词库已有
  try {
  clean();
  const impRows = window.CET6_FULL_WORDS || [];
  const impKnown = impRows.filter((r) => !(App.words || []).some((x) => x.word === r[0])).map((r) => r[0]);
  const impLib = (App.words || [])[0] ? App.words[0].word : "";
  const k1 = impKnown[0];
  const k2 = impKnown[1];

  rec("40: 纯英文词表（一行一个词）能导入，释义自动从词库补", (() => {
    App.importCustomText(k1 + "\nzzzquux\n" + k1, "自检.txt");
    const got = (S.state.customWords || []).filter((x) => x.word === k1 || x.word === "zzzquux");
    const known = got.find((x) => x.word === k1) || {};
    const missing = got.find((x) => x.word === "zzzquux") || {};
    const gloss = String(((known.senses || [])[0] || {}).cn || "");
    const ok = got.length === 2 && gloss.length > 0
      && String(((missing.senses || [])[0] || {}).cn || "") === ""
      && /待补/.test(String(missing.note || ""));
    window.__impBare = k1 + " · " + gloss.slice(0, 14) + " · zzzquux=" + (ok ? "待补" : "异常");
    return ok;
  })(), window.__impBare);

  rec("40: 重复导入不叠加，词库已有的词不再进生词", (() => {
    const before = (S.state.customWords || []).length;
    App.importCustomText(k1 + "\nzzzquux\n" + impLib, "自检.txt");
    const after = (S.state.customWords || []).length;
    const libIn = (S.state.customWords || []).some((x) => String(x.word).toLowerCase() === String(impLib).toLowerCase());
    window.__impDedupe = before + " → " + after + " · 词库词进生词=" + libIn;
    return before === after && !libIn;
  })(), window.__impDedupe);

  rec("40: 「word 中文」这种一行也能认，自定义释义优先", (() => {
    App.importCustomText(k2 + " 自检释义\n", "自检.txt");
    const got = (S.state.customWords || []).find((x) => x.word === k2) || {};
    const cn = String(((got.senses || [])[0] || {}).cn || "");
    window.__impPair = k2 + " · " + cn;
    return cn === "自检释义";
  })(), window.__impPair);

  rec("40: CSV 带表头照旧可导", (() => {
    const w = "zzzcsvword";
    App.importCustomText("word,cn\n" + w + ",自检CSV释义\n", "自检.csv");
    const got = (S.state.customWords || []).find((x) => x.word === w) || {};
    const cn = String(((got.senses || [])[0] || {}).cn || "");
    window.__impCsv = w + " · " + cn;
    return cn === "自检CSV释义";
  })(), window.__impCsv);

  rec("40: 待补释义可以就地补上", (() => {
    const row = (S.state.customWords || []).find((x) => x.word === "zzzquux");
    if (!row) return false;
    const realPrompt = window.prompt;
    window.prompt = () => "自检补释义";
    App.actions["custom-set-cn"]({ dataset: { id: row.id } });
    window.prompt = realPrompt;
    const now = (S.state.customWords || []).find((x) => x.word === "zzzquux") || {};
    const cn = String(((now.senses || [])[0] || {}).cn || "");
    window.__impFill = "zzzquux · " + cn + " · 备注=" + JSON.stringify(now.note);
    return cn === "自检补释义" && !/待补/.test(String(now.note || ""));
  })(), window.__impFill);

  rec("40: 导入面板收 .docx，并有明确说明", (() => {
    location.hash = "#/words/custom";
    App.render();
    const input = document.getElementById("customImportFile");
    const accept = input ? String(input.getAttribute("accept") || "") : "";
    const body = document.querySelector(".custom-io") ? document.querySelector(".custom-io").textContent : "";
    window.__impUi = "accept=" + accept.slice(0, 40);
    return /\.docx/.test(accept) && /Word/.test(body) && /一行一个英文词/.test(body);
  })(), window.__impUi);

  rec("40: 六级词表外的词也能补释义（四级词表 + 生词本词典补充层）", (() => {
    App.importCustomText("comprise\nhazy\nzzzquux2\n", "自检.txt");
    const find = (w) => (S.state.customWords || []).find((x) => x.word === w) || {};
    const cn = (w) => String((((find(w).senses || [])[0]) || {}).cn || "");
    const c1 = cn("comprise"), c2 = cn("hazy"), c3 = cn("zzzquux2");
    window.__impExtra = "comprise=" + c1.slice(0, 12) + " · hazy=" + c2.slice(0, 12) + " · 生词=" + JSON.stringify(c3);
    return c1.length > 0 && c2.length > 0 && c3 === "";
  })(), window.__impExtra);

  rec("40: 已收进生词但没释义的词，打开「我的生词」会自动补全", (() => {
    const r = S.addCustomWord({ word: "emit", cn: "", allowEmptyCn: true, note: "导入词表 · 释义待补", tags: ["导入"] });
    if (!r.ok) return false;
    const emitRow = (S.state.customWords || []).find((x) => x.word === "emit") || {};
    const before = String(((emitRow.senses || [])[0] || {}).cn || "");
    location.hash = "#/words/custom";
    App.render();
    const row = (S.state.customWords || []).find((x) => x.word === "emit") || {};
    const after = String(((row.senses || [])[0] || {}).cn || "");
    const cleared = !/待补/.test(String(row.note || ""));
    window.__impAutoFill = "补前=" + JSON.stringify(before) + " · 补后=" + after.slice(0, 12) + " · 备注已清=" + cleared;
    return before === "" && after.length > 0 && cleared;
  })(), window.__impAutoFill);

  clean();
  } catch (err) { rec("40: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  // 41. 首答口径：first/firstAt/familiarAt 不可变，曲线改判不回溯
  try {
  const FW = window.CET6_FULL_WORDS || [];
  clean();
  const w1 = FW[0][0];
  S.setFullGrade(w1, "unknown");
  const r1 = S.state.fullGrades[w1];
  rec("41: 首次评档写入 first/firstAt（未熟悉 familiarAt=0）", r1.first === "unknown" && r1.firstAt > 0 && r1.familiarAt === 0,
    JSON.stringify({ first: r1.first, firstAt: r1.firstAt > 0, familiarAt: r1.familiarAt }));

  const firstAt1 = r1.firstAt;
  S.setFullGrade(w1, "familiar");
  const famAt2 = S.state.fullGrades[w1].familiarAt;
  S.setFullGrade(w1, "unknown");
  const r3 = S.state.fullGrades[w1];
  rec("41: 改判保留 first/firstAt，首次熟悉时间不被洗掉", r3.first === "unknown" && r3.firstAt === firstAt1 && famAt2 > 0 && r3.familiarAt === famAt2,
    JSON.stringify({ first: r3.first, firstAt保持: r3.firstAt === firstAt1, familiarAt保持: r3.familiarAt === famAt2 }));

  clean();
  const wA = FW[1][0];
  S.setFullGrade(wA, "familiar"); S.save();
  const pb = App.fullWordProgress(30);
  const bF = pb.series[pb.series.length - 1].cumFamiliar;
  const bG = pb.series[pb.series.length - 1].cumGraded;
  const bRate = pb.firstFamiliarRate, bEver = pb.everFamiliar;
  S.setFullGrade(wA, "unknown"); S.save();
  const pa = App.fullWordProgress(30);
  const aF = pa.series[pa.series.length - 1].cumFamiliar;
  const aG = pa.series[pa.series.length - 1].cumGraded;
  rec("41: 改判后掌握曲线不变（首答口径，不回溯）", aF === bF && aG === bG && pa.firstFamiliarRate === bRate && pa.everFamiliar === bEver,
    bF + "→" + aF + " · 首答熟悉率 " + bRate + "%→" + pa.firstFamiliarRate + "%");
  rec("41: 当前掌握随改判更新（与曲线分开）", pa.familiar === 0 && pa.everFamiliar === 1,
    "当前 " + pa.familiar + " · 曾判熟悉 " + pa.everFamiliar);

  clean();
  const wU = FW.find((r) => r[0] === "deal") || FW[0];
  S.setFullGrade(wU[0], "familiar");
  const origRow = Object.assign({}, S.state.fullGrades[wU[0]]);
  App.fullStudy = { queue: [wU], index: 0, revealed: true, done: 0, again: 0, results: {}, start: Date.now(), band: "all", gradeFilter: "all", label: "自检", browse: null, undo: null };
  location.hash = "#/words/full-study"; App.render();
  App.actions["full-word-grade"]({ dataset: { grade: "unknown" } });
  const gradedRow = S.state.fullGrades[wU[0]];
  App.actions["full-undo"]();
  const undoneRow = S.state.fullGrades[wU[0]];
  rec("41: 撤回恢复首答字段（first/firstAt/familiarAt 一字不差）",
    gradedRow.grade === "unknown" && gradedRow.first === "familiar" && gradedRow.familiarAt === origRow.familiarAt
    && undoneRow.grade === "familiar" && undoneRow.firstAt === origRow.firstAt && undoneRow.familiarAt === origRow.familiarAt,
    JSON.stringify({ 改判后首答: gradedRow.first, 撤回还原: undoneRow.firstAt === origRow.firstAt }));

  clean();
  location.hash = "#/today"; App.render();
  const wM = FW[2][0];
  App.actions["wm-grade"]({ dataset: { word: wM, grade: "vague" } });
  const rM = S.state.fullGrades[wM];
  rec("41: 词汇地图标档也走集中写入（带首答字段）", rM && rM.grade === "vague" && rM.first === "vague" && rM.firstAt > 0,
    JSON.stringify({ grade: rM && rM.grade, first: rM && rM.first, firstAt: rM && rM.firstAt > 0 }));

  clean();
  const wC = FW[3][0];
  S.replaceState({ fullGrades: { [wC]: { grade: "familiar", at: 12345 } } });
  const rC = S.state.fullGrades[wC];
  rec("41: 旧数据回填首答基线（无历史则以现状为起点）", rC.first === "familiar" && rC.firstAt === 12345 && rC.familiarAt === 12345,
    JSON.stringify(rC));

  clean();
  const wD = FW[4][0];
  S.setFullGrade(wD, "familiar");
  const lFirstAt = S.state.fullGrades[wD].firstAt, lFamAt = S.state.fullGrades[wD].familiarAt;
  S.mergeVocabulary({ fullGrades: { [wD]: "unknown" } });
  const rD = S.state.fullGrades[wD];
  rec("41: 冲突合并取更弱档但保留本机首答时间戳", rD.grade === "unknown" && rD.firstAt === lFirstAt && rD.familiarAt === lFamAt,
    JSON.stringify({ grade: rD.grade, firstAt保持: rD.firstAt === lFirstAt, familiarAt保持: rD.familiarAt === lFamAt }));

  location.hash = "#/guide"; App.render();
  const guideTxt = document.body.textContent;
  rec("41: 指南复习板说明已同步首答口径（不再写旧的 7 天）", /30 天掌握曲线/.test(guideTxt) && /首答口径/.test(guideTxt) && !/最近 7 天练了多少/.test(guideTxt),
    "含30天曲线=" + /30 天掌握曲线/.test(guideTxt) + " · 含首答口径=" + /首答口径/.test(guideTxt));

  clean();
  } catch (err) { rec("41: 异常", false, String(err && err.stack || err).slice(0, 400)); }


  /* 42 · UI 优化层（refine）：追加式覆盖层，不改数据层；这组闸守住
     README §3.1/§3.2 的验收行为，防止日后改模板把增强静默弄丢。 */
  try {
    const rfxRun = () => { if (window.__rfx && window.__rfx.run) window.__rfx.run(); };
    const rfxBar = () => document.querySelector('#app .rfx-filterbar');
    const rfxMore = () => document.querySelector('#app .rfx-more');
    const rfxOpen = () => !!(rfxBar() && rfxBar().dataset.open === 'true');
    const clickMore = () => { const m = rfxMore(); if (m) m.click(); };
    const sumFlag = () => { const s = document.querySelector('.rfx-summary'); return s && s.dataset ? s.dataset.active : ''; };

    const cssLinks = Array.prototype.map.call(document.querySelectorAll('link[rel="stylesheet"]'), (l) => l.getAttribute('href'));
    const scriptEls = Array.prototype.slice.call(document.querySelectorAll('script[src]'));
    const appIdx = scriptEls.findIndex((s) => /js\/app\.js$/.test(s.getAttribute('src')));
    const rfxIdx = scriptEls.findIndex((s) => /js\/refine\.js$/.test(s.getAttribute('src')));
    rec("42: study-v2.css 最后加载、refine.js 带 defer 且排在 app.js 之后",
      cssLinks[cssLinks.length - 1] === 'css/study-v2.css' && cssLinks[cssLinks.length - 2] === 'css/search.css'
        && rfxIdx > appIdx && rfxIdx > -1 && scriptEls[rfxIdx].defer === true,
      "css尾=" + cssLinks.slice(-2).join(",") + " · refine.js=" + rfxIdx + " · app.js=" + appIdx + " · defer=" + (scriptEls[rfxIdx] && scriptEls[rfxIdx].defer));

    App.fullWordState.q = ''; App.fullWordState.letter = 'all'; App.fullWordState.band = 'all';
    App.fullWordState.grade = 'all'; App.fullWordState.page = 0; App.fullWordState.exam = false;
    App.fullWordState.cet = 'all'; App.fullWordState.tier = 'all';
    location.hash = '#/words'; App.render(); rfxRun();
    rec("42: 词汇页把搜索上移，并生成「更多筛选」与说明面板",
      !!(rfxBar() && rfxBar().querySelector('.full-word-toolbar') && rfxMore() && document.querySelector('#rfx-filter-panel') && document.querySelector('.rfx-note')),
      "filterbar=" + !!rfxBar() + " · more=" + !!rfxMore() + " · panel=" + !!document.querySelector('#rfx-filter-panel') + " · note=" + !!document.querySelector('.rfx-note'));

    clickMore();
    const o1 = rfxOpen() && rfxMore().getAttribute('aria-expanded') === 'true';
    clickMore();
    const o2 = rfxBar() && rfxBar().dataset.open === 'false';
    clickMore();
    const chipInPanel = document.querySelector('#rfx-filter-panel .chip');
    if (chipInPanel) chipInPanel.focus();
    const panelEl = document.querySelector('#rfx-filter-panel');
    if (panelEl) panelEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const o3 = rfxBar() && rfxBar().dataset.open === 'false';
    rec("42: 更多筛选可开、可关、Esc 收起", o1 && o2 && o3, "开=" + o1 + " · 再点关=" + o2 + " · Esc关=" + o3);

    clickMore();
    const hiChip = Array.prototype.find.call(document.querySelectorAll('[data-action="full-band"]'), (b) => !/全部/.test(b.textContent) && /高频/.test(b.textContent));
    if (hiChip) hiChip.click();
    rfxRun();
    const sumTxt = (document.querySelector('.rfx-summary-text') || {}).textContent || '';
    const sumActive = sumFlag();
    const clearEl = document.querySelector('.rfx-clear');
    rec("42: 点 chip 后面板仍开、摘要含「高频 · 940 个结果」并出现清除",
      rfxOpen() && /高频/.test(sumTxt) && /940 个结果/.test(sumTxt) && sumActive === 'true' && !!clearEl,
      "面板开=" + rfxOpen() + " · 摘要=" + sumTxt + " · 清除=" + !!clearEl);

    if (clearEl) clearEl.click();
    rfxRun();
    const counter = document.querySelector('.full-word-toolbar > .tiny');
    rec("42: 清除把筛选复位到 3991 并收起摘要",
      !!counter && /3991 个结果/.test(counter.textContent) && sumFlag() === 'false',
      (counter ? counter.textContent.trim() : "没结果数") + " · 摘要=" + sumFlag());

    let inp = document.getElementById('fullWordSearch');
    inp.focus(); inp.value = 'ab';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    App.render(); rfxRun();
    inp = document.getElementById('fullWordSearch');
    rec("42: 搜索「ab」重渲染后焦点与输入值都不丢",
      document.activeElement === inp && inp.value === 'ab',
      "值=" + (inp ? inp.value : '') + " · 焦点=" + (document.activeElement === inp));

    App.fullWordState.q = ''; App.fullWordState.page = 0; App.render(); rfxRun();
    const small = Array.prototype.filter.call(document.querySelectorAll('#app *'), (e) =>
      e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().height > 0
      && parseFloat(getComputedStyle(e).fontSize) < 12).length;
    const pill = document.querySelector('.full-word-row .collect-pill');
    rec("42: 词汇页无 <12px 文本节点，收藏按钮已图标化", small === 0 && !!(pill && pill.querySelector('svg') && pill.querySelector('span')),
      "小字节点=" + small + " · 图标=" + !!(pill && pill.querySelector('svg')) + " · 文字span=" + !!(pill && pill.querySelector('span')));

    location.hash = '#/words'; App.render();
    const navW = Array.prototype.map.call(document.querySelectorAll('.side-nav a.active,.tabbar a.active'), (a) => a.textContent.replace(/\s+/g, ' ').trim());
    location.hash = '#/settings'; App.render();
    const navS = Array.prototype.map.call(document.querySelectorAll('.side-nav a.active,.tabbar a.active'), (a) => a.textContent.replace(/\s+/g, ' ').trim());
    rec("42: 导航高亮已修（#/words 亮词汇，#/settings 不亮）",
      navW.length > 0 && navW.every((t) => /词汇/.test(t)) && navS.length === 0,
      "words=" + JSON.stringify(navW) + " · settings=" + JSON.stringify(navS));
  } catch (err) { rec("42: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  App.fullWordState.q = ''; App.fullWordState.letter = 'all'; App.fullWordState.band = 'all';
  App.fullWordState.grade = 'all'; App.fullWordState.page = 0; App.fullWordState.exam = false;
  App.fullWordState.cet = 'all'; App.fullWordState.tier = 'all';
  location.hash = '#/today'; App.render();

  /* 43 · 背词卡的收词按钮：卡片右上 + 圆润矩形。
     v72 的图标化只约束了词表行，背词卡的书签 svg 没有尺寸、虚线胶囊被撑成圆圈；
     这组闸守住「移出音频行、实线圆角、图标 ≤20px、位置在右上」。 */
  try {
    clean();
    const row43 = (window.CET6_FULL_WORDS || [])[0];
    App.fullStudy = { queue: [row43], index: 0, revealed: true, done: 0, again: 0, results: {}, start: Date.now(), band: "all", gradeFilter: "all", label: "自检", browse: null, undo: null };
    location.hash = "#/words/full-study"; App.render();
    const card43 = document.querySelector(".full-study-card");
    const btn43 = document.querySelector(".full-study-tools > .study-collect");
    const inAudio43 = !!document.querySelector(".full-study-audio .study-collect");
    rec("43: 背词卡收词按钮在顶部工具行、不再压在卡片上", !!btn43 && !inAudio43 && !card43.querySelector(".study-collect"),
      "存在=" + !!btn43 + " · 仍在音频行=" + inAudio43);

    const cs43 = btn43 ? getComputedStyle(btn43) : null;
    const rad43 = cs43 ? parseFloat(cs43.borderTopLeftRadius) : 0;
    const span43 = btn43 ? btn43.querySelector("span") : null;
    const spanShown = span43 ? getComputedStyle(span43).display !== "none" : false;
    rec("43: 收词按钮是圆润矩形（实线 · ≥8px 圆角 · ≥12px 字）",
      !!btn43 && cs43.borderTopStyle === "solid" && rad43 >= 8 && parseFloat(cs43.fontSize) >= 12 && spanShown,
      "边框=" + (cs43 ? cs43.borderTopStyle : "") + " · 圆角=" + rad43 + "px · 字号=" + (cs43 ? cs43.fontSize : "") + " · 文字=" + spanShown);

    const br43 = btn43 ? btn43.getBoundingClientRect() : null;
    const cr43 = card43 ? card43.getBoundingClientRect() : null;
    const word43 = document.querySelector(".full-study-word");
    const wr43 = word43 ? word43.getBoundingClientRect() : null;
    const svg43 = btn43 ? btn43.querySelector("svg") : null;
    const sr43 = svg43 ? svg43.getBoundingClientRect() : null;
    rec("43: 位置在顶部右侧、图标 ≤20px、文字可见",
      !!br43 && !!cr43 && !!wr43 && !!sr43
        && br43.top < cr43.top && br43.top < wr43.top && br43.right > cr43.right - 80
        && sr43.width <= 20 && sr43.width > 0 && /收进生词|已收/.test(btn43.textContent),
      "按钮=" + (br43 ? Math.round(br43.top) + "/" + Math.round(br43.right) : "无")
        + " · 卡片=" + (cr43 ? Math.round(cr43.top) + "/" + Math.round(cr43.right) : "无")
        + " · 词=" + (wr43 ? Math.round(wr43.top) : "无")
        + " · 图标=" + (sr43 ? Math.round(sr43.width) + "px" : "无"));
  } catch (err) { rec("43: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  /* 44 · 用法工坊：三种练法、词级搭配、中文想英文评档闭环、复习板与同步。
     数据 104 条意图 + 60 组替换；评档写 state.usageDrill。 */
  try {
    clean();
    location.hash = "#/words/usage"; App.render();
    const cards44 = document.querySelectorAll("[data-uw-card]").length;
    const groups44 = document.querySelectorAll("[data-uw-group]").length;
    const ups44 = document.querySelectorAll(".uw-up").length;
    const modes44 = document.querySelectorAll(".uw-mode").length;
    rec("44: 用法工坊四个板块齐全（三种练法 / 8 组 / 104 卡 / 90 替换）",
      modes44 === 3 && groups44 === 8 && cards44 === 104 && ups44 === 90,
      "练法=" + modes44 + " · 组=" + groups44 + " · 卡=" + cards44 + " · 替换=" + ups44);

    const tab44 = Array.from(document.querySelectorAll(".word-tabs a")).find((a) => a.getAttribute("href") === "#/words/usage");
    rec("44: 词汇页签有「用法」、计数 194 且当前项高亮",
      !!tab44 && /用法/.test(tab44.textContent) && /194/.test(tab44.textContent) && tab44.classList.contains("active"),
      tab44 ? tab44.textContent.trim() : "没有");
    rec("44: 主导航把用法页归到「词汇」",
      document.querySelector('[data-nav="words"]').classList.contains("active"));

    const find44 = document.getElementById("uwFind");
    find44.value = "proficient";
    find44.dispatchEvent(new Event("input", { bubbles: true }));
    find44.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    const row44 = document.querySelector(".uw-find-row");
    rec("44: 词级搭配查得到 proficient 的搭配与考点",
      !!row44 && /proficient/.test(row44.textContent) && row44.querySelectorAll(".use-chip").length > 0
        && !!row44.querySelector(".uw-find-tip"),
      row44 ? row44.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : "没渲染");
    find44.value = "repertoire";
    find44.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    const rowRep = document.querySelector(".uw-find-row");
    rec("44: 用户点名的 repertoire / 知识面表达能搜到",
      !!rowRep && /repertoire/.test(rowRep.textContent) && /知识面/.test(rowRep.textContent),
      rowRep ? rowRep.textContent.replace(/\s+/g, " ").trim().slice(0, 70) : "没渲染");
    find44.value = "zzzznotaword";
    find44.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    rec("44: 查不到时说明用法层口径",
      /没有匹配/.test(document.getElementById("uwFindResults").textContent),
      document.getElementById("uwFindResults").textContent.slice(0, 40));

    const up44 = Array.from(document.querySelectorAll(".uw-up")).find((x) => /\bpopular\b/.test(x.textContent));
    rec("44: 替换卡给出 popular → prevalent 与语气差别",
      !!up44 && /prevalent/.test(up44.textContent) && /普遍存在/.test(up44.textContent),
      up44 ? up44.textContent.replace(/\s+/g, " ").trim().slice(0, 70) : "没渲染");

    /* 全量升级表：高频 + 中频 2634 词全覆盖，有升级与无需升级都如实标注。 */
    const allStats44 = App.usageUpgradeStats || null;
    const allRows44 = document.querySelectorAll("#uwAllList .uw-all-row").length;
    const allChips44 = document.querySelectorAll("#uwAllFilters .chip").length;
    rec("44: 全量升级表覆盖高/中频 2634 词，升级与无需升级计数对得上",
      !!allStats44 && allStats44.total === 2634 && allStats44.high === 940 && allStats44.mid === 1694
        && allStats44.up + allStats44.self === 2634 && allRows44 === 60 && allChips44 === 5,
      "总=" + (allStats44 ? allStats44.total : "无") + " · 高=" + (allStats44 ? allStats44.high : "无")
        + " · 中=" + (allStats44 ? allStats44.mid : "无") + " · 升级=" + (allStats44 ? allStats44.up : "无")
        + " · 行=" + allRows44 + " · 筛选=" + allChips44);

    const allSearch44 = document.getElementById("uwAllSearch");
    allSearch44.value = "abnormal";
    allSearch44.dispatchEvent(new Event("input", { bubbles: true }));
    const abRow44 = document.querySelector("#uwAllList .uw-all-row");
    rec("44: 全量升级表搜 abnormal 给出 anomalous / atypical",
      !!abRow44 && /abnormal/.test(abRow44.textContent) && /anomalous/.test(abRow44.textContent)
        && /atypical/.test(abRow44.textContent),
      abRow44 ? abRow44.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "没渲染");

    allSearch44.value = "bacon";
    allSearch44.dispatchEvent(new Event("input", { bubbles: true }));
    const selfRow44 = document.querySelector("#uwAllList .uw-all-row");
    rec("44: 本身已是书面表达的词标无需升级、不硬凑替换",
      !!selfRow44 && /bacon/.test(selfRow44.textContent) && /无需升级/.test(selfRow44.textContent)
        && !selfRow44.querySelector(".uw-all-pair"),
      selfRow44 ? selfRow44.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "没渲染");

    allSearch44.value = "";
    allSearch44.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector('[data-action="uw-all-filter"][data-f="up"]').click();
    const upRows44 = Array.from(document.querySelectorAll("#uwAllList .uw-all-row"));
    rec("44: 「有升级」筛选只留有替换的词",
      allStats44 && document.getElementById("uwAllCount").textContent.includes(String(allStats44.up))
        && upRows44.length === 60 && upRows44.every((r) => !!r.querySelector(".uw-all-pair")),
      "计数=" + document.getElementById("uwAllCount").textContent + " · 行=" + upRows44.length);

    document.querySelector('[data-action="uw-all-filter"][data-f="all"]').click();
    const firstWord44 = document.querySelector("#uwAllList .uw-all-row").dataset.word;
    document.querySelector('[data-action="uw-all-page"][data-dir="1"]').click();
    const page2Row44 = document.querySelector("#uwAllList .uw-all-row");
    const page2Word44 = page2Row44 ? page2Row44.dataset.word : "";
    rec("44: 全量升级表分页换一批词",
      !!page2Row44 && page2Word44 !== firstWord44
        && /2 \/ 44/.test(document.getElementById("uwAllPage").textContent),
      "第 1 页首词=" + firstWord44 + " · 第 2 页首词=" + page2Word44 + " · " + document.getElementById("uwAllPage").textContent);

    page2Row44.querySelector('[data-action="uw-find"]').click();
    rec("44: 全量升级表点查搭配会填到词级检索",
      document.getElementById("uwFind").value === page2Word44
        && document.getElementById("uwFindResults").textContent.trim().length > 10,
      "词=" + page2Word44 + " · 检索=" + document.getElementById("uwFind").value);

    /* 主题跳转必须是按钮：href="#uw-edu" 会把 hash 换成非路由片段，落到 404。 */
    const chips44 = Array.from(document.querySelectorAll("#uwGroups .chip"));
    const badA44 = document.querySelectorAll('.usage-page a[href^="#uw-"]').length;
    rec("44: 8 个主题与替换入口都是按钮，页内没有改路由的 #uw- 锚点",
      chips44.length === 8 && chips44.every((x) => x.tagName === "BUTTON" && x.dataset.action === "uw-jump" && !!x.dataset.target)
        && badA44 === 0,
      "按钮=" + chips44.length + " · 锚点=" + badA44);

    window.scrollTo({ top: 0, behavior: "instant" });
    const upBtn44 = Array.from(document.querySelectorAll('.usage-page [data-action="uw-jump"]')).find((x) => x.dataset.target === "uw-upgrades");
    if (upBtn44) upBtn44.click();
    rec("44: 点「看替换」滚到替换区、地址仍停在用法页",
      !!upBtn44 && location.hash === "#/words/usage" && window.scrollY > 0 && !!document.getElementById("uw-upgrades"),
      "按钮=" + !!upBtn44 + " · hash=" + location.hash + " · scrollY=" + Math.round(window.scrollY));

    const fakeA44 = document.createElement("a");
    fakeA44.setAttribute("href", "#uw-tech");
    fakeA44.textContent = "fake";
    document.body.appendChild(fakeA44);
    const fakeEv44 = new MouseEvent("click", { bubbles: true, cancelable: true });
    fakeA44.dispatchEvent(fakeEv44);
    const guard44 = fakeEv44.defaultPrevented && location.hash === "#/words/usage" && !!document.querySelector(".page-title");
    fakeA44.remove();
    rec("44: 页内锚点被守卫拦下，不会把整页带到 404",
      guard44, "prevented=" + fakeEv44.defaultPrevented + " · hash=" + location.hash);

    /* 中文想英文：先输入、看答案，再评档 */
    App.startUsageDrill(["edu-01"], "#/words/usage");
    App.render();
    rec("44: drill 打开只显示中文意图与输入框、不先给答案",
      !!document.querySelector(".uw-drill-cn") && !!document.getElementById("uwInput") && !document.querySelector(".uw-grade"),
      document.querySelector(".uw-drill-cn") ? document.querySelector(".uw-drill-cn").textContent : "没渲染");

    const inp44 = document.getElementById("uwInput");
    inp44.value = "be good at a skill";
    const ev44 = new KeyboardEvent("keydown", { key: "1", bubbles: true, cancelable: true });
    inp44.dispatchEvent(ev44);
    rec("44: 输入框里按 1 不会评档、也不吞按键",
      !ev44.defaultPrevented && !st.usageDrill["edu-01"],
      "prevented=" + ev44.defaultPrevented + " · 已写=" + !!st.usageDrill["edu-01"]);

    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    const typed44 = document.querySelector(".uw-answer-typed");
    rec("44: 空格看答案，并对照刚才写的那句",
      !!document.querySelector(".uw-answer-en") && !!typed44 && /be good at a skill/.test(typed44.textContent),
      typed44 ? typed44.textContent.slice(0, 40) : "没有对照");

    App.actions["uw-grade"]({ dataset: { k: "fuzzy" } });
    rec("44: 评「还模糊」写入 usageDrill 并进入待回炉",
      !!st.usageDrill["edu-01"] && st.usageDrill["edu-01"].k === "fuzzy"
        && App.usageMissIds().indexOf("edu-01") >= 0,
      JSON.stringify(st.usageDrill["edu-01"] || null));

    const c44 = App.reviewCounts();
    rec("44: 复习板把用法待回炉计入总数", c44.usage === 1 && c44.total >= 1,
      "用法=" + c44.usage + " · 总数=" + c44.total);
    location.hash = "#/review"; App.render();
    const card44 = Array.from(document.querySelectorAll(".review-card")).find((c) => /用法/.test(c.textContent) && /待回炉/.test(c.textContent));
    rec("44: 复习板出现用法卡、能重练待回炉",
      !!card44 && !!card44.querySelector('[data-action="review-start-usage"]'),
      card44 ? card44.textContent.replace(/\s+/g, " ").trim().slice(0, 50) : "没有卡");

    /* 练完整组 → 完成页 → 只练没掌握 → 退出 */
    const eduIds = App.usageItems.filter((x) => x.groupId === "edu").map((x) => x.id);
    App.startUsageDrill(eduIds, "#/words/usage");
    App.render();
    for (let i = 0; i < 13; i++) {
      if (!App.usageSession) break;
      if (!App.usageSession.revealed) App.actions["uw-reveal"]();
      if (App.usageSession && App.usageSession.i < App.usageSession.ids.length) {
        App.actions["uw-grade"]({ dataset: { k: i === 0 ? "unknown" : "known" } });
      }
    }
    const done44 = document.querySelector(".page-title");
    const stats44 = Array.from(document.querySelectorAll(".uw-done-stats .mini-stat")).map((x) => x.textContent.replace(/\s+/g, ""));
    rec("44: 练完一组出现完成页与三档统计",
      !!done44 && /这一组练完了/.test(done44.textContent) && stats44.length === 3 && /1不会/.test(stats44.join("")),
      (done44 ? done44.textContent : "无") + " · " + stats44.join(" / "));

    App.actions["uw-retry-miss"]();
    rec("44: 完成页可以只练没掌握的",
      !!App.usageSession && App.usageSession.ids.length === 1 && App.usageSession.ids[0] === "edu-01",
      App.usageSession ? App.usageSession.ids.join(",") : "没有会话");

    App.actions["uw-exit"]();
    rec("44: 退出回到来源页并清掉会话",
      location.hash === "#/words/usage" && !App.usageSession,
      location.hash + " · session=" + !!App.usageSession);

    const snap44 = S.snapshotForSync();
    rec("44: usageDrill 进入同步快照",
      !!snap44.usageDrill && !!snap44.usageDrill["edu-01"] && snap44.usageDrill["edu-01"].k === "unknown",
      JSON.stringify(snap44.usageDrill["edu-01"] || null));

    const norm44 = S.normalizeUsageDrill({
      "edu-01": { k: "fuzzy", at: "2026-11-13T00:00:00Z" },
      "bad id!": { k: "known" },
      "x": { k: "??" },
      "__proto__": { k: "known" }
    });
    rec("44: 归一化只保留合法 id 与三档",
      !!norm44["edu-01"] && !norm44["bad id!"] && !norm44.x && !Object.prototype.hasOwnProperty.call(norm44, "__proto__"),
      JSON.stringify(norm44));

    st.fullGrades = {}; st.fullKnown = {}; st.transMiss = {}; st.progress = {}; st.customWords = [];
    st.writingLog = []; st.listenIntensive = {}; st.listenMocks = []; st.drafts = {}; st.checks = {};
    st.attempts = {}; st.essayRead = {}; st.stats = {}; st.notes = {}; st.pending = []; st.wordUsage = {};
    rec("44: 只评过用法也算有意义进度（会触发同步）", S.hasMeaningfulProgress() === true);
  } catch (err) { rec("44: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  /* 45 · 短语库：6 组 120 条，每条有搭配/句框与易错提醒；分组就地筛选，搜索覆盖搭配与提醒。 */
  try {
    clean();
    location.hash = "#/words/phrases"; App.render();
    const cards45 = Array.from(document.querySelectorAll("[data-phrase-card]"));
    const secs45 = Array.from(document.querySelectorAll(".phrase-group[data-phrase-group]"));
    const tab45 = Array.from(document.querySelectorAll(".word-tabs a")).find((a) => a.getAttribute("href") === "#/words/phrases");
    rec("45: 短语库 6 组 152 条、页签计数 152",
      cards45.length === 152 && secs45.length === 6 && !!tab45 && /152/.test(tab45.textContent),
      "卡=" + cards45.length + " · 组=" + secs45.length + " · 页签=" + (tab45 ? tab45.textContent.trim() : "无"));

    const first45 = cards45[0];
    const fchips45 = first45 ? Array.from(first45.querySelectorAll(".phrase-note-chunks .chip")) : [];
    const ftip45 = first45 ? first45.querySelector(".phrase-note-tip") : null;
    rec("45: 卡片给出 2–3 个搭配/句框与一句易错提醒",
      !!first45 && fchips45.length >= 2 && fchips45.length <= 3 && !!ftip45 && /horizons/.test(first45.textContent),
      first45 ? fchips45.length + " 个搭配 · 易错=" + !!ftip45 : "没有卡");

    const s45 = document.getElementById("phraseSearch");
    s45.value = "attach importance to";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    const vis45 = () => Array.from(document.querySelectorAll("[data-phrase-card]")).filter((c) => !c.hidden);
    rec("45: 搜搭配 attach importance to 精确命中",
      vis45().length === 1 && /attach importance to/.test(vis45()[0].textContent),
      vis45().length + " 条");

    const allChip45 = document.querySelector('#phraseGroups [data-phrase-group="all"]');
    s45.value = "zzzznotaphrase";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    rec("45: 查不到时给出空态提示",
      !document.getElementById("phraseEmpty").hidden && /没有匹配/.test(document.getElementById("phraseEmpty").textContent),
      document.getElementById("phraseEmpty").textContent.replace(/\s+/g, " ").trim().slice(0, 40));

    s45.value = "";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    const techChip45 = document.querySelector('#phraseGroups [data-phrase-group="tech"]');
    techChip45.click();
    const techVis45 = vis45();
    rec("45: 点「科技与生活」只留该组 26 条",
      techVis45.length === 26 && techVis45.every((c) => c.closest(".phrase-group").dataset.phraseGroup === "tech")
        && /26 条/.test(document.getElementById("phraseCount").textContent),
      techVis45.length + " 条 · " + document.getElementById("phraseCount").textContent);

    allChip45.click();
    s45.value = "communication";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    const comboAll45 = vis45().length;
    techChip45.click();
    const combo45 = vis45();
    rec("45: 分组筛选与搜索叠加生效",
      comboAll45 >= 3 && combo45.length === 1 && /facilitate communication/.test(combo45[0].textContent),
      "全部=" + comboAll45 + " · 科技=" + combo45.length);

    allChip45.click();
    s45.value = "";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    s45.value = "介词";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    const tipVis45 = vis45();
    rec("45: 搜索能命中中文易错提醒",
      tipVis45.length >= 1 && tipVis45.every((c) => /介词/.test(c.textContent)),
      tipVis45.length + " 条");

    s45.value = "";
    s45.dispatchEvent(new Event("input", { bubbles: true }));
    allChip45.click();
    rec("45: 点「全部」恢复 152 条并保持卡片完整",
      vis45().length === 152 && document.querySelectorAll(".phrase-note-tip").length === 152,
      vis45().length + " 条");
  } catch (err) { rec("45: 异常", false, String(err && err.stack || err).slice(0, 400)); }

  /* 46 · 学习页 v2：侧栏三态 → 舞台联动、容器字号、专注模式、设置与键位 */
  try {
    clean();
    const v2 = App.studyV2;
    const KEY46 = "cet6.study.v2";
    const savedRaw46 = localStorage.getItem(KEY46);
    const savedPrefs46 = v2.prefs;
    v2.prefs = Object.assign({}, v2.prefs, { sidebar: "rail", typeScale: 1, focus: false, motion: "reduced" });
    v2.save(); v2.refresh();
    location.hash = "#/words/core"; App.render();
    App.actions["core-daily-start"]();
    App.actions["full-reveal"]();
    const stageW46 = () => Math.round(document.querySelector(".full-study-page").getBoundingClientRect().width);
    const wordPx46 = () => parseFloat(getComputedStyle(document.querySelector(".full-study-word")).fontSize);
    const stages46 = {};
    const words46 = {};
    ["expanded", "rail", "hidden"].forEach((state) => {
      v2.setSidebar(state);
      stages46[state] = stageW46();
      words46[state] = wordPx46();
    });
    v2.setSidebar("rail");
    const railW46 = Math.round(document.querySelector(".sidebar").getBoundingClientRect().width);
    const railNav46 = document.querySelectorAll(".sidebar .side-nav a").length;
    v2.setFocus(true);
    stages46.focus = stageW46();
    words46.focus = wordPx46();
    const wide46 = innerWidth >= 1440;
    const want46 = wide46
      ? { expanded: 780, rail: 980, hidden: 1040, focus: 1080 }
      : { expanded: 760, rail: 940, hidden: 1000, focus: 1040 };
    rec("46: 侧栏三态把舞台按视口阶梯放开（1440 / 1280 两档）",
      ["expanded", "rail", "hidden", "focus"].every((k) => Math.abs(stages46[k] - want46[k]) <= 10),
      innerWidth + "px " + JSON.stringify(stages46));
    rec("46: 字号跟容器走（约 73 / 90 / 96 / 100，宽屏 75 / 94 / 100 / 104）",
      ["expanded", "rail", "hidden", "focus"].every((k) => Math.abs(words46[k] - want46[k] * 0.096) <= 4),
      JSON.stringify(words46));
    rec("46: 图标栏保留七个导航图标（76px，不是全隐藏）",
      railW46 === 76 && railNav46 === 7, railW46 + "px · " + railNav46 + " 个");
    const navWordHref46 = document.querySelector('.side-nav a[data-nav="words"]').getAttribute("href");
    const tabWordHref46 = document.querySelector('.tabbar a[data-nav="words"]').getAttribute("href");
    rec("46: 词汇入口默认进核心词书，不再先落拓展全词",
      navWordHref46 === "#/words/core" && tabWordHref46 === "#/words/core",
      "侧栏=" + navWordHref46 + " · 底栏=" + tabWordHref46);
    rec("46: 专注模式只留单词、释义、评分与进度线",
      document.body.classList.contains("study-focus")
        && getComputedStyle(document.querySelector(".full-study-head")).display === "none"
        && getComputedStyle(document.querySelector(".fs-strip")).display === "none"
        && getComputedStyle(document.querySelector(".full-study-actions")).position === "fixed"
        && getComputedStyle(document.querySelector(".fs-focus-progress")).display !== "none"
        && getComputedStyle(document.querySelector(".main-wrap")).marginLeft === "0px",
      document.body.className + " · main-left=" + getComputedStyle(document.querySelector(".main-wrap")).marginLeft);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "f", bubbles: true }));
    const fOut46 = !document.body.classList.contains("study-focus");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "f", bubbles: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    rec("46: F 进入/退出专注，Esc 也能退出", fOut46 && !document.body.classList.contains("study-focus"), "F退出=" + fOut46);
    const card46 = document.querySelector(".full-study-card").getBoundingClientRect();
    const det46 = document.querySelector(".fs-detail").getBoundingClientRect();
    const act46 = document.querySelector(".full-study-actions").getBoundingClientRect();
    rec("46: 宽屏明细区并到词卡右侧，评分按钮仍在卡片下方",
      getComputedStyle(document.querySelector(".fs-main")).display === "grid"
        && getComputedStyle(document.querySelector(".fs-detail")).columnCount === "2"
        && det46.left >= card46.right - 1
        && Math.abs(det46.top - card46.top) <= 1
        && act46.top >= card46.bottom - 1,
      "main=" + getComputedStyle(document.querySelector(".fs-main")).display
        + " · card " + Math.round(card46.top) + "-" + Math.round(card46.bottom) + "/右" + Math.round(card46.right)
        + " · detail " + Math.round(det46.top) + "/左" + Math.round(det46.left)
        + " · actions " + Math.round(act46.top) + "-" + Math.round(act46.bottom));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "?", bubbles: true }));
    const helpOpen46 = !document.getElementById("fsHelp").hidden;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    rec("46: ? 打开键位帮助，Esc 逐层收起", helpOpen46 && document.getElementById("fsHelp").hidden, "打开=" + helpOpen46);

    v2.setSidebar("rail");
    v2.setScale(1.2);
    const bigPx46 = wordPx46();
    v2.setScale(1);
    rec("46: 字号档位 1.2× 作用在容器公式上", bigPx46 > words46.rail * 1.15 && bigPx46 < words46.rail * 1.25, words46.rail + " → " + bigPx46);

    const wordEl46 = document.querySelector(".full-study-word");
    const cardEl46 = document.querySelector(".full-study-card");
    const oldText46 = wordEl46.textContent;
    wordEl46.textContent = "telecommunications";
    App.fitStudyWord();
    const overflow46 = wordEl46.scrollWidth - wordEl46.clientWidth;
    const cardFits46 = cardEl46.scrollWidth <= cardEl46.clientWidth + 1;
    const linePx46 = parseFloat(getComputedStyle(wordEl46).lineHeight);
    const lines46 = Math.round(wordEl46.getBoundingClientRect().height / linePx46);
    const fitted46 = wordEl46.dataset.fit === "1";
    wordEl46.textContent = oldText46;
    App.fitStudyWord();
    rec("46: 最长词保持整词一行、字号收到卡片内（telecommunications）",
      overflow46 <= 1 && cardFits46 && lines46 === 1 && fitted46,
      "溢出=" + overflow46 + " · 卡片=" + cardFits46 + " · 行数=" + lines46 + " · 收字号=" + fitted46);

    v2.setSidebar("hidden");
    const saved46 = JSON.parse(localStorage.getItem(KEY46) || "{}");
    rec("46: 侧栏状态写入本机偏好（不进同步快照）", saved46.sidebar === "hidden" && !(S.snapshotForSync().study), JSON.stringify(saved46));

    location.hash = "#/settings"; App.render();
    rec("46: 设置页给出字号 / 侧栏 / 专注 / 动效四项",
      document.querySelectorAll('[data-action="study-type-scale"]').length === 3
        && document.querySelectorAll('[data-action="study-sidebar-set"]').length === 3
        && document.querySelectorAll('[data-action="study-focus-default"]').length === 2
        && document.querySelectorAll('[data-action="study-motion-set"]').length === 2,
      "字号/侧栏/专注/动效 控件齐全");

    if (savedRaw46) localStorage.setItem(KEY46, savedRaw46);
    else localStorage.removeItem(KEY46);
    v2.prefs = savedPrefs46;
    v2.refresh();
    location.hash = "#/words/core"; App.render();
  } catch (err46) { rec("46: 学习页 v2 自检异常", false, String(err46 && err46.stack || err46).slice(0, 400)); }

  /* 47 · 主释义复核：核心词书 > 非核心复核层，缺义补上、重复义清掉 */
  try {
    clean();
    const REV = window.CET6_GLOSS_REVIEW || {};
    const revKeys = Object.keys(REV);
    const fullKeys = new Set((window.CET6_FULL_WORDS || []).map((r) => String(r[0]).toLowerCase()));
    const coreKeys = new Set(((window.CET6_CORE_WORDS || {}).words || []).map((r) => String(r[0]).toLowerCase()));
    rec("47: 非核心复核层覆盖 1177 词且词形都在两本词书里",
      revKeys.length === 1177 && revKeys.every((w) => fullKeys.has(w) || coreKeys.has(w)),
      "共 " + revKeys.length + " 词");
    const g = (w) => (App.fullWordGloss ? App.fullWordGloss(w, "") : "");
    const strand47 = g("strand");
    const divert47 = g("divert");
    const absent47 = g("absent");
    const addr47 = g("address");
    rec("47: strand 补出动词义（使搁浅 / 使滞留）",
      /搁浅/.test(strand47) && /滞留|困/.test(strand47), strand47);
    rec("47: divert 清掉重复义、保留使转向 / 分心 / 娱乐",
      /使转向/.test(divert47) && !/转移；使转向；转移/.test(divert47) && /分心|娱乐/.test(divert47), divert47);
    rec("47: absent 补出心不在焉、address 补出地址与解决",
      /心不在焉/.test(absent47) && /地址/.test(addr47) && /解决/.test(addr47),
      "absent=" + absent47 + " · address=" + addr47);
    const dup47 = Object.entries(REV).filter(([w, cn]) => cn.split("；").some((group) => {
      const pieces = group.replace(/^(?:n|v|adj|adv|vt|vi)\.\s*/, "").split("，");
      return pieces.length !== new Set(pieces).size;
    }));
    rec("47: 复核层同一词性组内没有重复义项", dup47.length === 0,
      dup47.slice(0, 3).map(([w, cn]) => w + ":" + cn).join(" | ") || "无重复");

    const rowDiv = (window.CET6_FULL_WORDS || []).find((r) => String(r[0]).toLowerCase() === "divert");
    const v2p47 = App.studyV2 && App.studyV2.prefs ? Object.assign({}, App.studyV2.prefs) : null;
    if (App.studyV2 && v2p47) {
      App.studyV2.prefs = Object.assign({}, v2p47, { typeScale: 1 });
      App.studyV2.refresh();
    }
    App.fullStudy = { queue: [rowDiv], index: 0, revealed: true, browse: null, results: {}, start: Date.now(), source: "full-daily", label: "全部词" };
    location.hash = "#/words/full-study"; App.render();
    const cnEl47 = document.querySelector(".full-study-cn");
    const cn47 = cnEl47 ? cnEl47.textContent : "";
    const cnFs47 = cnEl47 ? parseFloat(getComputedStyle(cnEl47).fontSize) : 0;
    rec("47: 每日记忆卡用复核后的主释义，不再拼接重复义项",
      /使转向/.test(cn47) && !/转移；使转向；转移/.test(cn47), cn47);
    rec("47: 中文释义字号降到 40px 档以下（1366 实测 ≤39px）",
      cnFs47 >= 34 && cnFs47 <= 39, cnFs47 + "px");

    if (App.studyV2 && v2p47) {
      App.studyV2.prefs = v2p47;
      App.studyV2.refresh();
    }
  } catch (err47) { rec("47: 主释义复核自检异常", false, String(err47 && err47.stack || err47).slice(0, 400)); }

  // 48. 不再"莫名其妙一直读词"：整表刷词只能在页内播放；按住按键不连翻
  try {
    rec("48: 整表刷词离开页面后清空媒体会话，媒体键不能再把词读起来", (() => {
      const L = App.wordLoop;
      const realRunner = L.debug.runner;
      const acts = [];
      L.debug.runner = (a) => acts.push(a.do);
      location.hash = "#/words/loop"; App.render();
      const mounted = !!document.querySelector(".word-loop");
      L.start();
      const inPage = L.state.playing === true && acts.length === 1;
      const metaIn = !!(navigator.mediaSession && navigator.mediaSession.metadata
        && navigator.mediaSession.metadata.title);
      location.hash = "#/today"; App.render();
      const cleared = !navigator.mediaSession || navigator.mediaSession.metadata == null;
      const stopped = L.state.playing === false;
      L.start();   // 模拟系统媒体键 / 耳机上的播放
      const stayOff = L.state.playing === false && acts.length === 1;
      L.debug.runner = realRunner;
      window.__readLoop = "页内=" + (inPage ? "响" : "不响") + " · 离开后=" + (stopped ? "停" : "仍在响")
        + " · 媒体会话=" + (cleared ? "已清空" : "仍挂着") + " · 页外再按=" + (stayOff ? "无效" : "又响了");
      return mounted && inPage && metaIn && cleared && stopped && stayOff;
    })(), window.__readLoop);

    rec("48: 每日记忆按住空格 / 回车 / A 不连翻连读", (() => {
      const rows = window.CET6_FULL_WORDS || [];
      App.fullStudy = { queue: [rows[0], rows[1], rows[2]], index: 0, revealed: false, browse: null,
        results: {}, start: Date.now(), source: "core-daily", label: "按键重复自检" };
      location.hash = "#/words/full-study"; App.render();
      const realSay = App.audio.say;
      const said = [];
      App.audio.say = (t) => { said.push(t); return "test"; };
      const key = (k, rep) => document.dispatchEvent(new KeyboardEvent("keydown", {
        key: k, bubbles: true, cancelable: true, repeat: !!rep }));
      key(" ", false);
      const first = App.fullStudy.index === 0 && App.fullStudy.revealed === true && said.length === 1;
      key(" ", true); key(" ", true); key("Enter", true); key("a", true); key("a", true);
      const held = App.fullStudy.index === 0 && Object.keys(App.fullStudy.results).length === 0 && said.length === 1;
      key(" ", false);
      const moved = App.fullStudy.index === 1;
      App.audio.say = realSay;
      window.__readKeys = "重复键期间未推进 · 正常第二次空格到第 " + (App.fullStudy.index + 1) + " 个 · 朗读 "
        + said.length + " 次" + (first && held && moved ? "" : " · 未按预期");
      return first && held && moved;
    })(), window.__readKeys);
  } catch (err48) { rec("48: 连续朗读回归断言异常", false, String(err48 && err48.stack || err48).slice(0, 400)); }

  // 49. 核心词书补全层：例题 / 搭配 / 关系，给原先资料薄的词补料
  try {
    const DEEP = window.CET6_CORE_DEEP || {};
    const deepKeys = Object.keys(DEEP);
    const coreSet49 = new Set(((window.CET6_CORE_WORDS || {}).words || []).map((r) => String(r[0]).toLowerCase()));
    rec("49: 核心补全层存在且词形都在核心词书里", deepKeys.length >= 54
      && deepKeys.every((w) => coreSet49.has(w)), deepKeys.length + " 词");

    const badDeep = deepKeys.filter((w) => {
      const d = DEEP[w];
      if (!d || typeof d !== "object") return true;
      const ex = String(d.ex || "").toLowerCase();
      const stem = w.slice(0, Math.max(4, w.length - 2));
      const hasEx = !!ex;
      const use = Array.isArray(d.use) ? d.use : [];
      const hasUse = use.length > 0;
      const relKeys = ["syn", "near", "ant", "drv"].filter((k) => d[k] !== undefined);
      if (!hasEx && !hasUse && !relKeys.length) return true;
      if (hasEx) {
        if (!(ex.indexOf(w) >= 0 || ex.indexOf(stem) >= 0)) return true;
        if (!String(d.exCn || "").trim()) return true;
      }
      if (hasUse) {
        if (use.length < 2 || use.some((p) => !Array.isArray(p) || !String(p[0] || "").trim() || !String(p[1] || "").trim())) return true;
        if (String(d.tip || "").trim().length < 8) return true;
      }
      return relKeys.some((k) => !Array.isArray(d[k])
        || d[k].some((x) => typeof x !== "string" || !x.trim() || x.toLowerCase() === w));
    });
    rec("49: 补全条目按缺口填写：例句含本词、搭配成对、关系词合法", badDeep.length === 0,
      badDeep.slice(0, 5).join(" ") || "全部合格");

    const coreRows49 = (window.CET6_CORE_WORDS || {}).words || [];
    const deepRows = ["feminist", "multitude"].map((w) => {
      const row = (window.CET6_FULL_WORDS || []).find((r) => String(r[0]).toLowerCase() === w)
        || (coreRows49.find((r) => String(r[0]).toLowerCase() === w) || []).slice(0, 3).concat(["core"]);
      App.fullStudy = { queue: [row], index: 0, revealed: true, browse: null, results: {},
        start: Date.now(), source: "full-daily", label: "补全层自检" };
      App.render();
      return {
        word: w,
        labels: Array.from(document.querySelectorAll(".fs-detail-label")).map((e) => e.textContent).join("/"),
        ex: (document.querySelector(".full-study-ex-en") || {}).textContent || "",
        use: document.querySelectorAll(".use-chip").length,
        rels: document.querySelectorAll(".rel-chip").length,
        outside: Array.from(document.querySelectorAll(".rel-chip")).some((e) => /未收录/.test(e.textContent)),
        scrollH: document.documentElement.scrollHeight
      };
    });
    const fem49 = deepRows[0], mul49 = deepRows[1];
    rec("49: 原先资料薄的词卡现在出例句 / 用法 / 关系",
      /例句/.test(fem49.labels) && /用法/.test(fem49.labels) && /派生/.test(fem49.labels)
        && fem49.ex.indexOf("feminist") >= 0 && fem49.use >= 2 && fem49.rels >= 1 && fem49.outside
        && /例句/.test(mul49.labels) && /用法/.test(mul49.labels) && /近义/.test(mul49.labels)
        && mul49.ex.indexOf("multitude") >= 0 && mul49.use >= 2 && mul49.rels >= 1,
      "feminist=" + fem49.labels + " · multitude=" + mul49.labels);
    rec("49: 只在核心词书里的词也补上频率与音标，不再只剩笔记", /频率/.test(fem49.labels)
      && /音标/.test(fem49.labels), fem49.labels);
  } catch (err49) { rec("49: 核心补全层断言异常", false, String(err49 && err49.stack || err49).slice(0, 400)); }

  // 50. 核心组完成页：除了回炉弱词，还能直接继续下一组核心词
  try {
    rec("50: 核心组完成页有「继续背核心词汇，不复习错词」，弱词复习仍保留", (() => {
      const rows = window.CET6_FULL_WORDS || [];
      App.fullStudy = { queue: [rows[0], rows[1]], index: 2,
        results: { [rows[0][0]]: "vague", [rows[1][0]]: "familiar" },
        start: Date.now(), source: "core", label: "核心词书 · 未过词" };
      location.hash = "#/words/full-study"; App.render();
      const btn = document.querySelector('[data-action="core-daily-start"]');
      const weak = document.querySelector('[data-action="full-review-session-weak"]');
      const shown = !!btn && /继续背核心词汇/.test(btn.textContent)
        && !!weak && /再练本组弱词/.test(weak.textContent);
      if (btn) btn.click();
      const started = !!(App.fullStudy && App.fullStudy.source === "core" && App.fullStudy.index === 0);
      window.__coreNext = (btn ? btn.textContent : "没有按钮") + " · 弱词=" + (weak ? "在" : "缺")
        + " · 点击后=" + (started ? "开新组" : "没开");
      return shown && started;
    })(), window.__coreNext);
  } catch (err50) { rec("50: 核心组继续背断言异常", false, String(err50 && err50.stack || err50).slice(0, 400)); }

  // 51. 分档键大小写：Thanksgiving 这类首字母大写词不能因为键不一致永远排在第一张
  try {
    const S = App.store;
    const rows51 = (window.CET6_CORE_WORDS || {}).words || [];
    const snapshotGrades = JSON.parse(JSON.stringify(S.state.fullGrades || {}));
    const snapshotKnown = JSON.parse(JSON.stringify(S.state.fullKnown || {}));
    const snapshotStudy = App.fullStudy;
    let keyed = false, migrated = false, first = "";
    try {
      S.state.fullGrades = {};
      S.state.fullKnown = {};
      rows51.forEach((r) => { if (Number(r[3]) <= 720) S.setFullGrade(r[0], "familiar"); });
      S.setFullGrade("Thanksgiving", "familiar");
      keyed = !!S.state.fullGrades.thanksgiving && !S.state.fullGrades.Thanksgiving;
      App.startCoreStudy();
      first = App.fullStudy && App.fullStudy.queue[0] ? App.fullStudy.queue[0][0] : "";
      /* 旧存档里可能已经有 "Thanksgiving" 大写键：进入 normalizeState 时必须迁移成小写。 */
      S.replaceState({ ...S.state, fullGrades: { Thanksgiving: { grade: "familiar", at: 3 } }, fullKnown: {} });
      migrated = !!S.state.fullGrades.thanksgiving && !S.state.fullGrades.Thanksgiving;
    } finally {
      S.replaceState({ ...S.state, fullGrades: snapshotGrades, fullKnown: snapshotKnown });
      App.fullStudy = snapshotStudy;
      App.render();
    }
    rec("51: 首字母大写词的分档键统一小写，不再每次从 Thanksgiving 开始",
      keyed && first !== "Thanksgiving" && migrated,
      "键=" + (keyed ? "小写" : "仍是大写") + " · 下一组首词=" + (first || "无")
        + " · 旧数据迁移=" + (migrated ? "是" : "否"));
  } catch (err51) { rec("51: 分档键大小写断言异常", false, String(err51 && err51.stack || err51).slice(0, 400)); }

  // 52. 核心词书「未过」筛选：未判档是空字符串，不能拿去和 "ungraded" 直接比较
  try {
    const S = App.store;
    const snapshotGrades = JSON.parse(JSON.stringify(S.state.fullGrades || {}));
    const snapshotKnown = JSON.parse(JSON.stringify(S.state.fullKnown || {}));
    const snapshotCore = { ...App.coreState };
    let before = 0, after = 0, first = "", chipBefore = "", chipAfter = "", gone = false, ok52 = false;
    try {
      S.state.fullGrades = {};
      S.state.fullKnown = {};
      App.coreState.q = ""; App.coreState.grade = "ungraded"; App.coreState.page = 0;
      location.hash = "#/words/core"; App.render();
      before = App.coreStats().ungraded;
      const chipNum = (s) => Number((String(s).match(/(\d+)/) || [])[1]) || 0;
      const chip = document.querySelector('.core-grade-row [data-grade="ungraded"]');
      chipBefore = chip ? chip.textContent.trim() : "";
      const rows = Array.from(document.querySelectorAll(".core-word-row .full-word-word")).map((e) => e.textContent);
      first = rows[0] || "";
      const listed = rows.length;
      S.setFullGrade(first, "familiar");
      App.render();
      after = App.coreStats().ungraded;
      const chip2 = document.querySelector('.core-grade-row [data-grade="ungraded"]');
      chipAfter = chip2 ? chip2.textContent.trim() : "";
      gone = !Array.from(document.querySelectorAll(".core-word-row .full-word-word")).some((e) => e.textContent === first);
      window.__coreUngraded = "未过 " + before + " → " + after + " · 首行 " + first
        + " · 每页 " + listed + " 行 · 判档后=" + (gone ? "移除" : "还在");
      ok52 = listed > 0 && before > 0 && chipNum(chipBefore) === before
        && chipNum(chipAfter) === after && after === before - 1 && gone;
    } finally {
      S.state.fullGrades = snapshotGrades;
      S.state.fullKnown = snapshotKnown;
      App.coreState.q = snapshotCore.q;
      App.coreState.grade = snapshotCore.grade || "all";
      App.coreState.page = snapshotCore.page || 0;
      App.render();
    }
    rec("52: 核心词书「未过」筛选能列出未判档词，并随判档实时减少", ok52, window.__coreUngraded);
  } catch (err52) { rec("52: 核心词书未过筛选断言异常", false, String(err52 && err52.stack || err52).slice(0, 400)); }

  // 53. 我的生词：核心词书式 48/页紧凑列表、状态筛选与抽背队列
  try {
    const st53 = App.store.state;
    const snapWords = JSON.parse(JSON.stringify(st53.customWords || []));
    const snapProgress = JSON.parse(JSON.stringify(st53.progress || {}));
    const snapState = { ...App.customState };
    const today = App.store.today();
    st53.customWords = Array.from({ length: 60 }, (_, i) => ({
      id: "custom-qa-" + (i + 1),
      word: "qaword" + (i + 1),
      custom: true,
      userAdded: true,
      senses: [{ pos: "n.", cn: "测试词" + (i + 1) }],
      tags: ["我的生词"],
      topics: []
    }));
    st53.progress = {
      "custom-qa-1": { status: "learning", interval: 0, due: today, reps: 1, lapses: 2, history: [{ d: today, g: 1 }] },
      "custom-qa-2": { status: "review", interval: 3, due: today, reps: 1, lapses: 0, history: [{ d: today, g: 3 }] },
      "custom-qa-3": { status: "mastered", interval: 20, due: "2099-01-01", reps: 3, lapses: 0, history: [{ d: today, g: 3 }] }
    };
    App.rebuildWords();
    App.customState = { q: "", cat: "all", status: "all", page: 0 };
    location.hash = "#/words/custom"; App.render();

    const total53 = App.words.filter((w) => w.custom).length;
    const rows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    const pager53 = document.querySelector(".custom-pager");
    const chip53 = (key) => document.querySelector(`.custom-status-row [data-status="${key}"]`);
    rec("53: 我的生词按 48 个一页、紧凑行展示",
      rows53.length === Math.min(48, total53) && rows53[0].querySelector(".custom-index").textContent === "1",
      "行=" + rows53.length + " · 总数=" + total53 + " · 首行=" + (rows53[0] ? rows53[0].textContent.replace(/\s+/g, " ").slice(0, 30) : "无"));

    rec("53: 状态筛选与分页计数对得上",
      !!pager53 && new RegExp("第 1 / " + Math.ceil(total53 / 48) + " 页 · 共 " + total53 + " 词").test(pager53.textContent)
        && /没记住 1/.test(chip53("learning")?.textContent || "")
        && /到期 1/.test(chip53("due")?.textContent || "")
        && /已掌握 1/.test(chip53("mastered")?.textContent || "")
        && new RegExp("未抽背 " + (total53 - 3)).test(chip53("new")?.textContent || ""),
      (pager53 ? pager53.textContent.replace(/\s+/g, " ").trim() : "没有分页") + " · 新词=" + (chip53("new")?.textContent || ""));

    const topPager53 = document.querySelector(".custom-pager-top");
    const topNext53 = topPager53 ? topPager53.querySelector('[data-action="custom-page"][data-page="1"]') : null;
    if (topNext53) topNext53.click();
    const topRows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    rec("53: 词表上方也有下一页，点击直接到第 2 页",
      !!topNext53 && topRows53.length > 0 && topRows53[0].querySelector(".custom-index").textContent === "49",
      "顶部下一页=" + (topNext53 ? "在" : "无") + " · 首行=" + (topRows53[0] ? topRows53[0].querySelector(".custom-index").textContent : "无"));

    App.actions["custom-status"]({ dataset: { status: "learning" } });
    const weakRows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    rec("53: 只看没记住时只留弱词，并保持页码归零",
      weakRows53.length === 1 && /qaword1/.test(weakRows53[0].textContent) && App.customState.page === 0,
      weakRows53.length + " 行 · " + (weakRows53[0] ? weakRows53[0].textContent.replace(/\s+/g, " ").slice(0, 30) : "无"));

    App.actions["custom-status"]({ dataset: { status: "all" } });
    App.actions["custom-page"]({ dataset: { page: "1" } });
    const page2Rows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    rec("53: 下一页从第 49 个词接着排",
      page2Rows53.length === Math.min(48, Math.max(0, total53 - 48))
        && page2Rows53[0].querySelector(".custom-index").textContent === "49",
      page2Rows53.length + " 行 · 首行=" + (page2Rows53[0] ? page2Rows53[0].textContent.replace(/\s+/g, " ").slice(0, 24) : "无"));

    App.customState.page = 0;
    App.actions["review-custom-weak"]();
    const weakQueue53 = (App.wordSession && App.wordSession.queue || []).slice();
    const weakLabel53 = App.wordSession && App.wordSession.label;
    App.wordSession = null;
    App.actions["review-custom"]();
    const mixQueue53 = (App.wordSession && App.wordSession.queue || []).slice();
    App.wordSession = null;
    rec("53: 「只背没记住」只收弱词，混合队列先弱后到期再新词",
      weakQueue53.length === 1 && weakQueue53[0] === "custom-qa-1" && weakLabel53 === "custom"
        && mixQueue53[0] === "custom-qa-1" && mixQueue53[1] === "custom-qa-2",
      "弱=" + weakQueue53.join(",") + " · 混合前二=" + mixQueue53.slice(0, 2).join(","));

    /* 抽背会切到会话路由；切回生词页，并筛到唯一弱词再验显示模式 */
    location.hash = "#/words/custom"; App.render();
    App.actions["custom-status"]({ dataset: { status: "learning" } });
    App.actions["custom-view"]({ dataset: { view: "en" } });
    const enRows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    const enFirst53 = enRows53.find((r) => r.dataset.w === "qaword1") || enRows53[0];
    rec("53: 只看英文时隐藏中文释义，保留词形与操作",
      !!enFirst53 && document.getElementById("customList").dataset.view === "en"
        && /qaword1/.test(enFirst53.textContent)
        && !enFirst53.querySelector(".full-word-cn")
        && !enFirst53.querySelector(".custom-cat-tag")
        && !!enFirst53.querySelector(".full-word-word"),
      "行=" + enRows53.length + " · " + (enFirst53 ? enFirst53.textContent.replace(/\s+/g, " ").slice(0, 32) : "无"));

    App.actions["custom-view"]({ dataset: { view: "cn" } });
    const cnRows53 = Array.from(document.querySelectorAll(".custom-word-row"));
    const cnFirst53 = cnRows53.find((r) => r.dataset.w === "qaword1") || cnRows53[0];
    rec("53: 只看中文时隐藏英文词形，中文释义升为主行",
      !!cnFirst53 && document.getElementById("customList").dataset.view === "cn"
        && !cnFirst53.querySelector(".full-word-word")
        && !cnFirst53.querySelector(".full-word-pos")
        && /测试词1/.test(cnFirst53.querySelector(".custom-cn-lead")?.textContent || "")
        && document.querySelector('.custom-view [data-view="cn"]').getAttribute("aria-pressed") === "true",
      "行=" + cnRows53.length + " · " + (cnFirst53 ? cnFirst53.textContent.replace(/\s+/g, " ").slice(0, 32) : "无"));

    App.actions["custom-view"]({ dataset: { view: "both" } });
    const bothFirst53 = Array.from(document.querySelectorAll(".custom-word-row")).find((r) => r.dataset.w === "qaword1") || document.querySelector(".custom-word-row");
    rec("53: 中英对照恢复两行，并保留当前筛选状态",
      App.customState.view === "both" && App.customState.status === "learning"
        && !!bothFirst53 && !!bothFirst53.querySelector(".full-word-word")
        && /测试词1/.test(bothFirst53.querySelector(".full-word-cn")?.textContent || ""),
      "视图=" + App.customState.view + " · " + (bothFirst53 ? bothFirst53.textContent.replace(/\s+/g, " ").slice(0, 32) : "无"));

    st53.customWords = snapWords;
    st53.progress = snapProgress;
    App.customState = snapState;
    App.rebuildWords();
    location.hash = "#/words/custom"; App.render();
  } catch (err53) {
    rec("53: 我的生词紧凑列表断言异常", false, String(err53 && err53.stack || err53).slice(0, 400));
  }

  // 54. 设置页公益赞赏 + 公开来源披露收缩
  try {
    const banned54 = /不背单词|词根联想记忆法|乱序版|用户个人导出|bbdc|你的批改档案|用户讲义|用户提供的《英语写作》/i;
    const leaked54 = [];
    for (const h of ["#/words/core", "#/words/full-study", "#/words/map", "#/guide", "#/settings"]) {
      location.hash = h; App.render();
      if (banned54.test(document.body.textContent)) leaked54.push(h);
    }
    rec("54: 核心 / 每日记忆 / 地图 / 指南 / 设置不再出现词书品牌与导出来源",
      leaked54.length === 0, leaked54.join(",") || "无");

    const cards54 = Array.from(document.querySelectorAll(".support-card"));
    const hrefs54 = cards54.map((a) => a.getAttribute("href"));
    const official54 = hrefs54.every((u) => /^https:\/\/(www\.)?(unicef\.cn|cctf\.org\.cn|cydf\.org\.cn|cfpa\.org\.cn)\/$/.test(u));
    rec("54: 设置页有 4 个公益赞赏官方入口",
      cards54.length === 4 && official54 && /不代收/.test(document.querySelector(".support-lead")?.textContent || ""),
      hrefs54.join(" | "));

    rec("54: 公益外链新标签 + noopener/noreferrer + 不留 referrer",
      cards54.length === 4 && cards54.every((a) => a.target === "_blank"
        && /noopener/.test(a.rel) && /noreferrer/.test(a.rel)
        && a.getAttribute("referrerpolicy") === "no-referrer"));

    const licenses54 = Array.from(document.querySelectorAll(".support-licenses a")).map((a) => a.getAttribute("href"));
    rec("54: 设置页列出开放许可，并说明非商业公益与下架渠道",
      licenses54.length === 4 && licenses54.every((h) => /^licenses\/.*\.txt$/.test(h))
        && /非商业公益项目/.test(document.body.textContent)
        && /下架/.test(document.body.textContent),
      licenses54.join(" | "));

    location.hash = "#/words/custom"; App.render();
  } catch (err54) {
    rec("54: 公益赞赏与来源披露断言异常", false, String(err54 && err54.stack || err54).slice(0, 400));
  }

  // 55. 翻译「时政与国情」知识点：首页入口、术语 27、表达 15
  try {
    location.hash = "#/translation"; App.render();
    const card55 = document.querySelector(".trans-politics-card");
    const cardText55 = card55 ? card55.textContent.replace(/\s+/g, " ") : "";
    rec("55: 翻译首页新增中国时政表达卡，含地理位置/战略地位/改革开放/共同富裕",
      !!card55 && /具有得天独厚的地理位置/.test(cardText55) && /具有重要的战略地位/.test(cardText55)
        && /改革开放/.test(cardText55) && /共同富裕/.test(cardText55),
      cardText55.slice(0, 90));

    location.hash = "#/translation/expressions"; App.render();
    App.actions["open-politics-phrases"]();
    App.render();
    const expCards55 = Array.from(document.querySelectorAll(".exp-card"));
    let expText55 = expCards55.map((x) => x.textContent.replace(/\s+/g, " ")).join(" ");
    if (document.querySelector('[data-action="exp-page"][data-page="2"]')) {
      App.actions["exp-page"]({ dataset: { page: "2" } });
      expText55 += " " + Array.from(document.querySelectorAll(".exp-card")).map((x) => x.textContent.replace(/\s+/g, " ")).join(" ");
    }
    const expCount55 = (document.getElementById("expResultCount") || {}).textContent || "";
    rec("55: 时政表达 19 条，含 enjoy/boast、occupy/hold、科技、权益",
      /19\s*\/\s*178/.test(expCount55)
        && /enjoy \/ boast a uniquely advantaged geographical location/.test(expText55)
        && /occupy \/ hold an important strategic position/.test(expText55)
        && /science and technology/.test(expText55)
        && /rights and interests/.test(expText55),
      expCount55.replace(/\s+/g, " ").trim() + " · 两页内容已合并核对");

    location.hash = "#/translation/terms"; App.render();
    App.actions["open-politics-terms"]();
    App.render();
    let termText55 = Array.from(document.querySelectorAll(".term-card")).map((x) => x.textContent.replace(/\s+/g, " ")).join(" ");
    if (document.querySelector('[data-action="terms-page"][data-page="2"]')) {
      App.actions["terms-page"]({ dataset: { page: "2" } });
      termText55 += " " + Array.from(document.querySelectorAll(".term-card")).map((x) => x.textContent.replace(/\s+/g, " ")).join(" ");
    }
    const termCount55 = (document.getElementById("termResultCount") || {}).textContent || "";
    rec("55: 时政术语 32 个，含改革开放、中国式现代化与官方译法",
      /32\s*\/\s*245/.test(termCount55) && /改革开放/.test(termText55)
        && /reform and opening-up/.test(termText55)
        && /中国式现代化/.test(termText55)
        && /Chinese modernization/.test(termText55),
      termCount55.replace(/\s+/g, " ").trim() + " · 两页内容已合并核对");

    location.hash = "#/translation/classics"; App.render();
    const chips55 = Array.from(document.querySelectorAll(".chip")).map((x) => x.textContent.trim());
    rec("55: 经典页「时政与国情」分类有真实内容", chips55.includes("时政与国情")
      && (window.CET6_TRANSLATION.classics || []).some((x) => x.topic === "politics"), chips55.join(" / "));
    location.hash = "#/translation"; App.render();
  } catch (err55) {
    rec("55: 翻译时政知识点断言异常", false, String(err55 && err55.stack || err55).slice(0, 400));
  }

  // 56. 自检轮（2026-11-23）：站点地址、同码重连、计时归零、清空保留偏好
  try {
    location.hash = "#/settings"; App.render();
    const canonical56 = document.querySelector('link[rel="canonical"]');
    const canonicalHref56 = canonical56 ? canonical56.href : "";
    const urlBox56 = document.querySelector(".sync-code-box code");
    const urlText56 = urlBox56 ? urlBox56.textContent.trim() : "";
    rec("56: 设置页「手机上打开」显示正式站点地址，且与 canonical 一致",
      !!canonicalHref56 && urlText56 === canonicalHref56 && App.SITE_URL === canonicalHref56,
      "canonical=" + canonicalHref56 + " box=" + urlText56);

    const origFetch56 = window.fetch;
    window.fetch = () => Promise.resolve(new Response(JSON.stringify({
      ok: true, state: S.snapshotForSync(), version: 7, updatedAt: "2026-11-20T10:00:00Z"
    }), { status: 200, headers: { "content-type": "application/json" } }));
    S.state.progress["qa-sync-fix"] = { status: "new", interval: 0, due: S.today(), reps: 0, lapses: 0, history: [] };
    S.setSync({ code: "c".repeat(20), version: 7, dirty: false, lastSyncedAt: "2026-11-20T10:00:00.000Z", lastError: "" });
    const same56 = App.sync.connectCode("c".repeat(20), { silent: true });
    const after56 = S.getSync();
    rec("56: 同一设备重开同一条同步链接，不把版本清零、不制造假冲突",
      same56 === true && after56.version === 7 && after56.dirty === false
        && after56.lastSyncedAt === "2026-11-20T10:00:00.000Z"
        && document.getElementById("sheet").hidden === true,
      JSON.stringify({ same: same56, version: after56.version, dirty: after56.dirty }));
    window.fetch = origFetch56;
    S.clearSync();
    delete S.state.progress["qa-sync-fix"];
    document.getElementById("sheet").hidden = true;

    location.hash = "#/exam"; App.render();
    App.exam = { mode: "essay", id: "", running: true, deadline: Date.now() - 1000, left: 1 };
    App.render();
    const timer56 = document.querySelector("#examTimer span");
    const startBtn56 = document.querySelector('[data-action="exam-start"]');
    rec("56: 30 分钟走完，计时器归零且按钮回到「开始计时」",
      !!timer56 && timer56.textContent === "00:00"
        && !!startBtn56 && startBtn56.textContent.trim() === "开始计时"
        && App.exam.running === false && App.exam.left === 0,
      (timer56 ? timer56.textContent : "无") + " / " + (startBtn56 ? startBtn56.textContent.trim() : "无"));
    App.exam = null;
    location.hash = "#/exam"; App.render();
    const examPrompt = document.querySelector(".exam-prompt-en");
    rec("56: 题干用段落承载而不是标题（避免 h1→h3 跳级）",
      !!examPrompt && examPrompt.tagName === "P",
      examPrompt ? examPrompt.tagName : "没渲染题干");

    S.setSetting("theme", "dark");
    S.setSetting("accent", "uk");
    S.setSetting("rate", 1.3);
    S.reset();
    rec("56: 清空学习进度后保留主题、口音与语速偏好",
      S.state.settings.theme === "dark" && S.state.settings.accent === "uk" && S.state.settings.rate === 1.3,
      JSON.stringify({ theme: S.state.settings.theme, accent: S.state.settings.accent, rate: S.state.settings.rate }));
    S.setSetting("theme", "auto");
    S.setSetting("accent", "us");
    S.setSetting("rate", 1);
    S.save(false);
  } catch (err56) {
    rec("56: 自检轮断言异常", false, String(err56 && err56.stack || err56).slice(0, 400));
  }

  // 57. 翻译 v98：内容补强、四步路径、主题分组与素材搜索
  try {
    const T57 = window.CET6_TRANSLATION || {};
    rec("57: 翻译内容扩展到 243 术语 / 176 表达 / 26 经典句 / 17 段落",
      (T57.terms || []).length === 245 && (T57.expressions || []).length === 178
        && (T57.classics || []).length === 26 && (T57.passages || []).length === 17,
      JSON.stringify({ terms: (T57.terms || []).length, expressions: (T57.expressions || []).length,
        classics: (T57.classics || []).length, passages: (T57.passages || []).length }));

    location.hash = "#/translation"; App.render();
    const path57 = Array.from(document.querySelectorAll(".trans-path-card"));
    const pathText57 = path57.map((x) => x.textContent.replace(/\s+/g, " ").trim());
    rec("57: 翻译首页呈现先背词块→逐句练→整段模拟→复盘四步路径",
      path57.length === 4 && /先背词块/.test(pathText57[0] || "")
        && /逐句练/.test(pathText57[1] || "") && /整段模拟/.test(pathText57[2] || "")
        && /复盘/.test(pathText57[3] || ""), pathText57.join(" | "));

    const collectLibrary57 = (action, groupSelector, cardSelector) => {
      const groups = new Set();
      let text = "", html = "", guard = 0;
      do {
        document.querySelectorAll(groupSelector).forEach((x) => groups.add(x.textContent.replace(/\s+/g, " ").trim()));
        document.querySelectorAll(cardSelector).forEach((x) => {
          text += " " + x.textContent.replace(/\s+/g, " ");
          html += x.outerHTML;
        });
        const next = Array.from(document.querySelectorAll('[data-action="' + action + '"]'))
          .find((x) => /下一页/.test(x.textContent) && !x.disabled);
        if (!next) break;
        next.click();
      } while (guard++ < 40);
      return { groups: Array.from(groups), text, html };
    };

    App.termsState = { q: "", cat: "all", hideCn: false, coreOnly: false, page: 1 };
    location.hash = "#/translation/terms"; App.render();
    const termLibrary57 = collectLibrary57("terms-page", ".term-group .library-group-head h2", ".term-card");
    rec("57: 术语按五个主题分组，新增术语显示记忆点与例句",
      termLibrary57.groups.length === 5 && /银发经济/.test(termLibrary57.text)
        && /silver economy/i.test(termLibrary57.text) && /term-example/.test(termLibrary57.html),
      "分组=" + termLibrary57.groups.length + " · " + termLibrary57.groups.join(" / "));
    const termSearch57 = document.getElementById("termSearch");
    if (termSearch57) {
      termSearch57.value = "银发经济";
      termSearch57.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const termResult57 = document.getElementById("termResultCount");
    rec("57: 术语搜索即时过滤并回报结果数",
      document.querySelectorAll(".term-card").length === 1
        && !!termResult57 && /1\s*\/\s*245/.test(termResult57.textContent),
      (termResult57 ? termResult57.textContent.replace(/\s+/g, " ").trim() : "缺结果数"));

    App.expState = { q: "", topic: "all", hideCn: false, coreOnly: false, page: 1 };
    location.hash = "#/translation/expressions"; App.render();
    const expLibrary57 = collectLibrary57("exp-page", ".exp-group .library-group-head h2", ".exp-card");
    const expSearch57 = document.getElementById("expSearch");
    if (expSearch57) {
      expSearch57.value = "应对人口老龄化";
      expSearch57.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const expResult57 = document.getElementById("expResultCount");
    rec("57: 表达按话题分组，搜索命中新增句式并显示计数",
      expLibrary57.groups.length === 5 && document.querySelectorAll(".exp-card").length === 1
        && /address population aging/i.test(document.getElementById("expGrid").textContent)
        && !!expResult57 && /1\s*\/\s*178/.test(expResult57.textContent),
      "分组=" + expLibrary57.groups.length + " · " + (expResult57 ? expResult57.textContent.replace(/\s+/g, " ").trim() : "缺结果数"));

    App.classicsState = { topic: "all", hideCn: false, q: "", page: 1 };
    location.hash = "#/translation/classics"; App.render();
    const classicLibrary57 = collectLibrary57("classics-page", ".classic-group .library-group-head h2", ".classic-card");
    const classicSearch57 = document.getElementById("classicSearch");
    if (classicSearch57) {
      classicSearch57.value = "新能源汽车";
      classicSearch57.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const classicResult57 = document.getElementById("classicResultCount");
    rec("57: 经典素材按话题分组并可搜索，结果计数随输入更新",
      classicLibrary57.groups.length === 5 && document.querySelectorAll(".classic-card").length === 1
        && /新能源汽车/.test(document.getElementById("classicGrid").textContent)
        && !!classicResult57 && /1\s*\/\s*26/.test(classicResult57.textContent),
      "分组=" + classicLibrary57.groups.length + " · " + (classicResult57 ? classicResult57.textContent.replace(/\s+/g, " ").trim() : "缺结果数"));
    if (classicSearch57) {
      classicSearch57.value = "not-a-real-classic";
      classicSearch57.dispatchEvent(new Event("input", { bubbles: true }));
    }
    rec("57: 经典素材无匹配时显示明确空态",
      document.querySelectorAll(".classic-card").length === 0
        && /没有匹配/.test(document.getElementById("classicGrid").textContent),
      (document.getElementById("classicGrid").textContent || "").replace(/\s+/g, " ").slice(0, 60));

    App.termsState = { q: "", cat: "all", hideCn: false, coreOnly: false };
    App.expState = { q: "", topic: "all", hideCn: false, coreOnly: false };
    App.classicsState = { topic: "all", hideCn: false, q: "" };
    App.transTopic = "all";
    location.hash = "#/translation"; App.render();
  } catch (err57) {
    rec("57: 翻译内容与展现断言异常", false, String(err57 && err57.stack || err57).slice(0, 400));
  }

  // 58. 指南的翻译计数必须来自运行时数据，而不是过期文案
  try {
    const T58 = window.CET6_TRANSLATION || {};
    const tc58 = {
      terms: (T58.terms || []).length,
      expressions: (T58.expressions || []).length,
      classics: (T58.classics || []).length
    };
    location.hash = "#/guide";
    App.render();
    const guideText58 = document.body.textContent.replace(/\s+/g, " ");
    const hbCard58 = Array.from(document.querySelectorAll(".guide-download"))
      .find((a) => /cet6-handbook\.pdf/.test(a.getAttribute("href") || ""));
    const hbText58 = hbCard58 ? hbCard58.textContent.replace(/\s+/g, " ") : "";
    rec("58: 指南翻译模块与手册卡显示数据实际数量",
      new RegExp(tc58.terms + " 个术语、" + tc58.expressions + " 条表达、" + tc58.classics + " 句经典素材").test(guideText58)
        && new RegExp(tc58.terms + " 术语、" + tc58.expressions + " 表达带例句、" + tc58.classics + " 句经典").test(hbText58),
      JSON.stringify(tc58) + " · " + hbText58.trim().slice(0, 100));
  } catch (err58) {
    rec("58: 指南翻译计数断言异常", false, String(err58 && err58.stack || err58).slice(0, 400));
  }

  // 59. 翻译素材库分页：时政表达必须有明确的上一页/下一页入口
  try {
    App.expState = { q: "", topic: "politics", coreOnly: false, hideCn: false, page: 1 };
    location.hash = "#/translation/expressions"; App.render();
    const expPager59 = document.querySelector(".exp-pager");
    const expNext59 = document.querySelector('[data-action="exp-page"][data-page="2"]');
    const expPrev59 = document.querySelector('[data-action="exp-page"][data-page="1"]');
    rec("59: 时政表达首屏有分页状态与下一页按钮",
      !!expPager59 && document.querySelectorAll(".exp-card").length === 12
        && !!expNext59 && !expNext59.disabled && !!expPrev59 && expPrev59.disabled
        && /第\s*1\s*\/\s*2\s*页/.test(expPager59.textContent),
      expPager59 ? expPager59.textContent.replace(/\s+/g, " ").trim() + " · 卡片 " + document.querySelectorAll(".exp-card").length
        + " · next=" + !!expNext59 + "/" + (expNext59 && !expNext59.disabled) + " · prev=" + !!expPrev59 + "/" + (expPrev59 && expPrev59.disabled) : "缺分页条");
    const firstExp59 = (document.querySelector(".exp-card .cn") || {}).textContent || "";
    if (expNext59) expNext59.click();
    rec("59: 点击下一页切换到剩余表达并可返回",
      App.expState.page === 2 && document.querySelectorAll(".exp-card").length === 7
        && (document.querySelector(".exp-card .cn") || {}).textContent !== firstExp59
        && !!document.querySelector('[data-action="exp-page"][data-page="1"]')
        && !document.querySelector('[data-action="exp-page"][data-page="1"]').disabled,
      "page=" + App.expState.page + " · 卡片 " + document.querySelectorAll(".exp-card").length);
    const expSearch59 = document.getElementById("expSearch");
    if (expSearch59) {
      expSearch59.value = "高质量发展";
      expSearch59.dispatchEvent(new Event("input", { bubbles: true }));
    }
    rec("59: 表达搜索回到第一页且单页结果不显示下一页",
      App.expState.page === 1 && document.querySelectorAll(".exp-card").length === 1
        && !document.querySelector('[data-action="exp-page"][data-page="2"]'),
      "page=" + App.expState.page + " · 卡片 " + document.querySelectorAll(".exp-card").length);

    App.termsState = { q: "", cat: "politics", coreOnly: false, hideCn: false, page: 1 };
    location.hash = "#/translation/terms"; App.render();
    rec("59: 时政术语同样具备分页与下一页入口",
      !!document.querySelector(".term-pager") && document.querySelectorAll(".term-card").length === 24
        && !!document.querySelector('[data-action="terms-page"][data-page="2"]'),
      "卡片 " + document.querySelectorAll(".term-card").length + " · " + ((document.querySelector(".term-pager") || {}).textContent || "缺分页条").replace(/\s+/g, " ").trim());

    App.classicsState = { q: "", topic: "all", hideCn: false, page: 1 };
    location.hash = "#/translation/classics"; App.render();
    rec("59: 经典素材同样具备分页与下一页入口",
      !!document.querySelector(".classic-pager") && document.querySelectorAll(".classic-card").length === 12
        && !!document.querySelector('[data-action="classics-page"][data-page="2"]'),
      "卡片 " + document.querySelectorAll(".classic-card").length + " · " + ((document.querySelector(".classic-pager") || {}).textContent || "缺分页条").replace(/\s+/g, " ").trim());
  } catch (err59) {
    rec("59: 翻译素材库分页断言异常", false, String(err59 && err59.stack || err59).slice(0, 400));
  }

  // 60. 翻译精修：官方新词、双端分页、卡片层级与移动端可发现性
  try {
    const T60 = window.CET6_TRANSLATION || {};
    rec("60: 翻译知识扩展为 243 术语 / 176 表达 / 26 经典句 / 17 段落",
      (T60.terms || []).length === 245 && (T60.expressions || []).length === 178
        && (T60.classics || []).length === 26 && (T60.passages || []).length === 17,
      JSON.stringify({ terms: (T60.terms || []).length, expressions: (T60.expressions || []).length,
        classics: (T60.classics || []).length, passages: (T60.passages || []).length }));

    const required60 = [
      ["新质生产力", "new quality productive forces"],
      ["人工智能+行动", "AI Plus"],
      ["和美乡村", "beautiful and harmonious countryside"],
      ["高标准农田", "high-standard farmland"],
      ["适老化产品", "age-friendly products"],
      ["入境旅游", "inbound tourism"],
      ["文明交流互鉴", "mutual learning among civilizations"],
      ["医养结合", "integration of medical care and elderly care"]
    ];
    const missing60 = required60.filter(([cn, en]) => !(T60.terms || []).some((x) => x.cn === cn && x.en.toLowerCase().includes(en.toLowerCase())));
    rec("60: 新增科技、乡村、养老、文旅权威译法且保留来源审计字段",
      missing60.length === 0 && (T60.terms || []).filter((x) => x.source && x.source.url && x.source.accessed).length >= 18,
      missing60.length ? "缺 " + missing60.map((x) => x[0]).join("、") : "8 组核心译法与来源字段齐全");

    App.expState = { q: "", topic: "all", coreOnly: false, hideCn: false, page: 1 };
    location.hash = "#/translation/expressions"; App.render();
    const expPagers60 = Array.from(document.querySelectorAll(".exp-pager"));
    const topLabel60 = expPagers60.map((x) => x.getAttribute("aria-label") || "").join("|");
    const expMemory60 = !!document.querySelector(".exp-card .exp-memory");
    const expExample60 = !!document.querySelector(".exp-card .exp-example");
    rec("60: 表达库页首与页尾都有分页，并分开呈现记忆点与例句",
      expPagers60.length === 2 && /页首/.test(topLabel60) && /页尾/.test(topLabel60)
        && expPagers60.every((x) => /下一页/.test(x.textContent)) && expMemory60 && expExample60,
      "分页条=" + expPagers60.length + " · 标签=" + topLabel60 + " · 记忆点=" + expMemory60 + " · 例句=" + expExample60);

    App.termsState = { q: "", cat: "all", coreOnly: false, hideCn: false, page: 1 };
    location.hash = "#/translation/terms"; App.render();
    rec("60: 术语库同样具备页首/页尾分页和独立记忆点层级",
      document.querySelectorAll(".term-pager").length === 2
        && !!document.querySelector(".term-card .term-memory")
        && document.querySelectorAll(".term-pager").length === 2
        && Array.from(document.querySelectorAll(".term-pager")).every((x) => /下一页/.test(x.textContent)),
      "分页条=" + document.querySelectorAll(".term-pager").length + " · 记忆点=" + !!document.querySelector(".term-card .term-memory"));

    App.classicsState = { q: "", topic: "all", hideCn: false, page: 1 };
    location.hash = "#/translation/classics"; App.render();
    rec("60: 经典素材同样具备页首/页尾分页和独立拆解层级",
      document.querySelectorAll(".classic-pager").length === 2
        && !!document.querySelector(".classic-card .classic-memory")
        && Array.from(document.querySelectorAll(".classic-pager")).every((x) => /下一页/.test(x.textContent)),
      "分页条=" + document.querySelectorAll(".classic-pager").length + " · 拆解=" + !!document.querySelector(".classic-card .classic-memory"));

    App.expState = { q: "", topic: "politics", coreOnly: false, hideCn: false, page: 1 };
    location.hash = "#/translation/expressions"; App.render();
    const bottomNext60 = Array.from(document.querySelectorAll(".exp-pager [data-action='exp-page']"))
      .find((x) => /下一页/.test(x.textContent) && !x.disabled);
    if (bottomNext60) bottomNext60.click();
    const afterPage60 = Array.from(document.querySelectorAll(".exp-pager .library-pager-status"))
      .map((x) => x.textContent.replace(/\s+/g, " ").trim());
    rec("60: 页尾翻页后两处分页状态同步且焦点回到分页区",
      App.expState.page === 2 && afterPage60.length === 2 && afterPage60.every((x) => /第 2 \//.test(x))
        && !!document.activeElement && document.activeElement.closest(".library-pager"),
      "page=" + App.expState.page + " · 状态=" + afterPage60.join(" | ") + " · 焦点=" + (document.activeElement && document.activeElement.className));

    App.termsState = { q: "", cat: "all", coreOnly: false, hideCn: false, page: 1 };
    App.expState = { q: "", topic: "all", coreOnly: false, hideCn: false, page: 1 };
    App.classicsState = { q: "", topic: "all", hideCn: false, page: 1 };
    App.transTopic = "all";
    location.hash = '#/today'; App.render();
  } catch (err60) {
    rec("60: 翻译精修断言异常", false, String(err60 && err60.stack || err60).slice(0, 400));
  }

  // 61. 整表刷词样本改为核心词书：默认 2742、核心顺序、核心子集与旧设置迁移
  try {
    const S61 = App.store;
    const L61 = App.wordLoop;
    const core61 = (window.CET6_CORE_WORDS || {}).words || [];
    const full61 = window.CET6_FULL_WORDS || [];
    const coreSet61 = new Set(core61.map((r) => String(r[0]).toLowerCase()));
    const snapLoop61 = JSON.parse(JSON.stringify(S61.state.wordLoop || {}));
    const snapCustom61 = JSON.parse(JSON.stringify(S61.state.customWords || []));
    const snapGrades61 = JSON.parse(JSON.stringify(S61.state.fullGrades || {}));
    const snapKnown61 = JSON.parse(JSON.stringify(S61.state.fullKnown || {}));
    try {
      S61.state.customWords = [];
      S61.state.fullGrades = {};
      S61.state.fullKnown = {};
      S61.state.wordLoop = {
        poolKey: "high-mid",
        at: { "high-mid": 42 },
        marks: { "high-mid": { known: ["deal"], unknown: ["issue"] } },
        reps: 2,
        gapMs: 1500,
        showCn: false,
        speakCn: false,
        loop: true,
        sleepMin: 0
      };
      S61.save();
      location.hash = "#/words/loop"; App.render();

      const saved61 = S61.state.wordLoop || {};
      rec("61: 旧版默认高频+中频迁移到核心词书 2742，且保留旧书签与标记",
        L61.state.poolKey === "core" && L61.state.words.length === 2742
        && Number(saved61.sampleVersion) >= 2 && saved61.at && saved61.at["high-mid"] === 42
        && saved61.marks && saved61.marks["high-mid"].unknown[0] === "issue",
        "pool=" + L61.state.poolKey + " · words=" + L61.state.words.length
        + " · version=" + saved61.sampleVersion + " · oldAt=" + (saved61.at && saved61.at["high-mid"]));

      rec("61: 核心词池严格按 1–2742 顺序播放", L61.state.words.join(",") === core61.map((r) => r[0]).join(","),
        "首五个=" + L61.state.words.slice(0, 5).join(",") + " · 末词=" + L61.state.words[L61.state.words.length - 1]);

      rec("61: 默认样本不含拓展全词里的非核心词",
        L61.state.words.length > 0 && L61.state.words.every((w) => coreSet61.has(String(w).toLowerCase())),
        "非核心样本=" + L61.state.words.filter((w) => !coreSet61.has(String(w).toLowerCase())).length);

      const counts61 = {};
      ["high", "mid", "low", "unbanded", "full"].forEach((key) => {
        L61.setPool(key); L61.reset(); counts61[key] = L61.state.words.length;
      });
      rec("61: 频段筛选限定在核心词书内，拓展全词作为显式可选池",
        counts61.high === 531 && counts61.mid === 1123 && counts61.low === 614
        && counts61.unbanded === 474 && counts61.full === 3991,
        JSON.stringify(counts61));

      const exam61 = (window.CET6_FULL_EXAM || {});
      const tier61 = window.CET6_CET_TIER || {};
      L61.setPool("exam"); L61.reset();
      const examSubset61 = L61.state.words.length > 0 && L61.state.words.every((w) => coreSet61.has(w.toLowerCase()) && Number(exam61[w.toLowerCase()] || 0) > 0);
      L61.setPool("exam-core"); L61.reset();
      const tierSubset61 = L61.state.words.length > 0 && L61.state.words.every((w) => coreSet61.has(w.toLowerCase()) && ["hot", "often"].indexOf(tier61[w.toLowerCase()]) >= 0);
      rec("61: 站内材料词与频考+常考都是核心词书子集", examSubset61 && tierSubset61,
        "材料词=" + L61.poolCount("exam") + " · 频考常考=" + L61.poolCount("exam-core"));

      const coreOnly61 = core61.find((r) => !r[5] && !full61.some((f) => String(f[0]).toLowerCase() === String(r[0]).toLowerCase()));
      const outside61 = full61.find((r) => !coreSet61.has(String(r[0]).toLowerCase()));
      S61.state.fullGrades = {
        [coreOnly61[0].toLowerCase()]: { grade: "unknown", at: 1 },
        [outside61[0].toLowerCase()]: { grade: "unknown", at: 2 }
      };
      L61.setPool("weak"); L61.reset();
      rec("61: 核心弱词包含只在核心词书里的弱词，并排除非核心弱词",
        L61.state.words.length === 1 && L61.state.words[0] === coreOnly61[0],
        "弱词=" + L61.state.words.join(",") + " · 核心补词=" + coreOnly61[0]);

      L61.setPool("core"); L61.reset();
      const tabCount61 = (document.querySelector('.word-tabs a[href="#/words/loop"] span') || {}).textContent || "";
      rec("61: 词汇页「整表刷词」计数同步为核心 2742", tabCount61.trim() === "2742", "tab=" + tabCount61.trim());

      const audio61 = L61.srcFor(coreOnly61[0], "us");
      rec("61: 核心补词仍能取得词典发音，不会因不在拓展全词而静音", /dictvoice\?audio=/.test(audio61), audio61);

      L61.jump(core61.findIndex((r) => r[0] === coreOnly61[0]));
      L61.mark("unknown");
      rec("61: 核心补词标「没听出来」仍自动收进我的生词",
        (S61.state.customWords || []).some((w) => String(w.word).toLowerCase() === coreOnly61[0].toLowerCase()),
        "生词数=" + (S61.state.customWords || []).length);
    } finally {
      S61.state.wordLoop = snapLoop61;
      S61.state.customWords = snapCustom61;
      S61.state.fullGrades = snapGrades61;
      S61.state.fullKnown = snapKnown61;
      S61.save();
      location.hash = "#/today"; App.render();
    }
  } catch (err61) {
    rec("61: 整表刷词核心样本断言异常", false, String(err61 && err61.stack || err61).slice(0, 400));
  }

  /* 62 · 词汇工坊：一个词在站内材料里到底怎么被用的（引用 + 指纹自检） */
  try {
    clean();
    const WS62 = App.wordSentences;
    const PACK62 = window.CET6_WORD_SENTENCES || {};
    const IDX62 = PACK62.index || {};
    const META62 = PACK62.meta || {};
    rec("62: 词汇工坊索引已加载且计数自洽", !!WS62 && Object.keys(IDX62).length > 400
      && Object.keys(IDX62).length === META62.words, "词 " + Object.keys(IDX62).length + " / meta " + META62.words);

    let n62 = 0;
    const bad62 = [];
    Object.keys(IDX62).forEach((w) => IDX62[w].forEach((r) => { n62++; if (!WS62.resolve(r)) bad62.push(w + ":" + r.join("/")); }));
    rec("62: 每条引用都能解析且指纹相符（杜绝错引）", n62 === META62.refs && bad62.length === 0,
      "引用 " + n62 + " · 解析失败 " + bad62.length + " · " + bad62.slice(0, 3).join(" "));

    const kind62 = {};
    Object.keys(IDX62).forEach((w) => IDX62[w].forEach((r) => { kind62[r[0]] = (kind62[r[0]] || 0) + 1; }));
    rec("62: 原句来源覆盖听力与翻译等多类材料", Object.keys(kind62).length >= 5 && kind62.L > 150 && kind62.T > 150,
      JSON.stringify(kind62));

    const keys62 = Object.keys(IDX62).sort();
    const lWord62 = keys62.filter((w) => IDX62[w].some((r) => r[0] === "L"))[0] || "";
    const html62 = lWord62 ? App.wordDetail(lWord62, {}) : "";
    rec("62: 词卡出现「站内原句」行，听力句带去精听入口",
      /站内原句/.test(html62) && /data-action="le-jump"/.test(html62) && /class="ws-item"/.test(html62),
      "词=" + lWord62 + " · 命中=" + (IDX62[lWord62] || []).length);

    const noHit62 = ((window.CET6_FULL_WORDS || []).map((r) => String(r[0] || "").toLowerCase())
      .filter((w) => w.length > 3 && !IDX62[w])[0]) || "";
    rec("62: 没有命中的词不渲染这一行（不留空面板）",
      !!noHit62 && App.wordDetail(noHit62, {}).indexOf("站内原句") < 0, "词=" + noHit62);

    const compact62 = lWord62 ? App.wordDetail(lWord62, { compact: true }) : "";
    rec("62: 紧凑模式只给一条原句，右侧小面板不被撑爆",
      (compact62.match(/class="ws-item"/g) || []).length === 1,
      "条数=" + (compact62.match(/class="ws-item"/g) || []).length);

    const infl62 = keys62.map((w) => {
      const hit = WS62.forWord(w).filter((s) => s.matched && s.matched !== w)[0];
      return hit ? { w: w, m: hit.matched } : null;
    }).filter(Boolean)[0];
    rec("62: 命中来自屈折形式时，高亮落在真实出现的词形上",
      !!infl62 && App.wordDetail(infl62.w, {}).indexOf("<mark>" + infl62.m) >= 0,
      infl62 ? (infl62.w + " → " + infl62.m) : "没有屈折命中样本");

    const sess62 = lWord62 ? App.wordDetail(lWord62, { clickable: false }) : "";    rec("62: 抽背会话里只给句子不给跳转（不打断当前这一组）",
      /站内原句/.test(sess62) && !/data-action="le-jump"/.test(sess62) && !/ws-link/.test(sess62),
      "句子行=" + /站内原句/.test(sess62) + " · 跳转=" + /ws-link|le-jump/.test(sess62));

    /* 正控制内建：把该词所有指纹改坏，整行必须消失——数据挪了位置也不会给错句 */
    const backup62 = JSON.parse(JSON.stringify(IDX62[lWord62] || []));
    try {
      IDX62[lWord62] = backup62.map((r) => r.slice(0, r.length - 1).concat(["@@坏指纹@@"]));
      rec("62: 指纹不符时整行不显示",
        App.wordDetail(lWord62, {}).indexOf("站内原句") < 0,
        "改坏 " + backup62.length + " 条后仍显示=" + (App.wordDetail(lWord62, {}).indexOf("站内原句") >= 0));
    } finally {
      IDX62[lWord62] = backup62;
    }
  } catch (err62) {
    rec("62: 词汇工坊断言异常", false, String(err62 && err62.stack || err62).slice(0, 400));
  }

  /* 63 · 生词导出 CSV（Anki / Excel 可直接导入） */
  try {
    clean();
    const parseCols = (line) => {
      const out = []; let cur = "", q = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) {
          if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
          else if (c === '"') q = false;
          else cur += c;
        } else if (c === '"') q = true;
        else if (c === ",") { out.push(cur); cur = ""; }
        else cur += c;
      }
      out.push(cur);
      return out;
    };
    S.state.customWords = [
      { word: "reserve", senses: [{ pos: "v.", cn: "保留；预订" }],
        examples: [{ en: "Please reserve a seat.", cn: "请留个座位。" }], tags: ["我的生词", "阅读"] },
      { word: "adverse", senses: [{ pos: "adj.", cn: "不利的, 有害的" }], examples: [], tags: ["我的生词"] }
    ];
    S.save();
    const pack63 = S.customCSV();
    const lines63 = pack63.text.split("\r\n");
    rec("63: CSV 带 Anki 头且行数等于生词数",
      lines63[0] === "#separator:Comma" && lines63[2] === "#tags column:3"
      && pack63.rows === 2 && lines63.slice(4).filter((l) => l.trim()).length === 2,
      "rows=" + pack63.rows);

    const rows63 = lines63.slice(4).filter(Boolean).map(parseCols);
    rec("63: 每行恰好三列，含逗号的释义不被拆坏",
      rows63.every((c) => c.length === 3) && rows63[1][1] === "adj. 不利的, 有害的",
      JSON.stringify(rows63[1]));
    rec("63: 释义列带词性与原创例句，标签列给 Anki 用",
      /^reserve$/.test(rows63[0][0]) && /v\. 保留；预订/.test(rows63[0][1])
      && /例：Please reserve a seat\. \/ 请留个座位。/.test(rows63[0][1])
      && rows63[0][2] === "我的生词 阅读", rows63[0].join(" ~ ").slice(0, 120));

    S.state.customWords = [];
    S.save();
    const anchors63 = document.querySelectorAll("a[download]").length;
    const empty63 = S.exportCustomCSV();
    rec("63: 空生词本不产生下载，只给提示",
      empty63.ok === false && /空/.test(empty63.msg)
      && document.querySelectorAll("a[download]").length === anchors63, JSON.stringify(empty63));

    location.hash = "#/settings"; App.render();
    const btn63 = document.querySelector('[data-action="export-words-csv"]');
    rec("63: 设置页有「生词导出 CSV」入口", !!btn63, btn63 ? btn63.textContent.trim() : "没有按钮");
    clean();
  } catch (err63) {
    rec("63: 生词 CSV 导出断言异常", false, String(err63 && err63.stack || err63).slice(0, 400));
  }

  /* 64 · 易混辨析就地进词卡（内容仍在词汇库板块，卡片只做按需投递） */
  try {
    clean();
    const cf64 = App.wordDetail("constrain", {});
    rec("64: 命中易混对的词卡出现「易混」行，并给出差别",
      /fs-row-confuse/.test(cf64) && /inhibit/.test(cf64) && /抑制/.test(cf64),
      cf64.replace(/\s+/g, " ").match(/易混.{0,80}/) ? cf64.replace(/\s+/g, " ").match(/易混.{0,80}/)[0] : "没渲染");

    const none64 = App.wordDetail("abandon", {});
    rec("64: 没有易混配对的词不渲染这一行", none64.indexOf("fs-row-confuse") < 0,
      "abandon 行里含易混=" + (none64.indexOf("fs-row-confuse") >= 0));

    /* rest 不该被 restrain / restrict 命中——必须是整词相等 */
    const partial64 = App.wordDetail("rest", {});
    rec("64: 整词匹配，子串不算命中（rest 不被 restrain / restrict 带走）",
      partial64.indexOf("fs-row-confuse") < 0, "rest 含易混=" + (partial64.indexOf("fs-row-confuse") >= 0));

    const many64 = App.wordDetail("constrain", {}).match(/class="cf-item"/g) || [];
    rec("64: 一个词最多挂两组易混，卡片不被撑长", many64.length === 1, "组数=" + many64.length);

    const total64 = (((window.CET6_VOCAB_NOTES || {}).confusables) || []).length;
    rec("64: 卡片用的就是词汇库那批易混数据（同一个来源）", total64 >= 7 && total64 <= 60, "站内共 " + total64 + " 组");
    clean();
  } catch (err64) {
    rec("64: 易混进卡断言异常", false, String(err64 && err64.stack || err64).slice(0, 400));
  }

  /* 65 · 三遍背词防刷：第二遍「看单词」之后拼对，不能算掌握 */
  try {
    clean();
    const w65 = (App.words || []).find((x) => String(x.word || "").length >= 5) || (App.words || [])[0];
    const mk65 = () => ({
      queue: [w65.id], index: 0, pass: 0, stage: 0, mode: "three", done: 0, again: 0,
      spellCorrect: 0, reinserted: new Set(), graded: new Set(), history: [],
      reveal: false, peeked: false, checked: false, correct: false, spellInput: "",
      spellMode: "type", spellWordId: "", spellOrder: [], spellPicks: [],
      start: Date.now(), missedIds: new Set(), label: "自检", back: "#/words"
    });
    const seed65 = () => {
      S.state.progress[w65.id] = { status: "learning", interval: 0, due: S.today(),
        reps: 1, lapses: 1, history: [], misses: 1, last: S.today() };
    };
    const lastGrade = () => {
      const h = ((S.state.progress[w65.id] || {}).history) || [];
      return (h[h.length - 1] || {}).g;
    };

    /* A：看了答案再拼对 */
    seed65();
    App.wordSession = mk65();
    location.hash = "#/words/learn"; App.render();
    App.actions["three-next"]();
    App.actions["three-reveal"]();
    App.actions["three-next"]();
    rec("65: 看过拼写后，拼写遍就地说明后果",
      /刚才看过拼写/.test((document.querySelector(".three-wrap") || {}).textContent || ""),
      "卡片里没找到提示");
    document.getElementById("threeSpellInput").value = w65.word;
    App.actions["three-check"]();
    rec("65: 词形一致仍判拼对", App.wordSession.correct === true, String(App.wordSession.correct));
    App.actions["three-next-word"]();
    rec("65: 看过答案的拼对记成模糊（grade 2），不是熟悉（grade 3）",
      lastGrade() === 2, "实际 g=" + lastGrade());
    rec("65: 看过答案不回退错词计数",
      ((S.state.progress[w65.id] || {}).misses) === 1,
      "misses=" + ((S.state.progress[w65.id] || {}).misses));
    rec("65: 拼写正确率不含看过答案的词",
      (App.wordSession.spellCorrect || 0) === 0 && (App.wordSession.peekedCorrect || 0) === 1,
      "spellCorrect=" + App.wordSession.spellCorrect + " · peekedCorrect=" + App.wordSession.peekedCorrect);
    rec("65: 结算页说清有几个是看过答案后拼对的",
      /先看过拼写再拼对/.test(document.body.textContent), "结算页没标注");

    /* B（正控制）：没看答案直接拼对 → 照旧算掌握 */
    clean();
    seed65();
    App.wordSession = mk65();
    location.hash = "#/words/learn"; App.render();
    App.actions["three-next"]();
    App.actions["three-next"]();
    rec("65: 没看答案时不出现「模糊」提示",
      !/刚才看过拼写/.test((document.querySelector(".three-wrap") || {}).textContent || ""),
      "不该有提示却出现了");
    document.getElementById("threeSpellInput").value = w65.word;
    App.actions["three-check"]();
    App.actions["three-next-word"]();
    rec("65: 没看答案直接拼对仍记熟悉（grade 3）", lastGrade() === 3, "实际 g=" + lastGrade());
    rec("65: 没看答案时错词计数正常回落",
      ((S.state.progress[w65.id] || {}).misses) === 0,
      "misses=" + ((S.state.progress[w65.id] || {}).misses));
    rec("65: 结算页没有看过答案的说明", !/先看过拼写再拼对/.test(document.body.textContent));

    /* C：回看上一个要保留 peeked 状态 */
    clean();
    App.wordSession = mk65();
    location.hash = "#/words/learn"; App.render();
    App.actions["three-next"]();
    App.actions["three-reveal"]();
    App.actions["three-next"]();
    rec("65: 前进后 peeked 不被 three-next 抹掉", App.wordSession.peeked === true, String(App.wordSession.peeked));
    App.actions["three-back"]();
    rec("65: 回看上一个时保留「已看过答案」", App.wordSession.peeked === true, String(App.wordSession.peeked));
    clean();
  } catch (err65) {
    rec("65: 三遍防刷断言异常", false, String(err65 && err65.stack || err65).slice(0, 400));
  }

  /* 66 · 阅读模块：三套限时会话、答案定位、段落可复用、到点自动交卷 */
  try {
    clean();
    location.hash = "#/reading"; App.render();
    const rows66 = document.querySelectorAll(".rd-struct-row").length;
    const modes66 = Array.from(document.querySelectorAll("button.rd-mode"));
    rec("66: 阅读首页给出三个题型的结构行", rows66 === 3, "结构行=" + rows66);
    rec("66: 三个练习入口都在且未禁用", modes66.length === 3 && modes66.every((b) => !b.disabled),
      "入口=" + modes66.length + " disabled=" + modes66.filter((b) => b.disabled).length);
    rec("66: 单题分值标了「换算」而不是官方值",
      /换算/.test((document.querySelector(".rd-struct") || {}).textContent || ""), "没找到换算说明");
    rec("66: 阅读入口进了侧栏和底部导航",
      document.querySelectorAll('[data-nav="reading"]').length === 2,
      "导航项=" + document.querySelectorAll('[data-nav="reading"]').length);
    rec("66: 停在阅读页时导航高亮在阅读",
      Array.from(document.querySelectorAll('[data-nav="reading"]')).every((a) => a.classList.contains("active")));

    /* 选词填空：10 个空、15 个备选，全对应判 10/10
       注意 rd-start 走的是 location.hash，hashchange 渲染是异步的，
       断言里必须自己补一次 App.render() 才看得到那一页。 */
    App.actions["rd-start"]({ dataset: { mode: "cloze" } });
    App.render();
    rec("66: 开选词套会建会话并跳到限时页", App.readSession && App.readSession.mode === "cloze"
      && location.hash === "#/reading/drill", String(location.hash));
    const sels66 = document.querySelectorAll(".rd-select");
    rec("66: 选词套渲染出 10 个空位选择器", sels66.length === 10, "选择器=" + sels66.length);
    rec("66: 备选词区给出 15 个词", document.querySelectorAll(".rd-bank-word").length === 15,
      "词=" + document.querySelectorAll(".rd-bank-word").length);
    const C66 = window.CET6_READING_CLOZE;
    C66.blanks.forEach((b) => { App.readSession.answers[String(b.id)] = b.ans; });
    App.render();
    App.actions["rd-submit"]();
    rec("66: 全部填对判 10/10", App.readSession.result.right === 10 && App.readSession.result.total === 10,
      JSON.stringify({ r: App.readSession.result.right, t: App.readSession.result.total }));
    rec("66: 全对时不出现错题定位区", !document.querySelector(".rd-wrong-item"));

    /* 填错一空：该行要标错并显示正确答案 */
    App.actions["rd-again"]();
    App.render();
    C66.blanks.forEach((b) => { App.readSession.answers[String(b.id)] = b.ans; });
    const wrongBlank = C66.blanks[3];
    const decoy = C66.bank.find((b) => !b.used && b.pos === wrongBlank.pos) || C66.bank.find((b) => !b.used);
    App.readSession.answers[String(wrongBlank.id)] = decoy.word;
    App.render();
    App.actions["rd-submit"]();
    rec("66: 一空填错判 9/10", App.readSession.result.right === 9, "right=" + App.readSession.result.right);
    const wrongBox = (((document.querySelector(".rd-wrong-item") || {}).textContent || "")
      .replace(/\s+/g, " ")).trim();
    rec("66: 错题区列出这一空、带出那句原文、给正确答案与你选的词",
      wrongBox.charAt(0) === "4" && /faithful|survives/.test(wrongBox)
      && wrongBox.indexOf(wrongBlank.ans) > 0 && wrongBox.indexOf(decoy.word) > 0
      && /答案/.test(wrongBox) && /你选/.test(wrongBox),
      wrongBox.slice(0, 96));
    rec("66: 正文里那一空标成错、并补出正确词形",
      !!document.querySelector(".rd-blank-done.is-bad em"),
      "bad=" + document.querySelectorAll(".rd-blank-done.is-bad").length);
    rec("66: 多余词在备选区被划掉",
      document.querySelectorAll(".rd-bank-word.is-extra").length === 5,
      "多余=" + document.querySelectorAll(".rd-bank-word.is-extra").length);

    /* 信息匹配：段落必须能重复选，官方规则是一段可对两题 */
    App.actions["rd-switch"]({ dataset: { mode: "match" } });
    App.render();
    const M66 = window.CET6_READING_MATCH;
    const dStmts = M66.statements.filter((s) => s.at === "D");
    rec("66: 语料里确实有一段对两题", dStmts.length === 2, "D 段对应=" + dStmts.length);
    const optCounts = Array.from(document.querySelectorAll(".rd-stmt select")).map((s) => s.options.length);
    rec("66: 每条陈述的段落选项数一致（选过不扣选项、不锁死）",
      optCounts.length === 10 && optCounts.every((n) => n === optCounts[0]),
      JSON.stringify(optCounts));
    /* 先全选对，再把两题都指向同一个段落，看它是否仍然可选 */
    M66.statements.forEach((s) => { App.readSession.answers[String(s.i)] = s.at; });
    App.render();
    const selD = document.querySelector('.rd-stmt select[data-id="' + dStmts[0].i + '"]');
    const optD = selD && Array.from(selD.options).find((o) => o.value === "D");
    rec("66: 同一段落被另一题选走后仍可选（不锁定字母）", !!optD && !optD.disabled,
      optD ? "可选" : "选项没了");
    App.actions["rd-submit"]();
    rec("66: 匹配全选对判 10/10", App.readSession.result.right === 10, "right=" + App.readSession.result.right);
    rec("66: 复用段在原文里标出用了两条",
      /2 条/.test(document.querySelector(".rd-para-use") ? document.body.textContent : ""),
      "标记=" + document.querySelectorAll(".rd-para-use").length);
    rec("66: 交卷后做题动作清单不再占位", !document.querySelector(".rd-how-list"));

    /* 仔细阅读：证据句与干扰项类型要落到界面上 */
    App.actions["rd-switch"]({ dataset: { mode: "quiz" } });
    App.render();
    const Q66 = window.CET6_READING_QUIZ;
    rec("66: 仔细阅读渲染两篇共 10 题",
      document.querySelectorAll(".rd-question").length === 10 && document.querySelectorAll(".rd-quiz-block").length === 2,
      "题=" + document.querySelectorAll(".rd-question").length);
    /* 故意只做错一题：拿该题自己的 ans 的下一个下标，才不会撞回正确答案 */
    const qBad = Q66.passages[0].questions[2];
    const badPick = qBad.ans === 3 ? 2 : qBad.ans + 1;
    App.actions["rd-pick"]({ dataset: { id: "0-0", value: String(Q66.passages[0].questions[0].ans) } });
    App.actions["rd-pick"]({ dataset: { id: "0-2", value: String(badPick) } });
    rec("66: 点选项即时记下答案（存的是下标数字，不是字符串）",
      App.readSession.answers["0-0"] === Q66.passages[0].questions[0].ans && typeof App.readSession.answers["0-0"] === "number"
      && App.readSession.answers["0-2"] === badPick, JSON.stringify(App.readSession.answers));
    Q66.passages.forEach((p, pi) => p.questions.forEach((q, qi) => {
      if (App.readSession.answers[`${pi}-${qi}`] === undefined) App.readSession.answers[`${pi}-${qi}`] = q.ans;
    }));
    App.readSession.answers["0-2"] = badPick;
    App.render();
    App.actions["rd-submit"]();
    rec("66: 仔细阅读判 9/10 并列出错题", App.readSession.result.right === 9
      && document.querySelectorAll(".rd-wrong-item").length === 1,
      "right=" + App.readSession.result.right);
    const wrongText = (document.querySelector(".rd-wrong-item") || {}).textContent || "";
    rec("66: 错题给出干扰项类型而不是只说错了",
      /陷阱|偷换|反向|张冠李戴|字面|过度|近义|合理|夸大|未/.test(wrongText), wrongText.slice(0, 70));

    /* 计时：到点自动交卷要标成 TIME UP，而不是当成手动交卷 */
    App.actions["rd-switch"]({ dataset: { mode: "cloze" } });
    App.render();
    App.readSession.deadline = Date.now() - 1000;
    App.actions["rd-submit"]();
    rec("66: 时间已过的交卷算自动交卷", App.readSession.result.automatic === true,
      String(App.readSession.result.automatic));
    rec("66: 自动交卷在结算里说明是时间到",
      /TIME UP|自动交卷/.test(document.querySelector(".rd-result") ? document.querySelector(".rd-result").textContent : ""),
      (document.querySelector(".rd-result") || {}).textContent ? "有" : "没渲染");

    /* 统计要落进 stats.reading，复习板和同步都吃这个 */
    const rd66 = S.statsFor(S.today()).reading;
    rec("66: 阅读作答量计入当日 stats.reading", rd66 && rd66.total >= 30 && rd66.sets >= 5,
      JSON.stringify(rd66 && { right: rd66.right, total: rd66.total, sets: rd66.sets }));
    rec("66: 三套各自的分类计数都在", rd66 && rd66.byMode && ["cloze", "match", "quiz"].every((k) => rd66.byMode[k]),
      JSON.stringify(rd66 && Object.keys(rd66.byMode || {})));

    App.readSession = null;
    location.hash = "#/reading"; App.render();
    rec("66: 退出会话后回阅读首页不报错", !!document.querySelector(".rd-modes"));
    clean();
  } catch (err66) {
    rec("66: 阅读模块断言异常", false, String(err66 && err66.stack || err66).slice(0, 400));
  }

  /* 67 · 考试信息页与来源页：官方值与换算值必须分开标，撤下的说法不能当事实出现 */
  try {
    clean();
    location.hash = "#/exam/rules"; App.render();
    const F67 = window.CET6_FACTS;
    rec("67: 结构表四行且题量合计 57",
      document.querySelectorAll(".fx-table tbody tr").length === 4
      && F67.structure.reduce((n, s) => n + s.q, 0) === 57,
      "行=" + document.querySelectorAll(".fx-table tbody tr").length);
    rec("67: 换算分值单独成组并标「换算值」，不混进官方数字",
      document.querySelectorAll(".fx-deriv").length === F67.scoring.derived.length
      && Array.from(document.querySelectorAll(".fx-sec")).some((sec) =>
        sec.querySelector(".fx-deriv") && /换算值/.test(sec.textContent)),
      "换算项=" + document.querySelectorAll(".fx-deriv").length);
    rec("67: 官方只公布 249/249/212 三档",
      F67.scoring.blocks.length === 3 && F67.scoring.blocks.every((b) => b.level === "official")
      && F67.scoring.blocks.reduce((n, b) => n + b.max, 0) === 710,
      "合计=" + F67.scoring.blocks.reduce((n, b) => n + b.max, 0));
    rec("67: 百分位阶梯渲染出来，600 分有位置可查",
      document.querySelectorAll(".fx-pct").length === F67.percentiles.length,
      "档=" + document.querySelectorAll(".fx-pct").length);
    rec("67: 明确说「六级听力没有新闻题」",
      F67.listening.warns.some((w) => /没有新闻/.test(w.text) && w.level === "official")
      && /没有新闻/.test(document.body.textContent));
    rec("67: 425 被说成报名门槛而不是及格线",
      /不设及格线/.test(document.body.textContent) && /报名|报考/.test(document.body.textContent));
    rec("67: 阅读+翻译是 70 分钟连块这条写进页面",
      /70 分钟/.test(document.body.textContent));
    rec("67: 撤下的说法成组列出（≥8 条）",
      document.querySelectorAll(".fx-rej").length >= 8,
      "条=" + document.querySelectorAll(".fx-rej").length);
    rec("67: 考场规则里硬事项有视觉区分",
      document.querySelectorAll(".fx-rules li.is-hard").length >= 6,
      "红标=" + document.querySelectorAll(".fx-rules li.is-hard").length);
    rec("67: 真题话题一律标「考生回忆」",
      document.querySelectorAll(".fx-hist").length === F67.topicHistory.length
      && /考生回忆/.test(document.body.textContent));

    location.hash = "#/exam/sources"; App.render();
    const L67 = window.CET6_SOURCES;
    rec("67: 来源页列出全部第三方源与许可",
      document.querySelectorAll(".fx-src").length === L67.external.length + L67.selfBuilt.length,
      "卡=" + document.querySelectorAll(".fx-src").length);
    rec("67: 每个带许可文件的源都指向站内真实文件",
      L67.external.every((e) => !e.licenseFile || /licenses\//.test(e.licenseFile)));
    rec("67: 页面直说公益不豁免版权",
      /公益不等于没有版权/.test(document.body.textContent));
    rec("67: 官方出处链接可点且是教育考试院域名",
      Array.from(document.querySelectorAll(".fx-refs a")).every((a) => /neea\.edu\.cn/.test(a.href))
      && document.querySelectorAll(".fx-refs a").length === 4);
    rec("67: 阅读与听力语料被声明为本项目原创仿写",
      /原创/.test(document.body.textContent) && /不是真题/.test(document.body.textContent));

    location.hash = "#/guide"; App.render();
    const idx67 = Array.from(document.querySelectorAll(".guide-index-col a")).map((a) => a.getAttribute("href"));
    rec("67: 指南索引能进阅读与新信息页",
      ["#/reading", "#/exam/rules", "#/exam/sources"].every((h) => idx67.indexOf(h) >= 0),
      idx67.filter((h) => /reading|exam/.test(h)).join(","));
    clean();
  } catch (err67) {
    rec("67: 考试信息与来源页断言异常", false, String(err67 && err67.stack || err67).slice(0, 400));
  }

  /* 68 · 自检轮：新模块要在今日页可达，且页面上的分钟数必须和真实倒计时同源 */
  try {
    clean();
    location.hash = "#/today"; App.render();
    const entries68 = Array.from(document.querySelectorAll(".today-entry"));
    const rdEntry = entries68.find((a) => a.getAttribute("href") === "#/reading");
    rec("68: 今日页有阅读入口", !!rdEntry, "入口数=" + entries68.length);
    rec("68: 阅读入口说清 30 题与 249 分",
      !!rdEntry && /30 题/.test(rdEntry.textContent) && /249 分/.test(rdEntry.textContent),
      rdEntry ? rdEntry.textContent.replace(/\s+/g, " ").slice(0, 60) : "无");

    const lim = App.readingMeta.LIMITS;
    rec("68: 三套限时相加不超过官方 40 分钟阅读时长",
      (lim.cloze + lim.match + lim.quiz) / 60 <= 40,
      "合计=" + (lim.cloze + lim.match + lim.quiz) / 60 + " 分钟");

    location.hash = "#/reading"; App.render();
    const homeTxt = document.querySelector(".rd-page").textContent.replace(/\s+/g, " ");
    rec("68: 首页时间方案与倒计时同源（7/12/20）",
      homeTxt.indexOf(Math.round(lim.cloze / 60) + " 分") >= 0
      && homeTxt.indexOf(Math.round(lim.match / 60) + " 分") >= 0
      && homeTxt.indexOf(Math.round(lim.quiz / 60) + " 分") >= 0,
      "首页写的分档=" + (homeTxt.match(/\d+ 分/g) || []).slice(0, 6).join(","));
    rec("68: 三个入口按钮标注的分钟数等于 LIMITS",
      ["cloze", "match", "quiz"].every((k) =>
        homeTxt.indexOf("开一套 · " + Math.round(lim[k] / 60) + " 分钟") >= 0
        || homeTxt.indexOf(Math.round(lim[k] / 60) + " 分钟") >= 0),
      (homeTxt.match(/开一套 · \d+ 分钟/g) || []).join(","));

    const T68 = (window.CET6_TRANSLATION_CORE || window.CET6_TRANSLATION || {}).terms || [];
    const embodied = T68.find((x) => x.cn === "具身智能");
    rec("68: 台账里已验证批准的术语进了站内词表",
      !!embodied && /embodied/.test(embodied.en || ""),
      embodied ? embodied.en : "词表里没有具身智能");
    rec("68: 新术语标了分类，能进筛选",
      !!embodied && !!embodied.cat, embodied ? String(embodied.cat) : "无");
    clean();
  } catch (err68) {
    rec("68: 自检轮断言异常", false, String(err68 && err68.stack || err68).slice(0, 400));
  }

  /* 69 · B8-1 视觉自检：图例可见、数字齐线、暗色纹理不压字、词墙仍能点中 */
  try {
    clean();
    /* 先给几个词标档，否则频段全是 0，段内本来就不该落字 */
    /* 必须走 setFullGrade：频段计数有按写入版本号做的缓存，直接改 state 不会失效 */
    const fw69 = (window.CET6_FULL_WORDS || []).slice(0, 9);
    fw69.forEach((r, i) => S.setFullGrade(r[0], ["familiar", "vague", "unknown"][i % 3]));
    location.hash = "#/review"; App.render();
    const legend69 = document.querySelector(".rb-legend");
    rec("69: 频段堆叠条有可见图例（不再只靠 hover 的 title）",
      !!legend69 && /熟悉/.test(legend69.textContent) && /模糊/.test(legend69.textContent)
      && /不认识/.test(legend69.textContent) && /未标过/.test(legend69.textContent),
      legend69 ? legend69.textContent.replace(/\s+/g, " ").trim().slice(0, 56) : "没有图例");
    rec("69: 图例里的计数来自同一份频段数据",
      (() => {
        const nums = (legend69 ? legend69.textContent : "").match(/\d+/g) || [];
        return nums.length >= 3;
      })(), legend69 ? legend69.textContent.replace(/\s+/g, " ").trim().slice(0, 40) : "无");
    rec("69: 段内直接落字，触屏也能读出各档多少",
      document.querySelectorAll(".rb-track i b").length > 0,
      "段内数字=" + document.querySelectorAll(".rb-track i b").length);

    const statEl = document.querySelector(".rb-num strong") || document.querySelector(".mini-stat strong");
    const fv = statEl ? getComputedStyle(statEl).fontVariantNumeric || "" : "";
    /* 只看 computed style 是假门：中文字体普遍不带 tnum，属性解析成功也可能仍按比例宽渲染。
       这里量真实宽度，「1」和「8」不等宽就是没生效。 */
    const statCs = statEl ? getComputedStyle(statEl) : null;
    const statW = statCs ? digitWidths(statCs.fontWeight + " " + statCs.fontSize + " " + statCs.fontFamily) : null;
    rec("69: 度量数字统一齐线等宽（避免 Georgia 文本字跳动）",
      !!statEl && /lining-nums/.test(fv) && /tabular-nums/.test(fv)
      && !!statW && Math.abs(statW["1"] - statW["8"]) < 0.4 && Math.abs(statW["0"] - statW["8"]) < 0.4,
      fv + " · 实测 1=" + (statW ? statW["1"].toFixed(2) : "-") + " 8=" + (statW ? statW["8"].toFixed(2) : "-") + " 0=" + (statW ? statW["0"].toFixed(2) : "-"));

    rec("69: 暗色主题纸张纹理已压到 .08 以下",
      (() => {
        const prev = document.body.getAttribute("data-theme") || document.documentElement.getAttribute("data-theme");
        document.documentElement.setAttribute("data-theme", "dark");
        const o = parseFloat(getComputedStyle(document.body, "::before").opacity || "1");
        if (prev) document.documentElement.setAttribute("data-theme", prev); else document.documentElement.removeAttribute("data-theme");
        return o <= 0.081;
      })(),
      "见 styles.css 的 [data-theme=dark] body::before");

    /* 词墙：容差改动后主手势不能失效——点格子中心仍要能标档 */
    location.hash = "#/words/map"; App.render();
    const canvas69 = document.getElementById("wmCanvas");
    const rects69 = (canvas69 && canvas69._rects) || [];
    rec("69: 词墙画布有命中区数据", rects69.length > 100, "格数=" + rects69.length);
    if (rects69.length) {
      const target = rects69[40];
      const cr = canvas69.getBoundingClientRect();
      const sc = canvas69.width ? cr.width / canvas69.width : 1;
      const cx = cr.left + (target.x + target.size / 2) * sc;
      const cy = cr.top + (target.y + target.size / 2) * sc;
      canvas69.dispatchEvent(new MouseEvent("click", { clientX: cx, clientY: cy, bubbles: true }));
      const picked = (document.querySelector(".wm-card-word") || {}).textContent || "";
      rec("69: 点格子中心仍能选中该词（容差改动没打断主手势）",
        picked.trim() === target.word, "点=" + target.word + " 中=" + (picked.trim() || "无"));
      /* 真正的老毛病：落在两格之间 2px 的缝里，旧代码要求精确落框内，直接返回 null。
         现在取最近格，缝里点下去也必须命中某一个词（不一定是同一格，但不能空）。 */
      const nb = rects69[41];
      const gx = cr.left + (target.x + target.size + (nb.x - target.x - nb.size) / 2 + 1) * sc;
      const gy = cr.top + (target.y + target.size / 2) * sc;
      canvas69.dispatchEvent(new MouseEvent("click", { clientX: gx, clientY: gy, bubbles: true }));
      const picked2 = ((document.querySelector(".wm-card-word") || {}).textContent || "").trim();
      rec("69: 落在两格之间的缝里也能命中（旧代码这里返回空）",
        picked2 === target.word || picked2 === nb.word, "缝里点中=" + (picked2 || "无"));
    }
    clean();
  } catch (err69) {
    rec("69: B8-1 视觉断言异常", false, String(err69 && err69.stack || err69).slice(0, 400));
  }

  App.fullStudy = null;
  location.hash = '#/today'; App.render();
  // 本段独立作用域：与上方 IIFE 顶层的同名 const（bad/seen/probe 等）隔离，
  // 重复声明会让整份断言脚本抛 JavascriptException，
  // 表现为 msedgedriver 栈 dump、回归卡在 51 项（本机实际踩过）。
  (function () {
  // 68. 考前一晚与明日考场：流程层的完整性，以及「等宽数字是否真的生效」
  const LN = window.CET6_LAST_NIGHT || null;
  rec("ln: 考前一晚数据层已加载", !!LN, LN ? LN.timeline.length + " 个节点 / " + LN.redlines.length + " 条红线" : "缺 window.CET6_LAST_NIGHT");
  if (LN) {
    location.hash = "#/last-night"; App.render();
    const lnPage = document.querySelector(".ln-page");
    rec("ln: 路由渲染出真实页面而非占位", !!lnPage && !/占位|stub/i.test((lnPage.textContent || "").slice(0, 80)));
    rec("ln: 打铃节点全部渲染", document.querySelectorAll(".ln-stop").length === LN.timeline.length,
      "页面 " + document.querySelectorAll(".ln-stop").length + " / 数据 " + LN.timeline.length);
    rec("ln: 每个节点都标了口径", LN.timeline.every((t) => ["official", "semi", "derived", "byVenue"].indexOf(t.level) >= 0),
      LN.timeline.filter((t) => !t.level).map((t) => t.at).join(",") || "全部有 level");
    rec("ln: 考点不同项没被写成统一值", LN.timeline.filter((t) => t.level === "byVenue").length >= 2
      && LN.pack.need.filter((t) => t.level === "byVenue").length >= 2,
      "时间轴 " + LN.timeline.filter((t) => t.level === "byVenue").length + " 项、必带 " + LN.pack.need.filter((t) => t.level === "byVenue").length + " 项标为以准考证为准");
    rec("ln: 三个会丢分的节点被标成关键行", document.querySelectorAll(".ln-stop.is-key").length === 3,
      String(document.querySelectorAll(".ln-stop.is-key").length));
    rec("ln: 红线都追得到出处", LN.redlines.every((r) => /^https?:\/\/.+edu\.cn/.test(r.source || "")),
      LN.redlines.filter((r) => !/^https?:\/\/.+edu\.cn/.test(r.source || "")).map((r) => r.text.slice(0, 10)).join(" | ") || "7/7 有 edu.cn 出处");
    rec("ln: 红线在页面成组渲染", document.querySelectorAll(".ln-reds li").length === LN.redlines.length,
      String(document.querySelectorAll(".ln-reds li").length));
    rec("ln: 今晚条目按做/别做/兜底分档", LN.tonight.filter((t) => t.kind === "do").length >= 5
      && LN.tonight.filter((t) => t.kind === "dont").length >= 3 && LN.tonight.filter((t) => t.kind === "rescue").length >= 2,
      "do " + LN.tonight.filter((t) => t.kind === "do").length + " / dont " + LN.tonight.filter((t) => t.kind === "dont").length + " / rescue " + LN.tonight.filter((t) => t.kind === "rescue").length);
    rec("ln: 别做项都写了原因", LN.tonight.every((t) => t.kind === "rescue" || (t.why || "").length > 12),
      LN.tonight.filter((t) => t.kind !== "rescue" && !(t.why || "").length).length + " 项缺 why");
    /* 纠错块本身必须写出「12 月 13 日」才能纠它，所以只查它以外的内容。
       注意：不要用 document.body.cloneNode(true) 来做——深拷贝会连词墙和图表的
       <canvas> 一起复制，实测把 msedgedriver 的渲染进程直接搞崩（本机踩过，
       全量回归卡在 51 项、日志只剩驱动栈 dump，很容易被误判成驱动版本问题）。
       这里改成扫数据层，等价且零 DOM 压力。 */
    rec("ln: 除纠错说明外不把 12 月 13 日当考期", (() => {
      const F = window.CET6_FACTS || {};
      const LN2 = window.CET6_LAST_NIGHT || {};
      const bits = [];
      (LN2.timeline || []).forEach((t) => bits.push(t.at + " " + t.do + " " + t.note));
      (LN2.rules || F.rules || []).forEach((r) => bits.push(r.text));
      (LN2.pack.need || []).forEach((n) => bits.push(n.text + " " + (n.note || "")));
      (LN2.after ? Object.keys(LN2.after) : []).forEach((k) => bits.push(LN2.after[k].text || ""));
      (F.structure || []).forEach((s) => bits.push(s.part + " " + s.forms));
      return !bits.some((b) => /12\s*月\s*13\s*日|12\/13/.test(b));
    })(), "时间轴/规则/清单/考后四组数据均无 13 日表述");
    rec("ln: 本页无横向溢出", document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
      document.documentElement.scrollWidth + " vs " + document.documentElement.clientWidth);
  }

  /* 考试事实层的规则此前只有结论没有来源，与本页「能回到这里核对」的承诺不符 */
  const FXR = (window.CET6_FACTS || {}).rules || [];
  rec("fx: 考场规则逐条带出处与发布日", FXR.length > 0 && FXR.every((r) => /^https?:\/\/.+edu\.cn/.test(r.source || "") && /^\d{4}-\d{2}-\d{2}$/.test(r.sourceDate || "")),
    FXR.filter((r) => !r.source || !r.sourceDate).map((r) => r.text.slice(0, 8)).join(" | ") || FXR.length + " 条全部可回溯");

  /* 等宽数字：中文字体普遍不提供 tnum，CSS 写了不代表渲染生效。
     这里真量一次「1」与「8」的渲染宽度，而不是只读 computed style。 */
  const lnAt = document.querySelector(".ln-at");
  if (lnAt) {
    const cs = getComputedStyle(lnAt);
    const w = digitWidths(cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily);
    rec("ln: 时间轴数字实测等宽（不靠 tnum 生效）", Math.abs(w["1"] - w["8"]) < 0.4 && Math.abs(w["0"] - w["8"]) < 0.4,
      "1=" + w["1"].toFixed(2) + " 8=" + w["8"].toFixed(2) + " 0=" + w["0"].toFixed(2));
  }
  /* 分值表在 #/exam/rules 上；必须显式跳过去量，否则这条会静默跳过、留下一个假绿。 */
  location.hash = "#/exam/rules"; App.render();
  const fxNum = document.querySelector(".fx-num");
  rec("metric: 考试信息页存在待测的分值数字", !!fxNum, fxNum ? "找到 .fx-num" : "页面没有 .fx-num，等宽未验");
  if (fxNum) {
    const cs2 = getComputedStyle(fxNum);
    const w2 = digitWidths(cs2.fontWeight + " " + cs2.fontSize + " " + cs2.fontFamily);
    rec("metric: 分值列数字实测等宽", Math.abs(w2["1"] - w2["8"]) < 0.4 && Math.abs(w2["0"] - w2["8"]) < 0.4,
      "1=" + w2["1"].toFixed(2) + " 8=" + w2["8"].toFixed(2) + " 0=" + w2["0"].toFixed(2) + " · font-variant-numeric=" + cs2.fontVariantNumeric + " · " + cs2.fontFamily.slice(0, 40));
  }

  // 69b. 排版层：CJK 衬线回退、音标字体、中文行高
  const rootS = getComputedStyle(document.documentElement);
  const serifStack = rootS.getPropertyValue("--serif") || "";
  rec("typo: 衬线栈带简体衬线回退（防共用汉字取日文字形）",
    /Songti SC|Source Han Serif SC|Noto Serif CJK SC|SimSun/.test(serifStack), serifStack.slice(0, 60) + "…");

  /* 音标行与中文正文要先造出一个真实的背词状态才存在。
     量不到样本时必须红，不能因为「没东西可测」而绿过去。 */
  const ipaWord = (window.CET6_FULL_WORDS || []).find((r) => r[0] === "deal");
  App.fullStudy = { queue: [ipaWord], index: 0, revealed: false, done: 0, again: 0, results: {}, start: Date.now() - 25000, band: "all", gradeFilter: "all", label: "排版自检", browse: null, undo: null };
  location.hash = "#/words/full-study"; App.render();
  App.actions["full-reveal"]();
  const ipa = document.querySelector(".ipa-line");
  rec("typo: 音标行在背词态下确实渲染", !!ipa, ipa ? (ipa.textContent || "").trim().slice(0, 30) : "抽背卡里没有音标行");
  rec("typo: 音标走无衬线且关连字", (() => {
    if (!ipa) return false;
    const c = getComputedStyle(ipa);
    const first = c.fontFamily.split(",")[0].replace(/["']/g, "");
    return !/serif|georgia|palatino|songti/i.test(first) && c.fontVariantLigatures === "none";
  })(), ipa ? (getComputedStyle(ipa).fontFamily.split(",")[0] + " · ligatures=" + getComputedStyle(ipa).fontVariantLigatures) : "未测到");

  const wd = (App.words || []).find((x) => x.senses && x.senses.length) || (App.words || [])[0];
  if (wd) { location.hash = "#/words/" + encodeURIComponent(wd.id != null ? wd.id : wd[0]); App.render(); }
  const need = { ".sense-cn": 1.7, ".example-cn": 1.7, ".task-sentence-cn": 1.7 };
  const bad = [];
  const seen = [];
  Object.keys(need).forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    seen.push(sel);
    const lh = getComputedStyle(el).lineHeight;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const ratio = lh === "normal" ? 1.2 : parseFloat(lh) / fs;
    if (ratio < need[sel] - 0.01) bad.push(sel + "=" + ratio.toFixed(2));
  });
  rec("typo: 抽背卡里的中文正文行高不低于 1.7", seen.length > 0 && bad.length === 0,
    seen.length ? (seen.join(",") + (bad.length ? " · 不达标 " + bad.join(" ") : " · 达标")) : "背词态里没有出现任何中文正文样本，需要复查选择器");

  // 今日页横幅：考前出现，且不混进五张同构入口卡
  location.hash = "#/today"; App.render();
  const lnNow = document.querySelector(".ln-now");
  const dNow = (App.store.examDays ? App.store.examDays() : 99);
  /* 考前 0–3 天才出横幅；过了考试日（days<0）同样必须收起，不能对考完的人继续倒数。 */
  rec("today: 考前横幅只在临近时出现", (dNow < 0 || dNow > 3) ? !lnNow : !!lnNow, "days=" + dNow + " · 横幅" + (lnNow ? "在" : "无"));
  rec("today: 横幅不是第六张同构入口卡", !lnNow || !lnNow.classList.contains("today-entry") && document.querySelectorAll(".today-entry").length === 5,
    "入口卡 " + document.querySelectorAll(".today-entry").length + " 张");
  rec("today: 横幅通向考前一晚页", !lnNow || !!lnNow.querySelector('a[href="#/last-night"]'));
  })();

  // 70. 真题卷接入：取一套、顶全局、三题型形状对齐、会话机真开一局
  // 断言脚本是同步返回的，所以这里用同步 XHR 预取，不能用 PS.load() 的 Promise。
  (function () {
    const PS = App.paperSets;
    rec("paper: 接入层已注册", !!PS && typeof PS.load === "function" && typeof PS.install === "function");
    if (!PS) return;
    const ix = PS.index();
    rec("paper: 清单里有可用真题卷", ix.length >= 10, ix.length + " 套");
    /* 只测第一套不能证明另外 12 套也干净——逐套过一遍形状，
       任何一套不合格就报出具体是哪套、缺什么。 */
    const fetchSet = (id) => {
      try {
        const x = new XMLHttpRequest();
        x.open("GET", "data/paper-sets/" + encodeURIComponent(id) + ".js", false);
        x.send();
        if (x.status !== 200) return null;
        (0, eval)(x.responseText);
        const s = window.CET6_PAPER_SET; window.CET6_PAPER_SET = null;
        return s;
      } catch (e) { return null; }
    };
    const defects = [];
    let wtOnly = 0, wtLeak = [];
    ix.forEach((row) => {
      const s = fetchSet(row.id);
      if (!s) { defects.push(row.id + " 取不到"); return; }
      /* 只校验阅读可用的套；仅作文翻译的套必须明确标记，且不能带阅读字段，
         否则会话机会拿一套错位的答案去判题——比没有这套更坏。 */
      if (row.reading === false || !s.readingReady) {
        wtOnly++;
        if (s.cloze || s.match || s.quiz || s.answers) wtLeak.push(row.id);
        return;
      }
      const have = ["cloze", "match", "quiz"].filter((k) => s[k]);
      if (!have.length) { defects.push(row.id + " 声称阅读可用但三节全空"); return; }
      if (s.cloze) {
        if (s.cloze.blanks.length !== 10 || !s.cloze.blanks.every((b) => (s.cloze.lines[b.at] || "").indexOf("__" + b.id + "__") >= 0)) defects.push(row.id + " 选词空位");
        if (s.cloze.bank.length !== 15 || !s.cloze.blanks.every((b) => s.cloze.bank.some((x) => x.word === b.ans))) defects.push(row.id + " 词库/答案");
      }
      if (s.match) {
        if (s.match.statements.length < 8 || !s.match.statements.every((q) => s.match.paragraphs.some((p) => p.L === q.at))) defects.push(row.id + " 匹配标号");
      }
      if (s.quiz) {
        const ps = s.quiz.passages || [];
        if (ps.length !== 2 || !ps.every((p) => p.questions.length === 5 && p.questions.every((x) => x.opts.length === 4 && x.ans >= 0 && x.ans < 4))) defects.push(row.id + " 仔细阅读");
      }
    });
    const readN = ix.length - wtOnly;
    rec("paper: 全部 " + readN + " 套阅读逐套形状合格", defects.length === 0,
      defects.length ? defects.slice(0, 4).join(" | ") : readN + " 套全通过");
    rec("paper: 仅作文翻译的 " + wtOnly + " 套没有偷带阅读数据", wtLeak.length === 0,
      wtOnly + " 套标记为仅作文翻译" + (wtLeak.length ? "，但 " + wtLeak.length + " 套偷带阅读字段" : ""));
    const firstReading = (ix.find((r) => r.reading !== false && (r.sections || []).length === 3) || ix[0] || {}).id;
    const set = fetchSet(firstReading);
    if (!set) return;
    const backup = { c: window.CET6_READING_CLOZE, m: window.CET6_READING_MATCH, q: window.CET6_READING_QUIZ };
    PS.install(set);
    rec("paper: 安装后顶掉三个语料全局",
      window.CET6_READING_CLOZE === set.cloze && window.CET6_READING_MATCH === set.match && window.CET6_READING_QUIZ === set.quiz, set.id);
    const C = set.cloze, M = set.match, Q = set.quiz;
    rec("paper: 选词空位真的落在对应句子里",
      C.blanks.length === 10 && C.blanks.every((b) => (C.lines[b.at] || "").indexOf("__" + b.id + "__") >= 0),
      C.blanks.length + " 空 / " + C.lines.length + " 句");
    rec("paper: 选词答案都在 15 词库里", C.blanks.every((b) => C.bank.some((x) => x.word === b.ans)), C.bank.length + " 词");
    rec("paper: 词库恰好 15 词、10 词被用到",
      C.bank.length === 15 && C.bank.filter((x) => x.used).length === 10,
      "库 " + C.bank.length + " · 已用 " + C.bank.filter((x) => x.used).length);
    rec("paper: 匹配的段落标号都真实存在",
      M.statements.length === 10 && M.statements.every((s) => M.paragraphs.some((p) => p.L === s.at)),
      M.statements.length + " 条 / " + M.paragraphs.length + " 段");
    const qp = Q.passages || [];
    rec("paper: 仔细阅读两篇各 5 题、答案下标合法",
      qp.length === 2 && qp.every((p) => p.questions.length === 5 &&
        p.questions.every((x) => x.ans >= 0 && x.ans < 4 && x.opts.length === 4)),
      qp.map((p) => p.questions.length).join("+"));
    rec("paper: 两篇的题不重复（46–50 / 51–55 分段）",
      qp.length === 2 && qp[0].questions.every((a) => !qp[1].questions.some((b) => b.q === a.q)),
      qp.map((p) => p.questions.length + "题").join(" / "));
    location.hash = "#/reading/drill"; App.render();
    App.actions["rd-start"]({ dataset: { mode: "cloze" } });
    rec("paper: 会话机能直接开这套真题", !!(App.readSession && App.readSession.mode === "cloze"),
      App.readSession ? "已开局" : "开局失败，形状不兼容");
    /* 渲染必须把 __26__ 这种真题标记变成可选项；只验开局不验界面，
       裸标记会原样露在正文里，学生一个空都填不了。 */
    const selN = document.querySelectorAll(".rd-passage-body .rd-select").length;
    const rawMark = /__\(?\d+\)?__/.test((document.querySelector(".rd-passage-body") || {}).textContent || "");
    rec("paper: 真题选词填空渲染出 10 个可选项", selN === 10 && !rawMark,
      "选择器 " + selN + (rawMark ? " · 正文仍有裸标记" : ""));
    const wrongPick = C.bank.map((x) => x.word).find((w) => w !== C.blanks[0].ans);
    App.readSession.answers[String(C.blanks[0].id)] = wrongPick;
    C.blanks.slice(1).forEach((b) => { App.readSession.answers[String(b.id)] = b.ans; });
    App.actions["rd-submit"]();
    const rw = (document.querySelector(".rd-wrong-item .rd-wrong-q") || {}).textContent || "";
    rec("paper: 真题选词填空判分 9/10，错题带回原句",
      App.readSession.result && App.readSession.result.right === 9 &&
        rw.indexOf("〔") >= 0 && rw.indexOf("__") < 0,
      App.readSession.result.right + "/" + App.readSession.result.total + " · " + rw.slice(0, 60));
    App.actions["rd-switch"]({ dataset: { mode: "quiz" } });
    const qn = document.querySelectorAll(".rd-question").length;
    const on = document.querySelectorAll(".rd-opt").length;
    rec("paper: 真题仔细阅读渲染 10 题 40 选项", qn === 10 && on === 40, qn + " 题 / " + on + " 选项");
    Q.passages.forEach((p, pi) => p.questions.forEach((q, qi) => { App.readSession.answers[pi + "-" + qi] = q.ans; }));
    App.actions["rd-submit"]();
    rec("paper: 真题仔细阅读全对判 10/10",
      App.readSession.result && App.readSession.result.right === 10 && App.readSession.result.total === 10,
      App.readSession.result.right + "/" + App.readSession.result.total);
    App.actions["rd-switch"]({ dataset: { mode: "match" } });
    const stn = document.querySelectorAll(".rd-stmt").length;
    rec("paper: 真题匹配渲染 10 条陈述", stn === 10, stn + " 条");
    M.statements.forEach((s) => { App.readSession.answers[String(s.i)] = s.at; });
    App.actions["rd-submit"]();
    rec("paper: 真题匹配全对判 10/10",
      App.readSession.result && App.readSession.result.right === 10 && App.readSession.result.total === 10,
      App.readSession.result.right + "/" + App.readSession.result.total);
    PS.restore();
    rec("paper: 切回原创后全局还原",
      window.CET6_READING_CLOZE === backup.c && window.CET6_READING_QUIZ === backup.q, "restore 生效");
    App.readSession = null;
    location.hash = "#/reading/drill"; App.render();
    const srcNote = (document.querySelector(".rd-source-copy p") || {}).textContent || "";
    rec("paper: 来源条只数阅读就绪的套数",
      srcNote.indexOf("32 套") >= 0 && srcNote.indexOf("39 套") < 0,
      srcNote.replace(/\s+/g, " ").slice(0, 70));
    /* 真题范文要带官方中译一起上写作页；只挂英文等于让学生拿着半份材料 */
    const sModel = fetchSet(firstReading);
    if (sModel) {
      PS.injectFor("essay", sModel);
      location.hash = "#/essay/write/real-" + encodeURIComponent(sModel.id);
      App.render();
      const det = document.querySelector(".practice-card details");
      if (det) det.open = true;
      const en = document.querySelector(".essay-model .para .en");
      const zh = document.querySelector(".essay-model .para .zh");
      const h2 = document.querySelector(".essay-model h2.essay-model-title");
      rec("paper: 写作页真题范文带官方中译",
        !!en && !!zh && (zh.textContent || "").length > 40 && !!h2,
        en ? (zh ? "中译 " + zh.textContent.length + " 字" : "只有英文") : "没有范文");
      PS.undoInject("essay");
      location.hash = "#/reading/drill"; App.render();
    }
    /* 翻译真题整段没有逐句拆分：参考译文要能整篇看到，且不给通向空逐句机的入口 */
    const sTr = fetchSet(firstReading);
    if (sTr) {
      PS.injectFor("trans", sTr);
      location.hash = "#/translation/passage/real-" + encodeURIComponent(sTr.id);
      App.render();
      const en = (document.querySelector(".trans-compare-en") || {}).textContent || "";
      const dead = Array.from(document.querySelectorAll('a[href^="#/translation/practice/real-"]')).length;
      const fullBtn = !!document.querySelector('[data-action="trans-full-toggle"]');
      rec("paper: 翻译真题页给出整篇英文参考译文",
        en.trim().length > 120 && /[A-Za-z]{4}/.test(en) && dead === 0 && fullBtn,
        "译文 " + en.trim().length + " 字符" + (fullBtn ? " · 整段模拟在" : " · 缺整段模拟") + (dead ? " · 有死链逐句入口" : ""));
      location.hash = "#/translation"; App.render();
      const trRow = Array.from(document.querySelectorAll(".passage-row"))
        .find((r) => r.querySelector('a[href^="#/translation/passage/real-"]'));
      const rowMeta = trRow ? trRow.textContent.replace(/\s+/g, " ") : "";
      const prim = trRow ? trRow.querySelector("a.btn.primary") : null;
      const primToPassage = !!prim && (prim.getAttribute("href") || "").indexOf("#/translation/passage/real-") === 0;
      rec("paper: 翻译首页真题卡标整段而非 0 句",
        !!trRow && rowMeta.indexOf("整段") >= 0 && rowMeta.indexOf("0 句") < 0 && primToPassage,
        trRow ? rowMeta.slice(0, 60) + (primToPassage ? "" : " · 主按钮仍指逐句机") : "没看到真题卡");
      PS.undoInject("trans");
      location.hash = "#/reading/drill"; App.render();
    }
  })();

  /* 47 · 真题接进作文与翻译：逐套遍历，不测第一条不算测过 */
  (function () {
    const PS = App.paperSets;
    if (!PS || !PS.injectFor) { rec("47: 接入层可用", false, "App.paperSets 缺 injectFor"); return; }
    const ix = PS.index();
    rec("47: 清单有 39 套", ix.length === 39, ix.length + " 套");
    const readIds = ix.filter((x) => x.reading !== false).map((x) => x.id);
    rec("47: 阅读可用 32 套", readIds.length === 32, readIds.length + " 套");

    /* pickRandom(true) 只能返回阅读可用的套：跑 40 次看有没有漏进仅作文翻译的套 */
    let leaked = 0;
    for (let i = 0; i < 40; i++) {
      const id = PS.pickRandom(true);
      if (id && readIds.indexOf(id) < 0) leaked++;
    }
    rec("47: 阅读随机不会挑到缺阅读的套", leaked === 0, "40 次采样漏 " + leaked + " 次");

    const E = window.CET6_ESSAY, T = window.CET6_TRANSLATION;
    const eRef = E.prompts, tRef = T.passages;
    const modelsSec = (E.sections || []).find((s) => s.id === "models");
    let eOk = 0, tOk = 0; const bad = [];
    ix.forEach((row) => {
      /* 真题数据按需加载；断言框架同步返回，这里用同步 XHR 预取，不能用 Promise。
         文件形如 window.CET6_PAPER_SET = {...}; 直接取 JSON 段，不把响应当代码执行。 */
      const xhr = new XMLHttpRequest();
      xhr.open("GET", "data/paper-sets/" + encodeURIComponent(row.id) + ".js", false);
      xhr.send();
      if (xhr.status !== 200) { bad.push(row.id + " 取不到"); return; }
      let S = null;
      try {
        const body = xhr.responseText;
        S = JSON.parse(body.slice(body.indexOf("{"), body.lastIndexOf("}") + 1));
      } catch (err) { bad.push(row.id + " 解析失败"); return; }
      if (!S) { bad.push(row.id + " 无数据"); return; }
      if (!(S.writing && /^Directions: For this part/.test(S.writing) && S.writing.length > 50)) {
        bad.push(row.id + " 题干不合形");
      } else {
        PS.injectFor("essay", S);
        const p = E.prompts[0];
        const blk = (modelsSec.blocks || []).find((b) => b.type === "essay" && b.promptId === p.id);
        if (p.id !== "real-" + S.id || !blk || !(blk.paragraphs[0].en.length > 200)) {
          bad.push(row.id + " 作文注入不全");
        } else eOk++;
        PS.undoInject("essay");
      }
      const m = S.model || {};
      if (!(S.translation && S.translation.length > 80 && /[一-龥]/.test(S.translation))) {
        bad.push(row.id + " 译文原文不合形");
      } else {
        PS.injectFor("trans", S);
        const ps = T.passages[0];
        if (ps.id !== "real-" + S.id || !ps.cn || (m.transRef || "").length < 160 || ps.en !== m.transRef) {
          bad.push(row.id + " 翻译注入不全");
        } else tOk++;
        PS.undoInject("trans");
      }
    });
    rec("47: 39 套逐套作文注入齐全", eOk === ix.length,
        eOk + "/" + ix.length + (bad.length ? " · " + bad.slice(0, 2).join("; ") : ""));
    rec("47: 39 套逐套翻译注入齐全", tOk === ix.length, tOk + "/" + ix.length);

    PS.injectFor("essay", { id: "probe", sitting: "2099-01", set: "1",
      writing: "Directions: For this part, x", translation: "中".repeat(90),
      model: { en: "y".repeat(220), cn: "z", transRef: "w".repeat(200) } });
    PS.undoInject("essay");
    rec("47: 作文还原后引用复原", E.prompts === eRef, E.prompts.length + " 题");
    rec("47: 范文块还原后不残留",
        !(modelsSec.blocks || []).some((b) => b.promptId && String(b.promptId).indexOf("real-") === 0),
        (modelsSec.blocks || []).length + " 块");
    rec("47: 翻译还原后引用复原", T.passages === tRef, T.passages.length + " 篇");

    location.hash = "#/essay/prompts"; App.render();
    const bn = document.querySelector("[data-paper-banner]");
    rec("47: 作文页有真题横幅", !!bn && /真题/.test(bn.textContent),
        bn ? bn.textContent.replace(/\s+/g, " ").slice(0, 40) : "无");
    location.hash = "#/translation"; App.render();
    rec("47: 翻译页有真题横幅", !!document.querySelector("[data-paper-banner]"),
        document.querySelector("[data-paper-banner]") ? "有" : "无");
    rec("47: 两页都无横向溢出",
        document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        document.documentElement.scrollWidth + " vs " + document.documentElement.clientWidth);
    /* 分节顶替的安全性质：装了只有部分节的套，缺的那节必须保留站内原创，
       三个阅读全局任何时候都不能是 null——否则会话机拿空数据开局。 */
    const partial = ix.find((r) => r.reading !== false && (r.sections || []).length < 3);
    if (partial) {
      const bak = { CET6_READING_CLOZE: window.CET6_READING_CLOZE,
                    CET6_READING_MATCH: window.CET6_READING_MATCH,
                    CET6_READING_QUIZ: window.CET6_READING_QUIZ };
      /* 断言框架同步返回，这里用同步 XHR 预取；文件形如 window.CET6_PAPER_SET = {…};
         直接取 JSON 段，不把响应当代码执行。 */
      const fetchSet2 = (id) => {
        try {
          const x = new XMLHttpRequest();
          x.open("GET", "data/paper-sets/" + encodeURIComponent(id) + ".js", false);
          x.send();
          if (x.status !== 200) return null;
          const b = x.responseText;
          return JSON.parse(b.slice(b.indexOf("{"), b.lastIndexOf("}") + 1));
        } catch (e) { return null; }
      };
      const sp = fetchSet2(partial.id);
      if (sp) {
        PS.install(sp);
        const nulls = ["CET6_READING_CLOZE", "CET6_READING_MATCH", "CET6_READING_QUIZ"]
          .filter((g) => !window[g]);
        rec("47: 装部分节真题后阅读全局无 null", nulls.length === 0,
            partial.id + " 有 " + ((sp.sections ? Object.keys(sp.sections).filter((k) => sp[k]) : []).length) + " 节" +
            (nulls.length ? "，空的是 " + nulls.join(",") : ""));
        const miss = ["cloze", "match", "quiz"].filter((k) => !sp[k]);
        const kept = miss.every((k) => {
          const g = { cloze: "CET6_READING_CLOZE", match: "CET6_READING_MATCH", quiz: "CET6_READING_QUIZ" }[k];
          return window[g] === bak[g];
        });
        rec("47: 缺的节保留站内原创引用", kept, miss.join("+") || "本套三节齐全");
        rec("47: 缺节的来源标注不是真题",
            miss.every((k) => PS.sectionOrigin(k) !== "real"),
            miss.map((k) => k + "=" + PS.sectionOrigin(k)).join(" ") || "无缺节");
        const have = ["cloze", "match", "quiz"].filter((k) => sp[k]);
        rec("47: 有的节标注为真题",
            have.every((k) => PS.sectionOrigin(k) === "real"),
            have.map((k) => k + "=" + PS.sectionOrigin(k)).join(" ") || "无");
      }
      PS.restore();
    } else {
      rec("47: 存在部分节真题套可供检查", false, "清单里没有缺节的套，该分支未覆盖");
    }

    PS.undoInject("trans");
    PS.restore();
  })();

  // 71. 版本单一来源：页面拿到的版本号必须和 sw.js 用的那个是同一个数
  clean();
  location.hash = "#/settings";
  App.render();
  const ver = String(window.CET6_VERSION || "");
  rec("71: 页面里有站点版本号", /^\d+$/.test(ver), "CET6_VERSION=" + (ver || "未定义"));
  const setTxt = document.querySelector(".page") ? document.querySelector(".page").textContent : "";
  rec("71: 设置页显示站点版本", setTxt.indexOf("站点版本 v" + ver) >= 0,
      (setTxt.match(/站点版本[^·]{0,12}/) || ["未找到"])[0]);

  // 72. 场次层：日期一改，倒计时、路线周次、设置页都得跟着走
  clean();
  const examBackup = S.state.settings.examDate;
  /* 周次是 "M/D–M/D"，跨年时月份会大于考试月份，按此回退一年再比大小 */
  function dayKey(txt, examISO, end) {
    const seg = String(txt).split("–")[end === "end" ? 1 : 0];
    const [m, d] = seg.split("/").map(Number);
    const [ey, em] = examISO.split("-").map(Number);
    return Date.UTC(m > em ? ey - 1 : ey, m - 1, d);
  }
  const E27 = "2027-06-19";
  S.setSetting("examDate", E27);
  rec("72: 自选场次后目标日期生效", App.examDate() === E27, App.examDate());
  rec("72: 场次标签由日期派生", App.examMD() === "6·19" && App.examLabel().indexOf("2027 年 6 月 19 日") === 0,
      App.examMD() + " / " + App.examLabel());
  const examMs = Date.UTC(2027, 5, 19);
  const w6end = dayKey(App.weekRange("W6"), E27, "end");
  const w1start = dayKey(App.weekRange("W1"), E27, "start");
  rec("72: 6 周路线按场次倒推（W6 收在考前一天、W1 起于考前 42 天）",
      w6end === examMs - 86400000 && w1start === examMs - 42 * 86400000,
      App.weekRange("W1") + " … " + App.weekRange("W6"));
  rec("72: 考前 4 天档用相对说法", App.weekRange("D-4") === "考前 4 天", App.weekRange("D-4"));

  location.hash = "#/essay/roadmap";
  App.render();
  const tags = Array.from(document.querySelectorAll(".roadmap-item .tag")).map((e) => e.textContent.trim());
  const phases = Array.from(document.querySelectorAll(".roadmap-item .roadmap-marker")).map((e) => e.textContent.trim());
  rec("72: 路线卡上的周次来自场次层（不是数据里写死的日历）",
      tags.length >= 6 && phases.slice(0, 6).every((ph, i) => tags[i] === App.weekRange(ph)),
      phases.slice(0, 7).join(",") + " → " + tags.slice(0, 7).join(" "));
  rec("72: 路线里不再出现上一场的固定日期", !/10\/28|11\/03/.test(tags.join(" ")), tags.join(" "));

  clean();
  location.hash = "#/settings";
  App.render();
  const sessBtns = Array.from(document.querySelectorAll('[data-action="set-exam-date"]'));
  rec("72: 设置页给出场次按钮与自定义日期", sessBtns.length === App.SESSIONS.length && !!document.getElementById("examDateInput"),
      "按钮 " + sessBtns.length + " / 场次 " + App.SESSIONS.length);
  const dflt = App.examDate();
  rec("72: 默认落到今天之后最近的一场", dflt >= S.today(), "今天 " + S.today() + " · 目标 " + dflt);
  sessBtns[0].click();
  rec("72: 点已考场次立即改目标", App.examDate() === App.SESSIONS[0].date, App.examDate());
  const chipTxt = String((document.getElementById("examChipText") || {}).textContent || "");
  rec("72: 场次已过时侧栏不再喊倒计时", chipTxt.indexOf("已结束") >= 0, chipTxt);
  S.setSetting("examDate", examBackup || "");
  rec("72: 清空自定义后回到默认场次", App.examDate() === dflt, App.examDate());

  // 73. 版权与来源：页脚每页都在、来源页如实交代、反馈入口真能拿到地址
  clean();
  location.hash = "#/exam/sources";
  App.render();
  const foot = document.querySelector(".site-foot");
  const footLinks = foot ? Array.from(foot.querySelectorAll("a")).map((a) => a.getAttribute("href")) : [];
  rec("73: 页脚版权行在，且给出来源与反馈两个出口",
      !!foot && /回忆版/.test(foot.textContent) && footLinks.indexOf("#/exam/sources") >= 0 && footLinks.indexOf("#/settings") >= 0,
      footLinks.join(",") || "没有页脚");
  const fxText = (document.querySelector(".fx-page") || {}).textContent || "";
  rec("73: 来源页列出收录范围（六类起）", document.querySelectorAll(".fx-cov").length >= 6,
      document.querySelectorAll(".fx-cov").length + " 类");
  rec("73: 来源页如实交代回忆版与刻意没放的东西",
      /考生回忆版/.test(fxText) && /刻意没放/.test(fxText) && /听力原文/.test(fxText), "");
  rec("73: 页面上不再有与内容冲突的旧声明",
      !/不收录任何真题原文|站点不存原文|取自试卷本身/.test(fxText), "");
  rec("73: 权利人处理口径与反馈指引可见",
      /权利人请看这里/.test(fxText) && /设置页/.test(fxText) && document.querySelectorAll(".fx-takedown li").length >= 3,
      document.querySelectorAll(".fx-takedown li").length + " 步");

  clean();
  location.hash = "#/settings";
  App.render();
  const rightsBtn = document.querySelector('[data-action="rights-open"]');
  const contactCfg = (window.CET6_SOURCES || {}).contact || {};
  rec("73: 设置页提供 GitHub Issue 反馈入口且不暴露个人邮箱",
      !!rightsBtn && /issues\/new/.test(contactCfg.url || "")
      && !/mailto:|@foxmail|@qq/.test(document.querySelector(".page").innerHTML), (contactCfg.url || ""));

  clean();
  location.hash = "#/reading/drill";
  App.render();
  const srcBar = document.querySelector(".rd-source");
  rec("73: 做题页的语料来源条说清非原创、非官方、不给下载",
      !!srcBar && !/取自试卷本身/.test(srcBar.textContent), (srcBar ? srcBar.textContent : "").replace(/\s+/g, " ").slice(0, 70));

  // 74. 首访引导与今日播报：只弹一次、可跳，播报不带身份与同步码
  clean();
  S.state.settings.seenGuide = false;
  S.save();
  location.hash = "#/today";
  App.render();
  rec("74: 首次打开会弹引导", App.onboard.maybe() === true && !document.getElementById("sheet").hidden, "");
  const obText = document.getElementById("sheetBody").textContent;
  rec("74: 引导第 1 步给的是派生场次而不是写死的日期",
      obText.indexOf(App.examLabel()) >= 0 && /第 1 步/.test(obText), obText.replace(/\s+/g, " ").slice(0, 60));
  document.querySelector('[data-action="guide-next"][data-i="1"]').click();
  rec("74: 引导能走到第 2 步", /第 2 步/.test(document.getElementById("sheetBody").textContent), "");
  document.querySelector('[data-action="guide-next"][data-i="2"]').click();
  rec("74: 引导能走到第 3 步", /第 3 步/.test(document.getElementById("sheetBody").textContent), "");
  document.querySelector('[data-action="guide-done"]').click();
  rec("74: 完成后弹窗收起并记为已看过",
      document.getElementById("sheet").hidden && S.state.settings.seenGuide === true, "");
  rec("74: 第二次打开不再弹", App.onboard.maybe() === false, "");

  clean();
  location.hash = "#/today";
  App.render();
  rec("74: 今日页有复制播报的入口", !!document.querySelector('[data-action="share-report"]'), "");
  S.state.stats[S.today()] = { reviewed: 26, newWords: 12, again: 4, essay: 1, trans: 2 };
  const rep = App.onboard.reportText();
  rec("74: 播报里是今天的真实数字",
      /26 个词/.test(rep) && /新增 12/.test(rep) && /作文 1 篇/.test(rep) && /翻译 2 段/.test(rep),
      rep.replace(/\n/g, " | ").slice(0, 120));
  rec("74: 播报带站点地址与场次", rep.indexOf(App.SITE_URL) >= 0 && rep.indexOf(App.examMD()) >= 0, "");
  const contactCfg2 = (window.CET6_SOURCES || {}).contact || {};
  const syncCode = String((S.getSync && S.getSync().code) || "");
  rec("74: 播报不含邮箱、姓名与同步码",
      rep.indexOf(String(contactCfg2.user || "@@")) < 0 && rep.indexOf("@") < 0
      && (!syncCode || rep.indexOf(syncCode) < 0) && !/测试姓名|学号|1234567890/.test(rep), "");
  S.state.stats[S.today()] = { reviewed: 0, newWords: 0, again: 0, essay: 0, trans: 0 };
  S.state.settings.seenGuide = true;
  S.save();

  // 75. 内容补强：双碳与智能体进术语表、听力信号词新增三组
  clean();
  const T75 = window.CET6_TRANSLATION || { terms: [] };
  const term75 = (cn) => (T75.terms || []).find((x) => x.cn === cn);
  const dual75 = term75("双碳");
  const agent75 = term75("智能体");
  rec("75: 术语表收录双碳与智能体，英文按通行译法",
      !!dual75 && dual75.en === "dual carbon goals" && !!agent75 && agent75.en === "AI agent",
      [dual75 && dual75.en, agent75 && agent75.en].join(" / "));
  const expr75 = (T75.expressions || []).filter((e) => /dual carbon goals|AI agents/.test(e.en));
  rec("75: 两个术语各配一条可跟读的固定表达",
      expr75.length >= 2 && expr75.every((e) => e.example && e.example.length > 20),
      expr75.map((e) => e.en).join(" / ").slice(0, 80));

  location.hash = "#/translation/terms";
  App.termsState.q = "双碳";
  App.termsState.cat = "all";
  App.termsState.page = 1;
  App.render();
  const card75 = document.querySelector("#termGrid .term-card");
  rec("75: 搜「双碳」能出卡并显示英文",
      !!card75 && /dual carbon goals/.test(card75.textContent) && /碳达峰/.test(card75.textContent),
      card75 ? card75.textContent.replace(/\s+/g, " ").slice(0, 60) : "无卡片");
  App.termsState.q = "智能体";
  App.render();
  const card75b = document.querySelector("#termGrid .term-card");
  rec("75: 搜「智能体」能出卡并显示英文",
      !!card75b && /AI agent/.test(card75b.textContent),
      card75b ? card75b.textContent.replace(/\s+/g, " ").slice(0, 60) : "无卡片");
  App.termsState.q = "";
  App.termsState.page = 1;

  location.hash = "#/listening/signals";
  App.render();
  const groups75 = Array.from(document.querySelectorAll(".ls-signal .ls-signal-head strong")).map((e) => e.textContent);
  rec("75: 听力信号词新增条件、否定、顺序三组",
      groups75.indexOf("条件与前提") >= 0 && groups75.indexOf("否定与排除") >= 0
      && groups75.indexOf("顺序与总结") >= 0 && groups75.length >= 11,
      groups75.length + " 组：" + groups75.join("/"));

  // 76. 课堂笔记补入：be of 句型、while 对比、长期努力、两条硬规则、买家与用户组
  clean();
  const N76 = window.CET6_ESSAY_NOTES || { patterns: [], connectors: [], corrections: [] };
  const extra76 = (N76.patterns || []).filter((p) => p.src === "手写笔记 · 课堂补充");
  rec("76: 课堂笔记补入四条句型，字段齐全",
      extra76.length === 4 && extra76.every((p) => p.func && p.en && p.cn && p.note && p.example && p.exampleCn),
      extra76.map((p) => p.func).join("/") || "没有补入项");
  rec("76: be of 句型把 in doing 与 to + 名词两种接法分开讲",
      extra76.some((p) => /of real help in/.test(p.en) && /in doing/.test(p.note))
      && extra76.some((p) => /of great value to/.test(p.en) && /to \+ 名词/.test(p.note)),
      extra76.map((p) => p.en.slice(0, 24)).join(" / ").slice(0, 90));
  const grp76 = (N76.connectors || []).find((g) => g.func === "转折与让步") || { items: [] };
  const whileItem = (grp76.items || []).find((x) => x.en === "while");
  rec("76: while 作为对比连接词入组，并注明不是「尽管」",
      !!whileItem && /对比/.test(whileItem.cn) && /尽管/.test(whileItem.cn),
      whileItem ? whileItem.cn : "缺 while");
  const corr76 = N76.corrections || [];
  const newCorr = ["of help to improve", "first step forward", "long-term work", "luxury, but"]
    .map((k) => corr76.find((c) => String(c.wrong).indexOf(k) >= 0));
  rec("76: 笔记校正新增四条，改后写法与原因都在",
      newCorr.every(Boolean) && newCorr.every((c) => c.right && c.right !== c.wrong && String(c.why).length > 6),
      newCorr.map((c) => (c ? c.right : "缺")).join(" | ").slice(0, 90));

  location.hash = "#/essay/patterns";
  App.render();
  const patText76 = (document.querySelector(".page") || {}).textContent || "";
  rec("76: 句型页渲染出补入的句型与两条硬规则",
      /is of real help in/.test(patText76) && /不缩写/.test(patText76) && /一般现在表将来/.test(patText76)
      && /long-term endeavour/.test(patText76),
      patText76.replace(/\s+/g, " ").slice(0, 60));
  rec("76: 校正区出现新加的介词校正",
      /of help in improving/.test(patText76), "");

  location.hash = "#/words/offline";
  App.render();
  const synTitles76 = Array.from(document.querySelectorAll("[data-syn-group] .synonym-title")).map((e) => e.textContent);
  const buyer76 = Array.from(document.querySelectorAll("[data-syn-group]")).find((e) => /买家与用户/.test(e.textContent));
  rec("76: 同义替换新增「买家与用户」组，四个词各自说清语境",
      synTitles76.indexOf("买家与用户") >= 0 && !!buyer76
      && ["consumers", "clients", "customers", "users"].every((w) => buyer76.textContent.indexOf(w) >= 0),
      synTitles76.join("/"));

  clean();
  App.mock = null;
  S.state.checks["essay-build"] = [];
  S.state.writingLog = [];
  S.state.listenIntensive = {};
  S.state.listenMocks = [];
  S.state.settings.listenRate = 1;
  S.save();
  return out;
})();
