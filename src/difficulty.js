// AIdeal task difficulty: simple | medium | hard, from fixed rules, so the same message always gets the same answer.
// difficultyOf(text, type) -> { level, why, points } ; level is null for "unclear" messages.
// The decision table still chooses the model; difficulty only moves the level up or down within it (decision.js).
(function (root) {
  // Hebrew has no \b in JavaScript: a Hebrew word starts after the start, a space or punctuation,
  // optionally with the one-letter prefixes ו ה ב ל ש, and ends before a space, punctuation or the end.
  const S = '(?:^|[\\s,.;:!?()"\'״־-])';
  const E = '(?=$|[\\s,.;:!?()"\'״־-])';
  const he = (words, prefix = '[והבלש]?') => `${S}${prefix}(?:${words})${E}`;
  const rx = (en, hebrew) => new RegExp([en, hebrew].filter(Boolean).join('|'), 'i');

  // The request is what the user typed, not what they pasted (request.js).
  const typedRequest = (root.AIdeal && root.AIdeal.typedRequest) || require('./request.js').typedRequest;
  function request(text) {
    return typedRequest(text, 300).request;
  }

  const RULES = {
    // Explicit asks for reasoning.
    reasoning: rx('step by step|\\bexplain (why|how you)\\b|\\byour reasoning\\b|\\bwalk me through\\b|\\bthink (it )?through\\b|\\bshow (your|the) (work|math|reasoning)\\b|\\bprove\\b|\\bhypothes[ie]s\\b',
      he('שלב אחר שלב|תסביר(?:י)? (?:למה|איך)|תנמק|תנמקי|תוכיח|תוכיחי|הוכח|השערות')),
    // Choosing between options.
    decision: rx('\\b(or|vs\\.?|versus)\\b[^?]*\\b(worth|should|better|best|pick|choose|instead)\\b|\\b(worth|should|better|best|pick|choose)\\b[^?]*\\b(or|vs\\.?|versus)\\b',
      `(?:עדיף|כדאי|שווה לי|לבחור)[^?]*${S}או${E}|${S}או${E}[^?]*(?:עדיף|כדאי|שווה לי)`),
    // "If X happens, what then?": reasoning about a scenario.
    scenario: rx('^\\s*(if|what (would|will) happen if|suppose)\\b', '^\\s*(?:אם|מה יקרה אם|נניח ש?)\\s'),
    explain: rx('\\bexplain\\b', he('תסביר|תסבירי')),
    compare: rx('\\bcompare\\b|\\bwhich one (to|should|would)\\b', he('השווה|תשווה|תשווי|השוואה', '[וה]?')),
    // Weighing options under conditions.
    tradeoffs: rx('\\btrade-?offs?\\b|\\bpros and cons\\b|\\bweigh(ing)?\\b|\\btake into account\\b|\\bgiven (that|my|our)\\b|\\bor should (i|we)\\b',
      he('יתרונות וחסרונות|לשקול|בהתחשב|בהינתן|או שאני|או שאנחנו')),
    // Designing something with parts (counted only for code and analysis, or with a design verb).
    design: rx('\\bdesign\\b|\\barchitecture\\b|\\bstrategy\\b|\\bpricing\\b|\\bschema\\b|\\bbusiness plan\\b|\\bgo-to-market\\b|\\broadmap\\b',
      he('ארכיטקטורה|אסטרטגיה|תמחור|תוכנית עסקית|לתכנן מערכת')),
    designVerb: rx('\\b(design|plan|build|create|define|come up with) (a|an|the|our|my)\\b', he('תבנה|תבני|תתכנן|תתכנני|תגדיר|תגדירי')),
    // Problems that appear only sometimes: the hard kind of bug.
    elusive: rx('\\bonly (when|for|on|after)\\b|\\bsometimes\\b|\\brandomly\\b|\\bintermittent(ly)?\\b|\\brace condition\\b|\\bat the same time\\b|\\bone day off\\b|\\bworks locally but\\b|\\b\\d+ (in|out of) \\d+\\b',
      he('רק כש|רק כאשר|רק אחרי|לפעמים|באותו זמן|בו זמנית|יום אחד אחורה|יום אחד קדימה', '')),
    // Finding causes or patterns in data.
    causes: rx("\\bwhy (did|do|does|is|are|might)\\b|\\bwhat (caused|explains)\\b|\\bwhere (are we|do we) los|\\bpatterns?\\b|what's going on",
      he('מה גרם|איפה אנחנו מפסידים|איפה מפסידים|למה ירד|למה ירדו|למה עלה|למה עלו')),
    // Checking or judging work, not just shortening it.
    judge: rx("\\bcritique\\b|\\bevaluate\\b|\\bassess\\b|\\bwhat('s| is) (wrong|missing|weak)\\b|\\bweak points\\b|\\bflaws?\\b|\\bis (it|this) (a )?(good|fair|valid)\\b",
      he('ביקורת|תעריך|תעריכי|מה חסר|מה לא בסדר|נקודות חלשות|הוגן')),
    // Light jobs that stay light even with a long paste, when the request itself is short.
    light: rx('\\bfix (the )?(typos?|spelling|grammar)\\b|\\btypos? only\\b|\\bspell ?check\\b|\\btl;?dr\\b|\\btranslate\\b|\\bin one (line|sentence)\\b|\\bone-liner\\b|\\bregex\\b|\\bformula\\b|\\bvlookup\\b|\\bcaption\\b|\\bslogan\\b|\\bsubject lines?\\b|\\btitle for\\b',
      he('תקן שגיאות|תקני שגיאות|תתקן שגיאות|תתקני שגיאות|שגיאות כתיב|תרגם|תרגמי|תתרגם|תתרגמי|במשפט אחד|בשורה אחת|נוסחה|נוסחת|סלוגן|כיתוב|כותרת')),
    // Summaries that need structure, not just shortening.
    structured: rx('\\bby (topic|theme|owner|date)\\b|\\baction items\\b|\\bdecisions\\b', he('לפי נושאים|לפי נושא|לפי אחראי|לפי תאריך|משימות|החלטות|בטבלה')),
  };
  const QUESTION_WORDS = new RegExp(he('איך|מה|איזה|איזו|האם|למה|כמה', '[וש]?'), 'g');

  function numbersIn(s) { return (s.match(/\d[\d,.]*%?/g) || []).length; }
  const dataRows = (t) => t.slice(0, 20000).split('\n').filter((l) => l.length < 200 && (l.match(/[,\t|]/g) || []).length >= 2).length;

  // The difficulty model (tools/train-difficulty.js): the same character and word patterns as the example model,
  // trained on about 700 messages labeled simple / medium / hard. Weights in src/difficulty-model.js.
  let DW = null, DS = 1, DB = null;
  // The model sees only what the user typed, plus a word that says whether something was pasted after it,
  // never the pasted text itself (its words say nothing about how hard the request is).
  const CODE_LIKE = /[;{}]\s*$|^\s*(def|function|class|import|return|const|let|var|for|if|while)\b|=>/;
  function modelInput(text) {
    const t = text.length > 20000 ? text.slice(0, 20000) : text;
    const req = request(t);
    if (t.length - req.length <= 300) return req;
    const codeLines = t.split('\n').filter((l) => CODE_LIKE.test(l)).length;
    return req + (codeLines >= 3 ? ' pastedcode' : ' pastedtext');
  }
  function modelProbs(text) {
    const A = root.AIdeal || {};
    if (!DW && A.DIFFICULTY_MODEL) {
      const m = A.DIFFICULTY_MODEL;
      const bytes = typeof atob === 'function' ? Uint8Array.from(atob(m.w), (c) => c.charCodeAt(0)) : Uint8Array.from(Buffer.from(m.w, 'base64'));
      DW = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length); DS = m.scale; DB = m.b;
    }
    if (!DW || !A.examplesVector) return null;
    const z = DB.slice();
    for (const [i, x] of A.examplesVector(modelInput(text))) for (let c = 0; c < 3; c++) z[c] += DW[i * 3 + c] * DS * x;
    const mx = Math.max(...z);
    const e = z.map((x) => Math.exp(x - mx));
    const sum = e.reduce((a, x) => a + x, 0);
    return e.map((x) => x / sum); // [simple, medium, hard]
  }
  // How the rules and the model are combined, chosen by 5-fold cross-validation on the training data, with similar
  // messages kept in one fold and a cost table where a hard task called simple costs most: hard if either says so
  // (unless the model is confident it's simple), simple only when both lean that way or the model is sure.
  const MODEL_HARD = 0.35, MODEL_SIMPLE = 0.4, MODEL_SIMPLE_ALONE = 0.65, MODEL_VETO = 0.6;
  // "Clearly hard", which savings mode needs before it spends deep thinking: the rules say hard and the model agrees
  // a little, or the model alone is confident and hard is its top answer. Chosen on the same cross-validation
  // (tools/clear-hard-cv.js): medium and simple tasks sent to deep thinking 64 -> 26, and 110 of 182 hard tasks stay there.
  const CLEAR_RULE = 0.3, CLEAR_MODEL = 0.5;

  function difficultyOf(text, type) {
    const t = (text || '').trim();
    if (!t || !type || type === 'unclear') return { level: null, why: [], points: 0 };
    const req = request(t);
    const why = [];
    const has = (k) => { const ok = RULES[k].test(req); if (ok) why.push(k); return ok; };
    const reqLen = req.length;
    const nums = numbersIn(req);
    // Separate requirements: commas, semicolons and lines of the request.
    const parts = (req.match(/[,;\n]/g) || []).length;
    const asks = (req.match(/\?|\b(how|what|which|should|why)\b/gi) || []).length + (req.match(QUESTION_WORDS) || []).length;

    // Signs of a hard task.
    let hard = 0;
    if (has('reasoning')) hard += 2;
    if ((type === 'code' || type === 'analysis' || RULES.designVerb.test(req)) && has('design')) hard += 2;
    if (type === 'code' && has('elusive')) hard += 2;
    if (has('judge')) hard += 1;
    if (has('tradeoffs')) hard += 1;
    if (type === 'analysis') {
      if (has('decision')) hard += 1;
      if (has('scenario')) hard += 1;
      if (has('explain')) hard += 1;
      if (has('compare')) hard += 1;
      if (has('causes')) hard += 1;
      if (/\bconsider(ing)?\b/i.test(req) || new RegExp(he('לקחת בחשבון|תיקח בחשבון|תקחי בחשבון')).test(req)) { hard += 1; why.push('conditions'); }
      if (dataRows(t) >= 3) { hard += 1; why.push('data'); }
    }
    // A word problem: several numbers and a question.
    if (nums >= 3 && asks >= 1) { hard += 1; why.push('numbers'); }
    // A long request with many parts: a real-life decision or a document with many rules.
    if (reqLen > 220 && parts >= 5) { hard += 1; why.push('many parts'); }
    if (reqLen > 400) { hard += 1; why.push('long request'); }

    // A light job counts only when the request is short or opens with it ("translate this contract and flag unfair
    // clauses" is not light).
    const light = (reqLen <= 120 || RULES.light.test(req.slice(0, 40))) && has('light');

    let level;
    if (type === 'short') level = hard >= 2 ? 'medium' : 'simple';
    else if (type === 'summary') level = has('judge') ? 'hard' : t.length > 6000 || has('structured') ? 'medium' : 'simple';
    else if (light) level = hard >= 2 ? 'medium' : 'simple';
    else level = hard >= 2 ? 'hard' : 'medium';

    const p = modelProbs(t);
    let clear = level === 'hard';
    if (p) {
      const ruleLevel = level;
      const ruleHard = ruleLevel === 'hard' && p[0] < MODEL_VETO;
      if (ruleHard || p[2] >= MODEL_HARD) level = 'hard';
      else if ((ruleLevel === 'simple' && p[0] >= MODEL_SIMPLE) || p[0] >= MODEL_SIMPLE_ALONE) level = 'simple';
      else level = 'medium';
      if (level === 'hard' && ruleLevel !== 'hard') why.unshift('like hard examples');
      const top = p[2] >= p[0] && p[2] >= p[1];
      clear = level === 'hard' && ((ruleHard && p[2] >= CLEAR_RULE) || (p[2] >= CLEAR_MODEL && top));
    }
    return { level, why, points: hard, probs: p, clear };
  }

  const api = { difficultyOf, difficultyRequest: request, difficultyModelInput: modelInput };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
