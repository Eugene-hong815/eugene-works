/* 按题型罗列的可用句子：后续补素材时直接加进对应类型 */
window.CET6_ESSAY_TYPE_MATERIALS = [
  {
    id: "choice",
    title: "对比选择型",
    logic: "先立后破",
    lines: [
      { use: "开头", en: "While both options have merit, I am inclined to recommend X as the more strategic choice." },
      { use: "让步", en: "Admittedly, Y offers real advantages, especially for students who need a broad foundation; that being said, X remains the wiser investment." },
      { use: "主体", en: "The first reason is practical: X develops transferable skills that remain useful long after graduation." },
      { use: "结尾", en: "For students facing this choice, the wiser option is the one that keeps more doors open." }
    ],
    themes: [
      { label: "教育与学习", href: "#/essay/library-education" },
      { label: "就业与能力", href: "#/essay/library-career" }
    ]
  },
  {
    id: "quote",
    title: "名言哲理型",
    logic: "解释 + 举例 + 升华",
    lines: [
      { use: "解释", en: "The saying “...” suggests a simple truth about ..., and asks us to ...”" },
      { use: "举例", en: "Consider Thomas Edison: thousands of failed experiments gave him the knowledge that textbooks alone could not." },
      { use: "主体", en: "The value of the saying lies in the behavior it produces, not in the sentence itself." },
      { use: "结尾", en: "The saying is most useful when it reminds us to take one concrete action today." }
    ],
    themes: [
      { label: "成长与坚持", href: "#/essay/library-growth" },
      { label: "社会与责任", href: "#/essay/library-society" }
    ]
  },
  {
    id: "phenomenon",
    title: "现象分析型",
    logic: "Why / How / What 三选一",
    lines: [
      { use: "接首句", en: "This shift is driven by changes in technology, incentives, and daily habits." },
      { use: "Why", en: "A closer look reveals what lies behind the phenomenon: ..." },
      { use: "What", en: "The consequence is double-edged: it widens access while creating new forms of pressure." },
      { use: "How", en: "To respond, cities can ...; schools can ...; platforms can ..." }
    ],
    themes: [
      { label: "科技与 AI", href: "#/essay/library-tech" },
      { label: "环境与可持续", href: "#/essay/library-environment" },
      { label: "教育与学习", href: "#/essay/library-education" }
    ]
  },
  {
    id: "measure",
    title: "措施建议型",
    logic: "问题 + 原因 + 措施",
    lines: [
      { use: "开头", en: "The problem is not a lack of information but a lack of judgment about what to trust." },
      { use: "措施一", en: "To begin with, schools should integrate media literacy into the standard curriculum." },
      { use: "措施二", en: "Platforms, meanwhile, can attach credibility labels to shared content and make corrections visible." },
      { use: "结尾", en: "Only when education and platform design reinforce each other can we build a more discerning public." }
    ],
    themes: [
      { label: "科技与 AI", href: "#/essay/library-tech" },
      { label: "社会与责任", href: "#/essay/library-society" }
    ]
  }
];

(function () {
  const E = window.CET6_ESSAY;
  const items = window.CET6_ESSAY_TYPE_MATERIALS || [];
  const section = (E.sections || []).find((s) => s.id === "teacher-types");
  if (!E || !section || !items.length) return;
  const exists = section.blocks.some((b) => b.type === "typeMaterials");
  if (!exists) {
    const idx = section.blocks.findIndex((b) => b.type === "taskTypes");
    const at = idx >= 0 ? idx + 1 : section.blocks.length;
    section.blocks.splice(at, 0, { type: "h", text: "按题型调用句子" }, { type: "typeMaterials", items });
  }
  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 完整复习版";
})();
