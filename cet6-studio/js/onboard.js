/* 首次访问引导 + 今日学习播报
 *
 * 引导解决的是「陌生人拿到链接进来不知道干嘛」：三步、随时可跳、只弹一次。
 * 播报解决的是「分享」：能被转出去的是学习成果，不是站点宣传语。
 * 两者都不写身份：播报文本里不出现姓名、邮箱与同步码。
 */
(function () {
  const S = App.store;
  const U = App.util;

  function stepHTML(i) {
    const days = S.examDays();
    if (i === 0) {
      return `<div class="ob-step">
        <p class="ob-kicker">第 1 步 / 共 3 步 · 定场次</p>
        <h3>这次考的是哪天？</h3>
        <p class="small muted">倒计时、考前 6 周路线和考场流程页都按这一场排。下一场官方还没公告日期，站内先按历年规律预估，公告之后改成准考证那天即可。</p>
        <p class="ob-now">当前目标：<strong>${U.esc(App.examLabel())}（周${U.esc(App.examWeekday())}）</strong>
          <span class="tiny faint">${days > 0 ? "还有 " + days + " 天" : days === 0 ? "就是今天" : "这一场已考完"}</span></p>
        <div class="row ob-acts">
          <button class="btn sm primary" data-action="guide-next" data-i="1">就用这场</button>
          <button class="btn sm ghost" data-action="guide-settings">我自己改日期</button>
        </div>
      </div>`;
    }
    if (i === 1) {
      const on = !!(S.getSync && S.getSync().code);
      return `<div class="ob-step">
        <p class="ob-kicker">第 2 步 / 共 3 步 · 换设备</p>
        <h3>进度默认只存在这台设备</h3>
        <p class="small muted">要在手机和电脑之间接着背，就生成一个同步码：它既是连接凭证也是加密口令，云端只存它的哈希值。不需要跨设备就直接跳过，随时能在设置页里再开。</p>
        <div class="row ob-acts">
          <button class="btn sm ${on ? "ghost" : "primary"}" data-action="guide-next" data-i="2">${on ? "已开启，继续" : "去开启同步"}</button>
          <button class="btn sm ghost" data-action="guide-next" data-i="2">只用这一台，跳过</button>
        </div>
      </div>`;
    }
    const graded = Object.keys(S.state.fullGrades || {}).length;
    return `<div class="ob-step">
      <p class="ob-kicker">第 3 步 / 共 3 步 · 今天做什么</p>
      <h3>${graded ? "接着练" : "先给词汇摸个底"}</h3>
      <p class="small muted">${graded
        ? "复习板会把不认识的排在前面；作文、翻译、阅读、听力各自独立计时，想练哪块进哪块。"
        : "核心词书先过一组，站内才知道你哪些词不熟；之后复习板、弱词队列和掌握曲线才有依据。"}</p>
      <div class="row ob-acts">
        <a class="btn sm primary" href="#/words/core" data-action="guide-done">${graded ? "继续复习" : "开始第一组"}</a>
        <a class="btn sm ghost" href="#/review" data-action="guide-done">看复习板</a>
        <button class="btn sm ghost" data-action="guide-done">以后再说</button>
      </div>
    </div>`;
  }

  function open(i) {
    U.openSheet("开始使用前，30 秒", `
      <div class="ob-wrap">
        ${stepHTML(i)}
        <p class="tiny faint ob-foot">跳过不影响任何功能。这三步只在第一次打开时出现，之后可在<a href="#/guide">使用指南</a>回看；
        内容与来源见<a href="#/exam/sources">来源与版权</a>。</p>
      </div>`);
    return true;
  }

  App.actions["guide-next"] = (el) => open(Number(el.dataset.i) || 0);
  App.actions["guide-settings"] = () => {
    S.setSetting("seenGuide", true);
    U.closeSheet();
    location.hash = "#/settings";
    App.render();
  };
  App.actions["guide-done"] = () => { S.setSetting("seenGuide", true); U.closeSheet(); };

  App.onboard = {
    open: open,
    /* 从同步链接进来的访客已经在设置页了，别再弹一层 */
    maybe() {
      if (S.state.settings.seenGuide) return false;
      if (String(location.hash || "").indexOf("#/settings") === 0) return false;
      return open(0);
    },
    reportText() {
      const d = S.statsFor(S.today());
      const days = S.examDays();
      const rd = App.readingStats ? App.readingStats() : null;
      const ls = App.listeningStats ? App.listeningStats() : null;
      const cs = App.coreStats ? App.coreStats() : null;
      const bits = [];
      if (d.reviewed) bits.push("复习 " + d.reviewed + " 个词（新增 " + (d.newWords || 0) + "、回炉 " + (d.again || 0) + "）");
      if (cs && cs.mastered) bits.push("核心词已掌握 " + cs.mastered + " 个");
      if (rd && rd.today && rd.today.total) bits.push("阅读 " + rd.today.total + " 题对 " + rd.today.right + " 题");
      if (ls && ls.today) bits.push("听力练了 " + ls.today + " 组");
      if (d.essay) bits.push("限时作文 " + d.essay + " 篇");
      if (d.trans) bits.push("翻译 " + d.trans + " 段");
      const head = "【六级冲刺台 · " + U.fmtDate(S.today()) + "】";
      const line = bits.length ? bits.join("，") + "。" : "今天还没记录，翻一页也算。";
      const tail = days > 0 ? "距 " + App.examMD() + " 还有 " + days + " 天。" : "本场已过 " + (-days) + " 天。";
      return head + "\n" + line + tail + "\n免费、无广告、不收款的个人复习台：" + (App.SITE_URL || location.origin + "/");
    }
  };

  App.actions["share-report"] = () => {
    const text = App.onboard.reportText();
    const nav = navigator;
    if (nav.share) {
      nav.share({ title: "今日复习记录", text: text }).catch(() => U.copy(text));
      return;
    }
    U.copy(text);
  };
})();
