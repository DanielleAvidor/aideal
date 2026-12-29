// AIdeal task-type classifier (PRD section 7). Runs locally; never stores or sends text.
// classify(text) -> { type, confidence, scores, signals }
// type: short | summary | writing | code | analysis | unclear
(function (root) {
  const TYPES = ['code', 'analysis', 'writing', 'summary'];
  // Higher minimum level first: used to break ties (PRD edge case "mixed task").
  const PRECEDENCE = ['code', 'analysis', 'writing', 'summary'];

  // The word lists exactly as the PRD table states them (baseline for the evaluation).
  const PRD_WORDS = {
    code: { he: ['באג', 'קוד'], en: ['function', 'def', 'import', 'debug'] },
    summary: { he: ['תסכם', 'סכם'], en: ['summarize', 'tl;dr'] },
    writing: { he: ['תכתוב', 'נסח', 'מייל', 'מכתב', 'פוסט'], en: ['write', 'draft', 'rewrite'] },
    analysis: { he: ['נתח', 'השווה', 'תכנן', 'הוכח'], en: ['analyze', 'compare', 'plan'] },
  };

  // Version 1 lists: the PRD words plus common everyday vocabulary for each type.
  const V1_WORDS = {
    code: {
      he: ['באג', 'קוד', 'סקריפט', 'פונקציה', 'שגיאה', 'פייתון', 'אקסל', 'נוסחה', 'נוסחת', 'שאילתה', 'מתכנת', 'לתכנת',
        'תכנות', 'גיט', 'מסד נתונים', 'טרמינל', 'שרת', 'גיליון', 'פונקציה',
        // Building a site or an app is a coding task, even when it is asked for in everyday words.
        'לבנות אתר', 'נבנה אתר', 'תבנה אתר', 'תבני אתר', 'בניית אתר', 'דף נחיתה', 'לבנות אפליקציה', 'נבנה אפליקציה', 'תבנה אפליקציה', 'תבני אפליקציה',
        // Developer words written in Hebrew letters (round 22: "תעשה לי קוורי" was a summary, "רג'קס" writing).
        'דיבאג', 'לדבג', 'אררור', 'ארור', 'ריפקטור', 'קוורי', 'קווארי', "רג'קס", 'רגקס', 'רג׳קס', 'פול ריקווסט', 'קומפוננטה', 'פנדס',
        'דאטה פריים', 'גוגל שיטס', 'בשיטס', 'תהליכי זומבי', 'נוסחה בשיטס', 'פלקסבוקס', 'טיילווינד', 'אלגוריתם', 'סיבוכיות', 'מערכת מבוזרת', 'אלגוריתם קונצנזוס', 'ריגקס', 'רג׳קס', "רג'קס", "ג'ייסון", 'ג׳ייסון', 'דאטאבייס', 'דטאבייס', 'אנדפוינט', 'דוקר', 'קוברנטיס', 'ריאקט', 'מתקמפל', 'קומפילציה', 'טסטים', "ג'אווהסקריפט", 'ג׳אווהסקריפט', 'בפייתון', 'אס קיו אל', 'אייפיאיי', 'פרונטאנד', 'בקאנד'],
      en: ['function', 'def', 'import', 'debug', 'bug', 'code', 'script', 'refactor', 'regex', 'sql', 'query', 'compile',
        'python', 'javascript', 'typescript', 'java', 'reactjs', 'react component', 'react hook', 'html', 'css', 'api endpoint', 'stack trace', 'excel formula',
        // Everyday developer tools and terms.
        'npm', 'pip', 'git', 'docker', 'div', 'terminal', 'command line', 'compiler', 'database', 'localhost', 'json', 'api', 'async',
        'node.js', 'syntax', 'repo', 'deploy', 'bash', 'shell', 'one-liner', 'vlookup', 'xlookup', 'pivot table', 'spreadsheet', 'react',
        'build a website', 'build a site', 'build me a website', 'landing page', 'web app', 'build an app', 'postgres', 'postgresql', 'mysql',
        // Frameworks, runtime errors and spreadsheet functions people name without writing code (agents set, 23 Dec).
        'tailwind', 'next.js', 'nextjs', 'express server', 'useeffect', 'usestate', 'flexbox', 'cannot read properties', 'undefined is not',
        'memory leak', 'oom', 'segfault', 'null pointer', 'unit test', 'flaky test', 'ci pipeline', 'github actions', 'kubernetes', 'nginx', 'webpack', 'vite',
        'google sheets', 'sumifs', 'countif', 'index match', 'arrayformula', 'lambda function', 'cron job', 'zombie process',
        // Systems and algorithm tasks asked with "write" or "design" (30-agent test, 23 Dec: read as writing).
        'in go', 'ב-go', 'golang', 'in rust', 'in c++', 'redis', 'raft consensus', 'paxos', 'distributed lock', 'leader election', 'log replication', 'race condition',
        'thread-safe', 'thread safety', 'property-based test', 'algorithm', 'time complexity'],
      // Developer words as Israelis write them in Hebrew letters (round 22).
    },
    summary: {
      he: ['תסכם', 'תסכמי', 'תסכמו', 'סכמו', 'סכם', 'סכמי', 'סיכום', 'תקציר', 'העיקר', 'עיקרי', 'נקודות עיקריות', 'בקצרה את',
        'תמצית', 'תמצת', 'תמצתי', 'המסקנות העיקריות', 'הנקודות החשובות', 'שורה תחתונה', 'הנקודות המרכזיות'],
      en: ['summarize', 'summarise', 'summary', 'tl;dr', 'tldr', 'key points', 'main idea', 'main points', 'gist',
        'highlights', 'condense', 'recap', 'takeaways', 'key takeaways', 'bullet points', 'bottom line', 'boil this down', 'boil it down'],
    },
    writing: {
      he: ['תכתוב', 'תכתבי', 'תכתבו', 'כתבו', 'נסחו', 'תנסחו', 'תתרגמו', 'תרגמו', 'כתוב', 'כתבי', 'נסח', 'נסחי', 'תנסח', 'תנסחי', 'ניסוח', 'מייל', 'מכתב', 'פוסט', 'שיר',
        'תתרגם', 'תתרגמי', 'תרגם', 'תרגמי', 'הגהה', 'תגיה', 'מכתב המלצה', 'קורות חיים',
        'לכתוב', 'לנסח', 'לתרגם', 'נוסח', 'ברכה', 'טקסט', 'סלוגן', 'מערך שיעור', 'מערכי שיעור', 'תסריט', 'מחוון', 'שאלות אמריקאיות', 'בוחן', 'הודעת סלאק',
        // Fixing typos ("תקן שגיאות" is spelling, not a bug): SPELLING turns the phrase into this word.
        'הגהה'],
      en: ['write', 'draft', 'rewrite', 'reply', 'email', 'letter', 'post', 'poem', 'essay', 'cover letter', 'translate',
        'proofread', 'paraphrase', 'sound more', 'sound less', 'make this sound', 'professional tone', 'caption',
        'compose', 'bio', 'note to', 'message to', 'word a', 'wording', 'phrasing', 'speech', 'toast',
        'polish this', 'polish my', 'polish the', 'slogan', 'tagline', 'headline', 'come up with', 'joke', 'lesson plan', 'rubric',
        'reword', 'rephrase', 'subject line', 'subject lines', 'pr description', 'postmortem', 'post-mortem', 'slack message',
        'investor update', 'board update', 'release notes', 'announcement', 'okrs', 'problem statement', 'quiz'],
    },
    analysis: {
      he: ['נתח', 'נתחי', 'לנתח', 'השווה', 'השווי', 'השוואה', 'תכנן', 'תכנני', 'הוכח', 'הוכיחי', 'מה כדאי', 'היית בוחר',
        'יתרונות וחסרונות', 'תמליץ', 'תמליצי', 'הוכחה', 'מתלבט', 'מתלבטת', 'תנתחו', 'תשוו', 'השוו', 'תוכיחו', 'הוכיחו', 'תתכננו', 'תכננו', 'נתחו', 'תמליצו', 'דעתכם',
        'תוכנית', 'תכנית', 'אסטרטגיה', 'לדעתך', 'שלב אחר שלב', 'סיכונים', 'מה עדיף', 'עדיף לי', 'כדאי לי',
        // Future-tense requests ("תשווה", "תנתח") are how most people ask in Hebrew.
        'תשווה', 'תשווי', 'תנתח', 'תנתחי', 'תתכנן', 'תתכנני', 'לתכנן', 'נתכנן', 'תוכיח', 'תוכיחי', 'משתלם', 'איך הייתי צריך', 'איך הייתי צריכה', 'איך כדאי',
        'שווה לי', 'לבחור בין', 'דעתך', 'עדיפה', 'עדיף', 'ניתוח מעמיק', 'השלכות', 'תרחישים',
        // Math and statistics: solving an exercise is reasoning, not writing ("תרגיל ברגרסיה, נפתור סעיף סעיף").
        'תרגיל במתמטיקה', 'תרגיל בסטטיסטיקה', 'בכמה דרכים', 'בכמה אופנים', 'קומבינטוריקה', 'צירופים', 'תמורות', 'הראה את החישוב', 'הראה את כל החישוב', 'לפתור', 'נפתור', 'תפתור', 'תפתרי', 'פתור את', 'פתרי את', 'סעיף סעיף', 'רגרסיה',
        'סטטיסטיקה', 'הסתברות', 'משוואה', 'נגזרת', 'אינטגרל', 'מטריצה', 'מבחן השערות', 'רווח סמך', 'סטיית תקן', 'קמורה', 'קעורה', 'תציע תיקונים', 'הצע תיקונים', 'מסלול טיול'],
      en: ['analyze', 'analyse', 'compare', 'plan', 'prove that', 'weighings', 'fake coin', 'riddle', 'prove it', 'proof', 'show that', 'demonstrate that', 'pros and cons', 'trade-off', 'tradeoff', 'evaluate',
        'should i', 'what would you', 'which is better',
        'would you pick', 'would you choose', 'which of these', 'which one should', 'strategy', 'step by step',
        'your reasoning', 'walk me through', 'patterns', 'risks', 'in your opinion', 'best way to', 'decide',
        'how should i', 'what should i', 'think it through', 'think through', 'implications', 'effects', 'logically', 'argument',
        'is it worth', 'worth it', 'choose between', 'help me choose', 'would you recommend', 'why did',
        'solve', 'equation', 'regression', 'probability', 'statistics', 'derivative', 'integral', 'matrix', 'hypothesis test',
        'confidence interval', 'standard deviation', 'variance',
        // QA 25 (29 Dec): derivations, estimators, contract markup and trip plans were read as writing, code or nothing.
        'derive', 'derivation', 'estimator', 'mle', 'posterior', 'unbiased', 'eigenvalues', 'integration by parts', 'redline', 'redlines', 'mark up this', 'mark up the', 'flag any issues', 'review this for risks', 'itinerary'],
    },
  };

  // Messages whose type depends on the conversation, or that ask for help without saying what kind.
  const CONTEXT_ONLY = /^\s*(המשך|תמשיך|תמשיכי|עוד|עוד אחד|עוד פעם|שוב|continue|go on|more|keep going|again|redo|try again|one more|another one|shorter|longer|simpler|make it shorter|make it longer|more detail(s|ed)?|now in (english|hebrew)|in (english|hebrew)( please)?|again in (english|hebrew)|קצר יותר|ארוך יותר|פשוט יותר|יותר קצר|יותר ארוך|יותר פשוט|עכשיו באנגלית|עכשיו בעברית|באנגלית|בעברית)\s*[.!]?\s*$/i;
  // Short openings that only make sense after an earlier answer: "do it again", "same but for March", "תמשיך מאיפה
  // שעצרת", "כמו קודם אבל לבן", "מה דעתך?" (24 Dec, training set: the examples read them as quick questions).
  const CONTEXT_START = /^\s*(do (it|that|this|the same) (again|for)|same (but|thing|again|for|as before)\b|continue (from|where|with)|pick up where|start over|(ו?תמשיך|תמשיכי|המשך)\s+(מאיפה|מהמקום|מאותו|עם)|(בדיוק\s+)?כמו (קודם|מקודם|שעשית)|אותו דבר (אבל|רק|עם|ל)|מה דעתך\s*\??\s*$|what do you think\s*\??\s*$)/i;
  // A short follow-up that points at earlier output ("make it shorter", "תעשה את זה יותר טוב", "the second one"),
  // as long as it isn't a question about something ("what is this...").
  const FOLLOW_UP = /(^|[^a-z])(it|this|that|them|the same|the other|the (first|second|third|next|last|other) one)([^a-z]|$)|אותו דבר|(^|\s)(את\s+)?(זה|זאת|אותו|אותה|אותם)(\s|$)|(^|\s)ה?(ראשון|שני|שלישי|הבא|אחרון)(\s|$)/i;
  // "What is X?" about a term is a short question even when X is a technical word.
  const DEFINITION = /^\s*(מה\s+(זה|זו|זאת|הם|הן|היא|הוא)\s+\S+(\s+\S+){0,2}\s*\??\s*$|what\s+(is|are|'s)\s+(an?\s+|the\s+)?\S+(\s+\S+)?\s*\??\s*$|what does \S+(\s+\S+)? mean\s*\??\s*$|define\s+\S+\s*\??\s*$)/i;
  const QUESTION_START = /^\s*(מה|מי|מתי|איפה|איך|כמה|למה|האם|איזה|איזו|what|who|when|where|how|why|which|is|are|does|do|did|should)(\s|$)/i;
  const GREETING = /^\s*(היי|הי|שלום|בוקר טוב|ערב טוב|לילה טוב|צהריים טובים|תודה( רבה)?|hi|hello|hey|hi there|hey there|thanks|thank you|thx|ty|cheers|good (morning|evening|night))[\s!.,]*$/i;
  // JavaScript's \b only knows Latin letters, so Hebrew words end at a space or the end of the text.
  const VAGUE_HELP = /^\s*(תעזור|תעזרי|עזור|עזרי)\s+לי\s+עם(\s|$)|^\s*(can you\s+)?help me with\b|^\s*(אפשר|צריך|צריכה|אני צריך|אני צריכה)\s+עזרה\s*[?!.]?\s*$|^\s*(i need |can i get |can you )?help( me)?\s*[?!.]?\s*$/i;
  // Asking what a pasted text says is a summary; "כתוב" here means "written", not "write".
  const READ_ASK = /מה\s+(כתוב|אומרים|נאמר)\s+(פה|כאן|בזה|בטקסט|במאמר)|what does (this|it) say|what is this saying/i;

  const HE_PREFIX = '[והבכלמש]{0,2}';
  // Nouns that name a thing rather than ask for a task ("in this email", "a mile"): they count for less,
  // and alone they don't turn a short question into a task.
  const WEAK = new Set(['מייל', 'מכתב', 'פוסט', 'שיר', 'ברכה', 'טקסט', 'email', 'letter', 'post', 'essay', 'poem', 'caption', 'bio',
    'speech', 'toast', 'joke', 'api', 'json', 'שרת', 'database', 'מסד נתונים', 'repo', 'spreadsheet', 'גיליון', 'terminal', 'טרמינל',
    'shell', 'deploy', 'syntax', 'react',
    // Reasoning nouns: alone they leave the type open ("unclear"), never "short".
    'patterns', 'risks', 'סיכונים', 'תוכנית', 'תכנית', 'effects', 'argument', 'עדיף', 'עדיפה', 'דעתך',
    // Math topics: "what is a regression?" is a short question; solving one is analysis (the verbs decide).
    'רגרסיה', 'סטטיסטיקה', 'הסתברות', 'משוואה', 'נגזרת', 'אינטגרל', 'מטריצה', 'מבחן השערות', 'רווח סמך', 'סטיית תקן', 'regression', 'probability', 'statistics', 'derivative', 'integral', 'matrix', 'hypothesis test', 'confidence interval', 'standard deviation', 'variance', 'equation']);
  const WEAK_ANALYSIS = new Set(['patterns', 'risks', 'סיכונים', 'תוכנית', 'תכנית', 'effects', 'argument', 'עדיף', 'עדיפה', 'דעתך',
    'רגרסיה', 'סטטיסטיקה', 'הסתברות', 'משוואה', 'נגזרת', 'אינטגרל', 'מטריצה', 'מבחן השערות', 'רווח סמך', 'סטיית תקן', 'regression', 'probability', 'statistics', 'derivative', 'integral', 'matrix', 'hypothesis test', 'confidence interval', 'standard deviation', 'variance', 'equation']);
  // Imperative verbs take only "ו" in front; other prefixes make other words (ה+סכם = "ההסכם", the contract).
  const VERB_ONLY_VAV = new Set(['סכם', 'סכמי', 'נתח', 'נתחי', 'נסח', 'נסחי', 'כתוב', 'כתבי', 'תרגם', 'תרגמי', 'הוכח', 'הוכיחי',
    'תכנן', 'תכנני', 'השווה', 'השווי', 'תמצת', 'תמצתי']);
  // Common phrases where a list word means something else.
  // Typos and spelling, which the code list would read as a bug ("שגיאה").
  const SPELLING = /(?<=(תקן|תקני|תתקן|תתקני)\s+(לי\s+)?(את\s+)?)ה?שגיאות(?!\s+(ב|של\s+)?(קוד|סקריפט|פונקציה|שאילתה))(\s+(כתיב|הקלדה|ניסוח))?|שגיאות\s+(כתיב|הקלדה|ניסוח)/g;
  const NO_SUMMARY = /\b(don'?t|do not|not|no|without)( just| only| need( a)?| want( a)?)? (summari[sz]e|a summary|summary)\b|(אל|לא|בלי)\s+(רק\s+)?(תסכם|תסכמי|לסכם|סיכום)|לא\s+(צריך|צריכה|רוצה)\s+(רק\s+)?סיכום/gi;
  const NOT_TASK = /קוד\s+(הנחה|קופון|לבוש|גישה|כניסה)|(promo|discount|coupon|zip|dress|area|postal)\s+code|\b(kidney|liver|lung|thyroid|renal|heart|brain|cognitive|immune|bowel|sexual|executive|motor|body|bodily|organ)\s+function(s|ing)?\b|\bfunction(s)?\s+tests?\b|\bimport\s+(dut(y|ies)|tax(es)?|fees?|rules|licen[cs]es?|restrictions|ban|quotas?|tariffs?|of)\b|\b(customs|duty)\b[^.?]{0,20}\bimport\b|\bmy\s+(pet\s+|ball\s+|baby\s+)?python\b(?!\s+(code|script|program|app|project|file|env|version|install))|\bmonty python\b|\bfunction\b(?=[^.?\n]{0,30}\b(f|g)\s*\(\s*x\s*\))|\b(f|g)\s*\(\s*x\s*\)[^.?\n]{0,20}\bfunction\b|הפונקציה\s+f|פונקציה\s+f|פונקציית\s+(צפיפות|התפלגות|ייצור)|\b(summari[sz]e the gist|here'?s the gist|the gist (is|of it)|gist:)|שרת\s+ה|\bpolish (language|people|food|city|cities|history)|(משימת|פעילות|שיעור)\s+סיכום/gi;
  // In sales and marketing an SQL is a sales-qualified lead, not a database query (10-agent test, 22 Dec).
  const SALES_SQL = /\bmqls?\b|\bleads?\b|לידים|ליד(\s|$)|\bfunnel\b|משפך/i;
  const REASONING_ASK = /^\s*\S{2,30}\s+או\s+\S{2,30}\s+(?:ל|עבור\s|בשביל\s)\S|\bworth\b|שווה ל|\bunder (the )?(gdpr|ccpa|hipaa|law|act|section|article)\b|לפי (חוק|תיקון|סעיף|תקנות|פקודת)|^\s*(if|suppose|אם|נניח)\s|\bexplain\b|תסביר|\bwhy\b|\bwhat would happen\b|\bwhat if\b|\bany idea\b|\bfor me\b|\bshould (i|we)\b|\bsecond-order\b|\bvalid\b|(^|\s)ו?למה(\s|$)|מתאים לי|כדאי לי|עדיף לי|בשבילי|מתלבט|מתלבטת|דעתכם|מה לעשות|(^|\s)ל\S{2,}[^?]{0,80}\sאו\s+ל?\S{2,}/i;
  // Asking to make something: a question about a term is a quick question, a request to write or build is not.
  const MAKE_VERB = /\b(write|draft|create|build|design|plan|make|generate|compose|prepare|outline|list)\b|(^|\s)[וש]?(תכתוב|תכתבי|תכתבו|כתוב|כתבי|כתבו|תבנה|תבני|תכין|תכיני|תנסח|תנסחי|תתכנן|תתכנני|תיצור|תיצרי|תן|תני|לכתוב|לנסח|לנתח|לתכנן|לבנות|להכין|לסכם|לתרגם)(\s|$)/i;
  // Words whose plural ending would make another word (שיר → שירות, "service").
  const NO_PLURAL = new Set(['שיר', 'נוסח']);

  function wordRegex(word, lang) {
    const w = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Hebrew: up to two prefix letters and an optional plural ending (באג, הבאגים).
    const prefix = VERB_ONLY_VAV.has(word) ? 'ו?' : HE_PREFIX;
    // Plural by the word's ending: פונקציה → פונקציות, נוסחה → נוסחאות, באג → באגים.
    let stem = w, plural = '';
    if (lang === 'he' && !NO_PLURAL.has(word) && !w.includes(' ') && !VERB_ONLY_VAV.has(word)) {
      if (/ה$/.test(w)) { stem = w.slice(0, -1); plural = '(ה|ות|אות)'; }
      else if (/ית$/.test(w)) { stem = w.slice(0, -2); plural = '(ית|יות)'; }
      else plural = '(ים|ות)?';
    }
    // In a Hebrew phrase each word may take its own prefix ("היתרונות והחסרונות").
    if (lang === 'he' && w.includes(' ')) {
      // Inner words lose a written "and" (ו), since the prefix allows it again.
      const body = w.split(/\s+/).map((x, i) => (i && x.length > 3 ? x.replace(/^ו/, '') : x)).join(`\\s+${HE_PREFIX}`);
      return new RegExp(`(^|[^\\u0590-\\u05FF])${HE_PREFIX}${body}($|[^\\u0590-\\u05FF])`);
    }
    if (lang === 'he') return new RegExp(`(^|[^\\u0590-\\u05FF])${prefix}${stem}${plural}($|[^\\u0590-\\u05FF])`);
    return new RegExp(`(^|[^a-z0-9])${w}($|[^a-z0-9])`, 'i');
  }

  const compiled = new WeakMap();
  function compile(words) {
    if (compiled.has(words)) return compiled.get(words);
    const out = {};
    for (const t of TYPES) {
      out[t] = [
        ...words[t].he.map((w) => ({ w, re: wordRegex(w, 'he') })),
        ...words[t].en.map((w) => ({ w, re: wordRegex(w, 'en') })),
      ];
    }
    compiled.set(words, out);
    return out;
  }

  const CODE_LINE = /[;{}]\s*$|^\s*(def|function|class|import|from|return|const|let|var|for|if|while|public|private|#include)\b|=>|\)\s*\{|^\s*<\/?[a-z][^>]*>\s*$/;
  // A real error message: TypeError, NullPointerException, a traceback, or "Error:" with details.
  const ERROR_MSG = /\b[A-Z][A-Za-z]*(Error|Exception)\b|\bTraceback\b|Segmentation fault|undefined is not/;
  // "Error: ..." counts only next to another code sign (a declined card is not a bug).
  // Line by line, with no \s that spans lines: blank-line runs made the old pattern quadratic (bug hunt, 24 Dec).
  const ERROR_LINE = /^[ \t]*Error:[ \t]*\S/m;
  // Backticks count only around something that looks like code, not a quoted word or phrase.
  // Each pattern is linear: the text is checked on every pause in typing and can be long.
  const BACKTICK_SPAN = /`[^`\n]{1,200}`/g;
  const CODE_CHARS = /[(){}=;<>[\]]/;
  const FILE_NAME = /^`[\w./-]+\.(js|ts|py|json|css|html|sh|sql|java|go|rb|cpp?)`$/;
  const INLINE_OTHER = /\(\?[=!:]|\b[A-Z]{3,}\s+(JOIN|FROM|WHERE)\b|=\s*[A-Z]+\(/;
  function inlineCode(t) {
    for (const m of t.match(BACKTICK_SPAN) || []) if (CODE_CHARS.test(m) || FILE_NAME.test(m)) return true;
    return INLINE_OTHER.test(t);
  }

  function codeBlock(text) {
    if (/```/.test(text)) return true;
    const lines = text.split('\n').filter((l) => l.trim());
    return lines.filter((l) => CODE_LINE.test(l)).length >= 3;
  }

  // Keywords count only in what the user typed, not inside long pasted material (request.js): an email's "strategy"
  // or code's "schema" is not the user's request.
  const typedRequest = (root.AIdeal && root.AIdeal.typedRequest) || require('./request.js').typedRequest;
  function instructionPart(t) {
    return typedRequest(t, 600).request;
  }

  function classify(text, opts) {
    const words = (opts && opts.words) || V1_WORDS;
    const v1 = words === V1_WORDS;
    const t = (text || '').trim();
    const scores = { code: 0, analysis: 0, writing: 0, summary: 0 };
    const signals = [];
    // keys: "type:word" for the first list word of each type, used to learn from corrections.
    const hitsBy = {};
    const weakOnly = {};
    // keys: "type:word" of the winning type's first list word, used to learn from corrections.
    const done = (type, confidence, extra) => {
      let keys = [];
      if (hitsBy[type]) keys = [`${type}:${hitsBy[type][0]}`];
      else if (type === 'unclear' && Object.keys(hitsBy).length === 1) { const k = Object.keys(hitsBy)[0]; keys = [`${k}:${hitsBy[k][0]}`]; }
      return { type, confidence, scores, signals: extra || signals, keys };
    };

    if (!t) return done('unclear', 0);

    const block = codeBlock(t);
    let structural = block;
    if (block) { scores.code += 10; signals.push('code block'); }
    const inline = v1 && !block && inlineCode(t);
    if (ERROR_MSG.test(t) || (ERROR_LINE.test(t) && (block || inline))) { scores.code += 4; signals.push('error message'); structural = true; }
    if (inline) { scores.code += 3; signals.push('inline code'); structural = true; }

    let lower = instructionPart(t).toLowerCase();
    if (v1) lower = lower.replace(SPELLING, ' הגהה ').replace(NOT_TASK, ' ');
    if (v1 && SALES_SQL.test(lower)) lower = lower.replace(/\bsqls?\b/g, ' ');
    // "Don't summarize", "אל תסכם", "לא צריכה סיכום": the user says what they don't want (24 Dec, training set).
    if (v1) lower = lower.replace(NO_SUMMARY, ' ');
    if (v1 && READ_ASK.test(lower)) { scores.summary += 3; signals.push('asks what the text says'); lower = lower.replace(READ_ASK, ' '); }
    const lists = compile(words);
    for (const type of TYPES) {
      const hits = lists[type].filter(({ re }) => re.test(lower)).map(({ w }) => w);
      if (hits.length) {
        const strong = v1 ? hits.filter((w) => !WEAK.has(w)).length : hits.length;
        scores[type] += strong ? 3 + Math.min(2, hits.length - 1) : Math.min(2, hits.length);
        if (!strong) weakOnly[type] = true;
        signals.push(`${type}: ${hits.slice(0, 3).join(', ')}`);
        hitsBy[type] = hits;
      }
    }

    // Rows of data (a table or CSV) with a request point to analysis.
    let dataRows = 0, run = 0, prevCount = -1;
    for (const l of t.split('\n')) {
      const c = l.length < 200 ? (l.match(/[,\t|]/g) || []).length : 0;
      run = c >= 2 && c === prevCount ? run + 1 : (c >= 2 ? 1 : 0);
      prevCount = c;
      dataRows = Math.max(dataRows, run);
    }
    if (v1 && dataRows >= 3 && !block) { scores.analysis += 3; signals.push('data rows'); }
    // A long paste hints at a summary, but not when the typed request names another kind of task (the paste
    // is then the material for that task, and should not change its type).
    if (t.length > 1500 && !block) {
      const other = ['code', 'analysis', 'writing'].some((x) => hitsBy[x] && !weakOnly[x]);
      // A paste with a typed request that asks no summary ("tell me which of these we can act on", "something doesn't
      // add up") is material for that request: a small hint only, and the examples model decides (agents set, 23 Dec).
      // A typed request that asks no summary ("reply to him firmly", "add rate limiting", "which clauses are a
      // problem?") gets no summary hint at all: the paste is its material (24 Dec: long pastes were read as summaries
      // in about one in ten messages of the new training set).
      const typed = instructionPart(t).replace(/\{paste[^}]*\}/g, '').trim().length;
      scores.summary += v1 && other ? 0 : v1 && !hitsBy.summary && typed > 40 ? 0 : v1 && !hitsBy.summary && typed > 25 ? 1 : 3;
      signals.push('long pasted text');
    }
    // Several real questions (not "?" inside code or a regex) suggest reasoning.
    const questions = block ? 0 : (instructionPart(t).match(/\?(\s|$)/g) || []).length;
    if (questions >= 2 && t.length > 50) { scores.analysis += 2; signals.push('several questions'); }
    // Two named options for a purpose, in Hebrew: "רדיס או ממקאש לקאש של סשנים?" is a decision (round 23).
    if (/^\s*\S{2,30}\s+או\s+\S{2,30}\s+(?:ל|עבור\s|בשביל\s)\S[^\n]{0,80}\?\s*$/.test(t) || /^\s*[A-Za-z][\w.+#-]{1,20} (or|vs\.?) [A-Za-z][\w.+#-]{1,20} (for|to) [^\n]{2,60}\?\s*$/i.test(t)) { scores.analysis += 3; signals.push('choice between options'); }

    const ranked = PRECEDENCE.slice().sort((a, b) => scores[b] - scores[a]);

    // A one-line question under 90 characters that asks to make nothing ("what year did the first iPhone come out",
    // "מתי המועד האחרון להגשת ערעור?") is a quick question, even when a noun or two from the lists appears in it.
    // The example model called such questions analysis or writing, which sent them to a stronger model (10-agent test).
    // Not a question that asks why, what if, how to, or which is right for me (reasoning), and not one that only
    // makes sense in the chat ("and the last one?", "נו?").
    const quick = v1 && !structural && t.length <= 90 && !t.includes('\n') && t.split(/\s+/).length >= 4
      && (QUESTION_START.test(t) || /^\s*(what|who|where|when)'s\s/i.test(t) || /\?\s*\S{0,12}\s*$/.test(t))
      && !/^\s*(how|why|איך|למה)(\s|$)/i.test(t) && !REASONING_ASK.test(t) && !(t.length <= 40 && FOLLOW_UP.test(t)) && !VAGUE_HELP.test(t)
      && !MAKE_VERB.test(t) && !hitsBy.analysis && !hitsBy.summary && PRECEDENCE.every((x) => !scores[x] || weakOnly[x]) && !READ_ASK.test(t.toLowerCase());
    if (quick) return done('short', 1, signals.concat('quick question'));

    if (scores[ranked[0]] === 0) {
      const nWords = t.split(/\s+/).length;
      const asks = QUESTION_START.test(t) || t.includes('?');
      // A short follow-up that points at earlier output, or two or three words that only make sense in the chat.
      // Quoted text or text after a colon is the material itself ("Fix the spelling: 'I will recieve it tomorow'"), so
      // an "it" in there doesn't point at the chat (30-agent test, 23 Dec: no badge at all).
      const own = t.replace(/(["'“”‘’׳״]).{3,}?\1/g, ' ').replace(/:\s*\S.*$/, ' ');
      // A request to make something is no follow-up, even with "that" or "שני" in it (bug hunt, 24 Dec: "Give me a
      // recipe that uses chickpeas" and "תכין לי תפריט ליום שני" got no badge).
      const followUp = !/\b(give|suggest|recommend)\b|(^|\s)(תכין|תכיני|תן|תני)(\s|$)/i.test(t) && t.length <= 80 && nWords <= 10 && FOLLOW_UP.test(own.replace(/מה\s+(זה|זו|זאת)\s+(?=\S)/g, ' ')) && !asks && !(/\d/.test(t) && /(^|\s)(כמה|מה)(\s|$)|\bhow (many|much)\b/i.test(t));
      const terse = nWords <= 3 && !asks && !GREETING.test(t);
      if (v1 && (CONTEXT_ONLY.test(t) || VAGUE_HELP.test(t) || followUp || (t.length <= 45 && CONTEXT_START.test(t) && !/:\s*\S/.test(t)))) {
        return done('unclear', 0, ['needs context']);
      }
      // Two or three words: probably about the earlier chat, but not surely ("ספר לי בדיחה").
      if (v1 && terse) {
        return done('unclear', 0, ['terse']);
      }
      // Short questions are almost always under 50 characters. A longer message with no signal is left to the
      // user ("?"), because calling a reasoning task "short" would send it to a light model.
      if (t.length <= (v1 ? 50 : 120)) return done('short', 1, ['short, no other signal']);
      return done('unclear', 0, ['long, no signal']);
    }

    // A short question whose only signal is a writing noun ("how many km in a mile?", מייל) is still a short question.
    if (v1 && !structural && t.length <= 80 && !t.includes('\n') && QUESTION_START.test(t)
      && PRECEDENCE.every((x) => !scores[x] || weakOnly[x])
      && Object.keys(hitsBy).every((x) => x === 'writing')) return done('short', 1, signals.concat('question about a noun'));

    // A short definition question stays short unless it holds real code.
    const onlyWeakOrCode = PRECEDENCE.every((x) => x === 'code' || !scores[x] || weakOnly[x]);
    if (v1 && !structural && onlyWeakOrCode && t.length <= 60 && !t.includes('\n') && DEFINITION.test(t)) return done('short', 1, signals.concat('definition question'));

    // Mixed task: code wins when there is real code or an error, or code words are at least as strong.
    // Weaker code words alone ("dress code", "a Java trip") don't count against the other type.
    const other = Math.max(...PRECEDENCE.filter((x) => x !== 'code').map((x) => scores[x]));
    if (scores.code > 0 && other > 0) {
      if (structural || scores.code >= other) return done('code', 1, signals.concat('mixed: code wins'));
      scores.code = 0;
      ranked.sort((a, b) => scores[b] - scores[a] || PRECEDENCE.indexOf(a) - PRECEDENCE.indexOf(b));
    }
    const top = ranked[0], second = ranked[1];
    // A type that only a noun points at ("in this email", "side effects") is left to the user.
    if (v1 && weakOnly[top] && !(top === 'summary' && scores.summary > 2)) return done('unclear', 0, signals.concat('only a noun points to the type'));

    const confidence = (scores[top] - scores[second]) / scores[top];
    if (confidence < 0.6) return done('unclear', confidence);
    return done(top, confidence);
  }

  const api = { classify, PRD_WORDS, V1_WORDS, TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
