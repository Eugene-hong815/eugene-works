/* 文化场景与公开词表补充（餐桌礼仪、尊师、送礼等） */
(function () {
  const T = window.CET6_TRANSLATION;
  if (!T) return;

  const terms = [
    ["儒家思想", "Confucianism"],
    ["道家思想", "Taoism"],
    ["四大发明", "the Four Great Inventions"],
    ["科举制度", "the imperial examination system"],
    ["汉字", "Chinese characters"],
    ["中国结", "Chinese knot"],
    ["筷子", "chopsticks"],
    ["针灸", "acupuncture"],
    ["四合院", "courtyard house"],
    ["颐和园", "the Summer Palace"],
    ["天坛", "the Temple of Heaven"],
    ["饺子", "dumplings"],
    ["粽子", "zongzi"],
    ["月饼", "mooncake"],
    ["朝代", "dynasty"],
    ["皇帝", "emperor"],
    ["孟子", "Mencius"],
    ["老子", "Laozi"],
    ["昆曲", "Kunqu Opera"],
    ["古筝", "guzheng"],
    ["尊师重道", "respect for teachers and education"],
    ["餐桌礼仪", "table manners"],
    ["送礼习俗", "gift-giving customs"],
    ["红包", "red envelope"]
  ];
  const seen = new Set((T.terms || []).map((t) => t.cn));
  terms.forEach(([cn, en]) => {
    if (!seen.has(cn)) {
      T.terms = T.terms || [];
      T.terms.push({ cn, en, cat: "culture" });
      seen.add(cn);
    }
  });

  const classics = [
    {
      id: "cl-table-manners",
      topic: "culture",
      cn: "在中国，餐桌礼仪体现尊重与分寸。长辈通常先动筷，客人常被请到上座。",
      en: "In China, table manners reflect respect and self-restraint. Elders usually start eating first, and guests are often invited to take the seat of honor.",
      note: "table manners 餐桌礼仪；self-restraint 分寸；seat of honor 上座。"
    },
    {
      id: "cl-teachers",
      topic: "culture",
      cn: "尊师重道是中华文化的重要传统。教师节是学生表达感谢的日子。",
      en: "Respecting teachers and valuing education is an important tradition in Chinese culture. Teachers' Day is a day for students to express their gratitude.",
      note: "respect for teachers and education 尊师重道；express gratitude 表达感谢。"
    },
    {
      id: "cl-gifts",
      topic: "culture",
      cn: "在中国，送礼重在心意，而不在价格。礼物通常成双，象征吉利。",
      en: "In China, gift-giving is about sincerity rather than price. Gifts usually come in pairs, which symbolizes good fortune.",
      note: "gift-giving 送礼；sincerity 心意；come in pairs 成双；good fortune 吉利。"
    }
  ];
  const classicIds = new Set((T.classics || []).map((c) => c.id));
  classics.forEach((c) => {
    if (!classicIds.has(c.id)) {
      T.classics = T.classics || [];
      T.classics.push(c);
      classicIds.add(c.id);
    }
  });

  const expressions = [
    { topic: "culture", cn: "餐桌礼仪", en: "table manners", note: "文化/习俗类", example: "Table manners vary from culture to culture." },
    { topic: "culture", cn: "上座", en: "the seat of honor", note: "宴请/座次", example: "The guest was invited to take the seat of honor." },
    { topic: "culture", cn: "长辈先动筷", en: "elders start eating first", note: "餐桌习俗", example: "At a traditional dinner, elders start eating first." },
    { topic: "culture", cn: "尊师重道", en: "respect for teachers and education", note: "教育/文化", example: "Respect for teachers and education has a long history in China." },
    { topic: "culture", cn: "表达感谢", en: "express gratitude", note: "教师节/礼仪", example: "Students express gratitude to their teachers on Teachers' Day." },
    { topic: "culture", cn: "送礼习俗", en: "gift-giving customs", note: "文化/习俗", example: "Gift-giving customs differ across regions." },
    { topic: "culture", cn: "心意重于价格", en: "sincerity matters more than price", note: "送礼", example: "When choosing a gift, sincerity matters more than price." },
    { topic: "culture", cn: "成双", en: "come in pairs", note: "礼物/象征", example: "Many gifts come in pairs as a symbol of good fortune." },
    { topic: "culture", cn: "吉利", en: "good fortune", note: "象征意义", example: "Red is associated with good fortune in Chinese culture." },
    { topic: "culture", cn: "红包", en: "red envelope", note: "节日/礼仪", example: "Children receive red envelopes during the Spring Festival." }
  ];
  const exprSet = new Set((T.expressions || []).map((e) => e.en));
  expressions.forEach((e) => {
    if (!exprSet.has(e.en)) {
      T.expressions = T.expressions || [];
      T.expressions.push(e);
      exprSet.add(e.en);
    }
  });

  T.meta = T.meta || {};
  T.meta.version = "2026-10-28 · 文化场景补充";
})();
