/* 学习页 v2：侧栏三态 → 阅读舞台 → 容器字号。
   设备偏好单独存 localStorage，不进同步快照；主题、语速等仍走原设置。
   三态：expanded 250 / rail 76 / hidden 0；专注模式再隐藏全部 chrome。 */
(function () {
  const KEY = "cet6.study.v2";
  const DEFAULT = { sidebar: "rail", typeScale: 1, focus: false, motion: "system", chips: false };
  const VALID_SIDEBAR = ["expanded", "rail", "hidden"];
  const VALID_SCALE = [1, 1.1, 1.2];

  function read() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    const prefs = Object.assign({}, DEFAULT, raw && typeof raw === "object" ? raw : {});
    if (VALID_SIDEBAR.indexOf(prefs.sidebar) < 0) prefs.sidebar = DEFAULT.sidebar;
    prefs.typeScale = VALID_SCALE.indexOf(Number(prefs.typeScale)) >= 0 ? Number(prefs.typeScale) : 1;
    prefs.focus = !!prefs.focus;
    prefs.motion = prefs.motion === "reduced" ? "reduced" : "system";
    return prefs;
  }
  function save(prefs) {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  const V2 = {
    prefs: read(),
    lastRoute: null,
    lastVocab: false
  };

  V2.save = function () { save(V2.prefs); };

  /* 每次 App.render 调一次：路由 + 词汇页决定侧栏状态，状态决定舞台。
     非词汇页沿用原来的侧栏偏好（收起 = 图标栏），不让学习页的选择污染作文/翻译。 */
  V2.apply = function (route, vocabRoute) {
    V2.lastRoute = route;
    V2.lastVocab = !!vocabRoute;
    const prefs = V2.prefs;
    const isStudy = !!route && route.view === "fullStudy";
    let state;
    if (isStudy && prefs.focus) state = "focus";
    else if (vocabRoute) state = prefs.sidebar;
    else state = (App.store && App.store.state.settings.sidebarCollapsed) ? "rail" : "expanded";

    const body = document.body;
    body.classList.toggle("sidebar-collapsed", state === "rail");
    body.classList.toggle("study-hidden", state === "hidden");
    body.classList.toggle("study-focus", state === "focus");
    body.classList.toggle("vocab-focus", !!vocabRoute && state !== "expanded");
    body.classList.toggle("route-study", isStudy);
    body.classList.toggle("study-motion-reduced", prefs.motion === "reduced");
    body.dataset.studySidebar = state;
    document.documentElement.style.setProperty("--type-scale", prefs.typeScale);
    return state;
  };

  V2.refresh = function () {
    if (V2.lastRoute) V2.apply(V2.lastRoute, V2.lastVocab);
  };

  V2.cycleSidebar = function () {
    if (!V2.lastVocab) {
      const S = App.store;
      S.setSetting("sidebarCollapsed", !S.state.settings.sidebarCollapsed);
      V2.apply(V2.lastRoute || {}, false);
      return;
    }
    const i = VALID_SIDEBAR.indexOf(V2.prefs.sidebar);
    V2.prefs.sidebar = VALID_SIDEBAR[(i + 1) % VALID_SIDEBAR.length];
    V2.save();
    V2.refresh();
  };

  V2.setSidebar = function (state) {
    if (VALID_SIDEBAR.indexOf(state) < 0) return;
    V2.prefs.sidebar = state;
    V2.save();
    V2.refresh();
  };

  V2.setScale = function (scale) {
    const n = Number(scale);
    if (VALID_SCALE.indexOf(n) < 0) return;
    V2.prefs.typeScale = n;
    V2.save();
    document.documentElement.style.setProperty("--type-scale", n);
    document.dispatchEvent(new CustomEvent("study-scale-change", { detail: { scale: n } }));
  };

  V2.bumpScale = function (dir) {
    const i = VALID_SCALE.indexOf(V2.prefs.typeScale);
    const next = VALID_SCALE[Math.max(0, Math.min(VALID_SCALE.length - 1, i + (dir > 0 ? 1 : -1)))];
    if (next !== V2.prefs.typeScale) {
      V2.setScale(next);
      const label = next === 1 ? "标准" : next === 1.1 ? "大" : "特大";
      if (App.util) App.util.toast("学习页字号：" + label);
    } else if (App.util) {
      App.util.toast(dir > 0 ? "已经是最大字号" : "已经是最小字号");
    }
  };

  V2.setMotion = function (motion) {
    V2.prefs.motion = motion === "reduced" ? "reduced" : "system";
    V2.save();
    V2.refresh();
  };

  V2.setFocus = function (on) {
    V2.prefs.focus = !!on;
    V2.save();
    V2.refresh();
  };

  /* 侧栏图标栏：原生 title + aria-label，hover 有说明，读屏也有名字。 */
  function labelSidebar() {
    document.querySelectorAll(".sidebar .side-nav a").forEach((a) => {
      const span = a.querySelector("span:not(.nav-badge)");
      const label = span ? String(span.textContent || "").trim() : "";
      if (label) {
        a.setAttribute("data-label", label);
        a.setAttribute("title", label);
        if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", label);
      }
    });
    const toggle = document.querySelector(".sidebar-toggle");
    if (toggle && !toggle.dataset.v2Bound) {
      toggle.dataset.v2Bound = "1";
      toggle.setAttribute("title", "收起 / 展开侧栏");
    }
  }
  labelSidebar();

  App.actions["study-sidebar-set"] = (el) => {
    V2.setSidebar(el && el.dataset ? el.dataset.state : "");
    if (location.hash.indexOf("#/settings") === 0) App.render();
  };
  App.actions["study-type-scale"] = (el) => {
    V2.setScale(el && el.dataset ? el.dataset.scale : 1);
    if (location.hash.indexOf("#/settings") === 0) App.render();
  };
  App.actions["study-motion-set"] = (el) => {
    V2.setMotion(el && el.dataset ? el.dataset.motion : "system");
    if (location.hash.indexOf("#/settings") === 0) App.render();
  };
  App.actions["study-focus-default"] = (el) => {
    V2.setFocus(el && el.dataset ? el.dataset.on === "1" : !V2.prefs.focus);
    if (location.hash.indexOf("#/settings") === 0) App.render();
  };
  App.actions["study-focus-toggle"] = () => {
    if (!V2.lastRoute || V2.lastRoute.view !== "fullStudy") {
      App.util.toast("专注模式只在每日记忆里可用");
      return;
    }
    V2.setFocus(!V2.prefs.focus);
    App.render();
  };
  App.actions["study-chips-toggle"] = () => {
    const box = document.getElementById("fsChips");
    const btn = document.querySelector(".fs-strip-toggle");
    if (!box) return;
    box.hidden = !box.hidden;
    if (btn) btn.setAttribute("aria-expanded", box.hidden ? "false" : "true");
  };
  App.actions["study-help-toggle"] = () => {
    const help = document.getElementById("fsHelp");
    if (!help) return;
    help.hidden = !help.hidden;
    const btn = document.querySelector(".fs-help-open");
    if (btn) btn.setAttribute("aria-expanded", help.hidden ? "false" : "true");
  };

  App.studyV2 = V2;
})();
