/* 作文目录精简：合并重复页面，保留完整内容与旧链接。
   目标：把 18 节压到 11 节，导航按“路线 / 语言 / 素材 / 复盘”分组。 */
(function () {
  const E = window.CET6_ESSAY;
  if (!E || !Array.isArray(E.sections)) return;
  const byId = (id) => E.sections.find((s) => s.id === id);

  const scoring = byId("scoring");
  const frameworks = byId("frameworks");
  const pee = byId("pee");
  const phrases = byId("phrases");
  const models = byId("models");
  const review = byId("review");
  const drill = byId("drill");
  const roadmap = byId("roadmap");
  const errors = byId("errors");
  const plan = byId("plan");
  const matrix = byId("matrix");
  const quotes = byId("quotes");
  const figures = byId("figures");
  const advanced = byId("advanced");
  const topics = byId("topics");
  const teacherTypes = byId("teacher-types");
  const firstSentence = byId("first-sentence");
  const sentenceUpgrade = byId("sentence-upgrade");

  if (roadmap && scoring && plan) {
    const criteria = scoring.blocks.find((b) => b.type === "table");
    const timeSteps = plan.blocks.find((b) => b.type === "list");
    const daily = roadmap.blocks.find((b) => b.type === "table");
    const weekly = roadmap.blocks.find((b) => b.type === "checklist");
    roadmap.title = "评分、时间与 6 周路线";
    roadmap.kicker = "先知道怎么得分，再安排每天做什么";
    roadmap.group = "写作路线";
    roadmap.blocks = [
      { type: "p", text: "写作 30 分钟，150–200 词，占 15%（106.5 分）。评分看四件事：题目要求有没有回应、结构是否清楚、例证是否具体、语言是否准确。把这四件事做到，600 分的目标就有落点。" },
      criteria,
      { type: "h", text: "30 分钟怎么切" },
      timeSteps,
      { type: "h", text: "考前 6 周路线" },
      roadmap.blocks.find((b) => b.type === "roadmap"),
      daily,
      { type: "note", tone: "gold", title: "每天 30 分钟也能跑", text: "单日做“首句 + 改错”，双日做“PEE + 翻译”；周末保留一次 30 分钟整篇。时间少时优先首句、具体例证和冠词单复数。" },
      { type: "h", text: "每周固定产出" },
      weekly,
      { type: "note", tone: "plain", title: "复测", text: "每两周用新题写一篇，检查 A1/A2/A3 是否零出现；每四周确认 C1/C3 降到 2 处以内。分数是结果，标签是过程。" },
      { type: "links", items: [
        { label: "看批改复盘", href: "#/essay/review", tone: "primary" },
        { label: "去改错册", href: "#/essay/drill" },
        { label: "去题库", href: "#/essay/prompts" }
      ] }
    ].filter(Boolean);
  }

  if (frameworks && pee) {
    frameworks.title = "结构：三段式与 PEE";
    frameworks.kicker = "第一段接题，主体写论点，结尾收束";
    frameworks.group = "写作路线";
    frameworks.blocks[0].text = "四种骨架共用一条主线：第一段衔接题目并给出立场，主体写 2–3 个论点，第一个写完整 PEE，结尾总结并给出行动。";
    frameworks.blocks = [
      ...frameworks.blocks,
      { type: "h", text: "主体段：PEE 拆解" },
      ...pee.blocks
    ];
  }

  if (teacherTypes) {
    teacherTypes.title = "题型：判断与素材";
    teacherTypes.kicker = "先判断题目要你做什么，再决定怎么写";
    teacherTypes.group = "写作路线";
    teacherTypes.blocks[0].text = "四类题的区别在题目要求你完成的动作：选一方、解释名言、分析现象、提出措施。先判断动作，再调用骨架。";
    teacherTypes.blocks[1].text = "第一段 3 分钟：引入背景 + 点明议题；主体 18 分钟：2–3 个论点，每个走 PEE；结尾 3 分钟：总结升华。动笔前留 4 分钟审题列提纲，最后 2 分钟查拼写和标点。";
  }

  if (firstSentence) {
    firstSentence.group = "写作路线";
    firstSentence.blocks[0].text = "六级新题型常给一句开头，要求你“以这句话开头”写下去。给定句放在最前面，一字不差；接着用同位语、定语从句或 This + 名词回指，把它接到你的立场上。";
    const note = firstSentence.blocks.find((b) => b.type === "note" && b.title === "只选一个方向");
    if (note) note.text = "150–200 词适合把一个方向写深。拿到首句后先问自己：沿这个方向，能不能立刻想到 2–3 个不重复的分论点？能，就写；不能，就换方向。";
  }

  if (sentenceUpgrade && advanced) {
    sentenceUpgrade.title = "表达：句子升级与高级替换";
    sentenceUpgrade.kicker = "把句子写顺，再让它有层次";
    sentenceUpgrade.group = "语言与练习";
    sentenceUpgrade.blocks[0].text = "高级感来自信息重新组织：把动作变成名词主语、用分词压缩两句、用强调或让步制造反差。每个动作都配了“原句 → 升级句”的对照。";
    const swaps = advanced.blocks.find((b) => b.type === "swaps");
    sentenceUpgrade.blocks.push(
      { type: "h", text: "12 组高级替换" },
      { type: "p", text: "先把搭配换准，再考虑难度。每组给一个可放进作文的替换方向。" },
      swaps
    );
  }

  if (phrases) {
    phrases.title = "句式：24 个完整句";
    phrases.kicker = "背完整句，考场直接改写";
    phrases.group = "语言与练习";
    phrases.blocks[0].text = "24 句按功能分组。先挑开头 2 句、观点 2 句、让步 2 句、结尾 2 句，练到能替换关键词。背的时候连同使用场景一起记。";
  }

  if (matrix && topics) {
    matrix.title = "素材：主题地图与话题包";
    matrix.kicker = "八个主题：名言、人物、短语、框架一次找齐";
    matrix.group = "素材与范文";
    matrix.blocks[0].text = "先确定题目属于哪个主题，再从地图里挑一句名言、一个人物、三个短语和一个框架。主题是索引，用来快速找素材。";
    matrix.blocks = [
      ...matrix.blocks,
      { type: "fold", title: "六个话题包", hint: "按话题查立场、理由、例子和词簇", blocks: topics.blocks }
    ];
  }

  if (quotes && figures) {
    quotes.title = "素材：名言与人物";
    quotes.kicker = "一句名言，一个人物，撑住一个论点";
    quotes.group = "素材与范文";
    quotes.blocks[0].text = "引用名言时，先用一句话解释，再接到论点上。下面按主题标注，适合开头或结尾；出处不确定的标为“常被引用”。";
    figures.blocks[0].text = "好例子包含一个人、一个具体动作、一个结果。每个例子都配了一句可直接改写的英文，适合放在完整 PEE 的 Example 里。";
    quotes.blocks = [
      ...quotes.blocks,
      { type: "fold", title: "名人事例", hint: "打开查看 20 个可直接改写的人物例子", blocks: figures.blocks }
    ];
  }

  if (models) {
    /* 篇数从实际块里数，不写死：后面还会继续追加范文，写死的数字一定会过期 */
    models.title = "范文：" + models.blocks.filter((b) => b.type === "essay").length + " 篇批注";
    models.kicker = "看结构，记可复用的句子";
    models.group = "范文";
    models.blocks.forEach((b) => {
      if (b.type === "essay") b.collapsible = true;
    });
  }

  if (review && errors) {
    review.title = "批改复盘";
    review.kicker = "从初稿里找可修的习惯";
    review.group = "复盘与改错";
    review.blocks[1].text = "改稿已经到高分档，差距主要出在初稿习惯：首句没接住、例子停在抽象判断、冠词和主谓一致出错、in which case 反复出现。修掉这四个习惯，分数会更稳。";
    const alt = review.blocks.find((b) => b.type === "note" && b.title === "另一版的三条路径");
    if (alt) alt.text = "另一版把“尊重会回来”拆成三条路径：**the mutual obligation it creates**（互惠义务）、**the character it reveals**（显出的品格）、**the goodwill it inspires**（激发的善意）。三个论点不重复，每一个都能落到具体行为。需要三论点时，可以借这个拆法。";
    const starter = review.blocks.find((b) => b.type === "note" && b.title === "稳妥的起手式");
    if (starter) {
      starter.title = "接住题目的默认写法";
      starter.text = "看到名言或给定首句，先把题目原句放在开头，后面接一个同位语、定语从句或 This + 名词回指，再顺势给出立场。改稿里 “... is a proverb that captures a simple truth ... namely that ...” 就是最稳的写法。";
    }
    errors.blocks[0].text = "10 组常见错误都来自真实作文。一个准确的普通搭配，比一个用错的高级词更得分。";
    review.blocks = [
      ...review.blocks,
      { type: "fold", title: "10 组常见错误", hint: "展开对照中式表达与改法", blocks: errors.blocks }
    ];
  }

  if (drill) {
    drill.group = "复盘与改错";
    const drillN = ((window.CET6_ESSAY_CORPUS || {}).corrections || []).length;
    drill.blocks[0].text = "共 " + (drillN || "若干") + " 题，每一题都从站内批改样本中去重整理出来，不是通用题库。先在输入框里写修改，再展开答案。改对标签指出的问题即可，不要求和答案一字不差。建议每周重刷一次，直到连续两轮全对。";
  }

  const visibleIds = ["roadmap", "frameworks", "teacher-types", "first-sentence", "sentence-upgrade", "phrases", "matrix", "quotes", "figures", "models", "review", "drill"];
  const visible = visibleIds.map(byId).filter(Boolean);
  const hiddenIds = ["scoring", "pee", "errors", "plan", "advanced", "topics", "structure"];
  const hidden = hiddenIds.map(byId).filter(Boolean);
  hidden.forEach((s) => { s.hidden = true; });
  E.sections = [...visible, ...hidden];

  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 精简版";
  E.meta.note = "作文目录按路线、语言、素材、复盘分组；真题题干为公开回忆整理，批改样本已匿名化。";
})();
