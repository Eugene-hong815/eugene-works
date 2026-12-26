/* 合并增强数据到词库 */
(function () {
  const extra = window.CET6_WORD_EXTRA || {};
  (window.CET6_WORDS || []).forEach((w) => {
    const x = extra[w.id];
    if (!x) return;
    if (x.synonyms) w.synonyms = x.synonyms.map(([word, pos, cn, note]) => ({ word, pos, cn, note }));
    if (x.antonyms) w.antonyms = x.antonyms.map(([word, pos, cn, note]) => ({ word, pos, cn, note }));
    if (x.derivatives) {
      w.family = w.family || [];
      const seen = new Set(w.family.map((f) => String(f.word).toLowerCase()));
      x.derivatives.forEach(([word, pos, cn]) => {
        const key = String(word).toLowerCase();
        if (!seen.has(key)) { w.family.push({ word, pos, cn }); seen.add(key); }
      });
    }
    if (x.examples) w.examples = [...(w.examples || []), ...x.examples];
    if (x.writingPatterns) w.writingPatterns = x.writingPatterns;
    if (x.confusables) {
      w.confusables = w.confusables || [];
      const seen = new Set(w.confusables.map((c) => String(c.word).toLowerCase()));
      x.confusables.forEach((c) => {
        const key = String(c.word).toLowerCase();
        if (!seen.has(key)) { w.confusables.push(c); seen.add(key); }
      });
    }
  });
})();
