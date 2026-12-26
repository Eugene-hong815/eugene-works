/* 新增题型：首句续写、双观点讨论、利弊分析 */
window.CET6_ESSAY_TYPES_EXTRA = {
  types: [
    {
      id: "tt-first-sentence",
      title: "首句续写型",
      en: "Given first sentence",
      logic: "照抄首句 + 选一个方向写深",
      when: "题目给出完整首句，要求以这句话开头。常见信号：begins with the sentence / start your essay with。",
      structure: [
        "第一段：首句一字不差照抄，用 This / Rather than / 同位语顺势续写，选一个方向（Why / How / What）。",
        "主体：2–3 个同一方向的 PEE；第一段写完整，后面写 P + 一个 E。",
        "结尾：总结趋势 + 方法 + 展望，不重复主体。"
      ],
      moves: [
        { h: "接首句", text: "As requirements for job applications are getting increasingly higher, college students ought to be better prepared for their future career." },
        { h: "转方向", text: "Rather than waiting until graduation to confront a fiercely competitive market, students should take proactive steps throughout their university years." },
        { h: "主体一", text: "First and foremost, students should actively seek internship opportunities to accumulate real-world experience." },
        { h: "主体二", text: "Equally important is the deliberate cultivation of transferable soft skills such as communication, teamwork, and critical thinking." }
      ],
      watch: [
        "首句照抄，一字不差；改写会被看作没有完成任务。",
        "首句之后顺势续写，第一段只选一个方向。",
        "150–200 词写深一个方向，避免 Why 和 How 混写。"
      ],
      exampleLabel: "讲义示例 · 2025.06 求职准备",
      excerpt: "A friend of mine, for instance, secured a full-time offer largely because her two marketing internships had already demonstrated her ability to deliver results under pressure.",
      excerptCn: "例如，我的一位朋友拿到全职录用，很大程度上是因为两段市场实习证明了她抗压交付结果的能力。",
      promptHref: "#/essay/write/w2025-06-4",
      moreHref: "#/essay/first-sentence",
      moreLabel: "完整的首句方法"
    },
    {
      id: "tt-two-views",
      title: "双观点讨论型",
      en: "Two views",
      logic: "呈现双方 + 明确自己的立场",
      when: "题目给出两种对立看法，要求讨论双方并给出自己的观点。常见信号：discuss both views / some people think ... while others ...",
      structure: [
        "第一段：交代争议 + 用一句话预告双方观点和你自己的立场。",
        "第二段：观点 A + 理由/例子，先把对方讲清楚。",
        "第三段：观点 B + 理由/例子，指出双方分歧的真正焦点。",
        "第四段：明确自己的立场 + 条件或建议，避免 both are good。"
      ],
      moves: [
        { h: "交代争议", text: "Few campus requirements divide students more than compulsory social practice." },
        { h: "观点 A", text: "Supporters argue that practice turns theory into judgment; a classroom case cannot fully replicate a real client complaint." },
        { h: "观点 B", text: "Critics warn that poorly organized programs become box-ticking, especially when students are sent to unrelated offices." },
        { h: "自己的立场", text: "On balance, I favor a flexible requirement: students choose from approved projects and connect the work to their major." }
      ],
      watch: [
        "两个观点都要讲清楚，但不要把文章写成两份互不相干的摘要。",
        "结尾必须有自己的立场；both are good / it depends 会显得回避。",
        "指出双方分歧的真正焦点，比单纯罗列理由更有层次。"
      ],
      exampleLabel: "示范 · 类型练习：社会实践是否必修",
      excerpt: "On balance, I favor a flexible requirement: students choose from approved projects, reflect on what they learned, and connect the practice to their major.",
      excerptCn: "总体而言，我支持一种灵活的要求：学生从认可的项目中选择，反思所学，并把实践与专业连接起来。",
      promptHref: "#/essay/write/sample-two-views"
    },
    {
      id: "tt-pros-cons",
      title: "利弊分析型",
      en: "Pros & cons",
      logic: "利 + 弊 + 条件性判断",
      when: "题目要求评价一个现象、技术或做法的好处与风险，常见信号：advantages and disadvantages / benefits and risks / evaluate。",
      structure: [
        "第一段：交代现象 + 一句话说明本文会同时看收益和代价。",
        "第二段：2 个具体好处，配机制或例子。",
        "第三段：2 个具体风险，说明风险在什么条件下出现。",
        "第四段：条件性判断 + 降低风险的做法，避免简单说“利大于弊”。"
      ],
      moves: [
        { h: "交代", text: "The debate over AI in education is often reduced to a simple choice between progress and caution." },
        { h: "好处", text: "AI tutors can adapt practice to a student's level and free teachers from repetitive marking." },
        { h: "风险", text: "The same systems can amplify bias, reward surface fluency, and make plagiarism harder to detect." },
        { h: "判断", text: "The question is therefore not whether to use AI, but under what conditions it improves learning." }
      ],
      watch: [
        "好处和风险都要具体，不能只写 convenient / risky。",
        "风险要写清触发条件，例如缺乏审核、数据偏差、过度依赖。",
        "结尾给条件性判断，比“利大于弊”更有思考深度。"
      ],
      exampleLabel: "示范 · 类型练习：AI 进课堂",
      excerpt: "The question is therefore not whether to use AI, but under what conditions it improves learning.",
      excerptCn: "因此，问题不在于是否使用 AI，而在于它在什么条件下能改善学习。",
      moreHref: "#/essay/library-tech",
      moreLabel: "看科技主题素材"
    }
  ],
  materials: [
    {
      id: "first-sentence",
      title: "首句续写型",
      logic: "照抄首句 + 选一个方向",
      lines: [
        { use: "接首句", en: "This shift is not a temporary fashion; it reflects a deeper change in how people work and learn." },
        { use: "转方向", en: "Rather than waiting for graduation, students should build evidence through internships and projects." },
        { use: "主体", en: "The first step is to turn a vague goal into a weekly action that can be reviewed." },
        { use: "结尾", en: "Those who prepare early will be the ones who thrive when the market becomes more demanding." }
      ],
      themes: [
        { label: "就业与能力", href: "#/essay/library-career" },
        { label: "教育与学习", href: "#/essay/library-education" }
      ]
    },
    {
      id: "two-views",
      title: "双观点讨论型",
      logic: "呈现双方 + 明确立场",
      lines: [
        { use: "开头", en: "When it comes to ..., opinions are divided." },
        { use: "观点 A", en: "Supporters argue that ..., pointing to ... as evidence." },
        { use: "观点 B", en: "Critics, however, warn that ...; the disagreement is partly about ..." },
        { use: "自己的立场", en: "On balance, I side with ... because ..." }
      ],
      themes: [
        { label: "教育与学习", href: "#/essay/library-education" },
        { label: "社会与责任", href: "#/essay/library-society" }
      ]
    },
    {
      id: "pros-cons",
      title: "利弊分析型",
      logic: "利 + 弊 + 条件",
      lines: [
        { use: "开头", en: "The debate over ... is often reduced to a simple choice between progress and caution." },
        { use: "好处", en: "The benefits are real: ... can ... and ..." },
        { use: "风险", en: "The costs appear when ... without ..." },
        { use: "判断", en: "The question is not whether to use ..., but under what conditions it improves ..." }
      ],
      themes: [
        { label: "科技与 AI", href: "#/essay/library-tech" },
        { label: "环境与可持续", href: "#/essay/library-environment" }
      ]
    }
  ],
  prompt: {
    id: "sample-two-views",
    yearLabel: "类型练习 · 双观点",
    promptCn: "有人认为大学生应强制参加社会实践，另一些人认为应把时间留给专业课。讨论双方观点并给出你的看法。",
    promptEn: "Some people believe college students should be required to do social practice; others believe they should spend that time on coursework. Discuss both views and give your own opinion.",
    type: "双观点讨论",
    typeLabel: "双观点讨论",
    topic: "education",
    note: "类型练习，非真题；题干为原创。"
  },
  model: {
    type: "essay",
    title: "Practice or Coursework? A Middle Path",
    label: "类型范文 · 双观点讨论",
    promptId: "sample-two-views",
    paragraphs: [
      { en: "Few campus requirements divide students more than compulsory social practice. Supporters see it as a bridge to the workplace; critics see it as time stolen from coursework. I believe a well-designed program can serve both goals.", note: "开头：交代争议 + 双方立场 + 自己的初步判断。" },
      { en: "Supporters argue that practice turns theory into judgment. A student who has handled a real client complaint learns to communicate under pressure; a classroom case cannot fully replicate that. Internships also give students evidence of what they can do, not just what they have studied.", note: "观点 A：理由 + 具体场景 + 一句补充。" },
      { en: "Critics warn that poorly organized programs become box-ticking. If students are sent to unrelated offices simply to collect a stamp, the time would be better spent in labs or libraries. This is a design failure, not a reason to abandon practice.", note: "观点 B：承认风险，指出问题在项目设计，不在实践本身。" },
      { en: "On balance, I favor a flexible requirement: students choose from approved projects, reflect on what they learned, and connect the practice to their major. Practice and coursework strengthen each other when the practice is purposeful.", note: "自己的立场：条件性支持 + 具体做法 + 收束。" }
    ],
    takeaways: [
      "双观点题先让双方都站住，再指出分歧的真正焦点。",
      "用 A student who... 把抽象观点落成场景。",
      "结尾给条件性立场，避免 both are good / it depends。"
    ],
    words: ["advocate", "articulate", "implement", "integrate", "empirical"]
  }
};

(function () {
  const E = window.CET6_ESSAY;
  const C = window.CET6_ESSAY_CORPUS;
  const X = window.CET6_ESSAY_EXTRA;
  const extra = window.CET6_ESSAY_TYPES_EXTRA;
  if (!E || !C || !extra) return;

  (extra.types || []).forEach((t) => {
    if (!C.teacherTypes.some((x) => x.id === t.id)) C.teacherTypes.push(t);
  });
  const materials = window.CET6_ESSAY_TYPE_MATERIALS || [];
  (extra.materials || []).forEach((m) => {
    if (!materials.some((x) => x.id === m.id)) materials.push(m);
  });
  if (extra.prompt && !(E.prompts || []).some((p) => p.id === extra.prompt.id)) {
    E.prompts = E.prompts || [];
    E.prompts.push(extra.prompt);
  }
  const models = (E.sections || []).find((s) => s.id === "models");
  if (models && extra.model && !models.blocks.some((b) => b.type === "essay" && b.title === extra.model.title)) {
    models.blocks.push({ ...extra.model, collapsible: true });
    const modelCount = models.blocks.filter((b) => b.type === "essay").length;
    models.title = "范文：" + modelCount + " 篇批注";
    const intro = models.blocks.find((b) => b.type === "p");
    /* 「讲义范文」和「批改改稿」原先被当成两批数，其实 Respect / Appearance Anxiety 就是那两篇批改样本，加起来只有 10 篇 */
    if (intro) intro.text = "这里收录 **" + modelCount + " 篇**：两篇原创示范、一篇 PEE 示范、两篇批改改稿、四篇按主题新写的示范，以及一篇双观点类型范文。每段后面有批注，先看结构，再挑一句能改写的。";
  }
  const edu = (X.themeMap || []).find((t) => t.id === "tm-education");
  if (edu && !(edu.promptIds || []).includes("sample-two-views")) edu.promptIds = [...(edu.promptIds || []), "sample-two-views"];
  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 七类题型版";
})();
