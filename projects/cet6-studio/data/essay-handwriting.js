/* 2026-12 手写笔记 · 作文提纲与话题词链（图2、图6）。
   提纲按原页逐条转写；原页没写完的地方用 gap 标出，不替用户补写。
   AI illusion 与 AI hallucinations 是同一概念的两处手写，统一为 AI hallucination，raw 保留原词。 */
window.CET6_HANDWRITING = {
  meta: {
    version: "2026-12-12",
    note: "来自 2026-12-12 手写笔记。图2 三篇提纲、图6 AI 话题词链；图1 句型与图3 搭配分别进 essay-notes.js 与 phrase-notes.js。"
  },

  outlines: [
    {
      id: "hw-ai-rational",
      title: "理性使用 AI",
      kicker: "手写笔记 · 图2①",
      topic: "科技 · AI 辅助学习",
      opening: {
        en: "AI, serving as individual's assistant, enables people to enhance the quality of studying instead of substituting for human thinking. It goes without saying that it is indispensable to grasp how to use AI wisely.",
        cn: "AI 作为个人的助手，能提升学习的质量，而不是取代人的思考。掌握如何明智地使用 AI 无疑必不可少。"
      },
      points: [
        { no: "①", en: "independent finish task, then polish by AI", cn: "先独立完成任务，再用 AI 润色" },
        { no: "②", en: "to understand the internal logic of works which finished by AI", cn: "理解 AI 产出背后的内在逻辑" },
        { no: "③", en: "AI illusion → necessary → …", cn: "原页只写到「AI 幻觉 → 必然 → ……」，没有写完", gap: true, raw: "AI illusion" }
      ],
      tip: "首段已经把立场定成「提升而非取代」，三条分论点都落在「怎么用」上。③ 原页未写完，需要自己补一条。"
    },
    {
      id: "hw-deep-focus",
      title: "深度专注",
      kicker: "手写笔记 · 图2②",
      topic: "学习 · 专注力",
      frames: [
        { en: "be bothered by (especially social media)", cn: "被……打扰（尤其是社交媒体）" },
        { en: "In that case, it is … learn how to, which can be illustrated by / through (n.)", cn: "既然如此，就该学会如何……，这可以通过（名词）来说明" }
      ],
      points: [
        { no: "①", en: "setting goals → schedule", cn: "先定目标，再排日程" },
        { no: "②", en: "switching off mobile phone", cn: "关掉手机" },
        { no: "③", en: "draw motivation from the inner world", cn: "从内心世界汲取动力" }
      ],
      extra: {
        en: "… which finished by AI can improve individual's capabilities and make better use of it.",
        cn: "……由 AI 完成的东西能提升个人能力，让人更好地使用它。"
      },
      tip: "这篇的骨架是「被什么干扰 → 怎么解决」。两个句框都是半成品，需要自己补主语和宾语才能成句。"
    },
    {
      id: "hw-ai-pros-cons",
      title: "AI 的好处与危害",
      kicker: "手写笔记 · 图2③",
      topic: "科技 · AI 利弊",
      frames: [
        { en: "some … depend, in which case, AI substituting for personal thinking.", cn: "有些……产生依赖，在这种情况下，AI 就取代了个人思考。" },
        { en: "illustrated from 3 main reasons.", cn: "可以从三个主要原因来说明。" }
      ],
      points: [
        { no: "1", en: "AI illusion → fabricate fake news and fake information → mislead", cn: "AI 幻觉 → 编造假新闻与虚假信息 → 误导", raw: "AI illusion" },
        { no: "2", en: "AI is claimed to generate pleasant and agreeable outputs rather than comprehensive projects.", cn: "AI 只会生成讨好的、让人舒服的输出，而不是完整的成果。" },
        { no: "3", en: "Critical mindset enables people to make better use of AI.", cn: "批判性思维能让人更好地使用 AI。" }
      ],
      tip: "前两条写危害，第三条转到对策。这是「危害—对策」结构，比三条都写危害更有层次。"
    }
  ],

  chains: [
    {
      id: "hw-chain-hallucination",
      title: "AI 幻觉链",
      kind: "risk",
      kicker: "手写笔记 · 图6",
      nodes: [
        { en: "AI hallucinations", cn: "AI 幻觉" },
        { en: "fabricate fake news and false information", cn: "编造假新闻与虚假信息" },
        { en: "mislead", cn: "误导" }
      ],
      tip: "这条链的每一环都是上一环的必然结果，写作时用 lead to / result in 串起来即可。"
    },
    {
      id: "hw-chain-flattery",
      title: "AI 奉承链",
      kind: "risk",
      kicker: "手写笔记 · 图6",
      nodes: [
        { en: "AI flattery", cn: "AI 的奉承" },
        { en: "agreeable, pleasant", cn: "顺耳的、让人舒服的" },
        { en: "cater to", cn: "迎合" }
      ],
      tip: "与幻觉链不同，这条链的问题是「说得太好听」而不是「说错」，写作时别把两者混为一谈。"
    },
    {
      id: "hw-chain-reliance",
      title: "过度依赖链",
      kind: "risk",
      kicker: "手写笔记 · 图6",
      nodes: [
        { en: "excessive reliance on AI", cn: "过度依赖 AI" },
        { en: "foster a independent mindset rather than comprehensive outputs", cn: "原页写作 a independent mindset", gap: true },
        { en: "become extreme / never make progress", cn: "走向极端 / 毫无进步" }
      ],
      tip: "中间一环原页写的是 a independent mindset（独立思维），但它接在「过度依赖」后面、指向「毫无进步」，方向相反，疑为 a dependent mindset 之误。请核对原页后定稿。"
    }
  ],

  notes: [
    {
      en: "to grasp the inner logic of using AI, which will make better use of AI",
      cn: "掌握使用 AI 的内在逻辑，这样才能更好地使用 AI。",
      kicker: "手写笔记 · 图6"
    },
    {
      en: "Only by … can …",
      cn: "只有……才……（倒装句框）",
      kicker: "手写笔记 · 图6"
    },
    {
      en: "A journey of a thousand miles begins with a single step.",
      cn: "千里之行，始于足下。",
      kicker: "手写笔记 · 图1",
      tip: "这句站内名言库已收录，不重复建卡。你的笔记把它和黄文秀连在一起用，是当人物例证，不是当谚语——写作时记得写出人物和具体行动。"
    }
  ]
};

(function () {
  const E = window.CET6_ESSAY;
  const H = window.CET6_HANDWRITING;
  if (!E || !Array.isArray(E.sections) || !H) return;
  if (E.sections.some((s) => s.id === "handwriting")) return;

  const section = {
    id: "handwriting",
    group: "手写笔记",
    title: "手写提纲与话题词链",
    kicker: "2026-12 笔记 · 三篇提纲 + 三条词链",
    blocks: [
      { type: "p", text: "这一节来自 2026-12-12 的手写笔记。提纲按原页逐条转写，原页没写完的地方标了「未写完」，没有替你补。" },
      { type: "h", text: "三篇作文提纲" },
      { type: "outlineBank", items: H.outlines },
      { type: "h", text: "AI 话题词链" },
      { type: "p", text: "每条链从左到右读，就是一个可以直接搬进作文的因果句。" },
      { type: "chainFlow", items: H.chains },
      { type: "h", text: "零散句框" },
      { type: "hwNotes", items: H.notes }
    ]
  };

  const at = E.sections.findIndex((s) => s.id === "patterns");
  if (at >= 0) E.sections.splice(at + 1, 0, section);
  else E.sections.push(section);
})();
