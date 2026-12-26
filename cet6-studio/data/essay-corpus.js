/* 六级冲刺台 · 批改语料并入包
   来源：站内写作语料整理（批改样本、长期计划与讲义结构）。
   处理原则：保留可复用的结构、句子和批改证据；姓名、日期与具体分数已匿名化；
   与现有公开资料重复的内容不再重复收录。 */
window.CET6_ESSAY_CORPUS = {
  meta: {
    version: "2026-10-28 · 语料并入",
    source: "站内写作语料与批改样本",
    note: "批改样本已做匿名化处理；例句保留原貌，明显录入错误在解析中指出。"
  },

  newPrompts: [
    {
      id: "w2025-06-4",
      yearLabel: "2025.06 · 六级写作",
      promptCn: "求职要求越来越高，大学生应为未来职业做更好的准备。",
      promptEn: "As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career.",
      type: "首句续写",
      typeLabel: "首句续写",
      topic: "career",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "w2021-12-4",
      yearLabel: "2021.12 · 六级写作",
      promptCn: "年轻人花大量时间上网，却常常无法识别虚假信息、判断来源可靠性。请评论现象并提出措施。",
      promptEn: "Young people spend a lot of time on the internet. However, they are sometimes unable to recognize false information, judge the reliability of online sources, or tell real news from fake ones.",
      type: "措施建议",
      typeLabel: "措施建议",
      topic: "media",
      note: "公开真题回忆；题干为整理版。"
    },
    {
      id: "sample-respect",
      yearLabel: "批改样本 · 名言评论",
      promptCn: "评论名言“Respect others, and you will be respected.”并举例说明。",
      promptEn: "Write an essay commenting on the saying “Respect others, and you will be respected.” You can cite examples to illustrate your views.",
      type: "名言评论",
      typeLabel: "名言评论",
      topic: "society",
      note: "来自站内批改样本，非官方真题年份；用于重写和对照。"
    },
    {
      id: "sample-appearance",
      yearLabel: "批改样本 · 首句续写",
      promptCn: "以“People are now increasingly aware of the danger of ‘appearance anxiety’ or being obsessed with one’s looks.”开头写一篇作文。",
      promptEn: "People are now increasingly aware of the danger of “appearance anxiety” or being obsessed with one’s looks.",
      type: "首句续写",
      typeLabel: "首句续写",
      topic: "health",
      note: "来自站内批改样本，非官方真题年份；用于重写和对照。"
    }
  ],

  lecturePrompts: [
    {
      id: "lec-help-needy",
      yearLabel: "讲义题 · 首句续写",
      promptCn: "越来越多的人乐于向有需要的人伸出援手。请评论这一现象。",
      promptEn: "Nowadays more and more people take delight in offering help to the needy.",
      type: "首句续写",
      typeLabel: "首句续写",
      topic: "society",
      note: "来自站内讲义整理，未标年份；按真题 Directions 格式整理。",
      direction: "What",
      directionLabel: "讨论影响"
    },
    {
      id: "lec-practice-study",
      yearLabel: "讲义题 · 首句续写",
      promptCn: "越来越多大学生意识到社会实践与专业学习同等重要。",
      promptEn: "Nowadays more and more college students have come to realize social practice and academic learning are equally important.",
      type: "首句续写",
      typeLabel: "首句续写",
      topic: "education",
      note: "来自站内讲义整理，未标年份；按真题 Directions 格式整理。",
      direction: "Why",
      directionLabel: "分析原因"
    },
    {
      id: "lec-basics",
      yearLabel: "讲义题 · 首句续写",
      promptCn: "众所周知，掌握扎实的基础知识对学生学好一门学科至关重要。",
      promptEn: "As is known to all, gaining a sound knowledge of the basics is of vital importance for students to master an academic subject.",
      type: "首句续写",
      typeLabel: "首句续写",
      topic: "education",
      note: "来自站内讲义整理，未标年份；Directions 另注明“不含所给句 150–200 词”。",
      direction: "Why",
      directionLabel: "分析原因"
    }
  ],

  /* 写后自查：来自《六级长期提分学习计划》第三节标签表（A1–E2 全 15 项）。
     auto 字段标出哪些项可以由机器先扫一遍；扫不出来的仍然要人勾。 */
  selfCheck: {
    layers: [
      { key: "A", name: "任务层", note: "0 容忍" },
      { key: "B", name: "结构层", note: "PEE 与不重复" },
      { key: "C", name: "语法层", note: "语法层是主战场" },
      { key: "D", name: "词汇层", note: "搭配与口头禅" },
      { key: "E", name: "收尾层", note: "留 2 分钟" }
    ],
    tags: [
      { id: "A1", layer: "A", q: "题目给定的句子一字不差抄在开头了吗？", auto: "given" },
      { id: "A2", layer: "A", q: "抄完之后是顺畅续写，而不是另起一句换话题？", auto: "hook" },
      { id: "A3", layer: "A", q: "禁用清单里的万能句有没有出现？", auto: "banned" },
      { id: "A4", layer: "A", q: "词数在 150–200 之间？（少于 150 直接扣分）", auto: "count" },
      { id: "B1", layer: "B", q: "每个分论点都有 PEE 三层吗？", auto: "pee" },
      { id: "B2", layer: "B", q: "每个 Example 都落到具体场景（谁、在哪、做了什么、结果如何）吗？" },
      { id: "B3", layer: "B", q: "分论点之间是递进或并列，不是同一意思换说法？", auto: "repeat" },
      { id: "B4", layer: "B", q: "尾段表明态度 + 展望/呼吁，且没重复第二段？" },
      { id: "C1", layer: "C", q: "单数可数名词都有冠词吗？a / an 按读音选对了吗？", auto: "aAn" },
      { id: "C2", layer: "C", q: "抽象不可数名词有没有误加 the？", auto: "theMass" },
      { id: "C3", layer: "C", q: "主语和谓语之间被插入成分隔开时，谓语数还对吗？" },
      { id: "C4", layer: "C", q: "介词后面是动名词（-ing）吗？", auto: "prepBare" },
      { id: "C5", layer: "C", q: "形容词修饰名词、副词修饰动词——词性放对了吗？" },
      { id: "C6", layer: "C", q: "定语从句的谓语与先行词单复数一致吗？" },
      { id: "D1", layer: "D", q: "有没有中式直译？", auto: "chinglish" },
      { id: "D2", layer: "D", q: "动词搭配对吗？（enforce 用于法律，人用 force）", auto: "chinglish" },
      { id: "D3", layer: "D", q: "口头禅有没有复发？重点盯 in which case", auto: "pets" },
      { id: "E1", layer: "E", q: "留 2 分钟通读，专查拼写。", auto: "spelling" },
      { id: "E2", layer: "E", q: "标点：逗号有没有连句（comma splice）？", auto: "splice" }
    ],
    banned: [
      { re: "with the rapid development of", why: "万能开头，零信息量且占词数" },
      { re: "as far as i am concerned", why: "模板套话" },
      { re: "as we all know", why: "模板套话" },
      { re: "every coin has two sides", why: "模板套话" },
      { re: "with the development of society", why: "万能开头" },
      { re: "in the modern society", why: "模板 + 冠词误用" },
      { re: "it is no doubt that", why: "缺 there，模板句" }
    ],
    pets: [
      { re: "in which case", limit: 1, why: "你跨三稿未改掉的头号口头禅", to: "拆句，或 and in such a context" },
      { re: "last but not least", limit: 1, why: "模板化收尾连接词", to: "更替为 Equally important / Finally" },
      { re: "more and more", limit: 2, why: "程度表达偷懒", to: "a growing number of / increasingly" },
      { re: "play an important role", limit: 1, why: "空泛动词短语", to: "写清“对什么起作用、怎么起作用”" }
    ],
    chinglish: [
      { re: "get unhealthy fruits", to: "end up physically weaker", why: "“恶果”不等于 unhealthy fruits" },
      { re: "the value of society", to: "social values", why: "中式直译" },
      { re: "enforce themselves to", to: "force themselves to", why: "enforce 用于执行法律/政策" },
      { re: "more possibly", to: "more likely", why: "副词误用" },
      { re: "pursue .*goals", to: "pursue unreasonable goals", why: "检查是不是副词错当形容词" },
      { re: "the true meaningful", to: "the true meaning of life", why: "形容词错当名词" },
      { re: "is attached to being", to: "serves as", why: "动词堆叠" },
      { re: "set themselves to other", to: "put themselves in others' shoes", why: "中式搭配" },
      { re: "reduce eat", to: "eat less", why: "reduce 后接名词或动名词" },
      { re: "chase a more beautiful appearance not", to: "a more attractive appearance rather than", why: "平行结构缺失" }
    ],
    spelling: [
      { re: "dastic", to: "drastic" },
      { re: "irational", to: "irrational" },
      { re: "enviroment", to: "environment" },
      { re: "goverment", to: "government" },
      { re: "managment", to: "management" },
      { re: "peaple", to: "people" },
      { re: "knowledges", to: "knowledge" },
      { re: "advices", to: "advice" },
      { re: "information s", to: "information" },
      { re: "first-impression", to: "first impression", why: "复合词不随意加连字符" }
    ],
    prepBare: ["recognize", "realise", "realize", "recognise", "solve", "improve", "build", "cultivate", "develop", "make", "take", "get", "gain", "raise", "chase", "pursue", "adopt", "provide"],
    theMass: ["rapid development", "society", "knowledge", "information", "advice", "progress", "experience of"],
    aAnVowel: ["unreasonable", "honest", "hour", "useful", "university", "European", "one-way", "X-ray", "MP3", "FBI"],
    exampleMarks: ["for instance", "for example", "such as", "consider the case", "take ", "a recent survey", "research from", "according to", "in interviews", "for example,"],
    openers: 3
  },

  /* 批改页上的手写旁批与眉批：只存在于图片，txt 里没有。
     批注出自老师，这里只记录指向的具体词形与改法，不复制成段文字。 */
  teacherNotes: [
    { wrong: "（整篇眉批）", right: "写作方向偏离", why: "0904 初稿右上角的总评：首句没接住题目名言之后，全文就顺着模板走了。方向错了，语言再好也补不回来。" },
    { wrong: "in interviews, group work or others", right: "…or similar occasions", why: "others 指“其他人”，这里要的是“类似场合”。老师直接给了 or similar occasions。" },
    { wrong: "the belief among all", right: "a shared belief of individuals", why: "individuals 是老师在上行补的词：泛指“所有人”不如落到“个体”。" },
    { wrong: "a kind first impression", right: "a positive first impression", why: "旁批写着“修饰人 / positive”：kind 修饰人的性格，第一印象该用 positive / favourable。" },
    { wrong: "people's daily life", right: "people's daily lives", why: "复数主语配复数 life → lives。" },
    { wrong: "we should cultivate a good habit", right: "cultivated（过去式语境）", why: "0913 逐词改：时态与主句一致，别一路用原形。" },
    { wrong: "reduce eat", right: "eat less / reduce eating", why: "reduce 后面要接名词或动名词；想表达“少吃”，eat less 最省事。" },
    { wrong: "do a healthy diet", right: "take / adopt a healthy diet", why: "搭配动词写错：diet 配 take / adopt / go on，不配 do。" },
    { wrong: "their body", right: "their bodies", why: "主语是复数 people，身体也要复数。" },
    { wrong: "In the situation of which social media shaped", right: "in situations shaped by / in a climate created by", why: "situation of which 是从中文直译过来的框架；老师把 of 划掉，改成 in。" },
    { wrong: "the glamorous of images", right: "glamour / glamorous images", why: "glamorous 是形容词，名词是 glamour；0913 上被圈出。" }
  ],

  peeBank: {
    note: "第二段是全文核心，约占 60% 篇幅；每个分论点都走满三层，例证必须落到人、地点、动作、结果。",
    layers: [
      { role: "观点句", job: "直接陈述论点，句式简洁有力", link: ["To begin with, ...", "Furthermore, ...", "In addition, ..."] },
      { role: "解释句", job: "解释为什么成立：原因、机制、逻辑", link: ["This is because ...", "The reason is that ...", "Without ..., one cannot ..."] },
      { role: "例证句", job: "用具体例子或假设情境支撑", link: ["For instance, ...", "Consider the case of ...", "Take ... as an example"] }
    ],
    demo: {
      point: "示例论点：提高工作效率",
      rows: [
        { role: "观点句", en: "To begin with, improving work efficiency is the most direct path to creating more leisure time." },
        { role: "解释句", en: "When people learn to prioritize tasks and eliminate distractions, they can accomplish the same amount of work in significantly less time, leaving more hours for rest and personal pursuits." },
        { role: "例证句", en: "For instance, adopting time-management techniques such as the Pomodoro method — working in focused 25-minute intervals — has been shown to boost productivity while reducing mental fatigue." }
      ],
      note: "例证句里的“番茄工作法 + 25 分钟专注段”就是具体场景；换成 adopting better time management 就退回空话。"
    }
  },

  hooks: [
    {
      direction: "Why",
      label: "分析原因",
      when: "首句已经给出结果或表面理由，需要继续往下挖。",
      opening: "A closer look reveals what lies behind this phenomenon: ...",
      risk: "首句换一种说法会变成重复；至少给出一个首句没说的机制。",
      swaps: [
        { word: "reveals", alts: ["demonstrates", "illustrates"], note: "讲义旁批：换动词比换形容词更稳" },
        { word: "phenomenon", alts: ["trend", "shift", "development"], note: "视题目微调，别一路只用 phenomenon" },
        { word: "outcome", alts: ["trend"], note: "讲义旁批把 outcome 改成了 trend" }
      ],
      tail: "including + 核心观点"
    },
    {
      direction: "How",
      label: "提出做法",
      when: "首句出现 should / ought to / it is important to，重点写“怎么做”。",
      opening: "Addressing this issue requires efforts on multiple levels, including ...",
      risk: "每条建议写清“谁、做什么、为什么有效”。",
      swaps: [
        { word: "积极现象要不要延续", alts: ["sustain", "encourage", "build on"], note: "正面趋势用这三个" },
        { word: "消极现象要不要遏制", alts: ["reverse", "address", "tackle"], note: "负面趋势用这三个，别混用" }
      ],
      tail: "including + 措施总起"
    },
    {
      direction: "What",
      label: "讨论影响",
      when: "首句描述一个明显趋势，需要评价它对个人、群体或社会的影响。",
      opening: "This trend carries implications that extend well beyond the surface, including ...",
      risk: "影响要落到具体对象，否则容易写成“it is good/bad for society”的空话。",
      swaps: [
        { word: "中性总起", alts: ["implications", "consequences"], note: "两个词自带中性属性，后文写正面或负面都成立" },
        { word: "只写正面", alts: ["The benefits this trend brings are both tangible and far-reaching."], note: "想更精确就直接分极性" }
      ],
      tail: "including + 措施与影响"
    }
  ],

  transitions: [
    { tag: "Why", en: "A closer look reveals what lies behind this phenomenon: ...", cn: "进一步看，这一现象背后是……", use: "原因分析的第一句" },
    { tag: "Why", en: "This state of affairs has not come about without reason: ...", cn: "这种情况并非无缘无故：……", use: "从现象转入原因" },
    { tag: "Why", en: "Several factors have converged to produce this outcome: ...", cn: "多种因素共同造成了这一结果：……", use: "两个以上原因并列" },
    { tag: "How", en: "To sustain and build on this momentum, efforts can be directed toward several fronts, including ...", cn: "要延续并扩大这一势头，可以从几个方面着手，包括……", use: "积极现象、继续加强" },
    { tag: "How", en: "To reverse this trend, a combination of measures is called for.", cn: "要扭转这一趋势，需要一套组合措施。", use: "消极现象、遏制改善" },
    { tag: "How", en: "Addressing this issue requires efforts on multiple levels, including ...", cn: "应对这一问题需要多层面努力，包括……", use: "措施建议型主体开头" },
    { tag: "What", en: "This trend carries implications that extend well beyond the surface, including ...", cn: "这一趋势的影响远超表面，包括……", use: "中性或正负影响" },
    { tag: "What", en: "The ripple effects of this development are worth examining.", cn: "这一发展的连锁影响值得审视。", use: "影响分析的过渡句" },
    { tag: "What", en: "If left unchecked, this phenomenon may exact a toll beyond what is immediately visible.", cn: "若不加以控制，这一现象可能造成超出眼前可见范围的代价。", use: "负面影响的推进" }
  ],

  compareItems: [
    {
      bad: "With the rapid development of society, the issue of people's socialization has attracted more and more attention.",
      good: "“Respect others, and you will be respected” is a proverb that captures a simple truth about human interaction.",
      why: "万能开头与题目名言脱节，还占用词数。改稿直接钩住给定句，用同位语和定语从句完成衔接。",
      lang: "en"
    },
    {
      bad: "It has fostered a drastic social atmosphere, which is harmful to physical health, mental health and the value of society.",
      good: "This obsession has cultivated a toxic social atmosphere that endangers physical health, mental health and social values alike.",
      why: "首句之后用 This obsession 回指，续写不断线；toxic / endanger 比 drastic / harmful 搭配更准。",
      lang: "en"
    },
    {
      bad: "When it comes to interviews, group work or others, respect can play a crucial role.",
      good: "This is especially evident in interviews, where a candidate who listens patiently and speaks politely tends to win the interviewer's favor.",
      why: "从抽象判断改成具体场景：地点、人物、动作、结果齐全，这才是 PEE 里能得分的 Example。",
      lang: "en"
    },
    {
      bad: "Respect is like the lubricant which is able to bridge the gaps among people.",
      good: "Confronted with disagreements in daily life, people who acknowledge the opposing side's view rather than insisting on their own make the other party feel heard.",
      why: "比喻本身不错，但只有比喻没有画面。改稿用“分歧中的具体行为”代替空泛的 lubricant。",
      lang: "en"
    },
    {
      bad: "They might pursue irational diet rather than a healthy lifestyle.",
      good: "Some young women starve themselves or undergo risky liposuction, only to end up physically weaker than before.",
      why: "irrational diet 是抽象概括；改稿落到“节食、抽脂、身体变差”的具体结果，例子才可信。",
      lang: "en"
    },
    {
      bad: "That is, someone will be respected if he respects others.",
      good: "This reciprocity lies at the heart of the first impression, conflict, and harmony alike.",
      why: "同义反复变成有信息量的总结：把“互惠”接到 first impression、conflict、harmony 三个场景。",
      lang: "en"
    }
  ],

  teacherTypes: [
    {
      id: "tt-choice",
      title: "对比选择型",
      en: "Choice",
      logic: "先立后破",
      when: "题目给出 A or B，要求你选择一方并说明理由。常见信号：whether to ... or ... / choice between ...",
      structure: [
        "第一段：引出话题 + 简述两方观点 + 交代自己的选择。",
        "第二段：先用 1–2 句承认另一方优势，再用 However / That being said 转折，给出 2–3 个支持自己选择的论据。",
        "第三段：重申选择 + 给出建议或展望。"
      ],
      moves: [
        { h: "承认对方", text: "Admittedly, humanities cultivate cultural sensitivity and eloquent expression." },
        { h: "转折立论", text: "That being said, science deserves priority for two compelling reasons." },
        { h: "论据一", text: "First, scientific training develops transferable problem-solving skills applicable far beyond the laboratory." },
        { h: "论据二", text: "Second, the current job market overwhelmingly favors science graduates in terms of both opportunity and compensation." }
      ],
      watch: [
        "先承认对方优势，再说明自己的选择；一两句就够。",
        "明确选一方；收尾给出选择和建议。",
        "别当两面派：both are good, it depends 这类收尾等于没表态，对比之后必须落在一边。",
        "对比可借数据、就业率、工资差异增强说服力；数字保持真实。"
      ],
      exampleLabel: "讲义示例 · 2017.06 科学还是人文",
      excerpt: "While both paths have merit, I am inclined to recommend science as the more strategic option.",
      excerptCn: "尽管两条路各有价值，我更倾向于把理科视为更具战略性的选择。"
    },
    {
      id: "tt-quote",
      title: "名言哲理型",
      en: "Saying",
      logic: "解释 + 举例 + 升华",
      when: "题目给出一句名言或谚语，要求评论。常见信号：commenting on the saying / illustrate your point of view。",
      structure: [
        "第一段：引用名言 + 用自己的话解释含义（paraphrase）。",
        "第二段：用 1–2 个具体事例论证，可以是名人事例、社会现象或个人经历。",
        "第三段：总结升华 + 号召行动，告诉读者应该怎么做。"
      ],
      moves: [
        { h: "解释而非复述", text: "The saying “Knowledge is a treasure, but practice is the key to it” reveals a profound truth: theoretical knowledge, without practical application, can never translate into real competence." },
        { h: "具体例证", text: "A compelling example is Thomas Edison, who conducted thousands of experiments before successfully inventing the light bulb." },
        { h: "落到行动", text: "Therefore, we should spare no effort to apply what we have learned to practical situations." }
      ],
      watch: [
        "必须用自己的话解释名言，不能只重复题目原句。",
        "别跨题：动笔前先用一句话写下这句名言的核心含义，全文只论证这一句；审题多花两分钟，比写完才发现写偏便宜。",
        "例子写到人名、动作、结果。",
        "结尾要有行动号召，不能只停留在“这个道理很正确”。"
      ],
      exampleLabel: "讲义示例 · 2015.06 知识与实践",
      excerpt: "It was his relentless hands-on practice, rather than textbook knowledge alone, that ultimately led to groundbreaking innovations.",
      excerptCn: "最终带来突破性创新的，是他持续不断的动手实践，而不只是课本知识。"
    },
    {
      id: "tt-phenomenon",
      title: "现象分析型",
      en: "Phenomenon",
      logic: "Why / How / What 三选一",
      when: "题目给出一个首句、现象或趋势，要求评论。常见信号：begins with the sentence / comment on the phenomenon / make comments。",
      structure: [
        "第一段：照抄给定首句，顺势点明本文只选一个展开方向。",
        "第二段：2–3 个同一方向的分论点，每个都走 PEE；Example 落到具体场景。",
        "第三段：表明态度 + 展望或呼吁，不重复第二段。"
      ],
      moves: [
        { h: "首句照抄", text: "As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career." },
        { h: "一句定方向", text: "Rather than leaving this for the final year, students can start building what employers actually look for from the second semester onward." },
        { h: "PEE 一", text: "First and foremost, real work experience tells a student what a classroom cannot. An internship places them in front of live deadlines and difficult colleagues, and that feedback arrives in weeks rather than years." },
        { h: "PEE 二", text: "Equally important are the transferable habits formed outside coursework, because a graduate who can explain, disagree and cooperate is useful to a team on day one." },
      ],
      watch: [
        "给定首句必须一字不差照抄，不能改写或省略。",
        "150–200 词集中写深一个方向。",
        "分论点之间要有递进或并列，不能同一意思换说法。"
      ],
      exampleLabel: "讲义示例 · 2025.06 求职准备",
      excerpt: "A friend of mine, for instance, secured a full-time offer largely because her two marketing internships had already demonstrated her ability to deliver results under pressure.",
      excerptCn: "例如，我的一位朋友之所以拿到全职录用，很大程度上是因为两段市场实习已经证明了她抗压交付结果的能力。",
      promptHref: "#/essay/write/w2025-06-4"
    },
    {
      id: "tt-measure",
      title: "措施建议型",
      en: "Measures",
      logic: "问题 + 原因 + 措施",
      when: "题目描述一个问题，要求评论并提出解决办法。常见信号：suggest measures / how to / what should be done。",
      structure: [
        "第一段：描述问题现象 + 简要分析危害或原因，点到为止。",
        "第二段：2–3 个具体措施，写清谁、做什么、怎么做、为什么有效。",
        "第三段：总结措施的重要性 + 展望，可用 Only + 状语倒装收束。"
      ],
      moves: [
        { h: "问题开场（Never before 倒装）", text: "Never before have students had so much information at their fingertips, yet never before have they found it so hard to tell a reliable source from a fabricated one." },
        { h: "措施一（主体 + 动作 + 为什么有效）", text: "To begin with, universities should treat media literacy as part of general education, because a student who learns to check a source once keeps doing it after graduation." },
        { h: "措施二（换一个主体）", text: "Moreover, platforms themselves share the burden, since a visible credibility label can interrupt a reflexive click before a false claim spreads." },
        { h: "倒装收束（Only when 合拢两个主体）", text: "Only when classroom training and platform design push in the same direction can young users judge what they read with real confidence." },
      ],
      watch: [
        "措施必须具体：谁 + 做什么 + 怎么做，不能只说“we should do something”。",
        "措施要多主体：政府、学校、平台、家庭、个人，至少写两个层面。",
        "措施段回答“谁、做什么、怎么做”。"
      ],
      exampleLabel: "讲义示例 · 2021.12 网络虚假信息",
      excerpt: "Finland's compulsory fact-checking courses, introduced in 2016, have already produced a generation of noticeably more skeptical young readers.",
      excerptCn: "芬兰自 2016 年推行的必修事实核查课程，已经培养出一代明显更具怀疑精神的年轻读者。",
      promptHref: "#/essay/write/w2021-12-4"
    }
  ],

  /* 讲义第一节「原理」：为什么插入语更高级。原 txt 为空壳，此段来自讲义图片。 */
  insertionWhy: {
    essence: "英语句子的骨架是主语 + 谓语（+ 宾语）。插入成分就是在主句中间加一个修饰性、说明性或评论性的成分，把主语和谓语暂时隔开，让读者在读主干的过程中经历一次短暂的停顿再继续。",
    position: "最自然、最常用的位置就是主语和谓语之间。",
    layers: [
      { key: "节奏", text: "一长串主谓宾句子读起来单调，插入成分制造停顿，让节奏有张有弛。书面语讲究长短句交错、主干与修饰交替，插入是最直接的手段。" },
      {
        key: "信息密度",
        text: "把本来要用两句话说清的内容并成一句，读起来更成熟精炼。",
        demo: {
          before: ["The report reveals a clear trend.", "The report draws on three years of data."],
          after: "The report, drawing on three years of data, reveals a clear trend.",
          note: "一句同时装下“报告揭示趋势”和“报告基于三年数据”两层信息。"
        }
      },
      { key: "强调", text: "英语遵循句末重心原则，最重要的信息放句尾。插入把谓语和核心信息往后推，制造期待感，让落在句尾的内容更有分量。" }
    ],
    scenes: [
      { use: "补时间、条件、原因、方式等背景", form: "介词短语 / 副词" },
      { use: "说明主语的身份或特点", form: "同位语 / 形容词短语 / 非限制性定语从句" },
      { use: "表达态度、评论、让步或转折", form: "单个副词 / 评论性分句" }
    ]
  },

  /* 讲义第三节：破折号还是逗号。整节此前未收。 */
  insertionMarks: {
    title: "插入语究竟用破折号还是逗号？",
    rules: [
      { mark: "逗号", text: "默认、中性的包裹方式，语气相对平稳。" },
      { mark: "破折号", text: "成对出现时停顿更强、视觉上更突出，适合强调、补充、转折或较长的解释，语气比逗号重。" }
    ],
    pair: [
      { en: "The results, impressive as they were, came too late.", note: "逗号，语气平稳" },
      { en: "The results — impressive as they were — came too late.", note: "破折号，强调" }
    ]
  },

  insertions: [
    {
      type: "单个副词",
      form: "however / meanwhile / surprisingly / indeed / nevertheless / fortunately / unfortunately 等单个副词，插在主语和谓语之间，前后逗号隔开。",
      examples: [
        { en: "The economy, however, remains fragile despite the government's efforts.", use: "转折" },
        { en: "Young employees, meanwhile, often struggle to draw a line between work and rest.", use: "对比" },
        { en: "The reform, surprisingly, won widespread support from the public.", use: "评论态度" },
        { en: "This method, unfortunately, has been largely ignored by employers.", use: "评价" }
      ],
      note: "最轻的一种插入。一句话最多一个；句首或句尾不重复同一个副词。"
    },
    {
      type: "介词短语",
      form: "in / with / under / despite / without / of + 名词，补时间、条件、背景或观点来源。",
      examples: [
        { en: "The company, in recent years, has expanded rapidly into overseas markets.", use: "时间背景" },
        { en: "Students, under great pressure, often sacrifice sleep and exercise.", use: "处境" },
        { en: "Work, without clear boundaries, tends to invade every corner of life.", use: "条件背景" },
        { en: "A healthy lifestyle, in the eyes of many experts, rests on regular exercise and enough sleep.", use: "观点来源" }
      ],
      note: "优先学这一类。短、稳、容易放对位置，考场上最实用。"
    },
    {
      type: "非谓语动词短语",
      form: "现在分词 -ing 表主动或进行；过去分词 -ed 表被动或完成；插在主语后作状语或定语。",
      examples: [
        { en: "The report, drawing on three years of data, reveals a clear upward trend.", use: "主动" },
        { en: "The new policy, designed to cut costs, backfired within months.", use: "被动" },
        { en: "Workers, facing heavy workloads, often find their leisure time squeezed.", use: "主动" },
        { en: "The survey, conducted among one thousand college students, showed surprising results.", use: "被动" }
      ],
      note: "插入语的逻辑主语要与主句一致。主语是政策，政策不会“设计”，所以用 designed。"
    },
    {
      type: "形容词短语",
      form: "形容词 + 介词短语 / 不定式 / 从句，补充主语的状态或特点。",
      examples: [
        { en: "The results, impressive in every respect, surprised the committee.", use: "评价", upgrade: "in every respect → in every dimension" },
        { en: "The manager, eager to please his superiors, agreed to the risky plan.", use: "加不定式" },
        { en: "The city, famous for its local cuisine, attracts millions of tourists every year.", use: "加介词短语", upgrade: "attracts → appeals to；millions of → nearly / approximately" },
        { en: "Young graduates, confident of their skills, often underestimate the competition.", use: "状态", upgrade: "underestimate → undermine" }
      ],
      note: "两个完整句子用句号或分号分开；插入语只作补充，不承担第二个谓语。"
    },
    {
      type: "非限制性定语从句",
      form: "which / who / whom / whose 引导，前后逗号隔开，对先行词作补充说明。",
      examples: [
        { en: "The new policy, which was introduced last year, has drawn sharp criticism.", use: "补充事实" },
        { en: "My colleague, who has worked abroad for a decade, speaks five languages fluently.", use: "指人" },
        { en: "The river, which flows through the heart of the city, has been heavily polluted.", use: "指物" },
        { en: "A balanced diet, which many young people neglect, is the foundation of good health.", use: "对比", upgrade: "neglect → ignore / overlook" }
      ],
      note: "逗号不能省；从句谓语要和先行词一致。最容易在这里被插入成分带偏主谓一致。"
    },
    {
      type: "同位语",
      form: "一个名词短语紧跟主语，对主语作重命名或解释，用两个逗号或破折号隔开。",
      examples: [
        { en: "Beijing, the capital of China, is home to over twenty million people.", use: "解释身份" },
        { en: "My friend, a skilled programmer, helped me fix the bug in minutes.", use: "身份说明" },
        { en: "Smoking, a major public health risk, should be banned in all public places.", use: "性质重命名" },
        { en: "Time management, a skill many students lack, determines academic performance.", use: "补充定义" }
      ],
      note: "同位语和主语必须指同一个对象。两个逗号要成对出现。"
    },
    {
      type: "评论性分句",
      form: "I believe / it seems / one might argue / the argument goes 等短小评论性分句，表达语气、态度或观点来源；也可用 and this is the key point 这类强调短句。",
      examples: [
        { en: "This approach, I believe, is the most practical of the three.", use: "个人判断" },
        { en: "The evidence, one might argue, is far from conclusive.", use: "让步或存疑" },
        { en: "The two methods, and this is the key point, can be combined to achieve better results.", use: "强调要点" }
      ],
      note: "这是语气最强的一类，一篇用一次就够。用多了会显得矫揉造作。"
    }
  ],

  insertionMistakes: [
    { h: "主谓一致被带偏", text: "The quality of the products, including their packaging and design, **is** poor. 真正的主语是 quality；packaging 在插入语里。", fix: "写完插入语后，跳过它，单独读“主语 + 谓语”。" },
    { h: "插入太长", text: "主语和谓语之间塞进两三个从句，读者读到谓语时已经忘了主语。", fix: "一个插入成分控制在一行内；一句话最多一次。" },
    { h: "逗号缺失", text: "插入语前后必须用成对逗号或成对破折号隔开，不能只加一边。", fix: "写完后专门数一遍：左逗号、右逗号是否成对。" },
    { h: "滥用插入", text: "每句都插入，文章会磕磕绊绊，像刻意炫技。", fix: "一篇作文刻意用 2 处，优先介词短语和同位语。" }
  ],

  corrections: [
    {
      tag: "A3 · C1",
      q: "With the rapid development of society, the issue of people's socialization has attracted more and more attention.",
      a: "As social interaction becomes more frequent, conflicts and misunderstandings deserve closer attention.",
      why: "With the rapid development of society 是万能开头，且 rapid development 前不需要 the。改稿应从题目的具体矛盾起笔。"
    },
    {
      tag: "D1 · 搭配",
      q: "Respect is attached to being the cornerstone of starting to communicate.",
      a: "Respect serves as the cornerstone of communication.",
      why: "be attached to 表示“附属于/依恋”；“充当”用 serve as。cornerstone of communication 比 starting to communicate 简洁。"
    },
    {
      tag: "C5 · D3",
      q: "No one is an isolated island in the world, in which case, respect, serving as a bond, is the first thing to connect each other.",
      a: "No one is an isolated island. Respect, serving as a bond, is what first connects people with one another.",
      why: "in which case 不能连接两个独立句；connect 后面要接 with。拆成两句，逻辑反而清楚。"
    },
    {
      tag: "C1 · 冠词",
      q: "What respect brings is the key to a kind first-impression.",
      a: "What respect brings is the key to a kind first impression.",
      why: "first impression 是“形容词 + 名词”的普通组合，不需要连字符；a kind first impression 才自然。"
    },
    {
      tag: "C1 · 冠词",
      q: "Only by respecting each other can people build the belief among all.",
      a: "Only by respecting each other can people build a shared belief.",
      why: "这里泛指“一种共同信念”，用 a shared belief；the belief among all 既缺限定，也不自然。"
    },
    {
      tag: "C1 · C3",
      q: "Setting single beautiful standard is the performance which is detrimental to physical health, which inhibit people from chasing diverse beauty.",
      a: "Setting a single standard of beauty is detrimental to physical health, because it inhibits people from pursuing diverse forms of beauty.",
      why: "单数可数名词 standard 前要冠词；语序是 a single standard of beauty；原句 which 紧跟单数名词 the performance，谓语用 inhibits；改写后的 it 指代“设定单一审美标准”这一做法。"
    },
    {
      tag: "C5 · D2",
      q: "In that case, various people enforce themselves to pursue irationally goals which are not suitable for them.",
      a: "As a result, many individuals force themselves to pursue unreasonable goals that do not suit them.",
      why: "enforce 用于法律/规则，人“强迫自己”用 force；goals 前用形容词 unreasonable，irrationally 是副词，位置不对。"
    },
    {
      tag: "D1 · 拼写",
      q: "Thus, they take dastic measures but get unhealthy fruits.",
      a: "They therefore take drastic measures, only to end up physically weaker.",
      why: "drastic 拼写错误；“恶果”不能直译成 unhealthy fruits，end up physically weaker 才是自然结果。"
    },
    {
      tag: "C1 · C5",
      q: "Last but not least, appearance anxiety has fostered a unreasonable value for youngsters who are unable to find the true meaningful.",
      a: "Last but not least, appearance anxiety instills unreasonable values in young people who cannot recognize the true meaning of life.",
      why: "unreasonable 以元音音素开头，用 an；meaningful 是形容词，不能作 find 的宾语；value 在这里用复数更自然。"
    },
    {
      tag: "C3 · 名词数",
      q: "To sum up, what raise the awareness of avoiding are these danger.",
      a: "To sum up, it is these dangers that have raised public awareness.",
      why: "what 从句作主语时谓语用单数 raises，但更稳的改法是 It is ... that ... 强调句；danger 是可数名词，要用复数 dangers。"
    },
    {
      tag: "C4 · 动名词",
      q: "Only by recognize the true meanings of life can people get rid of the appearance anxiety to enrich themselves.",
      a: "Only by recognizing the true meaning of life can people rid themselves of appearance anxiety and enrich their inner selves.",
      why: "介词 by 后必须用动名词 recognizing；true meaning 通常用单数；appearance anxiety 前不加 the。"
    },
    {
      tag: "C5 · 副词",
      q: "More possibly, they will be keen on some meaningless things instead of knowledge and inner growth.",
      a: "More likely, they will be drawn to superficial things instead of knowledge and inner growth.",
      why: "More possibly 搭配不自然，用 More likely；be keen on 可以，be drawn to 更符合“被吸引”的语境。"
    },
    {
      tag: "C5 · 搭配",
      q: "They might pursue irational diet rather than a healthy lifestyle.",
      a: "They might adopt an irrational diet rather than maintain a healthy lifestyle.",
      why: "pursue 常接目标/事业，不接 diet；adopt a diet 才是“采取某种饮食方式”；irrational 保留 ir- 前缀。"
    },
    {
      tag: "C1 · 搭配",
      q: "It has fostered a drastic social atmosphere, which is harmful to physical health, mental health and the value of society.",
      a: "This obsession has cultivated a toxic social atmosphere that endangers physical health, mental health and social values alike.",
      why: "atmosphere 不用 drastic 修饰，toxic 更准；the value of society 是中式表达，用 social values；用 This obsession 回指首句，续写不断线。"
    },
    {
      tag: "D1 · 逻辑",
      q: "so that more and more people tend to get rid of it",
      a: "prompting more and more people to free themselves from it",
      why: "so that 表目的或结果，这里前后没有因果关系；用现在分词 prompting 表示自然结果，逻辑更紧。"
    },
    {
      tag: "C3 · D3",
      q: "The gap between models and common people would depress the common people, in which case, they might be unconfident, passive and gloomy.",
      a: "What fuels this suffering is the constant comparison between ordinary people and flawless models, which leaves many of them insecure, passive and gloomy.",
      why: "common people 重复且不够正式；in which case 再次出现。用 What fuels ... is ... 把原因推到主语位置，句子更有力。"
    },
    {
      tag: "C1",
      q: "Last but not least, genuine respect lies in harmony with diversity. Only by respecting each other can people build the belief among all.",
      a: "Equally important, genuine respect makes room for difference. Only by respecting each other can people build a shared belief that holds a group together.",
      why: "泛指用不定冠词：the belief among all → a shared belief；Last but not least 是模板连接词，换 Equally important。"
    },
    {
      tag: "C1",
      q: "To sum up, it is mutual respect that is essential to build a favorable social atmosphere.",
      a: "To sum up, it is mutual respect that makes a favorable social atmosphere possible.",
      why: "强调句本身正确，build a favorable social atmosphere 也别误加 the；把 essential to build 收紧成 makes ... possible，谓语更实。"
    },
    {
      tag: "C3 · D3",
      q: "Besides, the gap between models and common people would depress the common people, in which case, they might be unconfident, passive and gloomy.",
      a: "Besides, what fuels this suffering is the constant comparison between ordinary people and airbrushed images, which leaves them insecure and withdrawn.",
      why: "would depress 主语选得虚；改成 What fuels ... is 主语从句更贴常见起手式。in which case 又出现一次，拆句或换 which + 动词。"
    },
    {
      tag: "C5 · D2",
      q: "In that case, various people enforce themselves to pursue irationally goals.",
      a: "In that case, many individuals force themselves to pursue unrealistic goals.",
      why: "enforce 用于执行法律或政策，逼人做某事用 force；irationally 是副词，修饰名词 goals 要换成形容词。"
    }
  ],

  roadmap: [
    {
      phase: "W1",
      date: "10/28–11/03",
      title: "只练首句",
      goal: "把题目给定句接住，删掉万能开头。",
      actions: [
        "每天 5 组“首句 + 过渡句”，每组 3 分钟；只写开头两句。",
        "把 With the rapid development of society / As we all know / Every coin has two sides 列入禁用清单。",
        "周末限时写 1 篇，先不改；只检查首句是否照抄、是否顺畅续写。"
      ],
      standard: "连续 5 次首句零失误；开头不再出现万能句。"
    },
    {
      phase: "W2",
      date: "11/04–11/10",
      title: "语法堵漏",
      goal: "把冠词、单复数、主谓一致这三个高频漏洞压下去。",
      actions: [
        "每天 4 题改错册，先改再看答案；错题标 A/C 标签。",
        "每天 5 句“主语 + 插入语 + 谓语”，只检查谓语单复数。",
        "把 a/an、the、可数不可数、定语顺序写成一张 10 行小卡。"
      ],
      standard: "改错册整本连续两轮全对；新作文里 C1/C3 合计不超过 2 处。"
    },
    {
      phase: "W3",
      date: "11/11–11/17",
      title: "PEE 与插入语",
      goal: "每个分论点都有具体例子；每篇只用 2 处插入语。",
      actions: [
        "每天写 1 个完整 PEE，限时 8 分钟；例子必须有人、地点、动作、结果。",
        "从 7 类插入语里选 2 类，各仿写 3 句；优先介词短语和同位语。",
        "周末 1 篇完整作文，主体第一段完整 PEE，后两段 P + 一个 E。"
      ],
      standard: "全文至少 2 个具体场景；插入语不超过 2 处且主谓一致正确。"
    },
    {
      phase: "W4",
      date: "11/18–11/24",
      title: "四类题型迁移",
      goal: "看到题目先判断类型，再调用对应骨架。",
      actions: [
        "四类题型各写 1 份中文提纲：对比选择 / 名言哲理 / 现象分析 / 措施建议。",
        "每类挑 2 个关键句仿写，不背整篇范文。",
        "完成 1 篇完整作文 + 1 段翻译；翻译后对照表达库改。"
      ],
      standard: "能在 3 分钟内判断题型、选定方向、写出三行提纲。"
    },
    {
      phase: "W5",
      date: "11/25–12/01",
      title: "限时实战",
      goal: "30 分钟整篇稳定输出，错误标签开始下降。",
      actions: [
        "本周 2 篇限时作文，题目从题库随机抽；写完立刻按标签表自查。",
        "2 段翻译限时 15 分钟，重点查时态、主谓一致、专有名词。",
        "把重复出现的标签升级为下周唯一专项。"
      ],
      standard: "两篇都达到 150–200 词；A1/A2/A3 零出现；C1/C3 各不超过 2 处。"
    },
    {
      phase: "W6",
      date: "12/02–12/08",
      title: "复测与收口",
      goal: "用旧题检验习惯是否真的改掉。",
      actions: [
        "重写 respect others 和 appearance anxiety 两题，限时 30 分钟。",
        "对照第一次的初稿，只统计 A/B/C/D 标签，不纠结分数。",
        "停止输入新材料；只复习错题、检查表、主题素材地图。"
      ],
      standard: "初稿即达到结构完整、例子具体、首句零失误。"
    },
    {
      phase: "D-4",
      date: "12/09–12/12",
      title: "考前轻复习",
      goal: "保持手感，不制造新焦虑。",
      actions: [
        "每天 20 分钟：看 6 个开头、6 个结尾、2 篇自己的改稿。",
        "只做 1 次 15 分钟提纲练习，不写整篇。",
        "调整作息；考试当天先审题 4 分钟，再动笔。"
      ],
      standard: "不熬夜、不背新模板、不临场换结构。"
    }
  ]
};

(function () {
  const E = window.CET6_ESSAY;
  const X = window.CET6_ESSAY_EXTRA;
  const C = window.CET6_ESSAY_CORPUS;
  if (!E || !X || !C) return;

  if (Array.isArray(C.newPrompts) && C.newPrompts.length) {
    const yearRank = (p) => /^20/.test(String(p.yearLabel || "")) ? 0 : 1;
    E.prompts = [...(E.prompts || []), ...C.newPrompts].sort((a, b) => yearRank(a) - yearRank(b) || String(b.yearLabel).localeCompare(String(a.yearLabel)));
  }

  // 讲义里的首句续写题：并入题库，可在题库筛选、可直接限时写
  if (Array.isArray(C.lecturePrompts) && C.lecturePrompts.length) {
    const seen = new Set((E.prompts || []).map((x) => x.id));
    E.prompts = [...(E.prompts || []), ...C.lecturePrompts.filter((x) => !seen.has(x.id))];
  }

  const reviewSection = {
    id: "review",
    group: "批改语料",
    title: "批改复盘：先修习惯",
    kicker: "改稿能到高分档，说明问题在初稿自检",
    blocks: [
      { type: "note", tone: "plain", title: "来源与处理", text: C.meta.source + "。姓名、日期和具体分数已隐去，只保留可复用的错误模式；英文原句保留原貌，明显录入错误在解析中指出。" },
      { type: "p", text: "这份改稿和初稿之间差了约一个档位。这不是能力上限的问题，而是**初稿时图快**：题目给的首句没接住，例子停在抽象判断，冠词和主谓一致随手就错，`in which case` 反复出现。先把这四件事修掉，比再背十个高级词更值钱。" },
      { type: "h", text: "老师写在页边的批注" },
      { type: "p", text: "这些只出现在批改图片上，机器提取的文字层里没有。它们多半是一个词的事，但每一次都指向同一个习惯：**先把词和搭配选对，再谈句式**。" },
      { type: "correctionList", items: C.teacherNotes },
      { type: "table", head: ["优先级", "问题", "初稿里的样子", "改稿动作"], rows: [
        ["P0", "给定首句没接住", "另起一句 With the rapid development of society...", "照抄首句，用同位语或定语从句直接续写"],
        ["P0", "万能开头", "用背好的句子代替题目里的具体矛盾", "从题目关键词起笔，删掉与题目无关的背景"],
        ["P0", "例子太抽象", "respect can play a crucial role", "写一个人、一个地点、一个动作、一个结果"],
        ["P1", "冠词与单复数", "the rapid development / a unreasonable value / single beautiful standard", "抽象不可数名词不加 the；a/an 看读音；单数可数名词要限定词"],
        ["P1", "主谓一致", "which inhibit / what raise", "跳过插入成分，找真正的主语；定语从句看先行词"],
        ["P1", "词性与搭配", "pursue irationally goals / get unhealthy fruits", "形容词修饰名词；先查搭配，再谈高级"],
        ["P2", "口头禅", "in which case 跨三稿反复出现", "拆句，或换成 and in such a context，一篇最多一次"]
      ]},
      { type: "h", text: "抽象句怎么变成具体画面" },
      { type: "compare", items: C.compareItems },
      { type: "note", tone: "plain", title: "另一版的三条路径", text: "同一道 respect 题，另一版改稿没有重复“尊重很重要”，而是把“尊重会回来”拆成三条路径：**the mutual obligation it creates**（互惠义务）、**the character it reveals**（显出的品格）、**the goodwill it inspires**（激发的善意）。三个论点不重复，且每一个都能落到具体行为。需要三论点时，可以借这个拆法。" },
      { type: "h", text: "老师批注里的搭配替换" },
      { type: "table", head: ["原表达", "更自然", "要点"], rows: [
        ["Respect is attached to being the cornerstone...", "Respect is universally acknowledged as the cornerstone...", "be attached to 表示“附属于/依恋”；“被视为”用 be seen/regarded as"],
        ["connect each other", "connect with each other", "connect 后接 with；each other 不能单独作宾语"],
        ["bridge the gaps among people", "bridge the gap between people", "gap between A and B 是固定搭配；此处用单数"],
        ["set themselves to other's standpoint", "put themselves in others' shoes", "固定习语；也可用 see things from others' perspective"],
        ["contribute to eliminate discrimination", "contribute to eliminating discrimination", "contribute to 的 to 是介词，后接动名词"],
        ["By increasing people chasing...", "By encouraging people to pursue mutual respect...", "chase 语义不对；encourage sb. to do 才是“鼓励某人做”"]
      ]},
      { type: "note", tone: "gold", title: "稳妥的起手式", text: "看到名言或给定首句，先不要另起炉灶。把题目原句放在开头，后面接一个同位语、定语从句或 This + 名词回指，再顺势给出立场。改稿里 “... is a proverb that captures a simple truth ... namely that ...” 就是最稳的模板。" },
      { type: "checklist", items: [
        "A1 题目给定的句子一字不差抄在开头了吗？",
        "A2 抄完之后顺接话题，没有另起一句？",
        "A3 禁用清单里的万能句有没有出现？",
        "B2 每个 Example 都落到具体场景（谁、在哪、做了什么、结果如何）吗？",
        "C1 单数可数名词有冠词吗？a / an 按读音选对了吗？",
        "C3 主语和谓语之间被插入成分隔开时，谓语数还对吗？",
        "C4 介词后面是动名词（-ing）吗？",
        "C5 形容词修饰名词、副词修饰动词，词性放对了吗？",
        "D1 有没有中式直译或生硬搭配？",
        "D3 口头禅（重点盯 in which case）有没有复发？"
      ]},
      { type: "links", items: [
        { label: "去做 20 题改错", href: "#/essay/drill", tone: "primary" },
        { label: "看首句续写", href: "#/essay/first-sentence" },
        { label: "看 6 周路线", href: "#/essay/roadmap" }
      ]}
    ]
  };

  const firstSentenceSection = {
    id: "first-sentence",
    group: "批改语料",
    title: "首句续写：接住题目",
    kicker: "来自写作讲义：给定句照抄，然后顺着它往下写",
    blocks: [
      { type: "p", text: "六级新题型常给一句开头，要求你“以这句话开头”写下去。**这句话必须一字不差放在最前面**，不能改写、不能省略，也不能抄完就另起一句换话题。正确做法是：让给定句成为第一句的主干，再用同位语、定语从句或 This + 名词回指把它接到自己的立场上。" },
      { type: "compare", items: [
        { bad: "Respect others, and you will be respected. With the rapid development of society, people's socialization has attracted more attention.", good: "“Respect others, and you will be respected” is a proverb that captures a simple truth about human interaction, namely that respect tends to return to the giver.", why: "给定句被放进主句，用同位语和 namely that 续写；没有另起炉灶，也没有浪费词数。", lang: "en" },
        { bad: "People are now increasingly aware of the danger of “appearance anxiety”. It has fostered a drastic social atmosphere.", good: "People are now increasingly aware of the danger of “appearance anxiety” or being obsessed with one's looks. This obsession has cultivated a toxic social atmosphere that endangers physical and mental health alike.", why: "第二句用 This obsession 回指首句里的 appearance anxiety；代词衔接比另起一句更紧。", lang: "en" }
      ]},
      { type: "h", text: "先选一个展开方向" },
      { type: "hookCards", items: C.hooks },
      { type: "cards", items: C.transitions.map((t) => ({ tag: t.tag, en: t.en, cn: t.cn, use: t.use })) },
      { type: "note", tone: "gold", title: "只选一个方向", text: "150–200 词只够把一个方向写深。Why 和 How 混着写，通常两边都蜻蜓点水。拿到首句后先问自己：沿这个方向，我能不能立刻想到 2–3 个不重复的分论点？能，就写；不能，就换方向。" },
      { type: "h", text: "把首句接到提纲：2025.06 求职准备" },
      { type: "p", text: "题目首句：**As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career.** 这道题的首句已经给出“为什么”的大前提，继续写 Why 容易变成同义改写；How 的展开空间最大：实习、软技能、职业规划。" },
      { type: "list", items: [
        "**第一段**：照抄首句，然后用 Rather than waiting until graduation..., students should take proactive steps ... 明确本文写“怎么做”。",
        "**主体一**：P = 主动找实习；E = 课堂理论无法复制真实职场；E = 朋友靠两段市场实习拿到全职录用。",
        "**主体二**：P = 刻意培养可迁移软技能；E = 招聘方长期看重沟通、合作、批判性思维；E = 辩论社或跨学科项目就是训练场。",
        "**结尾**：就业市场只会更挑剔；今天投资实践经验和可迁移能力的人，明天更有优势。"
      ]},
      { type: "template", title: "首句续写 · 万能骨架", slots: [
        { label: "给定句", hint: "一字不差照抄" },
        { label: "衔接", hint: "This + 名词 / Rather than ... / It is ... that ..." },
        { label: "方向", hint: "Why / How / What 三选一" },
        { label: "主体", hint: "2–3 个 PEE，例子具体" },
        { label: "收束", hint: "总结 + 方法 + 展望" }
      ], body: "**第一段**：{{给定句}} + {{用 This/名词回指或 Rather than 衔接}} + {{一句三论点或明确方向}}。\n**主体**：To begin with, {{P}} + {{E 机制}} + {{E 场景}}。Equally important is {{P2}} + {{E}}。\n**结尾**：In short, {{重申趋势}}; those who {{行动}} today will {{结果}} tomorrow.", example: "As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career. Rather than waiting until graduation to confront a fiercely competitive market, students should take proactive steps throughout their university years." },
      { type: "links", items: [
        { label: "限时写这道题", href: "#/essay/write/w2025-06-4", tone: "primary" },
        { label: "看四类题型", href: "#/essay/teacher-types" }
      ]}
    ]
  };

  const teacherTypesSection = {
    id: "teacher-types",
    group: "批改语料",
    title: "四类题型：判断与骨架",
    kicker: "来自写作讲义：先判断题目要你做什么，再决定怎么写",
    blocks: [
      { type: "p", text: "六级写作常在这四类里出题。它们的区别不在“话题”，而在**题目要求你完成的动作**：选一方、解释名言、分析现象、提出措施。先判断动作，再调用骨架；不要拿一个模板套所有题。" },
      { type: "note", tone: "plain", title: "黄金结构", text: "第一段 3 分钟：引入背景 + 点明议题；主体 18 分钟：2–3 个论点，每个走 PEE；结尾 3 分钟：总结升华，不重复第二段。动笔前先留 4 分钟审题列提纲，最后 2 分钟查拼写和标点。" },
      { type: "peeBank" },
      { type: "note", tone: "plain", title: "这些例句的出处", text: "本页引用的英文例句取自站内写作材料，只取单句作示范；整篇范文不转载，只留逐段动作（见「范文」页的结构骨架）。" },
      { type: "taskTypes", items: C.teacherTypes },
      { type: "h", text: "三种高分开头" },
      { type: "cards", items: [
        { tag: "现象描述式", en: "In an era defined by relentless deadlines and digital connectivity, striking a healthy balance between work and leisure has become an increasingly pressing challenge for many people.", cn: "在一个被无休止的截止日期和数字连接定义的时代，许多人在工作与休闲之间取得健康平衡，正变得越来越难。", use: "社会现象 / 趋势题；把空泛背景换成具体矛盾" },
        { tag: "名言引用式", en: "“The time to relax is when you don't have time for it,” observed Sydney J. Harris — a paradox that captures the dilemma faced by millions in today's fast-paced world.", cn: "“该放松的时候，正是你没时间放松的时候，”悉尼·哈里斯写道——这个悖论恰好概括了当今快节奏世界中数百万人的困境。", use: "名言题 / 观点题；引用后紧跟一句解释，让名言落到论点上" },
        { tag: "数据引入式", en: "A recent survey found that over 60% of working adults in China feel they have insufficient time for leisure, highlighting the urgent need to rethink how we manage our time.", cn: "一项近期调查发现，中国超过 60% 的职场成年人觉得休闲时间不足，这凸显出重新思考时间管理的紧迫性。", use: "有可靠数据时再用；没有数据就写成现象描述，统计数字保持真实" }
      ]},
      { type: "h", text: "三种高分结尾" },
      { type: "cards", items: [
        { tag: "展望式", en: "In conclusion, achieving a genuine balance between work and leisure is not a luxury but a necessity. Only when we learn to work with purpose and rest with intention can we truly lead a fulfilling life.", cn: "总之，在工作与休闲之间取得真正的平衡不是奢侈，而是必需。只有学会有目的地工作、有意识地休息，我们才能过上充实的生活。", use: "最稳；总结 + Only 倒装 + 展望" },
        { tag: "呼吁式", en: "It is time for individuals and organizations alike to recognize that sustainable productivity depends not on working longer, but on resting smarter.", cn: "个人和组织都该认识到，可持续的生产力不取决于工作更久，而取决于更聪明地休息。", use: "问题类 / 措施类；明确谁该行动" },
        { tag: "哲理式", en: "Ultimately, a life well-lived is not measured by hours worked, but by the richness of the moments we allow ourselves to simply be.", cn: "归根结底，衡量美好人生的不是工作了多少小时，而是我们允许自己静下来感受的那些时刻有多丰盈。", use: "适合点睛；先把论点写清楚，再用一句收束" }
      ]},
      { type: "note", tone: "gold", title: "判断顺序", text: "先看题目动词：comment on a saying → 名言哲理；whether to ... or ... → 对比选择；begins with / phenomenon → 现象分析；suggest measures / how to → 措施建议。判断完，再决定主体段写几个点。" },
      { type: "links", items: [
        { label: "去作文题库练习", href: "#/essay/prompts", tone: "primary" },
        { label: "对照通用三段式", href: "#/essay/frameworks" }
      ]}
    ]
  };

  const sentenceUpgradeSection = {
    id: "sentence-upgrade",
    group: "批改语料",
    title: "句子升级与插入语",
    kicker: "来自写作讲义：先把句子写顺，再让它有层次",
    blocks: [
      { type: "p", text: "高级感不来自生僻词，而来自**信息重新组织**。这一节只学三个动作：把动作变成名词主语、用分词压缩两句、用强调或让步制造反差。每个动作都配了“原句 → 升级句”的对照，先看懂为什么，再仿写。" },
      { type: "h", text: "方法一 · 名词化长主语" },
      { type: "p", text: "找到核心动作，变成 -ing 形式作主语；再加方式细节；最后把 is important 换成具体结果。三步：**动作名词化 → 加细节 → 升级谓语**。" },
      { type: "compare", items: [
        { bad: "We reduce carbon emissions. This is important.", good: "Reducing carbon emissions through daily behavioral changes is one of the most effective ways to combat climate change.", why: "reduce → Reducing；through daily behavioral changes 补方式；is important 换成“对抗气候变化最有效的方式之一”。", lang: "en" },
        { bad: "We use public transport. It can reduce pollution.", good: "Switching from private cars to public transportation not only cuts individual carbon footprints but also eases urban traffic congestion.", why: "两个短句压成一个动名词主语；not only ... but also ... 让两个结果并列。", lang: "en" }
      ]},
      { type: "h", text: "方法二 · 分词短语状语" },
      { type: "p", text: "先判断两句的关系：方式是“通过”，用 By doing；原因是“受……驱动”，用 Done by / Driven by；伴随或结果是主动，用 Doing。压缩后只保留一个主句。" },
      { type: "compare", items: [
        { bad: "We use less plastic. We can protect marine life.", good: "By using less plastic in everyday life, individuals can play a direct role in protecting marine ecosystems from pollution.", why: "By doing 表方式；in everyday life 补场景；play a direct role in 比 can protect 更具体。", lang: "en" },
        { bad: "The government promotes green energy. It reduces dependence on fossil fuels.", good: "Driven by the urgent need to address climate change, many governments are now investing heavily in renewable energy infrastructure.", why: "过去分词 Driven by 表原因；主句换成具体动作 investing heavily，逻辑更紧。", lang: "en" }
      ]},
      { type: "h", text: "方法三 · 强调与让步" },
      { type: "p", text: "想突出核心，用 It is X, rather than Y, that ...；想显得思考全面，用 While / Although 先承认对方，再落到自己的判断。注意：强调句去掉 It is ... that 后，句子仍然完整。" },
      { type: "compare", items: [
        { bad: "Individual action is very important for the environment.", good: "It is individual behavioral change, rather than government policy alone, that ultimately determines whether a society can achieve genuine environmental sustainability.", why: "It is ... that ... 强调个人行为；rather than 制造对比；is very important 换成具体作用。", lang: "en" },
        { bad: "Green products are expensive. But we should buy them.", good: "While eco-friendly products may carry a higher price tag initially, the long-term savings in energy costs and the broader environmental benefits far outweigh the upfront investment.", why: "While 先让步；may / initially 缓和语气；far outweigh 把“应该买”变成可比较的理由。", lang: "en" }
      ]},
      { type: "h", text: "插入语：七种形式，一篇只用两处" },
      { type: "p", text: "插入语是在主语和谓语之间短暂停顿，补充身份、背景、态度或评论。它能制造节奏、压缩信息、把重点往后推；但**一篇作文刻意用两处就够**，每句最多一次。先掌握介词短语和同位语，再学其他形式。" },
      { type: "buildDrill" },
      { type: "insertions", items: C.insertions },
      { type: "h", text: "四个易错点" },
      { type: "list", items: C.insertionMistakes.map((m) => `**${m.h}**：${m.text} 改法：${m.fix}`) },
      { type: "note", tone: "gold", title: "插入语的最小练习", text: "每天写 3 句“主语 + 插入语 + 谓语”，只检查谓语单复数。例如：The quality of the products, including their packaging, __ (be) poor. 跳过 including their packaging，真正的主语是 quality，所以填 is。" }
    ]
  };

  const drillSection = {
    id: "drill",
    group: "批改语料",
    title: "个人改错册 · " + C.corrections.length + " 题",
    kicker: "站内批改样本：不是通用题库",
    blocks: [
      { type: "p", text: "这些句子从站内批改样本中去重整理，共 " + C.corrections.length + " 题。用法：先在输入框里写修改，再展开答案。**不要求和答案一字不差**，只要改掉标签指出的问题即可。建议每周重刷一次，直到连续两轮全对。" },
      { type: "note", tone: "plain", title: "批改标签", text: "A1 未照抄给定句 / A2 抄了但另起话题 / A3 万能开头 / B2 例证不具体 / C1 冠词与单复数 / C3 主谓一致 / C4 介词后动名词 / C5 词性 / D1 中式搭配 / D3 口头禅。" },
      { type: "corrections", items: C.corrections },
      { type: "links", items: [
        { label: "回批改复盘", href: "#/essay/review" },
        { label: "看 6 周路线", href: "#/essay/roadmap", tone: "primary" }
      ]}
    ]
  };

  const roadmapSection = {
    id: "roadmap",
    group: "批改语料",
    title: "考前 6 周路线",
    kicker: "按目标场次倒排：考前第 6 周一路排到考前 4 天",
    blocks: [
      { type: "p", text: "原始计划按 12 周设计；现在距考试只有约 6 周，重心必须从“输入新材料”切到“稳定输出”。下面把原计划压缩成 6 周 + 考前 4 天：每周只抓一个主矛盾，周末用一篇限时作文验收。" },
      { type: "roadmap", items: C.roadmap },
      { type: "h", text: "每天 60 分钟怎么排" },
      { type: "table", head: ["时间", "周一", "周二", "周三", "周四", "周五"], rows: [
        ["前 25 分钟", "首句 + 过渡 5 组", "改错册 4 题", "PEE 1 段", "四类题型提纲 1 份", "插入语仿写 3 句"],
        ["后 25 分钟", "冠词 5 句", "主谓一致 5 句", "翻译 1 段", "高级替换 3 组", "重写旧题开头"],
        ["机动 10 分钟", "背 2 个功能句", "复盘错题标签", "朗读自己的段落", "整理搭配", "更新错误标签"]
      ]},
      { type: "note", tone: "gold", title: "如果每天只有 30 分钟", text: "单日只做“首句 + 改错”，双日只做“PEE + 翻译”；周末仍然保留一次 30 分钟整篇。不要每天平均用力，先把 P0 三项（首句、万能开头、具体例证）练成习惯。" },
      { type: "h", text: "每周固定产出" },
      { type: "checklist", items: [
        "1 篇 30 分钟限时作文，写完立刻按 A/B/C/D 标签自查。",
        "1 段 15 分钟翻译，对照表达库修改。",
        "1 张错误标签统计：本周重复最多的标签，就是下周唯一专项。",
        "1 次旧题重写：只看结构是否更稳，不纠结用词是否更花。",
        "0 个新模板：所有骨架都用题目关键词重新填一遍。"
      ]},
      { type: "note", tone: "plain", title: "复测标准", text: "每两周用新题写一篇，只检查 A1/A2/A3 是否零出现；每四周看一次完整作文，确认 C1/C3 是否降到 2 处以内。分数是结果，标签才是过程。" },
      { type: "links", items: [
        { label: "回批改复盘", href: "#/essay/review", tone: "primary" },
        { label: "做改错册", href: "#/essay/drill" }
      ]}
    ]
  };

  const teacherSections = [reviewSection, firstSentenceSection, teacherTypesSection, sentenceUpgradeSection, drillSection, roadmapSection];
  const existing = E.sections.filter((s) => !teacherSections.some((t) => t.id === s.id));
  const modelIndex = existing.findIndex((s) => s.id === "models");
  const insertAt = modelIndex >= 0 ? modelIndex + 1 : existing.length;
  E.sections = [...existing.slice(0, insertAt), ...teacherSections, ...existing.slice(insertAt)];

  const models = E.sections.find((s) => s.id === "models");
  if (models) {
    models.blocks = models.blocks || [];
    const respectModel = {
      type: "essay",
      title: "Respect Is a Mirror",
      label: "批改样本 · 名言评论 · 改稿",
      promptId: "sample-respect",
      paragraphs: [
        { en: "“Respect others, and you will be respected” is a proverb that captures a simple truth about human interaction, namely that the respect one shows others almost always returns in equal measure. This reciprocity lies at the heart of the first impression, conflict, and harmony alike.", note: "开头：不另起一句，直接把给定名言放进主句，用同位语和 namely that 续写；最后一句一句三域，预告主体。" },
        { en: "The first impression that one person leaves on another often determines how that relationship develops, and respect is what earns a favorable reception. A courteous attitude, in most cases, opens the door to further interaction, whereas rudeness shuts it at once. This is especially evident in interviews, where a candidate who listens patiently and speaks politely tends to win the interviewer's favor, and that favor is nothing but respect paid back for respect given.", note: "主体一：完整 PEE。P = respect earns a favorable reception；E = courteous vs rude 的机制；E = 面试中的具体行为与结果。" },
        { en: "Confronted with disagreements in daily life, people who acknowledge the opposing side's view rather than insisting on their own make the other party feel heard, and that very hearing is then returned. When each side softens, hostility gives way to compromise.", note: "主体二：把“润滑剂”比喻换成具体行为——承认对方观点、让对方被听见、敌意转向妥协。" },
        { en: "Likewise, respecting people from different backgrounds invites them to respect one in return. In society, people tend to label others based on their backgrounds, a practice that often creates tension. In contrast, if one can treat everyone with equal respect, much defensiveness can be avoided and one will gain others' respect.", note: "主体三：P + E（解释）。从 first impression、conflict 推进到 diversity，三个场景不重复。" },
        { en: "In a word, respect is a mirror. It is by respecting others that one earns the respect one receives in return.", note: "结尾：回到 mirror 的比喻，用 It is by ... that ... 强调句收束，不重复主体。" }
      ],
      takeaways: [
        "给定名言不做背景板，直接放进第一句的主干。",
        "主体三个场景：first impression → conflict → diversity，层层推进。",
        "结尾用比喻收束，但不再引入新观点。"
      ]
    };
    const appearanceModel = {
      type: "essay",
      title: "Appearance Anxiety Is a Symptom, Not a Standard",
      label: "批改样本 · 首句续写 · 改稿",
      promptId: "sample-appearance",
      paragraphs: [
        { en: "People are now increasingly aware of the danger of “appearance anxiety” or being obsessed with one's looks. This obsession has cultivated a toxic social atmosphere that endangers physical health, mental health and social values alike, prompting more and more people to free themselves from it.", note: "开头：首句一字不差；用 This obsession 回指，prompting 表自然结果，一句话把三个危害打包。" },
        { en: "To begin with, a single standard of beauty does direct harm to people's physical health. Driven by this rigid norm, many individuals force their bodies into a shape that does not suit them, often resorting to extreme and unhealthy measures. To close the gap between their real appearance and the imagined perfection, for instance, some young women starve themselves or undergo risky liposuction, only to end up physically weaker than before.", note: "主体一：完整 PEE。P = 单一审美伤害身体；E = 被规范驱动、采取极端手段；E = 节食/抽脂的具体后果。" },
        { en: "Beyond physical health, appearance anxiety also undermines mental health. What fuels this suffering is the constant comparison between ordinary people and flawless models. Measuring themselves against an unreachable standard, ordinary people feel they always fall short, so they gradually lose confidence and grow passive and gloomy.", note: "主体二：P + E（解释）。用 What fuels ... is ... 把原因推到主语位置；fall short / passive / gloomy 具体化心理后果。" },
        { en: "Worse still, appearance anxiety instills unreasonable values in the young. Since young people are still shaping their view of life, they readily mistake a beautiful face for the highest pursuit, pouring all their energy into looks while neglecting knowledge and inner growth.", note: "主体三：P + E（解释）。mistake A for B / pour energy into / neglect 三个搭配支撑论证。" },
        { en: "To sum up, it is these dangers that have raised public awareness of the problem. Only by recognizing the true meaning of life can people rid themselves of appearance anxiety and enrich their inner selves.", note: "结尾：It is ... that ... 强调 + Only by ... can ... 倒装；呼应开头，不引入新论点。" }
      ],
      takeaways: [
        "首句照抄后用 This obsession 回指，续写不断线。",
        "身体、心理、价值观三个影响并列，每个都有具体机制或例子。",
        "结尾用强调句和倒装句收束，但结构仍然是“总结 + 行动”。"
      ]
    };
    const jobModel = {
      type: "essay",
      title: "Prepared Before Graduation",
      label: "讲义范文 · 2025.06 首句续写 · How 方向",
      promptId: "w2025-06-4",
      paragraphs: [
        { en: "", note: "开头：首句一字不差，用 Rather than waiting... 直接转到 How 方向；一句话交代全文写“怎么做”。" },
        { en: "", note: "主体一：完整 PEE。P = 找实习；E = 课堂无法复制职场；E = 朋友靠两段市场实习拿到全职录用。" },
        { en: "", note: "主体二：P + E（解释 + 例子）。Equally important is... 倒装避免 First/Second 的机械感。" },
        { en: "", note: "结尾：总结 + 展望，不引入新论点；用 those who... will be... 收束。" }
      ],
      takeaways: [
        "首句照抄后，用 Rather than waiting... 一句话选定 How 方向。",
        "两个 PEE 分别落在实习和软技能，都是可执行的动作。",
        "例子用 A friend of mine，比泛泛的 many students 更具体。"
      ]
    };
    const fakeNewsModel = {
      type: "essay",
      title: "Filtering the Digital World",
      label: "讲义范文 · 2021.12 措施建议",
      promptId: "w2021-12-4",
      paragraphs: [
        { en: "", note: "开头：Never before 倒装制造对比；第二句解释问题机制，不急着喊口号。" },
        { en: "", note: "措施一：主体是学校；动作是纳入课程、教核查；例子是芬兰。" },
        { en: "", note: "措施二：主体是平台；动作是可信度标签；例子是 Community Notes。" },
        { en: "", note: "结尾：Only when... can we... 倒装；把两个主体合起来收束。" }
      ],
      takeaways: [
        "措施段写清主体、动作、机制和例子，不只列“should do something”。",
        "两个措施分别来自学校和平台，体现多主体。",
        "例子里的国家、年份可以替换；不确定就模糊化，数字保持真实。",
        "结尾用 Only when... can we... 把两个措施合成一个条件。"
      ]
    };
    /* 发布口径：批改样本是你自己写的，全文保留；
       讲义里的“高分范文”属外部材料，且计划本身要求“只借结构不背原文”，
       所以只留逐段动作清单与要点，不转载英文正文。 */
    const ownLabels = ["批改样本"];
    [respectModel, appearanceModel, jobModel, fakeNewsModel].forEach((m) => {
      const own = ownLabels.some((k) => String(m.label || "").includes(k));
      if (own) {
        if (!models.blocks.some((b) => b.type === "essay" && b.title === m.title)) models.blocks.push(m);
        return;
      }
      const marker = "outline:" + m.title;
      if (models.blocks.some((b) => b.__mark === marker)) return;
      models.blocks.push({
        __mark: marker,
        type: "h",
        text: m.title + "（" + m.label + "）"
      });
      models.blocks.push({
        type: "p",
        text: "外部讲义里的范文，这里不转载英文正文，只留**逐段动作**——考场上按这个顺序自己写一遍，比背别人的句子有用。"
      });
      models.blocks.push({
        type: "list",
        items: (m.paragraphs || []).map((x, i) => "**第 " + (i + 1) + " 段**：" + String(x.note || "").replace(/^[^：]*：/, ""))
      });
      if ((m.takeaways || []).length) {
        models.blocks.push({ type: "note", tone: "gold", title: "可迁移的写法", text: m.takeaways.join(" ") });
      }
    });
  }

  const tm = (id) => (X.themeMap || []).find((t) => t.id === id);
  const health = tm("tm-health");
  if (health && !(health.promptIds || []).includes("sample-appearance")) health.promptIds = [...(health.promptIds || []), "sample-appearance"];
  const society = tm("tm-society");
  if (society && !(society.promptIds || []).includes("sample-respect")) society.promptIds = [...(society.promptIds || []), "sample-respect"];
  const career = tm("tm-career");
  if (career && !(career.promptIds || []).includes("w2025-06-4")) career.promptIds = [...(career.promptIds || []), "w2025-06-4"];
  const media = tm("tm-society");
  if (media && !(media.promptIds || []).includes("w2021-12-4")) media.promptIds = [...(media.promptIds || []), "w2021-12-4"];

  E.meta = E.meta || {};
  E.meta.corpus = C.meta;
  E.meta.version = "2026-10-28 · 语料并入版";
  E.meta.note = "结构逻辑、写作素材与老师批改语料分开呈现；批改样本已匿名化，真题题干为整理版。";
})();
