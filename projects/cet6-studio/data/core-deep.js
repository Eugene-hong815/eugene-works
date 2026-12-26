/* 核心词书补全层
   只补核心词书 2742 里原先资料较薄的词：例句、用法搭配、考点，以及同义 / 近义 / 派生 / 反义。
   例句为本项目原创；关系词以 WordNet 3.0 候选为基础人工筛选，允许词表外的常用词（卡片上标「未收录」）。
   取用顺序见 js/words-full.js：已有精讲例句 / 用法 / 关系层优先，缺什么补什么，不覆盖原数据。
   当前覆盖 80 词：词书前 30 个资料薄的词（ecosystem → agreeable），加上第 670–699、700–729 两组里缺项的词；
   每条只写该词缺的栏（有的补例句，有的补用法，有的只补关系），后续按同一格式分批追加。 */
window.CET6_CORE_DEEP = {
  "ecosystem": {
    ex: "Cutting down the riverside forest would upset the whole ecosystem.",
    exCn: "砍伐河岸森林会破坏整个生态系统。",
    use: [["marine ecosystem", "海洋生态系统"], ["a fragile ecosystem", "脆弱的生态系统"]],
    tip: "可数名词，常与 fragile / marine / natural 搭配，环保题很好用。"
  },
  "stereotype": {
    ex: "The idea that older workers resist change is a stereotype rather than a fact.",
    exCn: "认为年长员工抗拒变化是一种刻板印象，而不是事实。",
    use: [["gender stereotype", "性别刻板印象"], ["break a stereotype", "打破刻板印象"]],
    tip: "作名词可数；作动词时常用 be stereotyped as…（被刻板地视为）。",
    near: ["pigeonhole", "label"],
    drv: ["stereotypical"]
  },
  "adolescent": {
    ex: "Many adolescents need clear limits as well as encouragement.",
    exCn: "许多青少年既需要鼓励，也需要明确的界限。",
    use: [["adolescent behavior", "青少年行为"], ["during adolescence", "在青春期"]],
    tip: "adolescent 作名词指青少年，作形容词指青春期的；抽象名词是 adolescence。",
    syn: ["teenager", "teen"],
    drv: ["adolescence"]
  },
  "calorie": {
    ex: "A single slice of this cake contains about three hundred calories.",
    exCn: "这块蛋糕一片就含有大约三百卡路里。",
    use: [["burn calories", "消耗热量"], ["low-calorie diet", "低热量饮食"]],
    tip: "可数名词；营养学里的大卡也叫 kilocalorie。",
    drv: ["caloric"]
  },
  "dual": {
    ex: "The course serves a dual purpose: it teaches writing and builds vocabulary.",
    exCn: "这门课有双重目的：既教写作，又扩大词汇量。",
    use: [["dual role", "双重角色"], ["dual function", "双重功能"]],
    tip: "只作形容词，放在名词前；强调“两部分 / 双重”时比 double 更正式。",
    syn: ["double", "twofold"],
    drv: ["duality"]
  },
  "recycle": {
    ex: "The city recycles glass, paper and metal from households every week.",
    exCn: "这座城市每周回收家庭产生的玻璃、纸张和金属。",
    use: [["recycle waste", "回收废物"], ["recycled materials", "再生材料"]],
    tip: "及物动词；表示“把…回收成…”用 recycle sth into sth。",
    near: ["reuse", "reprocess"],
    drv: ["recycling"]
  },
  "coral": {
    ex: "Rising sea temperatures have bleached large areas of coral.",
    exCn: "海水温度上升使大片珊瑚白化。",
    use: [["coral reef", "珊瑚礁"], ["coral bleaching", "珊瑚白化"]],
    tip: "不可数名词；环保题常写 coral reefs are dying / bleaching。"
  },
  "autonomy": {
    ex: "The new rules give local schools more autonomy over their budgets.",
    exCn: "新规定让当地学校在预算上拥有更多自主权。",
    use: [["regional autonomy", "地区自治"], ["a degree of autonomy", "一定程度的自主权"]],
    tip: "不可数名词；说“对…的自主权”用 autonomy over sth。",
    syn: ["independence", "self-government"],
    drv: ["autonomous"]
  },
  "irrigation": {
    ex: "Without irrigation, few crops could survive in this dry region.",
    exCn: "没有灌溉，这片干旱地区几乎没有作物能存活。",
    use: [["irrigation system", "灌溉系统"], ["drip irrigation", "滴灌"]],
    tip: "不可数名词；动词是 irrigate，形容词是 irrigated。",
    drv: ["irrigate"]
  },
  "haven": {
    ex: "The library became a quiet haven for students during the exam week.",
    exCn: "考试周里，图书馆成了学生安静的避风港。",
    use: [["a safe haven", "安全的避风港"], ["a haven for wildlife", "野生动物的庇护所"]],
    tip: "可数名词，常与 safe / peaceful 搭配；说“某类人的避风港”用 a haven for…。",
    syn: ["shelter", "refuge"],
    near: ["sanctuary"]
  },
  "celebrity": {
    ex: "The charity event attracted several celebrities and raised a million yuan.",
    exCn: "这场慈善活动吸引了几位名人，筹集了一百万元。",
    use: [["a famous celebrity", "知名名人"], ["celebrity culture", "名人文化"]],
    tip: "指人时可数；指“名气”时不可数，如 gain celebrity。",
    syn: ["star", "public figure"],
    near: ["fame", "renown"]
  },
  "census": {
    ex: "The census shows that the population of the town has doubled in ten years.",
    exCn: "人口普查显示，这个镇的人口十年间翻了一番。",
    use: [["population census", "人口普查"], ["census data", "普查数据"]],
    tip: "可数名词；常见搭配 take a census（进行普查）。",
    syn: ["population count"]
  },
  "limitation": {
    ex: "The study has one obvious limitation: it covers only one city.",
    exCn: "这项研究有一个明显的局限：它只覆盖了一个城市。",
    use: [["a major limitation", "主要局限"], ["impose limitations on", "对…加以限制"]],
    tip: "作“局限”可数；作“限制”常用 limitation on sth。",
    syn: ["restriction", "limit"],
    drv: ["limit"]
  },
  "adverse": {
    ex: "Lack of sleep has an adverse effect on memory and judgment.",
    exCn: "睡眠不足对记忆和判断有不利影响。",
    use: [["adverse effect", "不利影响"], ["adverse conditions", "不利条件"]],
    tip: "只作形容词，最常搭配 effect / impact / conditions；副词是 adversely。",
    syn: ["unfavorable", "harmful"],
    ant: ["favorable", "beneficial"]
  },
  "acupuncture": {
    ex: "She tried acupuncture to relieve the pain in her back.",
    exCn: "她尝试用针灸缓解背部的疼痛。",
    use: [["acupuncture treatment", "针灸治疗"], ["acupuncture needles", "针灸针"]],
    tip: "不可数名词；说“接受针灸”用 have / receive acupuncture。"
  },
  "dinosaur": {
    ex: "The museum has a complete dinosaur skeleton in its main hall.",
    exCn: "博物馆主厅里有一具完整的恐龙骨架。",
    use: [["dinosaur fossils", "恐龙化石"], ["a dinosaur skeleton", "恐龙骨架"]],
    tip: "可数名词；口语里也可指“过时的人或事物”。"
  },
  "sanctuary": {
    ex: "The island serves as a sanctuary for rare seabirds.",
    exCn: "这座岛是珍稀海鸟的庇护所。",
    use: [["a wildlife sanctuary", "野生动物保护区"], ["seek sanctuary", "寻求庇护"]],
    tip: "可数名词；既可指保护区 / 避难所，也可指教堂里的圣殿。",
    syn: ["refuge", "haven", "shelter"]
  },
  "antibiotic": {
    ex: "Doctors warn that antibiotics do not work against viral infections.",
    exCn: "医生提醒，抗生素对病毒感染无效。",
    use: [["take antibiotics", "服用抗生素"], ["antibiotic resistance", "抗生素耐药性"]],
    tip: "常用复数 antibiotics；谈公共卫生时常写 antibiotic resistance。"
  },
  "profile": {
    ex: "The magazine published a short profile of the young scientist.",
    exCn: "这本杂志刊登了一篇关于这位年轻科学家的简介。",
    use: [["a detailed profile", "详细的简介"], ["keep a low profile", "保持低调"]],
    tip: "指“简介 / 形象”时可数；keep a low profile 是高频习语。",
    syn: ["outline", "portrait"],
    drv: ["profiling"]
  },
  "pasta": {
    ex: "We had pasta with tomato sauce for dinner.",
    exCn: "我们晚饭吃了番茄酱意大利面。",
    use: [["fresh pasta", "新鲜意大利面"], ["a pasta dish", "一道意面"]],
    tip: "不可数名词；泛指意面时不加 a，说 a bowl of pasta。"
  },
  "predator": {
    ex: "Wolves are top predators that help keep the deer population under control.",
    exCn: "狼是顶级捕食者，有助于控制鹿群数量。",
    use: [["natural predator", "天敌"], ["predator and prey", "捕食者与猎物"]],
    tip: "可数名词；形容词 predatory 还可表示“掠夺性的”。",
    syn: ["hunter"],
    near: ["predatory animal"],
    ant: ["prey"],
    drv: ["predatory"]
  },
  "livestock": {
    ex: "The drought left farmers with little water for their livestock.",
    exCn: "干旱使农民几乎没有水可供牲畜饮用。",
    use: [["raise livestock", "饲养牲畜"], ["livestock farming", "畜牧业"]],
    tip: "不可数集合名词，通常不加 -s；谓语可用复数。",
    syn: ["cattle", "farm animals"]
  },
  "beneficial": {
    ex: "Regular exercise is beneficial to both body and mind.",
    exCn: "经常锻炼对身心都有益。",
    use: [["be beneficial to", "对…有益"], ["mutually beneficial", "互利的"]],
    tip: "常用 be beneficial to sb/sth；考试里用 to 比 for 更稳。",
    syn: ["advantageous", "helpful", "favorable"],
    ant: ["harmful", "adverse"]
  },
  "questionnaire": {
    ex: "We asked two hundred students to complete a short questionnaire.",
    exCn: "我们请两百名学生填写了一份简短的问卷。",
    use: [["fill in a questionnaire", "填写问卷"], ["questionnaire survey", "问卷调查"]],
    tip: "可数名词；填写用 fill in / complete，不用 write。",
    syn: ["survey", "form"]
  },
  "obsess": {
    ex: "He is obsessed with the idea of winning the competition.",
    exCn: "他一心想着赢得这场比赛。",
    use: [["be obsessed with", "痴迷于"], ["obsess over details", "纠结于细节"]],
    tip: "最常用被动结构 be obsessed with；名词是 obsession。",
    syn: ["preoccupy", "haunt"],
    drv: ["obsession", "obsessive"]
  },
  "deplete": {
    ex: "Intensive farming can quickly deplete the soil of nutrients.",
    exCn: "集约化耕作会迅速耗尽土壤中的养分。",
    use: [["deplete resources", "耗尽资源"], ["deplete the ozone layer", "消耗臭氧层"]],
    tip: "及物动词；常说 deplete sth of sth，名词是 depletion。",
    syn: ["exhaust", "drain", "consume"],
    drv: ["depletion"]
  },
  "counterpart": {
    ex: "The minister met her counterpart from Japan to discuss trade.",
    exCn: "这位部长会见了她的日本同行，讨论贸易问题。",
    use: [["one's counterpart", "某人的对应人物"], ["a male counterpart", "男性对应者"]],
    tip: "可数名词；指“职位 / 作用相当的人或物”，常与物主代词连用。",
    syn: ["equivalent", "peer"],
    near: ["opposite number"]
  },
  "chamber": {
    ex: "The bill was debated in the upper chamber of the parliament.",
    exCn: "这项法案在议会上院进行了辩论。",
    use: [["the upper chamber", "上院"], ["a chamber of commerce", "商会"]],
    tip: "可数名词；除“房间 / 议院”外，还可指机器或体内的腔室。",
    syn: ["room", "hall"],
    near: ["cavity"]
  },
  "indigenous": {
    ex: "The museum works with indigenous communities to protect their language.",
    exCn: "博物馆与原住民社区合作，保护他们的语言。",
    use: [["indigenous people", "原住民"], ["indigenous to", "原产于"]],
    tip: "作形容词；说“某地原产的”用 be indigenous to a place。",
    syn: ["native", "local"],
    ant: ["foreign", "exotic"]
  },
  "agreeable": {
    ex: "We spent an agreeable afternoon walking along the river.",
    exCn: "我们在河边散步，度过了一个愉快的下午。",
    use: [["an agreeable climate", "宜人的气候"], ["be agreeable to", "同意 / 接受…"]],
    tip: "既可指“令人愉快的”，也可指“愿意的”，后者常用 be agreeable to sth。",
    syn: ["pleasant", "pleasing"],
    ant: ["disagreeable"],
    drv: ["agreeably"]
  },

  /* 第 670–699 组（用户截图所在组）：只补该词缺的那一栏，已有的例句 / 用法 / 关系不重复写。 */
  "flaw": {
    ex: "The only flaw in the plan is that it ignores the cost of training.",
    exCn: "这个计划唯一的缺点是忽略了培训成本。"
  },
  "sensible": {
    ex: "It is sensible to check the weather before setting out.",
    exCn: "出发前查看天气是明智的。"
  },
  "mechanical": {
    ex: "The breakdown was caused by a mechanical fault, not by human error.",
    exCn: "这次故障是机械故障造成的，不是人为失误。"
  },
  "extinct": {
    ex: "Many species became extinct after their habitats were destroyed.",
    exCn: "许多物种在栖息地被破坏后灭绝了。",
    near: ["vanished"],
    drv: ["extinction"]
  },
  "distort": {
    ex: "The report distorts the facts to make the company look responsible.",
    exCn: "这篇报道歪曲事实，让公司显得很负责任。",
    use: [["distort the facts", "歪曲事实"], ["distort the market", "扭曲市场"]],
    tip: "及物动词；常搭配 facts / truth / market / image，名词是 distortion。"
  },
  "ideology": {
    ex: "The two parties differ in ideology but agree on this bill.",
    exCn: "两党意识形态不同，但在这项法案上意见一致。",
    use: [["political ideology", "政治意识形态"], ["dominant ideology", "主流意识形态"]],
    tip: "可数或不可数；谈社会、政治、文化题时常用。"
  },
  "exclusive": {
    ex: "The club is exclusive: new members must be invited by existing ones.",
    exCn: "这个俱乐部门槛很高：新成员必须由现有成员邀请。"
  },
  "visualize": {
    ex: "Try to visualize the finished room before you choose the colors.",
    exCn: "选颜色之前，先试着想象房间完成后的样子。",
    use: [["visualize the process", "想象这个过程"], ["visualize data", "把数据可视化"]],
    tip: "及物动词；名词是 visualization，形容词是 visual。"
  },
  "intrinsic": {
    ex: "Curiosity has an intrinsic value that tests cannot measure.",
    exCn: "好奇心有一种考试无法衡量的内在价值。",
    use: [["intrinsic value", "内在价值"], ["intrinsic motivation", "内在动机"]],
    tip: "常与 value / motivation / quality 搭配；反义词是 extrinsic。",
    syn: ["inherent", "innate"],
    ant: ["extrinsic"]
  },
  "fluctuate": {
    ex: "Vegetable prices fluctuate with the weather and the season.",
    exCn: "蔬菜价格随天气和季节波动。",
    use: [["fluctuate widely", "大幅波动"], ["fluctuate between A and B", "在 A 与 B 之间波动"]],
    tip: "不及物动词；名词是 fluctuation，常说 prices fluctuate。"
  },
  "dictate": {
    ex: "The size of the room will dictate how much furniture we can buy.",
    exCn: "房间的大小将决定我们能买多少家具。"
  },
  "feminist": {
    ex: "The feminist writer argued that language itself can shape gender roles.",
    exCn: "这位女权主义作家认为，语言本身也能塑造性别角色。",
    use: [["feminist movement", "女权运动"], ["feminist writer", "女权主义作家"]],
    tip: "作名词指女权主义者，作形容词指女权主义的；相关词 feminism。",
    drv: ["feminism"]
  },
  "handicraft": {
    ex: "The village is known for its traditional handicraft, especially weaving.",
    exCn: "这个村子以传统手工艺闻名，尤其是编织。",
    use: [["traditional handicraft", "传统手工艺"], ["handicraft skills", "手工艺技能"]],
    tip: "可数或不可数；谈传统文化、旅游商品时常用。",
    syn: ["craft"],
    near: ["handiwork"]
  },
  "aristocrat": {
    ex: "The young aristocrat gave away much of his fortune to the poor.",
    exCn: "这位年轻贵族把大部分财产捐给了穷人。",
    use: [["a wealthy aristocrat", "富有的贵族"], ["the aristocracy", "贵族阶层"]],
    tip: "指个人用 aristocrat，指阶层常用 the aristocracy；形容词是 aristocratic。",
    near: ["noble"],
    drv: ["aristocracy", "aristocratic"]
  },
  "multitude": {
    ex: "A multitude of small decisions can change the course of a project.",
    exCn: "大量细小的决定可以改变一个项目的走向。",
    use: [["a multitude of", "大量的…"], ["the multitude", "民众，大众"]],
    tip: "a multitude of + 可数名词复数，谓语随名词；书面语里比 many 更正式。"
  },
  "update": {
    ex: "Please update the file before you send it to the team.",
    exCn: "把文件发给团队之前，请先更新。",
    near: ["revise", "refresh"]
  },
  "electrical": {
    ex: "The storm caused an electrical failure across the district.",
    exCn: "暴风雨导致整个地区停电。"
  },
  "peninsula": {
    ex: "The town lies on a narrow peninsula between two bays.",
    exCn: "这个镇位于两个海湾之间一条狭窄的半岛上。",
    drv: ["peninsular"]
  },
  "scope": {
    ex: "The scope of the study is limited to urban households.",
    exCn: "这项研究的范围仅限于城市家庭。"
  },
  "poisonous": {
    ex: "Some mushrooms look harmless but are highly poisonous.",
    exCn: "有些蘑菇看起来无害，其实有剧毒。",
    syn: ["toxic", "venomous"],
    ant: ["harmless"],
    drv: ["poison"]
  },
  "disrupt": {
    ex: "Heavy snow disrupted traffic across the north of the country.",
    exCn: "大雪扰乱了该国北部的交通。"
  },
  "oppress": {
    ex: "The new laws were used to oppress anyone who criticized the government.",
    exCn: "新法律被用来压迫任何批评政府的人。",
    use: [["oppress the poor", "压迫穷人"], ["feel oppressed", "感到压抑"]],
    tip: "及物动词；名词是 oppression，形容词是 oppressive。"
  },
  "passive": {
    ant: ["active"],
    near: ["inactive"],
    drv: ["passivity"]
  },
  "mask": {
    near: ["disguise", "cover"],
    drv: ["masked"]
  },

  /* 第 700–729 组：同样只补该词缺的栏。 */
  "contaminate": {
    ex: "Industrial waste has contaminated the river and nearby farmland.",
    exCn: "工业废料污染了河流和附近的农田。",
    use: [["contaminate the water", "污染水源"], ["contaminated food", "受污染的食物"]],
    tip: "及物动词；名词是 contamination，形容词是 contaminated。"
  },
  "graze": {
    ex: "Cattle graze on the hillside during the summer.",
    exCn: "夏天牛群在山坡上吃草。",
    use: [["graze on grass", "吃草"], ["graze against", "擦过"]],
    tip: "作“吃草”时不及物，常搭配 graze on；作“擦伤”时及物。"
  },
  "tuition": {
    ex: "Tuition fees have risen faster than many families' incomes.",
    exCn: "学费上涨的速度超过了许多家庭收入的增长。",
    near: ["fee", "instruction"]
  },
  "flip": {
    near: ["turn", "overturn"],
    drv: ["flipper"]
  },
  "discern": {
    ex: "It is hard to discern the difference between the two designs at a glance.",
    exCn: "一眼看去，很难分辨这两个设计的差别。",
    use: [["discern a difference", "看出差别"], ["discern between right and wrong", "分辨是非"]],
    tip: "及物或 discern between；形容词是 discernible。"
  },
  "appliance": {
    ex: "The kitchen is equipped with modern appliances such as a dishwasher.",
    exCn: "厨房配有洗碗机等现代电器。",
    use: [["household appliance", "家用电器"], ["electrical appliances", "电器"]],
    tip: "可数名词；常用复数 appliances 统称家电。"
  },
  "prospective": {
    ex: "Prospective students are invited to visit the campus in May.",
    exCn: "有意报考的学生受邀在五月参观校园。",
    use: [["prospective buyer", "潜在买家"], ["prospective student", "潜在学生"]],
    tip: "只作形容词，放在名词前；相关名词是 prospect。",
    syn: ["potential", "likely"],
    drv: ["prospect"]
  },
  "sheer": {
    ex: "The sheer size of the crowd surprised the organizers.",
    exCn: "人群规模之大让组织者感到吃惊。",
    syn: ["utter", "absolute"],
    near: ["steep"]
  },
  "manual": {
    ex: "Read the manual before you use the machine.",
    exCn: "使用机器之前先读说明书。"
  },
  "orientation": {
    ex: "The week before classes begins with an orientation for new students.",
    exCn: "开学前一周会先为新生举办迎新活动。",
    drv: ["orient", "oriented"]
  },
  "aggressive": {
    syn: ["hostile", "combative"],
    ant: ["peaceful"],
    drv: ["aggression"]
  },
  "transaction": {
    near: ["deal", "exchange"],
    drv: ["transact"]
  },
  "minimal": {
    ex: "The damage was minimal, so we did not need to repair the roof.",
    exCn: "损坏很小，我们不需要修屋顶。"
  },
  "paradox": {
    ex: "It is a paradox that such a wealthy country has so many hungry children.",
    exCn: "这样一个富裕的国家却有这么多挨饿的孩子，真是个悖论。",
    use: [["a curious paradox", "奇怪的悖论"], ["the paradox of choice", "选择的悖论"]],
    tip: "可数名词；形容词是 paradoxical，副词是 paradoxically。",
    near: ["contradiction"],
    drv: ["paradoxical"]
  },
  "finite": {
    ex: "The planet has a finite supply of fresh water.",
    exCn: "地球的淡水供应是有限的。",
    use: [["finite resources", "有限的资源"], ["a finite number of", "有限数量的"]],
    tip: "常与 resources / supply / number 搭配；反义词是 infinite。",
    ant: ["infinite"]
  },
  "skeptical": {
    use: [["be skeptical about", "对…持怀疑态度"], ["a skeptical view", "怀疑的看法"]],
    tip: "美式拼写 skeptical，英式 sceptical；常用 be skeptical about / of。",
    syn: ["doubtful", "suspicious"],
    ant: ["convinced"],
    drv: ["skepticism"]
  },
  "presumably": {
    ex: "Presumably, the meeting was cancelled because of the snow.",
    exCn: "会议很可能是因为下雪而取消了。",
    drv: ["presume", "presumed"]
  },
  "bypass": {
    ex: "The new road bypasses the town centre and reduces traffic.",
    exCn: "新修的道路绕过市中心，缓解了交通。",
    syn: ["avoid", "skirt"]
  },
  "rating": {
    ex: "The restaurant received a high rating for its service.",
    exCn: "这家餐厅因服务好而获得高评分。",
    drv: ["rate"]
  },
  "practitioner": {
    ex: "The course is designed for both students and medical practitioners.",
    exCn: "这门课程既面向学生，也面向执业医生。",
    use: [["medical practitioner", "执业医生"], ["a practitioner of", "…的实践者"]],
    tip: "可数名词；指律师、医生等专业人士，也指某种技艺的实践者。",
    drv: ["practice"]
  },
  "tactic": {
    ex: "Changing the subject is a common tactic when someone feels cornered.",
    exCn: "当有人感到被逼问时，转移话题是常见的策略。",
    use: [["a delaying tactic", "拖延策略"], ["marketing tactics", "营销策略"]],
    tip: "可数名词；常以复数 tactics 出现，形容词是 tactical。",
    syn: ["strategy", "maneuver"],
    drv: ["tactical"]
  },
  "specification": {
    ex: "The parts must be made to the exact specifications in the drawing.",
    exCn: "这些零件必须按照图纸上的精确规格制造。",
    use: [["technical specifications", "技术规格"], ["meet specifications", "符合规格"]],
    tip: "常用复数 specifications（规格说明）；动词是 specify。",
    drv: ["specify"]
  },
  "submarine": {
    ex: "The submarine stayed underwater for several weeks.",
    exCn: "这艘潜艇在水下停留了数周。",
    near: ["underwater", "undersea"]
  },
  "cholesterol": {
    ex: "Eating too much fried food can raise your cholesterol.",
    exCn: "吃太多油炸食品会升高胆固醇。"
  },
  "sequence": {
    ex: "The dancers practiced the sequence of steps until it was smooth.",
    exCn: "舞者们把这一连串舞步练到流畅为止。"
  },
  "desirable": {
    ex: "A quiet neighborhood is highly desirable for families with young children.",
    exCn: "安静的社区对有幼儿的家庭非常有吸引力。"
  }
};
