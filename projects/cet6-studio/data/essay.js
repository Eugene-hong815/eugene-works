/* 六级冲刺台 · 作文核心包
   真题题目来自公开考试回忆，题干为整理版，不冒充官方原文；
   模板、句式、范文均为原创整理。 */
window.CET6_ESSAY = {
  meta: {
    version: "2026-10-28",
    title: "六级作文核心包 · 600 分版",
    note: "写作 30 分钟，150–200 词，15%（106.5 分）。目标 600 分：结构稳、论证具体、语言准确，有一到两处高级表达即可。"
  },

  prompts: [
    {
      id: "w2025-12-1",
      yearLabel: "2025.12 · 六级写作",
      promptCn: "以民族复兴为核心的中国梦，阐述其对国家发展及青年成长的意义，以及青年如何贡献力量。",
      promptEn: "Write about the Chinese Dream centered on national rejuvenation: its significance for the country and for young people, and how young people can contribute.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "society",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2025-12-2",
      yearLabel: "2025.12 · 六级写作",
      promptCn: "老师对学生在学业和个人发展方面的影响。",
      promptEn: "Write about the influence of teachers on students' academic and personal development.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2025-12-3",
      yearLabel: "2025.12 · 六级写作",
      promptCn: "社会竞争加剧，大学生应如何为挑战做好准备？从学术能力、软技能、成长心态三个维度展开。",
      promptEn: "As competition intensifies, how should college students prepare for challenges? Discuss academic competence, soft skills, and a growth mindset.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2025-06-1",
      yearLabel: "模拟题 · AI 与就业",
      promptCn: "人工智能发展对就业的影响。",
      promptEn: "Discuss the impact of artificial intelligence on employment.",
      type: "现象解释",
      typeLabel: "现象解释",
      topic: "technology",
      note: "模拟题；用于练习同类话题，不是 2025.06 真题。"
    },
    {
      id: "w2025-06-2",
      yearLabel: "模拟题 · 未来职业能力",
      promptCn: "未来职业需要什么样的能力与标准？",
      promptEn: "What qualities and standards will future careers require?",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "career",
      note: "模拟题；用于练习同类话题，不是 2025.06 真题。"
    },
    {
      id: "w2025-06-3",
      yearLabel: "模拟题 · 社交媒体",
      promptCn: "社交媒体的作用与影响。",
      promptEn: "Discuss the role and influence of social media.",
      type: "现象解释",
      typeLabel: "现象解释",
      topic: "media",
      note: "模拟题；用于练习同类话题，不是 2025.06 真题。"
    },
    {
      id: "w2025-06-real-1",
      yearLabel: "2025.06 · 六级写作",
      promptCn: "随着人工智能技术应用日益广泛，人们担心它可能对人的创造力产生负面影响。请评论这一观点。",
      promptEn: "With the increasing application of AI technology, there is a growing concern that it may negatively impact human creativity.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "technology",
      note: "公开真题回忆；题干为整理版，原题要求以给定首句开头。"
    },
    {
      id: "w2025-06-real-2",
      yearLabel: "2025.06 · 六级写作",
      promptCn: "社交媒体使用越来越广泛，人们日益意识到正确、负责任地使用社交媒体的重要性。",
      promptEn: "As social media is used more and more extensively, there is a growing awareness of the importance of using it properly and responsibly.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "media",
      note: "公开真题回忆；题干为整理版，原题要求以给定首句开头。"
    },
    {
      id: "w2024-12-1",
      yearLabel: "2024.12 · 六级写作",
      promptCn: "大学生逐渐意识到自律（self-discipline）对个人成长的重要性。",
      promptEn: "College students are increasingly aware of the importance of self-discipline in personal growth.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2024-12-2",
      yearLabel: "2024.12 · 六级写作",
      promptCn: "大学为学生提供了更多可能性，帮助他们探索并找到正确的道路。",
      promptEn: "College offers students more possibilities and helps them explore and find the right path.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2024-12-3",
      yearLabel: "2024.12 · 六级写作",
      promptCn: "设定现实目标并坚持努力，可以提高成功的可能性。",
      promptEn: "Setting realistic goals and working persistently can increase the likelihood of success.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "career",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2024-06-1",
      yearLabel: "2024.06 · 六级写作",
      promptCn: "数字素养的重要性及理由。",
      promptEn: "Discuss the importance of digital literacy and explain why it matters.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "technology",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2024-06-2",
      yearLabel: "2024.06 · 六级写作",
      promptCn: "社会实践与课堂学习同等重要。",
      promptEn: "Social practice is as important as classroom learning.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2024-06-3",
      yearLabel: "2024.06 · 六级写作",
      promptCn: "自主学习是必要能力，对个人发展有贡献。",
      promptEn: "Independent learning is an essential ability that contributes to personal development.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "education",
      note: "公开真题回忆；题干为整理版。"
    }
  ],

  phrases: [
    { en: "In an age when information is abundant, the question is no longer whether we can find it, but whether we can judge it.", cn: "在信息充裕的时代，问题不再是能否找到信息，而是能否判断信息。", use: "数字素养/信息类开头", tag: "开头" },
    { en: "Few issues are as contested as artificial intelligence, yet one point is difficult to dispute: it is already reshaping the nature of work.", cn: "很少有议题像人工智能这样充满争议，但有一点难以否认：它已经在重塑工作的性质。", use: "AI/科技类开头", tag: "开头" },
    { en: "The past decade has witnessed an unprecedented shift in the way young people learn, work, and connect.", cn: "过去十年，年轻人的学习、工作和连接方式发生了前所未有的变化。", use: "时代背景开头", tag: "开头" },
    { en: "I would argue that digital literacy is not a luxury but a necessity for anyone who hopes to participate in public life.", cn: "我认为，数字素养不是奢侈品，而是任何希望参与公共生活的人的必需品。", use: "提出中心论点", tag: "观点" },
    { en: "The case for social practice rests not on the claim that classrooms are useless, but on the fact that knowledge becomes meaningful when tested.", cn: "支持社会实践的理由并不是课堂无用，而是知识在被检验时才有意义。", use: "让步式论点", tag: "观点" },
    { en: "What matters is not whether technology enters the classroom, but under what conditions it improves learning.", cn: "重要的不是技术是否进入课堂，而是在什么条件下它能改善学习。", use: "技术/教育类论点", tag: "观点" },
    { en: "This is partly because the labor market is changing, but the deeper reason lies in how we define a good education.", cn: "部分原因是劳动力市场在变，但更深层的原因在于我们如何定义好的教育。", use: "原因分析", tag: "原因" },
    { en: "A more convincing explanation is that algorithms reward attention rather than accuracy.", cn: "更有说服力的解释是：算法奖励的是注意力，而不是准确性。", use: "媒体/算法类原因", tag: "原因" },
    { en: "The problem is compounded by a culture that treats exhaustion as evidence of commitment.", cn: "一种把疲惫当作投入证明的文化，使问题更加严重。", use: "健康/教育类原因", tag: "原因" },
    { en: "Consider the student who can cite dozens of sources but cannot explain why any of them should be trusted.", cn: "想想那种能列出几十个来源、却说不清为何该相信其中任何一个的学生。", use: "数字素养/教育类举例", tag: "举例" },
    { en: "A concrete example is the gig worker whose schedule is set by an algorithm he cannot see, let alone question.", cn: "一个具体的例子是零工劳动者：他的排班由一个看不见、更无法质疑的算法决定。", use: "AI/就业类举例", tag: "举例" },
    { en: "This is not a hypothetical concern; it is already visible in the way many students study.", cn: "这不是假设性的担忧；它已经体现在许多学生的学习方式中。", use: "强调问题真实", tag: "举例" },
    { en: "Compared with passive consumption, active production forces learners to confront what they do not yet understand.", cn: "与被动消费相比，主动产出迫使学习者面对自己尚未理解的东西。", use: "学习方式对比", tag: "对比" },
    { en: "The contrast is instructive: a platform can connect millions of people while leaving each of them alone.", cn: "这一对比很说明问题：平台可以连接数百万人，却让每个人依然孤独。", use: "社交媒体对比", tag: "对比" },
    { en: "It would be misleading to treat tradition and innovation as opposites; the most durable cultures borrow from both.", cn: "把传统与创新视为对立面会产生误导；最有生命力的文化往往兼取两者。", use: "文化类对比", tag: "对比" },
    { en: "Admittedly, social media has made it easier for marginalized voices to be heard; however, this does not mean that volume should be mistaken for truth.", cn: "诚然，社交媒体让边缘声音更容易被听见；但这并不意味着音量可以等同于真相。", use: "社交媒体让步", tag: "让步" },
    { en: "Critics rightly point out that automation destroys some jobs; even so, the more important question is how quickly new ones can be created.", cn: "批评者正确地指出自动化会摧毁一些岗位；即便如此，更重要的问题是新的岗位能多快被创造出来。", use: "AI / 就业让步", tag: "让步" },
    { en: "One must concede that self-discipline can be demanding; the question is whether the alternative is any easier.", cn: "必须承认自律可能很辛苦；问题在于，替代方案是否更轻松。", use: "自律/成长让步", tag: "让步" },
    { en: "The first step is to redesign the incentives, not merely to ask individuals to try harder.", cn: "第一步是重新设计激励机制，而不只是要求个人更努力。", use: "建议/政策", tag: "建议" },
    { en: "Universities and employers should work together to make internship experience a normal part of education, not a privilege reserved for the connected.", cn: "大学和雇主应合作，让实习经历成为教育的常规部分，而不是关系户的特权。", use: "教育/就业建议", tag: "建议" },
    { en: "A realistic policy would target the transition, rather than pretend that the disruption will not happen.", cn: "现实的政策应针对转型过程，而不是假装冲击不会发生。", use: "AI/政策建议", tag: "建议" },
    { en: "Ultimately, education is less about filling students with answers than about teaching them how to live with uncertainty.", cn: "归根结底，教育不是把答案灌给学生，而是教他们如何与不确定性共处。", use: "教育类结尾", tag: "结尾" },
    { en: "If the Chinese Dream is to mean more than a slogan, it must be measured by the opportunities available to ordinary young people.", cn: "如果中国梦不只是一句口号，它就必须以普通青年获得的机会来衡量。", use: "中国梦/社会类结尾", tag: "结尾" },
    { en: "The goal is not to eliminate technology from education, but to ensure that it serves learning rather than the other way around.", cn: "目标不是把技术从教育中清除，而是确保技术服务于学习，而不是反过来。", use: "技术/教育结尾", tag: "结尾" }
  ],

  sections: [
    {
      id: "scoring",
      title: "评分标准与 600 分目标",
      kicker: "先知道阅卷在看什么，再决定背什么",
      blocks: [
        { type: "p", text: "六级写作 **30 分钟，150–200 词，占 15%（106.5 分）**。600 分目标不是“堆难词”，而是在有限时间里做到：**内容切题、结构清楚、论证具体、语言准确**，并有一到两处让阅卷人停一下的表达。" },
        { type: "table", head: ["维度", "600 分表现", "常见失分"], rows: [
          ["内容", "回应题目每一个要求；有一个具体论据", "只喊口号；漏掉题目中的第二个问题"],
          ["结构", "三段或四段，每段一个中心；连接自然", "段落之间没有推进；连接词堆砌"],
          ["语言", "语法错误少；搭配准确；有 1–2 处高级表达", "逐字翻译中文；主谓不一致；拼写错误"],
          ["词汇", "用词具体、搭配自然；不强行用生僻词", "为了“高级”用错词；同一词重复五次"],
          ["书写", "字迹清楚；词数达标", "字数不足 150；涂改过多"]
        ]},
        { type: "note", tone: "gold", title: "阅卷现实", text: "阅卷人看一篇作文通常只有几十秒：先看**结构**，再扫**语言**，最后确认**内容**。所以开头和结尾要清楚，主体段要有具体例子，语法错误不要出现在第一段。" },
        { type: "h", text: "600 分作文的 5 个硬指标" },
        { type: "list", items: [
          "**开头 2–3 句**：交代现象或争议，给出明确立场，不绕圈子。",
          "**主体 2 个理由**：每个理由配一个具体场景、数据感或对比，不写“众所周知”。",
          "**至少 1 个让步**：Admittedly... / Critics rightly point out...，让论证显得成熟。",
          "**至少 2 个准确搭配**：不是大词，而是像 conducive to、attribute A to B、undermine trust 这样的组合。",
          "**结尾 1 句收束**：回到题目，不引入新观点；可以用 not... but... 或 less about... than about...。"
        ]},
        { type: "note", tone: "plain", title: "关于模板", text: "模板只提供骨架，不提供内容。背 3 个开头、3 个结尾、6 个功能句，足够应对大多数题目；把整篇模板背下来，反而容易在换题时露馅。" }
      ]
    },
    {
      id: "structure",
      title: "三种题型与结构模板",
      kicker: "30 分钟里最稳的三副骨架",
      blocks: [
        { type: "p", text: "近年六级写作以 **观点论证、现象解释、名言/引言** 为主。三段不是万能，但在 30 分钟里最稳：开头交代 + 立场，主体两个理由（或一个理由 + 一个让步），结尾收束。" },
        { type: "template", title: "模板 A · 观点论证（最常用）", slots: [
          { label: "现象", hint: "一句话交代背景，不超两行" },
          { label: "立场", hint: "I would argue that ..." },
          { label: "理由 1", hint: "具体场景/机制" },
          { label: "理由 2", hint: "让步或对比" },
          { label: "收束", hint: "not... but... / less about... than about..." }
        ], body: "**开头**：In an age when {{现象}}, the question is no longer whether {{A}}, but how {{B}}. I would argue that {{立场}}.\n**主体 1**：The most immediate reason is {{理由 1}}. Consider {{具体场景}}; it shows that {{解释}}.\n**主体 2**：Admittedly, {{让步}}. However, {{回应让步 + 理由 2}}.\n**结尾**：Ultimately, {{主题}} is less about {{表面}} than about {{本质}}.", example: "In an age when information is abundant, the question is no longer whether we can find it, but whether we can judge it. I would argue that digital literacy is not a luxury but a necessity." },
        { type: "template", title: "模板 B · 现象解释", slots: [
          { label: "现象", hint: "用具体变化开头" },
          { label: "原因 1", hint: "表面原因" },
          { label: "原因 2", hint: "更深层原因" },
          { label: "影响", hint: "对个人/社会" },
          { label: "态度", hint: "监管/教育/个人选择" }
        ], body: "**开头**：The past decade has witnessed {{现象}}. What was once {{旧状态}} has become {{新状态}}.\n**原因**：This is partly because {{原因 1}}, but the deeper reason lies in {{原因 2}}.\n**影响**：The consequence is double-edged: {{正面}}, yet {{负面}}.\n**结尾**：The goal is not to {{极端做法}}, but to {{平衡做法}}.", example: "The past decade has witnessed the rise of short-form video. What was once a way to relax has become a default way to fill every spare minute." },
        { type: "template", title: "模板 C · 名言/引言", slots: [
          { label: "引语", hint: "用自己的话解释，不要重复原句" },
          { label: "立场", hint: "同意/部分同意" },
          { label: "例证", hint: "一个具体人或场景" },
          { label: "限定", hint: "在什么条件下成立" },
          { label: "收束", hint: "回到现实" }
        ], body: "**开头**：The saying “{{引语}}” suggests that {{解释}}. I largely agree, though with one qualification.\n**主体**：{{例证}}. It illustrates that {{论点}}.\n**限定**：This is not to say that {{过度推论}}. Rather, {{限定条件}}.\n**结尾**：In practice, the saying is most useful when it reminds us to {{行动}}.", example: "The saying “Well begun is half done” suggests that a good start matters. I largely agree, though with one qualification: a start without follow-through is only a rehearsal." },
        { type: "note", tone: "gold", title: "结构不是八股", text: "模板只负责让你在考场上前 5 分钟不慌。真正拉开差距的是主体段里的**具体论据**：一个人、一个场景、一个机制，比三句抽象口号更有说服力。" }
      ]
    },
    {
      id: "phrases",
      title: "高分句式库",
      kicker: "按功能背，考场直接调用",
      blocks: [
        { type: "p", text: "下面 24 句按功能分组。不要全部背；先挑 **开头 2 句、观点 2 句、让步 2 句、结尾 2 句**，练到能替换关键词。每句都配了使用场景，背的时候连同场景一起记。" },
        { type: "cards", items: [
          { tag: "开头", en: "In an age when information is abundant, the question is no longer whether we can find it, but whether we can judge it.", cn: "在信息充裕的时代，问题不再是能否找到信息，而是能否判断信息。", use: "数字素养 / 信息类" },
          { tag: "开头", en: "Few issues are as contested as artificial intelligence, yet one point is difficult to dispute: it is already reshaping the nature of work.", cn: "很少有议题像人工智能这样充满争议，但有一点难以否认：它已经在重塑工作的性质。", use: "AI / 科技类" },
          { tag: "开头", en: "The past decade has witnessed an unprecedented shift in the way young people learn, work, and connect.", cn: "过去十年，年轻人的学习、工作和连接方式发生了前所未有的变化。", use: "时代背景" },
          { tag: "观点", en: "I would argue that digital literacy is not a luxury but a necessity for anyone who hopes to participate in public life.", cn: "我认为，数字素养不是奢侈品，而是任何希望参与公共生活的人的必需品。", use: "提出中心论点" },
          { tag: "观点", en: "The case for social practice rests not on the claim that classrooms are useless, but on the fact that knowledge becomes meaningful when tested.", cn: "支持社会实践的理由并不是课堂无用，而是知识在被检验时才有意义。", use: "让步式论点" },
          { tag: "观点", en: "What matters is not whether technology enters the classroom, but under what conditions it improves learning.", cn: "重要的不是技术是否进入课堂，而是在什么条件下它能改善学习。", use: "技术 / 教育" },
          { tag: "原因", en: "This is partly because the labor market is changing, but the deeper reason lies in how we define a good education.", cn: "部分原因是劳动力市场在变，但更深层的原因在于我们如何定义好的教育。", use: "原因分析" },
          { tag: "原因", en: "A more convincing explanation is that algorithms reward attention rather than accuracy.", cn: "更有说服力的解释是：算法奖励的是注意力，而不是准确性。", use: "媒体 / 算法" },
          { tag: "原因", en: "The problem is compounded by a culture that treats exhaustion as evidence of commitment.", cn: "一种把疲惫当作投入证明的文化，使问题更加严重。", use: "健康 / 教育" },
          { tag: "举例", en: "Consider the student who can cite dozens of sources but cannot explain why any of them should be trusted.", cn: "想想那种能列出几十个来源、却说不清为何该相信其中任何一个的学生。", use: "数字素养 / 教育" },
          { tag: "举例", en: "A concrete example is the gig worker whose schedule is set by an algorithm he cannot see, let alone question.", cn: "一个具体的例子是零工劳动者：他的排班由一个看不见、更无法质疑的算法决定。", use: "AI / 就业" },
          { tag: "举例", en: "This is not a hypothetical concern; it is already visible in the way many students study.", cn: "这不是假设性的担忧；它已经体现在许多学生的学习方式中。", use: "强调问题真实" },
          { tag: "对比", en: "Compared with passive consumption, active production forces learners to confront what they do not yet understand.", cn: "与被动消费相比，主动产出迫使学习者面对自己尚未理解的东西。", use: "学习方式" },
          { tag: "对比", en: "The contrast is instructive: a platform can connect millions of people while leaving each of them alone.", cn: "这一对比很说明问题：平台可以连接数百万人，却让每个人依然孤独。", use: "社交媒体" },
          { tag: "对比", en: "It would be misleading to treat tradition and innovation as opposites; the most durable cultures borrow from both.", cn: "把传统与创新视为对立面会产生误导；最有生命力的文化往往兼取两者。", use: "文化类" },
          { tag: "让步", en: "Admittedly, social media has made it easier for marginalized voices to be heard; however, this does not mean that volume should be mistaken for truth.", cn: "诚然，社交媒体让边缘声音更容易被听见；但这并不意味着音量可以等同于真相。", use: "社交媒体" },
          { tag: "让步", en: "Critics rightly point out that automation destroys some jobs; even so, the more important question is how quickly new ones can be created.", cn: "批评者正确地指出自动化会摧毁一些岗位；即便如此，更重要的问题是新的岗位能多快被创造出来。", use: "AI / 就业" },
          { tag: "让步", en: "One must concede that self-discipline can be demanding; the question is whether the alternative is any easier.", cn: "必须承认自律可能很辛苦；问题在于，替代方案是否更轻松。", use: "自律 / 成长" },
          { tag: "建议", en: "The first step is to redesign the incentives, not merely to ask individuals to try harder.", cn: "第一步是重新设计激励机制，而不只是要求个人更努力。", use: "政策 / 制度" },
          { tag: "建议", en: "Universities and employers should work together to make internship experience a normal part of education, not a privilege reserved for the connected.", cn: "大学和雇主应合作，让实习经历成为教育的常规部分，而不是关系户的特权。", use: "教育 / 就业" },
          { tag: "建议", en: "A realistic policy would target the transition, rather than pretend that the disruption will not happen.", cn: "现实的政策应针对转型过程，而不是假装冲击不会发生。", use: "AI / 政策" },
          { tag: "结尾", en: "Ultimately, education is less about filling students with answers than about teaching them how to live with uncertainty.", cn: "归根结底，教育不是把答案灌给学生，而是教他们如何与不确定性共处。", use: "教育类" },
          { tag: "结尾", en: "If the Chinese Dream is to mean more than a slogan, it must be measured by the opportunities available to ordinary young people.", cn: "如果中国梦不只是一句口号，它就必须以普通青年获得的机会来衡量。", use: "中国梦 / 社会" },
          { tag: "结尾", en: "The goal is not to eliminate technology from education, but to ensure that it serves learning rather than the other way around.", cn: "目标不是把技术从教育中清除，而是确保技术服务于学习，而不是反过来。", use: "技术 / 教育" }
        ]},
        { type: "note", tone: "plain", title: "怎么练", text: "每天挑 2 句，遮住英文，看中文复述；再换一个题目关键词重写一遍。能改写，才算真的会；只会背原句，换题就废。" }
      ]
    },
    {
      id: "topics",
      title: "话题素材包",
      kicker: "六个高频方向：观点、理由、例子、词簇",
      blocks: [
        { type: "p", text: "每个话题准备 **一个立场、两个理由、一个具体例子、一组可调用词**。考场上先判断题目的方向，再把素材改写成题目需要的句子。词簇里的词都可以点开看真题用法。" },
        { type: "topics", items: [
          {
            title: "科技与 AI",
            tag: "technology",
            thesis: "技术本身不是答案，制度与判断力才是。",
            points: [
              { h: "效率与判断", text: "AI 能加速信息处理，但不能替人决定什么值得相信；效率提升不等于判断力提升。" },
              { h: "就业替代与创造", text: "重复性任务先被替代，新岗位需要更高的沟通、判断和跨领域能力；转型成本由谁承担是政策问题。" },
              { h: "注意力与隐私", text: "算法奖励注意力，容易放大极端内容；平台责任不能只靠用户自律。" }
            ],
            words: ["unprecedented", "pervasive", "integrate", "facilitate", "mitigate", "undermine", "scrutiny", "imperative"]
          },
          {
            title: "教育与学习",
            tag: "education",
            thesis: "好的教育不是灌满一桶水，而是点燃一团火。",
            points: [
              { h: "自主学习", text: "真正的自主学习需要选择权、反馈和责任，让学生承担一部分选择。" },
              { h: "理论与实践", text: "社会实践不是反智，而是让理论暴露盲点；两者互补而非替代。" },
              { h: "数字素养", text: "会搜索不等于会判断；数字素养的核心是评估来源、识别偏差、保护隐私。" }
            ],
            words: ["cultivate", "foster", "conducive", "comprehensive", "empirical", "articulate", "implement", "enhance"]
          },
          {
            title: "文化与传承",
            tag: "culture",
            thesis: "传统不是用来供着的，而是用来继续生长的。",
            points: [
              { h: "传统与现代", text: "最有生命力的文化会吸收外来元素，也保留自己的语法；把传统与创新对立起来是误解。" },
              { h: "文化自信", text: "自信不是自夸，而是能清楚说明自己的文化为什么值得被理解。" },
              { h: "商业化风险", text: "文化产业化能带来资源，也可能把复杂传统压成几个好卖的符号。" }
            ],
            words: ["advocate", "consensus", "paramount", "prevail", "integrate", "cultivate", "enhance", "conducive"]
          },
          {
            title: "环境与可持续",
            tag: "environment",
            thesis: "个人行动重要，但制度设计决定规模。",
            points: [
              { h: "个人与制度", text: "少用塑料袋有意义，但能源结构、交通系统和生产方式才是决定性变量。" },
              { h: "发展与生态", text: "增长与环保不是简单二选一；真正的难题是转型成本和代际公平。" },
              { h: "技术与责任", text: "技术可以降低排放，也可能制造新的消耗；需要全生命周期评估。" }
            ],
            words: ["inevitable", "detrimental", "mitigate", "constrain", "consensus", "pervasive", "imperative", "integrate"]
          },
          {
            title: "健康与心理",
            tag: "health",
            thesis: "心理健康不是个人软弱的证据，而是环境与支持系统的镜子。",
            points: [
              { h: "压力", text: "适度的压力能促进行动，长期的、不可控的压力会损害认知与健康。" },
              { h: "社交媒体", text: "比较文化、无限滚动和算法推荐共同作用；不能只怪个人自控力。" },
              { h: "求助", text: "去污名化、可获得的咨询服务和合理的学业负担，比一句“想开点”有用。" }
            ],
            words: ["alleviate", "deteriorate", "detrimental", "undermine", "conducive", "imperative", "paramount", "foster"]
          },
          {
            title: "就业与能力",
            tag: "career",
            thesis: "未来职业奖励的不是单一证书，而是可迁移的能力组合。",
            points: [
              { h: "AI 替代", text: "先被替代的是可标准化的任务，不是整个职业；人的判断、沟通和责任承担仍然稀缺。" },
              { h: "软技能", text: "表达、合作、提问和跨文化沟通，是自动化难以替代的部分。" },
              { h: "终身学习", text: "职业安全感来自可迁移能力；一份永远不变的工作越来越少见。" }
            ],
            words: ["articulate", "comprehensive", "entail", "enhance", "incentive", "implement", "integrate", "inevitable"]
          }
        ]}
      ]
    },
    {
      id: "errors",
      title: "中式英语与常见错误",
      kicker: "先把明显的错改掉，分数就上来了",
      blocks: [
        { type: "p", text: "下面 10 组是六级作文里最常见、也最容易改掉的问题。**不要为了高级而高级**：一个准确的普通搭配，胜过一个用错的高级词。" },
        { type: "compare", items: [
          { bad: "With the development of society, more and more people pay attention to ...", good: "Attention to ... has grown as ...", why: "开头套话太空，且 development of society 太泛；直接说哪个变化。" },
          { bad: "It is obviously that ...", good: "It is obvious that ...", why: "It is + adj. + that 从句，这里用形容词 obvious；obviously 是副词，位置不对。" },
          { bad: "The reason is because ...", good: "The reason is that ...", why: "reason 和 because 语义重复；用 that 引导表语从句。" },
          { bad: "Although ..., but ...", good: "Although ..., ...", why: "英语中 although 和 but 不能同时引导一个句子。" },
          { bad: "People think that ...", good: "It is widely believed that ...", why: "正式写作中少用泛泛的 people think；用被动或具体主语。" },
          { bad: "I very agree with ...", good: "I strongly agree with ...", why: "very 不能直接修饰动词 agree；用 strongly。" },
          { bad: "The society should ...", good: "Society should ...", why: "泛指整个社会时，society 前不加 the。" },
          { bad: "learn knowledge", good: "acquire knowledge / gain knowledge", why: "knowledge 不与 learn 搭配；用 acquire/gain。" },
          { bad: "make us happy", good: "contribute to our well-being", why: "口语化且笼统；well-being 更正式，搭配 contribute to。" },
          { bad: "open the computer", good: "turn on the computer", why: "开电脑用 turn on；open 用于打开文件/盒子。" }
        ]}
      ]
    },
    {
      id: "models",
      title: "真题范文批注",
      kicker: "看结构，不要背全文",
      blocks: [
        { type: "p", text: "这里收录 **7 篇**：两篇原创示范、一篇 PEE 示范、两篇站内范文，以及两篇从站内批改样本中整理的改稿。每段后面有批注，标出可复用的结构和词。范文用于对照，题干为公开回忆整理。" },
        { type: "essay", title: "Preparing for Challenges, Not Just Waiting for Them", promptId: "w2025-12-3", paragraphs: [
          { en: "When competition intensifies, it is tempting to tell students simply to work harder. I would advocate a more deliberate approach: preparation should be built into university life long before graduation.", note: "开头：先否定简单答案，再给出主张；advocate 比 think 更有立场。" },
          { en: "Academic competence is the foundation. Yet a comprehensive education also requires soft skills that no exam measures directly. Students need opportunities to articulate an argument, work with people who disagree with them, and take responsibility for a result they cannot control. Internships and group projects, if designed well, can foster these abilities far more effectively than a lecture on teamwork.", note: "主体 1：三维准备中的前两项；comprehensive / articulate / foster 三个词都服务于论证。" },
          { en: "A growth mindset matters just as much. Students who attribute every failure to fixed talent will avoid challenges; those who treat failure as information will seek them out. Universities can implement small changes, such as allowing revision after feedback, that make this mindset practical rather than rhetorical.", note: "主体 2：attribute / implement；用具体制度（允许修改）支撑“成长心态”。" },
          { en: "Preparation does not guarantee success, and it would be dishonest to pretend otherwise. But it enhances the odds, and it builds the confidence to act when certainty is unavailable. That is what a university owes its students.", note: "结尾：让步 + 收束；enhance the odds 比 increase the chance 更简洁。" }
        ], takeaways: [
          "开头用 I would advocate a more deliberate approach 代替 I think，立场更清楚。",
          "主体段每段一个核心词：comprehensive / growth mindset，不堆砌。",
          "结尾先让步再收束，避免“只要……就一定能……”的绝对化。"
        ], words: ["advocate", "comprehensive", "articulate", "foster", "attribute", "implement", "enhance", "inevitable"] },
        { type: "essay", title: "Self-Discipline as a Set of Habits", promptId: "w2024-12-1", paragraphs: [
          { en: "Self-discipline is often imagined as a personality trait that some people are born with. In reality, it is closer to a set of habits that can be cultivated, and the university years are an ideal time to begin.", note: "开头：纠正一个常见误解；cultivate 引出论点。" },
          { en: "The first step is to design an environment conducive to focus. A student who keeps a phone on the desk is not morally weaker than one who leaves it in another room; the second student has simply made the right choice easier. Small systems, such as fixed study blocks and a visible schedule, reduce the need for daily willpower.", note: "主体 1：conducive to focus；用对比和具体系统说明环境的作用。" },
          { en: "The second step is to build in accountability. It is easy to attribute a missed deadline to a lack of time, but a weekly review usually reveals a different story. Friends, mentors, and public commitments can provide the incentive that solitary resolve cannot.", note: "主体 2：attribute / incentive；承认个人叙事可能失真。" },
          { en: "None of this makes self-discipline effortless. It merely makes it less mysterious. The goal is not to become a person who never procrastinates, but to become a person who notices, adjusts, and continues.", note: "结尾：not... but... 收束；三个动词形成节奏。" }
        ], takeaways: [
          "用“纠正误解”开头：often imagined... In reality...，比 Nowadays 更具体。",
          "主体段用 the first step / the second step，结构清楚但不生硬。",
          "结尾 not... but...，把自律从道德问题转成可操作的过程。"
        ], words: ["cultivate", "conducive", "attribute", "incentive", "undermine", "implement", "paramount", "comprehensive"] }
      ]
    },
    {
      id: "plan",
      title: "30 分钟写作流程与自查",
      kicker: "考场上的时间分配，比多背十个词更值钱",
      blocks: [
        { type: "p", text: "写作在听力之后、阅读之前，时间紧。把 30 分钟切成四段，能避免“前松后紧”和字数不足。" },
        { type: "list", items: [
          "**0–5 分钟**：审题，圈出题目里的每一个要求；用中文列 3 行提纲（立场 + 两个理由/例子）。",
          "**5–23 分钟**：写。开头 3 句，主体两段各 4–6 句，结尾 2–3 句。不会拼的词立刻换一个会拼的。",
          "**23–27 分钟**：检查主谓一致、时态、冠词、单复数、拼写；特别看第一段和最后一段。",
          "**27–30 分钟**：数词数；如果不足 150，补一个具体例子；如果超过 200，删掉重复的形容词。"
        ]},
        { type: "h", text: "交卷前 60 秒自查" },
        { type: "checklist", items: [
          "题目里的每个要求都回应了吗？",
          "开头有没有明确立场，而不是只复述题目？",
          "主体段有没有一个具体例子或机制，而不是三句口号？",
          "有没有至少一个让步句（Admittedly / Critics rightly point out）？",
          "第一段和最后一段有没有明显的语法或拼写错误？",
          "词数在 150–200 之间吗？"
        ]},
        { type: "note", tone: "gold", title: "600 分取舍", text: "宁可少一个高级词，不要多一个语法错。阅卷人不会因为你用了 ubiquitous 就给高分，但会因为主谓不一致、时态混乱而扣分。先把准确做到，再谈漂亮。" }
      ]
    }
  ]
};
