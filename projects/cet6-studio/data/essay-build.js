/* 六级作文 · 分步练句
   来源：站内写作分步练习（按讲义结构重排，练习为本项目整理）。
   判定分两类：能客观判的（-ing 变形、必须以某词开头、必须含某词）机器直接判；
   开放性补全只给参考答案，由自己评「达标 / 接近 / 没写到」。 */
window.CET6_ESSAY_BUILD = {
  meta: {
    version: "2026-11-01 · 讲义练习整理",
    source: "站内写作分步练习",
    note: "每个空先自己写，再点检查；开放题只能自评，参考答案是其中一种好写法，不是唯一答案。"
  },

  drills: [
    {
      id: "nominalization",
      method: "方法一 · 名词化长主语",
      source: "People save water. It is good for the environment.",
      goal: "把两个短句并成一个信息密度更高的长主语句。",
      steps: [
        {
          hint: "第一步：找核心动作 save，变成 -ing 形式作主语。",
          frame: "____ water",
          answer: "Saving",
          check: { type: "ing", verb: "save" },
          why: "-ing 形式作主语，句子才有位置放后面的细节和新谓语。"
        },
        {
          hint: "第二步：加细节——通过什么方式省水？",
          frame: "Saving water by ____",
          answer: "taking shorter showers and fixing leaky faucets",
          check: { type: "byIng", minWords: 3 },
          why: "by + 动名词。这一步决定句子有没有具体画面，别写成 in daily life 这种空话。"
        },
        {
          hint: "第三步：升级谓语——“good for the environment” 具体意味着什么？",
          frame: "Saving water by taking shorter showers and fixing leaky faucets is ____",
          answer: "a simple yet impactful way to preserve precious natural resources",
          check: { type: "self" },
          why: "把 is important / is good 这类空谓语换成具体判断，是这一步的全部目的。"
        }
      ]
    },
    {
      id: "participle",
      method: "方法二 · 分词短语状语",
      source: "We plant more trees. We can improve air quality.",
      goal: "两句是「方式 → 结果」，用 By doing... 压成一句。",
      steps: [
        {
          hint: "第一步：判断两句关系，选框架。",
          frame: "前句是方式、后句是结果，所以用 ____",
          answer: "By doing..., ... can ...",
          check: { type: "contains", any: ["by doing", "by + doing", "by ing"] },
          why: "方式是“通过”，用 By doing；如果是原因，才用 Done by / Driven by。"
        },
        {
          hint: "第二步：把方式句放进 By 后面，动词变 -ing。",
          frame: "By ____, we can improve air quality.",
          answer: "planting more trees",
          check: { type: "contains", any: ["planting"] },
          why: "By 后面只能接动名词，接原形就是 C4 那类错。"
        },
        {
          hint: "第三步：给 By 短语加场景——在哪里种树？",
          frame: "By planting more trees ____, communities can improve air quality.",
          answer: "in urban neighborhoods and along highways",
          check: { type: "self" },
          why: "场景要具体到地方，读者能看见画面；没有场景就还是空话。"
        },
        {
          hint: "第四步：升级主句，让结果更有力量。",
          frame: "By planting more trees in urban neighborhoods and along highways, communities can ____",
          answer: "effectively enhance air quality and create healthier living environments for residents",
          check: { type: "self" },
          why: "improve 换成 enhance，再补一层结果（更健康的生活环境），信息量就上来了。"
        }
      ]
    },
    {
      id: "concession",
      method: "方法三 · 强调与让步",
      source: "Electric cars are not perfect. But they are better than gasoline cars.",
      goal: "用 While / Although 先承认不利因素，再落到自己的立场。",
      steps: [
        {
          hint: "第一步：识别关系——前句是不利因素，后句是真实立场。",
          frame: "所以用 ____ 结构",
          answer: "While / Although [让步部分], [主句立场]",
          check: { type: "contains", any: ["although", "while"] },
          why: "让步句显得思考全面；但一篇里别超过两处，否则像在给对手让地。"
        },
        {
          hint: "第二步：把不利因素放进 Although 后面，语气缓和（may + 具体时间/范围）。",
          frame: "Although electric vehicles ____, ...",
          answer: "may still face challenges such as limited range and higher upfront costs",
          check: { type: "self" },
          why: "用 may 缓和、用 such as 落到具体短板（续航、价格），不要只写 are not perfect。"
        },
        {
          hint: "第三步：升级主句，用具体好处替换“are better”。",
          frame: "Although electric vehicles may still face challenges, they ____",
          answer: "represent a significantly cleaner alternative that reduces both carbon emissions and dependence on fossil fuels",
          check: { type: "contains", any: ["cleaner", "alternative", "emissions"] },
          why: "better 是空词；写清“更干净在哪、减少什么”，立场才站得住。"
        }
      ]
    }
  ]
};
