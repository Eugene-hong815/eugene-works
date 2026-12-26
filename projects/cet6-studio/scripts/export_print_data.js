const fs = require('fs');
const vm = require('vm');

/* 纸质册子里的路线周次只能用相对说法：印的是某一场的日历区间，
   下一届拿到手就全是错的。站内按目标场次反推，册子只标考前第 N 周。 */
const REL_WEEK = {
  W1: '考前第 6 周', W2: '考前第 5 周', W3: '考前第 4 周',
  W4: '考前第 3 周', W5: '考前第 2 周', W6: '考前第 1 周', 'D-4': '考前 4 天'
};
const path = require('path');
const ctx = { window: {} };
vm.createContext(ctx);
function run(file) { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file }); }

/* 加载顺序直接取 index.html，不再手抄一份清单——手抄的那份漏了 essay-build / essay-structure /
   translation-annotated / listening-*，册子里的数就会和站内对不上。 */
const DATA_SCRIPTS = [...fs.readFileSync('index.html', 'utf8').matchAll(/<script src="(data\/[^"]+)"><\/script>/g)]
  .map(m => m[1]);
if (DATA_SCRIPTS.length < 30) {
  console.error('!! index.html 里只解析到 ' + DATA_SCRIPTS.length + ' 个 data 脚本，加载清单可能失效');
  process.exit(1);
}
DATA_SCRIPTS.forEach(run);

const W = ctx.window.CET6_WORDS || [];
const E = ctx.window.CET6_ESSAY || {};
const X = ctx.window.CET6_ESSAY_EXTRA || {};
const C = ctx.window.CET6_ESSAY_CORPUS || {};
const V = ctx.window.CET6_VOCAB_NOTES || { advanced: [], synonymGroups: [], confusables: [] };
const P = ctx.window.CET6_PHRASE_NOTES || { groups: [] };
const N = ctx.window.CET6_ESSAY_NOTES || { patterns: [], connectors: [], paragraphs: [], proverbs: [], corrections: [], letters: null };
const L = ctx.window.CET6_ESSAY_LIBRARY || { themes: [] };
const T = ctx.window.CET6_TRANSLATION || {};
const prompts = E.prompts || [];
const promptById = Object.fromEntries(prompts.map(p => [p.id, p]));
const sections = E.sections || [];
const visible = sections.filter(s => !s.hidden);
const sectionById = id => sections.find(s => s.id === id);
const blockOf = (sectionId, type) => {
  const section = sectionById(sectionId);
  return section ? (section.blocks || []).find(b => b.type === type) : null;
};

const modelsSection = sectionById('models');
const models = modelsSection ? modelsSection.blocks.filter(b => b.type === 'essay').map(b => ({
  title: b.title,
  label: b.label || (promptById[b.promptId] ? `${promptById[b.promptId].yearLabel} · ${promptById[b.promptId].promptCn}` : '原创示范'),
  promptId: b.promptId || '',
  paragraphs: b.paragraphs || [],
  takeaways: b.takeaways || [],
  words: b.words || []
})) : [];

const words = W.slice().sort((a, b) => a.word.localeCompare(b.word)).map(w => ({
  id: w.id, word: w.word, phonetic: w.phonetic, pos: w.pos, senses: w.senses, nuance: w.nuance,
  examples: (w.examples || []).slice(0, 2), collocations: (w.collocations || []).slice(0, 3),
  confusables: (w.confusables || []).slice(0, 3), family: (w.family || []).slice(0, 4),
  synonyms: (w.synonyms || []).slice(0, 3), antonyms: (w.antonyms || []).slice(0, 2),
  mnemonic: w.mnemonic, exam: w.exam, tags: w.tags,
  writing: (w.writing || []).map(x => ({ promptId: x.promptId, use: x.use, sentence: x.sentence, note: x.note })),
  writingPatterns: (w.writingPatterns || []).slice(0, 2), source: w.source
}));

const THEME_LABEL = {
  society: '社会', tech: '科技', education: '教育', culture: '文化',
  environment: '环境', health: '健康', career: '职业', growth: '成长'
};
const wordMap = Object.fromEntries(words.map(w => [w.word.toLowerCase(), w]));
const advancedWords = (V.advanced || []).filter(v => !wordMap[String(v.word).toLowerCase()]).map(v => ({
  word: v.word, pos: v.pos || '', cn: v.cn, note: v.note || '',
  themeLabel: THEME_LABEL[v.theme] || '写作',
  example: v.example || '', exampleCn: v.exampleCn || ''
}));

const libraryThemes = (L.themes || []).map(t => ({
  id: t.id, title: t.title, en: t.en, thesis: t.thesis,
  angles: (t.promptAngles || []).map(a => {
    const p = a.promptId ? promptById[a.promptId] : null;
    return {
      label: p ? p.yearLabel : (a.label || '主题练习'),
      angle: a.angle,
      prompt: p ? p.promptCn : ''
    };
  }),
  sentences: (t.sentences || []).map(s => ({ use: s.use, en: s.en, cn: s.cn })),
  pee: t.pee || null,
  outline: t.outline || [],
  words: (t.wordIds || []).map(id => {
    const w = words.find(x => x.id === id);
    return w ? { word: w.word, cn: w.senses[0]?.cn || '' } : null;
  }).filter(Boolean)
}));

const quoteSeen = new Set();
const quotes = [];
[...(X.quotes || []), ...(N.proverbs || [])].forEach(q => {
  const key = String(q.en || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  if (!key || quoteSeen.has(key)) return;
  quoteSeen.add(key);
  quotes.push({
    en: q.en, cn: q.cn, source: q.source || '常被引用', use: q.use || '',
    tag: q.tag || '', confidence: q.confidence || '', kind: q.kind || '名言',
    note: q.note || ''
  });
});

const typeSection = sectionById('teacher-types');
const taskTypes = typeSection ? (typeSection.blocks.find(b => b.type === 'taskTypes')?.items || []) : [];
const typeMaterials = typeSection ? (typeSection.blocks.find(b => b.type === 'typeMaterials')?.items || []) : [];
const errorsSection = sectionById('errors');
const errors = errorsSection ? (errorsSection.blocks.find(b => b.type === 'compare')?.items || []) : [];
const upgradeSection = sectionById('sentence-upgrade');

// 高频词随身册：词表原释义 + 叠加层复核释义与原创例句 + 站内真题语料词频
const FULL_ROWS = ctx.window.CET6_FULL_WORDS || [];
const FULL_OVERLAY = ctx.window.CET6_FULL_OVERLAY || {};
const FULL_EXAM = ctx.window.CET6_FULL_EXAM || {};
const highWords = FULL_ROWS
  .filter(row => row[3] === 'high')
  .map(([word, pos, cn]) => {
    const ov = FULL_OVERLAY[word.toLowerCase()];
    const gloss = ov && ov[0] ? ov[0] : cn;
    return {
      word,
      pos,
      gloss,
      ex: ov && ov[1] ? ov[1] : '',
      excn: ov && ov[2] ? ov[2] : '',
      exam: FULL_EXAM[word] || 0
    };
  })
  .sort((a, b) => a.word.localeCompare(b.word));

const CET_TIER = ctx.window.CET6_CET_TIER || {};
const CET_FREQ = ctx.window.CET6_CET_FREQ || {};
const CET_LEVEL = ctx.window.CET6_CET_LEVEL || {};
if (Object.keys(CET_LEVEL).length < 3000) {
  console.error('!! 四六级归属层没加载（只有 ' + Object.keys(CET_LEVEL).length + ' 条），★ 标记会整册失效');
  process.exit(1);
}
const CET_META = ctx.window.CET6_CET_FREQ_META || {};
const LI = ctx.window.CET6_LISTENING || { pairs: [], signals: [], moves: [], howto: [] };
const UE = ctx.window.CET6_USAGE_ESSAY || { groups: [], upgrades: [] };
const WU = ctx.window.CET6_WORD_UPGRADES || { meta: {}, items: {} };
const LEX = ctx.window.CET6_LISTENING_EXAM || { meta: {}, passages: [] };
const LA = ctx.window.CET6_LISTENING_AUDIO || { passages: [] };
const TC = ctx.window.CET6_TRANSLATION_CORE || { coreCn: [], terms: [], phrases: [] };
const TA = ctx.window.CET6_TRANSLATION_ANNOTATED || { models: [] };
const blocksOf = id => { const s = sectionById(id); return s ? (s.blocks || []) : []; };
const TIER_ONE = { hot: '频考', often: '常考' };
const examCore = FULL_ROWS
  .filter(row => ['hot', 'often'].indexOf(CET_TIER[String(row[0]).toLowerCase()]) >= 0)
  .map(([word, pos, cn]) => {
    const key = String(word).toLowerCase();
    const ov = FULL_OVERLAY[key];
    const fr = CET_FREQ[key] || [0, 0, 0];
    return {
      word, pos,
      gloss: ov && ov[0] ? ov[0] : cn,
      ex: ov && ov[1] ? ov[1] : '',
      excn: ov && ov[2] ? ov[2] : '',
      exam: FULL_EXAM[word] || 0,
      tier: CET_TIER[key],
      lvl: CET_LEVEL[key] || '',
      count: fr[0], sets: fr[1],
      badge: TIER_ONE[CET_TIER[key]] + ' · ' + fr[0] + ' 次 / ' + fr[1] + ' 套' + (CET_LEVEL[key] === 'c6' ? ' ★' : '')
    };
  })
  // 先档、同档内先六级新增、再按覆盖套数与次数从高到低——和站内每日记忆的同一条优先序
  .sort((a, b) => {
    if (a.tier !== b.tier) return a.tier === 'hot' ? -1 : 1;
    const la = a.lvl === 'c6' ? 0 : 1, lb = b.lvl === 'c6' ? 0 : 1;
    if (la !== lb) return la - lb;
    return b.sets - a.sets || b.count - a.count;
  });

const data = {
  words,
  advancedWords,
  phraseGroups: P.groups || [],
  synonymGroups: V.synonymGroups || [],
  confusables: V.confusables || [],
  essay: {
    meta: E.meta,
    prompts,
    frameworks: X.frameworks || [],
    pee: X.pee || null,
    phrases: E.phrases || [],
    patterns: (N.patterns || []).map(p => ({ ...p, en: String(p.en || "").replace(/\{\{.+?\}\}/g, "____") })),
    connectors: N.connectors || [],
    paragraphs: N.paragraphs || [],
    noteCorrections: N.corrections || [],
    corrections: C.corrections || [],
    hooks: C.hooks || [],
    transitions: C.transitions || [],
    letters: N.letters || null,
    models,
    quotes,
    figures: X.figures || [],
    libraryThemes,
    taskTypes,
    typeMaterials,
    /* 册子印出去就不改了，周次只能用相对说法，不能印某一场的日历区间 */
    roadmap: (C.roadmap || []).map((r) => ({ ...r, date: REL_WEEK[r.phase] || r.date })),
    swaps: X.swaps || [],
    errors,
    sentenceUpgrade: upgradeSection ? upgradeSection.blocks : [],
    teacherCorrections: C.corrections || []
  },
  translation: {
    meta: T.meta, topics: T.topics || [], classics: T.classics || [], terms: T.terms || [],
    expressions: T.expressions || [], passages: T.passages || [], errors: T.errors || []
  },
  highWords,
  examCore,
  /* 作文翻译专项：意图表达 + 90 组精讲替换 + 709 词全量升级表 */
  usageEssay: { meta: UE.meta || {}, groups: UE.groups || [], upgrades: UE.upgrades || [] },
  wordUpgrades: { meta: WU.meta || {}, items: WU.items || {} },
  upgradeScope: FULL_ROWS
    .filter(row => row[3] === 'high' || row[3] === 'mid')
    .map(([word, pos, cn, band]) => ({ word, pos, cn, band })),
  cetMeta: CET_META,
  /* 分板块复习手册的源料：听力整套此前没有任何离线册，这里第一次导出 */
  listening: {
    meta: LI.meta || {},
    pairs: LI.pairs || [],
    signals: LI.signals || [],
    moves: LI.moves || [],
    howto: LI.howto || [],
    examMeta: LEX.meta || {},
    examPassages: (LEX.passages || []).map(p => ({
      id: p.id, section: p.section, title: p.title, scene: p.scene || '',
      speakers: p.speakers || 0, lines: (p.lines || []).length, questions: (p.questions || []).length
    })),
    audio: (LA.passages || []).map(p => ({
      id: p.id, words: p.words, seconds: p.seconds, wpm: p.wpm, clips: (p.clips || []).length
    }))
  },
  translationCore: TC,
  translationModels: TA.models || [],
  essaySelfCheck: C.selfCheck || {},
  essayBlocks: { scoring: blocksOf('scoring'), plan: blocksOf('plan'), roadmap: blocksOf('roadmap') },
  generatedAt: new Date().toISOString()
};

fs.writeFileSync(path.join('printables', 'data.json'), JSON.stringify(data, null, 2), 'utf8');
console.log(
  'words', words.length,
  'advanced', advancedWords.length,
  'phrases', data.phraseGroups.reduce((n, g) => n + (g.items || []).length, 0),
  'patterns', data.essay.patterns.length,
  'connectors', data.essay.connectors.length,
  'quotes', quotes.length,
  'models', models.length,
  'examCore', examCore.length,
  'themes', libraryThemes.length,
  'terms', data.translation.terms.length,
  'classics', data.translation.classics.length,
  'expressions', data.translation.expressions.length,
  'passages', data.translation.passages.length,
  'highWords', highWords.length,
  'withExample', highWords.filter(w => w.ex).length,
  'examCoreWithExample', examCore.filter(w => w.ex).length,
  'usageIntents', UE.groups.reduce((n, g) => n + (g.items || []).length, 0),
  'usageUpgrades', UE.upgrades.length,
  'wordUpgrades', Object.keys(WU.items).length,
  'upgradeScope', data.upgradeScope.length
);

// 随身册不留空条目：真题常考每个词都必须带原创例句，否则不出片
const coreNoExample = examCore.filter(w => !w.ex || !w.excn).map(w => w.word);
if (coreNoExample.length) {
  console.error('!! 真题常考缺例句 ' + coreNoExample.length + ' 个：' + coreNoExample.slice(0, 12).join(' '));
  process.exit(1);
}
