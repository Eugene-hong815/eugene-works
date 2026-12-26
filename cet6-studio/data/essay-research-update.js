/* 依据 2025–2026 公开真题回忆与公开评分说明做一次校订 */
(function () {
  const E = window.CET6_ESSAY;
  if (!E) return;

  const updates = {
    "w2026-06-1": {
      promptCn: "文化自信：为什么要坚定文化自信，以及青年如何增强文化自信。",
      promptEn: "Discuss the importance of cultural confidence and how young people can strengthen it.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "culture",
      note: "2026.06 公开主题回忆（文化自信）；题干为整理版。"
    },
    "w2026-06-2": {
      promptCn: "青年责任：青年应如何理解并承担社会责任。",
      promptEn: "Discuss the responsibility of young people and how they can contribute to society.",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "society",
      note: "2026.06 公开主题回忆（青年责任）；题干为整理版。"
    },
    "w2026-06-3": {
      promptCn: "热爱自然：为什么要热爱自然，以及如何与自然和谐相处。",
      promptEn: "Why should people love nature, and how can we live in harmony with it?",
      type: "观点论证",
      typeLabel: "观点论证",
      topic: "environment",
      note: "2026.06 公开主题回忆（热爱自然）；题干为整理版。"
    }
  };
  (E.prompts || []).forEach((p) => {
    if (updates[p.id]) Object.assign(p, updates[p.id]);
  });

  const roadmap = (E.sections || []).find((s) => s.id === "roadmap");
  if (roadmap && !roadmap.blocks.some((b) => b.title === "官方 15 分档")) {
    const idx = roadmap.blocks.findIndex((b) => b.type === "table");
    const insert = [
      { type: "note", tone: "plain", title: "官方 15 分档", text: "阅卷按总体印象分档，不按错误数量逐项扣分。训练时再把内容、结构、语言拆开改。" },
      { type: "table", head: ["档位", "公开评分描述"], rows: [
        ["13–15", "切题，思想清楚，文字通顺连贯，基本无语言错误"],
        ["10–12", "切题，思想清楚，文字较连贯，有少量语言错误"],
        ["7–9", "基本切题，部分表达不清，文字勉强连贯，语言错误较多"],
        ["4–6", "基本切题，表达不清，连贯性差，有较多严重语言错误"],
        ["1–3", "条理不清，思路紊乱，语言支离破碎"],
        ["0", "未作答、只有孤立词，或与主题无关"]
      ] }
    ];
    roadmap.blocks.splice(idx >= 0 ? idx + 1 : 0, 0, ...insert);
  }

  const models = (E.sections || []).find((s) => s.id === "models");
  if (models) {
    const culture = models.blocks.find((b) => b.type === "essay" && b.title === "A Culture Worth Explaining");
    if (culture) {
      culture.label = "主题范文 · 2026.06 文化自信";
      if (culture.paragraphs && culture.paragraphs[0]) {
        culture.paragraphs[0].en = "Cultural confidence begins with understanding. A tradition becomes convincing when people can explain why it matters, use it in daily life, and reinterpret it for new audiences. I would argue that confidence grows through explanation, use, and reinvention.";
        culture.paragraphs[0].note = "开头：接住“文化自信” + 用“理解—使用—再创造”一句话给三个论点。";
      }
    }
    const nature = models.blocks.find((b) => b.type === "essay" && b.title === "Nature as Urban Infrastructure");
    if (nature) {
      nature.label = "主题范文 · 2026.06 热爱自然";
      if (nature.paragraphs && nature.paragraphs[0]) {
        nature.paragraphs[0].en = "People are increasingly aware that nature is a daily need rather than a distant luxury. I would argue that access to nature improves mental health, reduces inequality, and should be designed into ordinary routines.";
        nature.paragraphs[0].note = "开头：把“热爱自然”落到日常需求 + 一句话三论点（健康 / 公平 / 设计）。";
      }
    }
  }

  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 真题校订版";
})();
