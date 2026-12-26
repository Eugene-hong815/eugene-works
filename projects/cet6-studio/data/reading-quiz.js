/* 阅读 · Section C 仔细阅读理解
 *
 * 语料全部由本项目原创，不引用任何真题原文。按官方结构设定：
 *   2 篇，每篇约 430 词，各 5 题；每题 14.2 分（由官方 20% 换算），共 142 分，是整张卷子最贵的一块。
 *   仔细阅读是题文同序的：第 1 题的证据在第 1–2 段，第 5 题在后段。匹配题才打乱。
 *
 * 字段：
 *   passages[i] = { id, title, topic, words, paras: [string], questions: [...] }
 *   questions[j] = { q, opts, ans, at, key, kinds, why }
 *     at   = 证据所在段下标（脚本据此定位，不靠人工数）
 *     key  = 该段中必须真实存在的片段
 *     kinds= 每个干扰项的陷阱类型，与选项下标对齐
 *     why  = 正确项是怎么从原文改写来的
 */
window.CET6_READING_QUIZ = {
  meta: {
    origin: "本项目原创语料 · 仿六级题型，不是真题",
    rule: "题文同序，每题 4 个选项；单题超过 90 秒先标记跳过，别在一题上耗尽整块时间。"
  },
  passages: [
    {
      id: "quiz-degree",
      title: "一度法则：改变环境，而不是改变意志",
      topic: "心理 · 行为改变",
      words: 436,
      paras: [
        "People who set out to change a habit almost always begin with the same instrument: themselves. They decide to be more disciplined, they resolve to wake earlier, they download an application intended to strengthen their willpower. The failure rate of these campaigns is so consistently high that it has become a joke, yet the joke conceals a genuine finding. When researchers stop asking how much motivation people have and start asking what the person was standing next to, a different explanation appears.",
        "A well-known study of office snacking did not measure desire or self-control at all. Researchers placed bowls of candy on desks in full view of the workers, and then, without telling anyone, moved the bowls twelve metres away into a corridor. Consumption fell by more than three quarters over the following weeks. Nobody had become weaker or stronger. The only thing that changed was the number of steps between an impulse and its satisfaction, and that number turned out to be sufficient.",
        "The lesson is not that small causes have large effects, which is a truism, but that the unit of intervention has been wrongly located. A habit is usually described as a property of a person — she is the kind of person who smokes, he is the kind of person who procrastinates — and therefore as something to be corrected from inside. In practice a habit is a stable response to a stable arrangement of objects and cues. Remove the arrangement and the response often goes with it, no negotiation required. This is why the same person can be an immaculate cook in her own kitchen and a careless one in a friend's house: the will did not vary between the two rooms, the bowls did.",
        "None of this makes motivation useless, and it is worth being exact about what it does make useless. Motivation is very good at starting an action and hopeless at sustaining one, because starting requires a single decision while sustaining requires a thousand that nobody remembers making. Anyone who has felt virtuous at eleven at night about tomorrow's schedule has already observed this. The intention survives; the conditions for acting on it are reset every morning by whoever tidied the desk.",
        "The strategy that follows is unfashionable because it asks for no heroism. Decide what you want to do less of, find the one object or cue that makes it easy, and move that object rather than reforming yourself. Change the twelve metres. People find this disappointing at first, since it suggests that the struggle they have been conducting against their own character was, for the most part, a struggle against furniture. But the disappointment wears off quickly in one direction: it is far cheaper to move a bowl than to rebuild a personality, and, unlike the second, the first tends to work."
      ],
      questions: [
        {
          q: "What does the author say about the conventional approach to changing habits?",
          opts: [
            "It targets the person rather than the situation, which is why it so often fails.",
            "It overestimates the difficulty of starting an action and underestimates sustaining it.",
            "It depends on tools that most people find too expensive to keep using.",
            "It has been unfairly ridiculed despite a reasonably high success rate."
          ],
          ans: 0, at: 0, key: "almost always begin with the same instrument: themselves",
          kinds: ["right", "张冠李戴（第4段的内容错配到本题）", "无中生有（未提成本）", "与原文相反（原文承认失败率极高）"],
          why: "第1段说改变习惯的人几乎总从「自己」下手，紧接着指出这套做法失败率高得成了笑话，第二段给出情景解释。A 正是这条因果的改写。"
        },
        {
          q: "The office snack study is cited to show that ____.",
          opts: [
            "workers consume more sugar when they are under time pressure.",
            "a trivial change in distance can markedly alter how often a behaviour occurs.",
            "people are poor judges of their own consumption.",
            "monitoring behaviour is more effective than restricting it."
          ],
          ans: 1, at: 1, key: "moved the bowls twelve metres away",
          kinds: ["原词复现陷阱（study/consume 复现但意思错）", "right", "合理但原文未证（原文没谈自我判断能力）", "反向干扰（原文做的是限制而非监测）"],
          why: "「挪十二米 → 消耗量降四分之三以上」，B 是对同一实验结果的概括。A 用原文的 consumption 造了个未提及的因果。"
        },
        {
          q: "The word \"immaculate\" in Paragraph 3 is closest in meaning to ____.",
          opts: ["carefree", "methodical", "industrious", "temperate"],
          ans: 1, at: 2, key: "an immaculate cook in her own kitchen and a careless one in a friend's house",
          kinds: ["反义（与 careless 混成一组）", "right", "近义陷阱（勤奋≠有条理）", "语义跑偏（节制，与厨房无关）"],
          why: "and 之后是 careless，前句要与之相反且形容「做菜有条理」。methodical 精确；industrious 只说卖力，说不上与 careless 相反。"
        },
        {
          q: "What can be inferred about motivation from Paragraph 4?",
          opts: [
            "It is more reliable at night than during the day.",
            "It cannot survive contact with an untidy environment.",
            "It is effective for one-off decisions but not for repeated ones.",
            "It matters less for people who have formed good habits already."
          ],
          ans: 2, at: 3, key: "very good at starting an action and hopeless at sustaining one",
          kinds: ["字面陷阱（拿原文 eleven at night 造选项）", "过度推断（原文说条件被重置，没说动机活不下来）", "right", "原文未比较不同人群"],
          why: "「starting requires a single decision while sustaining requires a thousand」直接支持 C。A 把作者举的例子当成结论。"
        },
        {
          q: "What is the author's attitude toward the strategy proposed in the last paragraph?",
          opts: [
            "Reserved — it works, but only for minor problems.",
            "Practical — it is unglamorous yet more likely to succeed than self-reform.",
            "Apologetic — it disappoints people who want to try it.",
            "Enthusiastic — it reveals that character is largely an illusion."
          ],
          ans: 1, at: 4, key: "it is far cheaper to move a bowl than to rebuild a personality",
          kinds: ["原文未限定「只对小问题有效」", "right", "把「人们起初会失望」误当成作者立场", "夸大（原文说斗争多是对家具，不是说性格是幻觉）"],
          why: "末段用 unfashionable / asks for no heroism / tends to work 三个词定性：不好看但管用。B 是同义改写。态度题答案在形容词，不在例子。"
        }
      ]
    },
    {
      id: "quiz-ladder",
      title: "被抽掉的梯子：自动化首先吃掉入门岗位",
      topic: "经济 · 技术与就业",
      words: 441,
      paras: [
        "For two centuries the anxiety about machines was directed at the bottom of the labour market. Looms displaced weavers, robots displaced welders, and the pattern was consistent enough that economists built a comfortable rule: automation takes routine physical work, and what it leaves behind is judgement, communication and the kind of knowledge that comes from dealing with an unusual case. The rule has an awkward property. Recent software does the opposite of what it predicts.",
        "The tasks now most cheaply performed by machines are clerical and cognitive — drafting a standard letter, summarising a contract, reconciling figures, writing the first version of a page. These were supposed to be the safe ones. Worse, they cluster in a particular position within an organisation: the entry-level job. Junior roles exist largely so that graduates can perform undemanding work while watching how demanding work gets done. If the undemanding work disappears, the watching has nowhere to happen.",
        "Some industries have already shown what the consequence looks like. Law firms that once staffed rooms of associates to review documents now run software that does the reviewing, and the number of first-year positions has fallen in ways that are visible in the age profile of the profession. When senior lawyers retire, the firms are discovering that the pipeline was not a metaphor. The same shape appears in accounting, in insurance, and in journalism, where the grunt work that trained a generation of editors has been thinned to nothing.",
        "It would be too easy to conclude that the number of jobs is what matters here, and the evidence does not support that conclusion. Output has risen, new roles have appeared, and employment in several affected sectors has not collapsed. The difficulty is distributional and temporal rather than aggregate. The jobs that vanish are the ones at the foot of a ladder; the jobs that appear are in the middle of it, and they ask for experience that the vanished jobs used to confer. A person can be hired into a role that no longer requires the stage she would once have passed through, only if that stage has been acquired some other way.",
        "Two responses are being tried. One is to pay for the missing rung directly: a handful of large employers have lengthened graduate programmes, added supervised rotations, and accepted that training now costs more per head than it did when cheap junior labour absorbed part of it. The other is institutional, and rests on the observation that apprenticeships have historically been funded by the work apprentices were given. Remove that work and the funding mechanism disappears with it, which means that some public settlement — a tax, a levy, a mandated place — has to take its place.",
        "The uncomfortable feature of this problem is the mismatch in timing. The savings from automation arrive in the next quarterly report. The shortage of experienced people arrives with the retirement cohort, which is to say roughly fifteen years later. Nothing in the current arrangement forces anyone who captures the first to pay for the second, and the cost, when it finally appears, will be spread across employers who had no choice in the matter. That is a textbook description of a problem that only gets solved collectively, and therefore of one that tends not to get solved until it is expensive."
      ],
      questions: [
        {
          q: "What is \"the rule\" referred to in Paragraph 1?",
          opts: [
            "Machines tend to replace physical rather than mental labour.",
            "Workers who lose jobs to automation eventually find better ones.",
            "Technological change harms the bottom of the market most severely.",
            "Economists consistently overestimate the speed of automation."
          ],
          ans: 0, at: 0, key: "automation takes routine physical work",
          kinds: ["right", "原文未提「最终找到更好的」", "近义陷阱（原文说的是焦虑指向底部，不是规则内容）", "偷换（awkward property 说的是规则失灵，不是经济学家高估速度）"],
          why: "a comfortable rule 后面冒号直接给出内容：自动化吃体力活、留下判断力。C 用第1段开头的 anxiety 造干扰项，但那是「焦虑的指向」，不是「规则」。"
        },
        {
          q: "Why does the author say the disappearance of undemanding work is especially damaging?",
          opts: [
            "It reduces the total output of the firms that adopt the software.",
            "It removes the setting in which newcomers learn by observation.",
            "It forces senior staff to do work beneath their qualifications.",
            "It makes junior employees less productive than machines."
          ],
          ans: 1, at: 1, key: "the watching has nowhere to happen",
          kinds: ["与原文相反（第3段说 output has risen）", "right", "合理但原文未证", "把「机器更便宜」偷换成「年轻人效率低」"],
          why: "第2段说初级岗位存在的意义是让毕业生一边做不费力的活一边看费力的活怎么做；活没了，「看」就无处发生。B 是这句的压缩。"
        },
        {
          q: "The example of law firms is used to illustrate ____.",
          opts: [
            "professions with long training periods adapt more slowly than others.",
            "software has proved unreliable for tasks requiring careful reading.",
            "a decline in junior hiring eventually shows up as a shortage of seniors.",
            "document review is the least-skilled work in the legal profession."
          ],
          ans: 2, at: 2, key: "the pipeline was not a metaphor",
          kinds: ["未作跨行业比较", "与原文相反（原文说软件做得很好）", "right", "字面陷阱（第一段确实说这是入门工作，但举例目的不在排序）"],
          why: "第3段先给现象（一年级岗位减少），再给后果（资深律师退休时发现「人才管道」不是修辞）。C 覆盖的是整条因果，也是举例的目的。"
        },
        {
          q: "According to Paragraph 4, the real difficulty of the new jobs that appear is that they ____.",
          opts: [
            "are located in regions where displaced workers cannot reach them.",
            "demand experience that the abolished entry roles once provided.",
            "pay less than the jobs they replace despite requiring more skill.",
            "are created faster than the training system can supply candidates."
          ],
          ans: 1, at: 3, key: "they ask for experience that the vanished jobs used to confer",
          kinds: ["未提地域（distributional 指分布而非地区）", "right", "未提薪资对比", "似是而非（原文说缺口，但机制不是「培养速度跟不上」）"],
          why: "D 是最危险的干扰项：读起来也对，但原文的机制是「梯子中部要求梯子底部给过的经验」，不是「供给跟不上」。定位要落在 that the vanished jobs used to confer 这个从句上。"
        },
        {
          q: "What does the author imply about the timing problem in the last paragraph?",
          opts: [
            "It will be corrected once employers understand the cost of turnover.",
            "It is unlikely to be addressed before the consequences become severe.",
            "It can be solved by individual firms acting in their own interest.",
            "It is less serious than the distributional problems discussed earlier."
          ],
          ans: 1, at: 5, key: "only gets solved collectively, and therefore of one that tends not to get solved until it is expensive",
          kinds: ["未给这种乐观路径", "right", "与原文相反（原文说没人被迫为后者付费）", "原文未比较严重程度"],
          why: "末段用 textbook description + therefore 收尾，意思是「这是典型的集体行动问题，所以要等到很贵才被解决」。B 是同义改写。态度题最后一段常出，落点在句末的 therefore 之后。"
        }
      ]
    }
  ],
  howto: [
    "先读题干再读文章：五道题的题干里已经带了段落位置（题文同序），第 1 题在前两段，第 5 题在后段。",
    "每题定位到一两句，把那句话读两遍，再看选项。别整篇读完再做题，那是最慢也最容易错的做法。",
    "四个选项里几乎一定有「原词复现」的干扰项——原文的词搬过来、意思换掉。原词复现是危险信号，不是命中信号。",
    "词义题（immaculate 这类）只看该词所在的那一句和紧邻句，不要凭全篇语感。and / but / while 之后的对照就是答案。",
    "推断题的答案必须是原文能直接推出来的那一步；多推一步就过了，正确项通常比原文「虚一格」。",
    "态度题看形容词和转折，不看例子。unfashionable / awkward / uncomfortable 这些词就是作者站的位子。",
    "每篇控制在 10 分钟内：2 分钟读题划词、5 分钟定位、2 分钟排除、1 分钟复查。单题超 90 秒先跳过。"
  ]
};
