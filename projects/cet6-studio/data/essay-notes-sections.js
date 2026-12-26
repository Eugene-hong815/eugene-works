/* 把手写笔记的句型、名言与书信内容接进作文目录。 */
(function () {
  const E = window.CET6_ESSAY;
  const N = window.CET6_ESSAY_NOTES;
  if (!E || !N || !Array.isArray(E.sections)) return;

  const patternsSection = {
    id: "patterns",
    group: "语言与练习",
    title: "句型与例句",
    kicker: "按功能取句，按逻辑连接",
    blocks: [
      { type: "p", text: "这里按“开头、观点、论证、让步、结尾”整理句型。每张卡先看骨架，再看一个填好的例子；考场上只调用你能改写的部分。" },
      { type: "patternBank", items: N.patterns },
      { type: "h", text: "连接词：按功能取用" },
      { type: "p", text: "连接词不是越多越好。一段里有一个转折、一个因果或一个递进就够；剩下的靠内容推进。" },
      { type: "connectorBank", groups: N.connectors },
      { type: "h", text: "整段示范" },
      { type: "p", text: "下面三段都按“背景—观点—论证—收束”展开。先看每句承担什么功能，再把主题词换掉。" },
      { type: "paragraphBank", items: N.paragraphs },
      { type: "h", text: "笔记校正" },
      { type: "p", text: "这些是手写笔记里容易带进考场的写法。左边是常见笔误，右边是可以放心用的版本。" },
      { type: "correctionList", items: N.corrections },
      { type: "h", text: "笔记里的两条硬规则" },
      { type: "note", tone: "gold", title: "正式作文不缩写", text: "写 do not / it is / cannot，不写 don't / it's / can't。缩写属于口语体，考场作文按书面语体写；句子简单没关系，别靠缩写省字。" },
      { type: "note", tone: "plain", title: "whatever 引导的从句用一般现在表将来", text: "Whatever happens tomorrow, we will tell you. 从句里不写 will happen。同一条规则也管 if / when / as soon as 引导的从句：主句用将来时，从句用一般现在时。" }
    ]
  };

  const proverbsSection = {
    id: "proverbs",
    group: "素材与范文",
    title: "名言与谚语",
    kicker: "引用一句，接住一个论点",
    blocks: [
      { type: "p", text: "名言和谚语分开看：名言有作者，适合开头或结尾点题；谚语没有明确作者，适合放在例证后收一句。引用后要用一句话解释，不要只把原句丢上去。" },
      { type: "proverbBank", items: N.proverbs },
      { type: "note", tone: "plain", title: "引用分寸", text: "一篇作文引用一次就够。名言是论据的引子，不是论点本身；真正得分的是名言后面那句“所以它说明……”。" }
    ]
  };

  const lettersSection = {
    id: "letters",
    group: "写作路线",
    title: "书信与应用文",
    kicker: "称呼、来意、正文、收尾",
    blocks: [
      { type: "p", text: N.letters.intro },
      { type: "letterKit", data: N.letters },
      { type: "h", text: "一封完整的建议信" },
      { type: "letterSample", data: N.letters.sample }
    ]
  };

  const sections = E.sections.slice();
  const phrasesSection = sections.find((s) => s.id === "phrases");
  if (phrasesSection) {
    const fold = {
      type: "fold",
      title: "24 个完整句",
      hint: "背完整句，考场直接改写",
      blocks: phrasesSection.blocks
    };
    if (!patternsSection.blocks.some((b) => b.type === "fold" && b.title === fold.title)) {
      patternsSection.blocks.push(fold);
    }
    phrasesSection.hidden = true;
  }
  const indexOf = (id) => sections.findIndex((s) => s.id === id);
  const insertAfter = (id, section) => {
    const i = indexOf(id);
    if (i >= 0) sections.splice(i + 1, 0, section);
    else sections.push(section);
  };

  if (!sections.some((s) => s.id === "patterns")) insertAfter("phrases", patternsSection);
  if (!sections.some((s) => s.id === "proverbs")) insertAfter("patterns", proverbsSection);
  if (!sections.some((s) => s.id === "letters")) insertAfter("teacher-types", lettersSection);

  E.sections = sections;

  const teacher = sections.find((s) => s.id === "teacher-types");
  if (teacher) {
    const links = teacher.blocks.find((b) => b.type === "links");
    if (links && !links.items.some((x) => x.href === "#/essay/letters")) {
      links.items.push({ label: "看书信模板", href: "#/essay/letters" });
    }
    if (links && !links.items.some((x) => x.href === "#/essay/first-sentence")) {
      links.items.push({ label: "看首句续写", href: "#/essay/first-sentence" });
    }
  }

  const firstSentence = sections.find((s) => s.id === "first-sentence");
  if (firstSentence) firstSentence.hidden = true;

  const drill = sections.find((s) => s.id === "drill");
  if (drill) drill.hidden = true;
  const review = sections.find((s) => s.id === "review");
  if (review && !review.blocks.some((b) => b.type === "links" && b.items && b.items.some((x) => x.href === "#/essay/drill"))) {
    review.blocks.push({ type: "links", items: [{ label: "去改错册", href: "#/essay/drill", tone: "primary" }] });
  }

  const frameworks = sections.find((s) => s.id === "frameworks");
  if (frameworks && !frameworks.blocks.some((b) => b.title === "笔记里的默认骨架")) {
    frameworks.blocks.push({
      type: "note",
      tone: "gold",
      title: "笔记里的默认骨架",
      text: "**开头**：With the rapid development of 主题, the issue of 议题 has attracted more and more attention. **点题**：What ... is ... **主体**：First, Point + Explanation + Example；Besides / Moreover, Point + Explanation；Last but not least, Point + Example。**结尾**：To sum up, ... Only by ... can we ...。这套骨架适合考场紧张时直接起笔；平时练熟后，再换成更具体的论证。"
    });
  }

  E.meta = E.meta || {};
  E.meta.version = "2026-12-12 · 手写笔记整合版";
  E.meta.note = "句型、名言、短语与书信模板来自手写笔记，已按用途重新分类并校正笔误。";
})();
