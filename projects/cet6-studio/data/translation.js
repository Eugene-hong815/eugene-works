/* 六级冲刺台 · 翻译核心包
   真题话题据公开考试回忆；段落与参考译文为原创整理，非官方答案。
   六级翻译：30 分钟，180–200 汉字，15%（106.5 分）。 */
window.CET6_TRANSLATION = {
  meta: {
    version: "2026-10-28",
    note: "以句子为单位练：先自己译，再对照参考译文和逐句拆解。参考译文为非官方版本，用于学习，不作为评分依据。",
    exam: "30 分钟 · 180–200 汉字 · 15%（106.5 分）"
  },

  topics: [
    { id: "culture", name: "文化与历史", en: "Culture & History" },
    { id: "society", name: "社会与民生", en: "Society & Livelihood" },
    { id: "economy", name: "经济与科技", en: "Economy & Technology" },
    { id: "education", name: "教育与生态", en: "Education & Ecology" }
  ],

  passages: [
    {
      id: "spring-festival",
      title: "春节",
      topic: "culture",
      source: { type: "改编", label: "传统节日 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "春节是中国最重要的传统节日，通常在农历正月初一到来。节前，人们会打扫房屋、贴春联、准备年货，寓意辞旧迎新。除夕夜，家人围坐在一起吃年夜饭，很多人还会守岁到午夜。近年来，虽然生活方式发生了变化，但春节团圆的核心意义并没有改变。越来越多的年轻人也开始用新的方式传承这一节日，比如在网络上分享家乡的年俗。年夜饭的菜式因地区而异，但鱼几乎是每个家庭都会准备的一道菜，因为“鱼”与“余”谐音，寓意年年有余。",
      sentences: [
        {
          cn: "春节是中国最重要的传统节日，通常在农历正月初一到来。",
          en: "The Spring Festival is China's most important traditional festival, usually falling on the first day of the first lunar month.",
          notes: [
            { type: "结构", text: "usually falling on... 是分词短语作伴随状语，避免再写一个完整句子。" },
            { type: "选词", text: "节日“到来”用 fall on，比 arrive 更自然；农历是 lunar calendar。" }
          ],
          expressions: ["fall on", "the first lunar month"]
        },
        {
          cn: "节前，人们会打扫房屋、贴春联、准备年货，寓意辞旧迎新。",
          en: "Before the festival, people clean their houses, put up spring couplets, and prepare festival goods, symbolizing the farewell to the old year and the welcome of the new.",
          notes: [
            { type: "选词", text: "贴春联用 put up spring couplets；年货可译为 festival goods 或 New Year goods。" },
            { type: "结构", text: "symbolizing... 分词作结果/伴随状语，把“寓意”自然接上。" }
          ],
          expressions: ["put up spring couplets", "symbolize the farewell to the old and the welcome of the new"]
        },
        {
          cn: "除夕夜，家人围坐在一起吃年夜饭，很多人还会守岁到午夜。",
          en: "On New Year's Eve, families gather around the table for the reunion dinner, and many people stay up until midnight to see in the new year.",
          notes: [
            { type: "选词", text: "年夜饭是 reunion dinner；守岁用 stay up，后接 to see in the new year 解释目的。" },
            { type: "结构", text: "and 连接两个并列动作；第二个动作带目的状语。" }
          ],
          expressions: ["reunion dinner", "stay up until midnight"]
        },
        {
          cn: "近年来，虽然生活方式发生了变化，但春节团圆的核心意义并没有改变。",
          en: "In recent years, although lifestyles have changed, the core meaning of reunion during the Spring Festival has remained unchanged.",
          notes: [
            { type: "语法", text: "although 与 but 不能同时用；中文的“虽然……但……”只译 although 即可。" },
            { type: "时态", text: "have changed 与 has remained 都用现在完成时，强调持续到现在。" }
          ],
          expressions: ["the core meaning of reunion", "remain unchanged"]
        },
        {
          cn: "越来越多的年轻人也开始用新的方式传承这一节日，比如在网络上分享家乡的年俗。",
          en: "More and more young people are also passing on the festival in new ways, such as sharing local customs online.",
          notes: [
            { type: "选词", text: "传承用 pass on；年俗是 local customs，比 local habits 更准确。" },
            { type: "结构", text: "such as 后接动名词 sharing，与 in new ways 呼应。" }
          ],
          expressions: ["pass on", "local customs"]
        },
        {
          cn: "年夜饭的菜式因地区而异，但鱼几乎是每个家庭都会准备的一道菜，因为“鱼”与“余”谐音，寓意年年有余。",
          en: "The dishes served at the reunion dinner vary from region to region, but fish is almost always on the table, because the Chinese word for fish sounds like the word for surplus, symbolizing abundance year after year.",
          notes: [
            { type: "选词", text: "因地区而异用 vary from region to region；上桌用 be on the table。" },
            { type: "文化", text: "“鱼”与“余”谐音，可先直译 sounds like the word for surplus，再补 abundance year after year。" }
          ],
          expressions: ["vary from region to region", "symbolize abundance year after year"]
        }
      ],
      takeaways: "节日类段落的高频结构：时间/地点 + 习俗（动词短语并列）+ 意义（分词或定语从句）+ 变化（although/nowadays）。先把动词短语背准，再考虑句式。"
    },
    {
      id: "tea-culture",
      title: "中国茶文化",
      topic: "culture",
      source: { type: "改编", label: "茶文化 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "中国是茶的故乡，饮茶的历史已有数千年。茶不仅是一种饮品，也是一种生活方式。人们在与朋友聚会、商务洽谈或独自休息时，都常常泡上一壶茶。不同地区形成了各具特色的茶文化，例如广东的早茶和福建的功夫茶。如今，中国茶也走向世界，成为跨文化交流的一张名片。在中国，给客人敬茶是一种表达尊重和欢迎的方式，主人常常先递上一杯热茶，再开始交谈。茶文化强调的不只是味道，还有人与人之间的礼节与耐心。",
      sentences: [
        {
          cn: "中国是茶的故乡，饮茶的历史已有数千年。",
          en: "China is the home of tea, and the practice of tea drinking dates back thousands of years.",
          notes: [
            { type: "选词", text: "“故乡”用 the home of，比 hometown 更符合文化语境。" },
            { type: "语法", text: "date back 用一般现在时；thousands of years 前不加 for。" }
          ],
          expressions: ["the home of", "date back thousands of years"]
        },
        {
          cn: "茶不仅是一种饮品，也是一种生活方式。",
          en: "Tea is not merely a beverage but a way of life.",
          notes: [
            { type: "结构", text: "not merely... but... 比 not only... but also... 更简洁。" },
            { type: "选词", text: "beverage 比 drink 正式，适合文化类段落。" }
          ],
          expressions: ["not merely... but...", "a way of life"]
        },
        {
          cn: "人们在与朋友聚会、商务洽谈或独自休息时，都常常泡上一壶茶。",
          en: "People often brew a pot of tea when gathering with friends, holding business talks, or simply taking a break alone.",
          notes: [
            { type: "选词", text: "泡茶用 brew；商务洽谈是 business talks，比 business meeting 更宽泛。" },
            { type: "结构", text: "when + doing 三项并列，避免重复 when people..." }
          ],
          expressions: ["brew a pot of tea", "hold business talks"]
        },
        {
          cn: "不同地区形成了各具特色的茶文化，例如广东的早茶和福建的功夫茶。",
          en: "Different regions have developed distinctive tea cultures, such as morning tea in Guangdong and Gongfu tea in Fujian.",
          notes: [
            { type: "选词", text: "各具特色用 distinctive；早茶是 morning tea，功夫茶音译为 Gongfu tea。" },
            { type: "结构", text: "such as 后接名词短语，不需要完整句子。" }
          ],
          expressions: ["distinctive tea cultures", "morning tea"]
        },
        {
          cn: "如今，中国茶也走向世界，成为跨文化交流的一张名片。",
          en: "Today, Chinese tea has also reached the world and become a calling card for cross-cultural exchange.",
          notes: [
            { type: "选词", text: "“名片”意译为 calling card，表示代表/象征；不要直译 name card。" },
            { type: "时态", text: "has reached / become 用现在完成时，强调已经发生的影响。" }
          ],
          expressions: ["a calling card for cross-cultural exchange", "reach the world"]
        },
        {
          cn: "在中国，给客人敬茶是一种表达尊重和欢迎的方式，主人常常先递上一杯热茶，再开始交谈。",
          en: "In China, serving tea to guests is a way of showing respect and welcome; hosts often hand over a cup of hot tea before conversation begins.",
          notes: [
            { type: "选词", text: "敬茶用 serve tea；表达尊重用 a way of showing respect。" },
            { type: "结构", text: "分号连接两个动作，第二个动作补充具体场景。" }
          ],
          expressions: ["serve tea to guests", "a way of showing respect"]
        },
        {
          cn: "茶文化强调的不只是味道，还有人与人之间的礼节与耐心。",
          en: "Tea culture emphasizes not only flavor but also the courtesy and patience that pass between people.",
          notes: [
            { type: "结构", text: "not only... but also... 连接两个名词；that pass between people 是定语从句。" },
            { type: "选词", text: "礼节与耐心是 courtesy and patience；比 manners 更有温度。" }
          ],
          expressions: ["not only... but also...", "courtesy and patience"]
        }
      ],
      takeaways: "文化类段落常用“定义 + 功能 + 地区差异 + 影响”四步。专有名词（早茶、功夫茶）优先用官方/通行译法；没有把握时用音译 + 解释。"
    },
    {
      id: "chinese-garden",
      title: "中国园林",
      topic: "culture",
      source: { type: "改编", label: "园林 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "中国园林是世界园林艺术中的一朵奇葩，讲究人与自然和谐相处。造园者常以山水、花木和建筑相互映衬，在有限的空间里营造出无穷的意境。苏州园林是其中的代表，拙政园、留园等都被列入世界文化遗产。漫步其中，人们不仅能欣赏景致，也能感受到古人的生活智慧。中国园林还常常借助借景、框景等手法，使人在行走中不断看到新的画面。这种设计体现了中国人对自然与空间关系的独特理解。",
      sentences: [
        {
          cn: "中国园林是世界园林艺术中的一朵奇葩，讲究人与自然和谐相处。",
          en: "Chinese gardens are a distinctive treasure of world garden art, emphasizing harmony between humanity and nature.",
          notes: [
            { type: "选词", text: "“奇葩”在这里是褒义，意译为 a distinctive treasure，避免 odd flower。" },
            { type: "结构", text: "emphasizing... 分词补充说明特点。" }
          ],
          expressions: ["a distinctive treasure", "harmony between humanity and nature"]
        },
        {
          cn: "造园者常以山水、花木和建筑相互映衬，在有限的空间里营造出无穷的意境。",
          en: "Garden designers often set off mountains, water, plants, and buildings against one another to create infinite imagery within a limited space.",
          notes: [
            { type: "选词", text: "相互映衬用 set off A against B；意境可译为 imagery，比 meaning 更贴近艺术语境。" },
            { type: "结构", text: "to create 表目的；within a limited space 比 in a limited space 更书面。" }
          ],
          expressions: ["set off A against B", "create infinite imagery"]
        },
        {
          cn: "苏州园林是其中的代表，拙政园、留园等都被列入世界文化遗产。",
          en: "The gardens of Suzhou are among the finest examples, with the Humble Administrator's Garden and the Lingering Garden listed as World Heritage Sites.",
          notes: [
            { type: "选词", text: "拙政园、留园用通行译名；世界文化遗产是 World Heritage Sites。" },
            { type: "结构", text: "with + 过去分词独立结构，补充信息，避免另起一句。" }
          ],
          expressions: ["be listed as a World Heritage Site", "among the finest examples"]
        },
        {
          cn: "漫步其中，人们不仅能欣赏景致，也能感受到古人的生活智慧。",
          en: "Strolling through them, visitors can not only admire the scenery but also sense the wisdom of past generations.",
          notes: [
            { type: "结构", text: "Strolling... 分词作状语，主语是 visitors。" },
            { type: "选词", text: "古人用 past generations，比 ancient people 更自然；生活智慧可译为 wisdom。" }
          ],
          expressions: ["stroll through", "the wisdom of past generations"]
        },
        {
          cn: "中国园林还常常借助借景、框景等手法，使人在行走中不断看到新的画面。",
          en: "Chinese gardens often use techniques such as borrowed scenery and framed views, so that new pictures appear as visitors move through the space.",
          notes: [
            { type: "选词", text: "借景是 borrowed scenery；框景是 framed views。" },
            { type: "结构", text: "so that 引导结果；as visitors move 表示“随着行走”。" }
          ],
          expressions: ["borrowed scenery", "framed views"]
        },
        {
          cn: "这种设计体现了中国人对自然与空间关系的独特理解。",
          en: "This design reflects a distinctive Chinese understanding of the relationship between nature and space.",
          notes: [
            { type: "选词", text: "体现用 reflect；独特理解是 a distinctive understanding。" },
            { type: "结构", text: "the relationship between A and B 是高频搭配。" }
          ],
          expressions: ["reflect a distinctive understanding", "the relationship between nature and space"]
        }
      ],
      takeaways: "建筑/园林类段落的高频动词：be located in, date back to, be listed as, set off A against B, embody。遇到专有名词，先想官方译名，再考虑音译 + 解释。"
    },
    {
      id: "aging-society",
      title: "老龄化与养老",
      topic: "society",
      source: { type: "改编", label: "2023.12 养老话题", verified: true, note: "话题据公开真题回忆；段落为自编，非真题原文。" },
      cn: "近年来，中国老龄人口持续增长，养老问题受到越来越多的关注。传统的家庭养老模式正面临挑战，因为年轻人的工作压力不断加大。为此，社区养老、机构养老等多种模式逐渐发展起来。政府也在完善社会保障体系，鼓励社会力量参与养老服务。如何让老年人安享晚年，已成为一个重要的社会课题。一些地方还建立了社区食堂和日间照料中心，为老年人提供日常生活帮助。这些探索仍在继续，效果也有待时间检验。",
      sentences: [
        {
          cn: "近年来，中国老龄人口持续增长，养老问题受到越来越多的关注。",
          en: "In recent years, China's elderly population has continued to grow, and elderly care has attracted increasing attention.",
          notes: [
            { type: "选词", text: "老龄人口是 elderly population；养老是 elderly care。" },
            { type: "时态", text: "has continued / has attracted 用现在完成时，强调持续到现在的趋势。" }
          ],
          expressions: ["elderly population", "attract increasing attention"]
        },
        {
          cn: "传统的家庭养老模式正面临挑战，因为年轻人的工作压力不断加大。",
          en: "The traditional family-based model of elderly care is facing challenges, as young people are under mounting work pressure.",
          notes: [
            { type: "选词", text: "家庭养老是 family-based care；压力不断加大用 mounting pressure。" },
            { type: "结构", text: "as 引导原因状语，比 because 更轻。" }
          ],
          expressions: ["family-based care", "under mounting pressure"]
        },
        {
          cn: "为此，社区养老、机构养老等多种模式逐渐发展起来。",
          en: "To address this, community-based and institutional care have gradually developed.",
          notes: [
            { type: "结构", text: "To address this 是“为此”的常用译法；句子主语是两种模式。" },
            { type: "选词", text: "社区养老 community-based care；机构养老 institutional care。" }
          ],
          expressions: ["to address this", "community-based care"]
        },
        {
          cn: "政府也在完善社会保障体系，鼓励社会力量参与养老服务。",
          en: "The government is also improving the social security system and encouraging non-governmental actors to participate in elderly care.",
          notes: [
            { type: "选词", text: "社会保障体系是 social security system；社会力量可译为 non-governmental actors。" },
            { type: "结构", text: "encourage sb to do；两个动作并列共用一个主语。" }
          ],
          expressions: ["social security system", "encourage participation"]
        },
        {
          cn: "如何让老年人安享晚年，已成为一个重要的社会课题。",
          en: "How to enable older people to enjoy their later years has become an important social issue.",
          notes: [
            { type: "结构", text: "How to... 是主语从句，谓语用单数 has become。" },
            { type: "选词", text: "安享晚年用 enjoy their later years；社会课题是 social issue。" }
          ],
          expressions: ["enjoy one's later years", "a social issue"]
        },
        {
          cn: "一些地方还建立了社区食堂和日间照料中心，为老年人提供日常生活帮助。",
          en: "Some communities have also set up community canteens and day-care centers to provide daily assistance for older people.",
          notes: [
            { type: "选词", text: "建立用 set up；日间照料中心是 day-care centers。" },
            { type: "结构", text: "to provide... 表目的；daily assistance 比 help 更正式。" }
          ],
          expressions: ["set up community canteens", "day-care centers"]
        },
        {
          cn: "这些探索仍在继续，效果也有待时间检验。",
          en: "These experiments are still evolving, and their effects will take time to assess.",
          notes: [
            { type: "选词", text: "探索可译为 experiments；仍在继续用 are still evolving。" },
            { type: "结构", text: "take time to assess 是“有待时间检验”的自然表达。" }
          ],
          expressions: ["take time to assess"]
        }
      ],
      takeaways: "社会问题类段落：现象 → 原因 → 应对 → 总结。注意“养老”不要直译 old-age support 而漏掉 care；家庭/社区/机构三种模式要区分。"
    },
    {
      id: "urban-fitness",
      title: "城市人居环境与全民健身",
      topic: "society",
      source: { type: "改编", label: "2023.06 城市人居环境", verified: true, note: "话题据公开真题回忆；段落为自编，非真题原文。" },
      cn: "近年来，中国城市加快发展，城市人居环境得到显著改善。如今，政府出资购置的健身器械遍布公园和社区，越来越多的市民在家门口就能锻炼身体。城市绿道和体育场馆也在不断增加，为人们提供了更多休闲选择。这些变化不仅提高了居民的生活质量，也促进了全民健身理念的普及。与此同时，越来越多的社区组织起跑步、骑行等体育活动，让健身成为日常生活的一部分。这些设施也吸引了更多年轻人参与社区活动。",
      sentences: [
        {
          cn: "近年来，中国城市加快发展，城市人居环境得到显著改善。",
          en: "In recent years, Chinese cities have developed rapidly, and the urban living environment has improved significantly.",
          notes: [
            { type: "选词", text: "城市人居环境是 urban living environment；显著改善用 improve significantly。" },
            { type: "时态", text: "现在完成时，强调变化持续到现在。" }
          ],
          expressions: ["urban living environment", "improve significantly"]
        },
        {
          cn: "如今，政府出资购置的健身器械遍布公园和社区，越来越多的市民在家门口就能锻炼身体。",
          en: "Today, fitness equipment purchased with government funds can be found in parks and communities, allowing more and more residents to exercise close to home.",
          notes: [
            { type: "结构", text: "purchased with government funds 是过去分词作后置定语；allowing... 表结果。" },
            { type: "选词", text: "家门口用 close to home；健身器械是 fitness equipment（不可数）。" }
          ],
          expressions: ["fitness equipment", "close to home"]
        },
        {
          cn: "城市绿道和体育场馆也在不断增加，为人们提供了更多休闲选择。",
          en: "Urban greenways and sports venues are also increasing, offering people more leisure options.",
          notes: [
            { type: "选词", text: "绿道是 greenways；体育场馆是 sports venues；休闲选择是 leisure options。" },
            { type: "结构", text: "offering... 分词作结果状语。" }
          ],
          expressions: ["urban greenways", "leisure options"]
        },
        {
          cn: "这些变化不仅提高了居民的生活质量，也促进了全民健身理念的普及。",
          en: "These changes have not only improved residents' quality of life but also promoted the spread of the national fitness concept.",
          notes: [
            { type: "结构", text: "not only... but also... 连接两个过去分词；注意 not only 置于助动词后。" },
            { type: "选词", text: "全民健身是 national fitness；理念普及用 the spread of the concept。" }
          ],
          expressions: ["quality of life", "national fitness"]
        },
        {
          cn: "与此同时，越来越多的社区组织起跑步、骑行等体育活动，让健身成为日常生活的一部分。",
          en: "At the same time, more and more communities are organizing running, cycling, and other sports activities, making exercise part of daily life.",
          notes: [
            { type: "选词", text: "骑行是 cycling；组织活动用 organize activities。" },
            { type: "结构", text: "making exercise part of daily life 是分词作结果状语。" }
          ],
          expressions: ["organize sports activities", "part of daily life"]
        },
        {
          cn: "这些设施也吸引了更多年轻人参与社区活动。",
          en: "These facilities have also attracted more young people to community activities.",
          notes: [
            { type: "选词", text: "设施用 facilities；吸引某人参与用 attract sb to。" },
            { type: "时态", text: "现在完成时，强调变化已经发生。" }
          ],
          expressions: ["attract sb to", "community activities"]
        }
      ],
      takeaways: "民生类段落常考“政府/社会做了什么 + 带来什么变化”。注意不可数名词 equipment，以及 not only... but also... 的倒装与非倒装选择（这里不倒装）。"
    },
    {
      id: "high-speed-rail",
      title: "中国高铁",
      topic: "economy",
      source: { type: "改编", label: "交通基础设施 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "中国高铁的发展速度令世界瞩目。如今，高铁网络覆盖了全国大部分城市，大大缩短了城市之间的旅行时间。高铁不仅方便了人们的出行，也促进了区域经济的发展。许多游客选择乘坐高铁游览不同城市，体验沿途的风土人情。中国还积极参与其他国家的高铁建设，推动基础设施领域的国际合作。高铁的准点率较高，乘客可以更从容地安排行程。它也成为许多外国人了解中国发展的一个窗口。",
      sentences: [
        {
          cn: "中国高铁的发展速度令世界瞩目。",
          en: "The rapid development of China's high-speed rail has attracted worldwide attention.",
          notes: [
            { type: "选词", text: "高铁是 high-speed rail；令世界瞩目用 attract worldwide attention。" },
            { type: "时态", text: "现在完成时，强调影响持续。" }
          ],
          expressions: ["high-speed rail", "attract worldwide attention"]
        },
        {
          cn: "如今，高铁网络覆盖了全国大部分城市，大大缩短了城市之间的旅行时间。",
          en: "Today, the high-speed rail network covers most cities in the country, greatly shortening travel time between them.",
          notes: [
            { type: "结构", text: "greatly shortening... 分词作结果状语。" },
            { type: "选词", text: "覆盖用 cover；缩短旅行时间用 shorten travel time。" }
          ],
          expressions: ["high-speed rail network", "shorten travel time"]
        },
        {
          cn: "高铁不仅方便了人们的出行，也促进了区域经济的发展。",
          en: "High-speed rail has not only made travel more convenient but also boosted regional economic development.",
          notes: [
            { type: "结构", text: "not only... but also... 连接两个过去分词；make travel more convenient 是常见搭配。" },
            { type: "选词", text: "促进经济发展用 boost economic development。" }
          ],
          expressions: ["make travel more convenient", "boost regional development"]
        },
        {
          cn: "许多游客选择乘坐高铁游览不同城市，体验沿途的风土人情。",
          en: "Many tourists choose to travel between cities by high-speed rail and experience local customs along the way.",
          notes: [
            { type: "选词", text: "乘坐高铁用 by high-speed rail；沿途是 along the way；风土人情是 local customs。" },
            { type: "结构", text: "choose to do and experience... 两个动词并列。" }
          ],
          expressions: ["by high-speed rail", "local customs along the way"]
        },
        {
          cn: "中国还积极参与其他国家的高铁建设，推动基础设施领域的国际合作。",
          en: "China is also actively participating in high-speed rail projects in other countries, promoting international cooperation in infrastructure.",
          notes: [
            { type: "选词", text: "参与是 participate in；基础设施是 infrastructure。" },
            { type: "结构", text: "promoting... 分词作伴随/结果状语。" }
          ],
          expressions: ["participate in", "international cooperation in infrastructure"]
        },
        {
          cn: "高铁的准点率较高，乘客可以更从容地安排行程。",
          en: "High-speed trains are highly punctual, allowing passengers to plan their journeys with greater ease.",
          notes: [
            { type: "选词", text: "准点用 punctual；更从容用 with greater ease。" },
            { type: "结构", text: "allowing... 分词作结果状语。" }
          ],
          expressions: ["be highly punctual", "plan a journey with ease"]
        },
        {
          cn: "它也成为许多外国人了解中国发展的一个窗口。",
          en: "It has also become a window through which many foreigners come to understand China's development.",
          notes: [
            { type: "结构", text: "a window through which... 是定语从句，比 a window for foreigners to... 更正式。" },
            { type: "选词", text: "逐渐了解用 come to understand。" }
          ],
          expressions: ["a window through which", "come to understand"]
        }
      ],
      takeaways: "科技/基础设施类段落：成就 → 具体影响 → 人的体验 → 国际合作。注意“令世界瞩目”“缩短时间”“促进发展”这些动词短语的固定搭配。"
    },
    {
      id: "mobile-payment",
      title: "移动支付",
      topic: "economy",
      source: { type: "改编", label: "数字生活 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "移动支付已经深刻改变了中国人的日常生活。无论是在超市购物、乘坐公交，还是在街边小摊买早餐，人们都可以用手机完成付款。移动支付不仅方便快捷，还减少了现金交易带来的风险。与此同时，如何保护个人信息和资金安全，也成为人们关心的问题。相关监管制度正在不断完善。许多老年人也在家人的帮助下学会了使用手机支付。这既带来了便利，也提醒我们要关注数字鸿沟。支付平台也在加强风险提示和身份验证。",
      sentences: [
        {
          cn: "移动支付已经深刻改变了中国人的日常生活。",
          en: "Mobile payment has profoundly changed the daily lives of Chinese people.",
          notes: [
            { type: "选词", text: "移动支付是 mobile payment；深刻改变用 profoundly change。" },
            { type: "时态", text: "现在完成时，强调已经发生并持续的影响。" }
          ],
          expressions: ["mobile payment", "profoundly change"]
        },
        {
          cn: "无论是在超市购物、乘坐公交，还是在街边小摊买早餐，人们都可以用手机完成付款。",
          en: "Whether shopping in a supermarket, taking a bus, or buying breakfast from a street stall, people can complete payment with a mobile phone.",
          notes: [
            { type: "结构", text: "Whether... or... 引导让步状语；三项都用 doing，保持平行。" },
            { type: "选词", text: "街边小摊是 street stall；完成付款用 complete payment。" }
          ],
          expressions: ["whether... or...", "complete payment"]
        },
        {
          cn: "移动支付不仅方便快捷，还减少了现金交易带来的风险。",
          en: "Mobile payment is not only convenient and fast but also reduces the risks associated with cash transactions.",
          notes: [
            { type: "结构", text: "not only... but also... 连接形容词和动词时，注意保持语法一致；这里用 is... and reduces... 不太平行，更稳的写法是 is not only convenient but also secure。" },
            { type: "选词", text: "现金交易是 cash transactions；与……相关的风险是 risks associated with..." }
          ],
          expressions: ["be associated with", "cash transactions"]
        },
        {
          cn: "与此同时，如何保护个人信息和资金安全，也成为人们关心的问题。",
          en: "At the same time, how to protect personal information and financial security has become a concern.",
          notes: [
            { type: "结构", text: "how to... 是主语从句，谓语用单数 has become。" },
            { type: "选词", text: "资金安全是 financial security；个人信息是 personal information（不可数）。" }
          ],
          expressions: ["personal information", "financial security"]
        },
        {
          cn: "相关监管制度正在不断完善。",
          en: "Relevant regulatory systems are being continuously improved.",
          notes: [
            { type: "语法", text: "现在进行时被动 are being improved，表示“正在被完善”。" },
            { type: "选词", text: "监管制度是 regulatory systems；相关是 relevant。" }
          ],
          expressions: ["regulatory systems", "be continuously improved"]
        },
        {
          cn: "许多老年人也在家人的帮助下学会了使用手机支付。",
          en: "Many older people have also learned to use mobile payment with help from their families.",
          notes: [
            { type: "选词", text: "在……帮助下用 with help from；学会使用用 learn to use。" },
            { type: "时态", text: "现在完成时，强调已经发生的变化。" }
          ],
          expressions: ["with help from one's family", "learn to use mobile payment"]
        },
        {
          cn: "这既带来了便利，也提醒我们要关注数字鸿沟。",
          en: "This brings convenience, but it also reminds us to pay attention to the digital divide.",
          notes: [
            { type: "选词", text: "数字鸿沟是 the digital divide；提醒某人做用 remind sb to do。" },
            { type: "结构", text: "but it also... 形成平衡，避免只写好处。" }
          ],
          expressions: ["the digital divide", "remind sb to do"]
        },
        {
          cn: "支付平台也在加强风险提示和身份验证。",
          en: "Payment platforms are also strengthening risk warnings and identity verification.",
          notes: [
            { type: "选词", text: "加强用 strengthen；风险提示是 risk warnings。" },
            { type: "选词", text: "身份验证是 identity verification，比 check identity 更正式。" }
          ],
          expressions: ["strengthen risk warnings", "identity verification"]
        }
      ],
      takeaways: "数字生活类段落：普及 → 场景 → 好处 → 风险 → 监管。注意 payment 的搭配：make a payment / complete payment；不要写 do a payment。"
    },
    {
      id: "online-education",
      title: "在线教育与终身学习",
      topic: "education",
      source: { type: "改编", label: "在线教育 · 真题高频话题", verified: false, note: "话题常考；段落为自编，非真题原文。" },
      cn: "随着互联网技术的发展，在线教育越来越受到人们的欢迎。学习者可以根据自己的时间安排课程，也可以反复观看教学视频。在线教育打破了地域限制，让优质教育资源覆盖到更多地区。不过，它也带来了新的挑战，例如如何保证学习效果和师生互动。未来，线上与线下教育的结合可能成为一种常态。许多成年人也通过在线课程学习新技能，适应职业变化。关键在于如何把技术的便利与人的陪伴结合起来。",
      sentences: [
        {
          cn: "随着互联网技术的发展，在线教育越来越受到人们的欢迎。",
          en: "With the development of the Internet, online education has become increasingly popular.",
          notes: [
            { type: "结构", text: "With + 名词短语，表示伴随/背景；不要写成 With the Internet develops。" },
            { type: "选词", text: "越来越受欢迎用 increasingly popular，比 more and more popular 正式。" }
          ],
          expressions: ["with the development of", "increasingly popular"]
        },
        {
          cn: "学习者可以根据自己的时间安排课程，也可以反复观看教学视频。",
          en: "Learners can schedule courses around their own time and watch teaching videos repeatedly.",
          notes: [
            { type: "选词", text: "根据自己的时间安排用 schedule... around one's own time；反复是 repeatedly。" },
            { type: "结构", text: "can do A and do B，两个动作共用一个情态动词。" }
          ],
          expressions: ["schedule around one's time", "teaching videos"]
        },
        {
          cn: "在线教育打破了地域限制，让优质教育资源覆盖到更多地区。",
          en: "Online education breaks geographical barriers, bringing quality educational resources to more regions.",
          notes: [
            { type: "选词", text: "地域限制是 geographical barriers；优质教育资源是 quality educational resources。" },
            { type: "结构", text: "bringing... 分词作结果状语。" }
          ],
          expressions: ["break geographical barriers", "quality educational resources"]
        },
        {
          cn: "不过，它也带来了新的挑战，例如如何保证学习效果和师生互动。",
          en: "However, it also brings new challenges, such as how to ensure learning outcomes and teacher-student interaction.",
          notes: [
            { type: "选词", text: "学习效果是 learning outcomes；师生互动是 teacher-student interaction。" },
            { type: "结构", text: "such as 后接名词短语；how to... 作 challenges 的补充。" }
          ],
          expressions: ["learning outcomes", "teacher-student interaction"]
        },
        {
          cn: "未来，线上与线下教育的结合可能成为一种常态。",
          en: "In the future, the combination of online and offline education may become the norm.",
          notes: [
            { type: "选词", text: "线上/线下是 online / offline；常态是 the norm。" },
            { type: "结构", text: "the combination of A and B 是“A 与 B 的结合”的常用结构。" }
          ],
          expressions: ["the combination of online and offline education", "become the norm"]
        },
        {
          cn: "许多成年人也通过在线课程学习新技能，适应职业变化。",
          en: "Many adults also use online courses to learn new skills and adapt to changes in their careers.",
          notes: [
            { type: "选词", text: "适应变化用 adapt to changes；通过在线课程用 use online courses。" },
            { type: "结构", text: "to learn... and adapt... 两个目的动作并列。" }
          ],
          expressions: ["adapt to changes", "learn new skills online"]
        },
        {
          cn: "关键在于如何把技术的便利与人的陪伴结合起来。",
          en: "The key is how to combine the convenience of technology with the presence of human support.",
          notes: [
            { type: "结构", text: "The key is how to... 是“关键在于”的高分句式。" },
            { type: "选词", text: "人的陪伴/支持用 the presence of human support，比 human company 更正式。" }
          ],
          expressions: ["combine A with B", "the presence of human support"]
        }
      ],
      takeaways: "教育类段落：背景 → 便利 → 影响 → 挑战 → 展望。注意 with the development of 后接名词，不接句子；“学习效果”不要直译 study effect。"
    }
  ],

  expressions: [
    { topic: "culture", cn: "中国传统文化", en: "traditional Chinese culture", note: "文化类开头/主语", example: "Traditional Chinese culture has regained public attention in recent years." },
    { topic: "culture", cn: "文化遗产", en: "cultural heritage", note: "不可数", example: "Protecting cultural heritage is a shared responsibility." },
    { topic: "culture", cn: "非物质文化遗产", en: "intangible cultural heritage", note: "官方术语", example: "Paper-cutting is listed as intangible cultural heritage." },
    { topic: "culture", cn: "文化自信", en: "cultural confidence", note: "近年高频", example: "Cultural confidence grows when people understand their own traditions." },
    { topic: "culture", cn: "追溯到", en: "date back to", note: "后接时间点/朝代", example: "The tradition dates back to the Tang Dynasty." },
    { topic: "culture", cn: "被视为", en: "be regarded as", note: "比 be seen as 正式", example: "The festival is regarded as a symbol of reunion." },
    { topic: "culture", cn: "被列入世界文化遗产", en: "be listed as a World Heritage Site", note: "专有表达", example: "The garden was listed as a World Heritage Site in 1997." },
    { topic: "culture", cn: "代代相传", en: "pass down from generation to generation", note: "也可用 pass on", example: "The craft has been passed down from generation to generation." },
    { topic: "culture", cn: "……的象征", en: "a symbol of", note: "后接名词", example: "The dragon is a symbol of power and good fortune." },
    { topic: "culture", cn: "深深植根于", en: "be deeply rooted in", note: "文化/观念", example: "The idea is deeply rooted in Chinese philosophy." },
    { topic: "culture", cn: "文化交流", en: "cultural exchange", note: "可数/不可数", example: "The festival promotes cultural exchange between countries." },
    { topic: "culture", cn: "人与自然和谐相处", en: "harmony between humanity and nature", note: "园林/生态类", example: "Chinese gardens embody harmony between humanity and nature." },

    { topic: "society", cn: "老龄人口", en: "elderly population", note: "常与 growing 搭配", example: "The elderly population has grown steadily." },
    { topic: "society", cn: "养老", en: "elderly care", note: "不要只译 old-age", example: "Elderly care has become a major social issue." },
    { topic: "society", cn: "社会保障体系", en: "social security system", note: "政策类", example: "The government is improving the social security system." },
    { topic: "society", cn: "提高生活水平", en: "improve living standards", note: "复数 standards", example: "Economic growth has improved living standards." },
    { topic: "society", cn: "城市人居环境", en: "urban living environment", note: "2023.06 话题", example: "The urban living environment has improved significantly." },
    { topic: "society", cn: "公共设施", en: "public facilities", note: "复数", example: "The city has invested in public facilities." },
    { topic: "society", cn: "缩小差距", en: "narrow the gap", note: "可接 between A and B", example: "Education can help narrow the gap between rich and poor." },
    { topic: "society", cn: "平等获得", en: "equal access to", note: "后接名词", example: "Everyone should have equal access to public services." },
    { topic: "society", cn: "生活质量", en: "quality of life", note: "常用 improve", example: "Green spaces improve the quality of life in cities." },
    { topic: "society", cn: "全民健身", en: "national fitness", note: "政策术语", example: "The national fitness campaign has encouraged outdoor exercise." },
    { topic: "society", cn: "提高公众意识", en: "raise public awareness", note: "of + 名词", example: "The campaign aims to raise public awareness of mental health." },
    { topic: "society", cn: "在不断增加的压力下", en: "under mounting pressure", note: "mounting = 不断增加的", example: "Young workers are under mounting pressure." },

    { topic: "economy", cn: "高铁", en: "high-speed rail", note: "不可数", example: "High-speed rail has shortened travel time dramatically." },
    { topic: "economy", cn: "移动支付", en: "mobile payment", note: "常用 complete payment", example: "Mobile payment is widely used in daily life." },
    { topic: "economy", cn: "数字经济", en: "digital economy", note: "政策/经济类", example: "The digital economy has created new forms of employment." },
    { topic: "economy", cn: "基础设施", en: "infrastructure", note: "不可数", example: "The country has invested heavily in infrastructure." },
    { topic: "economy", cn: "区域发展", en: "regional development", note: "常用 promote/boost", example: "The railway has boosted regional development." },
    { topic: "economy", cn: "创新驱动发展", en: "innovation-driven development", note: "政策术语", example: "Innovation-driven development requires long-term investment." },
    { topic: "economy", cn: "科技进步", en: "scientific and technological progress", note: "常用 with", example: "With scientific and technological progress, new industries have emerged." },
    { topic: "economy", cn: "电子商务", en: "e-commerce", note: "不可数", example: "E-commerce has changed the way people shop." },
    { topic: "economy", cn: "人工智能", en: "artificial intelligence", note: "缩写 AI", example: "Artificial intelligence is reshaping the labor market." },
    { topic: "economy", cn: "数字化转型", en: "digital transformation", note: "企业/产业", example: "Digital transformation has become a priority for many firms." },
    { topic: "economy", cn: "促进经济增长", en: "boost economic growth", note: "boost 比 promote 更有力", example: "Small businesses can boost economic growth." },
    { topic: "economy", cn: "提高效率", en: "improve efficiency", note: "不可数", example: "Automation can improve efficiency but may displace workers." },

    { topic: "education", cn: "在线教育", en: "online education", note: "不可数", example: "Online education has become increasingly popular." },
    { topic: "education", cn: "优质教育资源", en: "quality educational resources", note: "复数", example: "Online platforms bring quality educational resources to rural areas." },
    { topic: "education", cn: "终身学习", en: "lifelong learning", note: "不可数", example: "Lifelong learning is essential in a changing job market." },
    { topic: "education", cn: "自主学习", en: "independent learning", note: "也可用 self-directed learning", example: "Independent learning requires both freedom and feedback." },
    { topic: "education", cn: "实践技能", en: "practical skills", note: "复数", example: "Internships help students develop practical skills." },
    { topic: "education", cn: "批判性思维", en: "critical thinking", note: "不可数", example: "Critical thinking is more than memorizing facts." },
    { topic: "education", cn: "平等受教育机会", en: "equal access to education", note: "access 不可数", example: "The policy aims to ensure equal access to education." },
    { topic: "education", cn: "师生互动", en: "teacher-student interaction", note: "不可数", example: "Online courses often lack face-to-face teacher-student interaction." },
    { topic: "education", cn: "学习效果", en: "learning outcomes", note: "常用 improve/ensure", example: "Small classes can improve learning outcomes." },
    { topic: "education", cn: "数字素养", en: "digital literacy", note: "不可数", example: "Digital literacy is essential for evaluating online information." },
    { topic: "education", cn: "可持续发展", en: "sustainable development", note: "政策/生态", example: "Sustainable development balances growth and environmental protection." },
    { topic: "education", cn: "绿色生活方式", en: "green lifestyle", note: "常用 adopt", example: "More citizens are adopting a green lifestyle." },

    { topic: "culture", cn: "在……中扮演重要角色", en: "play an important role in", note: "后接名词/动名词", example: "Culture plays an important role in shaping identity." },
    { topic: "culture", cn: "不仅……而且……", en: "not only... but also...", note: "注意平行结构", example: "The festival is not only a celebration but also a bond between generations." },
    { topic: "economy", cn: "随着……的发展", en: "with the development of", note: "后接名词，不接句子", example: "With the development of technology, remote work has become common." },
    { topic: "society", cn: "人们普遍认为", en: "It is widely believed that", note: "正式开头", example: "It is widely believed that education changes lives." },
    { topic: "society", cn: "不可否认", en: "There is no denying that", note: "让步/开头", example: "There is no denying that technology has transformed communication." },
    { topic: "economy", cn: "与……相比", en: "compared with", note: "后接名词", example: "Compared with cars, high-speed rail is more energy-efficient." },
    { topic: "economy", cn: "在……方面", en: "in terms of", note: "后接名词", example: "In terms of efficiency, the new system is superior." },
    { topic: "society", cn: "有助于", en: "contribute to", note: "to 是介词，后接名词/动名词", example: "Volunteering contributes to a stronger sense of community." },
    { topic: "education", cn: "使某人有可能做某事", en: "make it possible for sb to do", note: "it 是形式宾语", example: "Online courses make it possible for adults to study at home." },
    { topic: "education", cn: "重视", en: "attach importance to", note: "to 是介词", example: "Schools should attach importance to students' well-being." },
    { topic: "society", cn: "采取措施", en: "take measures to", note: "后接动词原形", example: "The government has taken measures to reduce pollution." },
    { topic: "culture", cn: "充当……之间的桥梁", en: "serve as a bridge between", note: "文化/交流类", example: "Language serves as a bridge between different cultures." }
  ],

  errors: [
    { bad: "With the development of the society", good: "With the development of society", why: "泛指社会时，society 前不加 the。" },
    { bad: "the development of economy", good: "economic development", why: "更自然的名词搭配；避免 the development of economy 这种中式表达。" },
    { bad: "more and more people", good: "an increasing number of people", why: "正式写作中优先用后者的变体；口语中 more and more 也可。" },
    { bad: "has a history of 5000 years", good: "has a history of 5,000 years / dates back 5,000 years", why: "数字前加逗号更规范；也可用 date back。" },
    { bad: "is located in the south of China", good: "is located in southern China", why: "两者都可，但 southern China 更简洁；注意 south of China 与 southern China 的区别。" },
    { bad: "is known as the symbol of China", good: "is regarded as a symbol of China", why: "a symbol of 更自然；the symbol of 太绝对。" },
    { bad: "not only improves efficiency, but also reduce costs", good: "not only improves efficiency but also reduces costs", why: "not only... but also... 两侧结构要平行。" },
    { bad: "People widely believe that", good: "It is widely believed that", why: "正式写作用被动更自然；People widely believe 也可以，但稍口语。" },
    { bad: "protect environment", good: "protect the environment", why: "特指我们共同的环境，加 the。" },
    { bad: "improve the living level", good: "improve living standards", why: "生活水平用 living standards，不用 living level。" },
    { bad: "promote the cultural exchange", good: "promote cultural exchange", why: "泛指文化交流时，cultural exchange 前不加 the。" },
    { bad: "The reason is because of the policy", good: "The reason is the policy / This is because of the policy", why: "The reason is because 语义重复；二选一。" }
  ]
};
