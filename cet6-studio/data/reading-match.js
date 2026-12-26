/* 阅读 · Section B 长篇阅读（信息匹配）
 *
 * 语料全部由本项目原创，不引用任何真题原文。按官方结构设定：
 *   一篇文章约 1000–1100 词，10 个段落（A–J），10 条陈述，每题 7.1 分（由官方 10% 换算），
 *   段落可以重复使用——本项目里 D 段对应两条陈述，这是故意设的，用来打掉「一个字母只能用一次」的错觉。
 *
 * 字段：
 *   paragraphs[i] = { L, text }
 *   statements[i] = { i, text, at, key, why }
 *     at  = 答案段字母
 *     key = 该段中必须真实存在的一段原文（构建脚本据此校验，杜绝凭印象出题）
 *     why = 陈述与原文之间是哪一类改写（换词 / 换视角 / 概括）
 */
window.CET6_READING_MATCH = {
  id: "match-reuse",
  title: "二手经济不是怀旧，是基础设施",
  words: 1078,
  meta: {
    origin: "本项目原创语料 · 仿六级题型，不是真题",
    rule: "10 条陈述配 10 个段落，段落可重复使用；每段只给一个中心意思，别通读全文。"
  },
  paragraphs: [
    {
      L: "A",
      text: "Walk into any mid-sized city on a Saturday and the busiest retail unit is no longer a shop. It is a table. On pavements, in car parks, in the converted warehouses of old industrial districts, people lay out other people's discarded possessions and negotiate over them in person. The scene reads as nostalgia — a market town reproduced under fluorescent light — but the money moving across those tables is not sentimental. It is the visible edge of a trade that has grown, in a decade, from a charity-shop afterthought into one of the largest categories of consumer commerce."
    },
    {
      L: "B",
      text: "The numbers are what convinced sceptics that this was more than a hobby. Resale has expanded at several times the rate of overall retail spending, and the gap has not closed even as new-goods sales recovered. What began with books and designer handbags — items whose value is easy to appraise because a market already existed for them — now runs to furniture, tools, children's clothing, machinery and construction material. The categories that grew fastest were precisely the unglamorous ones, which suggests that the driver is not treasure-hunting but arithmetic."
    },
    {
      L: "C",
      text: "Ask buyers why they are there and the answer surprises people who assume thrift is the motive. In survey after survey, price ranks below novelty, below the pleasure of searching, and below the desire to describe oneself as someone who does not buy things this way. Younger participants in particular talk about secondhand purchase as a form of self-presentation rather than of economy: it signals taste, it signals indifference to fashion cycles, and, for those who genuinely cannot afford the alternative, it signals that the choice was made anyway. Scarcity is part of the appeal. A jacket that no one else on the campus owns is worth more to its buyer than an identical jacket bought new."
    },
    {
      L: "D",
      text: "The environmental argument is real but narrower than its advocates claim. Extending the useful life of a garment by nine months cuts its water, carbon and waste footprint by roughly a fifth to a third over that period, because the heavy costs — growing the cotton, spinning the fibre, dyeing the cloth — were already paid by the first purchase. This is the arithmetic that makes reuse worth doing. It is also the arithmetic that limits it. Resale only reduces impact when it replaces a new purchase. Where a cheap secondhand item instead frees up a household budget and funds an additional new one, the saving is spent elsewhere and the net gain shrinks toward zero. Researchers who modelled the effect found the benefit depends entirely on the substitution rate: how many reused goods genuinely stand in place of goods that would otherwise have been manufactured. Nobody agrees on that number, and the honest answer is that it varies by category."
    },
    {
      L: "E",
      text: "Which is why the newest development deserves suspicion. Several large operators known for disposable clothing have opened their own take-back counters and resale channels, presented as environmental measures. Some genuinely divert textile waste. But a resale channel owned by a firm whose profit depends on volume creates a specific opportunity: the customer who drops off three items and buys two feels absolved, and the firm acquires a supply of cheap goods to sell, a stream of data about what its customers own, and a reputation for conscience. Nothing in the arrangement requires the company to sell less. That is the test any such programme should be held to."
    },
    {
      L: "F",
      text: "What changed the economics of used goods was not enthusiasm but logistics. For most of the twentieth century, a secondhand item could realistically reach only whoever lived within walking distance of the shop that held it, which meant that almost every object was either badly priced or unsold. A coat in one town was worthless and in another was exactly what someone was searching for, and there was no way to discover this. Networked marketplaces solved the matching problem before they solved anything else: they widened the pool of possible buyers from a neighbourhood to a country, which raised the price a seller could expect and the probability that a buyer would find the right size. Both effects pushed the same way, and together they turned a clearing mechanism into an industry."
    },
    {
      L: "G",
      text: "Trust remains the binding constraint, and it is more fragile than the industry pretends. A buyer of a new product knows what it should do; a buyer of a used one knows only what the seller claims. This is why the least glamorous actors — the technician who opens a phone and records which parts were replaced, the authenticator who examines a stitch — have become the sector's real infrastructure. Where their work is absent, the market contracts to low-value goods that are cheap enough to risk. Fraud in this trade rarely looks like forgery; it looks like a grading system invented by the party selling the goods, and a return policy that expires before the defect reveals itself."
    },
    {
      L: "H",
      text: "For households on tight budgets the effect is direct and large: the same money buys more, and it buys it in categories — a bicycle, a winter coat, a set of tools — that would otherwise be deferred for years. There is a cost here that is rarely discussed. Several studies of benefit recipients and of students report that conspicuous reliance on secondhand goods carries a social price, particularly where the alternative for peers is to buy new. Being visibly unable to purchase at full price is a form of information others can read, and some households avoid the saving rather than carry it. Any policy that assumes thrift is freely chosen by those who need it most has ignored this."
    },
    {
      L: "I",
      text: "Governments, often unintentionally, decide how large this market becomes. Where value-added tax applies to the full price of a new good but reused goods sold by ordinary individuals escape it, resale enjoys an artificial advantage; where professional refurbishers are taxed on the whole sale price rather than on their margin, the advantage reverses and the honest trader is the one who loses. A second lever matters more than tax. Rules requiring manufacturers to publish parts, diagnostics and repair instructions — so-called right-to-repair measures — determine whether a broken object is a candidate for a second life or is simply refuse. Every unit of reuse depends on that upstream decision, and it is made in legislatures, not in marketplaces."
    },
    {
      L: "J",
      text: "The instinctive reading of all this is moral: buying used is virtuous, buying new is wasteful. The evidence supports a duller claim. Reuse is a question of whether the plumbing exists — whether goods can be valued, inspected, moved and repaired at a cost low enough that a second life makes economic sense to a stranger. Where that plumbing is built, the trade grows without anyone preaching to it, and it grows in the unglamorous categories that actually reduce extraction. Where it is not, appeals to conscience change very little, because the item still ends in the same place. The environmental case for secondhand goods is therefore not an argument about desire. It is an argument about logistics, standards and law."
    }
  ],
  statements: [
    { i: 1, text: "Online marketplaces made used goods reach a far wider pool of potential buyers than local shops could.", at: "F", key: "widened the pool of possible buyers", why: "换视角：原文讲「物流改变了经济学」，陈述讲「平台扩大了买家范围」，是同一机制的两个说法。" },
    { i: 2, text: "For some people, being seen to buy secondhand carries a social cost they would rather avoid.", at: "H", key: "carries a social price", why: "换词：social price → social cost；avoid the saving rather than carry it → would rather avoid。" },
    { i: 3, text: "A modest extension in how long a piece of clothing is used can produce a sizeable environmental gain.", at: "D", key: "by roughly a fifth to a third", why: "概括：nine months / a fifth to a third → modest extension / sizeable gain。数字被改写成程度词是这类题最常见的出题法。" },
    { i: 4, text: "Resale has grown considerably faster than general retail spending.", at: "B", key: "several times the rate of overall retail", why: "换词：expanded at several times the rate → grown considerably faster。" },
    { i: 5, text: "A fashion brand's own resale scheme does not necessarily mean it will sell fewer items.", at: "E", key: "requires the company to sell less", why: "原文「Nothing in the arrangement requires the company to sell less」，陈述把它转成否定推论。原词 sell / less 复现，是定位锚点。" },
    { i: 6, text: "Confidence in used goods depends on someone being able to state truthfully what condition they are in.", at: "G", key: "records which parts were replaced", why: "概括：technician / authenticator 的工作 → 「有人能如实说明状况」。" },
    { i: 7, text: "Tax rules can make new items or used items the more attractive option, depending on how they are written.", at: "I", key: "the advantage reverses", why: "原文给两个方向（escape it → 二手占优 / taxed on whole price → 反转），陈述概括为「取决于怎么写」。" },
    { i: 8, text: "Buyers most often give reasons other than saving money for shopping secondhand.", at: "C", key: "price ranks below novelty", why: "原文 price ranks below... 陈述说「理由通常不是省钱」，是把排序结论换成否定表述。" },
    { i: 9, text: "Cheap secondhand goods can backfire by releasing money that then funds additional new purchases.", at: "D", key: "frees up a household budget", why: "同一段落第二次被用到。D 段前一半讲收益、后一半讲限制，两条陈述分别落在两侧——这正是段落可复用的原因。" },
    { i: 10, text: "Whether reuse expands at scale turns on practical systems rather than on people's moral willingness.", at: "J", key: "not an argument about desire", why: "原文「not an argument about desire. It is an argument about logistics, standards and law」→ 陈述概括为「靠配套系统而非道德意愿」。" }
  ],
  howto: [
    "这是检索题，不是理解题。不要通读全文：先看一条陈述，圈出定位词，再去段落首句、末句、转折句、观点句里找。",
    "定位词只认四类：大写专名、数字与年代、机构名、生僻名词。抽象词（growth / benefit / problem）几乎一定被改写，不能当锚点。",
    "只出现一次的词才是好锚点。满篇都有的词等于没有。",
    "每条陈述至少取两组定位信息再下笔，避免「两个段落都提到钱」就误选。",
    "段落可以重复使用。选完发现只剩 8 个字母配 10 条陈述，就要回去找被漏掉的那一段。",
    "含数字、引号、专有名词的段落优先做，命中率最高。"
  ]
};
