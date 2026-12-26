/* 六级听力模考语料 · 一整套 7 篇 25 题
 *
 * 全部文本由本项目原创，不引用任何第三方听力材料或真题原文。
 * 结构按《全国大学英语四、六级考试大纲》的听力部分设定：
 *   长对话 2 篇，每篇 280–320 词，每篇 4 题（共 8 题，每题 1 分）
 *   听力篇章 2 篇，每篇 240–260 词，共 7 题（每题 1 分）
 *   讲话/报道/讲座 3 篇，共约 1200 词，共 10 题（每题 2 分）
 *   语速 140–160 wpm；全部只播一遍；每题留 13 秒
 *
 * 字段说明：
 *   lines[i] = { spk, en, cn, note? }  spk 用于配声与说话人标注，note 只标真正的替换点/难词
 *   questions[i] = { q, opts, ans, at, key, trap, why }
 *     at  = 答案所在句下标；key = 该句必须包含的片段（脚本据此校验定位，不靠人工数行号）
 *     trap = 干扰项下标，用于讲清"错在哪一类"
 */
window.CET6_LISTENING_EXAM = {
  meta: {
    origin: "本项目原创文本与题目",
    syllabus: "题量、词数与语速按大学英语六级考试大纲听力部分设定",
    scoring: { conv: 1, passage: 1, talk: 2 },
    rawFull: 35,
    reportedFull: 249
  },
  passages: [
    {
      id: "c1",
      section: "conv",
      title: "长对话 1 · 实习招聘会前的表格",
      scene: "校园 · 职业发展中心",
      speakers: { M: "职业中心顾问", W: "学生" },
      lines: [
        { spk: "M", en: "Good afternoon. You booked the four-thirty slot about the internship fair — is that you?", cn: "开场：确认预约的是招聘会咨询" },
        { spk: "W", en: "Yes, thanks for fitting me in. I'm hoping to find something for next summer, but honestly I'm not sure what's realistic.", cn: "她想找明年夏天的实习，但心里没底" },
        { spk: "M", en: "Let's start with what you have. Have you done anything outside coursework — a part-time job, volunteering, a project you'd stand behind?", cn: "顾问先问课程之外做过什么" },
        { spk: "W", en: "I waited tables for two summers, and last term I helped run a small survey for one of my professors. That's about it.", cn: "端盘子两个夏天，帮老师做过一次小问卷" },
        { spk: "M", en: "That's more than you think. The survey work is the part employers ask about. Did you collect the responses yourself?", cn: "顾问认为问卷经历才是被问的那块" },
        { spk: "W", en: "Partly. I designed the questionnaire, but the actual collection was done by a team of four, and I mostly cleaned the data afterwards.", cn: "她设计问卷，收集是四个人做的，她主要清理数据" },
        { spk: "M", en: "Then say exactly that on your form. Students keep writing \"responsible for data analysis\", which tells an interviewer nothing about what you personally did.", cn: "建议照实写，别用\"负责数据分析\"这种空话" },
        { spk: "W", en: "So I should name my own piece of it.", cn: "把自己的那部分单独点出来" },
        { spk: "M", en: "Name it, and give one number — four hundred responses, whatever is true. Numbers make a claim sound checked rather than claimed.", cn: "再给一个真实数字，让说法像是核对过的", note: "checked rather than claimed：被验证过 vs 只是自称" },
        { spk: "W", en: "That helps. My second worry is the timing. The fair is in March, but most of the firms I want post their summer openings in November and December.", cn: "第二个担心是时间：招聘会三月，可岗位十一、十二月就发了" },
        { spk: "M", en: "You're right about the calendar, and that's the reason we hold the pre-fair workshop now rather than later. If you wait until March you'll be competing for the leftovers.", cn: "所以现在开前置工作坊；拖到三月只剩别人挑剩的" },
        { spk: "W", en: "Which means I should have something ready in six weeks.", cn: "她推算：六周内要准备好" },
        { spk: "M", en: "In four. Draft the form by the end of the month, bring it back, and we'll cut it down together. Most first drafts run twice as long as they should.", cn: "顾问压到四周，并要求月末交初稿一起删" },
        { spk: "W", en: "Understood. One last thing — do these employers care that my major isn't economics?", cn: "最后问：专业不是经济学会不会有影响" },
        { spk: "M", en: "For the analyst track, they care whether you can handle data. Half the people who got those placements last year came from other departments.", cn: "分析岗看的是数据处理能力，不看院系名字", note: "track：这里指岗位序列，不是\"轨道\"" },
        { spk: "W", en: "Then I'll stop apologising for it.", cn: "她决定不再为此道歉" }
      ],
      questions: [
        {
          q: "What is the woman looking for?",
          opts: ["A part-time job in a restaurant", "An internship for next summer", "A place at the internship fair", "A research position with a professor"],
          ans: 1, at: 1, key: "next summer", trap: [0, 3],
          why: "她提到端盘子和服务\"明年夏天的实习\"，前者是过去经历，后者是老师的项目——都是原词复现，不是她要找的东西。"
        },
        {
          q: "What does the man advise the woman to do about the survey work?",
          opts: ["State clearly what she did herself and add a real figure", "Join a larger team to collect more responses", "Replace it with her restaurant experience", "Describe it as responsibility for data analysis"],
          ans: 0, at: 8, key: "give one number", trap: [3],
          why: "\"responsible for data analysis\"正是顾问点名批评的写法，选项把它当成建议，方向相反。"
        },
        {
          q: "What do we learn about the timing of the summer openings?",
          opts: ["They are announced at the fair itself", "They appear mostly after March", "They are advertised before the fair takes place", "They are limited to economics students"],
          ans: 2, at: 9, key: "November and December", trap: [1, 3],
          why: "招聘会三月，岗位十一、十二月发布——即在招聘会之前。\"经济学\"是末尾那句的干扰词。"
        },
        {
          q: "What does the man say about the analyst track?",
          opts: ["It values data skills over the applicant's department", "It requires a second year of study", "It closes before the fair", "It offers fewer places than last year"],
          ans: 0, at: 14, key: "handle data", trap: [],
          why: "顾问说去年拿到这类岗位的人一半来自其他院系，看的是能不能处理数据。"
        }
      ]
    },
    {
      id: "c2",
      section: "conv",
      title: "长对话 2 · 四天工作制试点",
      scene: "职场 · 部门内部讨论",
      speakers: { W: "人力资源负责人", M: "部门主管" },
      lines: [
        { spk: "W", en: "The proposal is a three-month trial of a four-day week for the whole department. Same pay, same output, one fewer day.", cn: "开场说明提案：三个月试点，薪资与产出不变，少一天" },
        { spk: "M", en: "Same output in eighty per cent of the time. That's the part I don't believe.", cn: "他不信的是\"八成时间做完整件事\"" },
        { spk: "W", en: "That's what the pilot in Nottingham found, and it isn't magic. People stop doing the things that never needed doing.", cn: "诺丁汉试点的结论；靠的是砍掉本来不必做的事", note: "it isn't magic：不是有什么魔力" },
        { spk: "M", en: "Meetings, you mean.", cn: "他追问：你是说会议" },
        { spk: "W", en: "Meetings, and the habit of being visible from nine until six. Once you fix a day when nobody answers email, people start protecting their mornings.", cn: "还有\"九点到六点让人看见\"的习惯；有个不回邮件的日子，大家就护住上午" },
        { spk: "M", en: "Fine, but we serve clients on the east coast. Their Friday is our Friday.", cn: "他的反对点：东岸客户的周五也是我们工作的周五" },
        { spk: "W", en: "Which is why the proposal splits the day rather than removing it. Half the team works Monday to Thursday, half Tuesday to Friday. Nobody is away on the same day.", cn: "方案是错开而不是取消：两半人各休不同的一天" },
        { spk: "M", en: "And the person who wants neither pattern?", cn: "两种排班都不合适的人怎么办" },
        { spk: "W", en: "They apply for an exception each quarter. We've kept that deliberately awkward so it's used when it's needed, not by default.", cn: "每季度单独申请例外，故意做得麻烦，避免变成默认" },
        { spk: "M", en: "I'll be honest — my worry is the quiet ones. The people who already finish at four will simply finish faster and get nothing for it.", cn: "他真正担心的是本来就早走的人白占便宜" },
        { spk: "W", en: "That's the third clause. Workload is reviewed at week six, and if someone's task list hasn't changed while others' have, we add work to the shorter list, not the other way round.", cn: "第六条时复核工作量，活往少的那边加" },
        { spk: "M", en: "You've thought about the part I'd have objected to.", cn: "他要反对的那点已经被写进去了" },
        { spk: "W", en: "Because that's how the last trial failed. Nobody said it out loud, so nobody fixed it.", cn: "上次试点就是这么失败的：没人说破，就没人去解决", note: "say it out loud：把话摆到台面上" },
        { spk: "M", en: "Put it in front of the board. I'll back a pilot with a review at six weeks.", cn: "他表态支持，条件是六周复核" },
        { spk: "W", en: "I'd ask for eight, and I'd ask them to let us publish the numbers inside the company either way.", cn: "她想要八周，并且要求结果无论如何都在公司内部公开" },
        { spk: "M", en: "Including the bad ones.", cn: "他确认：包括难看的数据" },
        { spk: "W", en: "Especially the bad ones.", cn: "她答：尤其是难看的" }
      ],
      questions: [
        {
          q: "What does the woman's proposal involve?",
          opts: ["A shorter working week at unchanged pay for a limited period", "A permanent cut in departmental costs", "A change in client service hours", "A review of individual salaries"],
          ans: 0, at: 0, key: "three-month trial", trap: [2],
          why: "提案是三个月试点、薪资不变、产出不变。\"客户时间\"只是男方提出的障碍。"
        },
        {
          q: "Why does the man initially doubt the proposal?",
          opts: ["He thinks output cannot be kept in less time", "He believes meetings are unnecessary", "He dislikes the east-coast clients", "He wants a longer trial"],
          ans: 0, at: 1, key: "eighty per cent", trap: [],
          why: "他第一句就点明不信的是\"八成时间做同样的量\"。"
        },
        {
          q: "How does the proposal deal with employees who fit neither pattern?",
          opts: ["They keep their current hours permanently", "They must request an exception every quarter", "They are moved to the east-coast team", "They are asked to work longer days"],
          ans: 1, at: 8, key: "each quarter", trap: [2],
          why: "每季度申请例外，且被故意设计得麻烦。东岸团队是男方提出的约束，不是解决方案。"
        },
        {
          q: "What lesson does the woman draw from the previous trial?",
          opts: ["Problems that are not spoken about are not fixed", "Trials should last longer than three months", "Salaries must rise with workload", "Client needs should come first"],
          ans: 0, at: 12, key: "Nobody said it out loud", trap: [1],
          why: "她说上次失败是因为没人把问题摆到台面上，所以没人去解决。"
        }
      ]
    }
    ,{
      id: "p1",
      section: "passage",
      title: "听力篇章 1 · 绿地与健康",
      scene: "社会研究 · 城市绿地",
      speakers: { N: "叙述者" },
      lines: [
        { spk: "N", en: "City planners have long suspected that parks make residents healthier, but proving it is awkward, because the people who move near a park are not a random sample. They are often already better off.", cn: "规划者一直怀疑绿地让人更健康，但难以证明：住在公园附近的人不是随机抽出来的，往往本来就更宽裕" },
        { spk: "N", en: "A research group in Europe worked around this by looking at what happened after existing green spaces were improved, and by matching each of those neighbourhoods to another that looked the same before the work began.", cn: "欧洲一组研究者的办法：只看现有绿地改造之后发生了什么，并把每个片区与改造前条件相近的另一个片区配对" },
        { spk: "N", en: "The pattern was consistent. Within a year of an upgrade, the share of people reporting high blood pressure fell, and the fall was largest among residents with the least money to begin with.", cn: "结果一致：改造一年内自报高血压的比例下降，最穷的居民降得最多" },
        { spk: "N", en: "The researchers were careful about the cause. They did not claim that trees lower blood pressure directly; their explanation was simpler and less satisfying. People walked more, and they used the space to meet neighbours.", cn: "研究者对因果很谨慎：没说树直接降压，解释更朴素也不那么好听——人们多走路、用那块地方见邻居", note: "less satisfying：不那么令人满意（不够漂亮）" },
        { spk: "N", en: "Two findings complicate the picture. First, the benefit faded where an improvement attracted wealthier new residents — the people who needed the green space most were, in those cases, priced out before they could use it.", cn: "两个发现让结论变复杂：其一是改造若引来更富的新住户，最需要绿地的人反而在被挤出去之前还没用上" },
        { spk: "N", en: "Second, size mattered less than expected. A small, well-kept pocket park with benches and shade produced roughly the same change as a large site on the edge of the city that most residents could not reach on foot.", cn: "其二是面积的作用比预期小：有长椅和遮阴的小口袋公园，效果与大片的、多数人走不到的城郊绿地差不多" },
        { spk: "N", en: "The authors close on a practical note. If a city must choose between buying expensive land in dense districts and maintaining what it already has, the evidence favours maintenance. A neglected park is, for most purposes, not a park at all.", cn: "作者落在一个实际建议上：在密集城区买高价地，与维护已有的绿地，证据支持后者；没人管的公园基本等于没有公园" }
      ],
      questions: [
        {
          q: "Why is it hard to show that parks improve health?",
          opts: ["People living near parks differ in other ways", "Blood pressure cannot be reported reliably", "Parks are usually badly maintained", "Cities refuse to share their data"],
          ans: 0, at: 0, key: "random sample", trap: [1],
          why: "原文说住在公园附近的人\"不是随机样本\"、本来就更宽裕——即其他条件不同。\"自报\"是测量方式，不是难点所在。"
        },
        {
          q: "What did the researchers observe after green spaces were improved?",
          opts: ["Reported high blood pressure fell, most among poorer residents", "Residents walked more only in large parks", "Neighbourhoods became wealthier", "The effect appeared after five years"],
          ans: 0, at: 2, key: "least money", trap: [1, 2],
          why: "改造一年内自报高血压下降，且最穷的居民降幅最大。\"只有大公园才多走路\"与\"面积作用小\"相反。"
        },
        {
          q: "What reduced the benefit in some areas?",
          opts: ["Wealthier newcomers moving into the area", "The parks being built too far from homes", "A lack of benches and shade", "Cities selling the land"],
          ans: 0, at: 4, key: "priced out", trap: [1],
          why: "改善引来更富的新住户，最需要的人被价格挤出。\"离家太远\"说的是面积那条，不是收益被抵消的原因。"
        }
      ]
    },
    {
      id: "p2",
      section: "passage",
      title: "听力篇章 2 · 能自己修的净水器",
      scene: "人物 · 工程与设计",
      speakers: { N: "叙述者" },
      lines: [
        { spk: "N", en: "When Maya Okonjo was an undergraduate, her grandfather was hospitalised twice in one year with an infection he caught from water his neighbours insisted was perfectly fine.", cn: "玛雅读本科时，外祖父一年两次住院，感染来自邻居坚称没问题的水" },
        { spk: "N", en: "She grew up in a town where the pipes were new but the treatment plant was not, and the argument about the water was never really about chemistry. It was about who was believed.", cn: "她长大的镇上管道是新的、水厂不是；关于水的争执其实不在化学成分，而在谁的话被采信" },
        { spk: "N", en: "She studied filtration, and after graduating she joined a company selling large systems to municipalities. The machines worked. They cost more than a district clinic could spend in a year, and they needed a technician who could arrive within a day.", cn: "她学过滤技术，毕业后给市政卖大型系统。机器能用，但一年开销超过一个区诊所的预算，还得有能当天赶到的技术员" },
        { spk: "N", en: "Her own design grew out of a concession rather than a breakthrough. Working backwards from what villages could actually maintain, she accepted that replacement parts would not arrive on time, and that whoever cleaned the device would not have a laboratory.", cn: "她自己的设计来自让步而非突破：从村庄实际维护能力倒推，接受配件不会按时到、清洗的人也不会有实验室" },
        { spk: "N", en: "So the filter she drew has no moving parts, can be taken apart with a coin, and uses a ceramic element that can be fired locally from clay found in most of the regions where she works.", cn: "所以她画的净水器没有活动部件、一枚硬币就能拆开，核心陶芯可以用她工作地区常见的黏土就地烧制" },
        { spk: "N", en: "The first units failed. Bacteria regrew inside the storage vessel, because the problem had been the vessel rather than the filter.", cn: "第一批失败了：细菌在储水容器里重新长出，问题出在容器而不是滤芯" },
        { spk: "N", en: "She has reported this openly in her papers, and the version now installed at roughly four hundred sites carries a second, simpler element that keeps the water acidic enough to store.", cn: "她在论文里如实写了这点；现在装到约四百个点的版本多了一个更简单的部件，让水保持够酸以便存放" },
        { spk: "N", en: "She is unsentimental about the outcome. A device a village can repair, she said last year, is worth more than one that performs better and cannot be touched.", cn: "她对结果不煽情：村里能自己修的设备，比性能更好却碰不得的设备更值钱" }
      ],
      questions: [
        {
          q: "What was the disagreement about water in her hometown really about?",
          opts: ["Whose account of it was accepted", "Which chemical test to use", "How much the pipes cost", "Where the treatment plant should be built"],
          ans: 0, at: 1, key: "who was believed", trap: [1],
          why: "原文说争执\"从来不是化学\"，而是谁被相信。化学检测是原词复现式的干扰。"
        },
        {
          q: "What limitation of the municipal systems shaped her own design?",
          opts: ["They were too costly and needed fast expert service", "They could not remove bacteria", "They were too large for clinics", "They required imported clay"],
          ans: 0, at: 2, key: "technician", trap: [3],
          why: "价格超过一个区诊所一年预算、且需要当天赶到的技术员——这两点决定了她的取舍。"
        },
        {
          q: "Why did the first units fail?",
          opts: ["Bacteria returned in the container holding the water", "The ceramic element cracked", "Replacement parts never arrived", "Villagers cleaned it wrongly"],
          ans: 0, at: 5, key: "storage vessel", trap: [2, 3],
          why: "细菌在储水容器里重新长出，问题不在滤芯。\"配件到不了\"是她设计时的假设，不是这次故障原因。"
        },
        {
          q: "What does she stress about the device?",
          opts: ["Being locally repairable matters more than top performance", "It should be sold to municipalities", "It must be tested in a laboratory", "It has replaced the old treatment plant"],
          ans: 0, at: 7, key: "can repair", trap: [],
          why: "她明说：村里能自己修的，比性能更好却碰不得的更值钱。"
        }
      ]
    }
    ,{
      id: "l1",
      section: "talk",
      title: "讲座 1 · 重读与回想",
      scene: "学术讲座 · 学习科学",
      speakers: { N: "讲者" },
      lines: [
        { spk: "N", en: "Good evening. The topic tonight is one you have all met, whether or not you have met the name. It is the difference between reading something again and trying to remember it.", cn: "今晚的主题：把材料再读一遍，与试着把它回想起来，这两件事的差别" },
        { spk: "N", en: "Here is the ordinary situation. You have an examination in three weeks. You make notes, you return to them, you highlight, you reread. The material feels familiar, and familiarity is convincing — it feels like knowing.", cn: "常见情形：三周后考试，你做笔记、回看、划重点、重读；材料眼熟，而眼熟很有说服力，像\"已经会了\"" },
        { spk: "N", en: "But the feeling is produced by having just seen the page, not by having stored anything you can use later.", cn: "可那种感觉来自你刚看过这页纸，而不是来自存好、以后还能调出来的东西" },
        { spk: "N", en: "The experiment that made this uncomfortable was simple. Students studied a passage, then either restudied it or were tested on it. A week later, both groups were tested again.", cn: "让人不舒服的那个实验很简单：读完一段后，一组重读、一组测验；一周后两组都再测" },
        { spk: "N", en: "The group that had been tested — that had, in other words, practised failing and correcting — remembered considerably more than the group that had spent the same minutes rereading.", cn: "被测验过的那组——也就是练过\"先错再改\"——记住的明显更多，尽管花的时间一样" },
        { spk: "N", en: "The effect has been replicated across ages, materials and languages, and it survives even when the initial test is given by a computer, or in an ordinary classroom by a teacher with no interest in the outcome.", cn: "效应在不同年龄、材料和语言上都被重复；换成电脑出题、或由不关心结果的普通老师出题，依然成立" },
        { spk: "N", en: "Why does it work? Retrieval is not a lookup. When you reach for a memory, you change it; the act of reconstruction makes the trace more reachable next time.", cn: "为什么有效？提取不是查询：你去够一段记忆时就在改它，重新构造让下次更容易够到" },
        { spk: "N", en: "Failure matters too. Guessing, then seeing the answer, produces better learning than being given the answer first, because the attempt opens what psychologists call a ready state.", cn: "失败也重要：先猜再看答案，比直接拿到答案学得更牢，因为尝试本身打开了心理学家所说的\"准备状态\"" },
        { spk: "N", en: "The second finding tonight is spacing. The same amount of study time, distributed across a week, beats the same hours in one sitting, by a margin that grows with the delay before the test.", cn: "第二个发现是间隔：同样的时间摊到一周里，胜过一次坐完，而且考前的间隔越长，优势越大" },
        { spk: "N", en: "Cramming works against a test tomorrow and fails against a test in a month, which is precisely the wrong way round for almost everything you are being taught.", cn: "临时抱佛脚对明天的考试有用、对一个月后的考试失效——而你们所学的东西几乎全是后者" },
        { spk: "N", en: "Two cautions, because the idea is often sold badly. First, testing is not the same as quizzing. A quiz you can pass by recognition teaches little; retrieval has to be effortful, which means the answer must be produced, not selected from four options you can scan.", cn: "两点提醒，因为这个想法常被卖歪：其一，测验不等于做题；靠\"认得\"就能过的题目几乎不产生学习，提取必须费力，答案要自己产出而不是从四个选项里挑" },
        { spk: "N", en: "Second, spacing does not mean a longer schedule. It means the same schedule with the same sessions separated — and it will feel worse than cramming while you are doing it.", cn: "其二，间隔不等于把周期拉长，而是同样的安排把场次分开；做的时候感觉会比突击更差" },
        { spk: "N", en: "The feeling of difficulty is, in this case, the signal that something is happening. Next week we look at feedback timing, and at the conditions under which immediate feedback is actually harmful.", cn: "这种情况下，\"觉得难\"正是有东西在发生的信号。下周讲反馈时机，以及即时反馈什么时候反而有害" }
      ],
      questions: [
        {
          q: "What is the lecture mainly about?",
          opts: ["The gap between rereading and recalling", "How to take better notes before an exam", "Why highlighting wastes time", "How examinations should be designed"],
          ans: 0, at: 0, key: "trying to remember", trap: [1, 2],
          why: "开场就把主题定为\"再读 vs 回想\"。笔记和划重点只是他描述的日常情形，不是主题。"
        },
        {
          q: "What did the simple experiment show?",
          opts: ["Students tested first recalled more a week later", "Restudying produced steadier results", "The effect appeared only with computers", "The two groups performed the same"],
          ans: 0, at: 4, key: "remembered considerably more", trap: [3],
          why: "被测验的一组一周后记得明显更多，且两组用时相同。\"用电脑出题\"是复制条件之一，不是限定条件。"
        },
        {
          q: "Why does guessing before seeing the answer improve learning?",
          opts: ["The attempt creates a ready state", "It saves study time", "It removes the need for feedback", "It lowers the difficulty of the material"],
          ans: 0, at: 7, key: "ready state", trap: [],
          why: "原话说尝试会打开一个\"准备状态\"，所以先猜再看比直接看答案学得更多。"
        },
        {
          q: "What does the lecturer say about spacing?",
          opts: ["It means separating sessions, not lengthening the schedule", "It works only for language learning", "It feels easier than cramming", "It matters less than feedback"],
          ans: 0, at: 11, key: "longer schedule", trap: [2],
          why: "他明确说间隔不是拉长计划，而是把场次分开，并且做的时候感觉更差——不是更容易。"
        }
      ]
    },
    {
      id: "l2",
      section: "talk",
      title: "讲话 2 · 默认选项",
      scene: "讲话 · 行为经济与公共政策",
      speakers: { N: "讲者" },
      lines: [
        { spk: "N", en: "Tonight's talk is about a small piece of evidence with an unusually large policy life.", cn: "今晚讲一条很小的证据，但它在政策上活得异常久" },
        { spk: "N", en: "In the early two thousand and five, two economists looked at the savings plans run by large employers in the United States. These plans are optional: an employee joins by filling in a form and choosing a contribution rate.", cn: "2000 年代初，两位经济学家研究美国大企业的储蓄计划：这类计划自愿参加，要自己填表并选缴费比例" },
        { spk: "N", en: "Participation was roughly fifteen per cent in some firms and eighty in others, and the difference had nothing to do with wages, age, or financial literacy.", cn: "有的公司参加率约 15%，有的约 80%；差别与工资、年龄、金融知识都无关" },
        { spk: "N", en: "It had to do with one line in the paperwork. Some firms asked people to opt in. Others enrolled everyone automatically and let people opt out.", cn: "差别只在表格上的一行：有的要求\"主动加入\"，有的默认全部加入、允许退出" },
        { spk: "N", en: "Follow that with a natural experiment. When a firm switched from the first form to the second, participation did not gradually rise; it jumped, and it jumped most among exactly the employees least likely to have filled in a form — the young, the low-paid, and the people who move jobs often.", cn: "再看自然实验：公司从前一种改成后一种时，参加率不是慢慢升，而是跳升；跳得最狠的恰是最不会去填表的那批人——年轻人、低薪者、频繁换工作者" },
        { spk: "N", en: "The economists' argument was not that people are irrational. It was that choosing has a cost, and when the cost of deciding is immediate while the benefit is distant, most of us postpone.", cn: "他们的论点不是\"人不理性\"，而是\"做选择本身有成本\"：决定的成本在眼前、好处在远处，多数人就会拖" },
        { spk: "N", en: "Postponement, in a retirement plan, looks identical to refusal.", cn: "而在养老计划里，拖着不办和明确拒绝，看起来一模一样" },
        { spk: "N", en: "Now the policy version. Several governments rebuilt pension rules around the finding: automatic enrolment, a right to leave, and a default contribution that rises slowly with pay.", cn: "政策版本：几个政府据此重设养老金规则——默认加入、可以退出、默认缴费比例随工资缓慢上调" },
        { spk: "N", en: "The measured result is that hundreds of thousands of people who would not have joined now have a pension, and the number who exercise the right to leave is small — far smaller than the number who would have joined on their own.", cn: "实测结果是：几十万个本来不会参加的人现在有了养老金；行使退出权的人很少，远少于自愿参加的人数" },
        { spk: "N", en: "I want to be careful here, because this is where the idea gets oversold. A default works because it exploits inertia. That is not the same as its being good for you.", cn: "这里要谨慎，因为这个想法常被过度推销：默认之所以有效，是因为它利用惰性，这不等于它对你有利" },
        { spk: "N", en: "The same mechanism that moves someone into a pension can move someone into an overdraft. So the honest test of a default is not whether it raises the number, but who chose the alternative and whether they could have known it existed.", cn: "同一套机制能把人送进养老金，也能把人送进透支账户。所以检验一个默认是否诚实，不看它有没有把数字抬上去，而看谁选了另一条路、以及他们本来是否知道那条路存在" },
        { spk: "N", en: "Some of you asked last week whether this is manipulation. My answer is that a world with no defaults does not exist. Somebody has already chosen one, usually by accident, and usually in the interest of whoever wrote the form.", cn: "上周有人问这是不是操纵。我的回答是：不存在没有默认的世界，只是已经有人替你选了，通常是随手选的，而且通常对写表格的人有利" },
        { spk: "N", en: "Making that choice visible, and letting people leave cheaply, is the difference between a nudge and a trap.", cn: "把这个选择摆到明面上、并让退出几乎不花钱——这是\"助推\"与\"陷阱\"的分界" }
      ],
      questions: [
        {
          q: "What accounted for the difference in participation between firms?",
          opts: ["Whether staff had to join actively or were enrolled by default", "The level of wages offered", "Employees' financial knowledge", "The age structure of the workforce"],
          ans: 0, at: 3, key: "opt in", trap: [1, 2],
          why: "原文明确排除工资、年龄与金融知识，差别只在表格上那一行：主动加入还是默认加入。"
        },
        {
          q: "What happened when firms moved to automatic enrolment?",
          opts: ["Participation jumped most among those least likely to sign up", "Most employees left the plan later", "Participation rose slowly and evenly", "The firms' costs increased sharply"],
          ans: 0, at: 4, key: "it jumped", trap: [1],
          why: "参加率是跳升，且跳得最多的是最不可能去填表的人。\"退出的人很少\"被换成\"多数人后来退出\"。"
        },
        {
          q: "What does the speaker take as the honest test of a default?",
          opts: ["Who took the alternative and whether they knew it existed", "How much the participation rate rose", "Whether people are rational about money", "How long the form takes to complete"],
          ans: 0, at: 10, key: "who chose the alternative", trap: [1],
          why: "他说检验标准不是数字涨没涨，而是谁走了另一条路、以及他们是否知道那条路存在。"
        }
      ]
    },
    {
      id: "l3",
      section: "talk",
      title: "讲座 3 · 绿色屋顶的账",
      scene: "讲座 · 城市环境与公共政策",
      speakers: { N: "讲者" },
      lines: [
        { spk: "N", en: "Let me start with a number you can check on your own street. On a hot afternoon in July, the surface of a dark roof in this city can reach sixty-five degrees Celsius while the air around it is nearer thirty-two.", cn: "先给一个你可以在自己街上验证的数字：七月一个炎热的下午，本市深色屋顶表面能到 65℃，而周围空气接近 32℃" },
        { spk: "N", en: "Now put a roof planted with sedum in the same sun. Its surface stays within a few degrees of the air.", cn: "把一片种了景天的屋顶放在同样的太阳下，它的表面温度只比空气高几度" },
        { spk: "N", en: "Multiply that across a district, and you have the reason the centre of the city is several degrees warmer at night than the fields around it.", cn: "一个片区都这样，就是市中心夜里比周围农田高好几度的原因" },
        { spk: "N", en: "That difference matters for health, because heat harms people mostly at night, when the body does not get a chance to recover.", cn: "这个差值在健康上要紧，因为高温伤人主要发生在夜里——身体得不到恢复的机会" },
        { spk: "N", en: "It matters for the grid, because the peak demand on a hot afternoon is created by the air conditioners fighting the heat the roofs produced.", cn: "对电网也要紧：炎热午后的用电峰值，正是空调在抵消屋顶制造出来的那份热" },
        { spk: "N", en: "And it matters for the sewers, because a sealed roof sends every drop of rain into the system within minutes, while a planted one holds a large share of it and releases it slowly over a day.", cn: "对排水系统也要紧：密封屋顶把每滴雨几分钟内送进管网，种植屋顶则留下大部分、用一天时间慢慢放掉" },
        { spk: "N", en: "So why is the green roof not on every building? Cost, and a particular kind of accounting.", cn: "那为什么不是每栋楼都铺？成本，以及一种特定的算法" },
        { spk: "N", en: "A planted roof costs roughly two to three times what a conventional one costs at installation. If the comparison stops there, it loses every time.", cn: "种植屋顶的安装成本约是普通屋顶的两到三倍；如果比较只做到这一步，它每次都输" },
        { spk: "N", en: "But the roof that loses that comparison is being bought by a developer who will sell the building in eight years, while the savings — on cooling, on stormwater charges, on the waterproof membrane itself, which lasts about twice as long under soil — are collected by whoever owns it afterwards.", cn: "但输掉这个比较的那块屋顶，买家是八年就把楼卖掉的开发商；而制冷、雨水费、以及被土压着能多撑一倍的防水膜这些省下的钱，由后来的业主拿走" },
        { spk: "N", en: "The person who pays for the green roof is usually not the person who benefits from it.", cn: "付钱的人和受益的人，通常不是同一个" },
        { spk: "N", en: "Some cities have responded by moving the second half of that ledger into the first. Stormwater fees are reduced in proportion to what a roof retains; a handful offer a fast permit review; one grants a small annual rebate for twenty years.", cn: "一些城市的做法是把账本后半段挪到前半段：按屋顶留水量比例减雨水费；少数给快速审批；还有一座城市给连续二十年的小额年度返还" },
        { spk: "N", en: "Evaluations of these schemes are honest and mixed: participation rises sharply where the fee reduction is meaningful, and barely moves where it is symbolic.", cn: "对这些方案的评估诚实而不一：减免有实际分量时参加率明显上升，减免只是象征性时几乎不动" },
        { spk: "N", en: "My own reading is that greening roofs is a good idea asked to compete on a price it cannot win, because the price it is compared against has been defined to exclude most of what it does.", cn: "我的判断是：绿色屋顶是个好主意，却被要求在一个它赢不了的价格上竞争——因为用来对比的那个价格，恰恰把它大部分作用定义掉了" },
        { spk: "N", en: "That is not an argument for subsidy. It is an argument for measuring the alternative before you call this one expensive.", cn: "这不是补贴的理由，而是\"在你称之为贵之前，先把另一头的账量清楚\"的理由" }
      ],
      questions: [
        {
          q: "What does the speaker ask the audience to notice at the start?",
          opts: ["The gap between a roof surface temperature and the air temperature", "The cost of installing air conditioners", "The height of summer electricity bills", "The distance between the city and the fields"],
          ans: 0, at: 0, key: "sixty-five", trap: [2],
          why: "开场让你去街上核对的是屋顶表面温度与气温的差（65℃ 对约 32℃）。电费与空调是后面几段的内容。"
        },
        {
          q: "Why does the night-time difference matter most for health?",
          opts: ["Heat damages people at night when the body cannot recover", "People are outdoors more at night", "Night air carries more pollution", "Hospitals are harder to reach after dark"],
          ans: 0, at: 3, key: "does not get a chance to recover", trap: [],
          why: "原话是高温伤人主要在夜里，因为身体没有恢复的机会。"
        },
        {
          q: "Why does the green roof lose the cost comparison?",
          opts: ["The one who pays is usually not the one who later benefits", "Its cooling effect is too small to measure", "It cannot be installed on tall buildings", "Stormwater charges are too low everywhere"],
          ans: 0, at: 9, key: "not the person who benefits", trap: [3],
          why: "开发商八年后卖房，省下的钱归后来的业主——付钱的人和受益的人不是同一个。"
        }
      ]
    }
  ]
};
