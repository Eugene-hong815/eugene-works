/* 正文结构：三篇完整范文的逐句标注
   每句标出角色，配合页面上的荧光底色，用来看“这一句在段落里做什么”。 */
window.CET6_ESSAY_STRUCTURE = {
  models: [
    {
      id: "structure-argument",
      typeLabel: "观点论证",
      title: "AI Can Serve Creativity",
      promptId: "w2025-06-real-1",
      prompt: "With the increasing application of AI technology, some worry that it may weaken human creativity.",
      level: "150–200 词 · 观点论证",
      paragraphs: [
        {
          label: "第一段 · 接材料与立场",
          sentences: [
            { text: "Artificial intelligence can now produce images, essays, and music in seconds.", role: "材料衔接", tone: "lead" },
            { text: "Some worry that this convenience will weaken human creativity.", role: "点出争议", tone: "lead" },
            { text: "I argue that AI is more likely to amplify creativity than replace it, because it widens the range of options, speeds up experimentation, and leaves judgment to people.", role: "立场 + 三个论点", tone: "thesis" }
          ]
        },
        {
          label: "第二段 · 完整 PEE",
          sentences: [
            { text: "First, AI expands the raw material a creator can explore.", role: "Point", tone: "point" },
            { text: "A designer can test dozens of directions before committing to one, which shortens the trial-and-error stage.", role: "Explain", tone: "explain" },
            { text: "A student making a short film, for example, can storyboard several endings and then choose the one that fits the story.", role: "Example", tone: "example" },
            { text: "The tool supplies options; the creator still decides what matters.", role: "回扣 Point", tone: "point" }
          ]
        },
        {
          label: "第三段 · P + E + 让步",
          sentences: [
            { text: "Second, human judgment becomes more valuable as generation becomes cheap.", role: "Point", tone: "point" },
            { text: "When anyone can produce a polished draft, taste, context, and responsibility are the scarce skills.", role: "Explain", tone: "explain" },
            { text: "Admittedly, relying on AI for every first draft may weaken a beginner's ability to think independently.", role: "让步", tone: "concession" },
            { text: "Even so, the answer is deliberate practice, not rejecting the tool.", role: "转折", tone: "conclusion" }
          ]
        },
        {
          label: "第四段 · 总结与方法",
          sentences: [
            { text: "In conclusion, AI changes how ideas are generated, tested, and refined, but it does not remove the need for judgment.", role: "总结", tone: "conclusion" },
            { text: "A practical first step is to use AI for options and keep the final choice, explanation, and responsibility in human hands.", role: "方法", tone: "conclusion" },
            { text: "With that balance, technology can extend creativity without taking it over.", role: "收束", tone: "conclusion" }
          ]
        }
      ],
      takeaways: [
        "开头三句：场景 → 争议 → 立场，不写万能背景。",
        "主体一用完整 PEE；主体二加让步，避免只写单向度好处。",
        "结尾先回收 judgment，再给一个可执行动作。",
        "可替换：AI 换成社交媒体、自动化；creativity 换成 critical thinking。"
      ]
    },
    {
      id: "structure-phenomenon",
      typeLabel: "现象解释",
      title: "Social Media: Connection and Cost",
      promptId: "w2025-06-real-2",
      prompt: "Social media is used more and more widely. Discuss its benefits and risks, and how to use it responsibly.",
      level: "150–200 词 · 现象解释",
      paragraphs: [
        {
          label: "第一段 · 现象与立场",
          sentences: [
            { text: "Social media has become the default background of campus life: messages, short videos, and notifications arrive all day.", role: "现象 + 细节", tone: "lead" },
            { text: "The debate often swings between celebration and alarm.", role: "点出争议", tone: "lead" },
            { text: "This essay argues that social media is neither inherently good nor bad; its value depends on design, habits, and purpose.", role: "立场", tone: "thesis" }
          ]
        },
        {
          label: "第二段 · 好处 + 例子",
          sentences: [
            { text: "On the positive side, social media lowers the cost of staying connected.", role: "Point", tone: "point" },
            { text: "A student can join a study group, ask a question, or find a mentor without being in the same room.", role: "Explain", tone: "explain" },
            { text: "During exam weeks, for example, course groups share notes and reminders that would otherwise be scattered.", role: "Example", tone: "example" },
            { text: "Used with a clear purpose, the platform works like a tool rather than a treadmill.", role: "回扣", tone: "point" }
          ]
        },
        {
          label: "第三段 · 代价 + 让步",
          sentences: [
            { text: "The cost appears when the feed sets the agenda.", role: "Point", tone: "point" },
            { text: "Infinite scrolling and algorithmic recommendation reward attention, not intention; users keep scrolling after the original task is finished.", role: "Explain", tone: "explain" },
            { text: "Admittedly, users can set limits and turn off notifications.", role: "让步", tone: "concession" },
            { text: "Even so, individual willpower is a weak defense against a system designed to capture attention.", role: "转折", tone: "conclusion" }
          ]
        },
        {
          label: "第四段 · 结论与方法",
          sentences: [
            { text: "In conclusion, social media's effect depends on whether it serves a purpose or replaces one.", role: "总结", tone: "conclusion" },
            { text: "A realistic approach is to decide why you open an app, set a time limit, and keep one offline habit that matters.", role: "方法", tone: "conclusion" },
            { text: "With that discipline, connection does not have to become consumption.", role: "收束", tone: "conclusion" }
          ]
        }
      ],
      takeaways: [
        "现象类开头先给具体细节，不要用 with the rapid development of society。",
        "好处与代价各写一段，第三段加让步，结尾才给“怎么用”。",
        "例子用考试周学习群，比“很多人”更具体。",
        "可替换：社交媒体换成短视频、AI 工具；连接/消耗的对照可以保留。"
      ]
    },
    {
      id: "structure-letter",
      typeLabel: "书信 / 应用文",
      title: "A Letter of Recommendation",
      prompt: "",
      level: "约 160 词 · 推荐信",
      paragraphs: [
        {
          label: "第一段 · 称呼与来意",
          sentences: [
            { text: "Dear Alex,", role: "称呼", tone: "letter" },
            { text: "I was delighted to hear that you will spend a semester in China next year.", role: "背景 / 来意", tone: "lead" },
            { text: "If you want one experience that explains Chinese culture better than any textbook, I would recommend a tea house.", role: "推荐 + 目的", tone: "thesis" }
          ]
        },
        {
          label: "第二段 · 理由一 + 例子",
          sentences: [
            { text: "The first reason is that tea houses make an abstract idea concrete.", role: "Point", tone: "point" },
            { text: "Instead of reading about harmony, you watch how water, leaves, and time are adjusted by hand.", role: "Explain", tone: "explain" },
            { text: "At a small tea house in Chengdu, for example, the host may spend an hour explaining why the first pour is discarded and why the second is served.", role: "Example", tone: "example" },
            { text: "The lesson stays with you because you can taste it.", role: "收束", tone: "point" }
          ]
        },
        {
          label: "第三段 · 理由二",
          sentences: [
            { text: "The second reason is the conversation.", role: "Point", tone: "point" },
            { text: "Tea houses are social spaces where people slow down and talk without a screen between them.", role: "Explain", tone: "explain" },
            { text: "You can practice Chinese, ask questions, and learn how hospitality works in everyday life.", role: "Example", tone: "example" }
          ]
        },
        {
          label: "第四段 · 行动与落款",
          sentences: [
            { text: "I would be happy to take you to one when you arrive.", role: "具体行动", tone: "conclusion" },
            { text: "Bring an appetite for questions, and let the tea do the rest.", role: "收束", tone: "conclusion" },
            { text: "Yours,", role: "落款", tone: "letter" },
            { text: "Li Ming", role: "署名", tone: "letter" }
          ]
        }
      ],
      takeaways: [
        "书信开头先称呼，再交代来意；不要一上来就堆理由。",
        "推荐信的理由要具体到一个场景，茶馆比“中国文化很丰富”更有画面。",
        "结尾给一个可执行的邀请，再用一句轻的收束。",
        "落款用 Yours, / Li Ming；题目没有指定名字时，用常见英文名即可。"
      ]
    }
  ]
};
