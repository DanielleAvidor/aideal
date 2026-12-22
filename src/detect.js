// AIdeal task detection: three layers, all on this computer.
// 1. Word lists and structure (classifier.js) decide the clear cases.
// 2. When they are unsure, the example-based model (examples.js) compares the message with labeled examples.
// 3. When Chrome's built-in model is available, content.js asks it too (see background.js) and its answer replaces layer 2.
(function (root) {

  // Results from the word lists that are only a default, not a real signal.
  const UNSURE_SIGNALS = ['short, no other signal', 'long, no signal', 'only a noun points to the type'];
  // Minimum probability for the example-based model; below it the badge shows "?". Chosen by 5-fold
  // cross-validation on the training data (tools/train.js), not on the held-out sets.
  const EXAMPLES_MIN = 0.3;

  const STRUCTURE = ['code block', 'error message', 'inline code'];
  function wordsAreSure(k) {
    if (k.type === 'unclear') return k.signals.includes('needs context');
    // "Code wins" on words alone ("python or javascript, which is better") is a guess, not a fact.
    if (k.signals.includes('mixed: code wins') && !k.signals.some((s) => STRUCTURE.includes(s))) return false;
    return !k.signals.some((s) => UNSURE_SIGNALS.includes(s));
  }

  // -> { type, confidence, source: 'words' | 'examples' | 'none', keys, askModel }
  function detect(text) {
    const A = root.AIdeal;
    const k = A.classify(text);
    if (wordsAreSure(k)) return { type: k.type, confidence: k.confidence, source: 'words', keys: k.keys, signals: k.signals, askModel: false };
    const e = A.examplesClassify ? A.examplesClassify(text) : null;
    if (e && e.prob >= EXAMPLES_MIN) {
      return { type: e.type, confidence: e.prob, source: 'examples', keys: [], signals: k.signals.concat('examples'), askModel: true };
    }
    return { type: 'unclear', confidence: e ? e.prob : 0, source: 'none', keys: k.keys, signals: k.signals, askModel: true };
  }

  const api = { detect, EXAMPLES_MIN, wordsAreSure };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
