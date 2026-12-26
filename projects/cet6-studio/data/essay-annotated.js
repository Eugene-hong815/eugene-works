/* 范文精读：用一篇完整作文解释每一部分的作用 */
window.CET6_ESSAY_ANNOTATED = {
  title: "AI at Work: Efficiency and Judgment",
  label: "示范 · 模拟题 AI 与就业",
  promptId: "w2025-06-1",
  intro: "先通读一遍，再顺着编号看右侧批注。范文不是让你背整篇，而是看清每个位置该做什么。",
  paragraphs: [
    {
      label: "第一段 · 开头",
      sentences: [
        { text: "Artificial intelligence is no longer a distant experiment; it is already part of hiring, diagnosis, and customer service.", note: 1 },
        { text: "This essay argues that the technology will change the mix of tasks, raise the value of judgment, and require clearer rules for accountability.", note: 2 }
      ]
    },
    {
      label: "第二段 · 完整 PEE",
      sentences: [
        { text: "First, AI tends to replace routine tasks before it replaces whole occupations.", note: 3 },
        { text: "A chatbot can answer repeated questions, but a human agent still handles complaints that require empathy and judgment.", note: 4 },
        { text: "In a hospital, an algorithm may flag a suspicious scan, yet a doctor explains the result and decides the treatment.", note: 5 },
        { text: "The task changes; the responsibility does not.", note: 6 }
      ]
    },
    {
      label: "第三段 · P + E + 让步",
      sentences: [
        { text: "Second, the value of judgment rises as routine work becomes cheaper.", note: 7 },
        { text: "Employees who can interpret ambiguous evidence, communicate a decision, and take responsibility become more valuable, not less.", note: 8 },
        { text: "Admittedly, AI can create new roles in data, safety, and design; that does not remove the need for people who decide what a system should do.", note: 9 }
      ]
    },
    {
      label: "第四段 · 结尾",
      sentences: [
        { text: "In conclusion, AI changes the tasks we do, the skills we need, and the rules we need.", note: 10 },
        { text: "A practical first step is to pair technical training with judgment and accountability; with that balance, workers can use the technology without being used by it.", note: 11 }
      ]
    }
  ],
  notes: [
    { n: 1, label: "第一段 · 接题", text: "用一个具体变化起笔，比 With the development of society 更有信息量。" },
    { n: 2, label: "第一段 · 一句话三论点", text: "用 change / raise / require 三个动词，把主体的三个方向一次交代。" },
    { n: 3, label: "第二段 · P（Point）", text: "第一句直接给论点，不绕弯。先写“替代什么”，而不是泛泛说“AI 有影响”。" },
    { n: 4, label: "第二段 · E（Explain）", text: "解释机制：routine tasks 和 empathy / judgment 的区别，告诉读者为什么。" },
    { n: 5, label: "第二段 · E（Example）", text: "落到具体场景：医院、扫描、医生。一个人、一个动作、一个结果。" },
    { n: 6, label: "第二段 · 收束", text: "用短句把论点拉回责任，避免例子讲完就断。" },
    { n: 7, label: "第三段 · P", text: "第二论点转向“判断力溢价”，和第一段的任务替代形成递进。" },
    { n: 8, label: "第三段 · E", text: "把抽象能力拆成三个动作：解释证据、沟通决定、承担责任。" },
    { n: 9, label: "第三段 · 让步", text: "Admittedly 先承认 AI 会创造岗位，再用 that does not remove 保留自己的判断。" },
    { n: 10, label: "第四段 · 总结", text: "回收三个关键词 tasks / skills / rules，不引入新论点。" },
    { n: 11, label: "第四段 · 方法 + 鼓励", text: "给出第一步：技术训练 + 判断与责任；最后用 use / used by 对照收尾。" }
  ],
  takeaways: [
    "第一段只做两件事：接住题目，给出三个论点的路线图。",
    "主体第一段完整 PEE，例子要能回答“谁、在哪、做了什么、结果如何”。",
    "第二段写 P + E，再用 Admittedly 让步；让步之后仍要回到自己的立场。",
    "结尾总结关键词，给出一个可以执行的步骤，不重复主体。"
  ],
  words: ["unprecedented", "inevitable", "integrate", "mitigate", "scrutiny"]
};

(function () {
  const E = window.CET6_ESSAY;
  const A = window.CET6_ESSAY_ANNOTATED;
  if (!E || !A || (E.sections || []).some((s) => s.id === "annotated")) return;
  const section = {
    id: "annotated",
    group: "写作路线",
    title: "范文精读：一篇拆开看",
    kicker: "从第一段到结尾，看每个位置在做什么",
    blocks: [{ type: "annotatedEssay", data: A }]
  };
  const idx = E.sections.findIndex((s) => s.id === "first-sentence");
  if (idx >= 0) E.sections.splice(idx + 1, 0, section);
  else E.sections.push(section);
  E.meta = E.meta || {};
  E.meta.version = "2026-10-28 · 范文精读版";
})();
