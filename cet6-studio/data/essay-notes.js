/* 手写笔记 · 句子层：句型、连接词、整段示范、名言谚语、书信模板。
   原笔记中的拼写与搭配问题已在小抄里标出，正文采用可放心背诵的版本。 */
window.CET6_ESSAY_NOTES = {
  meta: {
    version: "2026-10-28",
    note: "句型与名言来自手写笔记；重复项已合并，明显笔误已校正。"
  },

  patterns: [
    {
      func: "开头",
      en: "With the rapid development of {{technology}}, the issue of {{data privacy}} has attracted increasing attention.",
      cn: "随着技术的发展，数据隐私问题日益受到关注。",
      note: "两个空都要具体。不要写 With the development of society，太泛。",
      example: "With the rapid development of AI, the issue of job displacement has attracted increasing attention.",
      exampleCn: "随着人工智能的发展，岗位替代问题日益受到关注。"
    },
    {
      func: "开头",
      en: "In the tech-driven era, {{algorithmic recommendation}} has become a pressing concern in today's fast-paced society.",
      cn: "在技术驱动的时代，算法推荐已成为当今快节奏社会的一个紧迫问题。",
      note: "pressing concern 比 important problem 更像议论文。",
      example: "In the tech-driven era, algorithmic recommendation has become a pressing concern in today's fast-paced society.",
      exampleCn: "在技术驱动的时代，算法推荐已成为当今快节奏社会的一个紧迫问题。"
    },
    {
      func: "开头",
      en: "When it comes to {{online learning}}, opinions vary from person to person.",
      cn: "谈到线上学习，人们看法不一。",
      note: "后面接名词或动名词，不接句子。",
      example: "When it comes to choosing a career, opinions vary from person to person.",
      exampleCn: "谈到职业选择，人们看法不一。"
    },
    {
      func: "开头",
      en: "With the increasing awareness of {{mental health}}, universities have begun to offer counseling services.",
      cn: "随着对心理健康的认识提高，大学开始提供心理咨询服务。",
      note: "awareness of 后接名词；这句自带背景 + 行动，适合开头第二句。",
      example: "With the increasing awareness of mental health, universities have begun to offer counseling services.",
      exampleCn: "随着对心理健康的认识提高，大学开始提供心理咨询服务。"
    },
    {
      func: "开头",
      en: "With the implementation of {{the new policy}}, {{...}}.",
      cn: "随着新政策的实施，……。",
      note: "implementation 常搭配 policy、reform、plan；不要搭配 development。",
      example: "With the implementation of the new policy, schools have started to provide free after-class programs.",
      exampleCn: "随着新政策实施，学校开始提供免费课后项目。"
    },
    {
      func: "开头",
      en: "Despite the fact that {{online courses are convenient}}, they cannot replace face-to-face discussion.",
      cn: "尽管线上课程方便，它们无法取代面对面讨论。",
      note: "despite the fact that 后接完整句子；despite 后只接名词或动名词。",
      example: "Despite the fact that online courses are convenient, they cannot replace face-to-face discussion.",
      exampleCn: "尽管线上课程方便，它们无法取代面对面讨论。"
    },
    {
      func: "观点",
      en: "I hold the firm belief that {{...}}.",
      cn: "我坚信……。",
      note: "比 I think 更有立场；后面写完整从句。",
      example: "I hold the firm belief that digital literacy should be taught before students are given unlimited access to the internet.",
      exampleCn: "我坚信，在让学生无限制上网之前，应先教他们数字素养。"
    },
    {
      func: "观点",
      en: "From my point of view, {{...}}.",
      cn: "在我看来，……。",
      note: "比 in my opinion 稍正式，适合第一段。",
      example: "From my point of view, the value of university lies in learning how to learn, not in collecting certificates.",
      exampleCn: "在我看来，大学的价值在于学会如何学习，而不是收集证书。"
    },
    {
      func: "观点",
      en: "As far as I'm concerned, {{...}}.",
      cn: "就我而言，……。",
      note: "口语和写作都能用；正式作文里一篇文章用一次就够。",
      example: "As far as I'm concerned, a part-time job is worth trying only if it does not crowd out study.",
      exampleCn: "就我而言，兼职只有在不挤占学习时间时才值得尝试。"
    },
    {
      func: "观点",
      en: "It goes without saying that {{...}}.",
      cn: "不言而喻，……。",
      note: "固定搭配是 goes without saying；笔记原写 goes with saying，少了 without。",
      example: "It goes without saying that a healthy mind depends on a healthy body.",
      exampleCn: "不言而喻，健康的心理离不开健康的身体。"
    },
    {
      func: "观点",
      en: "There is no denying that {{...}}.",
      cn: "不可否认，……。",
      note: "后接完整句子；适合引出对方也会承认的事实。",
      example: "There is no denying that technology has made information more accessible.",
      exampleCn: "不可否认，技术让信息更容易获取。"
    },
    {
      func: "观点",
      en: "It is universally acknowledged that {{...}}.",
      cn: "人们普遍认为，……。",
      note: "比 people think 正式；但不要每段都用。",
      example: "It is universally acknowledged that education is a powerful driver of social mobility.",
      exampleCn: "人们普遍认为，教育是社会流动的强大驱动力。"
    },
    {
      func: "观点",
      en: "{{Digital literacy}} is not a luxury but a necessity.",
      cn: "数字素养不是奢侈品，而是必需品。",
      note: "not A but B 结构；两个名词要平行。",
      example: "Digital literacy is not a luxury but a necessity for anyone who hopes to participate in public life.",
      exampleCn: "对任何希望参与公共生活的人来说，数字素养不是奢侈品，而是必需品。"
    },
    {
      func: "观点",
      en: "What matters is not whether {{...}}, but under what conditions {{...}}.",
      cn: "重要的不是是否……，而是在什么条件下……。",
      note: "把争论从“要不要”推进到“怎么做”，很适合科技类题目。",
      example: "What matters is not whether technology enters the classroom, but under what conditions it improves learning.",
      exampleCn: "重要的不是技术是否进入课堂，而是在什么条件下它能改善学习。"
    },
    {
      func: "论证",
      en: "{{Setting a clear goal}} is the first step to {{making steady progress}}.",
      cn: "设定明确目标是稳步进步的第一步。",
      note: "to 是介词，后面接动名词；笔记里也标了“介”。",
      example: "Setting a clear weekly goal is the first step to making steady progress.",
      exampleCn: "设定明确的周目标是稳步进步的第一步。"
    },
    {
      func: "论证",
      en: "{{Deliberate practice}} is the key to {{mastering a skill}}.",
      cn: "刻意练习是掌握一项技能的关键。",
      note: "the key to doing；不要写 the key of。",
      example: "Deliberate practice is the key to mastering a language.",
      exampleCn: "刻意练习是掌握一门语言的关键。"
    },
    {
      func: "论证",
      en: "{{The experiment}} proves to be {{more convincing than the survey}}.",
      cn: "这项实验被证明比调查更有说服力。",
      note: "prove to be + 名词/形容词；不要写 proves being。",
      example: "The experiment proves to be more convincing than the survey.",
      exampleCn: "这项实验被证明比调查更有说服力。"
    },
    {
      func: "论证",
      en: "{{Parents}} play a vital role in {{shaping children's reading habits}}.",
      cn: "父母在培养孩子阅读习惯方面起关键作用。",
      note: "play a vital role in doing；主语要具体。",
      example: "Parents play a vital role in shaping children's reading habits.",
      exampleCn: "父母在培养孩子阅读习惯方面起关键作用。"
    },
    {
      func: "论证",
      en: "Of equal importance to {{technical skills}} is {{the ability to communicate}}.",
      cn: "与技术能力同样重要的是沟通能力。",
      note: "倒装结构；真正的主语在后面，谓语用 is。",
      example: "Of equal importance to technical skills is the ability to communicate with people who disagree with you.",
      exampleCn: "与技术能力同样重要的是与意见不同的人沟通的能力。"
    },
    {
      func: "论证",
      en: "A systematic approach to this challenge involves {{three steps: ...}}.",
      cn: "系统应对这一挑战需要三个步骤：……。",
      note: "比 we should do something 更像方案；后面接名词或动名词。",
      example: "A systematic approach to this challenge involves clear rules, public funding, and independent review.",
      exampleCn: "系统应对这一挑战需要明确规则、公共资金和独立审查。"
    },
    {
      func: "论证",
      en: "Driven by a desire to {{...}}, {{...}}.",
      cn: "出于……的愿望，……。",
      note: "过去分词开头，逻辑主语要与主句主语一致。",
      example: "Driven by a desire to make education fairer, the city has built libraries in remote villages.",
      exampleCn: "出于让教育更公平的愿望，这座城市在偏远村庄建起了图书馆。"
    },
    {
      func: "论证",
      en: "{{The issue}} can be illustrated from two main aspects.",
      cn: "这个问题可以从两个方面说明。",
      note: "后面必须真的分两点；不要只写这句就结束。",
      example: "The issue can be illustrated from two main aspects: access and quality.",
      exampleCn: "这个问题可以从两个方面说明：可及性与质量。"
    },
    {
      func: "论证",
      en: "{{The idea}} resonates with {{young people who feel pressured to succeed}}.",
      cn: "这个观点引起了那些感到成功压力的年轻人的共鸣。",
      note: "resonate with sb；笔记里写 resonates deeply in society，主语若是观点也可以，但接人更自然。",
      example: "The idea resonates with young people who feel pressured to succeed.",
      exampleCn: "这个观点引起了那些感到成功压力的年轻人的共鸣。"
    },
    {
      func: "论证",
      en: "Whatever / No matter what {{you choose}}, {{...}}.",
      cn: "无论你选择什么，……。",
      note: "表示将来时，从句用一般现在时；不要用 will choose。",
      example: "Whatever you choose, the ability to explain your reasoning will matter.",
      exampleCn: "无论你选择什么，解释自己推理过程的能力都很重要。"
    },
    {
      func: "论证",
      en: "{{Online learning is flexible}}, whereas {{classroom learning offers immediate feedback}}.",
      cn: "线上学习灵活，而课堂学习提供即时反馈。",
      note: "whereas 表对比，前后都是完整句子；前面要有逗号。",
      example: "Online learning is flexible, whereas classroom learning offers immediate feedback.",
      exampleCn: "线上学习灵活，而课堂学习提供即时反馈。"
    },
    {
      func: "论证",
      en: "{{Students may rely on AI}}, in which case {{the ability to think independently is at risk}}.",
      cn: "学生可能依赖人工智能，在这种情况下，独立思考能力就有风险。",
      note: "in which case 指代前一句的整个情况；不要连续用三次。",
      example: "Students may rely on AI to finish every assignment, in which case the ability to think independently is at risk.",
      exampleCn: "学生可能依赖人工智能完成每项作业，在这种情况下，独立思考能力就有风险。"
    },
    {
      func: "让步",
      en: "Admittedly, {{...}}; however, {{...}}.",
      cn: "诚然，……；然而，……。",
      note: "先承认对方的合理处，再转折；比 however 单用更成熟。",
      example: "Admittedly, online courses save time; however, they cannot reproduce the energy of a seminar.",
      exampleCn: "诚然，线上课程节省时间；然而，它们无法复制研讨课的能量。"
    },
    {
      func: "让步",
      en: "Far from being {{a threat}}, {{AI}} stands as {{a tool that extends human judgment}}.",
      cn: "人工智能远非威胁，而是一种延伸人类判断力的工具。",
      note: "far from being A, B stands as C：远非 A，而是 C。",
      example: "Far from being a threat, AI stands as a tool that extends human judgment.",
      exampleCn: "人工智能远非威胁，而是一种延伸人类判断力的工具。"
    },
    {
      func: "让步",
      en: "{{The policy}} is by no means free from controversy.",
      cn: "这项政策绝非没有争议。",
      note: "by no means = 绝不；比 is controversial 更有力度。",
      example: "The policy is by no means free from controversy.",
      exampleCn: "这项政策绝非没有争议。"
    },
    {
      func: "让步",
      en: "{{The rise of short videos}} has raised legitimate concerns over {{attention and mental health}}.",
      cn: "短视频的兴起引发了对注意力和心理健康的合理担忧。",
      note: "legitimate concerns over 后接名词；比 people worry about 更正式。",
      example: "The rise of short videos has raised legitimate concerns over attention and mental health.",
      exampleCn: "短视频的兴起引发了对注意力和心理健康的合理担忧。"
    },
    {
      func: "结尾",
      en: "Only by doing so can we truly reap the rewards of {{this trend}}.",
      cn: "只有这样，我们才能真正收获这一趋势带来的回报。",
      note: "only + 状语置句首，主句倒装：can we。",
      example: "Only by doing so can we truly reap the rewards of this trend.",
      exampleCn: "只有这样，我们才能真正收获这一趋势带来的回报。"
    },
    {
      func: "结尾",
      en: "{{...}}, laying a solid foundation for {{future development}}.",
      cn: "……，为未来发展打下坚实基础。",
      note: "现在分词作结果状语；逻辑主语要与主句一致。",
      example: "Reading widely expands our vocabulary, laying a solid foundation for future writing.",
      exampleCn: "广泛阅读扩大词汇量，为未来写作打下坚实基础。"
    },
    {
      func: "结尾",
      en: "You will end up reaping the rewards of {{consistent effort}}.",
      cn: "你最终会收获持续努力带来的回报。",
      note: "end up doing；reap the rewards of 是固定搭配。",
      example: "You will end up reaping the rewards of consistent effort.",
      exampleCn: "你最终会收获持续努力带来的回报。"
    },
    {
      func: "结尾",
      en: "{{...}} is bound to be {{a long process}}.",
      cn: "……注定是一个漫长的过程。",
      note: "be bound to 表示“必然”；比 will be 更有判断。",
      example: "Building a reading habit is bound to be a long process.",
      exampleCn: "培养阅读习惯注定是一个漫长的过程。"
    },
    {
      func: "结尾",
      en: "By internalising this wisdom and putting it into practice, {{...}}.",
      cn: "通过内化这一智慧并付诸实践，……。",
      note: "internalise 是英式拼写；美式为 internalize。两个动名词并列。",
      example: "By internalising this wisdom and putting it into practice, we can turn a slogan into a habit.",
      exampleCn: "通过内化这一智慧并付诸实践，我们可以把口号变成习惯。"
    },
    {
      func: "结尾",
      en: "{{...}}, ensuring that we never stop growing in an ever-changing world.",
      cn: "……，确保我们在不断变化的世界里永不停止成长。",
      note: "ensuring 作结果状语；适合放在最后一句。",
      example: "Learning keeps us curious, ensuring that we never stop growing in an ever-changing world.",
      exampleCn: "学习让我们保持好奇，确保我们在不断变化的世界里永不停止成长。"
    },
    {
      func: "转折与让步",
      level: "加分",
      en: "For all its {{convenience}}, {{AI}} comes at a cost: {{it can weaken independent judgment}}.",
      cn: "尽管有人工智能的便利，它也有代价：可能削弱独立判断。",
      note: "For all + 名词 = 尽管；冒号后接具体代价，比 but 更紧凑。",
      example: "For all its convenience, generative AI comes at a cost: it can weaken independent judgment.",
      exampleCn: "尽管生成式 AI 很便利，它也有代价：可能削弱独立判断。"
    },
    {
      func: "转折与让步",
      level: "加分",
      en: "{{Online learning}} may be {{convenient}}, but it is not without {{its costs}}.",
      cn: "在线学习也许方便，但并非没有代价。",
      note: "may be... but it is not without... 先让后转；not without 是双重否定，语气比 but has problems 稳。",
      example: "Online learning may be convenient, but it is not without its costs.",
      exampleCn: "在线学习也许方便，但并非没有代价。"
    },
    {
      func: "观点与对比",
      level: "加分",
      en: "What makes {{the issue}} particularly difficult is not {{a lack of tools}} but {{a lack of judgment}}.",
      cn: "这个问题之所以特别难，不是因为缺少工具，而是因为缺少判断。",
      note: "What makes... is not A but B 是强调结构；A、B 词性尽量一致。",
      example: "What makes the issue particularly difficult is not a lack of tools but a lack of judgment.",
      exampleCn: "这个问题之所以特别难，不是因为缺少工具，而是因为缺少判断。"
    },
    {
      func: "观点与对比",
      level: "加分",
      en: "{{Workplace change}} is less a matter of {{technology}} than of {{how people use it}}.",
      cn: "职场变化与其说是技术问题，不如说是人们如何使用技术的问题。",
      note: "less a matter of A than of B = 与其说 A 不如说 B；than 后的 of 不能省。",
      example: "Workplace change is less a matter of technology than of how people use it.",
      exampleCn: "职场变化与其说是技术问题，不如说是人们如何使用技术的问题。"
    },
    {
      func: "条件与例外",
      level: "加分",
      en: "Only when {{education}} is paired with {{practice}} can {{students}} turn knowledge into ability.",
      cn: "只有当教育与实践结合，学生才能把知识变成能力。",
      note: "Only when 放句首，主句用倒装 can + 主语；这是六级写作的加分结构。",
      example: "Only when education is paired with practice can students turn knowledge into ability.",
      exampleCn: "只有当教育与实践结合，学生才能把知识变成能力。"
    },
    {
      func: "条件与例外",
      level: "加分",
      en: "There is little point in {{setting rules}} unless {{they are enforced}}.",
      cn: "除非规则被执行，否则制定规则意义不大。",
      note: "There is little point in doing... unless...；比 it is useless to 更稳，也更像议论文。",
      example: "There is little point in setting rules unless they are enforced.",
      exampleCn: "除非规则被执行，否则制定规则意义不大。"
    },
    {
      func: "递进与补充",
      level: "加分",
      en: "Not least because {{the job market is changing}}, {{students}} need {{portable skills}}.",
      cn: "尤其是因为就业市场在变化，学生需要可迁移技能。",
      note: "not least because = 尤其因为；放在句首时后面接完整从句。",
      example: "Not least because the job market is changing, students need portable skills.",
      exampleCn: "尤其是因为就业市场在变化，学生需要可迁移技能。"
    },
    {
      func: "指代与解释",
      level: "加分",
      en: "A case in point is {{the student who can cite sources but cannot evaluate them}}, which {{shows why digital literacy matters}}.",
      cn: "一个典型例子是能引用来源却不会评估的学生，这说明数字素养为何重要。",
      note: "A case in point is... 引出例子；which 指代整个例子，用回扣论点。",
      example: "A case in point is the student who can cite sources but cannot evaluate them, which shows why digital literacy matters.",
      exampleCn: "一个典型例子是能引用来源却不会评估的学生，这说明数字素养为何重要。"
    },
    {
      func: "开头",
      en: "There is a growing consensus that {{AI literacy}} plays an increasingly vital role in {{our daily life}}.",
      cn: "越来越多人认同，AI 素养在我们的日常生活中扮演着日益重要的角色。",
      note: "consensus 后接 that 从句；play a role in 的 in 不能省。手写原句是 our daily life，不要写成 daily lives。",
      example: "There is a growing consensus that AI literacy plays an increasingly vital role in our daily life.",
      exampleCn: "越来越多人认同，AI 素养在我们的日常生活中扮演着日益重要的角色。",
      src: "手写笔记 · 图1"
    },
    {
      func: "开头",
      en: "{{The misuse of AI in writing}} has attracted increasingly widespread attention.",
      cn: "AI 在写作中的滥用已引起日益广泛的关注。",
      note: "attract attention 是固定搭配；increasingly widespread 修饰 attention，比 more and more 更正式。",
      example: "The misuse of AI in writing has attracted increasingly widespread attention.",
      exampleCn: "AI 在写作中的滥用已引起日益广泛的关注。",
      src: "手写笔记 · 图1"
    },
    {
      func: "观点",
      en: "{{This issue}} can be illustrated from three main aspects.",
      cn: "这个问题可以从三个主要方面来阐明。",
      note: "后面必须真的给出三条；illustrate from 是「从……方面阐明」，不要写成 illustrate by。",
      example: "This issue can be illustrated from three main aspects.",
      exampleCn: "这个问题可以从三个主要方面来阐明。",
      src: "手写笔记 · 图1"
    },
    {
      func: "观点",
      en: "What matters most is {{not how fast we finish, but how well we understand}}.",
      cn: "最重要的是不在于我们完成得多快，而在于我们理解得多透。",
      note: "What matters most is 后接名词性成分；not...but... 两侧结构要对称。",
      example: "What matters most is not how fast we finish, but how well we understand.",
      exampleCn: "最重要的是不在于我们完成得多快，而在于我们理解得多透。",
      src: "手写笔记 · 图1"
    },
    {
      func: "论证",
      en: "{{AI}}, serving as {{a capable assistant}}, enables {{students to verify sources instead of accepting answers}}.",
      cn: "AI 作为得力助手，让学生能够核实来源而不是直接接受答案。",
      note: "serving as 是分词作状语，逻辑主语必须与主句主语一致——主语是 AI，就不能写成「学生 serving as」。",
      example: "AI, serving as a capable assistant, enables students to verify sources instead of accepting answers.",
      exampleCn: "AI 作为得力助手，让学生能够核实来源而不是直接接受答案。",
      src: "手写笔记 · 图1"
    },
    {
      func: "观点与对比",
      en: "{{AI can polish a draft}}, while {{it cannot replace the thinking behind it}}.",
      cn: "AI 能润色初稿，却替代不了初稿背后的思考。",
      note: "这里的 while 表对比而非时间；两侧主语不同才能形成对照，逗号不能省。",
      example: "AI can polish a draft, while it cannot replace the thinking behind it.",
      exampleCn: "AI 能润色初稿，却替代不了初稿背后的思考。",
      src: "手写笔记 · 图1"
    },
    {
      func: "结尾",
      level: "加分",
      en: "Only by {{closely aligning one's personal destiny with national development}} can {{an individual fulfil the value of life}}.",
      cn: "只有把个人命运与国家发展紧密相连，一个人才能实现生命的价值。",
      note: "Only by + 动名词置于句首必须倒装（can 提前）；align A with B 是固定搭配；fulfil 是英式拼写，美式写 fulfill。",
      example: "Only by closely aligning one's personal destiny with national development can an individual fulfil the value of life.",
      exampleCn: "只有把个人命运与国家发展紧密相连，一个人才能实现生命的价值。",
      src: "手写笔记 · 图1"
    },
    {
      func: "结尾",
      level: "加分",
      en: "Each generation has its own {{Long March}}.",
      cn: "每一代人都有自己的长征。",
      note: "化用长征意象，适合结尾升华；前面最好有具体人物或行动支撑，否则会显得空喊。",
      example: "Each generation has its own Long March, and ours begins with the skills we choose to master.",
      exampleCn: "每一代人都有自己的长征，而我们的长征始于我们选择掌握的那些本领。",
      src: "手写笔记 · 图1"
    },
    {
      func: "论证",
      level: "加分",
      en: "{{Reading every day}} is of real help in {{building a broad vocabulary}}.",
      cn: "每天阅读对积累词汇确实有帮助。",
      note: "be of + 抽象名词（help / use / value / importance）等于 be + 形容词；后面接动作固定用 in doing。",
      example: "Reading every day is of real help in building a broad vocabulary.",
      exampleCn: "每天阅读对积累词汇确实有帮助。",
      src: "手写笔记 · 课堂补充"
    },
    {
      func: "论证",
      level: "加分",
      en: "Such a policy is of great value to {{campus life}}.",
      cn: "这样的政策对校园生活很有价值。",
      note: "接对象用 to + 名词；想接动作就换回 in doing，不要写成 to improve。",
      example: "Such a policy is of great value to campus life.",
      exampleCn: "这样的政策对校园生活很有价值。",
      src: "手写笔记 · 课堂补充"
    },
    {
      func: "观点与对比",
      en: "{{Online courses}} widen access, while {{campus life}} builds habits a screen cannot.",
      cn: "网课拓宽了机会，而校园生活培养的却是屏幕给不了的习惯。",
      note: "while 这里是“而”，表对比，不是“尽管”；前后都用一般现在时最稳。",
      example: "Online courses widen access, while campus life builds habits a screen cannot.",
      exampleCn: "网课拓宽了机会，而校园生活培养的却是屏幕给不了的习惯。",
      src: "手写笔记 · 课堂补充"
    },
    {
      func: "结尾",
      en: "Green transition is a long-term endeavour that needs steady effort, not one-off gestures.",
      cn: "绿色转型是一项长期努力，需要持续投入，而不是一次性的姿态。",
      note: "endeavour（英式）/ endeavor（美式）是可数名词，泛指一项努力前面加 a；笔记里的 the 只用于特指前文提过的那件事。",
      example: "Green transition is a long-term endeavour that needs steady effort, not one-off gestures.",
      exampleCn: "绿色转型是一项长期努力，需要持续投入，而不是一次性的姿态。",
      src: "手写笔记 · 课堂补充"
    }
  ],

  connectors: [
    {
      func: "转折与让步",
      hint: "先承认，再转折；一段里最多用两个。",
      items: [
        { en: "regardless of", cn: "不管；不顾" },
        { en: "despite that", cn: "尽管如此" },
        { en: "in spite of that", cn: "尽管如此" },
        { en: "whereas", cn: "然而（对比两句）" },
        { en: "while", cn: "而（对比两句，非“尽管”）" },
        { en: "nevertheless", cn: "然而" },
        { en: "on the contrary", cn: "相反" },
        { en: "by contrast", cn: "相比之下" },
        { en: "conversely", cn: "反之" },
        { en: "in contrast to", cn: "与……相比" },
        { en: "in comparison", cn: "相比较而言" },
        { en: "admittedly", cn: "诚然" },
        { en: "rather", cn: "更确切地说" }
      ]
    },
    {
      func: "因果与结果",
      hint: "原因、结果分开写，不要让一个 therefore 连三句。",
      items: [
        { en: "due to", cn: "由于（接名词）" },
        { en: "owing to", cn: "由于（接名词）" },
        { en: "on account of", cn: "由于（接名词）" },
        { en: "in view of", cn: "鉴于" },
        { en: "for such a reason", cn: "由于这样的原因" },
        { en: "as a result", cn: "结果" },
        { en: "as a consequence", cn: "因此" },
        { en: "consequently", cn: "因此" },
        { en: "therefore", cn: "因此" },
        { en: "hence", cn: "因此" },
        { en: "thus", cn: "因而" },
        { en: "inevitably", cn: "不可避免地" }
      ]
    },
    {
      func: "递进与补充",
      hint: "第二、第三个论点前用；不要每个论点都加 moreover。",
      items: [
        { en: "first and foremost", cn: "首先" },
        { en: "moreover", cn: "而且" },
        { en: "furthermore", cn: "此外" },
        { en: "what's more", cn: "更重要的是" },
        { en: "in addition", cn: "此外" },
        { en: "besides", cn: "此外" },
        { en: "above all", cn: "最重要的是" },
        { en: "likewise", cn: "同样地" },
        { en: "similarly", cn: "类似地" },
        { en: "in the meantime", cn: "与此同时" },
        { en: "meanwhile", cn: "与此同时" },
        { en: "of equal importance", cn: "同样重要的是" },
        { en: "in equal measure", cn: "在同等程度上" }
      ]
    },
    {
      func: "顺序与时间",
      hint: "写过程、变化、个人经历时用，别用来凑字数。",
      items: [
        { en: "initially", cn: "起初" },
        { en: "to begin with", cn: "首先" },
        { en: "to start with", cn: "首先" },
        { en: "first of all", cn: "首先" },
        { en: "subsequently", cn: "随后" },
        { en: "afterwards", cn: "之后" },
        { en: "after that", cn: "在那之后" },
        { en: "ultimately", cn: "最终" },
        { en: "eventually", cn: "最终" },
        { en: "from then on", cn: "从那时起" },
        { en: "over time", cn: "随着时间推移" },
        { en: "last but not least", cn: "最后但同样重要的是" }
      ]
    },
    {
      func: "总结与收束",
      hint: "结尾段用一个就够；后面要回到题目，不要引入新观点。",
      items: [
        { en: "in conclusion", cn: "总之" },
        { en: "in short", cn: "简言之" },
        { en: "in brief", cn: "简言之" },
        { en: "in a word", cn: "总之" },
        { en: "to sum up", cn: "总而言之" },
        { en: "in summary", cn: "总结来说" },
        { en: "to conclude", cn: "最后" },
        { en: "all in all", cn: "总的来说" }
      ]
    },
    {
      func: "条件与例外",
      hint: "这些词能补全逻辑，但别为了“高级”硬塞。",
      items: [
        { en: "otherwise", cn: "否则" },
        { en: "or else", cn: "否则" },
        { en: "in any case", cn: "无论如何" },
        { en: "aside from", cn: "除……之外（还/都）" },
        { en: "other than", cn: "除了" },
        { en: "more than", cn: "不仅仅是" },
        { en: "in terms of", cn: "在……方面" }
      ]
    },
    {
      func: "指代与解释",
      hint: "回指前文、换一种说法，避免重复原句。",
      items: [
        { en: "the former / the latter", cn: "前者 / 后者" },
        { en: "that is to say", cn: "也就是说" },
        { en: "in other words", cn: "换句话说" },
        { en: "namely", cn: "即；也就是" },
        { en: "as for", cn: "至于" },
        { en: "as to", cn: "关于" },
        { en: "as far as", cn: "就……而言" },
        { en: "or rather", cn: "更确切地说" }
      ]
    },
    {
      func: "转述与立场",
      hint: "转述别人观点时，用这些词把“谁说”交代清楚。",
      items: [
        { en: "some claim that", cn: "有人声称" },
        { en: "critics suppose that", cn: "批评者推测" },
        { en: "I take the view that", cn: "我认为（比 take the attitude that 自然）" },
        { en: "it is widely shared that", cn: "人们普遍认为" },
        { en: "it is widely accepted that", cn: "人们普遍接受" }
      ]
    },
    {
      func: "观点与对比",
      hint: "开头表明立场，或引出双方观点。",
      items: [
        { en: "as far as I'm concerned", cn: "就我而言" },
        { en: "from my point of view", cn: "在我看来" },
        { en: "in my opinion", cn: "我认为" },
        { en: "it is universally acknowledged that", cn: "人们普遍认为" },
        { en: "it is widely accepted that", cn: "人们普遍接受" },
        { en: "people's views on ... vary from person to person", cn: "人们对……的看法因人而异" },
        { en: "some hold that ...; however, others believe that ...", cn: "一些人认为……；然而另一些人认为……" }
      ]
    }
  ],

  paragraphs: [
    {
      title: "终身学习：从背景写到收束",
      use: "教育、职业、AI 冲击",
      parts: [
        {
          role: "背景",
          en: "In today's rapidly evolving world, technological advancements and economic shifts are reshaping entire industries at an unprecedented pace.",
          cn: "在当今快速变化的世界里，技术进步和经济转型正以前所未有的速度重塑整个行业。"
        },
        {
          role: "双观点",
          en: "While some people believe that a degree is enough to secure a career, others hold the firm belief that learning must continue long after graduation.",
          cn: "有人认为一个学位足以保障职业，另一些人则坚信毕业后仍需长期学习。"
        },
        {
          role: "立场",
          en: "From my point of view, continuous learning is not a luxury but a necessity.",
          cn: "在我看来，持续学习不是奢侈品，而是必需品。"
        },
        {
          role: "论证",
          en: "It equips us with the skills to adapt, and by continually updating our expertise, we remain competitive and resilient.",
          cn: "它赋予我们适应变化的技能；通过不断更新专业知识，我们保持竞争力和韧性。"
        },
        {
          role: "让步",
          en: "Admittedly, not every course will pay off immediately.",
          cn: "诚然，并非每门课程都能立刻带来回报。"
        },
        {
          role: "收束",
          en: "In conclusion, learning enriches us both professionally and personally, ensuring that we never stop growing in an ever-changing world.",
          cn: "总之，学习在职业和个人层面都丰富了我们，确保我们在不断变化的世界里永不停止成长。"
        }
      ],
      takeaway: "这一段可以直接当“终身学习”题的骨架：背景一句、双方观点一句、立场一句、论证两句、让步一句、收束一句。"
    },
    {
      title: "AI 与就业：双观点怎么落到具体人",
      use: "科技、就业、政策",
      parts: [
        {
          role: "背景",
          en: "Artificial intelligence has moved from the laboratory into the workplace, changing not only how tasks are done but who does them.",
          cn: "人工智能已从实验室走进职场，改变的不仅是任务如何完成，还有由谁完成。"
        },
        {
          role: "双观点",
          en: "While some people believe that automation will destroy more jobs than it creates, others argue that it will free workers for more meaningful work.",
          cn: "有人认为自动化摧毁的岗位会多于创造的岗位，另一些人则认为它会把劳动者解放出来，去做更有意义的工作。"
        },
        {
          role: "立场",
          en: "From my point of view, the outcome depends less on the technology itself than on how its benefits are shared.",
          cn: "在我看来，结果与其说取决于技术本身，不如说取决于收益如何分配。"
        },
        {
          role: "论证",
          en: "A warehouse worker whose job is automated may not have the time or money to retrain; without support, the transition becomes a crisis rather than an opportunity.",
          cn: "岗位被自动化的仓库工人可能没有时间或金钱再培训；没有支持，转型就会变成危机而不是机会。"
        },
        {
          role: "让步",
          en: "Admittedly, new roles will emerge, but they will demand skills that many workers do not yet have.",
          cn: "诚然，新岗位会出现，但它们要求的技能许多劳动者还不具备。"
        },
        {
          role: "收束",
          en: "The task, therefore, is not to slow innovation down but to build a bridge that more people can cross.",
          cn: "因此，任务不是放慢创新，而是搭一座更多人能走过的桥。"
        }
      ],
      takeaway: "双观点题不要只写“有利有弊”。用“取决于……”把立场往前推一步，再用一个具体劳动者撑住论证。"
    },
    {
      title: "韧性：把抽象品质写成可训练的能力",
      use: "成长、心理健康、教育",
      parts: [
        {
          role: "背景",
          en: "For many students, the pressure to succeed begins long before the exam.",
          cn: "对许多学生来说，成功的压力远在考试之前就开始了。"
        },
        {
          role: "问题",
          en: "When every result is treated as a verdict on their worth, a single failure can feel permanent.",
          cn: "当每个结果都被当作对自身价值的判决，一次失败就会显得永远无法翻篇。"
        },
        {
          role: "论点",
          en: "Resilience is not the absence of doubt; it is the ability to keep acting while doubt is present.",
          cn: "韧性不是没有怀疑，而是在怀疑仍在时继续行动的能力。"
        },
        {
          role: "例证",
          en: "A student who fails a mock exam can either abandon the subject or use the errors as a map.",
          cn: "一次模考失败的学生，要么放弃这门课，要么把错误当作地图。"
        },
        {
          role: "收束",
          en: "The second response is not optimism; it is a skill that can be taught, practised, and strengthened.",
          cn: "第二种反应不是乐观，而是一种可以教授、练习和强化的技能。"
        }
      ],
      takeaway: "成长类题目少喊“要坚持”。把韧性定义成可训练的能力，再给一个学生面对模考的具体场景。"
    }
  ],

  proverbs: [
    {
      id: "p-time-past",
      en: "Time past cannot be called back again.",
      cn: "逝去的时间无法召回。",
      use: "珍惜时间",
      kind: "谚语",
      source: "英语谚语",
      note: "也可以写 Lost time is never found again."
    },
    {
      id: "p-reading-exercise",
      en: "Reading is to the mind what exercise is to the body.",
      cn: "阅读之于心灵，犹如运动之于身体。",
      use: "阅读、学习",
      kind: "名言",
      source: "常被引用",
      note: "A is to B what C is to D 是高频比喻结构。"
    },
    {
      id: "p-practice",
      en: "Practice makes perfect.",
      cn: "熟能生巧。",
      use: "练习、技能",
      kind: "谚语",
      source: "英语谚语",
      note: "适合放在例证后一句，不适合当整段论点。"
    },
    {
      id: "p-all-time",
      en: "All time is no time when it's past.",
      cn: "过去的时间，就不再属于你。",
      use: "珍惜当下",
      kind: "谚语",
      source: "英语谚语",
      note: "意思接近“时不再来”；语气较书面。"
    },
    {
      id: "p-aim-compass",
      en: "Living without an aim is like sailing without a compass.",
      cn: "没有目标的生活，就像没有罗盘的航行。",
      use: "目标、方向",
      kind: "名言",
      source: "常被引用",
      note: "aim 可换成 purpose；比喻结构 like doing。"
    },
    {
      id: "p-no-pains",
      en: "No pains, no gains.",
      cn: "不劳无获。",
      use: "努力、成长",
      kind: "谚语",
      source: "英语谚语",
      note: "短，适合结尾；不适合单独撑一段。"
    },
    {
      id: "p-books-great",
      en: "Those who apply themselves to their books will succeed in time.",
      cn: "潜心读书的人终会有所成就。",
      use: "学习、坚持",
      kind: "谚语",
      source: "笔记原句改写",
      note: "笔记原写 great men by and by；这里改成更自然、无性别偏向的表达。"
    },
    {
      id: "p-longest-day",
      en: "The longest day has an end.",
      cn: "最长的一天也有尽头。",
      use: "困难、坚持",
      kind: "谚语",
      source: "英语谚语",
      note: "适合安慰式结尾：再难的日子也会过去。"
    },
    {
      id: "p-pursue-object",
      en: "Pursue your object, be it what it will, steadily and indefatigably.",
      cn: "追求你的目标，无论它是什么，都要坚定而不倦。",
      use: "目标、毅力",
      kind: "名言",
      source: "常被引用",
      note: "be it what it will 是让步倒装；indefatigably = 不知疲倦地。"
    },
    {
      id: "p-no-island",
      en: "No one is an isolated island in the world.",
      cn: "没有人是一座孤岛。",
      use: "合作、社会连接",
      kind: "名言",
      source: "常被引用，原句 No man is an island",
      note: "原句来自 John Donne；这里用无性别版本。"
    },
    {
      id: "p-distance-horse",
      en: "Distance tests a horse's strength, and time reveals a person's integrity.",
      cn: "路遥知马力，日久见人心。",
      use: "时间、品格",
      kind: "谚语",
      source: "中国谚语英译",
      note: "integrity 比 character 更强调品格的正直。"
    },
    {
      id: "p-actions",
      en: "Actions speak louder than words.",
      cn: "行动胜于言辞。",
      use: "行动、责任",
      kind: "谚语",
      source: "英语谚语",
      note: "适合反驳“只会喊口号”的写法。"
    },
    {
      id: "p-coin",
      en: "Every coin has two sides.",
      cn: "凡事都有两面。",
      use: "双观点、利弊",
      kind: "谚语",
      source: "英语谚语",
      note: "太常见；用了要马上接具体两面，否则显得空。"
    },
    {
      id: "p-learning-overnight",
      en: "Learning cannot be accomplished overnight.",
      cn: "学习非一日之功。",
      use: "学习、耐心",
      kind: "名言",
      source: "常被引用",
      note: "accomplish 比 finish 正式；overnight 作副词。"
    },
    {
      id: "p-reality",
      en: "Reality speaks louder than eloquence.",
      cn: "事实胜于雄辩。",
      use: "证据、行动",
      kind: "谚语",
      source: "谚语改写",
      note: "注意第三人称单数：Reality speaks。"
    }
  ],

  corrections: [
    {
      wrong: "This habit is of help to improve your writing.",
      right: "This habit is of help in improving your writing.",
      why: "be of help 后接 in doing；to 在这里不是不定式，不能跟动词原形。"
    },
    {
      wrong: "It is the first step forward making progress.",
      right: "It is the first step to making progress.",
      why: "the first step to 里的 to 是介词，接名词或动名词；笔记上写的 forward 是笔误。"
    },
    {
      wrong: "It is a long-term work.",
      right: "It is a long-term endeavour.",
      why: "work 表“工作”时不可数，前面不能加 a；endeavour 是可数名词。"
    },
    {
      wrong: "It is not a luxury, but a necessity.",
      right: "It is not a luxury but a necessity.",
      why: "not A but B 是成对结构，中间一般不加逗号。"
    },
    {
      wrong: "It goes with saying that ...",
      right: "It goes without saying that ...",
      why: "固定搭配少写了 without。"
    },
    {
      wrong: "As for as I'm concerned, ...",
      right: "As far as I'm concerned, ...",
      why: "as far as 是“就……而言”；for 是笔误。"
    },
    {
      wrong: "adopt to the changing world",
      right: "adapt to the changing world",
      why: "adapt 是适应；adopt 是采纳。"
    },
    {
      wrong: "Reality speak louder than eloquence.",
      right: "Reality speaks louder than eloquence.",
      why: "第三人称单数要加 -s。"
    },
    {
      wrong: "in the spite of that",
      right: "in spite of that",
      why: "in spite of 前不加 the。"
    },
    {
      wrong: "reckless of",
      right: "regardless of",
      why: "regardless of = 不管；reckless 是“鲁莽的”。"
    },
    {
      wrong: "resonates deeply in today's society",
      right: "resonates with people in today's society",
      why: "resonate 通常接 with sb；接社会时不如接人自然。"
    },
    {
      wrong: "improve comprehensive quality",
      right: "develop all-round abilities",
      why: "前者是中式搭配；英语里更自然说 develop all-round abilities。"
    },
    {
      wrong: "lack the awareness of",
      right: "lack awareness of",
      why: "awareness 在这里不可数，通常不加 the。"
    },
    {
      wrong: "in the east of China / to the east of China / on the east of China 混用",
      right: "内部用 in，外部用 to，接壤用 on",
      why: "Shanghai is in the east of China; Japan is to the east of China; Mongolia is on the north of China."
    }
  ],

  letters: {
    intro: "书信/应用文先看对象，再决定称呼和语气。三段最稳：说明来意、给出理由或建议、礼貌收尾。",
    structure: [
      { step: "称呼", text: "知道姓名用 Dear Mr./Ms. + 姓；不知道姓名用 Dear Manager / To whom it may concern；群发用 Dear all。" },
      { step: "开头", text: "第一句直接说明写信目的：I am writing to ...。不要先寒暄三行。" },
      { step: "正文", text: "一段一个目的。建议信给理由和方案；申请信给条件；投诉信给事实和诉求。" },
      { step: "结尾", text: "表达感谢或期待回复；需要对方联系时，给一句联系方式。" },
      { step: "署名", text: "正式：Yours sincerely,（知道姓名）/ Yours faithfully,（不知道姓名）；半正式：Best regards," }
    ],
    formulas: [
      {
        group: "称呼",
        items: [
          { en: "Dear Mr. Wang,", cn: "尊敬的王先生：" },
          { en: "Dear Manager,", cn: "尊敬的经理：" },
          { en: "To whom it may concern,", cn: "敬启者：" },
          { en: "Dear all,", cn: "各位：" }
        ]
      },
      {
        group: "开头",
        items: [
          { en: "I am writing to express my concern about ...", cn: "我写信是想表达对……的担忧。" },
          { en: "I am writing to apply for ...", cn: "我写信是想申请……。" },
          { en: "I am writing to invite you to ...", cn: "我写信是想邀请您……。" },
          { en: "I am delighted to ...", cn: "我很高兴……。" }
        ]
      },
      {
        group: "自我介绍",
        items: [
          { en: "I am Li Ming, a sophomore majoring in English, who ...", cn: "我是李明，英语专业大二学生，……。" },
          { en: "As a regular user of the library, I have noticed that ...", cn: "作为图书馆的常客，我注意到……。" }
        ]
      },
      {
        group: "结尾",
        items: [
          { en: "If you require any further information, feel free to contact me.", cn: "如需更多信息，请随时联系我。" },
          { en: "Should you need any further information, please do not hesitate to contact me.", cn: "如需更多信息，请不必犹豫，随时联系我。" },
          { en: "I am looking forward to your early reply.", cn: "期待您的早日回复。" },
          { en: "Thank you for your time and consideration.", cn: "感谢您的时间与考虑。" }
        ]
      },
      {
        group: "署名",
        items: [
          { en: "Yours sincerely,", cn: "您诚挚的（知道收信人姓名）" },
          { en: "Yours faithfully,", cn: "您忠实的（不知道收信人姓名）" },
          { en: "Best regards,", cn: "此致敬礼（半正式）" }
        ]
      }
    ],
    scenarios: [
      {
        title: "建议信",
        purpose: "对一个现象或安排提出改进建议。",
        opening: "I am writing to suggest that ...",
        body: "先给一个具体问题，再给一个可执行方案；不要只写 should pay attention。",
        closing: "I would be grateful if you could consider this proposal."
      },
      {
        title: "申请信",
        purpose: "申请课程、岗位、奖学金或志愿活动。",
        opening: "I am writing to apply for ...",
        body: "用两句话证明你匹配：相关经历 + 可迁移能力；不要空写 I am hard-working。",
        closing: "I would appreciate the opportunity to discuss my application further."
      },
      {
        title: "邀请信",
        purpose: "邀请某人参加活动、讲座或比赛。",
        opening: "I am writing to invite you to ...",
        body: "写清时间、地点、活动内容和对方为何适合；信息要具体。",
        closing: "I hope you can join us, and I look forward to your reply."
      },
      {
        title: "感谢信",
        purpose: "感谢帮助、接待或指导。",
        opening: "I am writing to express my sincere gratitude for ...",
        body: "写清对方做了什么、对你产生了什么具体影响；不要只写 thank you very much。",
        closing: "Your help means a great deal to me, and I hope to return the favor someday."
      },
      {
        title: "道歉信",
        purpose: "为迟到、失约、损坏物品等道歉。",
        opening: "I am writing to apologize for ...",
        body: "承认事实、解释原因、提出补救；解释不是找借口。",
        closing: "I am sorry for any inconvenience I have caused, and I will make sure it does not happen again."
      },
      {
        title: "投诉信",
        purpose: "对服务、产品或安排提出投诉。",
        opening: "I am writing to complain about ...",
        body: "按时间顺序写事实，再写造成的影响，最后提出明确诉求。",
        closing: "I would appreciate a prompt response and a reasonable solution."
      }
    ],
    sample: {
      title: "A Letter to the Library Director",
      label: "原创示范 · 建议信",
      prompt: "考试周图书馆座位紧张，写一封信给图书馆馆长，建议延长开放时间。",
      paragraphs: [
        {
          label: "称呼 + 来意",
          en: "Dear Director, I am writing to suggest extending the library's opening hours during the exam period.",
          note: "第一句直接说明写信目的；suggest doing 后接动名词。"
        },
        {
          label: "问题 + 理由",
          en: "As a regular user of the library, I have noticed that seats are fully occupied by 8 a.m. during exam weeks. Many students who live in crowded dormitories have no quiet place to study, and closing at 10 p.m. forces them to leave just when they have settled into a rhythm.",
          note: "用具体时间、具体人群说明问题；比“座位不够”有画面。"
        },
        {
          label: "方案",
          en: "I would therefore suggest a two-week trial: keep the reading rooms open until midnight and reserve one floor for silent study. This would require extra staff, but student volunteers could help with basic supervision.",
          note: "建议要可执行：时间、范围、人力来源；同时承认成本。"
        },
        {
          label: "收尾",
          en: "I would be grateful if you could consider this proposal. If you require any further information, feel free to contact me. Yours sincerely, Li Ming",
          note: "礼貌收尾 + 联系方式；署名与称呼对应。"
        }
      ],
      takeaways: [
        "书信第一句就说明目的，不要先写 How are you。",
        "建议信至少包含：一个问题、一个方案、一个成本或顾虑。",
        "结尾用 I would be grateful if ...，比 Please do ... 更礼貌。"
      ]
    }
  }
};
