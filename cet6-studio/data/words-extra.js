/* 六级冲刺台 · 词卡增强数据
   形近 / 易混、同义 / 反义、派生、更多例句、六级作文搭配。
   与 data/words.js 合并使用；新增词时可在这里追加。 */
window.CET6_WORD_EXTRA = {
  advocate: {
    synonyms: [
      ["champion", "v.", "拥护，积极支持", "比 support 更有行动感，常指公开为某事奔走"],
      ["support", "v.", "支持", "最通用；可指态度、资金或实际行动"],
      ["endorse", "v.", "公开赞同，背书", "常指正式认可某主张、产品或候选人"]
    ],
    antonyms: [
      ["oppose", "v.", "反对", "最直接的反义，常指明确反对某项计划"],
      ["discourage", "v.", "阻止，不鼓励", "语气比 oppose 弱，强调让人打消念头"]
    ],
    derivatives: [
      ["advocacy", "n.", "倡导，拥护"],
      ["advocative", "adj.", "倡导的（少用）"],
      ["advocacy group", "n.", "倡导团体"]
    ],
    examples: [
      { en: "The report advocates treating digital literacy as a basic right rather than an optional skill.", cn: "这份报告主张把数字素养视为基本权利，而不是可有可无的技能。", type: "original" },
      { en: "She advocates for students who are too shy to speak in class.", cn: "她为那些课堂上不敢发言的学生发声。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "advocate doing sth", cn: "主张做某事", note: "后接动名词，不接 to do。", example: "I would advocate starting career preparation in the first year." },
      { pattern: "advocate for ...", cn: "为……发声/争取", note: "for 后接人或群体，语气比 support 更强。", example: "Universities should advocate for equal access to internships." },
      { pattern: "be an advocate of ...", cn: "是……的倡导者", note: "适合在开头或结尾表明立场。", example: "She is a strong advocate of lifelong learning." }
    ],
    confusables: [
      { word: "avocation", note: "avocation = 副业、爱好；advocate = 提倡/倡导者。拼写只差两个字母，意思完全不同。" }
    ]
  },
  alleviate: {
    synonyms: [
      ["relieve", "v.", "缓解，减轻", "最通用，常接 pain、pressure、stress"],
      ["ease", "v.", "减轻，缓和", "语气较轻，常指让困难不那么紧"],
      ["mitigate", "v.", "减轻（影响、风险）", "更正式，常接 impact、risk、damage"]
    ],
    antonyms: [
      ["aggravate", "v.", "加重，使恶化", "常接病情、问题、矛盾"],
      ["exacerbate", "v.", "使加剧", "比 aggravate 更正式，常用于社会问题"],
      ["worsen", "v.", "使变坏", "最通用的反义动词"]
    ],
    derivatives: [
      ["alleviation", "n.", "缓解，减轻"],
      ["alleviative", "adj.", "缓解性的"],
      ["alleviator", "n.", "缓解物/缓解者"]
    ],
    examples: [
      { en: "Better public transport can alleviate congestion in the city center.", cn: "更好的公共交通可以缓解市中心的拥堵。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "alleviate the pressure on ...", cn: "减轻对……的压力", note: "pressure 前常加 the；on 后接人或系统。", example: "Online services can alleviate the pressure on crowded hospitals." },
      { pattern: "alleviate poverty / stress / congestion", cn: "缓解贫困/压力/拥堵", note: "宾语通常是负面事物，不能接 happy。", example: "The program aims to alleviate poverty in rural areas." },
      { pattern: "do little to alleviate ...", cn: "对缓解……作用不大", note: "适合在主体段做批评，比 not solve 更精确。", example: "Telling students to relax does little to alleviate the pressure they face." }
    ],
    confusables: [
      { word: "alleviation / elevation", note: "elevation = 提升、海拔；alleviation = 缓解。两者拼写只差一个字母，含义相反。" }
    ]
  },
  ambiguous: {
    synonyms: [
      ["unclear", "adj.", "不清楚的", "最通用，语气比 ambiguous 弱"],
      ["equivocal", "adj.", "模棱两可的", "正式，常形容表态、结果"],
      ["vague", "adj.", "含糊的", "强调信息不具体，不一定有多种解释"]
    ],
    antonyms: [
      ["clear", "adj.", "清楚的", "最直接的反义"],
      ["explicit", "adj.", "明确的", "强调把话说透，不留解释空间"],
      ["unambiguous", "adj.", "无歧义的", "最精确的反义，常用于定义、说明"]
    ],
    derivatives: [
      ["ambiguity", "n.", "歧义，模糊"],
      ["ambiguously", "adv.", "含糊地"],
      ["unambiguous", "adj.", "明确的，无歧义的"]
    ],
    examples: [
      { en: "The contract contains several ambiguous clauses that could be read in different ways.", cn: "这份合同有几条可以作不同解读的模糊条款。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "an ambiguous attitude toward ...", cn: "对……态度暧昧", note: "比 unclear attitude 更精确，暗示可能有多种立场。", example: "The company has maintained an ambiguous attitude toward remote work." },
      { pattern: "leave the issue ambiguous", cn: "把问题悬置/含糊处理", note: "适合批评政策或表态不彻底。", example: "The report leaves the most important question ambiguous." },
      { pattern: "avoid ambiguous wording", cn: "避免歧义措辞", note: "建议类作文可直接使用。", example: "Legislation should avoid ambiguous wording that invites different interpretations." }
    ],
    confusables: [
      { word: "ambitious", note: "ambitious = 有雄心的；ambiguous = 模棱两可的。拼写相近，含义无关。" }
    ]
  },
  articulate: {
    synonyms: [
      ["eloquent", "adj.", "雄辩的，有感染力的", "更强调打动听众，不只清楚"],
      ["coherent", "adj.", "连贯的", "强调逻辑前后一致"],
      ["expressive", "adj.", "有表现力的", "可用于语言、表情、艺术"]
    ],
    antonyms: [
      ["inarticulate", "adj.", "表达不清的", "最直接的反义"],
      ["incoherent", "adj.", "不连贯的", "强调逻辑断裂"],
      ["tongue-tied", "adj.", "语塞的", "口语化，常形容紧张说不出话"]
    ],
    derivatives: [
      ["articulation", "n.", "表达；发音"],
      ["articulately", "adv.", "清晰地"],
      ["inarticulate", "adj.", "表达不清的"]
    ],
    examples: [
      { en: "She articulated her concerns without blaming anyone in the room.", cn: "她说清了自己的担忧，却没有责怪在场的任何人。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "articulate one's views / concerns", cn: "清晰表达观点/担忧", note: "比 say 更正式，适合教育、职场类作文。", example: "Students should be encouraged to articulate their concerns in class." },
      { pattern: "be articulate about ...", cn: "善于表达……", note: "形容词后接 about，常形容人。", example: "Good leaders are articulate about the values they expect others to follow." },
      { pattern: "help students articulate ...", cn: "帮助学生表达……", note: "适合写教师影响、教育改革。", example: "Teachers help students articulate ideas they did not know they had." }
    ],
    confusables: [
      { word: "inarticulate", note: "inarticulate = 表达不清的；articulate = 表达清晰的。注意前缀 in- 让意思反转，不是“不发音”。" }
    ]
  },
  attribute: {
    synonyms: [
      ["ascribe", "v.", "归因于", "比 attribute 更正式，常带主观判断"],
      ["credit", "v.", "把……归于", "常指把成就归功于某人"],
      ["assign", "v.", "分配；归因", "用于原因时较生硬，更多指分配任务"]
    ],
    antonyms: [
      ["deny", "v.", "否认", "否认某种归因或关联"],
      ["dissociate", "v.", "使分离，撇清", "强调切断与某事的联系"]
    ],
    derivatives: [
      ["attribution", "n.", "归因"],
      ["attributable", "adj.", "可归因的"],
      ["misattribute", "v.", "错误归因"]
    ],
    examples: [
      { en: "Researchers attribute the decline in sales to changes in consumer habits.", cn: "研究人员把销量下降归因于消费习惯的变化。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "attribute A to B", cn: "把 A 归因于 B", note: "写作分析原因的核心句式；注意 to 是介词。", example: "It is tempting to attribute success to talent, but effort matters more." },
      { pattern: "be attributed to ...", cn: "被归因于……", note: "被动形式适合客观陈述研究结论。", example: "The improvement is largely attributed to better teacher training." },
      { pattern: "attribute success to luck", cn: "把成功归因于运气", note: "可用来引出反驳：这种归因忽略了努力。", example: "People who attribute success to luck often underestimate the role of discipline." }
    ],
    confusables: [
      { word: "attribution / retribution", note: "retribution = 报应、惩罚；attribution = 归因。拼写相近，含义完全不同。" }
    ]
  },
  compelling: {
    synonyms: [
      ["convincing", "adj.", "令人信服的", "最通用，语气比 compelling 弱"],
      ["persuasive", "adj.", "有说服力的", "强调能改变读者立场"],
      ["gripping", "adj.", "引人入胜的", "多形容故事、影片，强调抓住注意力"]
    ],
    antonyms: [
      ["unconvincing", "adj.", "不令人信服的", "最直接的反义"],
      ["weak", "adj.", "无力的", "常形容论据、理由"],
      ["tedious", "adj.", "乏味的", "强调让人失去兴趣"]
    ],
    derivatives: [
      ["compel", "v.", "迫使"],
      ["compulsion", "n.", "强迫；冲动"],
      ["compulsory", "adj.", "强制的，必修的"]
    ],
    examples: [
      { en: "The documentary makes a compelling case for investing in public transport.", cn: "这部纪录片为投资公共交通提出了有力论据。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "a compelling reason to ...", cn: "做……的充分理由", note: "比 a good reason 更有力度。", example: "There is a compelling reason to teach digital literacy early." },
      { pattern: "make a compelling case for ...", cn: "为……提出有力论据", note: "适合议论文主体段。", example: "The report makes a compelling case for integrating theory with practice." },
      { pattern: "compelling evidence that ...", cn: "有力证据表明……", note: "常与 that 从句连用。", example: "There is compelling evidence that sleep affects memory." }
    ],
    confusables: [
      { word: "competing", note: "competing = 相互竞争的；compelling = 令人信服的。拼写相近，含义不同。" }
    ]
  },
  comprehensive: {
    synonyms: [
      ["thorough", "adj.", "彻底的", "强调细致、没有遗漏"],
      ["extensive", "adj.", "广泛的", "强调覆盖范围大"],
      ["all-inclusive", "adj.", "包罗万象的", "常形容套餐、方案"]
    ],
    antonyms: [
      ["partial", "adj.", "部分的", "最直接的反义"],
      ["limited", "adj.", "有限的", "强调范围或资源受限"],
      ["narrow", "adj.", "狭窄的", "强调覆盖面小"]
    ],
    derivatives: [
      ["comprehend", "v.", "理解"],
      ["comprehension", "n.", "理解力"],
      ["comprehensively", "adv.", "全面地"]
    ],
    examples: [
      { en: "The report offers a comprehensive overview of the policy's effects.", cn: "这份报告全面概述了该政策的影响。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "a comprehensive review / strategy / reform", cn: "全面综述/战略/改革", note: "常修饰需要覆盖多个方面的名词。", example: "The government promised a comprehensive review of the education system." },
      { pattern: "comprehensive support for ...", cn: "对……的全面支持", note: "适合写学校、政策、社会保障。", example: "Students need comprehensive support, from advising to mental health services." },
      { pattern: "take a comprehensive approach to ...", cn: "对……采取综合方法", note: "比 solve 更成熟，强调多管齐下。", example: "Cities must take a comprehensive approach to reducing congestion." }
    ],
    confusables: [
      { word: "comprehension", note: "comprehension = 理解力；comprehensive = 全面的。拼写相近，词性和含义不同。" }
    ]
  },
  concede: {
    synonyms: [
      ["admit", "v.", "承认", "最通用，语气比 concede 轻"],
      ["acknowledge", "v.", "承认，认可", "更正式，常指承认事实或价值"],
      ["grant", "v.", "承认；授予", "用于让步时较正式，常接 that 从句"]
    ],
    antonyms: [
      ["deny", "v.", "否认", "最直接的反义"],
      ["dispute", "v.", "质疑，争论", "强调不认同对方的说法"],
      ["insist", "v.", "坚持", "强调不肯让步"]
    ],
    derivatives: [
      ["concession", "n.", "让步；优惠"],
      ["concessive", "adj.", "让步的（语法）"],
      ["concededly", "adv.", "公认地（少用）"]
    ],
    examples: [
      { en: "She conceded that the plan had flaws but defended its overall direction.", cn: "她承认计划有缺陷，但为其总体方向辩护。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "concede that ...", cn: "承认……", note: "让步段核心句式，比 admit 更正式。", example: "Even critics concede that the reform has improved access." },
      { pattern: "concede defeat", cn: "承认失败", note: "固定搭配，不写 concede failure。", example: "The company conceded defeat after the court ruling." },
      { pattern: "One must concede that ...", cn: "必须承认……", note: "适合在结尾前做让步，显示思辨。", example: "One must concede that technology has made some jobs obsolete." }
    ],
    confusables: [
      { word: "concession / confession", note: "confession = 坦白、忏悔；concession = 让步、优惠。拼写相近，含义不同。" }
    ]
  },
  conducive: {
    synonyms: [
      ["favorable", "adj.", "有利的", "最通用的近义，不强制接 to"],
      ["beneficial", "adj.", "有益的", "强调带来好处"],
      ["helpful", "adj.", "有帮助的", "语气最轻，较口语"]
    ],
    antonyms: [
      ["detrimental", "adj.", "有害的", "常接 to，语气正式"],
      ["unfavorable", "adj.", "不利的", "最直接的反义"],
      ["hostile", "adj.", "敌对的，不利的", "语气更强，常形容环境"]
    ],
    derivatives: [
      ["conduce", "v.", "有助于（正式，少用）"],
      ["conduciveness", "n.", "有益性"],
      ["inconducive", "adj.", "不利的（少用）"]
    ],
    examples: [
      { en: "A predictable schedule is conducive to sustained study.", cn: "可预测的日程有利于持续学习。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "be conducive to learning / growth / creativity", cn: "有利于学习/成长/创造力", note: "固定接 to；to 后接名词或动名词。", example: "A quiet environment is conducive to deep work." },
      { pattern: "an environment conducive to ...", cn: "有利于……的环境", note: "常作后置定语，适合教育、职场类作文。", example: "Schools should create an environment conducive to independent learning." },
      { pattern: "create conditions conducive to ...", cn: "创造有利于……的条件", note: "比 make it easy 更正式。", example: "Policy should create conditions conducive to long-term innovation." }
    ],
    confusables: [
      { word: "conduce", note: "conduce 是动词“有助于”；conducive 是形容词“有助于的”。注意词性，不要写 be conduce to。" }
    ]
  },
  consensus: {
    synonyms: [
      ["agreement", "n.", "一致，协议", "最通用，可指正式协议"],
      ["accord", "n.", "一致；协定", "更正式，常指国家或组织之间"],
      ["unanimity", "n.", "全体一致", "强调没有反对票，语气最强"]
    ],
    antonyms: [
      ["disagreement", "n.", "分歧", "最直接的反义"],
      ["discord", "n.", "不和", "强调关系紧张"],
      ["division", "n.", "分裂，分歧", "常指群体被分成两派"]
    ],
    derivatives: [
      ["consensual", "adj.", "双方同意的"],
      ["consensus-based", "adj.", "基于共识的"],
      ["consensually", "adv.", "经双方同意地"]
    ],
    examples: [
      { en: "There is no consensus on how to measure the program's success.", cn: "对于如何衡量该项目的成功，尚无共识。", type: "original" }
    ],
    writingPatterns: [
      { pattern: "reach / build / form a consensus", cn: "达成/建立共识", note: "reach 最常用；consensus 前可加 a。", example: "The committee failed to reach a consensus on funding." },
      { pattern: "a growing consensus that ...", cn: "越来越多的人认为……", note: "适合开头引出普遍看法。", example: "There is a growing consensus that digital literacy should be taught in school." },
      { pattern: "consensus on / about ...", cn: "关于……的共识", note: "on/about 后接名词或动名词。", example: "There is little consensus about what counts as success." }
    ],
    confusables: [
      { word: "concensus", note: "拼写错误；正确拼写是 consensus，中间是 -sen-，不是 -cen-。" }
    ]
  }
};
