/* 使用指南与内容索引 */
App.views = App.views || {};

(function () {
  const U = App.util;
  const S = App.store;

  function countWords() {
    const all = App.words || [];
    return {
      total: all.filter((w) => !w.custom).length,
      custom: all.filter((w) => w.custom).length,
      full: (window.CET6_FULL_WORDS || []).length,
      overlay: Object.keys(window.CET6_FULL_OVERLAY || {}).length
    };
  }

  function essayCount() {
    const visible = (App.essay.sections || []).filter((s) => !s.hidden);
    const modelsSection = visible.find((s) => s.id === "models");
    const models = modelsSection ? (modelsSection.blocks || []).filter((b) => b.type === "essay").length : 0;
    const catalog = visible.filter((s) => s.group !== "主题素材").length;
    return { sections: visible.length, catalog, prompts: (App.essay.prompts || []).length, models,
      patterns: ((window.CET6_ESSAY_NOTES || {}).patterns || []).length };
  }

  function transCount() {
    const T = App.translation || {};
    return {
      passages: (T.passages || []).length,
      expressions: (T.expressions || []).length,
      classics: (T.classics || []).length,
      terms: (T.terms || []).length
    };
  }

  function listenCount() {
    const L = window.CET6_LISTENING || {};
    const E = window.CET6_LISTENING_EXAM || { passages: [] };
    const A = window.CET6_LISTENING_AUDIO || { passages: [] };
    return {
      pairs: (L.pairs || []).length, signals: (L.signals || []).length, moves: (L.moves || []).length,
      passages: (E.passages || []).length,
      questions: (E.passages || []).reduce((n, p) => n + p.questions.length, 0),
      audio: (A.passages || []).length,
      minutes: Math.round((A.passages || []).reduce((n, r) => n + (r.seconds || 0), 0) / 60)
    };
  }

  App.views.guide = function () {
    const days = S.examDays();
    const w = countWords();
    const e = essayCount();
    const t = transCount();
    const ls = listenCount();
    const phraseCount = (window.CET6_PHRASE_NOTES && window.CET6_PHRASE_NOTES.groups || []).reduce((n, g) => n + (g.items || []).length, 0);
    /* 与六级全词那颗 chip 同一个口径：只数落在词表里的词，别出现"写 827、筛出 826" */
    const examCount = (window.CET6_FULL_WORDS || []).filter((r) => App.fullWordExam && App.fullWordExam(r[0])).length;
    const examCorpus = (App.examCorpus && App.examCorpus.label) || "历年六级真题";
    return {
      html: `<div class="page guide-page">
        <div class="page-head">
          <div>
            <p class="eyebrow">从这里开始 · 六级冲刺台</p>
            <h1 class="page-title">使用指南</h1>
            <p class="page-sub">三分钟熟悉入口。资料已经按用途归位，不设每日词表；要做哪一块，直接进去。</p>
          </div>
          <div class="head-actions"><a class="btn sm ghost" href="#/today">回今日</a></div>
        </div>

        <section class="guide-summary panel">
          <div class="guide-countdown"><strong>${days > 0 ? days : "—"}</strong><span>${days > 0 ? "天后考试" : "考试日"}</span></div>
          <div class="guide-summary-stats">
            <span><strong>${w.full}</strong> 六级全词</span>
            <span><strong>${w.total}</strong> 线下精讲</span>
            <span><strong>${w.custom}</strong> 我的生词</span>
            <span><strong>${phraseCount}</strong> 短语</span>
            <span><strong>${e.prompts}</strong> 道作文题</span>
            <span><strong>${t.passages}</strong> 段翻译</span>
            <span><strong>${ls.questions}</strong> 题听力模考</span>
          </div>
          <div class="guide-summary-actions">
            <a class="btn primary" href="#/words/core">${U.icon("book")} 浏览核心词书</a>
            <a class="btn soft" href="#/essay">作文</a>
            <a class="btn ghost" href="#/translation">翻译</a>
            <a class="btn ghost" href="#/listening">听力</a>
          </div>
        </section>

        <div class="section-head" style="margin-top:26px">
          <div class="section-title">六个入口 <span class="count">从这里开始</span></div>
        </div>
        <div class="guide-modules">
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag">${U.icon("flame")} 复习</span><strong>${S.weekStats(7).reduce((n, d) => n + (d.reviewed || 0) + (d.fullReviewed || 0), 0)} 次</strong></div>
            <p>全词弱词、线下/生词错词和翻译待回炉集中在一页；按来源开一组，弱词按“不认识优先、最久没碰在前”抽，30 天掌握曲线（首答口径，改判不回溯）与错误标签也在这里。</p>
            <div class="row"><a class="btn sm soft" href="#/review">复习板</a><a class="btn sm ghost" href="#/translation/review">翻译抽背</a></div>
          </div>
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag green">${U.icon("book")} 词汇</span><strong>${w.full} / ${w.total} / ${w.custom}</strong></div>
            <p>默认每日记忆是核心 2742 词，按站内顺序推进；下面这 3991 个完整词表作为拓展查词与真题频度补词，暂时不进入默认每日记忆。${w.full} 个六级全词可按通用词频（高频/中频/低频/未收录）或六级真题频度（频考/常考/偶考）筛选；真题频度来自本项目对 ${examCorpus}文本自己做的词频统计（统计在本地跑完只留计数；站内另外存了这些考期的考生回忆版题面用于做题，归属与收录范围见「来源与版权」一页），和通用词频是两个口径，卡片上并列显示。每日记忆每次 30 个，组内乱序、整组先频考再常考，同档内先背六级新增词；显示释义自动读音，按熟悉/模糊/不认识分档，判错可点本组词条回看改判；模糊和不认识的词进入弱词，复习时不认识优先，同时自动收进「我的生词」（整表刷词标「没听出来」、词汇地图判模糊/不认识也一样）。空格键两步走：第一次出释义并读音，第二次直接判「熟悉」跳下一个；线下整理与我的生词的抽背卡同理，逐层展开、展完再按一次＝记住了。${w.overlay} 个词复核过主释义并配原创例句（覆盖全部高频段和全部真题常考词），另有 ${examCount} 个词在站内材料里出现过，可单独抽一组背。${w.total} 个精讲词线下整理，${w.custom} 个我的生词单独抽背；这一页按 48 个/页三列排，抽背时「没记住」和到期的词先排，也可以只看某一档再抽。任何词的卡下都有「用法」一栏：高频和中频的 2634 个词由站内直接给 2–3 条固定搭配与一句考点（像词汇书那样），其余词这一栏不显示；「笔记」是留给你自己的那一行，记一句就长期留着（如 date ＝ date back to 追溯到），跟着备份同步。另有一页「用法工坊」：104 条作文意图表达（如 熟练掌握一项技能 = be proficient in a skill、开阔眼界 = broaden one's horizons）按主题分组，90 组精讲替换（popular → prevalent、difficult → demanding），可以直接按「中文想英文」练产出——先自己写，再看答案、例句和易错点，按 1/2/3 评档，模糊和不会的进复习板；也能按词查 2634 个高频/中频词的固定搭配。页面底部还有「全量升级表」：高频 + 中频 2634 个词全部进表，709 个给出更书面或更精确的写法，其余明确标「无需升级」（本身已是书面词或具体名词，不硬凑替换），可按频段筛、按词或中文搜。词卡上还标了英 / 美音标（来自 ipa-dict）；例句旁点「遮住这个词」就把它变成空位，点一下揭示，用来做主动回忆。今日页会显示连续学习天数与最近 30 天的热力格，只统计有复习记录的日子，不做排程。另有一页「整表刷词」：一个词播两遍、停一秒半再换下一个，从头到尾连着放，默认遮住中文，练的是听音想义，词池里有「频考+常考」那一档。真题文本是普通英文，频考档里大多数是四级就学过的基础词——要冲 600 分，请在真题频度上叠「六级新增」筛。</p>
            <div class="row"><a class="btn sm soft" href="#/words/core">核心词书 2742</a><a class="btn sm ghost" href="#/words">拓展全词 3991</a><a class="btn sm ghost" href="#/words/usage">用法工坊</a><a class="btn sm ghost" href="#/words/full-study">每日记忆</a><a class="btn sm ghost" href="#/words/offline">线下整理</a><a class="btn sm ghost" href="#/words/custom">我的生词</a><a class="btn sm ghost" href="#/words/phrases">短语</a><a class="btn sm ghost" href="#/words/loop">整表刷词</a></div>
          </div>
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag gold">${U.icon("pen")} 作文</span><strong>${e.catalog}</strong></div>
            <p>${e.catalog} 节内容、${e.prompts} 道题、${e.models} 篇批注范文。先看路线，再按题型练。</p>
            <div class="row"><a class="btn sm soft" href="#/essay">作文首页</a><a class="btn sm ghost" href="#/essay/prompts">题库</a></div>
          </div>
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag">${U.icon("translate")} 翻译</span><strong>${t.passages}</strong></div>
            <p>${t.passages} 段逐句练习，每段有全文对照，其中 6 篇有经典译文精读；${t.terms} 个术语、${t.expressions} 条表达、${t.classics} 句经典素材。首页按“先背词块 → 逐句练 → 整段模拟 → 复盘”四步走。</p>
            <div class="row"><a class="btn sm soft" href="#/translation">翻译首页</a><a class="btn sm ghost" href="#/translation/review">翻译抽背</a><a class="btn sm ghost" href="#/translation/terms">术语表</a></div>
          </div>
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag plain">${U.icon("headphones")} 听力</span><strong>3</strong></div>
            <p>三种练法。速判 ${ls.pairs} 组自写同义替换题，三选一，两个错误项是原词复现陷阱和对象错；精听 ${ls.audio} / ${ls.passages} 篇有真人语速音频，单句循环、放慢、听写后逐词标出漏写；整篇模考 ${ls.questions} 题一整套，每篇只播一遍、播时不给原文，按大纲权重换算报告分，共 ${ls.minutes} 分钟录音。另有 ${ls.signals} 组信号词与 ${ls.moves} 条篇章结构。</p>
            <div class="row"><a class="btn sm soft" href="#/listening">听力首页</a><a class="btn sm ghost" href="#/listening/intensive">逐句精听</a><a class="btn sm ghost" href="#/listening/mock">整篇模考</a><a class="btn sm ghost" href="#/listening/signals">信号词</a></div>
          </div>
          <div class="guide-module panel">
            <div class="guide-module-head"><span class="tag plain">${U.icon("cloud")} 同步</span><strong>${S.getSync().code ? "已开" : "未开"}</strong></div>
            <p>全词记忆分档、抽背记录、翻译待回炉、笔记、我的生词和作文草稿会自动保存在本机；换设备时，在设置里生成同步码或打开同步链接。开启同步后，本地一改就先推一次，另外每 5 分钟自动对齐一次；关页面时如果还有改动没推上去，会先提醒你。两边同时改过词表时，冲突提示里可以选“合并两边词表”。</p>
            <div class="row"><a class="btn sm soft" href="#/settings">设置与同步</a><a class="btn sm ghost" href="#/today">今日总览</a></div>
          </div>
        </div>

        <div class="section-head" style="margin-top:26px">
          <div class="section-title">打印资料 <span class="count">A4 · 双面打印 · 左侧装订</span></div>
        </div>
        <div class="guide-downloads">
          <a class="guide-download panel" href="downloads/cet6-handbook.pdf" download>
            <span class="tag gold">00 · 总纲</span>
            <strong>分板块复习手册</strong>
            <span>作文 + 翻译素材全集 · 35 页</span>
            <em>${e.patterns} 句型带例句、33 名言、20 人物、8 主题包、7 类题型套句；${t.terms} 术语、${t.expressions} 表达带例句、${t.classics} 句经典</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-vocabulary.pdf" download>
            <span class="tag green">01 · 词汇</span>
            <strong>词汇随身册</strong>
            <span>67 词 · 152 短语 · 35 页</span>
            <em>精讲、高级、短语、同义替换、易混</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-essay.pdf" download>
            <span class="tag gold">02 · 作文</span>
            <strong>作文随身册</strong>
            <span>10 节 · 54 页</span>
            <em>句型、主题素材、名言、人物、书信、${e.models} 篇范文</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-translation.pdf" download>
            <span class="tag">03 · 翻译</span>
            <strong>翻译随身册</strong>
            <span>${t.classics} 句 · ${t.terms} 术语 · ${t.expressions} 表达 · 39 页</span>
            <em>经典译文、术语、表达、整段练习</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-high-words.pdf" download>
            <span class="tag">04 · 通用高频</span>
            <strong>通用高频随身册</strong>
            <span>940 词 · 31 页</span>
            <em>通用英语最常用的一段 + 原创例句 + 站内材料次数</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-exam-core.pdf" download>
            <span class="tag green">05 · 频考+常考</span>
            <strong>真题常考随身册</strong>
            <span>${(App.examTierCounts ? App.examTierCounts.hot : 0) + (App.examTierCounts ? App.examTierCounts.often : 0)} 词 · 14 页</span>
            <em>按 ${examCorpus}的词频挑：频考 ${App.examTierCounts ? App.examTierCounts.hot : 0}、常考 ${App.examTierCounts ? App.examTierCounts.often : 0}</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-myshelf.pdf" download>
            <span class="tag gold">06 · 生词本</span>
            <strong>生词本词典</strong>
            <span>158 词 · 88 页</span>
            <em>你交的生词逐条精讲：音标、义项、例句、搭配、辨析，按真题频度排序</em>
          </a>
          <a class="guide-download panel" href="downloads/cet6-boost.pdf" download>
            <span class="tag green">07 · 专项</span>
            <strong>作文翻译专项</strong>
            <span>36 短语 · 30 替换 · 16 句式 · 24 页</span>
            <em>高级短语与搭配、替换语气说明、12 句名言 + 10 位人物、16 个高分句式（含 in which case）、8 主题句子改写、6 类翻译升级、30 题自测与 7 天计划</em>
          </a>
        </div>
        <p class="tiny faint" style="margin-top:8px">先翻《分板块复习手册》定今天练哪块，再进对应随身册查全量；作文与翻译的用法要落地，直接翻《作文翻译专项》。PDF 收 67 个精讲词、36 条高级短语、30 组替换、16 个高分句式、${(App.examTierCounts ? App.examTierCounts.hot : 0) + (App.examTierCounts ? App.examTierCounts.often : 0)} 个频考+常考词和 940 个通用高频词；136 个暂时不熟词在网站的“我的生词”里，可单独抽背。你交的 159 个生词（去重 158 条）另成一本《生词本词典》，按真题频度排序，可下载打印背诵。</p>

        <div class="section-head" style="margin-top:26px">
          <div class="section-title">内容索引 <span class="count">直接跳到要用的页</span></div>
        </div>
        <div class="guide-index panel">
          <div class="guide-index-col">
            <h2>词汇</h2>
            <a href="#/words/core">核心词书 2742</a>
            <a href="#/words">拓展全词 3991</a>
            <a href="#/words/usage">用法工坊</a>
            <a href="#/words/map">词汇地图</a>
            <a href="#/words/phrases">短语</a>
            <a href="#/words/full-study">每日记忆</a>
            <a href="#/words/loop">整表刷词</a>
            <a href="#/words/offline">线下整理</a>
            <a href="#/words/custom">我的生词</a>
            <a href="#/words/read">读一段收词</a>
            <a href="#/settings">显示与备份</a>
          </div>
          <div class="guide-index-col">
            <h2>作文</h2>
            <a href="#/essay/roadmap">评分、时间与路线</a>
            <a href="#/essay/frameworks">结构与 PEE</a>
            <a href="#/essay/structure">正文结构</a>
            <a href="#/essay/teacher-types">题型与素材</a>
            <a href="#/essay/annotated">范文精读</a>
            <a href="#/essay/sentence-upgrade">句子升级</a>
            <a href="#/essay/patterns">句型与例句</a>
            <a href="#/essay/letters">书信与应用文</a>
            <a href="#/essay/library">主题素材库</a>
            <a href="#/essay/proverbs">名言与谚语</a>
            <a href="#/essay/figures">名人事例</a>
            <a href="#/essay/models">范文批注</a>
            <a href="#/essay/review">批改复盘</a>
            <a href="#/essay/prompts">作文题库</a>
          </div>
          <div class="guide-index-col">
            <h2>翻译</h2>
            <a href="#/translation">逐句练习</a>
            <a href="#/translation/review">翻译抽背</a>
            <a href="#/translation/annotated">经典译文</a>
            <a href="#/translation/classics">经典素材</a>
            <a href="#/translation/terms">专有名词</a>
            <a href="#/translation/expressions">高频表达</a>
            <a href="#/translation/errors">错误清单</a>
          </div>
          <div class="guide-index-col">
            <h2>听力</h2>
            <a href="#/listening">听力首页</a>
            <a href="#/listening/drill">同义替换速判</a>
            <a href="#/listening/intensive">逐句精听</a>
            <a href="#/listening/mock">整篇模考</a>
            <a href="#/listening/signals">信号词与结构</a>
          </div>
          <div class="guide-index-col">
            <h2>阅读</h2>
            <a href="#/reading">阅读首页</a>
            <a href="#/reading/drill">三题型限时练</a>
            <a href="#/exam/rules">考试信息与考场规则</a>
            <a href="#/exam/sources">来源与版权</a>
          </div>
          <div class="guide-index-col">
            <h2>系统</h2>
            <a href="#/review">复习板</a>
            <a href="#/today">今日</a>
            <a href="#/guide">使用指南</a>
            <a href="#/exam">真题与计时</a>
            <a href="#/exam/rules">考场规则</a>
            <a href="#/exam/sources">来源与版权</a>
            <a href="#/settings">设置与备份</a>
            <a href="#/settings">双端同步</a>
          </div>
        </div>

        <div class="guide-rhythm panel">
          <div>
            <div class="section-title">按时间选一档</div>
            <p class="small muted" style="margin-top:4px">没有每日配额，按手头的材料推进。</p>
          </div>
          <div class="guide-rhythm-grid">
            <div><strong>20 分钟</strong><span>抽背 10 个词 + 作文 1 节 / 翻译 1 句 / 听力 8 题</span></div>
            <div><strong>40 分钟</strong><span>抽背 20 个词 + 作文 1 节 + 翻译 1 句 + 听力一组</span></div>
            <div><strong>60 分钟</strong><span>抽背 20 个词 + 作文 1 节 + 限时写 1 篇 / 译 1 段</span></div>
          </div>
        </div>

        <div class="note-box plain guide-note">第一次用：先在词汇页按主题筛一批词，抽背一轮；写作从“评分、时间与路线”开始；不熟的词用“我的生词”收起来。要批量整理时，把整批词发我，我按精讲卡格式补进去。</div>
      </div>`
    };
  };
})();
