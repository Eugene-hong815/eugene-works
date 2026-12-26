/* =========================================================
   双端同步：个人同步码 + 云端快照
   ========================================================= */
App.sync = (function () {
  const S = App.store;
  const U = App.util;
  const CODE_RE = /^[A-Za-z0-9_-]{16,128}$/;

  let running = false;
  let timer = null;
  let pendingConflict = null;
  /* 用户点过「稍后处理」后，自动同步不再反复弹同一张冲突卡；
     手动点同步、冲突真正解决或断开重连时恢复。 */
  let conflictSnoozed = false;
  let initialized = false;
  let sweepTimer = null;
  const SYNC_EVERY_MS = 5 * 60 * 1000;

  function api(action, body) {
    return fetch(`/functions/v1/app?action=${action}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body)
    }).then(async (res) => {
      let data = null;
      try { data = await res.json(); } catch (e) {}
      return { status: res.status, data: data || { error: "invalid_response" } };
    });
  }

  function genCode() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function syncLink(code) {
    return `${location.origin}${location.pathname}#/settings/sync/${encodeURIComponent(code)}`;
  }

  function timeLabel(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      return sameDay
        ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
        : `${d.getMonth() + 1}月${d.getDate()}日`;
    } catch (e) {
      return "";
    }
  }

  function statusInfo() {
    const s = S.getSync();
    if (!s.code) return { key: "off", text: "云同步未开启" };
    if (pendingConflict) return { key: "conflict", text: "待处理同步冲突" };
    if (running) return { key: "syncing", text: "同步中…" };
    if (s.lastError) return { key: "error", text: navigator.onLine === false ? "离线，待同步" : "同步失败，点此重试" };
    if (s.dirty) return { key: "dirty", text: "有本地更改" };
    if (s.lastSyncedAt) return { key: "synced", text: `已同步 · ${timeLabel(s.lastSyncedAt)}` };
    return { key: "idle", text: "等待首次同步" };
  }

  function updateUI() {
    const info = statusInfo();
    const btn = document.getElementById("syncStatusBtn");
    const text = document.getElementById("syncStatusText");
    if (btn) btn.dataset.state = info.key;
    if (text) text.textContent = info.text;
    const st = document.getElementById("syncSettingsStatus");
    if (st) {
      st.textContent = info.text;
      st.dataset.state = info.key;
      st.className = `tag sync-tag ${info.key === "synced" ? "green" : info.key === "conflict" || info.key === "error" ? "danger" : info.key === "dirty" ? "gold" : "plain"}`;
    }
    const cloudVersion = document.getElementById("syncCloudVersion");
    if (cloudVersion) cloudVersion.textContent = `v${S.getSync().version || 0}`;
    const last = document.getElementById("syncLastTime");
    if (last) last.textContent = S.getSync().lastSyncedAt ? timeLabel(S.getSync().lastSyncedAt) : "—";
  }

  function setRunning(value) {
    running = value;
    updateUI();
  }

  function applyRemote(server) {
    S.replaceState(server.state);
    S.setSync({
      version: server.version,
      dirty: false,
      lastSyncedAt: new Date().toISOString(),
      lastError: ""
    });
    pendingConflict = null;
    setRunning(false);
    updateUI();
    App.render();
    U.toast("已同步云端进度");
  }

  async function push({ baseVersion, auto = false, force = false } = {}) {
    const s = S.getSync();
    if (!s.code) return { ok: false, reason: "no_code" };
    // 本机还没和云端对齐过（version 0）时先拉一次，避免直接上传覆盖另一台设备的进度。
    // force 用于冲突已由用户处理（合并 / 以本机为准）后的写入，此时 baseVersion 已是云端版本。
    if (!force && !s.version && baseVersion !== 0) {
      const first = await pull({ auto, allowPush: false });
      if (first.conflict || first.applied || !first.ok) return first;
      baseVersion = S.getSync().version || 0;
    }
    const payload = { key: s.code, state: S.snapshotForSync(), baseVersion };
    let r;
    try {
      r = await api("push", payload);
    } catch (e) {
      S.setSync({ lastError: "network" });
      updateUI();
      if (!auto) U.toast("网络不可用，稍后重试");
      return { ok: false, error: "network" };
    }
    if (r.status === 200 && r.data && r.data.ok === true) {
      S.setSync({
        version: r.data.version,
        dirty: false,
        lastSyncedAt: new Date().toISOString(),
        lastError: ""
      });
      pendingConflict = null;
      conflictSnoozed = false;
      updateUI();
      if (!auto) U.toast("已同步到云端");
      return { ok: true, version: r.data.version };
    }
    if (r.status === 404 && r.data && r.data.error === "not_found") {
      return push({ baseVersion: 0, auto, force: true });
    }
    if (r.status === 409 && r.data && r.data.error === "conflict" && r.data.state) {
      pendingConflict = {
        server: { state: r.data.state, version: r.data.version, updatedAt: r.data.updatedAt },
        localVersion: s.version
      };
      updateUI();
      showConflict();
      return { ok: false, conflict: true };
    }
    S.setSync({ lastError: r.data?.error || "network" });
    updateUI();
    if (!auto) U.toast("同步失败，请稍后重试");
    return { ok: false, error: r.data?.error || "network" };
  }

  async function pull({ auto = false, allowPush = true } = {}) {
    const s = S.getSync();
    if (!s.code) return { ok: false, reason: "no_code" };
    let r;
    try {
      r = await api("pull", { key: s.code });
    } catch (e) {
      S.setSync({ lastError: "network" });
      updateUI();
      if (!auto) U.toast("网络不可用，稍后重试");
      return { ok: false, error: "network" };
    }
    if (r.status !== 200 || !r.data || r.data.ok !== true) {
      S.setSync({ lastError: r.data?.error || "network" });
      updateUI();
      if (!auto) U.toast("同步失败，请稍后重试");
      return { ok: false, error: r.data?.error || "network" };
    }
    const server = r.data;
    if (!server.state || !server.version) {
      return allowPush ? push({ baseVersion: 0, auto }) : { ok: true, empty: true };
    }
    const localVersion = s.version || 0;
    if (server.version === localVersion) {
      const localGrades = Object.keys(S.state.fullGrades || {}).length + Object.keys(S.state.fullKnown || {}).length;
      const remoteGrades = Object.keys((server.state && server.state.fullGrades) || {}).length;
      const localCustom = (S.state.customWords || []).length;
      const remoteCustom = ((server.state && server.state.customWords) || []).length;
      const localTransMiss = Object.keys(S.state.transMiss || {}).length;
      const remoteTransMiss = Object.keys((server.state && server.state.transMiss) || {}).length;
      const localUsage = Object.keys(S.state.usageDrill || {}).length;
      const remoteUsage = Object.keys((server.state && server.state.usageDrill) || {}).length;
      const missingRemoteFields = (localGrades > 0 && remoteGrades === 0)
        || (localCustom > 0 && remoteCustom === 0)
        || (localTransMiss > 0 && remoteTransMiss === 0)
        || (localUsage > 0 && remoteUsage === 0);
      if (allowPush && (s.dirty || missingRemoteFields)) return push({ baseVersion: localVersion, auto });
      S.setSync({ lastSyncedAt: new Date().toISOString(), lastError: "" });
      updateUI();
      return { ok: true, noop: true };
    }
    if (server.version > localVersion) {
      if (!allowPush) {
        pendingConflict = { server, localVersion };
        updateUI();
        showConflict();
        return { ok: false, conflict: true };
      }
      if (!s.dirty || !S.hasMeaningfulProgress()) {
        applyRemote(server);
        return { ok: true, applied: true };
      }
      pendingConflict = { server, localVersion };
      updateUI();
      showConflict();
      return { ok: false, conflict: true };
    }
    return allowPush ? push({ baseVersion: server.version, auto }) : { ok: true, stale: true };
  }

  async function syncNow({ manual = false } = {}) {
    if (manual) conflictSnoozed = false;
    if (conflictSnoozed) return { ok: false, reason: "conflict_snoozed" };
    if (!S.getSync().code) {
      if (manual) {
        location.hash = "#/settings";
        U.toast("先在设置里生成或输入同步码");
      }
      return { ok: false, reason: "no_code" };
    }
    if (running) return { ok: false, reason: "busy" };
    if (navigator.onLine === false) {
      S.setSync({ lastError: "offline" });
      updateUI();
      if (manual) U.toast("当前离线，联网后会自动同步");
      return { ok: false, error: "offline" };
    }
    setRunning(true);
    S.setSync({ lastError: "" });
    try {
      return await pull({ auto: !manual });
    } catch (e) {
      S.setSync({ lastError: "network" });
      if (manual) U.toast("同步失败，请稍后重试");
      return { ok: false, error: "network" };
    } finally {
      setRunning(false);
      updateUI();
    }
  }

  function onLocalChange() {
    if (!S.getSync().code) return;
    S.setSync({ dirty: true, lastError: "" });
    updateUI();
    /* 冲突还没处理完就先不自动推，免得每改一次又弹一次冲突卡 */
    if (conflictSnoozed) return;
    clearTimeout(timer);
    timer = setTimeout(() => { syncNow({ manual: false }); }, 2000);
  }

  function showConflict() {
    if (!pendingConflict) return;
    const remoteVersion = pendingConflict.server.version;
    U.openSheet("同步冲突", `<p class="small muted" style="line-height:1.8">云端是 <strong>v${remoteVersion}</strong>，本机是 <strong>v${S.getSync().version || 0}</strong>，两边都有改动。全词分档和我的生词可以两边都留下，其余进度只能保留一边。</p>
      <div class="row" style="margin-top:18px">
        <button class="btn primary" data-action="sync-merge-lexicon">合并两边词表</button>
        <button class="btn soft" data-action="sync-use-cloud">用云端覆盖本机</button>
        <button class="btn ghost" data-action="sync-use-local">用本机覆盖云端</button>
      </div>
      <p class="tiny faint" style="margin-top:12px">“合并两边词表”会把两个设备标过的弱词都留下（同一词取更弱的一档），生词取并集；作文草稿、笔记和抽背记录仍以本机为准。不确定就选这个。</p>
      <div class="row" style="margin-top:14px"><button class="btn ghost sm" data-action="sync-later">稍后处理</button></div>`);
  }

  function generateCode() {
    if (S.getSync().code) {
      U.toast("已经有同步码了");
      return;
    }
    const code = genCode();
    S.setSync({ code, version: 0, dirty: true, lastSyncedAt: "", lastError: "" });
    updateUI();
    U.toast("同步码已生成，正在上传本机进度");
    App.render();
    syncNow({ manual: false });
  }

  function connectCode(code, { silent = false } = {}) {
    const clean = String(code || "").trim();
    if (!CODE_RE.test(clean)) {
      U.toast("同步码格式不对，应为 16–128 位字母或数字");
      return false;
    }
    /* 同一台设备重复打开同一条同步链接：保留已对齐的版本和上次同步时间。
       以前这里会无条件清零，下一次 pull 看到云端版本更高、本机又有进度，
       就凭空弹一次「同步冲突」。 */
    if (clean === S.getSync().code) {
      updateUI();
      if (!silent) U.toast("这个同步码已经连接");
      syncNow({ manual: false });
      return true;
    }
    S.setSync({
      code: clean,
      version: 0,
      dirty: S.hasMeaningfulProgress(),
      lastSyncedAt: "",
      lastError: ""
    });
    updateUI();
    if (!silent) U.toast("已连接同步码，正在拉取云端进度");
    syncNow({ manual: false });
    return true;
  }

  function disconnect() {
    if (!confirm("断开同步？云端进度不会删除，但本机将不再自动同步。")) return;
    S.clearSync();
    pendingConflict = null;
    conflictSnoozed = false;
    updateUI();
    U.toast("已断开同步");
    App.render();
  }

  function useCloud() {
    if (!pendingConflict) return;
    const server = pendingConflict.server;
    pendingConflict = null;
    U.closeSheet();
    applyRemote(server);
  }

  async function useLocal() {
    if (!pendingConflict) return;
    const base = pendingConflict.server.version;
    pendingConflict = null;
    U.closeSheet();
    await push({ baseVersion: base, auto: false, force: true });
    App.render();
  }

  function later() {
    pendingConflict = null;
    conflictSnoozed = true;
    U.closeSheet();
    updateUI();
  }

  async function mergeBoth() {
    if (!pendingConflict) return { ok: false, reason: "no_conflict" };
    const server = pendingConflict.server;
    pendingConflict = null;
    U.closeSheet();
    const r = S.mergeVocabulary(server.state);
    if (App.rebuildWords) App.rebuildWords();
    App.render();
    const res = await push({ baseVersion: server.version, auto: false, force: true });
    if (res.ok) {
      const parts = [`已合并 ${r.graded} 个全词分档`];
      if (r.recovered) parts.push(`云端补回 ${r.recovered}`);
      if (r.addedWords) parts.push(`新增生词 ${r.addedWords}`);
      U.toast(parts.join("，"));
    }
    return res;
  }

  function copyCode() {
    const code = S.getSync().code;
    if (!code) { U.toast("还没有同步码"); return; }
    U.copy(code);
  }

  function copyLink() {
    const code = S.getSync().code;
    if (!code) { U.toast("还没有同步码"); return; }
    U.copy(syncLink(code));
  }

  /* 退出/切后台时的兜底保存：keepalive 请求在页面卸载后仍会被发出去。
     只推不拉——页面都要关了，没时间处理冲突。 */
  function exitFlush() {
    const s = S.getSync();
    if (!s.code || !s.dirty || navigator.onLine === false) return;
    if (exitFlush.last === s.dirty && exitFlush.stamp === S.getRevision()) return;
    try {
      exitFlush.last = s.dirty;
      exitFlush.stamp = S.getRevision();
      fetch("/functions/v1/app?action=push", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ key: s.code, state: S.snapshotForSync(), baseVersion: s.version || 0 }),
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  }

  function init() {
    if (initialized) return;
    initialized = true;
    if (S.getSync().code) setTimeout(() => syncNow({ manual: false }), 700);
    updateUI();
    window.addEventListener("online", () => {
      updateUI();
      if (S.getSync().code) syncNow({ manual: false });
    });
    window.addEventListener("offline", updateUI);
    /* 每 5 分钟扫一次：把另一台设备上的改动拉下来，也顺带补上漏推的改动。
       有改动时仍是本地改完 2 秒内先推一次，这一趟是兜底。 */
    sweepTimer = setInterval(() => {
      if (S.getSync().code && navigator.onLine !== false && !running) syncNow({ manual: false });
    }, SYNC_EVERY_MS);
    /* 切后台 / 关页面前，把没推上去的改动塞出去 */
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") exitFlush();
    });
    window.addEventListener("pagehide", exitFlush);
    /* 还有改动没同步就关页面，先提醒一次（浏览器只允许显示通用文案） */
    window.addEventListener("beforeunload", (e) => {
      const s = S.getSync();
      if (!s.code) return undefined;
      if (!s.dirty && !running) return undefined;
      e.preventDefault();
      e.returnValue = "还有改动没同步到云端，确定离开吗？";
      return e.returnValue;
    });
  }

  App.actions["sync-now"] = () => syncNow({ manual: true });
  App.actions["sync-generate"] = () => generateCode();
  App.actions["sync-connect"] = () => {
    const input = document.getElementById("syncCodeInput");
    if (input) connectCode(input.value);
  };
  App.actions["copy-site-url"] = () => U.copy(App.SITE_URL || location.origin + "/");
  App.actions["sync-copy-code"] = copyCode;
  App.actions["sync-copy-link"] = copyLink;
  App.actions["sync-disconnect"] = disconnect;
  App.actions["sync-use-cloud"] = useCloud;
  App.actions["sync-use-local"] = useLocal;
  App.actions["sync-merge-lexicon"] = mergeBoth;
  App.actions["sync-later"] = later;

  return {
    init, updateUI, statusInfo, syncNow, pull, push,
    syncLink, generateCode, connectCode, disconnect, copyCode, copyLink,
    onLocalChange, mergeBoth, exitFlush,
    EVERY_MS: SYNC_EVERY_MS,
    snoozed: () => conflictSnoozed
  };
})();
