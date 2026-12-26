/* 六级冲刺台 · 600 分精讲词
   释义与音标参考 Cambridge Dictionary / Oxford Learner's Dictionaries 核对；
   例句为原创；真题题目标注公开考试回忆来源，题干为整理版。 */
window.CET6_WORDS = [
  {
    id: "advocate",
    word: "advocate",
    phonetic: {
      uk: "/ˈæd.və.keɪt/ (v.) · /ˈæd.və.kət/ (n.)",
      us: "/ˈæd.və.keɪt/ (v.) · /ˈæd.və.kət/ (n.)"
    },
    pos: "v. & n.",
    senses: [
      { pos: "v.", cn: "提倡，主张；为……发声", en: "to publicly support or recommend a particular cause or policy" },
      { pos: "n.", cn: "拥护者，倡导者；（苏格兰）辩护律师", en: "a person who publicly supports a cause; a lawyer who defends someone in court" }
    ],
    nuance: "比 support 更正式，强调公开、持续地为某项主张发声；后面接名词或动名词，不直接接 that 从句（用 argue that）。写作中用来提出主张，比 I think 更有立场。",
    examples: [
      { en: "Many educators advocate a more flexible approach to assessment rather than a single high-stakes exam.", cn: "许多教育工作者主张采用更灵活的评估方式，而不是一考定音。", type: "original" },
      { en: "She has long been an advocate of lifelong learning, arguing that a degree is only the beginning.", cn: "她长期倡导终身学习，认为拿到学位只是开始。", type: "original" }
    ],
    collocations: [
      { en: "advocate for reform", cn: "倡导改革" },
      { en: "a strong advocate of ...", cn: "……的坚定拥护者" },
      { en: "publicly advocate", cn: "公开主张" }
    ],
    confusables: [
      { word: "avocate", note: "拼写错误；正确拼写是 advocate，中间是 -voc-（声音），不是 -vo-。" },
      { word: "advocate / support", note: "advocate 更正式、更公开；support 可以指实际支持、资金支持，也可以只是态度上支持。" }
    ],
    family: [
      { word: "advocacy", pos: "n.", cn: "倡导，拥护" },
      { word: "advocate", pos: "n.", cn: "倡导者" }
    ],
    mnemonic: "ad-（向）+ voc（声音）+ -ate：为某件事发声 → 提倡。",
    topics: ["education", "society", "policy"],
    tags: ["写作高频", "主张", "正式"],
    exam: "CET-6 高频；写作中用于提出主张或建议，比 support 更有立场。",
    writing: [
      {
        promptId: "w2025-12-3",
        use: "开头段提出“大学生应主动为挑战做准备”的中心论点。",
        sentence: "I would advocate a proactive approach: students should prepare for challenges before they graduate, rather than wait until pressure mounts.",
        note: "advocate 后接名词或动名词；这里用冒号引出具体主张，适合 600 分作文的开头。"
      },
      {
        promptId: "w2024-06-2",
        use: "主体段论证社会实践的价值，同时回应反方。",
        sentence: "Those who advocate social practice do not dismiss classroom learning; they simply believe that knowledge becomes meaningful when tested in the real world.",
        note: "Those who advocate... 是写作中常用的“让步 + 主张”句式。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "alleviate",
    word: "alleviate",
    phonetic: { uk: "/əˈliː.vi.eɪt/", us: "/əˈliː.vi.eɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "减轻，缓解（痛苦、压力、贫困等）", en: "to make pain, suffering, or a problem less severe" }
    ],
    nuance: "及物动词，宾语通常是 pain, pressure, poverty, stress, congestion 这类负面事物。比 reduce 更强调“减轻痛苦/负担”，比 relieve 更正式。不能说 alleviate happy。",
    examples: [
      { en: "The new policy is intended to alleviate the financial burden on low-income families.", cn: "新政策旨在减轻低收入家庭的经济负担。", type: "original" },
      { en: "Small changes in daily routines can alleviate stress without requiring a complete lifestyle overhaul.", cn: "日常习惯的小改变就能缓解压力，不必彻底改变生活方式。", type: "original" }
    ],
    collocations: [
      { en: "alleviate pressure / stress", cn: "缓解压力" },
      { en: "alleviate poverty", cn: "减轻贫困" },
      { en: "alleviate the burden", cn: "减轻负担" }
    ],
    confusables: [
      { word: "alleviate / elevate", note: "elevate = 提升、升高；alleviate = 减轻。拼写只差一个字母，意思几乎相反。" },
      { word: "alleviate / relieve", note: "relieve 更常用、更口语；alleviate 更正式，常见于政策、医学、社会问题语境。" }
    ],
    family: [
      { word: "alleviation", pos: "n.", cn: "缓解，减轻" },
      { word: "alleviating", pos: "adj.", cn: "缓解性的" }
    ],
    mnemonic: "al- + lev（轻）+ -iate：使变轻 → 减轻。",
    topics: ["society", "health", "policy"],
    tags: ["写作替换", "社会问题"],
    exam: "社会问题、政策建议类作文常用；替换 reduce the pressure。",
    writing: [
      {
        promptId: "w2025-12-3",
        use: "分析竞争压力时，提出学校可以做的具体缓解措施。",
        sentence: "Universities can alleviate pressure by offering realistic deadlines and accessible counseling rather than simply telling students to be more resilient.",
        note: "alleviate 后直接跟压力/负担；rather than 形成对比，句子的批判性更强。"
      },
      {
        promptId: "w2025-12-1",
        use: "谈国家发展时，把宏大叙事落到具体民生。",
        sentence: "A shared dream is most convincing when it alleviates real hardship, not when it merely raises expectations.",
        note: "用 when 引导条件，适合在“中国梦”这类题目里避免空喊口号。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "ambiguous",
    word: "ambiguous",
    phonetic: { uk: "/æmˈbɪɡ.ju.əs/", us: "/æmˈbɪɡ.ju.əs/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "模棱两可的，含糊不清的；有多种解释的", en: "having more than one possible meaning, and therefore unclear" }
    ],
    nuance: "强调“可作多种解释”，不是单纯“不清楚”。ambiguous 是客观上存在歧义，vague 是主观上含糊。形容人闪烁其词时更常说 evasive。",
    examples: [
      { en: "The instructions were so ambiguous that half the class completed the wrong task.", cn: "说明太含糊，班上一半人做错了任务。", type: "original" },
      { en: "His answer was deliberately ambiguous, leaving both sides convinced that he supported them.", cn: "他的回答故意模棱两可，让双方都以为他支持自己。", type: "original" }
    ],
    collocations: [
      { en: "an ambiguous statement", cn: "模棱两可的说法" },
      { en: "deliberately ambiguous", cn: "故意含糊其辞" },
      { en: "ambiguous results", cn: "不明确的结果" }
    ],
    confusables: [
      { word: "ambiguous / ambivalent", note: "ambivalent = 对某事有矛盾心理（又爱又恨）；ambiguous = 语义模糊。高频混淆。" },
      { word: "ambiguous / vague", note: "ambiguous 是“有多种解释”；vague 是“信息不具体、不清楚”。" }
    ],
    family: [
      { word: "ambiguity", pos: "n.", cn: "歧义，模糊" },
      { word: "ambiguously", pos: "adv.", cn: "含糊地" }
    ],
    mnemonic: "ambi-（两者）+ agere（驱动）→ 往两边推 → 模棱两可。",
    topics: ["communication", "digital", "media"],
    tags: ["易混", "阅读", "写作"],
    exam: "阅读选项常见；写作中描述信息不清楚、立场不明确。",
    writing: [
      {
        promptId: "w2024-06-1",
        use: "说明数字素养的第一项能力：识别含糊或误导性的信息。",
        sentence: "Digital literacy begins with the ability to recognize ambiguous claims and ask what evidence would settle them.",
        note: "ambiguous claims 比 unclear information 更精确；后半句用 what 从句提出判断标准。"
      },
      {
        promptId: "w2025-06-3",
        use: "批评社交媒体上立场模糊、只求流量的表达。",
        sentence: "When public figures remain deliberately ambiguous, their followers are free to read whatever they already believe into the message.",
        note: "read something into 是高频搭配；这句话适合做社交媒体题的批判句。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "articulate",
    word: "articulate",
    phonetic: {
      uk: "adj. /ɑːˈtɪk.jə.lət/ · v. /ɑːˈtɪk.jə.leɪt/",
      us: "adj. /ɑːrˈtɪk.jə.lət/ · v. /ɑːrˈtɪk.jə.leɪt/"
    },
    pos: "adj. & v.",
    senses: [
      { pos: "adj.", cn: "善于表达的，口齿清楚的；表达清晰的", en: "able to express ideas clearly and effectively in speech" },
      { pos: "v.", cn: "清晰地表达（想法、感受）；清楚地发音", en: "to express an idea or feeling clearly, especially in words" }
    ],
    nuance: "形容词读 /-lət/，动词读 /-leɪt/。写作中 articulate an idea 比 say 更正式，强调把复杂想法讲清楚。形容人是褒义，但不要用来夸“话多”。",
    examples: [
      { en: "A good teacher can articulate complex ideas in language that beginners understand.", cn: "好老师能用初学者听得懂的话把复杂概念讲清楚。", type: "original" },
      { en: "She is articulate, but more importantly, she listens before she speaks.", cn: "她表达清晰，但更重要的是，她先听后说。", type: "original" }
    ],
    collocations: [
      { en: "articulate a vision", cn: "清晰阐述愿景" },
      { en: "articulate one's concerns", cn: "表达自己的担忧" },
      { en: "highly articulate", cn: "表达能力很强" }
    ],
    confusables: [
      { word: "articulate / article", note: "article = 文章、冠词；articulate = 清晰表达。拼写和发音都不同。" },
      { word: "articulate / enunciate", note: "enunciate 侧重“发音清楚”；articulate 更侧重“把思想表达清楚”。" }
    ],
    family: [
      { word: "articulation", pos: "n.", cn: "表达；发音" },
      { word: "articulately", pos: "adv.", cn: "清晰地" }
    ],
    mnemonic: "articul-（关节/分段）+ -ate：把想法一节一节说清楚。",
    topics: ["education", "career", "communication"],
    tags: ["写作升级", "发音易错"],
    exam: "作文中形容老师、学生或职场能力；听力中注意形容词与动词的发音差异。",
    writing: [
      {
        promptId: "w2025-12-2",
        use: "论证好老师不只是传授知识，还教学生把想法说清楚。",
        sentence: "Great teachers do more than deliver content; they help students articulate questions they did not know they had.",
        note: "do more than... 是写作中常见的递进句式；articulate questions 比 ask questions 更精确。"
      },
      {
        promptId: "w2025-06-2",
        use: "谈未来职业能力时，把“会表达”列为不可替代的软技能。",
        sentence: "As routine tasks are automated, the ability to articulate a persuasive case becomes a durable career advantage.",
        note: "articulate a case = 清晰陈述理由；durable 比 long-lasting 更书面。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "attribute",
    word: "attribute",
    phonetic: {
      uk: "v. /əˈtrɪb.juːt/ · n. /ˈæt.rɪ.bjuːt/",
      us: "v. /əˈtrɪb.juːt/ · n. /ˈæt.rə.bjuːt/"
    },
    pos: "v. & n.",
    senses: [
      { pos: "v.", cn: "把……归因于；认为是……所为", en: "to say or believe that something is the result of a particular thing or person" },
      { pos: "n.", cn: "属性，特质", en: "a quality or characteristic that someone or something has" }
    ],
    nuance: "动词重音在后，名词重音在前；attribute A to B = 把 A 归因于 B。写作中用来分析原因，比 because 更书面；注意不要写成 attribute to 缺少宾语。",
    examples: [
      { en: "It is tempting to attribute success to talent, but sustained effort usually matters more.", cn: "人们容易把成功归因于天赋，但持续努力通常更重要。", type: "original" },
      { en: "Patience is an attribute that is rarely listed on a resume but always noticed in the workplace.", cn: "耐心很少写在简历上，却是职场里总被看见的品质。", type: "original" }
    ],
    collocations: [
      { en: "attribute A to B", cn: "把 A 归因于 B" },
      { en: "a key attribute", cn: "关键特质" },
      { en: "personal attributes", cn: "个人品质" }
    ],
    confusables: [
      { word: "attribute / contribute", note: "contribute to = 促成、贡献；attribute to = 归因于。方向相反，高频混淆。" },
      { word: "attribute / ascribe", note: "ascribe 更正式、更书面，常带“主观判断”意味；attribute 更常用。" }
    ],
    family: [
      { word: "attribution", pos: "n.", cn: "归因" },
      { word: "attributable", pos: "adj.", cn: "可归因的" }
    ],
    mnemonic: "at- + tribut（给予）→ 把原因“给”到某处 → 归因。",
    topics: ["psychology", "education", "career"],
    tags: ["易混", "原因分析"],
    exam: "写作分析原因、阅读推断作者态度；注意动词和名词重音。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "在自律题里反驳“成功靠天赋”的常见归因。",
        sentence: "It is easy to attribute high achievement to innate talent, yet the students who improve fastest are usually those who track their own habits.",
        note: "It is easy to... yet... 是自然的让步转折；track habits 是具体论据。"
      },
      {
        promptId: "w2025-12-2",
        use: "谈老师影响时，把学生的变化归因于具体的教学行为。",
        sentence: "Students often attribute their confidence to a teacher who took one extra minute to explain why a mistake was worth making.",
        note: "attribute...to a teacher who... 用定语从句把“影响”具体化，避免空泛。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "compelling",
    word: "compelling",
    phonetic: { uk: "/kəmˈpel.ɪŋ/", us: "/kəmˈpel.ɪŋ/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "令人信服的；引人入胜的；不可抗拒的", en: "very convincing or interesting, so that it holds your attention" }
    ],
    nuance: "形容论据、理由、故事、画面、叙述。比 interesting 强，含“让人不得不信/不得不看”的意味。常见搭配是 compelling evidence / reason / argument / narrative。",
    examples: [
      { en: "The most compelling argument for digital literacy is not that technology is everywhere, but that misinformation is.", cn: "数字素养最有说服力的理由不是技术无处不在，而是错误信息无处不在。", type: "original" },
      { en: "Her presentation was compelling because it began with a single, concrete story.", cn: "她的展示引人入胜，因为从一个具体的故事开始。", type: "original" }
    ],
    collocations: [
      { en: "compelling evidence", cn: "令人信服的证据" },
      { en: "a compelling reason", cn: "充分的理由" },
      { en: "a compelling narrative", cn: "引人入胜的叙述" }
    ],
    confusables: [
      { word: "compelling / compulsory", note: "compulsory = 强制的、必修的；compelling = 令人信服的、引人入胜的。高频混淆。" },
      { word: "compelling / convincing", note: "convincing 更中性；compelling 语气更强，常带情感或注意力上的吸引力。" }
    ],
    family: [
      { word: "compel", pos: "v.", cn: "迫使" },
      { word: "compellingly", pos: "adv.", cn: "令人信服地" }
    ],
    mnemonic: "com- + pel（推）→ 推着你相信/看下去。",
    topics: ["argumentation", "media", "education"],
    tags: ["写作高分", "易混"],
    exam: "作文中评价论据或内容；替换 very convincing / very interesting。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "解释社交媒体为什么让人停不下来，而不是简单说“它有害”。",
        sentence: "What makes social media so compelling is not the information it offers but the uncertainty of what will appear next.",
        note: "What makes... is not... but... 是强调句式的自然变体，适合分析原因。"
      },
      {
        promptId: "w2024-12-2",
        use: "论证大学的意义在于提供探索的机会。",
        sentence: "College is compelling precisely because it lets students test several possible selves before committing to one.",
        note: "precisely because 加强因果；possible selves 是社会学/心理学常用表达。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "comprehensive",
    word: "comprehensive",
    phonetic: { uk: "/ˌkɒm.prɪˈhen.sɪv/", us: "/ˌkɑːm.prəˈhen.sɪv/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "全面的，综合的；详尽的", en: "including everything that is necessary; complete" }
    ],
    nuance: "强调“覆盖范围广、尽量完整”，不是“理解力强”。comprehensible = 可理解的。写作中常修饰 plan, review, strategy, education, reform。",
    examples: [
      { en: "A comprehensive review of the evidence should include studies that contradict the author's conclusion.", cn: "全面的证据综述应包含与作者结论相左的研究。", type: "original" },
      { en: "The university offers comprehensive support, from academic advising to mental health services.", cn: "这所大学提供从学业指导到心理健康的全面支持。", type: "original" }
    ],
    collocations: [
      { en: "a comprehensive review", cn: "全面综述" },
      { en: "comprehensive education", cn: "综合教育" },
      { en: "comprehensive reform", cn: "全面改革" }
    ],
    confusables: [
      { word: "comprehensive / comprehensible", note: "comprehensible = 能理解的；comprehensive = 全面的。高频混淆。" },
      { word: "comprehensive / exhaustive", note: "exhaustive 强调“详尽无遗、穷尽”；comprehensive 强调“覆盖广”。" }
    ],
    family: [
      { word: "comprehend", pos: "v.", cn: "理解" },
      { word: "comprehension", pos: "n.", cn: "理解力" },
      { word: "comprehensively", pos: "adv.", cn: "全面地" }
    ],
    mnemonic: "com-（全部）+ prehend（抓住）→ 全部抓住 → 全面的。",
    topics: ["education", "policy", "research"],
    tags: ["易混", "写作高频"],
    exam: "作文中形容方案、教育、改革；阅读中区分 comprehensible。",
    writing: [
      {
        promptId: "w2024-06-1",
        use: "提出数字素养不是单一技能，而是一套综合能力。",
        sentence: "Digital literacy is not a single skill but a comprehensive set of habits: evaluating sources, protecting privacy, and knowing when to log off.",
        note: "not... but... 结构清晰；冒号后给三项具体能力，避免空泛。"
      },
      {
        promptId: "w2025-06-2",
        use: "谈未来职业标准时，强调能力组合而不是单一证书。",
        sentence: "Future careers will reward a comprehensive skill set rather than a single credential.",
        note: "reward 作动词是“回报、奖励”；rather than 对比，适合 600 分作文的收束句。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "concede",
    word: "concede",
    phonetic: { uk: "/kənˈsiːd/", us: "/kənˈsiːd/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "（不情愿地）承认；让步；承认失败", en: "to admit that something is true or that you have lost, often unwillingly" }
    ],
    nuance: "写作中用于让步段：Admittedly, critics concede that... 比 admit 更正式，含“不情愿”意味。concede defeat / concede that...；不要与 conceit（自负）混淆。",
    examples: [
      { en: "Even the harshest critics concede that the reform has improved access to education.", cn: "即使最严厉的批评者也承认，这项改革改善了教育机会。", type: "original" },
      { en: "He conceded defeat only after every alternative had been exhausted.", cn: "直到所有替代方案都用尽，他才承认失败。", type: "original" }
    ],
    collocations: [
      { en: "concede defeat", cn: "承认失败" },
      { en: "concede that ...", cn: "承认……" },
      { en: "concede a point", cn: "在一点上让步" }
    ],
    confusables: [
      { word: "concede / conceit", note: "conceit = 自负；巧妙的比喻。拼写和意思都不同。" },
      { word: "concede / cede", note: "cede = 割让、放弃（领土、权利）；concede 更常用于承认或让步。" }
    ],
    family: [
      { word: "concession", pos: "n.", cn: "让步；优惠" },
      { word: "concessive", pos: "adj.", cn: "让步的（语法）" }
    ],
    mnemonic: "con- + ced（走）→ 往后退一步 → 让步。",
    topics: ["argumentation", "debate"],
    tags: ["让步段", "写作高分"],
    exam: "作文让步段的核心动词；替换 admit。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "在批评社交媒体之前，先承认它的真实好处。",
        sentence: "One must concede that social media has made it easier for marginalized voices to be heard; the problem is that volume is not the same as truth.",
        note: "One must concede that... 是成熟的让步开头；分号后转折，逻辑更紧。"
      },
      {
        promptId: "w2024-12-3",
        use: "谈目标与成功时，承认挫折的存在，但不放弃。",
        sentence: "Even the most disciplined planners must concede that setbacks are inevitable; what separates them is how quickly they adjust.",
        note: "what separates them is... 用名词从句收束，适合结尾段。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "conducive",
    word: "conducive",
    phonetic: { uk: "/kənˈdʒuː.sɪv/", us: "/kənˈduː.sɪv/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "有助于……的，促成……的（常接 to）", en: "providing the right conditions for something good to happen" }
    ],
    nuance: "固定搭配 conducive to + 名词/动名词；主语通常是环境、氛围、条件，不是人。不能单独说 very conducive，要说 conducive to learning。",
    examples: [
      { en: "A quiet environment is conducive to deep work, but it is not a substitute for clear goals.", cn: "安静环境有助于深度工作，但不能替代清晰目标。", type: "original" },
      { en: "Excessive competition is not necessarily conducive to creativity.", cn: "过度竞争未必有利于创造力。", type: "original" }
    ],
    collocations: [
      { en: "conducive to learning", cn: "有利于学习" },
      { en: "conducive to growth", cn: "有助于成长" },
      { en: "an environment conducive to ...", cn: "有利于……的环境" }
    ],
    confusables: [
      { word: "conducive / conductive", note: "conductive = 导电的、导热的；conducive = 有助于的。高频拼写混淆。" },
      { word: "conducive / beneficial", note: "beneficial 更广；conducive 强调“创造条件”，必须接 to。" }
    ],
    family: [
      { word: "conduce", pos: "v.", cn: "有助于（正式，少用）" },
      { word: "conduciveness", pos: "n.", cn: "有益性" }
    ],
    mnemonic: "con- + duc（引导）→ 引导向某个好结果 → 有助于。",
    topics: ["education", "environment", "psychology"],
    tags: ["易混", "搭配"],
    exam: "作文中形容环境、氛围、政策；固定接 to。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "说明自律不是硬扛，而是设计一个有利环境。",
        sentence: "Self-discipline is easier to sustain in an environment conducive to focused work than in one filled with constant notifications.",
        note: "conducive to focused work 作后置定语；than in one filled with... 对比结构。"
      },
      {
        promptId: "w2024-06-3",
        use: "谈自主学习时，强调课堂氛围的作用。",
        sentence: "Independent learning flourishes in classrooms where questions are welcomed, a climate conducive to intellectual risk-taking.",
        note: "a climate conducive to... 是同位语，适合在主体段增加信息密度。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "consensus",
    word: "consensus",
    phonetic: { uk: "/kənˈsen.səs/", us: "/kənˈsen.səs/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "共识，一致意见", en: "a generally accepted opinion or decision among a group of people" }
    ],
    nuance: "常见 reach / build / form a consensus；consensus on/about。写作中用来引出普遍看法，比 most people think 正式。不要写成 consensus of opinion 这种啰嗦表达。",
    examples: [
      { en: "There is a growing consensus that digital literacy should be taught alongside reading and writing.", cn: "越来越多的人认为，数字素养应与读写能力一起教授。", type: "original" },
      { en: "The committee failed to reach a consensus on how to fund the plan.", cn: "委员会未能就如何为计划拨款达成共识。", type: "original" }
    ],
    collocations: [
      { en: "reach a consensus", cn: "达成共识" },
      { en: "a growing consensus", cn: "越来越多的共识" },
      { en: "consensus on / about", cn: "关于……的共识" }
    ],
    confusables: [
      { word: "consensus / census", note: "census = 人口普查；consensus = 共识。拼写只差一个字母。" },
      { word: "consensus / consent", note: "consent = 同意、许可；consensus = 群体共识。" }
    ],
    family: [
      { word: "consensual", pos: "adj.", cn: "双方同意的" },
      { word: "consensus-based", pos: "adj.", cn: "基于共识的" }
    ],
    mnemonic: "con-（共同）+ sens（感觉）→ 共同的感觉 → 共识。",
    topics: ["society", "policy", "argumentation"],
    tags: ["写作高频", "易混"],
    exam: "作文开头引出普遍观点；阅读中注意与 census 区分。",
    writing: [
      {
        promptId: "w2025-12-1",
        use: "在“中国梦”题里，把国家目标写成社会共识而非口号。",
        sentence: "The Chinese Dream is most powerful when it functions as a consensus around opportunity, dignity, and shared responsibility rather than a slogan repeated from above.",
        note: "functions as a consensus around... 比 is a consensus 更自然；rather than 形成对比。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 对就业影响时，指出学界并无共识。",
        sentence: "There is little consensus on whether AI will eliminate more jobs than it creates, which is precisely why policy should remain flexible.",
        note: "There is little consensus on whether... 是引出争议的高分句式；which is why 连接结论。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "constrain",
    word: "constrain",
    phonetic: { uk: "/kənˈstreɪn/", us: "/kənˈstreɪn/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "限制，约束；迫使（常用被动）", en: "to limit someone's freedom or ability to do something" }
    ],
    nuance: "比 limit 更正式，强调外部条件、规则把人或事“框住”：be constrained by time/resources。名词 constraint 更常见。不要与 restrain（克制、阻止）混淆。",
    examples: [
      { en: "Teachers are often constrained by a crowded syllabus, which leaves little room for open discussion.", cn: "教师常受繁重教学大纲的限制，几乎没有开放讨论的空间。", type: "original" },
      { en: "A tight budget may constrain what a university can offer, but it need not constrain how creatively it teaches.", cn: "紧张的预算可能限制大学能提供什么，但不必限制它教得多有创意。", type: "original" }
    ],
    collocations: [
      { en: "be constrained by ...", cn: "受……限制" },
      { en: "constrain growth", cn: "限制增长" },
      { en: "financial constraints", cn: "财务限制（名词）" }
    ],
    confusables: [
      { word: "constrain / restrain", note: "constrain = 外部限制、约束；restrain = 抑制、阻止（常指自我克制或阻止某人）。高频。" },
      { word: "constrain / restrict", note: "restrict 更常用、更中性；constrain 更书面，常带“被迫”意味。" }
    ],
    family: [
      { word: "constraint", pos: "n.", cn: "限制，约束" },
      { word: "constrained", pos: "adj.", cn: "受限的" }
    ],
    mnemonic: "con- + strain（拉紧）→ 拉紧、框住 → 限制。",
    topics: ["education", "policy", "career"],
    tags: ["写作分析", "易混"],
    exam: "分析限制因素、政策约束；名词 constraint 在阅读中更常见。",
    writing: [
      {
        promptId: "w2025-12-3",
        use: "承认大学生准备不足有结构性原因，而不是一味责怪个人。",
        sentence: "Students are often constrained by outdated curricula and limited access to internships, so telling them to try harder solves only half the problem.",
        note: "be constrained by... 把原因外化；so 引出批评，逻辑更完整。"
      },
      {
        promptId: "w2024-12-3",
        use: "谈现实目标时，区分“目标现实”与“被条件限制”。",
        sentence: "A realistic goal is not one constrained by fear, but one that stretches you while remaining within reach.",
        note: "not one constrained by... but one that... 是对比定义句，适合主体段开头。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "contemplate",
    word: "contemplate",
    phonetic: { uk: "/ˈkɒn.təm.pleɪt/", us: "/ˈkɑːn.təm.pleɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "深思，仔细考虑；凝视", en: "to think about something carefully for a long time" },
      { pos: "v.", cn: "考虑做某事（contemplate doing）", en: "to consider doing something" }
    ],
    nuance: "比 think about 更正式，强调长时间、认真地思考；contemplate doing sth，不接 to do。写作中用于“反思、考虑选择”。",
    examples: [
      { en: "Before choosing a major, students should contemplate not only what they enjoy but also what problems they want to spend years solving.", cn: "选专业前，学生不仅要想自己喜欢什么，还要想愿意花几年解决什么问题。", type: "original" },
      { en: "She sat by the window, contemplating how much her priorities had changed in a year.", cn: "她坐在窗边，思考一年来自己的优先级变了多少。", type: "original" }
    ],
    collocations: [
      { en: "contemplate doing sth", cn: "考虑做某事" },
      { en: "contemplate the future", cn: "思考未来" },
      { en: "seriously contemplate", cn: "认真考虑" }
    ],
    confusables: [
      { word: "contemplate / contempt", note: "contempt = 轻蔑；拼写相近，意思无关。" },
      { word: "contemplate / consider", note: "consider 更通用；contemplate 更强调沉思和长时间。" }
    ],
    family: [
      { word: "contemplation", pos: "n.", cn: "沉思" },
      { word: "contemplative", pos: "adj.", cn: "沉思的" }
    ],
    mnemonic: "con- + templ（神庙/观察）→ 在神庙里凝神思考。",
    topics: ["education", "psychology", "career"],
    tags: ["写作升级", "搭配"],
    exam: "作文中谈选择、反思、职业规划；注意 contemplate doing。",
    writing: [
      {
        promptId: "w2024-12-2",
        use: "把大学写成一段允许学生认真思考“我是谁”的时间。",
        sentence: "College gives students a rare chance to contemplate who they want to become before the labor market decides for them.",
        note: "before the labor market decides for them 是拟人化表达，适合结尾段。"
      },
      {
        promptId: "w2025-12-2",
        use: "说明老师的影响不只是分数，还包括让学生学会思考。",
        sentence: "The teachers who matter most are those who make students contemplate questions that cannot be answered in a single class.",
        note: "who matter most 是定语从句；questions that cannot be answered... 增加深度。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "controversial",
    word: "controversial",
    phonetic: { uk: "/ˌkɒn.trəˈvɜː.ʃəl/", us: "/ˌkɑːn.trəˈvɝː.ʃəl/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "有争议的，引起争论的", en: "causing disagreement or discussion" }
    ],
    nuance: "形容话题、决定、政策、人物；比 debatable 更强，暗示公众意见分裂。写作中不要只说 it is controversial 就结束，要说明争议点。",
    examples: [
      { en: "Whether AI should be used to grade essays remains controversial, largely because the criteria are opaque.", cn: "AI 是否该用于作文评分仍有争议，主要因为标准不透明。", type: "original" },
      { en: "The proposal to shorten the summer break proved controversial among both students and teachers.", cn: "缩短暑假的提议在学生和教师中都引起了争议。", type: "original" }
    ],
    collocations: [
      { en: "a controversial issue", cn: "有争议的问题" },
      { en: "highly controversial", cn: "极具争议的" },
      { en: "remain controversial", cn: "仍有争议" }
    ],
    confusables: [
      { word: "controversial / contentious", note: "近义；contentious 更强调“会引起争吵”，controversial 更常用。" },
      { word: "controversial / debatable", note: "debatable = 可讨论的，语气弱；controversial 暗示意见明显对立。" }
    ],
    family: [
      { word: "controversy", pos: "n.", cn: "争议" },
      { word: "controversially", pos: "adv.", cn: "有争议地" }
    ],
    mnemonic: "contro-（相反）+ vers（转）→ 观点转向对立 → 有争议。",
    topics: ["media", "policy", "technology"],
    tags: ["写作高频", "争议"],
    exam: "作文中引出争议话题；阅读中判断作者态度。",
    writing: [
      {
        promptId: "w2025-06-1",
        use: "谈 AI 对就业影响时，指出真正的争议不在技术本身。",
        sentence: "The controversial question is not whether AI can replace certain tasks, but who bears the cost when it does.",
        note: "not whether... but who... 把讨论从技术可行性推到分配正义，适合 600 分作文。"
      },
      {
        promptId: "w2025-06-3",
        use: "讨论社交媒体时，区分“有争议的内容”和“有害的内容”。",
        sentence: "What makes a post controversial is not necessarily what makes it harmful, and conflating the two leads to poor regulation.",
        note: "conflate A and B = 把 A 和 B 混为一谈；适合批判性结尾。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "cultivate",
    word: "cultivate",
    phonetic: { uk: "/ˈkʌl.tɪ.veɪt/", us: "/ˈkʌl.tə.veɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "培养（能力、习惯、关系）；耕种", en: "to develop a quality, habit, or relationship over time" }
    ],
    nuance: "宾语常是 habit, skill, relationship, mindset, culture；比 develop 更强调“长期培育、精心维护”。写作中谈教育/成长的高频动词。",
    examples: [
      { en: "Universities should cultivate the habit of asking good questions, not just the ability to give correct answers.", cn: "大学应培养提出好问题的习惯，而不仅是给出正确答案的能力。", type: "original" },
      { en: "It takes years to cultivate trust between a company and its customers.", cn: "公司与顾客之间的信任需要多年培养。", type: "original" }
    ],
    collocations: [
      { en: "cultivate a habit", cn: "培养习惯" },
      { en: "cultivate critical thinking", cn: "培养批判性思维" },
      { en: "cultivate relationships", cn: "培养关系" }
    ],
    confusables: [
      { word: "cultivate / foster", note: "近义；foster 更强调“促进发展”，cultivate 更强调“长期精心培育”，常与 habit/skill 搭配。" },
      { word: "cultivate / culture", note: "culture 是名词“文化”；cultivate 是动词“培养”。" }
    ],
    family: [
      { word: "cultivation", pos: "n.", cn: "培养；耕作" },
      { word: "cultivated", pos: "adj.", cn: "有教养的" }
    ],
    mnemonic: "cult（耕作）+ -ivate → 像种地一样慢慢培育。",
    topics: ["education", "psychology", "society"],
    tags: ["写作高频", "教育"],
    exam: "教育类作文核心动词；替换 develop。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "把自律从“意志力”改写成可以培养的习惯。",
        sentence: "Self-discipline is not a fixed trait but a set of habits that can be cultivated through small, repeated decisions.",
        note: "not a fixed trait but... 是对比定义句；cultivated through 引出方法。"
      },
      {
        promptId: "w2024-06-3",
        use: "谈自主学习时，说明它需要怎样的课堂支持。",
        sentence: "Independent learning is cultivated when students are given real choices and held accountable for them.",
        note: "be held accountable for 是高频搭配；句子把“自主”和“责任”绑在一起，比空谈能力更有说服力。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "deteriorate",
    word: "deteriorate",
    phonetic: { uk: "/dɪˈtɪə.ri.ə.reɪt/", us: "/dɪˈtɪr.i.ə.reɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "恶化，变坏（质量、健康、关系、环境）", en: "to become worse" }
    ],
    nuance: "不及物动词，不能直接说 deteriorate sth（用 worsen 或 damage）。强调逐渐变坏的过程；比 get worse 正式。常与 health, conditions, relationship, environment 搭配。",
    examples: [
      { en: "Without regular feedback, the quality of online discussion tends to deteriorate.", cn: "缺少定期反馈，线上讨论的质量往往会下降。", type: "original" },
      { en: "His health deteriorated rapidly after he began working eighty-hour weeks.", cn: "开始每周工作八十小时后，他的健康迅速恶化。", type: "original" }
    ],
    collocations: [
      { en: "health deteriorates", cn: "健康恶化" },
      { en: "conditions deteriorate", cn: "状况恶化" },
      { en: "deteriorate rapidly", cn: "迅速恶化" }
    ],
    confusables: [
      { word: "deteriorate / decline", note: "decline 可指数量或质量下降，也可作名词；deteriorate 更强调“变坏”，不及物。" },
      { word: "deteriorate / degrade", note: "degrade 可及物，常指降低质量或尊严；deteriorate 不及物。" }
    ],
    family: [
      { word: "deterioration", pos: "n.", cn: "恶化" },
      { word: "deteriorating", pos: "adj.", cn: "恶化的" }
    ],
    mnemonic: "de-（向下）+ terior（比较级词尾）→ 越来越差。",
    topics: ["health", "society", "environment"],
    tags: ["不及物", "写作替换"],
    exam: "描述问题恶化；注意不能带宾语。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "说明社交媒体对注意力的影响是逐渐发生的。",
        sentence: "Attention does not collapse overnight; it deteriorates through thousands of small interruptions.",
        note: "not... overnight; it... 是自然的对比；thousands of small interruptions 具体化。"
      },
      {
        promptId: "w2025-12-3",
        use: "谈大学生压力时，指出心理状态可能悄悄恶化。",
        sentence: "When students are told to be resilient but given no support, their mental health can deteriorate quietly until it becomes a crisis.",
        note: "quietly until it becomes a crisis 有画面感，适合问题分析段。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "detrimental",
    word: "detrimental",
    phonetic: { uk: "/ˌdet.rɪˈmen.təl/", us: "/ˌdet.rəˈmen.təl/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "有害的，不利的（常接 to）", en: "causing harm or damage" }
    ],
    nuance: "正式，常接 to：detrimental to health/learning/relationships。比 harmful 更书面；写作中用于说明负面影响。不要与 determinant（决定因素）混淆。",
    examples: [
      { en: "Constant comparison with others is detrimental to both self-esteem and genuine progress.", cn: "不断与他人比较，既伤自尊，也妨碍真正的进步。", type: "original" },
      { en: "A lack of sleep is detrimental to memory consolidation, no matter how much coffee one drinks.", cn: "无论喝多少咖啡，缺觉都不利于记忆巩固。", type: "original" }
    ],
    collocations: [
      { en: "detrimental to health", cn: "有害健康" },
      { en: "detrimental effect", cn: "有害影响" },
      { en: "be detrimental to ...", cn: "对……有害" }
    ],
    confusables: [
      { word: "detrimental / determinant", note: "determinant = 决定因素；detrimental = 有害的。拼写相近。" },
      { word: "detrimental / harmful", note: "harmful 更通用；detrimental 更正式，常接 to。" }
    ],
    family: [
      { word: "detriment", pos: "n.", cn: "损害" },
      { word: "detrimentally", pos: "adv.", cn: "有害地" }
    ],
    mnemonic: "de- + triment（摩擦）→ 磨损 → 有害。",
    topics: ["health", "education", "media"],
    tags: ["写作替换", "搭配"],
    exam: "说明负面影响；替换 harmful，注意接 to。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "在社交媒体题里给出一个具体的有害机制。",
        sentence: "Endless scrolling is detrimental to sustained attention because it trains the mind to expect a reward every few seconds.",
        note: "because it trains the mind to... 把因果讲具体；expect a reward 是行为心理学术语。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 替代时，指出对部分劳动者的伤害。",
        sentence: "For workers whose skills become obsolete, the transition can be detrimental long before any retraining program arrives.",
        note: "long before... 强调时间差；obsolete 是 600 分词汇。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "dilemma",
    word: "dilemma",
    phonetic: { uk: "/dɪˈlem.ə/", us: "/dɪˈlem.ə/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "困境，两难选择", en: "a situation in which a difficult choice has to be made between two possibilities" }
    ],
    nuance: "强调在两个都不理想的选择之间为难，不是任何“问题”。常见 face a dilemma; a moral/ethical dilemma; resolve a dilemma。不要写成 dilemna（常见拼写错误）。",
    examples: [
      { en: "Many graduates face a dilemma: take a stable job they do not love, or pursue meaningful work with no security.", cn: "许多毕业生面临两难：接受一份不喜欢但稳定的工作，还是追求有意义却无保障的工作。", type: "original" },
      { en: "The ethical dilemma is not whether to use the technology, but when to stop.", cn: "伦理困境不在于是否使用这项技术，而在于何时停止。", type: "original" }
    ],
    collocations: [
      { en: "face a dilemma", cn: "面临两难" },
      { en: "a moral dilemma", cn: "道德困境" },
      { en: "resolve a dilemma", cn: "解决两难" }
    ],
    confusables: [
      { word: "dilemma / difficulty", note: "dilemma 特指“两难选择”；difficulty 泛指困难。" },
      { word: "dilemma / paradox", note: "paradox 是自相矛盾的现象或悖论；dilemma 是选择上的两难。" }
    ],
    family: [
      { word: "dilemmatic", pos: "adj.", cn: "两难的（少用）" }
    ],
    mnemonic: "di-（两个）+ lemma（前提）→ 两个前提都难选。",
    topics: ["career", "ethics", "society"],
    tags: ["易混", "写作"],
    exam: "作文中描述选择困境；阅读中注意不是“一般困难”。",
    writing: [
      {
        promptId: "w2025-06-1",
        use: "把 AI 与就业写成效率与公平之间的两难。",
        sentence: "Policymakers face a genuine dilemma: slowing automation protects existing jobs but may weaken long-term competitiveness.",
        note: "genuine dilemma 强调不是伪问题；but may 形成平衡。"
      },
      {
        promptId: "w2024-12-2",
        use: "谈大学选择时，指出“选择太多”也会造成困境。",
        sentence: "The paradox of choice is that too many options can leave students paralyzed rather than liberated.",
        note: "The paradox of choice 是常见概念；rather than liberated 形成反差。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "discrepancy",
    word: "discrepancy",
    phonetic: { uk: "/dɪˈskrep.ən.si/", us: "/dɪˈskrep.ən.si/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "差异，不一致（数据、说法、预期之间）", en: "a difference between two things that should be the same" }
    ],
    nuance: "正式，常指“本应一致却不一致”的差异：a discrepancy between A and B; a discrepancy in the data。比 difference 更强调“不该有的偏差”。",
    examples: [
      { en: "There is a striking discrepancy between what universities promise and what graduates actually experience.", cn: "大学承诺的东西与毕业生实际经历之间存在显著落差。", type: "original" },
      { en: "The audit found discrepancies in the company's financial records.", cn: "审计发现公司财务记录中有不一致之处。", type: "original" }
    ],
    collocations: [
      { en: "a discrepancy between A and B", cn: "A 与 B 之间的不一致" },
      { en: "a discrepancy in the data", cn: "数据中的偏差" },
      { en: "explain the discrepancy", cn: "解释这一差异" }
    ],
    confusables: [
      { word: "discrepancy / difference", note: "difference 中性；discrepancy 暗示“应一致而未一致”。" },
      { word: "discrepancy / disparity", note: "disparity 常指不平等/差距（收入、机会）；discrepancy 指数据或说法不一致。" }
    ],
    family: [
      { word: "discrepant", pos: "adj.", cn: "不一致的" }
    ],
    mnemonic: "dis-（分开）+ crep（响）→ 声音不一致 → 差异。",
    topics: ["data", "education", "society"],
    tags: ["数据描述", "写作"],
    exam: "图表/数据类写作；阅读中描述研究结果不一致。",
    writing: [
      {
        promptId: "w2024-06-1",
        use: "用“承诺与现实的落差”引出数字素养的必要性。",
        sentence: "The discrepancy between the promise of unlimited information and the reality of endless misinformation is exactly why digital literacy matters.",
        note: "The discrepancy between A and B is why... 是清晰的问题—原因句。"
      },
      {
        promptId: "w2025-06-2",
        use: "谈未来职业标准时，指出学校培养与企业需求之间的错位。",
        sentence: "The gap is not a lack of talent but a discrepancy between what schools reward and what employers need.",
        note: "not... but... 结构；discrepancy 比 gap 更正式，避免重复。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "distort",
    word: "distort",
    phonetic: { uk: "/dɪˈstɔːt/", us: "/dɪˈstɔːrt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "扭曲，歪曲（事实、图像、声音）；使变形", en: "to change something so that it is no longer accurate or true" }
    ],
    nuance: "及物动词；distort the truth/facts/picture; be distorted by bias。比 change 更强，含“故意或系统性歪曲”的意味。写作中批评媒体、算法。",
    examples: [
      { en: "Algorithms can distort our sense of what is normal by amplifying the most extreme voices.", cn: "算法会放大最极端的声音，从而扭曲我们对“正常”的判断。", type: "original" },
      { en: "The report was distorted by selective quotes and missing context.", cn: "选择性引用和缺失的上下文使报道失真。", type: "original" }
    ],
    collocations: [
      { en: "distort the truth", cn: "歪曲事实" },
      { en: "distort the picture", cn: "扭曲整体印象" },
      { en: "be distorted by ...", cn: "被……扭曲" }
    ],
    confusables: [
      { word: "distort / retort", note: "retort = 反驳；distort = 扭曲。拼写相近。" },
      { word: "distort / contort", note: "contort 多指身体或面部扭曲；distort 可用于事实、信息、图像。" }
    ],
    family: [
      { word: "distortion", pos: "n.", cn: "扭曲，失真" },
      { word: "distorted", pos: "adj.", cn: "失真的" }
    ],
    mnemonic: "dis-（反）+ tort（扭）→ 扭反 → 歪曲。",
    topics: ["media", "technology", "communication"],
    tags: ["媒体批判", "写作"],
    exam: "社交媒体/信息类作文高频；替换 misrepresent。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "说明社交媒体为什么会让人对现实产生误判。",
        sentence: "Social media does not simply show us the world; it selects and distorts it, making the exceptional look ordinary.",
        note: "not simply...; it... 是递进批评；making the exceptional look ordinary 有画面感。"
      },
      {
        promptId: "w2024-06-1",
        use: "谈数字素养时，指出信息失真需要主动识别。",
        sentence: "A digitally literate reader asks who benefits when a story is framed in a certain way, rather than accepting a distorted account at face value.",
        note: "at face value 是高频搭配；rather than 对比两种阅读方式。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "elaborate",
    word: "elaborate",
    phonetic: {
      uk: "adj. /ɪˈlæb.ər.ət/ · v. /ɪˈlæb.ə.reɪt/",
      us: "adj. /ɪˈlæb.ə.rət/ · v. /ɪˈlæb.ə.reɪt/"
    },
    pos: "adj. & v.",
    senses: [
      { pos: "adj.", cn: "精心制作的，复杂详尽的", en: "containing a lot of careful detail or many detailed parts" },
      { pos: "v.", cn: "详细说明，阐述（常接 on）", en: "to add more information or explain something in detail" }
    ],
    nuance: "形容词和动词发音不同；elaborate on sth = 详细阐述。写作中比 explain more 正式；形容词常修饰 plan, design, system, explanation。",
    examples: [
      { en: "The proposal is elaborate on paper but difficult to implement in practice.", cn: "这个提案在纸面上很精细，实践中却难以实施。", type: "original" },
      { en: "Could you elaborate on how the new policy would affect part-time students?", cn: "你能详细说明新政策会如何影响非全日制学生吗？", type: "original" }
    ],
    collocations: [
      { en: "elaborate on ...", cn: "详细阐述……" },
      { en: "an elaborate plan", cn: "精细的计划" },
      { en: "elaborate design", cn: "复杂精细的设计" }
    ],
    confusables: [
      { word: "elaborate / laborious", note: "laborious = 费力的；elaborate = 精细复杂的。" },
      { word: "elaborate / collaborate", note: "collaborate = 合作；拼写相近，意思不同。" }
    ],
    family: [
      { word: "elaboration", pos: "n.", cn: "详述" },
      { word: "elaborately", pos: "adv.", cn: "精细地" }
    ],
    mnemonic: "e- + labor（劳动）+ -ate → 花很多劳动做出来的 → 精细的；详细阐述。",
    topics: ["education", "policy", "design"],
    tags: ["发音易错", "写作升级"],
    exam: "作文中请读者注意细节；阅读中形容复杂方案。",
    writing: [
      {
        promptId: "w2025-12-2",
        use: "说明好老师愿意把“为什么”讲透。",
        sentence: "Great teachers do not merely state the rule; they elaborate on why it exists and when it fails.",
        note: "not merely...; they... 递进；why it exists / when it fails 形成对照。"
      },
      {
        promptId: "w2024-06-2",
        use: "论证社会实践不是反智，而是补足课堂。",
        sentence: "To elaborate on that point, social practice does not replace theory; it reveals where theory is incomplete.",
        note: "To elaborate on that point 是口语化但正式的过渡语，适合主体段。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "empirical",
    word: "empirical",
    phonetic: { uk: "/ɪmˈpɪr.ɪ.kəl/", us: "/ɪmˈpɪr.ɪ.kəl/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "以观察或实验为依据的，实证的", en: "based on observation or experience rather than theory" }
    ],
    nuance: "与 theoretical 相对；empirical evidence / data / study / research。不是日常说的“有经验的”（experienced）。写作中强调“有数据/实验支持”，比 practical 更学术。",
    examples: [
      { en: "The claim sounds plausible, but there is little empirical evidence to support it.", cn: "这个说法听起来合理，但几乎没有实证证据支持。", type: "original" },
      { en: "Empirical research often complicates the stories we tell about success.", cn: "实证研究常常让我们关于成功的叙事变得复杂。", type: "original" }
    ],
    collocations: [
      { en: "empirical evidence", cn: "实证证据" },
      { en: "empirical research", cn: "实证研究" },
      { en: "empirical data", cn: "实证数据" }
    ],
    confusables: [
      { word: "empirical / imperial", note: "imperial = 帝国的；empirical = 实证的。拼写相近。" },
      { word: "empirical / experiential", note: "experiential = 体验式的；empirical = 以观察或实验为依据的。" }
    ],
    family: [
      { word: "empiricism", pos: "n.", cn: "经验主义" },
      { word: "empirically", pos: "adv.", cn: "以实证方式" }
    ],
    mnemonic: "em- + pir（尝试/经验）+ -ical → 从经验和实验中来的。",
    topics: ["research", "education", "policy"],
    tags: ["学术写作", "易混"],
    exam: "作文中要求“有证据”，避免空泛；阅读中区分 empirical / theoretical。",
    writing: [
      {
        promptId: "w2024-06-2",
        use: "论证社会实践的价值时，提出需要证据而不是想当然。",
        sentence: "The case for social practice would be stronger with empirical evidence about what students actually learn outside the classroom.",
        note: "The case for... would be stronger with... 是委婉建议句，适合主体段。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 对就业影响时，拒绝只靠猜测。",
        sentence: "Predictions about AI and employment should be grounded in empirical data rather than extrapolated from a handful of headline cases.",
        note: "be grounded in 是学术写作高频搭配；rather than 对比。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "enhance",
    word: "enhance",
    phonetic: { uk: "/ɪnˈhɑːns/", us: "/ɪnˈhæns/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "提升，增强（质量、能力、体验、效果）", en: "to improve the quality, amount, or strength of something" }
    ],
    nuance: "及物动词，宾语通常是抽象名词：enhance quality / performance / understanding / reputation。比 improve 更正式，强调“在原有基础上增强”；不能用来表示数量增加（用 increase）。",
    examples: [
      { en: "Regular reflection can enhance both the speed and the depth of learning.", cn: "定期反思既能加快学习速度，也能加深学习深度。", type: "original" },
      { en: "The new library was designed to enhance the student experience, not merely to house books.", cn: "新图书馆旨在提升学生体验，而不仅是藏书。", type: "original" }
    ],
    collocations: [
      { en: "enhance quality", cn: "提升质量" },
      { en: "enhance performance", cn: "提升表现" },
      { en: "enhance understanding", cn: "加深理解" }
    ],
    confusables: [
      { word: "enhance / increase", note: "increase 多指数量或规模；enhance 指质量、价值、能力。" },
      { word: "enhance / improve", note: "improve 更通用；enhance 更强调“增强某一特质”。" }
    ],
    family: [
      { word: "enhancement", pos: "n.", cn: "提升，增强" },
      { word: "enhanced", pos: "adj.", cn: "增强的" }
    ],
    mnemonic: "en-（使）+ hance（高）→ 使更高 → 提升。",
    topics: ["education", "career", "technology"],
    tags: ["写作高频", "替换 improve"],
    exam: "作文中谈能力或质量提升；替换 improve。",
    writing: [
      {
        promptId: "w2024-12-3",
        use: "谈现实目标与成功时，说明目标如何提升行动质量。",
        sentence: "A realistic goal does not lower ambition; it enhances the quality of daily effort by making progress visible.",
        note: "not...; it... 是常见的“纠偏”句式；making progress visible 具体说明机制。"
      },
      {
        promptId: "w2025-12-3",
        use: "谈大学生为挑战做准备时，把软技能与就业力连起来。",
        sentence: "Internships enhance employability only when students are asked to reflect on what they did, not merely to list it on a resume.",
        note: "only when... 强调条件；not merely to list it 形成对比。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "entail",
    word: "entail",
    phonetic: { uk: "/ɪnˈteɪl/", us: "/ɪnˈteɪl/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "牵涉，必然包含；需要", en: "to involve something as a necessary part or consequence" }
    ],
    nuance: "正式，主语常是决定、计划、工作、改变；entail costs / risks / responsibilities。比 include 更强调“必然带来的后果或代价”。写作中用来分析代价。",
    examples: [
      { en: "Any serious attempt to improve education entails difficult trade-offs, not just more funding.", cn: "任何认真改善教育的尝试都必然涉及艰难的取舍，而不只是增加拨款。", type: "original" },
      { en: "A career in research entails long periods of uncertainty and delayed gratification.", cn: "研究工作必然伴随长期的不确定性和延迟满足。", type: "original" }
    ],
    collocations: [
      { en: "entail costs", cn: "带来成本" },
      { en: "entail risks", cn: "伴随风险" },
      { en: "entail a change", cn: "需要改变" }
    ],
    confusables: [
      { word: "entail / contain", note: "contain = 包含（成分）；entail = 必然带来（后果或代价）。" },
      { word: "entail / involve", note: "involve 更通用；entail 更正式，强调逻辑上的必然结果。" }
    ],
    family: [
      { word: "entailment", pos: "n.", cn: "蕴含（语言学/逻辑学）" }
    ],
    mnemonic: "en- + tail（切割/限定）→ 切分出必然包含的部分。",
    topics: ["policy", "career", "education"],
    tags: ["写作分析", "正式"],
    exam: "分析政策或选择的代价；替换 involve。",
    writing: [
      {
        promptId: "w2025-12-3",
        use: "说明“准备好面对挑战”不是一句口号，而有具体代价。",
        sentence: "Preparing for challenges entails more than collecting certificates; it requires the willingness to fail in public and learn from it.",
        note: "more than...; it requires... 是递进结构；fail in public 有具体画面。"
      },
      {
        promptId: "w2025-06-2",
        use: "谈未来职业标准时，指出终身学习是必然要求。",
        sentence: "A future-proof career entails continuous learning, because the skills that secured the job may not be the skills that keep it.",
        note: "future-proof 作形容词；the skills that... 重复结构形成对比。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "facilitate",
    word: "facilitate",
    phonetic: { uk: "/fəˈsɪl.ɪ.teɪt/", us: "/fəˈsɪl.ə.teɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "促进，使便利；帮助（过程）", en: "to make a process easier or more likely to happen" }
    ],
    nuance: "正式，宾语常是过程或交流：facilitate learning / discussion / access，不是人。不能说 facilitate sb to do（用 help sb do）。写作中谈制度或技术如何降低阻力。",
    examples: [
      { en: "Technology can facilitate collaboration, but it cannot manufacture trust.", cn: "技术可以促进合作，却无法凭空制造信任。", type: "original" },
      { en: "The new schedule facilitates independent study by giving students longer blocks of uninterrupted time.", cn: "新课表通过给学生更长的连续时间，方便自主学习。", type: "original" }
    ],
    collocations: [
      { en: "facilitate learning", cn: "促进学习" },
      { en: "facilitate communication", cn: "促进交流" },
      { en: "facilitate access to ...", cn: "便利获得……" }
    ],
    confusables: [
      { word: "facilitate / help", note: "help 可以接人 to do；facilitate 接过程或事物，不接人。" },
      { word: "facilitate / enable", note: "enable 强调“使可能”；facilitate 强调“使更容易”。" }
    ],
    family: [
      { word: "facilitation", pos: "n.", cn: "促进；引导" },
      { word: "facilitator", pos: "n.", cn: "引导者" }
    ],
    mnemonic: "facil（容易）+ -itate → 使容易 → 促进。",
    topics: ["education", "technology", "policy"],
    tags: ["写作高频", "搭配"],
    exam: "作文中谈技术或制度的作用；替换 make... easier。",
    writing: [
      {
        promptId: "w2024-06-1",
        use: "说明数字工具本身不教人思考，只能降低某些门槛。",
        sentence: "Digital tools can facilitate access to information, but they cannot decide which information deserves our trust.",
        note: "can... but cannot... 是平衡句；deserves our trust 比 is good 更精确。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 时，区分“提高效率”和“替代判断”。",
        sentence: "AI may facilitate routine decisions, but it should not be allowed to obscure who is accountable for them.",
        note: "be allowed to 被动；who is accountable 是名词从句，适合讨论责任。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "foster",
    word: "foster",
    phonetic: { uk: "/ˈfɒs.tər/", us: "/ˈfɔː.stɚ/" },
    pos: "v. & adj.",
    senses: [
      { pos: "v.", cn: "培养，促进（发展）；寄养（儿童）", en: "to encourage the development of something; to care for a child who is not your own" },
      { pos: "adj.", cn: "寄养的", en: "used to describe a child who is cared for by someone who is not their parent" }
    ],
    nuance: "宾语常是 creativity, innovation, cooperation, independence, a sense of belonging。比 encourage 更强调“提供成长条件”。写作中教育/社会类高频。",
    examples: [
      { en: "A good classroom fosters curiosity rather than merely rewarding compliance.", cn: "好的课堂培养好奇心，而不只是奖励服从。", type: "original" },
      { en: "The program was designed to foster cooperation between universities and local businesses.", cn: "该项目旨在促进大学与本地企业之间的合作。", type: "original" }
    ],
    collocations: [
      { en: "foster creativity", cn: "培养创造力" },
      { en: "foster cooperation", cn: "促进合作" },
      { en: "foster a sense of belonging", cn: "培养归属感" }
    ],
    confusables: [
      { word: "foster / cultivate", note: "近义；foster 更强调“促进发展”，cultivate 更强调“长期精心培育”，常与 habit/skill 搭配。" },
      { word: "foster / adopt", note: "foster 是寄养；adopt 是法律上的收养。" }
    ],
    family: [
      { word: "foster care", pos: "n.", cn: "寄养" },
      { word: "fostering", pos: "n.", cn: "培养，促进" }
    ],
    mnemonic: "foster 与 food（食物）同源 → 喂养 → 培育。",
    topics: ["education", "society", "psychology"],
    tags: ["写作高频", "教育"],
    exam: "教育/社会类作文核心动词；替换 encourage。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "把自律放在环境与习惯里讨论。",
        sentence: "Schools can foster self-discipline by giving students more control over their schedules and more responsibility for the consequences.",
        note: "foster... by giving... 是“方法—结果”句式；control/responsibility 对应。"
      },
      {
        promptId: "w2024-06-3",
        use: "谈自主学习时，强调教师角色的转变。",
        sentence: "Teachers foster independent learning when they gradually hand over decisions instead of disappearing altogether.",
        note: "hand over decisions 具体；instead of disappearing 排除误解。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "hinder",
    word: "hinder",
    phonetic: { uk: "/ˈhɪn.dər/", us: "/ˈhɪn.dɚ/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "阻碍，妨碍", en: "to make it difficult for something to develop or succeed" }
    ],
    nuance: "及物动词；hinder progress / development / learning；hinder sb from doing。比 prevent 弱：prevent 是阻止发生，hinder 是让过程变慢或变难。写作中分析阻力。",
    examples: [
      { en: "Excessive testing can hinder genuine learning by encouraging students to memorize instead of think.", cn: "过度考试会鼓励学生记忆而非思考，从而阻碍真正的学习。", type: "original" },
      { en: "A lack of reliable data continues to hinder efforts to evaluate the policy.", cn: "缺乏可靠数据仍在阻碍对该政策的评估。", type: "original" }
    ],
    collocations: [
      { en: "hinder progress", cn: "阻碍进步" },
      { en: "hinder development", cn: "阻碍发展" },
      { en: "hinder sb from doing", cn: "妨碍某人做某事" }
    ],
    confusables: [
      { word: "hinder / prevent", note: "prevent = 阻止发生；hinder = 阻碍、使困难，未必完全阻止。" },
      { word: "hinder / hamper", note: "近义；hamper 常指妨碍行动或进程；hinder 更通用。" }
    ],
    family: [
      { word: "hindrance", pos: "n.", cn: "障碍" },
      { word: "hindering", pos: "adj.", cn: "阻碍的" }
    ],
    mnemonic: "hinder 与 behind 同源 → 把人拖在后面 → 阻碍。",
    topics: ["education", "policy", "society"],
    tags: ["写作分析", "易混"],
    exam: "分析阻力；替换 make... difficult。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "说明社交媒体如何妨碍深度阅读。",
        sentence: "Constant notifications hinder deep reading by fragmenting attention before a single argument can unfold.",
        note: "by fragmenting attention 说明机制；before... can unfold 有画面感。"
      },
      {
        promptId: "w2025-12-3",
        use: "谈大学生面对挑战时，指出恐惧本身也是阻力。",
        sentence: "The fear of failure can hinder growth more than failure itself, because it prevents students from trying at all.",
        note: "more than... itself 对比；prevents... from trying 与 hinder 形成程度差异。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "imperative",
    word: "imperative",
    phonetic: { uk: "/ɪmˈper.ə.tɪv/", us: "/ɪmˈper.ə.tɪv/" },
    pos: "adj. & n.",
    senses: [
      { pos: "adj.", cn: "极重要的，紧急的；必要的", en: "extremely important or urgent" },
      { pos: "n.", cn: "祈使语气；必须做的事", en: "the grammatical form used for commands; something that must be done" }
    ],
    nuance: "正式，比 important 更强，含“必须做、刻不容缓”的意味；常见 It is imperative that...（从句用 should do 或动词原形）。写作中用于结论或建议，但不要每段都用，否则显得喊口号。",
    examples: [
      { en: "It is imperative that universities teach students how to evaluate information, not just how to find it.", cn: "大学必须教学生如何评估信息，而不只是如何查找信息。", type: "original" },
      { en: "For many families, affordable childcare is not a luxury but an economic imperative.", cn: "对许多家庭来说，负担得起的托育不是奢侈品，而是经济上的必需。", type: "original" }
    ],
    collocations: [
      { en: "it is imperative that ...", cn: "……是必须的" },
      { en: "an economic imperative", cn: "经济上的必需" },
      { en: "a moral imperative", cn: "道德上的责任" }
    ],
    confusables: [
      { word: "imperative / imperial", note: "imperial = 帝国的；imperative = 必要的、祈使的。拼写相近。" },
      { word: "imperative / important", note: "imperative 语气强得多，含紧迫性；important 更中性。" }
    ],
    family: [
      { word: "imperatively", pos: "adv.", cn: "命令式地" },
      { word: "imperativeness", pos: "n.", cn: "紧迫性" }
    ],
    mnemonic: "imper-（命令）+ -ative → 必须执行的 → 紧迫的。",
    topics: ["policy", "education", "society"],
    tags: ["结论句", "正式"],
    exam: "作文结论或建议段；注意 It is imperative that sb (should) do。",
    writing: [
      {
        promptId: "w2025-12-3",
        use: "在结论段把“准备”提升为必须行动，而不是可选建议。",
        sentence: "Given how quickly the job market is changing, it is imperative that students begin building professional experience long before graduation.",
        note: "Given how... 是高分状语；long before graduation 强调时间差。"
      },
      {
        promptId: "w2025-06-2",
        use: "谈未来职业标准时，把再培训写成社会层面的必需。",
        sentence: "Retraining is no longer a personal luxury but a social imperative, because the cost of neglecting it is borne by everyone.",
        note: "no longer... but... 是对比；the cost is borne by everyone 用被动收束。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "implement",
    word: "implement",
    phonetic: {
      uk: "v. /ˈɪm.plɪ.ment/ · n. /ˈɪm.plɪ.mənt/",
      us: "v. /ˈɪm.plə.ment/ · n. /ˈɪm.plə.mənt/"
    },
    pos: "v. & n.",
    senses: [
      { pos: "v.", cn: "实施，执行（计划、政策、改革）", en: "to put a plan or system into operation" },
      { pos: "n.", cn: "工具，器具", en: "a tool or instrument used for a particular purpose" }
    ],
    nuance: "动词重音在前；implement a policy / plan / reform。比 do 正式，强调把计划落到实处。名词 implement 多指农具或工具，考试中少见。写作中谈“落实”。",
    examples: [
      { en: "A policy is only as good as the way it is implemented.", cn: "政策的好坏取决于它如何被落实。", type: "original" },
      { en: "The university plans to implement a new advising system next semester.", cn: "大学计划下学期实施新的导师制。", type: "original" }
    ],
    collocations: [
      { en: "implement a policy", cn: "实施政策" },
      { en: "implement reforms", cn: "推行改革" },
      { en: "implement a plan", cn: "执行计划" }
    ],
    confusables: [
      { word: "implement / compliment", note: "compliment = 赞美；implement = 实施。拼写相近。" },
      { word: "implement / execute", note: "execute 更强硬，常指执行命令或处决；implement 更中性。" }
    ],
    family: [
      { word: "implementation", pos: "n.", cn: "实施" },
      { word: "implementer", pos: "n.", cn: "实施者" }
    ],
    mnemonic: "im- + ple（填满）+ -ment → 把计划填进现实 → 实施。",
    topics: ["policy", "education", "management"],
    tags: ["写作高频", "易混"],
    exam: "作文建议段或问题解决段；替换 carry out。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "谈自律时，把“计划”落到可执行的步骤。",
        sentence: "A plan becomes useful only when it is implemented in small, specific actions that can survive a bad day.",
        note: "only when... 条件句；that can survive a bad day 让建议更真实。"
      },
      {
        promptId: "w2025-12-3",
        use: "提出学校层面的具体做法，而不是只要求学生努力。",
        sentence: "Universities should implement career-preparation courses early, rather than offering a single workshop in the final semester.",
        note: "rather than 对比；early / final semester 形成时间差。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "incentive",
    word: "incentive",
    phonetic: { uk: "/ɪnˈsen.tɪv/", us: "/ɪnˈsen.tɪv/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "激励，刺激；奖励措施", en: "something that encourages a person to do something" }
    ],
    nuance: "可数；an incentive to do sth / an incentive for sb。比 motivation 更偏外部奖励和制度设计。写作中谈政策或管理如何引导行为。不要与 inventive（有创造力的）混淆。",
    examples: [
      { en: "Grades can be an incentive to study, but they can also encourage students to take the easiest path.", cn: "分数可以激励学习，也可能鼓励学生走最容易的路。", type: "original" },
      { en: "The city offers tax incentives to companies that hire local graduates.", cn: "该市为雇用本地毕业生的公司提供税收优惠。", type: "original" }
    ],
    collocations: [
      { en: "an incentive to do ...", cn: "做……的激励" },
      { en: "financial incentives", cn: "经济激励" },
      { en: "tax incentives", cn: "税收优惠" }
    ],
    confusables: [
      { word: "incentive / inventive", note: "inventive = 有创造力的；incentive = 激励。拼写相近。" },
      { word: "incentive / motivation", note: "motivation 更偏内在驱动；incentive 更偏外部奖励。" }
    ],
    family: [
      { word: "incentivize", pos: "v.", cn: "激励" },
      { word: "disincentive", pos: "n.", cn: "抑制作用" }
    ],
    mnemonic: "in- + cent（唱/吹奏）→ 吹响号角 → 激励。",
    topics: ["policy", "education", "management"],
    tags: ["写作高频", "易混"],
    exam: "作文中谈制度设计或动机；替换 reward。",
    writing: [
      {
        promptId: "w2024-12-1",
        use: "谈自律时，承认外部激励的作用，但不把它当万能药。",
        sentence: "External incentives can start a habit, but they cannot sustain one after the reward disappears.",
        note: "start / sustain 对比；after the reward disappears 点出局限。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 与就业时，提出企业行为需要制度引导。",
        sentence: "If companies have no incentive to retrain displaced workers, automation will produce efficiency without security.",
        note: "If... have no incentive to... 条件句；efficiency without security 是对称表达。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "inevitable",
    word: "inevitable",
    phonetic: { uk: "/ɪnˈev.ɪ.tə.bəl/", us: "/ɪnˈev.ɪ.tə.bəl/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "不可避免的，必然发生的", en: "certain to happen and impossible to avoid" }
    ],
    nuance: "常与 change, consequence, result, decline 搭配；It is inevitable that...。写作中用于让步或预测，但不要滥用“必然”，否则论证显得绝对。比 certain 更正式。",
    examples: [
      { en: "Some job displacement is inevitable, but the scale of it is a policy choice.", cn: "一些岗位消失不可避免，但其规模是政策选择。", type: "original" },
      { en: "It is inevitable that students will make mistakes; the question is whether they learn from them.", cn: "学生犯错不可避免；问题在于他们是否从中学习。", type: "original" }
    ],
    collocations: [
      { en: "an inevitable consequence", cn: "必然结果" },
      { en: "it is inevitable that ...", cn: "……是不可避免的" },
      { en: "almost inevitable", cn: "几乎不可避免" }
    ],
    confusables: [
      { word: "inevitable / unavoidable", note: "近义；unavoidable 更口语；inevitable 更正式，常指长期趋势。" },
      { word: "inevitable / imminent", note: "imminent = 即将发生的；inevitable = 不可避免的，时间不一定近。" }
    ],
    family: [
      { word: "inevitability", pos: "n.", cn: "必然性" },
      { word: "inevitably", pos: "adv.", cn: "不可避免地" }
    ],
    mnemonic: "in-（不）+ evit（避免）+ -able → 不可避免的。",
    topics: ["technology", "society", "policy"],
    tags: ["写作高频", "让步"],
    exam: "作文中预测趋势或让步；避免绝对化。",
    writing: [
      {
        promptId: "w2025-06-1",
        use: "谈 AI 对就业影响时，先承认趋势，再限定范围。",
        sentence: "Technological change is inevitable, but unemployment is not; the difference lies in how quickly institutions adapt.",
        note: "A is inevitable, but B is not 是清晰的让步—转折；the difference lies in 是高分收束。"
      },
      {
        promptId: "w2025-12-3",
        use: "谈大学生面对挑战时，把挫折写成成长的一部分。",
        sentence: "Setbacks are inevitable, but they become useful only when students have the language and support to interpret them.",
        note: "only when... 条件；the language and support 具体化“支持”。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "integrate",
    word: "integrate",
    phonetic: { uk: "/ˈɪn.tɪ.ɡreɪt/", us: "/ˈɪn.t̬ə.ɡreɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "整合，使成为一体；融入（社会、群体）", en: "to combine two or more things so that they work together; to become part of a group" }
    ],
    nuance: "integrate A into B / integrate A with B；也可不及物，指移民或学生融入。比 combine 更强调“形成有机整体”。写作中谈理论与实践、技术融入教学。",
    examples: [
      { en: "The best courses integrate theory and practice instead of treating them as separate stages.", cn: "最好的课程把理论与实践结合，而不是当成两个分离的阶段。", type: "original" },
      { en: "New employees need time to integrate into the team's informal routines.", cn: "新员工需要时间融入团队的非正式惯例。", type: "original" }
    ],
    collocations: [
      { en: "integrate A into B", cn: "把 A 融入 B" },
      { en: "integrate theory with practice", cn: "理论联系实践" },
      { en: "integrate into society", cn: "融入社会" }
    ],
    confusables: [
      { word: "integrate / integrity", note: "integrity = 正直、完整性；integrate = 整合。拼写相近。" },
      { word: "integrate / combine", note: "combine 更中性；integrate 强调形成协调的整体。" }
    ],
    family: [
      { word: "integration", pos: "n.", cn: "整合；融入" },
      { word: "integrated", pos: "adj.", cn: "综合的" }
    ],
    mnemonic: "integr（完整）+ -ate → 使完整 → 整合。",
    topics: ["education", "technology", "society"],
    tags: ["写作高频", "易混"],
    exam: "作文中谈课程、技术、社会融合；注意 integrate A into B。",
    writing: [
      {
        promptId: "w2024-06-2",
        use: "论证社会实践应与课堂学习整合，而不是二选一。",
        sentence: "The goal is not to choose between theory and practice but to integrate them so that each corrects the blind spots of the other.",
        note: "not to choose... but to integrate... 是清晰的主张句；corrects the blind spots 具体说明互补。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 进入职场时，强调组织层面的整合。",
        sentence: "Firms that integrate AI into existing workflows, rather than bolting it on, are more likely to see real productivity gains.",
        note: "rather than bolting it on 是分词结构；bolt on 是高频搭配，意为“外加”。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "mitigate",
    word: "mitigate",
    phonetic: { uk: "/ˈmɪt.ɪ.ɡeɪt/", us: "/ˈmɪt̬.ə.ɡeɪt/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "减轻，缓和（风险、影响、损失）", en: "to make something less harmful, serious, or severe" }
    ],
    nuance: "正式，常与 risk, impact, damage, effect 搭配；mitigate the risk of...。比 reduce 更正式，强调“降低严重程度”。不要与 litigate（提起诉讼）混淆。",
    examples: [
      { en: "Better ventilation can mitigate the risk of airborne transmission.", cn: "更好的通风可以降低空气传播的风险。", type: "original" },
      { en: "The report recommends measures to mitigate the impact of automation on low-skilled workers.", cn: "报告建议采取措施，减轻自动化对低技能工人的影响。", type: "original" }
    ],
    collocations: [
      { en: "mitigate risk", cn: "降低风险" },
      { en: "mitigate the impact", cn: "减轻影响" },
      { en: "mitigate damage", cn: "减少损害" }
    ],
    confusables: [
      { word: "mitigate / litigate", note: "litigate = 提起诉讼；mitigate = 减轻。拼写相近。" },
      { word: "mitigate / alleviate", note: "alleviate 常接痛苦、压力；mitigate 常接风险、影响、损害。" }
    ],
    family: [
      { word: "mitigation", pos: "n.", cn: "缓解" },
      { word: "mitigating", pos: "adj.", cn: "减轻的" }
    ],
    mnemonic: "mit（软）+ -igate → 使变软 → 缓和。",
    topics: ["policy", "environment", "technology"],
    tags: ["写作高频", "易混"],
    exam: "作文建议段；替换 reduce the risk / impact。",
    writing: [
      {
        promptId: "w2025-06-1",
        use: "提出应对自动化冲击的具体政策方向。",
        sentence: "Governments can mitigate job losses through portable benefits and targeted retraining, but only if funding arrives before the layoffs do.",
        note: "portable benefits 是政策术语；before the layoffs do 用 do 替代动词，简洁。"
      },
      {
        promptId: "w2025-06-3",
        use: "谈社交媒体时，提出平台层面的缓解措施。",
        sentence: "Labeling algorithms and limiting infinite scroll may mitigate some harm, but they do not address the business model that produces it.",
        note: "may... but they do not... 是“有限有效”句式，避免简单站队。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "nuanced",
    word: "nuanced",
    phonetic: { uk: "/ˈnjuː.ɑːnst/", us: "/ˈnuː.ɑːnst/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "细致入微的，有细微差别的", en: "showing careful attention to subtle differences" }
    ],
    nuance: "形容观点、理解、讨论“不是非黑即白”；比 detailed 更强调“注意到细微差别”。写作中可用于评价或结尾，但要解释具体差别，否则空泛。",
    examples: [
      { en: "A nuanced view of social media recognizes both its capacity to connect and its tendency to polarize.", cn: "对社交媒体的细致看法既看到它连接人的能力，也看到它加剧对立的倾向。", type: "original" },
      { en: "The issue is more nuanced than the headline suggests.", cn: "这个问题比标题所暗示的更复杂微妙。", type: "original" }
    ],
    collocations: [
      { en: "a nuanced view", cn: "细致的观点" },
      { en: "a nuanced understanding", cn: "深入细致的理解" },
      { en: "more nuanced than ...", cn: "比……更微妙" }
    ],
    confusables: [
      { word: "nuanced / neutral", note: "neutral = 中立的；nuanced = 有细微差别的。" },
      { word: "nuanced / subtle", note: "subtle = 微妙的、不易察觉的；nuanced = 有层次、有细微差别的。" }
    ],
    family: [
      { word: "nuance", pos: "n.", cn: "细微差别" }
    ],
    mnemonic: "nuance（细微差别）+ -ed → 有细微差别的。",
    topics: ["argumentation", "media", "communication"],
    tags: ["写作高分", "思辨"],
    exam: "作文中展示思辨；替换 it is complicated。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "在社交媒体题里提出一个不走极端的判断。",
        sentence: "A nuanced view of social media does not deny its benefits; it asks why those benefits are distributed so unevenly.",
        note: "does not deny...; it asks... 是成熟的让步—推进；distributed unevenly 引入公平维度。"
      },
      {
        promptId: "w2024-06-1",
        use: "谈数字素养时，强调理解信息的复杂性。",
        sentence: "Digital literacy requires a nuanced understanding of how platforms profit from attention, not just the ability to spot fake news.",
        note: "not just the ability to... 形成递进；profit from attention 点出机制。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "paradox",
    word: "paradox",
    phonetic: { uk: "/ˈpær.ə.dɒks/", us: "/ˈper.ə.dɑːks/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "悖论；看似矛盾却可能成立的现象", en: "a situation or statement that seems impossible because it contains two opposite ideas, but may still be true" }
    ],
    nuance: "不是普通“矛盾”，而是“表面上自相矛盾，实际可能揭示真相”。常见 the paradox of..., a seeming paradox。写作中用于引出反直觉现象。",
    examples: [
      { en: "The paradox of choice is that more options can make decisions harder rather than easier.", cn: "选择的悖论是：更多选项可能让决定更难，而不是更容易。", type: "original" },
      { en: "It is a paradox that the most connected generation often reports the deepest loneliness.", cn: "最互联的一代却常报告最深的孤独，这是一个悖论。", type: "original" }
    ],
    collocations: [
      { en: "the paradox of ...", cn: "……的悖论" },
      { en: "a seeming paradox", cn: "表面上的悖论" },
      { en: "it is a paradox that ...", cn: "……是个悖论" }
    ],
    confusables: [
      { word: "paradox / contradiction", note: "contradiction = 直接矛盾、不一致；paradox = 看似矛盾但可能成立的现象。" },
      { word: "paradox / dilemma", note: "dilemma 是两难选择；paradox 是反直觉的现象或陈述。" }
    ],
    family: [
      { word: "paradoxical", pos: "adj.", cn: "自相矛盾的" },
      { word: "paradoxically", pos: "adv.", cn: "看似矛盾地" }
    ],
    mnemonic: "para-（相反）+ dox（观点）→ 与常识相反的观点。",
    topics: ["society", "media", "philosophy"],
    tags: ["写作高分", "思辨"],
    exam: "作文开头或结尾引出反直觉现象；不要与 contradiction 混用。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "用“连接的悖论”打开社交媒体题的结尾。",
        sentence: "The paradox of social media is that it connects us to more people while making it harder to be known by any of them.",
        note: "connects... while making... 对比；be known by 比 know 更深刻。"
      },
      {
        promptId: "w2024-12-2",
        use: "谈大学选择时，指出选择过多的反直觉后果。",
        sentence: "The paradox of choice is that too many options can leave students paralyzed rather than liberated.",
        note: "paralyzed rather than liberated 是对比；适合放在现象解释段。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "paramount",
    word: "paramount",
    phonetic: { uk: "/ˈpær.ə.maʊnt/", us: "/ˈper.ə.maʊnt/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "至关重要的，首要的", en: "more important than anything else" }
    ],
    nuance: "正式，比 important 更强；常见 be paramount / of paramount importance。写作中用于强调优先级，但不要每段都用。不要与 amount 混淆。",
    examples: [
      { en: "When public trust is at stake, transparency is paramount.", cn: "当公众信任受到威胁时，透明至关重要。", type: "original" },
      { en: "The committee argued that safety should be paramount in the design of autonomous vehicles.", cn: "委员会认为，自动驾驶汽车的设计应以安全为首要。", type: "original" }
    ],
    collocations: [
      { en: "be paramount", cn: "至关重要" },
      { en: "of paramount importance", cn: "至关重要" },
      { en: "safety is paramount", cn: "安全第一" }
    ],
    confusables: [
      { word: "paramount / amount", note: "amount = 数量；paramount = 首要的。拼写相近。" },
      { word: "paramount / dominant", note: "dominant = 占主导地位的；paramount = 最重要的。" }
    ],
    family: [
      { word: "paramountcy", pos: "n.", cn: "最高地位（少用）" }
    ],
    mnemonic: "para-（超越）+ mount（山）→ 高过山顶 → 至高无上。",
    topics: ["policy", "ethics", "safety"],
    tags: ["写作高分", "正式"],
    exam: "作文中强调优先级；替换 most important。",
    writing: [
      {
        promptId: "w2025-12-1",
        use: "在“中国梦”题里强调发展不能牺牲什么。",
        sentence: "If the Chinese Dream is to be more than a slogan, the well-being of ordinary people must remain paramount.",
        note: "If... is to be more than... 是条件句；remain paramount 简洁有力。"
      },
      {
        promptId: "w2025-12-2",
        use: "谈教师影响时，把学生成长放在评价体系之上。",
        sentence: "Good teachers treat student growth as paramount, even when the system rewards something else.",
        note: "even when... 让步；the system rewards something else 暗含批评。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "pervasive",
    word: "pervasive",
    phonetic: { uk: "/pəˈveɪ.sɪv/", us: "/pɚˈveɪ.sɪv/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "无处不在的，普遍渗透的（常含负面）", en: "present or noticeable in every part of a thing or place" }
    ],
    nuance: "形容问题、影响、技术、氛围“渗透到各个角落”，常带批评意味。比 common 更强，强调“难以逃避”。不要与 persuasive（有说服力的）混淆。",
    examples: [
      { en: "The influence of algorithms is now so pervasive that we rarely notice it.", cn: "算法的影响如今无处不在，我们却很少察觉。", type: "original" },
      { en: "Loneliness can be pervasive even in a city full of people.", cn: "即使在人潮拥挤的城市，孤独也可能无处不在。", type: "original" }
    ],
    collocations: [
      { en: "pervasive influence", cn: "无处不在的影响" },
      { en: "a pervasive problem", cn: "普遍存在的问题" },
      { en: "become pervasive", cn: "变得无处不在" }
    ],
    confusables: [
      { word: "pervasive / persuasive", note: "persuasive = 有说服力的；pervasive = 无处不在的。高频拼写混淆。" },
      { word: "pervasive / prevalent", note: "prevalent 指“普遍存在的”，较中性；pervasive 更强调渗透性和难以逃避。" }
    ],
    family: [
      { word: "pervade", pos: "v.", cn: "渗透，弥漫" },
      { word: "pervasiveness", pos: "n.", cn: "普遍性" }
    ],
    mnemonic: "per-（贯穿）+ vade（走）→ 走遍每个角落 → 无处不在。",
    topics: ["media", "technology", "society"],
    tags: ["写作高分", "易混"],
    exam: "作文中描述技术或问题普遍存在；替换 common。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "说明社交媒体已不是“一个应用”，而是环境。",
        sentence: "Social media has become so pervasive that its absence now feels like a form of invisibility.",
        note: "so... that... 结果句；its absence feels like invisibility 有思辨感。"
      },
      {
        promptId: "w2025-06-1",
        use: "谈 AI 时，指出它已渗透到日常决策。",
        sentence: "AI is already pervasive in decisions we rarely associate with machines, from loan approval to the order of search results.",
        note: "from... to... 举例；rarely associate with machines 形成反差。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "prevail",
    word: "prevail",
    phonetic: { uk: "/prɪˈveɪl/", us: "/prɪˈveɪl/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "盛行，普遍存在；占上风，获胜", en: "to exist or be common; to win or gain control" }
    ],
    nuance: "不及物；prevail over sb/sth = 战胜；prevail in/among = 盛行。比 win 更正式，常指观念、风气、制度占上风。写作中用于结论或趋势。",
    examples: [
      { en: "Optimism prevailed despite the disappointing results.", cn: "尽管结果令人失望，乐观情绪仍占上风。", type: "original" },
      { en: "The belief that hard work guarantees success still prevails in many cultures.", cn: "努力必然带来成功的观念在许多文化中仍然盛行。", type: "original" }
    ],
    collocations: [
      { en: "prevail over ...", cn: "战胜……" },
      { en: "prevail in ...", cn: "在……盛行" },
      { en: "still prevail", cn: "仍然盛行" }
    ],
    confusables: [
      { word: "prevail / prevalent", note: "prevalent 是形容词“普遍的”；prevail 是动词“盛行/获胜”。高频词性混淆。" },
      { word: "prevail / dominate", note: "dominate 更强调控制力；prevail 更强调“最终占上风”或“普遍存在”。" }
    ],
    family: [
      { word: "prevailing", pos: "adj.", cn: "盛行的" },
      { word: "prevalence", pos: "n.", cn: "普遍程度" }
    ],
    mnemonic: "pre-（在前）+ vail（力量）→ 力量在前 → 占上风。",
    topics: ["society", "culture", "argumentation"],
    tags: ["词性易混", "写作"],
    exam: "作文中描述趋势或观念；注意 prevail vs. prevalent。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "谈社交媒体时，指出错误信息为何占上风。",
        sentence: "Falsehood often prevails not because it is more convincing, but because it travels faster.",
        note: "not because... but because... 是清晰的因果对比；travels faster 具体。"
      },
      {
        promptId: "w2025-12-1",
        use: "在“中国梦”题里写一种应当占上风的价值。",
        sentence: "If hard work is to prevail over privilege, institutions must reward effort consistently, not just rhetorically.",
        note: "If... is to prevail over... 条件句；not just rhetorically 有力度。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "scrutiny",
    word: "scrutiny",
    phonetic: { uk: "/ˈskruː.tɪ.ni/", us: "/ˈskruː.t̬ən.i/" },
    pos: "n.",
    senses: [
      { pos: "n.", cn: "仔细审查，监督", en: "careful and detailed examination of something" }
    ],
    nuance: "不可数；under scrutiny / come under scrutiny / intense public scrutiny。比 examination 更强调“挑剔、严格的审视”。写作中谈媒体或公众监督。",
    examples: [
      { en: "The algorithm came under scrutiny after several biased decisions were exposed.", cn: "几起有偏见的决策曝光后，该算法受到了严格审查。", type: "original" },
      { en: "Scientific claims should withstand scrutiny, not rely on authority.", cn: "科学主张应经得起审视，而不是依赖权威。", type: "original" }
    ],
    collocations: [
      { en: "under scrutiny", cn: "受到审查" },
      { en: "public scrutiny", cn: "公众监督" },
      { en: "withstand scrutiny", cn: "经得起审视" }
    ],
    confusables: [
      { word: "scrutiny / examination", note: "examination 更中性；scrutiny 更严格、更挑剔。" },
      { word: "scrutiny / security", note: "security = 安全；scrutiny = 审查。拼写不同，注意别混。" }
    ],
    family: [
      { word: "scrutinize", pos: "v.", cn: "仔细审查" }
    ],
    mnemonic: "scrutin（翻找杂物）+ -y → 翻来覆去地检查。",
    topics: ["media", "research", "policy"],
    tags: ["写作高频", "监督"],
    exam: "作文中谈公众监督或信息核查；注意不可数。",
    writing: [
      {
        promptId: "w2024-06-1",
        use: "谈数字素养时，强调信息需要被审视。",
        sentence: "In an age when anyone can publish, every claim deserves scrutiny before it is shared.",
        note: "In an age when... 开头；before it is shared 用被动，简洁。"
      },
      {
        promptId: "w2025-06-3",
        use: "谈平台责任时，提出算法应接受外部审查。",
        sentence: "Platforms that shape public conversation should submit their algorithms to independent scrutiny, not self-assessment.",
        note: "shape public conversation 是重要搭配；not self-assessment 对比。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "undermine",
    word: "undermine",
    phonetic: { uk: "/ˌʌn.dəˈmaɪn/", us: "/ˌʌn.dɚˈmaɪn/" },
    pos: "v.",
    senses: [
      { pos: "v.", cn: "削弱，逐渐破坏（信心、权威、努力）", en: "to gradually make someone or something less effective or confident" }
    ],
    nuance: "及物；undermine confidence / trust / authority / efforts。比 weaken 更强调“从根基上、暗中地削弱”。写作中分析负面机制。",
    examples: [
      { en: "Constant criticism can undermine a student's confidence far more effectively than a single failure.", cn: "持续批评比一次失败更能摧毁学生的信心。", type: "original" },
      { en: "If universities reward only publication, they may undermine the very teaching they claim to value.", cn: "如果大学只奖励发表，可能会削弱它们声称重视的教学。", type: "original" }
    ],
    collocations: [
      { en: "undermine confidence", cn: "削弱信心" },
      { en: "undermine trust", cn: "破坏信任" },
      { en: "undermine efforts", cn: "削弱努力" }
    ],
    confusables: [
      { word: "undermine / underline", note: "underline = 强调、在下面画线；undermine = 削弱。拼写相近。" },
      { word: "undermine / weaken", note: "weaken 更中性；undermine 更强调从根基上破坏。" }
    ],
    family: [
      { word: "undermining", pos: "adj.", cn: "破坏性的" }
    ],
    mnemonic: "under（下面）+ mine（挖矿）→ 从下面挖空 → 削弱。",
    topics: ["psychology", "education", "media"],
    tags: ["写作高频", "易混"],
    exam: "作文中分析负面机制；替换 weaken。",
    writing: [
      {
        promptId: "w2025-06-3",
        use: "谈社交媒体对心理的影响时，指出比较文化的作用。",
        sentence: "Constant exposure to curated lives can undermine self-esteem without ever producing a single memorable insult.",
        note: "curated lives 是高频表达；without ever producing... 有反讽效果。"
      },
      {
        promptId: "w2024-12-1",
        use: "谈自律时，指出环境如何悄悄破坏计划。",
        sentence: "A cluttered environment undermines self-discipline by making the easiest choice the wrong one.",
        note: "by making... the wrong one 说明机制；cluttered 具体。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  },
  {
    id: "unprecedented",
    word: "unprecedented",
    phonetic: { uk: "/ʌnˈpres.ɪ.den.tɪd/", us: "/ʌnˈpres.ə.den.t̬ɪd/" },
    pos: "adj.",
    senses: [
      { pos: "adj.", cn: "前所未有的，空前的", en: "never having happened or existed before" }
    ],
    nuance: "形容变化、速度、规模、挑战；比 new 强得多，强调“历史上没有先例”。写作中用于开头引出时代背景，但不要滥用，否则夸张。",
    examples: [
      { en: "The speed of AI adoption is unprecedented, which is why regulation struggles to keep up.", cn: "AI 采用速度前所未有，这也是监管难以跟上的原因。", type: "original" },
      { en: "The pandemic created an unprecedented demand for online education.", cn: "疫情创造了前所未有的在线教育需求。", type: "original" }
    ],
    collocations: [
      { en: "unprecedented change", cn: "前所未有的变化" },
      { en: "unprecedented scale", cn: "空前的规模" },
      { en: "unprecedented challenge", cn: "前所未有的挑战" }
    ],
    confusables: [
      { word: "unprecedented / unprejudiced", note: "unprejudiced = 无偏见的；unprecedented = 前所未有的。拼写相近。" },
      { word: "unprecedented / extraordinary", note: "extraordinary = 非凡的；unprecedented = 没有先例的。" }
    ],
    family: [
      { word: "precedent", pos: "n.", cn: "先例" },
      { word: "unprecedentedly", pos: "adv.", cn: "前所未有地" }
    ],
    mnemonic: "un-（不）+ precedent（先例）+ -ed → 没有先例的。",
    topics: ["technology", "society", "economy"],
    tags: ["写作高分", "时代背景"],
    exam: "作文开头描述时代变化；替换 never seen before。",
    writing: [
      {
        promptId: "w2025-06-1",
        use: "用“速度前所未有”打开 AI 与就业题。",
        sentence: "The scale of AI adoption is unprecedented, but the human need for meaning and security is not new at all.",
        note: "unprecedented / not new at all 对比，避免一味渲染技术。"
      },
      {
        promptId: "w2025-12-1",
        use: "在“中国梦”题里写时代机遇，但不空喊。",
        sentence: "Young people today face unprecedented opportunities, yet opportunities are not the same as a sense of direction.",
        note: "yet 转折；opportunities are not the same as... 是思辨句。"
      }
    ],
    source: { dict: "Cambridge Dictionary", note: "音标与核心义核对；例句原创。" }
  }
];
