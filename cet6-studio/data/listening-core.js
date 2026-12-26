/* 六级听力 · 同义替换与信号词
   素材全部由本项目自写：题干句、改写项、干扰项和说明都是现写的英文与中文，
   不引用任何第三方讲义或机构材料；只借鉴「听力选项极少原词复现」这一公开的训练机制。 */
window.CET6_LISTENING = {
  meta: {
    version: "2026-11-01 · 自建素材",
    source: "本项目自写例句与讲解",
    note: "六级听力真正考的是「同一句话换个说法还认得出来」。这里用朗读 + 三选一练这个动作。"
  },

  /* 每题：audio = 录音原文；right = 正确改写；trap = 原词复现但意思错；
     extra = 第三个干扰项；note = 替换点。渲染时选项顺序随机。 */
  pairs: [
    {
      id: "l01", scene: "校园通知",
      audio: "The deadline for the scholarship application has been pushed back by two weeks, so nobody needs to rush the recommendation letters.",
      right: "Applicants have more time to prepare their supporting documents.",
      trap: "The application now requires two recommendation letters.",
      extra: "The scholarship has been cancelled this year.",
      note: "pushed back by two weeks → have more time；recommendation letters → supporting documents。听到 two / letters 就选它，正是陷阱。"
    },
    {
      id: "l02", scene: "图书馆对话",
      audio: "I would grab a study room, but they are all booked until Thursday; the open floor on the third level is still available.",
      right: "A shared space can be used now, while the private rooms cannot.",
      trap: "The third floor is closed until Thursday.",
      extra: "The man should book a room for Thursday.",
      note: "booked → 已被占；open floor → shared space。把 available 听成 closed 意思正好相反。"
    },
    {
      id: "l03", scene: "环境讲座",
      audio: "Plastic bags make up only a small share of the city's waste, yet they account for a disproportionate amount of litter in the river.",
      right: "Their overall volume is minor, but their visible impact is large.",
      trap: "Plastic bags make up the majority of the city's waste.",
      extra: "The city has already banned plastic bags.",
      note: "small share 与 disproportionate 是对比关系；yet 之后才是考点。"
    },
    {
      id: "l04", scene: "报道 · 交通",
      audio: "Bus fares will stay unchanged next year because a new subsidy covers the shortfall.",
      right: "Riders will not pay more, thanks to public funding.",
      trap: "The number of bus routes will stay unchanged.",
      extra: "The subsidy will end next year.",
      note: "unchanged 修饰的是票价不是线路；subsidy → public funding，shortfall → 缺口。"
    },
    {
      id: "l05", scene: "选课对话",
      audio: "If I were you I would take the Monday section; Professor Liang's Tuesday class is popular, but the room is cramped and the microphone barely works.",
      right: "The Monday class offers better facilities.",
      trap: "Professor Liang does not teach on Mondays.",
      extra: "Both sections are equally crowded.",
      note: "If I were you 是建议信号；but 之后才是给出建议的真正原因。"
    },
    {
      id: "l06", scene: "心理讲座",
      audio: "Multitasking does not so much increase output as it fragments attention, which is why people overestimate how much they actually finished.",
      right: "Splitting attention makes people judge their own productivity too optimistically.",
      trap: "Multitasking increases output significantly.",
      extra: "People rarely attempt several tasks at once.",
      note: "not so much A as B = 与其说 A 不如说 B，重心在 B；overestimate → judge too optimistically。"
    },
    {
      id: "l07", scene: "社团对话",
      audio: "We were expecting maybe twenty people; the turnout was three times that, so the budget for refreshments is now the problem.",
      right: "More attendees than planned created a new cost issue.",
      trap: "The event was cancelled for lack of attendees.",
      extra: "Twenty people came, which matched expectations.",
      note: "three times that = 60 人；so 之后是结果，refreshments 被换成 cost。"
    },
    {
      id: "l08", scene: "报道 · 天气",
      audio: "The warning was lifted at noon, though officials advised residents to avoid the coastal road until the debris is cleared.",
      right: "The general alert ended, but one specific restriction remains.",
      trap: "Residents must leave the coastal area immediately.",
      extra: "The coastal road has fully reopened to traffic.",
      note: "though 引导让步：前半句解除警告，后半句保留限制，两者不能互相抵消。"
    },
    {
      id: "l09", scene: "历史讲座",
      audio: "Contemporaries saw the famine as a weather story; it is only with modern records that we can trace it to a failure of distribution.",
      right: "Later evidence changed how the cause is understood.",
      trap: "Modern records confirm the weather explanation.",
      extra: "The famine lasted longer than expected.",
      note: "it is only with ... that 是强调句，重心在 modern records；trace it to → 归因于。"
    },
    {
      id: "l10", scene: "健康对话",
      audio: "Cutting back on caffeine after lunch is what made the difference for me; the earlier bedtime hardly helped at all.",
      right: "Changing an afternoon habit improved sleep more than going to bed earlier.",
      trap: "Going to bed earlier solved the problem.",
      extra: "The man no longer drinks coffee at all.",
      note: "A is what made the difference + B hardly helped = 取舍对比，重心在 A。"
    },
    {
      id: "l11", scene: "科技讲座",
      audio: "The algorithm is trained to keep users engaged, which is not the same as keeping them informed.",
      right: "What the system optimizes for differs from what users assume it does.",
      trap: "The algorithm keeps users well informed.",
      extra: "Users refuse to engage with the system.",
      note: "which is not the same as 是否定式对比，听力里几乎必出题。"
    },
    {
      id: "l12", scene: "报道 · 教育",
      audio: "Enrolment fell, yet the college hired more faculty, on the grounds that class sizes had grown too large.",
      right: "Staffing rose despite fewer students, in order to reduce class size.",
      trap: "Class sizes shrank because enrolment fell.",
      extra: "The college will close within a year.",
      note: "yet 转折 + on the grounds that 给理由；两件事同时发生但不是因果。"
    },
    {
      id: "l13", scene: "购物对话",
      audio: "The cheaper model lacks the waterproofing, but for indoor use that is hardly a drawback.",
      right: "The lower-priced option is acceptable for the woman's purpose.",
      trap: "The woman should buy the waterproof model.",
      extra: "Both models cost about the same.",
      note: "but 之后 + hardly a drawback = 这个缺点在此场景不算缺点。"
    },
    {
      id: "l14", scene: "经济讲座",
      audio: "Wages have nominally risen, while purchasing power has slipped for households spending most of their income on rent.",
      right: "Higher pay does not feel like progress for high-rent households.",
      trap: "Household wages have fallen sharply.",
      extra: "Rent has become more affordable.",
      note: "nominally = 名义上，常用来设反义陷阱；slipped → 购买力下降。"
    },
    {
      id: "l15", scene: "项目对话",
      audio: "I am not disputing that the design works; my concern is whether we can service it ten years from now.",
      right: "The speaker accepts the design but questions long-term maintenance.",
      trap: "The speaker believes the design does not work.",
      extra: "The project should end in ten years.",
      note: "先让步再给真问题：not disputing X; my concern is Y，答案永远在 Y。"
    },
    {
      id: "l16", scene: "报道 · 科研",
      audio: "The study followed three hundred participants for a decade, and the effect held even after researchers adjusted for income and education.",
      right: "The finding survived additional statistical controls.",
      trap: "The study lasted three hundred years.",
      extra: "Income alone explained the whole effect.",
      note: "adjusted for = 控制变量；held = 依然成立。数字被搬进错误选项是常规手法。"
    },
    {
      id: "l17", scene: "文化讲座",
      audio: "What began as a market ritual survives today mainly as a family dinner, stripped of its original meaning.",
      right: "The custom outlived the reason it started for.",
      trap: "The ritual is still performed in marketplaces.",
      extra: "Families have abandoned the tradition.",
      note: "survives as / stripped of = 形式留下、含义消失。"
    },
    {
      id: "l18", scene: "出行对话",
      audio: "The direct flight is two hours shorter but costs nearly double; given that the layover is overnight anyway, I would take the cheaper one.",
      right: "The speaker prefers the cheaper option because the time saved has little value here.",
      trap: "The speaker has to take the direct flight.",
      extra: "The two flights cost about the same.",
      note: "given that 是理由信号，I would take 是结论；nearly double 被换成「一样贵」是典型干扰。"
    }
  ],

  /* 信号词：听到什么，就该预期什么。分组与说明均为本项目自写。 */
  signals: [
    { group: "转折与对比", words: ["but", "however", "yet", "while", "although", "rather than", "instead of", "not the same as"], expect: "重点几乎总在转折之后；转折前的内容常是干扰项来源。" },
    { group: "因果与理由", words: ["because", "since", "due to", "on the grounds that", "which is why", "so that"], expect: "细节题常问「为什么」；听到理由连词要立刻记住后半句。" },
    { group: "强调与定位", words: ["it is ... that", "what ... is", "not so much A as B", "the point is", "above all"], expect: "被强调的那一块就是答案，句子其余部分是脚手架。" },
    { group: "让步后真立场", words: ["I am not disputing", "admittedly", "while it is true", "granted", "of course ... but"], expect: "先承认对方观点，真正态度在 but / my concern 之后。" },
    { group: "举例与数据", words: ["for instance", "consider the case of", "take ... as an example", "three times", "a small share of"], expect: "例证与数字常对应细节题；数字被搬进错误选项是常规陷阱。" },
    { group: "态度与程度", words: ["hardly", "barely", "surprisingly", "unfortunately", "overestimate", "nominally", "disproportionate"], expect: "副词携带褒贬与程度，决定选项里的 positive / negative 判断。" },
    { group: "建议与虚拟", words: ["if I were you", "you had better", "it is high time", "should have", "why not"], expect: "对话题的行动建议是高频考点，答案常在第二说话人。" },
    { group: "时间与状态变化", words: ["used to", "no longer", "has been pushed back", "until", "since then", "survives as"], expect: "考「现在与过去的差别」，注意否定与延续的边界。" },
    { group: "条件与前提", words: ["if", "unless", "provided that", "as long as", "in case", "otherwise"], expect: "条件里有范围与限制；unless 和 otherwise 常把结论反过来说。" },
    { group: "否定与排除", words: ["rarely", "seldom", "few", "little", "not until", "let alone", "far from"], expect: "否定词决定判断方向；let alone 前后是递进否定，far from 是「远非」。" },
    { group: "顺序与总结", words: ["first", "next", "finally", "in short", "to sum up", "overall"], expect: "分层题按 first / next / finally 定位；主旨与推断题落在 in short / overall 之后。" }
  ],

  /* 结构与做题动作 */
  moves: [
    { when: "讲座开头两句", what: "通常直接给主旨：The question I want to address today ... / Today I would like to ...", act: "主旨题答案在前两句，别等到中段才反应。" },
    { when: "听到 First / A second factor / Turning to", what: "分层信号，每层第一句是该层层心", act: "在草稿上记层级，细节题按层定位。" },
    { when: "听到 for instance / consider the case of", what: "例证开始", act: "例子本身常是细节题正确项的来源。" },
    { when: "听到 but / however / yet", what: "转折即考点", act: "转折后的句子优先记，转折前多为干扰。" },
    { when: "听到 So what this suggests / In short", what: "结论与态度", act: "推断题与态度题的答案在这里。" },
    { when: "对话中第二人说 Actually / Well / If I were you", what: "真实立场或建议出现", act: "对话题的答案绝大多数在第二说话人。" }
  ],

  howto: [
    "先读选项再听录音：三选一里，两个错误项通常是「原词复现但意思错」和「意思对但对象错」。",
    "听到熟悉的词不要立刻选，等句子说完；正确项往往是换了一套词。",
    "错的那题当场看替换点说明，比多做五道新题有用。",
    "没有音频也能练：点朗读，把句子听一遍再选，就是这套题的用法。"
  ]
};
