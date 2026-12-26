/* 用法工坊 · 作文常用意图表达与高级替换（2026-11-13，v76）
   全部为本项目自写内容：中文意图是按六级作文常见动作归纳的，英文搭配逐条对照
   Cambridge / Oxford Learner's / Collins 等学习型词典的条目与搭配表核验，
   例句与中文翻译均为原创。不收录任何外部语料原文。
   结构：
     groups[].items[]: { id, cn 中文意图, en 主表达, alt[] 可接受替换,
                         example 原创例句, exampleCn 例句翻译, note 用法/易错点 }
     upgrades[]:        { id, from 常见词, cn 常见词释义, to[{en,cn}], note 差别, example, exampleCn }
   校验：python scripts/check_usage_essay.py */
window.CET6_USAGE_ESSAY = {
  meta: {
    version: "2026-11-13",
    note: "意图表达按作文主题分组；英文搭配对照学习型词典核验，例句原创。替换词只给在该语境下成立的写法，不主张一词万能替换。"
  },
  groups: [
    {
      id: "edu",
      title: "教育与成长",
      hint: "写学习、校园、能力提升与个人成长时，从这里取动词搭配。",
      items: [
        {
          id: "edu-01",
          cn: "熟练掌握一项技能",
          en: "be proficient in a skill",
          alt: ["have a good command of a skill"],
          example: "Students who are proficient in a practical skill tend to adapt faster to the workplace.",
          exampleCn: "熟练掌握一项实用技能的学生往往能更快适应职场。",
          note: "proficient 常接 in + 名词或动名词；接具体动作时也可用 proficient at doing，例如 proficient at typing。"
        },
        {
          id: "edu-02",
          cn: "开阔眼界 / 拓展知识面",
          en: "broaden one's horizons",
          alt: ["broaden the scope of knowledge", "expand one's knowledge base", "enrich one's repertoire"],
          example: "Studying abroad broadened her horizons and changed the way she saw the world.",
          exampleCn: "留学开阔了她的眼界，也改变了她看世界的方式。",
          note: "horizons 用复数；horizon 单数是“地平线”或“即将发生的事”。不要写成 broaden one's horizon。broaden the scope of knowledge 直译色彩较重但考场可用；expand one's knowledge base 更自然；enrich one's repertoire 强调丰富技能或知识储备（repertoire 本义是曲目、全部本领），写能力提升时很出彩。"
        },
        {
          id: "edu-03",
          cn: "为……打下扎实基础",
          en: "lay a solid foundation for",
          alt: ["build a solid foundation for"],
          example: "A solid foundation in mathematics makes advanced courses far less intimidating.",
          exampleCn: "扎实的数学基础会让高阶课程远没有那么可怕。",
          note: "lay 的过去式是 laid；foundation 可数，常与 for 连用。"
        },
        {
          id: "edu-04",
          cn: "培养独立思考能力",
          en: "cultivate the ability to think independently",
          alt: ["develop independent thinking"],
          example: "Small-group discussions are intended to cultivate the ability to think independently.",
          exampleCn: "小组讨论旨在培养独立思考的能力。",
          note: "cultivate 多搭配能力、习惯、兴趣等抽象名词，不用于具体物品。"
        },
        {
          id: "edu-05",
          cn: "激发学习兴趣",
          en: "spark an interest in learning",
          alt: ["stimulate interest in learning"],
          example: "A well-designed project can spark an interest in learning that lectures rarely produce.",
          exampleCn: "一个设计良好的项目能激发讲座很难带来的学习兴趣。",
          note: "spark 强调“点燃”，比 make 具体；interest 在此不可数。"
        },
        {
          id: "edu-06",
          cn: "把知识用到实践中",
          en: "put knowledge into practice",
          alt: ["apply knowledge in practice"],
          example: "Internships give students a chance to put knowledge into practice.",
          exampleCn: "实习给了学生把知识用于实践的机会。",
          note: "put ... into practice 是固定搭配；practice 在此不可数。"
        },
        {
          id: "edu-07",
          cn: "因材施教",
          en: "teach students according to their aptitude",
          alt: ["tailor teaching to students' needs"],
          example: "Teachers are encouraged to teach students according to their aptitude rather than to a single standard.",
          exampleCn: "教师被鼓励因材施教，而不是按一个标准教学。",
          note: "aptitude 指天资与倾向；日常写作里 tailor teaching to students' needs 更自然。"
        },
        {
          id: "edu-08",
          cn: "全面发展",
          en: "develop in an all-round way",
          alt: ["achieve all-round development"],
          example: "Schools should help students develop in an all-round way, not merely raise their test scores.",
          exampleCn: "学校应帮助学生全面发展，而不只是提高考试成绩。",
          note: "all-round 作定语，例如 all-round development；作状语用 in an all-round way。"
        },
        {
          id: "edu-09",
          cn: "理论与实践相结合",
          en: "integrate theory with practice",
          alt: ["combine theory with practice"],
          example: "The course integrates theory with practice through weekly laboratory work.",
          exampleCn: "这门课通过每周实验把理论与实践结合起来。",
          note: "integrate A with B；combine A with B 同义，语气略低。"
        },
        {
          id: "edu-10",
          cn: "提高学习效率",
          en: "improve learning efficiency",
          alt: ["study more efficiently"],
          example: "A fixed review schedule improves learning efficiency more reliably than last-minute cramming.",
          exampleCn: "固定的复习计划比考前突击更能稳定提高学习效率。",
          note: "efficiency 不可数；形容“效率高”用 efficient，不说 efficient efficiency。"
        },
        {
          id: "edu-11",
          cn: "养成良好习惯",
          en: "form a good habit",
          alt: ["develop a good habit"],
          example: "Reading for twenty minutes a day helps children form a good habit that lasts.",
          exampleCn: "每天阅读二十分钟能帮助孩子养成受用一生的好习惯。",
          note: "form / develop a habit of doing sth；habit 可数。"
        },
        {
          id: "edu-12",
          cn: "受益终身",
          en: "benefit someone for life",
          alt: ["be of lifelong benefit to someone"],
          example: "The discipline learned in team sports can benefit young people for life.",
          exampleCn: "在团队运动中学会的自律能让年轻人受益终身。",
          note: "benefit 作及物动词直接接人；名词结构用 be of benefit to sb。"
        },
        {
          id: "edu-13",
          cn: "激发潜能",
          en: "tap into one's potential",
          alt: ["unleash one's potential", "reach one's full potential"],
          example: "Project-based courses give students room to tap into their potential.",
          exampleCn: "项目制课程给学生留出了激发潜能的空间。",
          note: "tap into 的 into 不能省；unleash 语气更强，reach one's full potential 强调达到上限。"
        }
      ]
    },
    {
      id: "tech",
      title: "科技与生活",
      hint: "写人工智能、移动互联网、隐私与效率时，先定动作再选词。",
      items: [
        {
          id: "tech-01",
          cn: "让生活更便利",
          en: "make life more convenient",
          alt: ["add to the convenience of daily life"],
          example: "Mobile payment has made life more convenient, especially for people in remote areas.",
          exampleCn: "移动支付让生活更方便，尤其对偏远地区的人。",
          note: "convenient 不能形容人：不说 I am convenient，要说 It is convenient for sb to do sth。"
        },
        {
          id: "tech-02",
          cn: "人工智能取代人工",
          en: "artificial intelligence replaces human labor",
          alt: ["AI takes over routine tasks"],
          example: "Artificial intelligence is replacing human labor in repetitive tasks, but it still needs people to set goals.",
          exampleCn: "人工智能正在重复性工作中取代人工，但仍需要人来设定目标。",
          note: "replace 及物，直接接被替代的对象；take over 后接任务或岗位。"
        },
        {
          id: "tech-03",
          cn: "对隐私构成威胁",
          en: "pose a threat to privacy",
          alt: ["threaten personal privacy"],
          example: "Unregulated data collection poses a threat to privacy that users can hardly detect.",
          exampleCn: "缺乏监管的数据收集对隐私构成威胁，而用户很难察觉。",
          note: "pose a threat to + 名词；threaten 直接接宾语，不加 to。"
        },
        {
          id: "tech-04",
          cn: "信息过载",
          en: "information overload",
          alt: ["suffer from information overload"],
          example: "Information overload makes it harder to tell useful evidence from noise.",
          exampleCn: "信息过载让人更难把有用证据与噪音区分开。",
          note: "不可数；动词搭配 suffer from information overload。"
        },
        {
          id: "tech-05",
          cn: "让沟通不受地域限制",
          en: "allow communication across distances",
          alt: ["free communication from geographical limits"],
          example: "Video conferencing allows communication across distances at almost no cost.",
          exampleCn: "视频会议让跨地域沟通几乎零成本。",
          note: "allow 后接名词；allow sb to do sth 也可，注意两种结构别混写。"
        },
        {
          id: "tech-06",
          cn: "科技进步",
          en: "technological advances",
          alt: ["advances in technology"],
          example: "Technological advances have changed how students search for and verify information.",
          exampleCn: "科技进步改变了学生检索与核实信息的方式。",
          note: "advance 作名词可数，常用复数 advances；progress 才是不可数。"
        },
        {
          id: "tech-07",
          cn: "依赖智能手机",
          en: "be dependent on smartphones",
          alt: ["rely heavily on smartphones"],
          example: "Many commuters have become dependent on smartphones for news and directions.",
          exampleCn: "许多通勤者在获取新闻和导航上已离不开手机。",
          note: "be dependent on = rely on；dependent 是形容词，depend 是动词。"
        },
        {
          id: "tech-08",
          cn: "提高工作效率",
          en: "boost work efficiency",
          alt: ["work more efficiently"],
          example: "Automation can boost work efficiency, but it also changes the skills workers need.",
          exampleCn: "自动化能提高工作效率，但也改变了工人需要的技能。",
          note: "boost 比 improve 语气强；efficiency 不可数。"
        },
        {
          id: "tech-09",
          cn: "隐私与便利的权衡",
          en: "the trade-off between privacy and convenience",
          alt: ["weigh privacy against convenience"],
          example: "Every smart device involves a trade-off between privacy and convenience.",
          exampleCn: "每台智能设备都涉及隐私与便利之间的权衡。",
          note: "trade-off between A and B，可数；动词短语 weigh A against B。"
        },
        {
          id: "tech-10",
          cn: "让偏远地区接入互联网",
          en: "connect remote areas to the internet",
          alt: ["bring internet access to remote areas"],
          example: "Satellite service can connect remote areas to the internet where cables are too costly.",
          exampleCn: "在铺电缆成本过高的地方，卫星服务能让偏远地区接入互联网。",
          note: "connect A to B；access 是不可数名词，不说 an access。"
        },
        {
          id: "tech-11",
          cn: "减少重复劳动",
          en: "reduce repetitive work",
          alt: ["cut down on repetitive tasks"],
          example: "Software that reduces repetitive work frees employees for creative tasks.",
          exampleCn: "减少重复劳动的软件把员工解放出来做创造性任务。",
          note: "work 不可数，task 可数；cut down on 后接名词或动名词。"
        },
        {
          id: "tech-12",
          cn: "抵御网络风险",
          en: "guard against online risks",
          alt: ["protect oneself from online risks"],
          example: "Digital literacy helps teenagers guard against online risks such as fraud.",
          exampleCn: "数字素养帮助青少年抵御诈骗等网络风险。",
          note: "guard against = protect against / from；risk 可数。"
        },
        {
          id: "tech-13",
          cn: "缩小数字鸿沟",
          en: "bridge the digital divide",
          alt: ["narrow the digital divide"],
          example: "Cheap broadband and public access points help bridge the digital divide in rural areas.",
          exampleCn: "低价宽带和公共接入点有助于缩小农村地区的数字鸿沟。",
          note: "divide 在这里是名词“差距”；bridge 作动词表示“弥合”，也可以说 close / narrow the divide。"
        }
      ]
    },
    {
      id: "society",
      title: "社会与责任",
      hint: "写公共议题、社会措施与责任分配时，用这些动词开头。",
      items: [
        {
          id: "soc-01",
          cn: "引起广泛关注",
          en: "attract widespread attention",
          alt: ["arouse public concern"],
          example: "The rising cost of housing has attracted widespread attention in big cities.",
          exampleCn: "大城市住房成本上升已引起广泛关注。",
          note: "attract attention 不用 pay；arouse 多接 concern、suspicion 等。"
        },
        {
          id: "soc-02",
          cn: "提高公众意识",
          en: "raise public awareness",
          alt: ["heighten awareness among the public"],
          example: "Campaigns that raise public awareness can change everyday habits faster than fines.",
          exampleCn: "提高公众意识的宣传活动比罚款更能改变日常习惯。",
          note: "awareness 不可数；具体说提高对某事的意识用 raise awareness of sth。"
        },
        {
          id: "soc-03",
          cn: "采取有效措施",
          en: "take effective measures",
          alt: ["adopt effective measures"],
          example: "Local governments have taken effective measures to reduce food waste.",
          exampleCn: "地方政府已采取有效措施减少食物浪费。",
          note: "take measures to do sth；measure 表“措施”时用复数。"
        },
        {
          id: "soc-04",
          cn: "缓解交通压力",
          en: "ease traffic pressure",
          alt: ["relieve traffic congestion"],
          example: "Expanding public transport is a practical way to ease traffic pressure.",
          exampleCn: "扩大公共交通是缓解交通压力的务实方式。",
          note: "ease 与 relieve 都可；congestion 更具体，指拥堵本身。"
        },
        {
          id: "soc-05",
          cn: "缩小贫富差距",
          en: "narrow the wealth gap",
          alt: ["bridge the income gap"],
          example: "Equal access to education is one of the most reliable ways to narrow the wealth gap.",
          exampleCn: "平等的教育机会是缩小贫富差距最可靠的途径之一。",
          note: "narrow / bridge the gap；gap 可数。"
        },
        {
          id: "soc-06",
          cn: "承担社会责任",
          en: "shoulder social responsibility",
          alt: ["take on social responsibility"],
          example: "Large companies are expected to shoulder social responsibility beyond making profits.",
          exampleCn: "大公司被期望在盈利之外承担社会责任。",
          note: "shoulder 作动词表示承担；responsibility 可数或不可数。"
        },
        {
          id: "soc-07",
          cn: "遵守法律法规",
          en: "comply with laws and regulations",
          alt: ["abide by the law"],
          example: "Online platforms must comply with laws and regulations on data protection.",
          exampleCn: "网络平台必须遵守数据保护方面的法律法规。",
          note: "comply with 较正式；abide by 后接 the law / rules，不能接 with。"
        },
        {
          id: "soc-08",
          cn: "促进社会公平",
          en: "promote social fairness",
          alt: ["foster social equity"],
          example: "Scholarships promote social fairness by giving talented students a fair start.",
          exampleCn: "奖学金通过给有才华的学生公平起点来促进社会公平。",
          note: "promote 搭配公平、发展、合作；equity 更强调结果公平。"
        },
        {
          id: "soc-09",
          cn: "对……造成不良影响",
          en: "have an adverse impact on",
          alt: ["exert a negative influence on"],
          example: "Long working hours can have an adverse impact on family life.",
          exampleCn: "长时间工作会对家庭生活造成不良影响。",
          note: "impact 后接 on；adverse 比 bad 正式，多修饰影响与后果。"
        },
        {
          id: "soc-10",
          cn: "引发公众讨论",
          en: "spark public debate",
          alt: ["give rise to public debate"],
          example: "The proposal to limit car ownership has sparked public debate.",
          exampleCn: "限制汽车保有量的提议引发了公众讨论。",
          note: "spark 与 give rise to 都表引发；debate 作“讨论”时可数。"
        },
        {
          id: "soc-11",
          cn: "保障基本权益",
          en: "safeguard basic rights",
          alt: ["protect basic rights"],
          example: "Labor laws safeguard basic rights such as rest and fair pay.",
          exampleCn: "劳动法保障休息与公平报酬等基本权益。",
          note: "safeguard 比 protect 更书面；right 表“权利”时用复数。"
        },
        {
          id: "soc-12",
          cn: "让公共服务更可及",
          en: "make public services more accessible",
          alt: ["improve access to public services"],
          example: "Online booking makes public services more accessible to people with limited time.",
          exampleCn: "在线预约让时间有限的人也能更容易获得公共服务。",
          note: "accessible to sb；名词是 access，不可数。"
        },
        {
          id: "soc-13",
          cn: "达成共识",
          en: "reach a consensus",
          alt: ["build a consensus"],
          example: "The two sides finally reached a consensus on how to share the cost.",
          exampleCn: "双方就如何分担费用最终达成了共识。",
          note: "consensus 通常不可数，前面用 a 表示“一种共识”；reach / build a consensus on sth，比 agree on 更书面。"
        }
      ]
    },
    {
      id: "env",
      title: "环境与可持续",
      hint: "环境类作文常考“问题—措施—代际责任”，先抓动词。",
      items: [
        {
          id: "env-01",
          cn: "保护生态环境",
          en: "protect the ecological environment",
          alt: ["preserve ecosystems"],
          example: "Wetlands protect the ecological environment by storing water and supporting wildlife.",
          exampleCn: "湿地在蓄水与支撑野生动物方面保护着生态环境。",
          note: "environment 前用 the；ecosystem 可数。"
        },
        {
          id: "env-02",
          cn: "减少碳排放",
          en: "reduce carbon emissions",
          alt: ["cut carbon emissions"],
          example: "Cities can reduce carbon emissions by improving public transport and cycling lanes.",
          exampleCn: "城市可以通过改善公交与自行车道来减少碳排放。",
          note: "emission 在此用复数；carbon footprint 是“碳足迹”，不是排放量。"
        },
        {
          id: "env-03",
          cn: "可持续发展",
          en: "sustainable development",
          alt: ["develop in a sustainable way"],
          example: "Sustainable development meets present needs without sacrificing future generations.",
          exampleCn: "可持续发展在满足当下需要的同时不牺牲后代。",
          note: "不可数；形容词 sustainable，副词 sustainably。"
        },
        {
          id: "env-04",
          cn: "对……有害",
          en: "be detrimental to",
          alt: ["be harmful to"],
          example: "Dumping waste into rivers is detrimental to both aquatic life and public health.",
          exampleCn: "向河流倾倒垃圾对水生生物与公众健康都有害。",
          note: "detrimental 后接 to；比 harmful 正式，多修饰影响。"
        },
        {
          id: "env-05",
          cn: "提高资源利用率",
          en: "improve resource efficiency",
          alt: ["use resources more efficiently"],
          example: "Recycling programs improve resource efficiency and reduce landfill waste.",
          exampleCn: "回收项目提高资源利用率并减少填埋垃圾。",
          note: "efficiency 不可数；efficient 是形容词。"
        },
        {
          id: "env-06",
          cn: "应对气候变化",
          en: "tackle climate change",
          alt: ["address climate change"],
          example: "No single country can tackle climate change on its own.",
          exampleCn: "没有哪个国家能独自应对气候变化。",
          note: "tackle 与 address 比 deal with 正式；climate change 前不加 the。"
        },
        {
          id: "env-07",
          cn: "消耗大量能源",
          en: "consume a large amount of energy",
          alt: ["be energy-intensive"],
          example: "Data centers consume a large amount of energy to keep servers cool.",
          exampleCn: "数据中心为给服务器降温消耗大量能源。",
          note: "a large amount of 修饰不可数名词；energy-intensive 作形容词更简洁。"
        },
        {
          id: "env-08",
          cn: "推广清洁能源",
          en: "promote clean energy",
          alt: ["expand renewable energy"],
          example: "Governments promote clean energy through subsidies and tax breaks.",
          exampleCn: "政府通过补贴与税收优惠推广清洁能源。",
          note: "renewable energy 指可再生能源；clean energy 范围更宽。"
        },
        {
          id: "env-09",
          cn: "维持生态平衡",
          en: "maintain the ecological balance",
          alt: ["preserve the ecological balance"],
          example: "Introducing a foreign species can upset the ecological balance of a lake.",
          exampleCn: "引入外来物种会打破湖泊的生态平衡。",
          note: "balance 在此不可数；upset 与 restore 都可搭配。"
        },
        {
          id: "env-10",
          cn: "唤起环保意识",
          en: "raise environmental awareness",
          alt: ["awaken environmental awareness"],
          example: "School gardens raise environmental awareness by letting children grow their own food.",
          exampleCn: "校园菜园让孩子自己种食物，从而唤起环保意识。",
          note: "raise 最常用；awaken 更书面、更文学。"
        },
        {
          id: "env-11",
          cn: "从源头减少污染",
          en: "reduce pollution at the source",
          alt: ["prevent pollution at its source"],
          example: "Cleaner production reduces pollution at the source instead of treating it later.",
          exampleCn: "清洁生产从源头减少污染，而不是事后治理。",
          note: "at the source 是固定短语，不加 of。"
        },
        {
          id: "env-12",
          cn: "为子孙后代保留资源",
          en: "preserve resources for future generations",
          alt: ["conserve resources for future generations"],
          example: "Frugal use of water preserves resources for future generations.",
          exampleCn: "节约用水为子孙后代保留资源。",
          note: "generation 用复数；preserve 强调保存原貌，conserve 强调节约使用。"
        },
        {
          id: "env-13",
          cn: "实行垃圾分类",
          en: "introduce waste sorting",
          alt: ["sort household waste"],
          example: "Several cities have introduced waste sorting to cut the amount of landfilled rubbish.",
          exampleCn: "一些城市已实行垃圾分类，以减少填埋垃圾量。",
          note: "introduce 表示“开始实行”；waste sorting 是名词化说法，具体动作说 sort household waste。"
        }
      ]
    },
    {
      id: "econ",
      title: "经济与就业",
      hint: "写就业、收入、产业与消费时，注意及物动词与不可数名词。",
      items: [
        {
          id: "eco-01",
          cn: "创造就业机会",
          en: "create job opportunities",
          alt: ["generate employment"],
          example: "The new industry has created job opportunities for graduates in smaller cities.",
          exampleCn: "新产业为小城市的毕业生创造了就业机会。",
          note: "opportunity 可数；employment 不可数，不说 employments。"
        },
        {
          id: "eco-02",
          cn: "提高收入水平",
          en: "raise income levels",
          alt: ["increase earnings"],
          example: "Training programs raise income levels by improving workers' skills.",
          exampleCn: "培训项目通过提高工人技能来提升收入水平。",
          note: "income 可数或不可数皆可；earnings 表“收入”时用复数。"
        },
        {
          id: "eco-03",
          cn: "促进经济增长",
          en: "boost economic growth",
          alt: ["stimulate economic growth"],
          example: "Small businesses boost economic growth by creating most new jobs.",
          exampleCn: "小企业通过创造大多数新岗位来促进经济增长。",
          note: "growth 不可数；boost 与 stimulate 都比 increase 更有力。"
        },
        {
          id: "eco-04",
          cn: "缓解就业压力",
          en: "ease employment pressure",
          alt: ["relieve pressure on the job market"],
          example: "Vocational education can ease employment pressure by matching skills to demand.",
          exampleCn: "职业教育通过让技能匹配需求来缓解就业压力。",
          note: "pressure 不可数；ease 与 relieve 都可。"
        },
        {
          id: "eco-05",
          cn: "提高竞争力",
          en: "enhance competitiveness",
          alt: ["become more competitive"],
          example: "Companies enhance competitiveness by investing in research and development.",
          exampleCn: "企业通过投资研发来提高竞争力。",
          note: "competitiveness 不可数；competitive 是形容词。"
        },
        {
          id: "eco-06",
          cn: "缩小城乡差距",
          en: "narrow the urban-rural gap",
          alt: ["bridge the urban-rural divide"],
          example: "Better roads and internet access help narrow the urban-rural gap.",
          exampleCn: "更好的道路与网络有助于缩小城乡差距。",
          note: "urban-rural 作定语要带连字符；divide 作名词指“鸿沟”。"
        },
        {
          id: "eco-07",
          cn: "拉动消费",
          en: "boost consumption",
          alt: ["stimulate consumer spending"],
          example: "Lower delivery costs have boosted consumption in smaller cities.",
          exampleCn: "更低的配送成本拉动了小城市的消费。",
          note: "consumption 不可数；consumer spending 同义。"
        },
        {
          id: "eco-08",
          cn: "降低生活成本",
          en: "lower the cost of living",
          alt: ["reduce living costs"],
          example: "Cheaper public transport lowers the cost of living for commuters.",
          exampleCn: "更便宜的公共交通降低了通勤者的生活成本。",
          note: "cost of living 是固定结构；lower 与 reduce 都可。"
        },
        {
          id: "eco-09",
          cn: "灵活就业",
          en: "flexible employment",
          alt: ["flexible work arrangements"],
          example: "Flexible employment suits parents who need to balance work and family.",
          exampleCn: "灵活就业适合需要平衡工作与家庭的父母。",
          note: "employment 不可数；gig work 指零工式就业。"
        },
        {
          id: "eco-10",
          cn: "提高最低工资",
          en: "raise the minimum wage",
          alt: ["increase the minimum wage"],
          example: "Raising the minimum wage helps low-income families but may raise prices.",
          exampleCn: "提高最低工资能帮助低收入家庭，但也可能推高物价。",
          note: "wage 按小时或周计，可数；salary 指月薪或年薪。"
        },
        {
          id: "eco-11",
          cn: "吸引投资",
          en: "attract investment",
          alt: ["draw investment"],
          example: "Stable rules attract investment more effectively than short-term incentives.",
          exampleCn: "稳定的规则比短期激励更能吸引投资。",
          note: "investment 表“投资行为”时不可数，表“投资项目”时可数。"
        },
        {
          id: "eco-12",
          cn: "推动产业升级",
          en: "promote industrial upgrading",
          alt: ["upgrade industries"],
          example: "The government plans to promote industrial upgrading while retraining workers in older sectors.",
          exampleCn: "政府计划推动产业升级，同时培训传统行业的工人。",
          note: "industrial upgrading 是名词化写法，适合作文标题句；upgrade 作动词要及物。"
        },
        {
          id: "eco-13",
          cn: "提高生产效率",
          en: "raise productivity",
          alt: ["improve productivity"],
          example: "New machinery raised productivity without adding to the workforce.",
          exampleCn: "新机器提高了生产效率，却没有增加人手。",
          note: "productivity 不可数；raise / improve productivity 均可，boost 更强调短期拉升。"
        }
      ]
    },
    {
      id: "culture",
      title: "文化与交流",
      hint: "文化交流题忌空喊口号，优先用“保存—传播—理解”这组动作。",
      items: [
        {
          id: "cul-01",
          cn: "促进文化交流",
          en: "promote cultural exchange",
          alt: ["facilitate cultural exchange"],
          example: "Student exchange programs promote cultural exchange in ways textbooks cannot.",
          exampleCn: "学生交换项目以课本做不到的方式促进文化交流。",
          note: "exchange 在此不可数；facilitate 后不接人。"
        },
        {
          id: "cul-02",
          cn: "保护传统文化",
          en: "preserve traditional culture",
          alt: ["safeguard cultural heritage"],
          example: "Museums preserve traditional culture by keeping crafts alive for new audiences.",
          exampleCn: "博物馆通过让手工艺面对新观众而保护传统文化。",
          note: "heritage 不可数，不说 heritages；safeguard 更强调防止流失。"
        },
        {
          id: "cul-03",
          cn: "增强文化自信",
          en: "strengthen cultural confidence",
          alt: ["build cultural confidence"],
          example: "Knowing one's own traditions strengthens cultural confidence in a globalized world.",
          exampleCn: "在全球化的世界里，了解自己的传统会增强文化自信。",
          note: "confidence 不可数；confident 是形容词。"
        },
        {
          id: "cul-04",
          cn: "尊重文化差异",
          en: "respect cultural differences",
          alt: ["embrace cultural diversity"],
          example: "Working in mixed teams teaches students to respect cultural differences.",
          exampleCn: "在混合团队中工作教会学生尊重文化差异。",
          note: "difference 可数；diversity 不可数，指多样性。"
        },
        {
          id: "cul-05",
          cn: "消除偏见",
          en: "eliminate prejudice",
          alt: ["break down stereotypes"],
          example: "Personal contact does more to eliminate prejudice than slogans.",
          exampleCn: "亲身接触比口号更能消除偏见。",
          note: "prejudice 不可数；stereotype 可数，指刻板印象。"
        },
        {
          id: "cul-06",
          cn: "包容多元文化",
          en: "embrace cultural diversity",
          alt: ["be tolerant of cultural differences"],
          example: "Cities that embrace cultural diversity tend to attract more creative workers.",
          exampleCn: "拥抱多元文化的城市往往能吸引更多创意人才。",
          note: "embrace 是“欣然接受”；tolerate 只是“容忍”，语气不同。"
        },
        {
          id: "cul-07",
          cn: "传播本国文化",
          en: "spread one's own culture",
          alt: ["share one's culture with the world"],
          example: "Festivals spread a country's culture more vividly than official reports.",
          exampleCn: "节庆比官方报告更生动地传播一国文化。",
          note: "spread 的过去式与过去分词都是 spread；culture 在此可数或不可数。"
        },
        {
          id: "cul-08",
          cn: "文化认同",
          en: "cultural identity",
          alt: ["a sense of cultural identity"],
          example: "Language plays a central role in shaping cultural identity.",
          exampleCn: "语言在塑造文化认同中起核心作用。",
          note: "identity 可数或不可数；a sense of identity 更自然。"
        },
        {
          id: "cul-09",
          cn: "拓宽国际视野",
          en: "develop a global perspective",
          alt: ["broaden one's international outlook"],
          example: "International conferences help students develop a global perspective.",
          exampleCn: "国际会议帮助学生拓宽国际视野。",
          note: "perspective 可数；outlook 也可，指对事物的看法。"
        },
        {
          id: "cul-10",
          cn: "增进相互理解",
          en: "enhance mutual understanding",
          alt: ["foster mutual understanding"],
          example: "Direct dialogue enhances mutual understanding between communities.",
          exampleCn: "直接对话增进社群之间的相互理解。",
          note: "mutual 不被 very 修饰；understanding 在此不可数。"
        },
        {
          id: "cul-11",
          cn: "保护非物质文化遗产",
          en: "protect intangible cultural heritage",
          alt: ["preserve intangible cultural heritage"],
          example: "Recording oral stories helps protect intangible cultural heritage.",
          exampleCn: "记录口述故事有助于保护非物质文化遗产。",
          note: "intangible 是形容词；heritage 不可数。"
        },
        {
          id: "cul-12",
          cn: "让传统融入现代生活",
          en: "bring traditions into modern life",
          alt: ["integrate tradition into modern life"],
          example: "Designers bring traditions into modern life by reworking old patterns.",
          exampleCn: "设计师通过改造旧纹样让传统融入现代生活。",
          note: "integrate A into B；bring A into B 同义，更口语。"
        },
        {
          id: "cul-13",
          cn: "结识不同背景的人",
          en: "interact with people from diverse backgrounds",
          alt: ["meet people from all walks of life"],
          example: "Volunteering abroad let her interact with people from diverse backgrounds.",
          exampleCn: "海外志愿服务让她结识了不同背景的人。",
          note: "interact with sb 的 with 不能省；diverse 修饰复数名词，backgrounds 用复数；all walks of life 更口语。"
        }
      ]
    },
    {
      id: "character",
      title: "品质与态度",
      hint: "写个人品质时用具体行为支撑，别只堆形容词。",
      items: [
        {
          id: "cha-01",
          cn: "坚持不懈",
          en: "persevere",
          alt: ["persist in doing sth"],
          example: "Those who persevere when progress is slow are the ones who finish.",
          exampleCn: "在进展缓慢时仍坚持不懈的人才能走到最后。",
          note: "persevere 不及物；persist in 后接动名词。"
        },
        {
          id: "cha-02",
          cn: "有责任心",
          en: "be responsible",
          alt: ["take responsibility for"],
          example: "A responsible employee reports problems instead of hiding them.",
          exampleCn: "有责任心的员工会报告问题而不是隐瞒。",
          note: "be responsible for sth；responsibility 不可数。"
        },
        {
          id: "cha-03",
          cn: "乐观面对困难",
          en: "remain optimistic in the face of difficulties",
          alt: ["stay positive when facing difficulties"],
          example: "Those who remain optimistic in the face of difficulties recover faster.",
          exampleCn: "在困难面前保持乐观的人恢复得更快。",
          note: "in the face of 是固定短语；optimistic about sth。"
        },
        {
          id: "cha-04",
          cn: "勇于尝试",
          en: "be willing to take risks",
          alt: ["venture into the unknown"],
          example: "Innovators are willing to take risks that cautious people avoid.",
          exampleCn: "创新者愿意承担谨慎者回避的风险。",
          note: "take a risk / take risks；be willing to do。"
        },
        {
          id: "cha-05",
          cn: "严于律己",
          en: "be strict with oneself",
          alt: ["exercise self-discipline"],
          example: "Successful learners are strict with themselves about daily practice.",
          exampleCn: "成功的学习者在日常练习上严于律己。",
          note: "be strict with sb；对某方面严格用 about sth。"
        },
        {
          id: "cha-06",
          cn: "团队合作",
          en: "teamwork",
          alt: ["collaborate effectively"],
          example: "Teamwork turns individual talent into a shared result.",
          exampleCn: "团队合作把个人才能变成共享成果。",
          note: "teamwork 不可数；动词用 collaborate with sb。"
        },
        {
          id: "cha-07",
          cn: "同理心",
          en: "empathy",
          alt: ["put oneself in others' shoes"],
          example: "Empathy helps leaders understand what a policy feels like at the bottom.",
          exampleCn: "同理心帮助领导者理解政策在底层是什么感受。",
          note: "empathy 不可数；形容词 empathetic。"
        },
        {
          id: "cha-08",
          cn: "保持好奇心",
          en: "stay curious",
          alt: ["nurture curiosity"],
          example: "Children stay curious when adults answer their questions seriously.",
          exampleCn: "当大人认真回答孩子的问题时，孩子会保持好奇。",
          note: "curious about sth；curiosity 不可数。"
        },
        {
          id: "cha-09",
          cn: "自律",
          en: "self-discipline",
          alt: ["be self-disciplined"],
          example: "Self-discipline matters more than talent when practice is boring.",
          exampleCn: "当练习枯燥时，自律比天赋更重要。",
          note: "名词不可数；形容词 self-disciplined。"
        },
        {
          id: "cha-10",
          cn: "迎难而上",
          en: "rise to the challenge",
          alt: ["face challenges head-on"],
          example: "Instead of avoiding the hardest task, she rose to the challenge.",
          exampleCn: "她没有回避最难的任务，而是迎难而上。",
          note: "rise to the challenge 是固定搭配；head-on 作副词。"
        },
        {
          id: "cha-11",
          cn: "尊重他人",
          en: "respect others",
          alt: ["show respect for others"],
          example: "Debate teaches students to respect others while disagreeing with them.",
          exampleCn: "辩论教会学生在不同意他人时仍尊重他人。",
          note: "respect 及物；名词结构用 show respect for sb。"
        },
        {
          id: "cha-12",
          cn: "保持谦逊",
          en: "remain modest",
          alt: ["stay humble"],
          example: "Experts remain modest about what their evidence can prove.",
          exampleCn: "专家对证据能证明什么保持谦逊。",
          note: "modest about sth；humble 更口语。"
        },
        {
          id: "cha-13",
          cn: "保持专注",
          en: "stay focused",
          alt: ["maintain concentration"],
          example: "Short breaks help students stay focused during long study sessions.",
          exampleCn: "短暂休息能帮学生在长时间学习中保持专注。",
          note: "stay focused 后接 on sth；concentration 不可数，maintain / improve concentration 都常见。"
        }
      ]
    },
    {
      id: "argument",
      title: "图表与论证",
      hint: "图表题先写趋势，再给原因；议论文用这些句式搭骨架。",
      items: [
        {
          id: "arg-01",
          cn: "占（比例）",
          en: "account for",
          alt: ["make up"],
          example: "Students aged 18 to 22 account for nearly half of the respondents.",
          exampleCn: "18 至 22 岁的学生占受访者近一半。",
          note: "account for 后接比例；也可表“解释”，例如 account for the difference。"
        },
        {
          id: "arg-02",
          cn: "呈上升趋势",
          en: "show an upward trend",
          alt: ["follow a rising trend"],
          example: "The chart shows an upward trend in online learning since 2020.",
          exampleCn: "图表显示 2020 年以来在线学习呈上升趋势。",
          note: "trend 可数；show / reflect / reveal a trend 都可。"
        },
        {
          id: "arg-03",
          cn: "急剧上升",
          en: "rise sharply",
          alt: ["surge"],
          example: "Demand for delivery services rose sharply during the holiday.",
          exampleCn: "假期期间配送服务需求急剧上升。",
          note: "rise 不及物；raise 及物，例如 raise prices。"
        },
        {
          id: "arg-04",
          cn: "稳步下降",
          en: "decline steadily",
          alt: ["fall gradually"],
          example: "Car ownership declined steadily as public transport improved.",
          exampleCn: "随着公共交通改善，汽车保有量稳步下降。",
          note: "decline 可作动词或名词；名词搭配 a decline in sth。"
        },
        {
          id: "arg-05",
          cn: "与……相比",
          en: "compared with",
          alt: ["in comparison with"],
          example: "Compared with rural areas, cities offer more cultural facilities.",
          exampleCn: "与农村地区相比，城市提供更多文化设施。",
          note: "compared with 与 compared to 都可；注意比较对象要对等。"
        },
        {
          id: "arg-06",
          cn: "主要原因",
          en: "the primary reason",
          alt: ["the main cause"],
          example: "The primary reason for the change is the falling cost of smartphones.",
          exampleCn: "这一变化的主要原因是智能手机成本下降。",
          note: "reason for sth；cause of sth，两个介词不同。"
        },
        {
          id: "arg-07",
          cn: "导致",
          en: "lead to",
          alt: ["result in"],
          example: "Long delays lead to a loss of public trust.",
          exampleCn: "长期延误导致公众信任流失。",
          note: "lead to 与 result in 都接结果；result from 方向相反，接原因。"
        },
        {
          id: "arg-08",
          cn: "源于",
          en: "stem from",
          alt: ["be attributed to"],
          example: "Much of the pressure stems from unrealistic expectations.",
          exampleCn: "很多压力源于不切实际的期望。",
          note: "stem from 不用于进行时；attribute A to B 是“把 A 归因于 B”。"
        },
        {
          id: "arg-09",
          cn: "以……为例",
          en: "take something as an example",
          alt: ["a case in point is"],
          example: "Take public libraries as an example: they serve far more than borrowed books.",
          exampleCn: "以公共图书馆为例：它们提供的远不止借书。",
          note: "take sth as an example；a case in point is 后直接接名词。"
        },
        {
          id: "arg-10",
          cn: "显而易见",
          en: "it is evident that",
          alt: ["it is clear that"],
          example: "It is evident that early intervention reduces later costs.",
          exampleCn: "显而易见，早期干预会降低后期成本。",
          note: "it 作形式主语，后接完整从句；evident 比 obvious 稍正式。"
        },
        {
          id: "arg-11",
          cn: "从长远看",
          en: "in the long run",
          alt: ["over time"],
          example: "In the long run, prevention is cheaper than treatment.",
          exampleCn: "从长远看，预防比治疗更便宜。",
          note: "反义是 in the short term；in the long run 不加 the 之外的变化。"
        },
        {
          id: "arg-12",
          cn: "有充分理由认为",
          en: "there is good reason to believe that",
          alt: ["it is reasonable to argue that"],
          example: "There is good reason to believe that small classes help struggling students.",
          exampleCn: "有充分理由认为小班教学能帮助学习困难的学生。",
          note: "后接完整从句；比 I think 更适合议论文。"
        },
        {
          id: "arg-13",
          cn: "数据显示",
          en: "the figures indicate that",
          alt: ["the data suggest that"],
          example: "The figures indicate that online courses have gained ground among working adults.",
          exampleCn: "数据显示，在线课程在在职成年人中越来越受欢迎。",
          note: "figures / data 作主语时用 indicate / suggest；data 在正式写作中常按复数处理（data suggest）。"
        }
      ]
    }
  ],
  upgrades: [
    {
      id: "up-01",
      from: "popular",
      cn: "流行的；受欢迎的",
      to: [
        { en: "prevalent", cn: "普遍存在的，多指现象或做法" },
        { en: "widespread", cn: "广泛分布的，强调范围" }
      ],
      note: "popular 是“受喜爱”，prevalent 是“普遍存在”，写现象用后者；prevalent 常接 in / among。",
      example: "Online shopping has become prevalent among middle-aged consumers.",
      exampleCn: "网购在中老年消费者中已变得普遍。"
    },
    {
      id: "up-02",
      from: "important",
      cn: "重要的",
      to: [
        { en: "vital", cn: "至关重要的，关乎成败" },
        { en: "crucial", cn: "关键的，决定性" },
        { en: "essential", cn: "必不可少的" }
      ],
      note: "三个词语气都比 important 强；essential 强调“缺了不行”，vital / crucial 强调影响结果。",
      example: "Sleep is vital for memory consolidation.",
      exampleCn: "睡眠对记忆巩固至关重要。"
    },
    {
      id: "up-03",
      from: "many",
      cn: "许多（可数）",
      to: [
        { en: "numerous", cn: "众多的，书面正式" },
        { en: "a host of", cn: "一大批，后接可数复数" }
      ],
      note: "numerous 直接修饰可数复数；a host of 后也接可数复数，语气更具体。",
      example: "Numerous studies link regular exercise to better mood.",
      exampleCn: "众多研究把规律运动与更好的情绪联系起来。"
    },
    {
      id: "up-04",
      from: "a lot of",
      cn: "很多",
      to: [
        { en: "a considerable amount of", cn: "相当多的，后接不可数" },
        { en: "a wide range of", cn: "种类广泛的，后接可数复数" }
      ],
      note: "amount 只修饰不可数；range 强调种类多，不强调数量多。",
      example: "The project required a considerable amount of time.",
      exampleCn: "这个项目需要相当多的时间。"
    },
    {
      id: "up-05",
      from: "show",
      cn: "显示；表明",
      to: [
        { en: "demonstrate", cn: "证明，可接 that 从句" },
        { en: "illustrate", cn: "说明，多用例子或图表" }
      ],
      note: "demonstrate 强调证据支持；illustrate 强调用例子把观点讲清楚。",
      example: "The survey demonstrates a gap between intention and behavior.",
      exampleCn: "这项调查表明意愿与行为之间存在差距。"
    },
    {
      id: "up-06",
      from: "think",
      cn: "认为",
      to: [
        { en: "maintain", cn: "主张，坚持认为" },
        { en: "argue", cn: "论证，提出并支持观点" }
      ],
      note: "maintain / argue 是“有理由地主张”，不是随口觉得；议论文里 I think 少量保留即可。",
      example: "Some economists maintain that the tax will reduce inequality.",
      exampleCn: "一些经济学家主张这项税会缩小不平等。"
    },
    {
      id: "up-07",
      from: "get",
      cn: "得到；获得",
      to: [
        { en: "obtain", cn: "获得，正式" },
        { en: "acquire", cn: "逐步获得（技能、知识、习惯）" }
      ],
      note: "obtain 多接信息、许可、结果；acquire 强调经过过程获得。",
      example: "Students obtain feedback faster through online quizzes.",
      exampleCn: "学生通过在线测验更快获得反馈。"
    },
    {
      id: "up-08",
      from: "help",
      cn: "帮助",
      to: [
        { en: "facilitate", cn: "促进，使更容易发生" },
        { en: "assist", cn: "协助（接人或机构）" }
      ],
      note: "facilitate 不接人：不说 facilitate students；assist sb in doing sth。",
      example: "Clear rules facilitate cooperation.",
      exampleCn: "清晰的规则能促进合作。"
    },
    {
      id: "up-09",
      from: "big",
      cn: "大的",
      to: [
        { en: "substantial", cn: "可观的，多修饰数量或影响" },
        { en: "considerable", cn: "相当大的，多修饰程度" }
      ],
      note: "修饰具体物体仍用 big；修饰变化、影响、金额用 substantial / considerable。",
      example: "The policy produced a substantial drop in emissions.",
      exampleCn: "这项政策带来了排放量的可观下降。"
    },
    {
      id: "up-10",
      from: "bad",
      cn: "坏的；有害的",
      to: [
        { en: "detrimental", cn: "有害的，后接 to" },
        { en: "adverse", cn: "不利的，多修饰影响与后果" }
      ],
      note: "detrimental / adverse 多用于书面；detrimental to sth，adverse effect on sth。",
      example: "Noise has adverse effects on concentration.",
      exampleCn: "噪音对注意力有不利影响。"
    },
    {
      id: "up-11",
      from: "good",
      cn: "好的；有益的",
      to: [
        { en: "beneficial", cn: "有益的，后接 to" },
        { en: "favorable", cn: "有利的，多修饰条件与评价" }
      ],
      note: "beneficial to sb / sth；favorable conditions / impression。",
      example: "Regular exercise is beneficial to both body and mind.",
      exampleCn: "规律运动对身心都有益。"
    },
    {
      id: "up-12",
      from: "more and more",
      cn: "越来越",
      to: [
        { en: "increasingly", cn: "日益，修饰形容词或动词" }
      ],
      note: "increasingly 直接修饰形容词或动词，例如 increasingly dependent；more and more 更口语。",
      example: "Cities are increasingly relying on data to manage traffic.",
      exampleCn: "城市越来越依赖数据来管理交通。"
    },
    {
      id: "up-13",
      from: "because of",
      cn: "因为",
      to: [
        { en: "owing to", cn: "由于，可放句首" },
        { en: "due to", cn: "由于，多修饰名词性原因" }
      ],
      note: "owing to 可置于句首；due to 传统上作表语或定语，现代用法已放宽，但考试中更稳妥。",
      example: "Owing to heavy rain, the event was moved indoors.",
      exampleCn: "由于大雨，活动改到室内举行。"
    },
    {
      id: "up-14",
      from: "but",
      cn: "但是",
      to: [
        { en: "nevertheless", cn: "尽管如此，书面转折" },
        { en: "nonetheless", cn: "尽管如此，与 nevertheless 近义" }
      ],
      note: "作连接副词时后面接逗号；不能像 but 一样直接连接两个句子而不加标点。",
      example: "The plan is costly; nevertheless, it may save more in the long run.",
      exampleCn: "这个计划成本高；尽管如此，长远看可能省更多。"
    },
    {
      id: "up-15",
      from: "so",
      cn: "所以",
      to: [
        { en: "therefore", cn: "因此，中性" },
        { en: "consequently", cn: "结果，强调后果" }
      ],
      note: "therefore 多表逻辑推出；consequently 强调因果后果，常放句首接逗号。",
      example: "The data were incomplete; therefore, the conclusion remains tentative.",
      exampleCn: "数据不完整，因此结论仍是初步的。"
    },
    {
      id: "up-16",
      from: "in my opinion",
      cn: "在我看来",
      to: [
        { en: "from my perspective", cn: "从我的角度看" },
        { en: "in my view", cn: "依我看，较正式" }
      ],
      note: "用了 from my perspective 就不要再加 I think，避免语义重复。",
      example: "From my perspective, the benefits outweigh the costs.",
      exampleCn: "在我看来，好处大于代价。"
    },
    {
      id: "up-17",
      from: "use",
      cn: "使用；采用",
      to: [
        { en: "utilize", cn: "利用，正式" },
        { en: "employ", cn: "采用（方法、手段）" }
      ],
      note: "utilize 强调有效利用资源；employ 可接 methods / strategies，不限于“雇佣”。",
      example: "Teachers employ short videos to introduce complex topics.",
      exampleCn: "教师用短视频引入复杂话题。"
    },
    {
      id: "up-18",
      from: "need",
      cn: "需要",
      to: [
        { en: "require", cn: "需要，正式；不用于进行时" }
      ],
      note: "require 可接名词或 require sb to do sth；进行时通常用 need。",
      example: "The task requires patience and careful planning.",
      exampleCn: "这项任务需要耐心与周密计划。"
    },
    {
      id: "up-19",
      from: "make",
      cn: "使；让",
      to: [
        { en: "render", cn: "使成为，render + 宾语 + 形容词" }
      ],
      note: "render 多接形容词或名词，例如 render sth obsolete / possible；不能直接接动词原形。",
      example: "The new evidence renders the old explanation obsolete.",
      exampleCn: "新证据使旧解释过时。"
    },
    {
      id: "up-20",
      from: "problem",
      cn: "问题",
      to: [
        { en: "challenge", cn: "挑战，需应对的难题" },
        { en: "issue", cn: "议题，中性" }
      ],
      note: "issue 中性，适合社会议题；challenge 暗示需要能力与措施。",
      example: "Housing affordability is a challenge for young families.",
      exampleCn: "住房负担能力对年轻家庭是个挑战。"
    },
    {
      id: "up-21",
      from: "way",
      cn: "方式；方法",
      to: [
        { en: "approach", cn: "路径，后接 to doing" },
        { en: "method", cn: "方法，后接 of doing" }
      ],
      note: "approach to doing sth；method of doing sth，两个介词固定。",
      example: "A practical approach is to start with small experiments.",
      exampleCn: "一个务实的做法是从小规模实验开始。"
    },
    {
      id: "up-22",
      from: "people",
      cn: "人们",
      to: [
        { en: "individuals", cn: "个体，正式" },
        { en: "the public", cn: "公众整体" }
      ],
      note: "individuals 强调一个一个的人；the public 指公众，作主语时谓语可用单数或复数。",
      example: "Individuals can reduce waste by planning meals.",
      exampleCn: "个人可以通过规划三餐来减少浪费。"
    },
    {
      id: "up-23",
      from: "old people",
      cn: "老人",
      to: [
        { en: "the elderly", cn: "老年人，集合用法" },
        { en: "senior citizens", cn: "年长公民，较礼貌" }
      ],
      note: "the elderly 作复数主语；不要写 the old peoples。",
      example: "The elderly need better access to community care.",
      exampleCn: "老年人需要更方便地获得社区照护。"
    },
    {
      id: "up-24",
      from: "children",
      cn: "孩子",
      to: [
        { en: "youngsters", cn: "青少年，新闻体" },
        { en: "the young", cn: "年轻人，集合用法" }
      ],
      note: "youngsters 多指青少年；the young 是集合名词，谓语用复数。",
      example: "Youngsters spend more time online than their parents did.",
      exampleCn: "年轻人上网时间比他们父母当年更多。"
    },
    {
      id: "up-25",
      from: "money",
      cn: "钱；资金",
      to: [
        { en: "funding", cn: "拨款，资金来源" },
        { en: "financial resources", cn: "财力资源" }
      ],
      note: "funding 不可数；funds 复数指可用资金。",
      example: "Public funding for libraries has fallen in many towns.",
      exampleCn: "许多城镇的图书馆公共拨款下降了。"
    },
    {
      id: "up-26",
      from: "job",
      cn: "工作；职位",
      to: [
        { en: "employment", cn: "就业，不可数" },
        { en: "position", cn: "具体职位" }
      ],
      note: "employment 指就业状态或行业；position 指某个岗位。",
      example: "Graduates face a competitive employment market.",
      exampleCn: "毕业生面对竞争激烈的就业市场。"
    },
    {
      id: "up-27",
      from: "change",
      cn: "改变",
      to: [
        { en: "transform", cn: "彻底改变" },
        { en: "alter", cn: "部分改变" }
      ],
      note: "transform 强调形态或性质的根本变化；alter 强调调整。",
      example: "Digital tools have transformed how teams collaborate.",
      exampleCn: "数字工具彻底改变了团队协作方式。"
    },
    {
      id: "up-28",
      from: "improve",
      cn: "提高；改善",
      to: [
        { en: "enhance", cn: "提升（质量、能力、效果）" },
        { en: "optimize", cn: "优化配置" }
      ],
      note: "enhance 多接抽象名词；optimize 强调在约束下做到最好。",
      example: "Regular feedback enhances learning.",
      exampleCn: "定期反馈能提升学习效果。"
    },
    {
      id: "up-29",
      from: "reduce",
      cn: "减少",
      to: [
        { en: "diminish", cn: "使变小、减弱" },
        { en: "curb", cn: "抑制（增长、需求）" }
      ],
      note: "curb 强调控制住增长势头；diminish 强调数量或程度变小。",
      example: "Higher fees may curb demand for plastic bags.",
      exampleCn: "更高的收费可能抑制塑料袋需求。"
    },
    {
      id: "up-30",
      from: "increase",
      cn: "增加；上升",
      to: [
        { en: "surge", cn: "激增，不及物" },
        { en: "soar", cn: "猛增，不及物" }
      ],
      note: "surge / soar 都是不及物动词，不能说 surge prices，要说 prices surged。",
      example: "Energy prices surged after the shortage.",
      exampleCn: "短缺之后能源价格激增。"
    },
    {
      id: "up-31",
      from: "stop",
      cn: "阻止；停止",
      to: [
        { en: "prevent", cn: "预防，prevent sb from doing" },
        { en: "curb", cn: "抑制，控制住" }
      ],
      note: "prevent 强调在发生前阻止；curb 强调抑制已有趋势。",
      example: "Early warnings can prevent small failures from becoming disasters.",
      exampleCn: "早期预警能防止小故障变成灾难。"
    },
    {
      id: "up-32",
      from: "cause",
      cn: "导致；引起",
      to: [
        { en: "give rise to", cn: "引发，后接名词" },
        { en: "trigger", cn: "触发，强调立即引发" }
      ],
      note: "give rise to 后接名词或动名词；trigger 可接情绪、反应、危机。",
      example: "The decision gave rise to widespread protest.",
      exampleCn: "这一决定引发了广泛抗议。"
    },
    {
      id: "up-33",
      from: "happen",
      cn: "发生",
      to: [
        { en: "occur", cn: "发生，不用于被动" },
        { en: "take place", cn: "举行，发生（计划中的事）" }
      ],
      note: "occur 不用于被动语态；take place 多指有计划的事件。",
      example: "Most accidents occur when drivers are distracted.",
      exampleCn: "大多数事故发生在司机分心时。"
    },
    {
      id: "up-34",
      from: "get rid of",
      cn: "摆脱；去除",
      to: [
        { en: "eliminate", cn: "消除" },
        { en: "eradicate", cn: "根除（疾病、贫困等）" }
      ],
      note: "eradicate 语气最强，多用于长期性问题；eliminate 更通用。",
      example: "The city aims to eliminate single-use plastics.",
      exampleCn: "这座城市目标是消除一次性塑料。"
    },
    {
      id: "up-35",
      from: "deal with",
      cn: "处理；应对",
      to: [
        { en: "address", cn: "正面处理（问题、诉求）" },
        { en: "tackle", cn: "着力应对（难题）" }
      ],
      note: "address 强调把问题放到台面上解决；tackle 强调费力应对。",
      example: "The report addresses three sources of delay.",
      exampleCn: "报告正面处理了三个延误来源。"
    },
    {
      id: "up-36",
      from: "look at",
      cn: "看；审视",
      to: [
        { en: "examine", cn: "仔细分析" },
        { en: "inspect", cn: "检查实物或现场" }
      ],
      note: "examine 用于数据、证据、机制；inspect 用于设备、建筑等实物。",
      example: "Researchers examined how students revise essays.",
      exampleCn: "研究者分析了学生如何修改作文。"
    },
    {
      id: "up-37",
      from: "find out",
      cn: "发现；查明",
      to: [
        { en: "identify", cn: "识别出，指出" },
        { en: "determine", cn: "确定（因素、原因）" }
      ],
      note: "identify 强调认出并点名；determine 强调经分析后确定。",
      example: "The study identifies three reasons for the gap.",
      exampleCn: "这项研究指出了差距的三个原因。"
    },
    {
      id: "up-38",
      from: "put off",
      cn: "推迟",
      to: [
        { en: "postpone", cn: "推迟，后接动名词" }
      ],
      note: "postpone doing sth；后接名词或动名词，不能接不定式。",
      example: "The committee postponed the vote until spring.",
      exampleCn: "委员会把投票推迟到春天。"
    },
    {
      id: "up-39",
      from: "take part in",
      cn: "参加",
      to: [
        { en: "participate in", cn: "参与，正式" }
      ],
      note: "participate 不及物，必须带 in；attend 指出席会议或课程。",
      example: "Employees who participate in training adapt faster.",
      exampleCn: "参加培训的员工适应得更快。"
    },
    {
      id: "up-40",
      from: "go up",
      cn: "上升",
      to: [
        { en: "rise", cn: "上升，不及物" }
      ],
      note: "rise 不及物；raise 及物，例如 raise standards。",
      example: "Rents have risen faster than wages.",
      exampleCn: "房租上涨快于工资。"
    },
    {
      id: "up-41",
      from: "go down",
      cn: "下降",
      to: [
        { en: "decline", cn: "下降，可作动词或名词" },
        { en: "fall", cn: "下降，过去式 fell" }
      ],
      note: "a decline in sth；fall 的过去式是 fell，过去分词 fallen。",
      example: "Birth rates have declined in many countries.",
      exampleCn: "许多国家的出生率下降了。"
    },
    {
      id: "up-42",
      from: "very",
      cn: "非常",
      to: [
        { en: "highly", cn: "高度地，修饰形容词或分词" },
        { en: "particularly", cn: "尤其，强调程度" }
      ],
      note: "very 不能修饰动词；highly 可修饰 skilled、effective 等。",
      example: "The findings are particularly relevant to rural schools.",
      exampleCn: "这些发现对农村学校尤其相关。"
    },
    {
      id: "up-43",
      from: "really",
      cn: "真的；确实",
      to: [
        { en: "genuinely", cn: "确实地，真心地" }
      ],
      note: "genuinely 修饰形容词或动词，表“并非表面”；口语仍可用 really。",
      example: "The reform genuinely changed how teachers plan lessons.",
      exampleCn: "这项改革确实改变了教师备课的方式。"
    },
    {
      id: "up-44",
      from: "kind of",
      cn: "有点",
      to: [
        { en: "somewhat", cn: "有些，书面" }
      ],
      note: "somewhat 修饰形容词；kind of 是口语表达，不适合书面作文。",
      example: "The evidence is somewhat limited.",
      exampleCn: "证据有些有限。"
    },
    {
      id: "up-45",
      from: "nowadays",
      cn: "如今",
      to: [
        { en: "in contemporary society", cn: "在当代社会" }
      ],
      note: "nowadays 可作副词；in contemporary society 更书面，注意加 in。",
      example: "In contemporary society, privacy is a daily concern.",
      exampleCn: "在当代社会，隐私是日常关切。"
    },
    {
      id: "up-46",
      from: "in the past",
      cn: "过去",
      to: [
        { en: "in the past few decades", cn: "在过去几十年里" }
      ],
      note: "加上时间范围更具体；搭配现在完成时，例如 have increased。",
      example: "In the past few decades, urban populations have doubled.",
      exampleCn: "在过去几十年里，城市人口翻了一番。"
    },
    {
      id: "up-47",
      from: "because",
      cn: "因为",
      to: [
        { en: "since", cn: "既然；因为" },
        { en: "as", cn: "由于，语气较弱" }
      ],
      note: "since 也可表“自从”，注意不要产生歧义；as 引导原因时多放句首。",
      example: "Since transport costs fell, online shopping expanded.",
      exampleCn: "由于运输成本下降，网购扩张了。"
    },
    {
      id: "up-48",
      from: "also",
      cn: "也；而且",
      to: [
        { en: "in addition", cn: "此外" },
        { en: "moreover", cn: "而且，更正式" }
      ],
      note: "句首衔接用 in addition / moreover 接逗号；also 不必完全避免。",
      example: "Moreover, the policy saves money.",
      exampleCn: "而且，这项政策还能省钱。"
    },
    {
      id: "up-49",
      from: "first",
      cn: "首先",
      to: [
        { en: "to begin with", cn: "首先，用于列举" },
        { en: "first and foremost", cn: "首要的是" }
      ],
      note: "to begin with 用于第一点；first and foremost 强调最重要，而非顺序。",
      example: "To begin with, the plan needs a clear budget.",
      exampleCn: "首先，这个计划需要清晰的预算。"
    },
    {
      id: "up-50",
      from: "finally",
      cn: "最后",
      to: [
        { en: "ultimately", cn: "最终，归根结底" }
      ],
      note: "ultimately 表结论或最终结果；列举最后一点仍可用 finally。",
      example: "Ultimately, the decision rests with local communities.",
      exampleCn: "最终，决定权在本地社区。"
    },
    {
      id: "up-51",
      from: "about",
      cn: "关于",
      to: [
        { en: "regarding", cn: "关于，介词" },
        { en: "with regard to", cn: "就……而言，正式" }
      ],
      note: "regarding 后直接接名词；with regard to 后也接名词，注意 regard 不加 s。",
      example: "Regarding funding, the committee has not decided.",
      exampleCn: "关于资金，委员会尚未决定。"
    },
    {
      id: "up-52",
      from: "according to",
      cn: "根据",
      to: [
        { en: "as indicated by", cn: "正如……所示" }
      ],
      note: "图表作文里 as indicated by the chart 比 according to 更自然；according to 后接来源。",
      example: "As indicated by the survey, most students prefer online materials.",
      exampleCn: "正如调查所示，大多数学生更喜欢在线材料。"
    },
    {
      id: "up-53",
      from: "die",
      cn: "死亡",
      to: [
        { en: "pass away", cn: "去世，委婉" },
        { en: "perish", cn: "丧生，多用于灾难或文学" }
      ],
      note: "pass away 用于人；perish 可用于人或动物，新闻体常见。",
      example: "Thousands of fish perished when the river dried up.",
      exampleCn: "河流干涸时成千上万的鱼死亡。"
    },
    {
      id: "up-54",
      from: "grow",
      cn: "增长；扩大",
      to: [
        { en: "expand", cn: "规模扩大" }
      ],
      note: "expand 强调范围或规模变大；数值增长仍可用 grow / increase。",
      example: "The program expanded to twenty schools.",
      exampleCn: "这个项目扩展到了二十所学校。"
    },
    {
      id: "up-55",
      from: "keep",
      cn: "保持",
      to: [
        { en: "maintain", cn: "维持（状态、水平）" }
      ],
      note: "maintain 常搭配 focus、balance、quality、standards。",
      example: "It is hard to maintain focus for two hours.",
      exampleCn: "保持两小时专注很难。"
    },
    {
      id: "up-56",
      from: "give",
      cn: "给；提供",
      to: [
        { en: "provide", cn: "提供，provide sb with sth" },
        { en: "offer", cn: "主动给予" }
      ],
      note: "provide sb with sth 或 provide sth for sb；offer 可接双宾语。",
      example: "The course provides practical feedback.",
      exampleCn: "这门课提供实用反馈。"
    },
    {
      id: "up-57",
      from: "choice",
      cn: "选择",
      to: [
        { en: "option", cn: "可选项，中性" },
        { en: "alternative", cn: "替代方案" }
      ],
      note: "option 是若干选项之一；alternative 强调可替代现有做法。",
      example: "Remote work is no longer an alternative but a norm.",
      exampleCn: "远程工作不再是替代方案，而是常态。"
    },
    {
      id: "up-58",
      from: "famous",
      cn: "著名的",
      to: [
        { en: "renowned", cn: "享有盛誉的，后接 for" },
        { en: "well-known", cn: "广为人知的" }
      ],
      note: "renowned for sth；famous 更通用，academic writing 中 renowned 更稳。",
      example: "The university is renowned for its engineering program.",
      exampleCn: "这所大学以工程专业闻名。"
    },
    {
      id: "up-59",
      from: "difficult",
      cn: "困难的",
      to: [
        { en: "challenging", cn: "有挑战性的，偏积极" },
        { en: "demanding", cn: "要求高的，耗费精力的" }
      ],
      note: "challenging 暗示值得尝试；demanding 强调对能力与精力要求高。",
      example: "The schedule is demanding but manageable.",
      exampleCn: "这个日程要求很高，但可以应付。"
    },
    {
      id: "up-60",
      from: "allow",
      cn: "让；允许",
      to: [
        { en: "enable", cn: "使能够，enable sb to do" }
      ],
      note: "enable sb to do sth；allow 同结构但语气更弱，allow doing sth 也可。",
      example: "Fast internet enables students in remote areas to attend live classes.",
      exampleCn: "高速网络让偏远地区的学生能上直播课。"
    },
    {
      id: "up-61",
      from: "serious",
      cn: "严重的",
      to: [
        { en: "severe", cn: "程度严重的" },
        { en: "grave", cn: "严重的，书面正式" }
      ],
      note: "severe 多修饰问题、天气、疾病、后果；grave 更书面，常见 grave concern、grave consequence。",
      example: "The shortage of nurses has become a severe problem in rural hospitals.",
      exampleCn: "护士短缺已成为农村医院的一个严重问题。"
    },
    {
      id: "up-62",
      from: "common",
      cn: "常见的",
      to: [
        { en: "commonplace", cn: "司空见惯的" },
        { en: "ubiquitous", cn: "无处不在的" }
      ],
      note: "commonplace 指平常、不稀奇，常作表语；ubiquitous 强调到处都有，语气更强。",
      example: "Smartphones are now ubiquitous on university campuses.",
      exampleCn: "智能手机如今在大学校园里无处不在。"
    },
    {
      id: "up-63",
      from: "obvious",
      cn: "明显的",
      to: [
        { en: "evident", cn: "有据可循的明显" },
        { en: "apparent", cn: "显而易见的" }
      ],
      note: "evident 常搭 It is evident that...；apparent 还可表示“表面上的”，注意语境。",
      example: "It is evident that early intervention improves learning outcomes.",
      exampleCn: "显而易见，早期干预能改善学习效果。"
    },
    {
      id: "up-64",
      from: "clear",
      cn: "清楚的",
      to: [
        { en: "explicit", cn: "明确直说的" },
        { en: "unambiguous", cn: "不含糊的" }
      ],
      note: "explicit 强调把要求、规则说到明处；unambiguous 强调不会产生歧义。",
      example: "The guidelines should be explicit about what counts as plagiarism.",
      exampleCn: "指南应明确说明什么算抄袭。"
    },
    {
      id: "up-65",
      from: "solve",
      cn: "解决",
      to: [
        { en: "resolve", cn: "解决（问题、冲突）" },
        { en: "settle", cn: "了结（争议）" }
      ],
      note: "resolve 常搭 problem、conflict、dispute；settle 偏“把争议定下来”。",
      example: "The two sides resolved the dispute through negotiation.",
      exampleCn: "双方通过协商解决了争端。"
    },
    {
      id: "up-66",
      from: "produce",
      cn: "产生；生产",
      to: [
        { en: "generate", cn: "产生（收益、数据、就业）" },
        { en: "yield", cn: "产出（结果、数据）" }
      ],
      note: "generate 常搭 income、jobs、electricity、interest；yield 多用于数据、结果、收成。",
      example: "The survey generated a large amount of valuable data.",
      exampleCn: "这项调查产生了大量有价值的数据。"
    },
    {
      id: "up-67",
      from: "ask",
      cn: "要求；请求",
      to: [
        { en: "request", cn: "正式请求" },
        { en: "call for", cn: "呼吁；需要" }
      ],
      note: "request 可作动词，request sth 或 request that sb do；call for 后接名词，表示“需要、要求”。",
      example: "Residents requested a public hearing on the new plan.",
      exampleCn: "居民请求就新方案举行公开听证。"
    },
    {
      id: "up-68",
      from: "say",
      cn: "说；指出",
      to: [
        { en: "state", cn: "陈述，正式" },
        { en: "remark", cn: "评论说" }
      ],
      note: "state 用于报告、声明等正式语境；remark 偏“随口评论”，常搭 remark on。",
      example: "The report states that dropout rates have fallen steadily.",
      exampleCn: "报告指出，辍学率已稳步下降。"
    },
    {
      id: "up-69",
      from: "tell",
      cn: "告诉",
      to: [
        { en: "inform", cn: "告知，inform sb of sth" },
        { en: "notify", cn: "正式通知" }
      ],
      note: "inform 常用 inform sb of sth；notify 强调正式通知，notify sb of/about sth。",
      example: "Students were informed of the schedule change by email.",
      exampleCn: "学生们通过邮件得知了日程变动。"
    },
    {
      id: "up-70",
      from: "know",
      cn: "知道",
      to: [
        { en: "be aware of", cn: "意识到" },
        { en: "recognize", cn: "认识到；承认" }
      ],
      note: "know 是“知道事实”；be aware of 强调“意识到存在”；recognize 强调“认清、承认”。",
      example: "Many freshmen are not aware of the pressure of college study.",
      exampleCn: "许多新生没有意识到大学学习的压力。"
    },
    {
      id: "up-71",
      from: "teach",
      cn: "教",
      to: [
        { en: "instruct", cn: "指导，instruct sb to do" },
        { en: "educate", cn: "教育，更宏观" }
      ],
      note: "instruct 偏“教具体做法、下指令”；educate 指系统教育、培养。",
      example: "Teachers should instruct students to check the source of online information.",
      exampleCn: "教师应指导学生核查网络信息的来源。"
    },
    {
      id: "up-72",
      from: "build",
      cn: "建造；建立",
      to: [
        { en: "construct", cn: "建造（实体设施）" },
        { en: "establish", cn: "建立（制度、关系）" }
      ],
      note: "construct 多用于建筑、设施；establish 多用于制度、关系、信誉。",
      example: "The city plans to construct two new libraries.",
      exampleCn: "该市计划建造两座新图书馆。"
    },
    {
      id: "up-73",
      from: "start",
      cn: "开始；启动",
      to: [
        { en: "initiate", cn: "发起（行动、过程）" },
        { en: "commence", cn: "开始，书面正式" }
      ],
      note: "initiate 强调主动发起一项行动或过程；commence 是 begin 的正式说法，可接动名词。",
      example: "The school initiated a program to reduce food waste.",
      exampleCn: "学校发起了一项减少食物浪费的计划。"
    },
    {
      id: "up-74",
      from: "end",
      cn: "结束",
      to: [
        { en: "conclude", cn: "结束（会议、讲话）" },
        { en: "terminate", cn: "终止（合同、进程）" }
      ],
      note: "conclude 常指会议、讲话、研究结束；terminate 偏“提前终止、解除”，如合同。",
      example: "The meeting concluded with a clear action plan.",
      exampleCn: "会议以一份明确的行动计划结束。"
    },
    {
      id: "up-75",
      from: "continue",
      cn: "继续",
      to: [
        { en: "persist", cn: "持续存在" },
        { en: "sustain", cn: "维持下去" }
      ],
      note: "persist 多指现象、问题持续存在；sustain 强调人为维持增长、努力或注意力。",
      example: "If the trend persists, housing costs will double within a decade.",
      exampleCn: "如果这一趋势持续下去，十年内住房成本将翻倍。"
    },
    {
      id: "up-76",
      from: "choose",
      cn: "选择",
      to: [
        { en: "select", cn: "挑选" },
        { en: "opt for", cn: "选择某方案" }
      ],
      note: "select 强调从多个对象中挑出；opt for 强调在选项之间做决定。",
      example: "Applicants should select courses that match their career goals.",
      exampleCn: "申请者应选择与职业目标相符的课程。"
    },
    {
      id: "up-77",
      from: "buy",
      cn: "购买",
      to: [
        { en: "purchase", cn: "购买，正式" }
      ],
      note: "purchase 作动词更正式，多用于商业、政策文本；日常口语仍用 buy。",
      example: "Consumers purchase more than half of their daily goods online.",
      exampleCn: "消费者一半以上的日常用品是在网上购买的。"
    },
    {
      id: "up-78",
      from: "spend",
      cn: "花（钱、时间）",
      to: [
        { en: "allocate", cn: "分配（资金、时间）" },
        { en: "devote", cn: "投入（精力），devote...to" }
      ],
      note: "allocate 强调按计划分配资金、时间；devote 强调把时间精力献给某事，devote...to。",
      example: "The government allocated more funds to rural education.",
      exampleCn: "政府向农村教育拨出更多资金。"
    },
    {
      id: "up-79",
      from: "save",
      cn: "保存；节约",
      to: [
        { en: "preserve", cn: "保存，保持原状" },
        { en: "conserve", cn: "节约；保护资源" }
      ],
      note: "preserve 强调保持原状、防止损坏；conserve 强调节约使用或保护自然资源。",
      example: "The museum preserves several original manuscripts of the novel.",
      exampleCn: "博物馆保存着这部小说的几份原始手稿。"
    },
    {
      id: "up-80",
      from: "waste",
      cn: "浪费",
      to: [
        { en: "squander", cn: "挥霍（机会、金钱、才能）" }
      ],
      note: "squander 强调把机会、金钱、才能白白浪费掉，语气比 waste 重。",
      example: "The team squandered a rare chance to expand its market.",
      exampleCn: "团队白白浪费了一次难得的扩张市场的机会。"
    },
    {
      id: "up-81",
      from: "hurt",
      cn: "伤害；损害",
      to: [
        { en: "undermine", cn: "逐步削弱" },
        { en: "impair", cn: "损害（功能、能力）" }
      ],
      note: "undermine 指逐步削弱信心、地位、效果；impair 多指损害功能，如视力、判断力。",
      example: "Constant comparison on social media undermines teenagers' confidence.",
      exampleCn: "社交媒体上的不断比较会削弱青少年的自信。"
    },
    {
      id: "up-82",
      from: "protect",
      cn: "保护",
      to: [
        { en: "safeguard", cn: "保障；捍卫" }
      ],
      note: "safeguard 比 protect 更正式，常搭 rights、interests、privacy。",
      example: "New rules safeguard users' privacy in online transactions.",
      exampleCn: "新规保障用户在网购中的隐私。"
    },
    {
      id: "up-83",
      from: "support",
      cn: "支持",
      to: [
        { en: "endorse", cn: "公开支持；赞同" }
      ],
      note: "endorse 多指公开表态支持某主张、产品或候选人；support 范围更广。",
      example: "Several experts endorse the proposal to extend library hours.",
      exampleCn: "几位专家公开支持延长图书馆开放时间的提议。"
    },
    {
      id: "up-84",
      from: "oppose",
      cn: "反对",
      to: [
        { en: "resist", cn: "抵制" }
      ],
      note: "resist 强调抵制压力或改变；oppose 更中性，表示反对某项计划或做法。",
      example: "Local residents resisted the plan to close the community clinic.",
      exampleCn: "当地居民抵制关闭社区诊所的计划。"
    },
    {
      id: "up-85",
      from: "agree",
      cn: "同意",
      to: [
        { en: "concur", cn: "同意，正式" }
      ],
      note: "concur 多用于书面和正式讨论，常见 concur with sb 或 concur that...。",
      example: "Most researchers concur that sleep affects memory.",
      exampleCn: "多数研究者同意睡眠会影响记忆。"
    },
    {
      id: "up-86",
      from: "worry",
      cn: "使担忧",
      to: [
        { en: "concern", cn: "使担忧，更正式" }
      ],
      note: "concern 作动词时更书面，常见 be concerned about；口语里仍多用 worry。",
      example: "Rising tuition fees concern many ordinary families.",
      exampleCn: "不断上涨的学费让许多普通家庭担忧。"
    },
    {
      id: "up-87",
      from: "afraid",
      cn: "害怕的；担心的",
      to: [
        { en: "apprehensive", cn: "忧虑的，be apprehensive about" }
      ],
      note: "apprehensive 指对将要发生的事感到不安，be apprehensive about；afraid 更口语。",
      example: "Some graduates are apprehensive about entering a tightening job market.",
      exampleCn: "一些毕业生对进入日益收紧的就业市场感到不安。"
    },
    {
      id: "up-88",
      from: "easy",
      cn: "容易的",
      to: [
        { en: "straightforward", cn: "简单直接、不复杂" }
      ],
      note: "straightforward 强调流程清楚、没有隐藏步骤；easy 偏“不费力”。",
      example: "The application process is straightforward and takes about ten minutes.",
      exampleCn: "申请流程简单直接，大约十分钟即可完成。"
    },
    {
      id: "up-89",
      from: "fast",
      cn: "快的",
      to: [
        { en: "rapid", cn: "快速的（增长、变化）" }
      ],
      note: "rapid 常搭 growth、change、development；fast 更口语，也可作副词。",
      example: "The rapid growth of online learning has changed higher education.",
      exampleCn: "在线学习的快速增长改变了高等教育。"
    },
    {
      id: "up-90",
      from: "small",
      cn: "小的",
      to: [
        { en: "minor", cn: "次要的；不严重的" },
        { en: "marginal", cn: "微小的；边缘的" }
      ],
      note: "minor 指不重要、不严重；marginal 指数量或影响极小，常搭 difference、effect。",
      example: "A minor change in the schedule made the course easier to follow.",
      exampleCn: "日程上的一处小改动让课程更容易跟上。"
    }
  ]
};
