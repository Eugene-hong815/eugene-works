/* 考试事实层 · 只放能追到官方出处的内容
 *
 * 口径：
 *   official        = 教育考试院 / 中国教育考试网原文
 *   semi            = 高校教务处、省级考试院转发或教研机构一致表述
 *   derived         = 由官方数字换算，官方本身没有单独公布（必须标出来）
 *   recall          = 考生回忆，不能当官方结论
 * 引不到出处的一律不收。考前把错数字印在产品里比没有数字更坏。
 */
window.CET6_FACTS = {
  updated: "2026-12-10",
  sitting: {
    date: "2026-12-12",
    label: "2026 年 12 月 12 日（周六）15:00–17:25",
    level: "official",
    source: "https://cet.neea.edu.cn/html1/report/2609/1-1.htm",
    note: "12 月只开考英语科目；口语（CET-SET）批次已在 11 月 21–22 日结束。"
  },

  /* 试卷结构：题量、比例、时间为官方值；单题分值是换算值 */
  structure: [
    { part: "写作", forms: "短文写作 1 篇", q: 1, weight: "15%", mins: 30, level: "official" },
    { part: "听力", forms: "长对话 8 题 · 听力篇章 7 题 · 讲话/报道/讲座 10 题", q: 25, weight: "35%", mins: 30, level: "official" },
    { part: "阅读", forms: "选词填空 10 · 信息匹配 10 · 仔细阅读 10", q: 30, weight: "35%", mins: 40, level: "official" },
    { part: "翻译", forms: "段落汉译英 1 篇", q: 1, weight: "15%", mins: 30, level: "official" }
  ],

  listening: {
    levels: [
      { name: "长对话", q: 8, weight: "8%", per: "1 分", level: "official" },
      { name: "听力篇章", q: 7, weight: "7%", per: "1 分", level: "official" },
      { name: "讲话 / 报道 / 讲座", q: 10, weight: "20%", per: "2 分", level: "official" }
    ],
    warns: [
      { text: "六级听力没有新闻题。短篇新闻是四级 Section A 的题型，很多机构页把四级六级混着写。", level: "official" },
      { text: "讲座 3 篇共 10 题（3+3+4），不是 3 篇每篇 3 题；漏掉的「听力篇章」是独立的 7 题。", level: "official" },
      { text: "「2026 年听力语速提到 150–155 词/分、非美音占 30%」——教育考试院没有这个公告，不要按它调整训练。", level: "reject" }
    ]
  },

  /* 分值：官方只公布这三档和百分比 */
  scoring: {
    total: 710,
    blocks: [
      { name: "听力", max: 249, level: "official" },
      { name: "阅读", max: 249, level: "official" },
      { name: "翻译与写作合计", max: 212, level: "official" }
    ],
    derived: [
      { name: "写作单独", value: "106.5", note: "由 710 × 15% 换算，官方只把翻译与写作合并在 212 分里公布" },
      { name: "翻译单独", value: "106.5", note: "同上" },
      { name: "仔细阅读每题", value: "≈14.2", note: "由 20% ÷ 10 题换算" },
      { name: "信息匹配每题", value: "≈7.1", note: "由 10% ÷ 10 题换算" },
      { name: "选词填空每题", value: "≈3.55", note: "由 5% ÷ 10 题换算" }
    ],
    rule: "报道分是常模参照后的换算分，不是卷面原始分；六级常模组为约五千名非英语专业考生。",
    passline: "官方明确不设及格线。425 分是**报考六级的门槛**（四级 425 及以上可报六级），不是「合格线」。",
    level: "official",
    source: "https://cet.neea.edu.cn/html1/folder/19081/5124-1.htm"
  },

  /* 官方百分位表，用来把「目标 600」翻译成位置 */
  percentiles: [
    { score: 530, pct: 66 },
    { score: 550, pct: 76 },
    { score: 570, pct: 84 },
    { score: 590, pct: 90 },
    { score: 610, pct: 95 }
  ],
  percentileNote: "530 分约在 66 百分位，600 分约在 90–95 百分位之间：要跨的不是 70 分，是从中等偏上进到前一成。",

  /* 时间不是四段独立计时 */
  timingTrap: {
    text: "写作 30 → 听力 30（播完立即收答题卡 1）→ 阅读与翻译是**一个连续的 70 分钟块**，40/30 的切分没人替你执行。整场跨度 15:00–17:25 是 145 分钟，不是 130 分钟。",
    level: "semi",
    source: "https://cet.neea.edu.cn/html1/report/16123/201-1.htm"
  },

  /* 2025–2026 唯一确认的规则变化 */
  changed: {
    text: "自 2026 年上半年考试起不再提供纸质成绩报告单：成绩发布 10 个工作日后在中国教育考试网下载电子版，效力与纸质等同。",
    level: "official",
    source: "https://cet.neea.edu.cn/html1/report/2609/1-1.htm"
  },

  /* 考场规则：这些是会被判违规或直接影响能否进场的事项。
     每条都落到出处与发布日——本页自己的承诺是「考前看到的数字能回到这里核对」，
     只有结论没有来源的规则，等于把核查成本推给考生。 */
  rules: [
    { text: "15:00 后禁止入场。", level: "semi", hard: true,
      srcName: "上海市教育考试院 · 考生须知", sourceDate: "2026-11-30",
      source: "https://www.shmeea.edu.cn/page/05400/20261130/20724.html" },
    { text: "不得中途退场，也没有提前交卷。", level: "semi", hard: true,
      srcName: "上海市教育考试院 · 考生须知", sourceDate: "2026-11-30",
      source: "https://www.shmeea.edu.cn/page/05400/20261130/20724.html" },
    { text: "听力录音播放完毕立即回收答题卡 1，不留额外填涂时间——听力边听边涂。", level: "semi", hard: true,
      srcName: "东华大学教务处 · 考生守则", sourceDate: "2026-12-02",
      source: "https://jw.dhu.edu.cn/2026/1201/c22080a385496/page.htm" },
    { text: "写作期间不得翻阅试题册，提前看阅读题属于违规。", level: "semi", hard: true,
      srcName: "杭州电子科技大学教务处 · 考务通知", sourceDate: "2026-12-01",
      source: "https://www.hziee.edu.cn/jwc/2026/1201/c335a31925/page.htm" },
    { text: "条形码错贴、漏贴、毁损，成绩无效。", level: "semi", hard: true,
      srcName: "四川师范大学 · 考生须知", sourceDate: "2026-12-04",
      source: "https://sn.sicnu.edu.cn/p/9/?StId=st_app_news_i_x639319765842788315" },
    { text: "非听力时段戴耳机按违规处理；蓝牙耳机、智能穿戴一律禁入。", level: "semi", hard: true,
      srcName: "中国科学技术大学 · 考务通知", sourceDate: "2026-12-08",
      source: "https://www.teach.ustc.edu.cn/notice/notice-exam/20736.html" },
    { text: "电子身份证不能作为入场证件。", level: "semi", hard: true,
      srcName: "西北大学教务处 · 考前提示", sourceDate: "2026-12-02",
      source: "http://www.nwu.edu.cn/info/1093/23136.htm" },
    { text: "笔试准考证自 12 月 1 日 9 时起在 cet-bm.neea.edu.cn 开放下载打印（官方公告口径）；个别考点另设每日时段，以本校通知为准。", level: "official",
      srcName: "中国教育考试网 · 下半年报名工作启动", sourceDate: "2026-09-02",
      source: "https://cet.neea.edu.cn/html1/report/2609/1-1.htm" },
    { text: "听力频点与试音时间完全由考点定（已见 FM76.8、FM84.9 / 85.5、FM78.0 三种），本站不给统一值——查你本校通知。", level: "conflict",
      srcName: "各考点通知互不一致", sourceDate: "2026-12-08",
      source: "https://www.teach.ustc.edu.cn/notice/notice-exam/20736.html" }
  ],

  /* 最近三次考试的题目标题：全部为考生回忆，官方从不发布真题 */
  topicHistory: [
    {
      sitting: "2025-06",
      essay: ["AI 发展对人类创造力的消极影响", "大学生为未来职业做准备", "社交媒体的利弊"],
      translation: null,
      level: "recall",
      source: "https://www.51test.net/show/11241184.html"
    },
    {
      sitting: "2025-12",
      essay: ["中国梦", "老师对学生的影响", "大学生面对挑战做好准备"],
      translation: ["尊老", "节俭", "自立更生（含 5G、远程医疗、嫦娥背景）"],
      level: "recall",
      source: "https://www.51test.net/show/11277362.html"
    },
    {
      sitting: "2026-06",
      essay: ["传统文化促进文化交流", "培养责任感", "城市居民向往自然"],
      translation: ["餐桌礼仪", "尊师文化", "送礼习俗"],
      level: "recall",
      note: "作文三题由两家互不相关的机构各自记录得到交叉确认；翻译仅单源。",
      source: "https://m.51test.net/show/11298794.html"
    }
  ],
  topicNote: "以上都只是**考生回忆的题目标题**，教育考试院从不发布真题。这一节只列题目标题与出处；做题用的题面文本见「真题与计时」，是公开流传的考生回忆版整理，归属与收录范围见来源与版权页。",

  /* 明确撤下、不写进产品的说法 */
  rejected: [
    { claim: "六级听力有新闻题", why: "新闻是四级 Section A；六级为长对话/篇章/讲座。" },
    { claim: "讲座 3 篇 × 3 题 = 9 题", why: "官方是 10 题；且漏了独立的听力篇章 7 题。" },
    { claim: "阅读 40 分钟、翻译 30 分钟硬性分段计时", why: "实际是一个 70 分钟连块，按 40/30 锁表会误训节奏。" },
    { claim: "425 分是及格线", why: "官方不设及格线，425 只是报考六级的门槛。" },
    { claim: "106.5 / 14.2 / 7.1 是官方公布的单题分", why: "官方只公布 249/249/212 与百分比，其余是换算值。" },
    { claim: "2026 听力语速与口音比例改革", why: "无官方公告，疑为生成内容。" },
    { claim: "考前发布的「2612 真题预测答案」", why: "考试前的所谓真题必为伪造或 AI 生成；相关站点已列入不采信。" },
    { claim: "「强转折答案概率超 90%」", why: "无真题语料统计支撑的伪精确数字。" },
    { claim: "选词填空可以整段放弃", why: "有教研明确否决；一空 3.55 分，标完词性后一半能靠成分定下来。" }
  ]
};
