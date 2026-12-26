/* 阅读 · Section A 词汇理解（选词填空）
 *
 * 语料全部由本项目原创，不引用任何真题原文。题量、词数、比例按
 * 《全国大学英语四、六级考试大纲》与教育考试院公布的试卷结构设定：
 *   10 个空，15 个备选词，每词至多用一次，5 个词多余；10 分 / 5%。
 *
 * 字段：
 *   blanks[i] = { id, at, ans, pos, why }
 *     at  = 该空所在句子在 lines 里的下标（构建脚本据此校验空位真的在那句）
 *     ans = 备选词表里的 word（脚本断言它一定出现在 bank 中）
 *     pos = 词性标注，供「先标词性」这一步直接用
 *     why = 为什么只有它能填，以及哪个干扰词最容易被误选
 *   bank[i] = { word, pos, cn, used }  used=false 即多余词
 */
window.CET6_READING_CLOZE = {
  id: "cloze-sleep",
  title: "睡眠与记忆的重整",
  topic: "健康 · 认知科学",
  words: 258,
  meta: {
    origin: "本项目原创语料 · 仿六级题型，不是真题",
    rule: "15 选 10，每词限用一次；备选词的形式固定，填入后必须语法与语义同时成立。"
  },
  lines: [
    "For a century, sleep looked like an absence __(1)__ than a task: the body lies still, and the mind appears to have stopped.",
    "__(2)__ evidence, gathered mostly in the past fifteen years, points the other way.",
    "During deep sleep the brain replays the hours just lived, __(3)__ the connections that mattered and allowing weaker ones to fade.",
    "Nothing about this process is faithful; memories are stored in pieces and rebuilt overnight, so what survives is __(4)__.",
    "Staying up late therefore does not __(5)__ cost a student two hours of review.",
    "It removes the window in which that review is converted into anything usable.",
    "A sleep-deprived brain also has less __(6)__ to take on new material than a rested one, which is why the second lecture of the night is the first to be lost.",
    "The mind does not treat all of the day equally.",
    "Small talk in a corridor is quietly __(7)__, while a worry turned over before bed tends to __(8)__ until morning.",
    "Which traces strengthen and which dissolve is not decided __(9)__ by the sleeper: repetition and emotional weight decide it, and they were already at work before the student closed the book.",
    "The practical conclusion is dull rather than clever.",
    "Study, then sleep, then test yourself, in that order.",
    "A student who reads the hardest chapter twice in one night has, in effect, performed the same task twice __(10)__ of performing it once and then sleeping, and the two are not equivalent."
  ],
  blanks: [
    { id: 1, at: 0, ans: "rather", pos: "adv.", why: "空格后紧跟 than，构成 rather than。干扰词 instead 不能与 than 连用（instead of 才行），hence 更是无从修饰。" },
    { id: 2, at: 1, ans: "emerging", pos: "adj.", why: "要一个形容词修饰 evidence，且后半句「过去十五年才攒起来」指向新出现的。accustomed（习惯了的）语义相反；这是唯一的形容词语义匹配。" },
    { id: 3, at: 2, ans: "reinforcing", pos: "v-ing", why: "与后面 allowing 并列，必须是现在分词。备选里只有 reinforcing 是 -ing 形式，语义也接得住「强化重要的连接」。" },
    { id: 4, at: 3, ans: "fragmented", pos: "adj./v-ed", why: "so 之后的结果，承接「分片存储、夜里重建」，所以留下的东西是碎开的。discarded 语义与「survives」直接矛盾。" },
    { id: 5, at: 4, ans: "merely", pos: "adv.", why: "not merely... It removes... 是「不只是……还……」的推进结构。deliberately / precisely 放进「不会故意付出两小时」都不成立。" },
    { id: 6, at: 6, ans: "capacity", pos: "n.", why: "has less ___ to take on 需要不可数单数名词。shortages 是复数，形态直接不合。" },
    { id: 7, at: 8, ans: "discarded", pos: "v-ed", why: "while 把两句对照：走廊闲聊被丢掉，睡前烦恼留到早上。is quietly ___ 需要过去分词，fragmented 只说「碎」不说「不要了」。" },
    { id: 8, at: 8, ans: "persist", pos: "v.", why: "tend to 后接动词原形，且要能搭配 until morning。transfer 到早上讲不通；persist 是唯一语义成立的不及物动词。" },
    { id: 9, at: 9, ans: "deliberately", pos: "adv.", why: "冒号后立刻解释「是重复和情绪权重在决定，不是本人有意识决定」，所以空格要「有意识地」。precisely 只说精度不说意愿。" },
    { id: 10, at: 12, ans: "instead", pos: "adv.", why: "空格后是 of doing，构成 instead of。第一空用过 rather than，两词互斥，不能互换。" }
  ],
  bank: [
    { word: "accustomed", pos: "adj.", cn: "习惯的，惯常的", used: false },
    { word: "capacity", pos: "n.", cn: "容量；能力", used: true },
    { word: "deliberately", pos: "adv.", cn: "故意地，有意识地", used: true },
    { word: "discarded", pos: "v-ed", cn: "被丢弃的", used: true },
    { word: "emerging", pos: "adj.", cn: "新出现的，新兴的", used: true },
    { word: "hence", pos: "adv.", cn: "因此", used: false },
    { word: "instead", pos: "adv.", cn: "反而，代替", used: true },
    { word: "merely", pos: "adv.", cn: "仅仅", used: true },
    { word: "persist", pos: "v.", cn: "持续，坚持", used: true },
    { word: "precisely", pos: "adv.", cn: "确切地", used: false },
    { word: "rather", pos: "adv.", cn: "相当；rather than 而不是", used: true },
    { word: "reinforcing", pos: "v-ing", cn: "强化", used: true },
    { word: "shortages", pos: "n. pl.", cn: "短缺（复数）", used: false },
    { word: "transfer", pos: "v.", cn: "转移，调动", used: false },
    { word: "fragmented", pos: "adj./v-ed", cn: "碎片的，分裂的", used: true }
  ],
  howto: [
    "第一步不读文章，先给 15 个词标词性：n. / v. / adj. / adv.，并把复数、过去式、-ing 单独圈出来。",
    "第二步看空格前后是什么成分：前面是 a/the 就要名词，后面是 than 就要 rather，后面是 of 就要 instead。",
    "第三步同词性的词互相竞争时，用搭配和语义兜底，别凭「读着顺」。",
    "做完一道立刻涂卡。这部分只有 3.55 分一题（按 710 分制由官方 5% 换算），一空别超过 30 秒。"
  ]
};
