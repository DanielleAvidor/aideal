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
    // Also asks to keep it short or simple ("in 3 sentences", "בפשטות", "משהו חם ולא ארוך"): the 10-agent test of
    // 22 Dec found these sent to deep thinking because the example model saw a long-looking request.
    light: rx('\\bfix (the )?(typos?|spelling|grammar)\\b|\\btypos? only\\b|\\bspell ?check\\b|\\btl;?dr\\b|\\btranslate\\b|\\bin (one|two|three|\\d) (lines?|sentences?)\\b|\\bone[- ]line(r)?\\b|\\bregex\\b|\\bformula\\b|\\bvlookup\\b|\\bcaption\\b|\\bsubject lines?\\b|\\btitle for\\b|\\bshort(er|en)?\\b|\\bbrief(ly)?\\b|\\bin simple terms\\b|\\bsimply\\b|\\breword\\b|\\brephrase\\b|\\brewrite (this|it|the) (sentence|paragraph|line|message|email)\\b|\\bsound (more|less)\\b|\\bsynonym\\b',
      he('תקן שגיאות|תקני שגיאות|תתקן שגיאות|תתקני שגיאות|שגיאות כתיב|תרגם|תרגמי|תתרגם|תתרגמי|במשפט אחד|בשורה אחת|בכמה משפטים|נוסחה|נוסחת|קצר|קצרה|קצרים|לא ארוך|בקצרה|בפשטות|תקצר|תקצרי|נרדפת|כיתוב|כותרת')),
    // Summaries that need structure, not just shortening.
    structured: rx('\\bby (topic|theme|owner|date)\\b|\\baction items\\b|\\bdecisions\\b', he('לפי נושאים|לפי נושא|לפי אחראי|לפי תאריך|משימות|החלטות|בטבלה')),
  };
  const QUESTION_WORDS = new RegExp(he('איך|מה|איזה|איזו|האם|למה|כמה', '[וש]?'), 'g');

  // A date (2026-12-01, 22/12) is one number, not three: "WHERE DATE(created_at) = '2026-12-01'" is no word problem.
  function numbersIn(s) { return (s.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b/g, ' 1 ').match(/\d[\d,.]*%?/g) || []).length; }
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
  const MODEL_HARD = 0.35, MODEL_SIMPLE = 0.4, MODEL_SIMPLE_ALONE = 0.65, MODEL_VETO = 0.6, MODEL_HARD_ALONE = 0.54, MODEL_CAP_UP = 0.6, MODEL_CAP_MEDIUM = 0.7;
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
    // ...and only when it asks for one thing: "big idea, slogan, 3 posts and a script" is not a light job.
    // ...and never with strict conditions ("the legal meaning must stay exactly the same", "it HAS to rhyme").
    const strict = /\bexactly\b|\bmust\b|\bhas to\b|\bdo not\b|\bdon't change\b|\blegal(ly)?\b|\bkeep the (same|meaning|syllables)\b|\bkeep (the|my|his|her|their) (voice|tone|slang|meaning)\b|\bclauses?\b|\brider\b|\bcontract\b|\bbrief\b|סעיף|חוזה|בריף|בדיוק|חייב|חייבת|משפטי(ת)?(?=$|[\s,.;:!?])|אסור|לשמור על/i.test(req);
    // Creative copy (slogans, names, witty lines) is the product itself for many users, not a light job.
    const creative = /\b(slogans?|taglines?|witty|brand names?|naming)\b|סלוגן|שנון|שנונה|שם למותג|שמות למותג|קריאייטיב/i.test(req);
    const light = !strict && !creative && hard === 0 && ((reqLen <= 160 && parts <= 1) || RULES.light.test(req.slice(0, 40))) && has('light');
    // A one-line question that asks to make nothing, with no sign of a hard task: a quick question.
    const QUICK_START = /^\s*(what|who|when|where|which|how|is|are|does|do|did|can|should|what's|how's|מה|מי|מתי|איפה|איך|כמה|האם|איזה|איזו)(\s|$)/i;
    const pasted = t.length - reqLen > 300;
    const quick = reqLen <= (type === 'code' ? 65 : 90) && !pasted && !t.includes('\n') && hard === 0 && nums < 3
      && (type === 'code' || QUICK_START.test(req) || /\?\s*\S{0,12}\s*$/.test(req))
      && !/\b(write|draft|create|build|design|plan|generate|prepare)\b|(^|\s)ו?(תכתוב|תכתבי|תבנה|תבני|תכין|תכיני|תתכנן|תתכנני)(\s|$)/i.test(req)
      // Asking why, what would happen, or which fits me is reasoning, not a quick fact.
      && !/\bworth\b|שווה ל|\bunder (the )?(gdpr|ccpa|hipaa|law|act|section|article)\b|לפי (חוק|תיקון|סעיף|תקנות|פקודת)|^\s*(if|suppose|אם|נניח)\s|\bexplain (how|why)\b|תסביר איך|תסביר למה|\? ?תסביר|\bwhy\b|\bwhat would happen\b|\bany idea\b|\bfor me\b|\bshould i\b|(^|\s)ו?למה(\s|$)|מתאים לי|כדאי לי|עדיף לי/i.test(req);
    if (quick) why.push('quick question');

    let level;
    if (type === 'short') level = hard >= 2 ? 'medium' : 'simple';
    else if (type === 'summary') level = has('judge') ? 'hard' : t.length > 6000 || has('structured') ? 'medium' : 'simple';
    else if (light || quick) level = hard >= 2 ? 'medium' : 'simple';
    else level = hard >= 2 ? 'hard' : 'medium';
    // Rule levels the model may raise by one step only, and only when it is fairly sure.
    // A summary with a question about it ("what do they actually want from me, anything to worry about?") is not capped.
    const capped = level === 'simple' && (light || quick || type === 'short' || (type === 'summary' && reqLen <= 60 && !req.includes('?')));

    const p = modelProbs(t);
    let clear = level === 'hard';
    if (p && capped) {
      // A light job, a quick question or a plain summary: the model may make it medium, never hard. Round 21 (10-agent
      // test): "10 subject lines", "תסביר לי בפשטות" and "git: undo last commit" went to deep thinking.
      if ((p[2] >= MODEL_CAP_UP || p[1] >= MODEL_CAP_MEDIUM) && p[0] < MODEL_SIMPLE) level = 'medium';
      // A summary is short only in the request; the material can make it hard ("into the 3-4 real underlying issues").
      if (!light && !quick && type === 'summary' && p[2] >= 0.65) level = 'hard';
      return { level, why, points: hard, probs: p, clear: false };
    }
    if (p) {
      const ruleLevel = level;
      const ruleHard = ruleLevel === 'hard' && p[0] < MODEL_VETO;
      // With no sign of a hard task in the rules, the model alone needs more confidence (0.35 -> 0.45): at 0.35 a
      // birthday greeting, a WhatsApp question and a parents' email went to deep thinking (10-agent test, 22 Dec).
      const modelHard = hard === 0 ? MODEL_HARD_ALONE : MODEL_HARD;
      if (ruleHard || p[2] >= modelHard) level = 'hard';
      else if ((ruleLevel === 'simple' && p[0] >= MODEL_SIMPLE) || p[0] >= MODEL_SIMPLE_ALONE) level = 'simple';
      else level = 'medium';
      if (level === 'hard' && ruleLevel !== 'hard') why.unshift('like hard examples');
      const top = p[2] >= p[0] && p[2] >= p[1];
      clear = level === 'hard' && ((ruleHard && p[2] >= CLEAR_RULE) || (p[2] >= CLEAR_MODEL && top));
    }
    return { level, why, points: hard, probs: p, clear };
  }

  // A medium task with no sign of a hard one: at most one rule point and the model not leaning hard. Balance may
  // suggest stepping down from deep thinking for it (decision.js soft).
  // Analysis needs a cleaner bill: no rule point at all and the model further from hard (a logic puzzle at 0.32 is hard).
  const softMedium = (d, type) => !!d && d.level === 'medium' && (type === 'analysis'
    ? d.points === 0 && (!d.probs || d.probs[2] < 0.3)
    : d.points <= 1 && (!d.probs || d.probs[2] < 0.5));

  const api = { difficultyOf, softMedium, difficultyRequest: request, difficultyModelInput: modelInput };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
