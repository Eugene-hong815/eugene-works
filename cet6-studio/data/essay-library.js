/* 主题素材库 · 按主题和用途罗列素材
   这一份是后续补充素材的主要入口：新增句子、人物、名言或单词，直接加进对应主题。 */
window.CET6_ESSAY_LIBRARY = {
  extraQuotes: [
    {
      id: "q-plutarch-mind",
      en: "The mind is not a vessel to be filled but a fire to be kindled.",
      cn: "头脑是等待点燃的火，而不是等待填满的容器。",
      source: "Plutarch · 常被引用",
      confidence: "常被引用",
      tag: "教育",
      use: "教育、启发式教学、独立思考"
    },
    {
      id: "q-faulkner-past",
      en: "The past is not dead. It is not even past.",
      cn: "过去并未死去，它甚至还没有过去。",
      source: "William Faulkner, Requiem for a Nun (1951)",
      confidence: "出处可靠",
      tag: "文化",
      use: "文化传承、历史意识、传统与现代"
    },
    {
      id: "q-gandhi-culture",
      en: "A nation's culture resides in the hearts and in the soul of its people.",
      cn: "一个民族的文化，存在于人民的心中与灵魂里。",
      source: "Mahatma Gandhi · 常被引用",
      confidence: "常被引用",
      tag: "文化",
      use: "文化自信、传统节日、文化交流"
    },
    {
      id: "q-earth-borrow",
      en: "We do not inherit the earth from our ancestors; we borrow it from our children.",
      cn: "地球是向子孙借来的，并非从祖先那里继承的。",
      source: "常被引用 · 原住民谚语",
      confidence: "常被引用",
      tag: "环境",
      use: "环境保护、可持续、代际责任"
    },
    {
      id: "q-mandela-impossible",
      en: "It always seems impossible until it's done.",
      cn: "事情在做成之前，总显得不可能。",
      source: "Nelson Mandela · 常被引用",
      confidence: "常被引用",
      tag: "坚持",
      use: "成长、挑战、目标与行动"
    }
  ],

  themes: [
    {
      id: "tech",
      title: "科技与 AI",
      en: "Technology & AI",
      thesis: "AI 的价值取决于治理方式：效率、判断力和风险控制要同时考虑。",
      promptAngles: [
        { promptId: "w2025-06-real-1", angle: "AI 能生成更多选项，但取舍、品味和责任仍在人；创造力不是产出速度，而是判断质量。" },
        { promptId: "w2025-06-1", angle: "AI 先替代 routine tasks；人的判断、沟通和责任承担更值钱。" },
        { promptId: "w2024-06-1", angle: "数字素养的核心是评估来源、识别偏见、判断信息。" },
        { promptId: "w2025-06-3", angle: "平台用算法奖励注意力；治理要同时看产品设计和用户习惯。" }
      ],
      quoteIds: ["q-kay-future", "q-einstein-thinking"],
      figureIds: ["f-nan-rendong", "f-wang-yaping", "f-edison", "f-wright"],
      wordIds: ["controversial", "distort", "enhance", "inevitable", "integrate", "mitigate", "pervasive", "scrutiny", "unprecedented"],
      sentences: [
        { use: "开头", en: "Artificial intelligence is no longer a distant prospect; it is already part of how people work, learn, and make decisions.", cn: "人工智能已经进入工作、学习和决策的日常，不再只是未来设想。" },
        { use: "开头", en: "The debate over AI often sets efficiency against safety; the real task is to design institutions that can deliver both.", cn: "关于 AI 的争论常在效率与安全之间二选一；真正的任务是设计能兼顾两者的制度。" },
        { use: "主体 · P", en: "In the workplace, AI tends to replace routine tasks first.", cn: "在职场，AI 往往先替代重复性任务。" },
        { use: "主体 · E", en: "A customer-service chatbot can answer repeated questions, while a human agent handles complaints that require judgment.", cn: "客服机器人可以回答重复问题，人工客服处理需要判断的投诉。" },
        { use: "主体 · P", en: "Digital literacy matters because access to information is not the same as the ability to judge it.", cn: "数字素养重要，因为获取信息不等于具备判断信息的能力。" },
        { use: "主体 · P", en: "Creativity depends on judgment, not merely on output.", cn: "创造力取决于判断，而不只是产出速度。" },
        { use: "主体 · E", en: "A designer may use AI to generate dozens of drafts, but still has to decide what to keep, what to cut, and why.", cn: "设计师可以用 AI 生成几十个草稿，但仍要决定留什么、删什么，以及为什么。" },
        { use: "结尾", en: "The goal is to make the benefits of AI broad and its risks visible.", cn: "目标是让 AI 的收益更普惠，让风险更可见。" }
      ],
      pee: {
        point: "AI changes the mix of tasks, not the need for judgment.",
        explain: "Routine work is easiest to automate; judgment, communication, and accountability remain human.",
        example: "A hospital may use AI to read scans, but a doctor still explains the result and decides the treatment.",
        cn: "AI 改变的是任务组合，不替代判断。重复工作最先自动化；判断、沟通和责任仍由人承担。医院可以用 AI 读片，但解释结果和决定治疗方案仍靠医生。"
      },
      outline: ["任务替代：先替代 routine tasks", "风险：偏见、隐私、注意力", "治理：透明、审计、数字素养"]
    },
    {
      id: "education",
      title: "教育与学习",
      en: "Education & Learning",
      thesis: "好的教育把选择权、反馈和责任交给学生。",
      promptAngles: [
        { promptId: "w2025-12-2", angle: "老师的影响在方法、反馈和榜样，不在单向灌输。" },
        { promptId: "w2024-06-2", angle: "社会实践让理论暴露盲点，也让知识变成判断。" },
        { promptId: "w2024-06-3", angle: "自主学习需要目标、反馈和责任，不是把学生丢在一边。" },
        { promptId: "w2021-06-1", angle: "高等教育扩大机会，也要求学生主动使用资源。" }
      ],
      quoteIds: ["q-mandela-education", "q-newton-giants", "q-plutarch-mind"],
      figureIds: ["f-zhang-guimei", "f-malala"],
      wordIds: ["advocate", "articulate", "comprehensive", "conducive", "cultivate", "empirical", "facilitate", "foster", "implement"],
      sentences: [
        { use: "开头", en: "Education is often measured by scores, but its deeper value lies in the habits it leaves behind.", cn: "教育常被分数衡量，但更深的价值在于它留下的习惯。" },
        { use: "开头", en: "A good teacher does more than deliver content: they show students how to ask a better question.", cn: "好老师不只传递内容，还会教学生提出更好的问题。" },
        { use: "主体 · P", en: "Independent learning begins with a clear goal and a feedback loop.", cn: "自主学习始于清晰的目标和反馈回路。" },
        { use: "主体 · E", en: "A student who sets a weekly target and reviews mistakes learns faster than one who simply rereads notes.", cn: "设定周目标并复盘错误的学生，比只反复看笔记的学生学得更快。" },
        { use: "主体 · P", en: "Social practice turns abstract knowledge into usable judgment.", cn: "社会实践把抽象知识变成可用的判断。" },
        { use: "主体 · E", en: "An intern who has handled a real client complaint understands risk management in a way a lecture cannot teach.", cn: "处理过真实客户投诉的实习生，对风险管理的理解是课堂教不出来的。" },
        { use: "结尾", en: "The measure of an education is what a student can do when the teacher is no longer in the room.", cn: "衡量教育的方式，是看学生离开老师后能做什么。" }
      ],
      pee: {
        point: "Teachers shape learning through feedback, not just explanation.",
        explain: "A comment on a draft shows a student where the argument breaks; a grade alone does not.",
        example: "A writing teacher who marks two structural problems and asks for a revision produces more improvement than one who only writes 'good job'.",
        cn: "老师通过反馈而不只是讲解来影响学习。对草稿的具体意见能指出论证断在哪里，单给分数做不到。标出两个结构问题并要求重写的老师，比只写“不错”的老师更能带来进步。"
      },
      outline: ["目标：学生知道下一步做什么", "反馈：具体、可修改", "实践：把知识放进真实场景"]
    },
    {
      id: "culture",
      title: "文化与传承",
      en: "Culture & Heritage",
      thesis: "传统在重新解释和使用中继续生长。",
      promptAngles: [
        { promptId: "w2026-06-1", angle: "文化交流从能解释自己的文化开始，而不是只展示符号。" },
        { promptId: "w2025-12-1", angle: "文化自信来自理解和表达，也来自对传统的再创造。" }
      ],
      quoteIds: ["q-faulkner-past", "q-gandhi-culture", "q-newton-giants"],
      figureIds: ["f-fan-jinshi", "f-tu-youyou", "f-beethoven", "f-sima-qian", "f-cao-xueqin"],
      wordIds: ["consensus", "cultivate", "enhance", "integrate", "paramount", "prevail", "conducive"],
      sentences: [
        { use: "开头", en: "A living tradition is not a museum piece; it changes hands every generation.", cn: "有生命力的传统不是博物馆展品，它在每一代人手里继续传递。" },
        { use: "开头", en: "The past is not dead. It is not even past.", cn: "过去并未死去，它甚至还没有过去。" },
        { use: "主体 · P", en: "Heritage survives when it is used, not only protected.", cn: "遗产在被使用时才真正存活，保护只是其中一步。" },
        { use: "主体 · E", en: "Fan Jinshi's digital archive of the Mogao Caves allows scholars and visitors to study the murals without damaging them.", cn: "樊锦诗的莫高窟数字档案让学者和游客在不损伤壁画的前提下研究它。" },
        { use: "主体 · P", en: "Cultural confidence grows from understanding, not slogans.", cn: "文化自信来自理解，不来自口号。" },
        { use: "主体 · E", en: "A student who can explain why a festival matters is more convincing than one who simply repeats its name.", cn: "能解释节日意义的学生，比只会重复名字的学生更有说服力。" },
        { use: "结尾", en: "The best way to protect a tradition is to give it a role in the present.", cn: "保护传统最好的方式，是让它在当下继续发挥作用。" }
      ],
      pee: {
        point: "Digital tools can protect heritage by making it more accessible.",
        explain: "High-resolution scans reduce physical contact and let researchers compare details over time.",
        example: "The Mogao Caves project lets students in another city study murals they may never visit in person.",
        cn: "数字工具通过提高可及性来保护遗产。高精度扫描减少接触，也让研究者跨时间比较细节。莫高窟项目让另一座城市的学生也能研究他们也许永远到不了现场的壁画。"
      },
      outline: ["解释：用自己的话说明传统为什么重要", "使用：让传统进入当下生活", "再创造：数字技术、教育和跨文化交流"]
    },
    {
      id: "environment",
      title: "环境与可持续",
      en: "Environment & Sustainability",
      thesis: "个人行动重要，制度和激励决定规模。",
      promptAngles: [
        { promptId: "w2026-06-3", angle: "城市居民向往自然，说明自然正在成为健康基础设施。" },
        { promptId: "w2022-06-2", angle: "绿色生活方式需要便利、价格和公共设施一起配合。" }
      ],
      quoteIds: ["q-carson-strength", "q-earth-borrow"],
      figureIds: ["f-rachel-carson", "f-wangari-maathai"],
      wordIds: ["constrain", "deteriorate", "detrimental", "imperative", "inevitable", "mitigate", "pervasive", "consensus"],
      sentences: [
        { use: "开头", en: "Cities are now competing for green space, clean air, and a sense of nature that residents can reach on foot.", cn: "城市正在争夺绿地、清洁空气和居民步行可达的自然感。" },
        { use: "开头", en: "We do not inherit the earth from our ancestors; we borrow it from our children.", cn: "地球是向子孙借来的，并非从祖先那里继承的。" },
        { use: "主体 · P", en: "Individual habits matter, but infrastructure determines how easy the green choice is.", cn: "个人习惯重要，但基础设施决定了绿色选择有多容易。" },
        { use: "主体 · E", en: "A commuter will take the bus when it is frequent and reliable; a bike lane that ends at a highway will not change behavior.", cn: "公交频繁可靠，通勤者才会坐；一条到高速路口就断掉的自行车道改变不了行为。" },
        { use: "主体 · P", en: "Environmental policy must count the cost of the transition.", cn: "环境政策必须计算转型成本。" },
        { use: "主体 · E", en: "A carbon tax can reduce emissions, but without support for low-income families it may lose public consent.", cn: "碳税能减排，但如果没有对低收入家庭的支持，可能失去公众同意。" },
        { use: "结尾", en: "Sustainability is a design problem, not a moral test.", cn: "可持续是设计问题，不是道德考试。" }
      ],
      pee: {
        point: "Infrastructure shapes whether green choices are easy.",
        explain: "People respond to convenience and cost more reliably than to reminders.",
        example: "A frequent bus route replaces more car trips than a once-a-year car-free day.",
        cn: "基础设施决定绿色选择是否容易。人们对便利和成本的反应，比对提醒更稳定。一条高频公交线路，比一年一次的“无车日”更能替代开车。"
      },
      outline: ["个人：习惯与选择", "制度：公交、价格、公共空间", "公平：转型成本由谁承担"]
    },
    {
      id: "health",
      title: "健康与心理",
      en: "Health & Well-being",
      thesis: "心理健康是环境和支持系统的镜子。",
      promptAngles: [
        { promptId: "sample-appearance", angle: "外貌焦虑来自单一审美、比较文化和平台算法。" },
        { label: "主题练习 · 大学生压力", angle: "压力不是个人软弱；睡眠、支持和求助路径决定状态。" }
      ],
      quoteIds: ["q-who-health", "q-baldwin-faced"],
      figureIds: ["f-zhong-nanshan", "f-florence-nightingale"],
      wordIds: ["alleviate", "conducive", "deteriorate", "detrimental", "dilemma", "foster", "imperative", "undermine"],
      sentences: [
        { use: "开头", en: "For many students, anxiety is not a personal flaw; it is a response to constant comparison and uncertain prospects.", cn: "对许多学生来说，焦虑不是个人缺陷，而是对持续比较和不确定前景的反应。" },
        { use: "开头", en: "Health is more than the absence of illness; it is the capacity to cope with ordinary pressure.", cn: "健康不只是没有疾病，也包括应对日常压力的能力。" },
        { use: "主体 · P", en: "Sleep, exercise, and predictable routines are preconditions for attention.", cn: "睡眠、运动和规律作息是注意力的前提。" },
        { use: "主体 · E", en: "A student who sleeps five hours and studies for eight is often less productive than one who sleeps seven and studies for six.", cn: "睡五小时、学八小时的学生，效率往往低于睡七小时、学六小时的学生。" },
        { use: "主体 · P", en: "Support works best when it is easy to reach and free of stigma.", cn: "支持系统越容易获得、越少污名，越有效。" },
        { use: "主体 · E", en: "A counseling center that opens in the evening and offers online booking will reach students who would never walk into an office during class hours.", cn: "夜间开放、可在线预约的咨询中心，能触达那些绝不会在上课时间走进办公室的学生。" },
        { use: "结尾", en: "A healthy campus measures success by how quickly people can get help.", cn: "健康的校园，以人多快能获得帮助来衡量成功。" }
      ],
      pee: {
        point: "Support works best when it is easy to reach.",
        explain: "Barriers such as cost, timing, and stigma determine whether help is used.",
        example: "A counseling center with evening hours and online booking reaches students who would not visit during class.",
        cn: "支持系统越容易获得，越有效。费用、时间和污名决定帮助是否被使用。夜间开放、可在线预约的咨询中心，能触达上课时间不会去的学生。"
      },
      outline: ["压力源：比较、不确定性、过载", "支持：睡眠、运动、咨询", "路径：预约方便、去污名、费用可负担"]
    },
    {
      id: "career",
      title: "就业与能力",
      en: "Career & Skills",
      thesis: "未来职业奖励可迁移能力，不是单一证书。",
      promptAngles: [
        { promptId: "w2025-06-4", angle: "求职要求提高，大学生要用实习和软技能提前准备。" },
        { promptId: "w2025-06-2", angle: "未来职业看重判断、沟通和持续学习。" },
        { promptId: "w2024-12-3", angle: "现实目标把大志向拆成可执行的小步骤。" },
        { promptId: "w2022-06-1", angle: "新技能是对快速变化世界的回应。" }
      ],
      quoteIds: ["q-jobs-love", "q-drucker-leadership"],
      figureIds: ["f-steve-jobs", "f-marie-curie"],
      wordIds: ["articulate", "attribute", "compelling", "constrain", "contemplate", "enhance", "implement", "incentive", "inevitable", "integrate"],
      sentences: [
        { use: "开头", en: "The job market is changing faster than any single degree can keep up with.", cn: "就业市场的变化速度，超过任何单一学位能覆盖的范围。" },
        { use: "开头", en: "A degree opens a door; a portfolio of evidence keeps it open.", cn: "学位打开一扇门，作品和经历让门继续开着。" },
        { use: "主体 · P", en: "Employers reward people who can explain their reasoning.", cn: "雇主奖励能解释自己判断过程的人。" },
        { use: "主体 · E", en: "A candidate who can walk an interviewer through a failed project often looks stronger than one who claims to have had no failures.", cn: "能讲清失败项目来龙去脉的候选人，往往比声称从未失败的人更有说服力。" },
        { use: "主体 · P", en: "Internships turn classroom knowledge into evidence.", cn: "实习把课堂知识变成证据。" },
        { use: "主体 · E", en: "A student who has shipped a real project can answer 'What went wrong?' with a concrete story.", cn: "真正交付过项目的学生，能用具体故事回答“哪里出了问题”。" },
        { use: "结尾", en: "Career security comes from a portable set of skills.", cn: "职业安全感来自一组可迁移的技能。" }
      ],
      pee: {
        point: "Internships turn classroom knowledge into evidence.",
        explain: "Employers need proof that a candidate can act under real constraints.",
        example: "A student who has shipped a project can explain what failed and what changed.",
        cn: "实习把课堂知识变成证据。雇主需要看到候选人在真实限制下行动的证据。交付过项目的学生，能说清什么失败了、后来改了什么。"
      },
      outline: ["能力：可迁移技能", "证据：实习、项目、作品", "心态：把失败当信息"]
    },
    {
      id: "society",
      title: "社会与责任",
      en: "Society & Responsibility",
      thesis: "责任落在制度和日常选择上。",
      promptAngles: [
        { promptId: "w2025-06-real-2", angle: "社交媒体要负责任地使用：平台设计、信息素养和个人习惯缺一不可。" },
        { promptId: "w2026-06-2", angle: "责任感要落到日常选择，而不是只停在口号。" },
        { promptId: "w2022-06-3", angle: "关心有需要的人，考验一个社会的底线。" },
        { promptId: "w2022-12-1", angle: "团队精神来自共同目标和彼此补位。" },
        { promptId: "w2021-06-3", angle: "脱贫不是单一善举，而是持续的制度安排。" },
        { promptId: "sample-respect", angle: "尊重是社会责任的第一种日常形式。" }
      ],
      quoteIds: ["q-mead-citizens", "q-baldwin-faced"],
      figureIds: ["f-huang-wenxiu", "f-zhang-guimei", "f-mandela"],
      wordIds: ["advocate", "alleviate", "consensus", "cultivate", "foster", "hinder", "imperative", "integrate", "paramount", "pervasive", "prevail"],
      sentences: [
        { use: "开头", en: "Responsibility becomes real when it changes what a person does on an ordinary day.", cn: "责任在改变一个人日常行为时，才真正成立。" },
        { use: "开头", en: "A community improves when small acts of care are repeated.", cn: "当细小的关心被重复，社区才会变好。" },
        { use: "主体 · P", en: "Institutions can make responsibility easier.", cn: "制度可以让承担责任变得更容易。" },
        { use: "主体 · E", en: "A village clinic that pays traveling doctors a stable salary can keep basic care available long after a volunteer campaign ends.", cn: "给巡诊医生稳定薪酬的村卫生室，能在志愿活动结束后继续提供基本医疗。" },
        { use: "主体 · P", en: "Respect is the first form of social responsibility.", cn: "尊重是社会责任的第一种形式。" },
        { use: "主体 · E", en: "A colleague who listens before disagreeing makes a meeting safer for everyone.", cn: "先听完再反对的同事，会让会议对每个人都更安全。" },
        { use: "结尾", en: "The test of a society is how it treats people who cannot repay the favor.", cn: "一个社会的底线，看它如何对待无法回报的人。" }
      ],
      pee: {
        point: "Institutions can make responsibility easier.",
        explain: "Stable pay and clear rules turn goodwill into reliable service.",
        example: "A village clinic with paid traveling doctors keeps care available after volunteers leave.",
        cn: "制度可以让责任更容易承担。稳定薪酬和清晰规则，把善意变成可靠服务。给巡诊医生发工资的村卫生室，能在志愿者离开后继续提供服务。"
      },
      outline: ["日常：尊重、倾听、补位", "制度：稳定激励、长期服务", "底线：如何对待弱势者"]
    },
    {
      id: "growth",
      title: "成长与坚持",
      en: "Growth & Persistence",
      thesis: "成长来自可重复的小步骤。",
      promptAngles: [
        { promptId: "w2024-12-1", angle: "自律是习惯系统，不是天赋。" },
        { promptId: "w2024-12-3", angle: "现实目标让努力有方向、有反馈。" },
        { promptId: "w2020-12-3", angle: "面对挑战，把失败当信息而不是判决。" }
      ],
      quoteIds: ["q-laozi-journey", "q-mandela-impossible"],
      figureIds: ["f-yuan-longping", "f-marie-curie", "f-edison", "f-beethoven"],
      wordIds: ["attribute", "contemplate", "cultivate", "dilemma", "foster", "inevitable", "undermine", "unprecedented"],
      sentences: [
        { use: "开头", en: "A journey of a thousand miles begins with a single step, but the second step is where most people stop.", cn: "千里之行始于足下，但多数人停在第二步。" },
        { use: "开头", en: "It always seems impossible until it's done.", cn: "事情在做成之前，总显得不可能。" },
        { use: "主体 · P", en: "Progress becomes visible when a large goal is broken into weekly actions.", cn: "把大目标拆成每周行动，进步才看得见。" },
        { use: "主体 · E", en: "A student preparing for CET-6 can track three small tasks: twenty words, one listening section, and one paragraph of writing.", cn: "备考六级的学生可以追踪三个小任务：二十个词、一篇听力、一段写作。" },
        { use: "主体 · P", en: "Setbacks are information, not verdicts.", cn: "挫折是信息，不是判决。" },
        { use: "主体 · E", en: "A failed mock exam shows which error keeps repeating; it does not predict the final score.", cn: "一次模考失败显示哪个错误在重复，并不能预测最终分数。" },
        { use: "结尾", en: "Persistence is less about intensity than about returning after a bad day.", cn: "坚持更关乎糟糕的一天之后是否回来，而不是强度。" }
      ],
      pee: {
        point: "Small steps make progress visible.",
        explain: "A weekly target creates feedback before motivation disappears.",
        example: "A student who tracks twenty words a day sees the compound effect in a month.",
        cn: "小步骤让进步可见。周目标在动力消失前提供反馈。每天记录二十个词的学生，一个月后能看到累积效果。"
      },
      outline: ["小步：每周可完成", "反馈：记录和复盘", "回来：糟糕的一天之后继续"]
    }
  ]
};

(function () {
  const E = window.CET6_ESSAY;
  const X = window.CET6_ESSAY_EXTRA;
  const L = window.CET6_ESSAY_LIBRARY;
  if (!E || !X || !L || !Array.isArray(L.themes)) return;

  const existingQuoteIds = new Set((X.quotes || []).map((q) => q.id));
  (L.extraQuotes || []).forEach((q) => {
    if (!existingQuoteIds.has(q.id)) {
      X.quotes = X.quotes || [];
      X.quotes.push(q);
      existingQuoteIds.add(q.id);
    }
  });

  ["matrix", "quotes", "topics"].forEach((id) => {
    const s = (E.sections || []).find((x) => x.id === id);
    if (s) s.hidden = true;
  });

  const librarySection = {
    id: "library",
    group: "主题素材",
    title: "主题素材库",
    kicker: "按主题和用途找句子、人物和词",
    blocks: [
      { type: "p", text: "先选主题，再看这个主题的真题角度、开头句、主体例证、结尾句和高频词。每个主题单独成页，后续补素材和单词时直接加进对应主题。" },
      { type: "themeLibrary", items: L.themes }
    ]
  };

  const detailSections = L.themes.map((t) => ({
    id: "library-" + t.id,
    group: "主题素材",
    title: t.title,
    kicker: t.en + " · 按用途整理的素材",
    hidden: true,
    blocks: [{ type: "themeDetail", data: t }]
  }));

  const visible = (E.sections || []).filter((s) => !detailSections.some((d) => d.id === s.id) && s.id !== "library");
  const hidden = visible.filter((s) => s.hidden);
  const shown = visible.filter((s) => !s.hidden);
  E.sections = [librarySection, ...shown, ...hidden, ...detailSections];

  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 主题素材版";
  E.meta.note = "作文素材按主题和用途组织；主题页可直接补充名言、人物、句子和单词。";
})();
