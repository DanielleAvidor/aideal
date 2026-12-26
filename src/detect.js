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
    // ...unless the only rival is a writing verb ("תכתוב לי קוד בפייתון" is code; round 22 called it writing).
    if (k.signals.includes('mixed: code wins') && !k.signals.some((s) => STRUCTURE.includes(s))) {
      const others = k.signals.filter((s) => /^(analysis|writing|summary): /.test(s));
      const verbOnly = others.length === 1 && /^writing: /.test(others[0])
        && others[0].slice(9).split(', ').every((w) => /^(write|תכתוב|תכתבי|כתוב|כתבי|לכתוב|draft)$/.test(w));
      if (!verbOnly) return false;
    }
    return !k.signals.some((s) => UNSURE_SIGNALS.includes(s));
  }

  // Asking for a picture, video, song or voice: a separate tool makes it, not a stronger model, so no advice.
  const MEDIA = /(^|[^\u0590-\u05FF])[והבכלמש]{0,2}(סרטון|סרטונים|סרט|סרטים|וידאו|אנימציה|תמונה|תמונות|לוגו|איור|איורים|לחן|מנגינה|קריינות|תמונה\s+של|תמונות\s+של|תצייר|תציירי|לצייר|צייר|ציירי)(?=$|[^\u0590-\u05FF])|\b(video|videos|movie|film|animation|image|picture|logo|illustration|drawing|voiceover|voice-over|melody|image of|picture of|photo of|draw)\b/i;
  // Hebrew verbs as whole words: "צרי" inside "צריך" and "צור" inside "בצורה" made questions into picture requests (round 22).
  const MEDIA_ASK = /(^|[^\u0590-\u05FF])ו?ש?(רוצה|רוצים|אפשר|תביא|תביאי|תן לי|תני לי|תיצור|תיצרי|ליצור|צור|צרי|נבנה|לבנות|תבנה|תבני|נעשה|תעשה|תעשי|לעשות|תכין|תכיני|להכין|הכן|תפיק|תפיקי|להפיק|תצייר|תציירי|לצייר|צייר|ציירי|תעצב|תעצבי|לעצב|עצב|עצבי)(?=$|[^\u0590-\u05FF])|\b(generate|create|make|draw|render|design|produce|animate)\b/i;
  // Asking how to make one, or about one, is a question, not a request to make it ("how do I make a logo in Figma",
  // "draw conclusions from this data", "מה צריך לדעת לפני שקונים מצלמת וידאו").
  const MEDIA_NOT = /רעיונות|תסריט|כותרות|כיתוב|\b(ideas?|script|captions?|titles?|hooks?)\b|\bhow (do|can|should|would) (i|we|you)\b|\bhow to\b|\bdraw (conclusions?|insights?|a conclusion)\b|\bexplain\b|(^|\s)(איך|מה צריך|תסביר|תסבירי|למה|האם)(\s|$)|\bwhat (should|do) i\b/i;
  // Thanks, ok, a thumbs-up: no task, so no advice (round 19: a switch prompt on "תודה" was noise).
  const CHAT = /^\s*(תודה( רבה)?|תודה!+|תודות|סבבה|אחלה|מעולה|מושלם|יופי|אוקיי?|אוקי|בסדר|כן|לא|נהדר|וואו|thanks?( a lot| so much)?|thank you|thx|ty|ok(ay)?|cool|great|perfect|nice|got it|yes|no|👍|🙏|❤️|😊)[\s!.,🙏❤️😊👍]*$/i;
  // Emoji, punctuation and invisible characters are stripped first, and up to three chat words count: "great, thanks!",
  // "ok thanks 🙌" and "מעולה תודה" still got a switch prompt (round 22). Emoji only, laughter and a bare number too.
  const CHAT_WORD = /^(תודה|רבה|תודות|סבבה|אחלה|מעולה|מושלם|יופי|אוקיי?|אוקי|בסדר|כן|לא|נהדר|וואו|מדהים|אש|פצצה|אחי|אחותי|גבר|עבד|עובד|עבדה|הסתדר|סגור|חמוד|תותח|אלוף|אלופה|thanks?|thank|you|thx|ty|tysm|ok(ay)?|k|cool|great|perfect|nice|got|it|yes|yep|no|nope|awesome|amazing|lol|lmao|haha+|ח{2,}|so|much|a|lot|super|wow|sure|alright|fine|good|hi|hello|hey|hiya|yo|there|everyone|all|morning|evening|night|helped|שלום|היי|הי|בוקר|ערב|לילה|טוב|מה|קורה|נשמע|העניינים|עזרת|עזרתם|הצלת|מלא|ממש|לי|שלומך|מהשלומך|מהנשמע|מהקורה|bye|goodbye|cya|later|dude|bro|claude|chatgpt|gemini|ביי|להתראות|היום|אתמול|על|העזרה|ותודה)$/i;
  const EMOTION = /\bcan'?t stop crying\b|\b(i'?m|i am|i feel|feeling|i'?ve been feeling) (so |really |very |completely |totally )?(alone|lonely|sad|depressed|heartbroken|devastated|overwhelmed|miserable|empty|broken)\b|\bfalling apart\b|\bi'?m not (ok|okay)\s*[.!]?\s*$|\bcan'?t cope\b|\bdon'?t know who to talk to\b|\bpassed away (yesterday|today|last (night|week)|this (morning|week))\b|אין לי כוח יותר|הכל קורס|קורס(?:ת)? עליי|נפטר(?:ה)? (?:אתמול|היום|הבוקר|השבוע)|לא מצליח(?:ה)? לנשום|(?:מרגיש|מרגישה) (?:כל כך |ממש )?(?:לבד|בודד|בודדה|ריקנ(?:י|ית)|מדוכא(?:ת)?|עצוב|עצובה|שבור|שבורה)|לא (?:מפסיק|מפסיקה) לבכות|התקף (?:חרדה|פאניקה)|אני לא בסדר|לא יודע(?:ת)? איך להמשיך|אין לי עם מי לדבר|(?:אני )?(?:כל כך |ממש )(?:עצוב|עצובה|בודד|בודדה|חרד|חרדה|מדוכא|מדוכאת)|(?:אני )?(?:עצוב|עצובה|בודדה|חרדה) (?:היום|כל הזמן|לאחרונה)|הכל נראה (?:לי )?חסר טעם|(?:אני )?לא (?:מצליח|מצליחה) יותר(?=\s*[,.!]|$)|לא (?:ישן|ישנה) כבר|מרוב דאגה|(?:אני )?(?:פשוט )?לא שווה כלום|אני כישלון|אף אחד לא ירצה|\bi'?m (a )?(failure|worthless)\b|\bfeel worthless\b/i;
  // A task in the same message keeps it a task ("help me write a eulogy for my mom who passed away yesterday").
  const TASK_ASK = /\b(prove|derive|solve|calculate|help|make|give|build|prioriti[sz]e|organi[sz]e|prepare|suggest|recommend|ideas?|can (you|u)|could you|write|draft|summari[sz]e|translate|explain|plan|compare|list|code|fix|edit|rewrite|eulogy|email|letter|speech)\b|תכתוב|תכתבי|לכתוב|תנסח|תנסחי|לנסח|נסח|תמליץ|תמליצי|תציע|תציעי|רעיונות|תסכם|תסכמי|תתרגם|תסביר|תסבירי|הספד|מייל|מכתב|נאום|תתכנן|תשווה|תוכיח|תוכיחי|תפתור|תחשב|תעזור|תעזרי|תבנה|תבני|תן לי|תני לי|תכין|תכיני|תארגן|להתכונן/i;
  const MAKE_ASK = /\b(summari[sz]e|compare|focus|help|give|build|create|make|generate|organi[sz]e|prioriti[sz]e|prepare|show|tell)\b|(^|\s)[וש]?(תסכם|תסכמי|תשווה|תעזור|תעזרי|תבנה|תבני|תן|תני|תכין|תכיני|תארגן|תראה|תגיד|תמליץ)(\s|$)/i;
  const WRITE_VERB = /^(write|תכתוב|תכתבי|תכתבו|כתוב|כתבי|כתבו|לכתוב)$/i;
  function chatOnly(text) {
    const t = (text || '').replace(/[\p{Extended_Pictographic}\u200b-\u200f\u202a-\u202e\u2060\ufe0f\u{1F3FB}-\u{1F3FF}]/gu, ' ').replace(/[!?.,;:'"()\-–—]+/g, ' ').trim();
    if (!t) return true;
    if (/^\d+$/.test(t)) return true;
    const w = t.split(/\s+/);
    // Up to seven words, so a greeting with a name or a day ("hello Claude!", "היי, מה שלומך היום?") and a thanks with
    // thanks for yesterday ("תודה על העזרה אתמול") count too (30-agent test, 23 Dec: they got a "short question" badge).
    const anchor = /^(היי|הי|שלום|תודה|ותודה|ביי|להתראות|hi|hello|hey|thanks?|thx|ty|bye|goodbye)$/i;
    const greetingOnly = w.some((x) => anchor.test(x)) && !w.some((x, k) => /^(מה|what)$/i.test(x) && !/^(שלומך|נשמע|קורה|העניינים|up)$/i.test(w[k + 1] || ''));
    // Thanks with what it was for and nothing asked ("תודה רבה על העזרה בשיעורי הבית אתמול!", "תודה רבה, עזרת לי
    // מאוד!"): no task (30-agent test, 24 Dec: both got a badge).
    // What the thanks is for ("for helping me fix app.js yesterday") is no new ask: it is left out of the check.
    // The strip stops at "now"/"עכשיו", where a new ask begins ("thanks for the draft, now make it shorter").
    const asked = (text || '').replace(/\b(for|on)\b(?:(?!\bnow\b)[^.!?,])*|(^|\s)על\s(?:(?!עכשיו)[^.!?,])*/i, ' ');
    const thanksStart = /^\s*(תודה|thanks?\b|thank you\b|thx\b|ty\b|merci\b|gracias\b|danke\b|grazie\b|obrigad[oa]\b|спасибо|شكرا)/i;
    // What is left after the thanks must name no task: no ask word and nothing the classifier counts (bug hunt, 24 Dec:
    // "Thanks! Now summarize the article" and "תודה, תסכם לי" were taken for thanks). A thank-you note to write is a task.
    const rest = asked.replace(thanksStart, ' ');
    const k = root.AIdeal && root.AIdeal.classify ? root.AIdeal.classify(rest) : null;
    const restTask = (k && k.scores && Object.values(k.scores).some((x) => x > 0)) || TASK_ASK.test(rest) || MAKE_ASK.test(rest);
    const thanksOnly = w.length <= 14 && thanksStart.test(text || '') && !/\?/.test(text || '') && !restTask
      && !/^\s*(thank[- ]you|thanks) (note|letter|card|email|message|speech)\b|^\s*תודה ל\S+[^.!?]*(ברכה|מכתב|הודעה|נאום)/i.test(text || '')
      && !/\b(can|could|would|please|pls|write|make|add|fix|also|but|next|another|again)\b|תוכל|תוכלי|תכתוב|תכתבי|תעשה|תעשי|תוסיף|תוסיפי|תתקן|תתקני|תסביר|תסבירי|(^|\s)גם(\s|$)|אבל|בבקשה|אפשר|רק ש/i.test(asked);
    return CHAT.test(text || '') || thanksOnly || (w.length <= (greetingOnly ? 7 : 4) && w.every((x) => CHAT_WORD.test(x)));
  }
  // Everyday device how-to ("how do I make the letters bigger on my phone"): a quick answer, not code.
  const DEVICE = /(טלפון|פלאפון|אייפון|סמסונג|אנדרואיד|וואטסאפ|ווטסאפ|ווצאפ|אינסטגרם|פייסבוק|טיקטוק|iphone|android|samsung|whatsapp|instagram|facebook|tiktok)/i;
  const HOW_TO = /(^|\s)(איך|איפה|מה עושים|למה לא|מה עוד|מה לבדוק)(\s|$)|לא מראה|לא עובד|לא מצליח|\bhow (do|can|to)\b|\bwhere (do|is|are)\b|\bnot (working|showing)\b|\bdoesn't work\b/i;
  // A brief for a campaign or a script mentions a video but asks for text: not a media request (10-agent test).
  const TEXT_BRIEF = /תסריט|קונספט|קמפיין|סלוגן|פוסטים|קופי|לוגליין|טריטמנט|תקציר|תקציב|\b(script|concept|campaign|brief|slogan|copy|storyboard|loglines?|treatments?|synops[ie]s|outlines?|budgets?|shot ?list|pitch|alt text|captions?)\b/i;
  // The example model called legal and privacy questions code ("software that logs keystrokes"). Code needs a sign of code.
  const CODE_HINT = /[{};=<>`]|\(\)|\b(code|function|script|bug|error|python|javascript|typescript|java|sql|query|regex|excel|formula|api|json|html|css|git|docker|bash|terminal|postgres|mysql|pandas|react|node|npm|class|method|variable|compile|deploy|server|database|repo|button|screen|layout|scroll|website|web ?page|navbar|font|mobile)\b|קוד|באג|פונקציה|סקריפט|שאילתה|אקסל|נוסחה|גיט|שרת|פייתון/i;
  const IDEA_ASK = /^\s*(?:ו?(?:תן|תני|תנו|תציע|תציעי|הצע|הציעי)(?: לי| לנו)?\s+(?:\S+\s+)?(?:רעיון|רעיונות|הצעה|המלצה))|^\s*(?:(?:can you |could you |pls |please )?(?:give me|suggest|recommend)\s+(?:an? |some |one |a quick |a good )?(?:idea|ideas|suggestion))/i;
  const MEDIA_KIND = [['video', /סרטון|סרטונים|(^|[^\u0590-\u05FF])[והבכלמש]{0,2}סרט(ים)?(?=$|[^\u0590-\u05FF])|וידאו|אנימציה|video|movie|film|animation/i], ['audio', /לחן|מנגינה|קריינות|melody|voice/i]];
  const LONG_VIDEO = /\d+\s*(דק|דקות|דק׳|דק'|min\b|mins\b|minutes?)|תלת[\s-]?מימד|\b3d\b|סרט (שלם|קצר|מלא)|\b(full|short|whole) (movie|film)\b/i;
  function mediaKind(text) { for (const [k, r] of MEDIA_KIND) if (r.test(text)) return k; return 'image'; }
  // The ask has to be about the picture itself: a making verb with the media word as its object, a few words away at
  // most ("create an image of", "תכין לי סרטון"). A media word anywhere plus a loose ask word anywhere was not enough
  // (QA, 26 Dec: "draw two balls without replacement", "Draw up a contract", "tips for photographing sunsets" and
  // "create a logline for my film" lost their advice).
  const MEDIA_NOUN_EN = '(?:videos?|movies?|films?|clips?|animations?|images?|pictures?|photos?|logos?|illustrations?|drawings?|portraits?|icons?|avatars?|wallpapers?|melod(?:y|ies)|songs?|voice-?overs?|gifs?|memes?)';
  const TEXT_WORD_EN = /^(text|alt|captions?|descriptions?|prompts?|titles?|scripts?|posts?|loglines?|treatments?|synops[ie]s|outlines?|budgets?|names?|ideas?|list|plan|brief|copy|tagline|summary|review|critique|story)$/i;
  const MEDIA_EN = new RegExp('\\b(generate|create|make|render|design|produce|animate|paint|sketch|draw)\\b((?:\\s+[\\w\'-]+){0,4}?)\\s+' + MEDIA_NOUN_EN + '\\b', 'i');
  const DRAW_THING = /\b(draw|sketch|paint)\s+(?:me\s+|us\s+)?(?:a|an|the|my|some|our)\s+(?!(?:cards?|balls?|marbles?|lines?|conclusions?|comparisons?|distinctions?|parallels?|samples?|numbers?|graphs?|charts?|diagrams?|tables?|plans?|contracts?|budgets?|lists?|map of the)\b)[a-z]/i;
  const NOUN_FIRST_EN = /^\s*(?:an?\s+)?(?:image|picture|photo|drawing|illustration|logo|video|gif)\s+of\b/i;
  const MEDIA_NOUN_HE = '(?:סרטון|סרטונים|וידאו|אנימציה|תמונה|תמונות|לוגו|איור|איורים|לחן|מנגינה|קריינות|ציור)';
  const MEDIA_HE = new RegExp('(?:^|[^\\u0590-\\u05FF])ו?ש?(?:תיצור|תיצרי|ליצור|צור|צרי|תעשה|תעשי|לעשות|תכין|תכיני|להכין|הכן|תפיק|תפיקי|להפיק|תביא|תביאי|תן|תני|רוצה|רוצים|אפשר|תעצב|תעצבי|לעצב|עצב|עצבי|תייצר|תייצרי|לייצר)((?:\\s+[\\u0590-\\u05FF\'"]+){0,2}?)\\s+' + MEDIA_NOUN_HE + '(?=$|[^\\u0590-\\u05FF])');
  const DRAW_HE = /(^|[^\u0590-\u05FF])ו?ש?(תצייר|תציירי|לצייר|צייר|ציירי)(?=$|[^\u0590-\u05FF])(?!\s+(?:לי\s+)?(?:גרף|טבלה|תרשים|דיאגרמה|מסקנות))/;
  function mediaObject(t) {
    const en = t.match(MEDIA_EN);
    if (en && !(en[2] || '').trim().split(/\s+/).some((w) => TEXT_WORD_EN.test(w) || /^(up|on|from|out|for|about|in)$/i.test(w))) return true;
    if (DRAW_THING.test(t) || NOUN_FIRST_EN.test(t) || DRAW_HE.test(t)) return true;
    const he = t.match(MEDIA_HE);
    return !!(he && !/(צילום|לצילום|לצלם|מצלמ|טיפים|כיתוב|תיאור|כותרת|רעיונות)/.test(he[1] || ''));
  }
  function mediaRequest(text) {
    const t = (text || '').slice(0, 400);
    return MEDIA.test(t) && MEDIA_ASK.test(t) && mediaObject(t) && !TEXT_BRIEF.test(t) && !MEDIA_NOT.test(t);
  }

  // -> { type, confidence, source: 'words' | 'examples' | 'none' | 'media', keys, askModel }
  function detect(text) {
    const r = detectRaw(text);
    // A high-stakes question (chest pain, a drug interaction, a court date) always gets a recommendation: "type
    // unclear" there left the user with no advice at all (round 23).
    const A = root.AIdeal;
    if (r.type === 'unclear' && !['chat', 'personal', 'waiting', 'media'].includes(r.source) && A.stakesOf && A.stakesOf(text)) {
      return Object.assign({}, r, { type: 'analysis', confidence: 0.5, signals: (r.signals || []).filter((x) => x !== 'needs context').concat('high stakes') });
    }
    return r;
  }
  function detectRaw(text) {
    const A = root.AIdeal;
    if (chatOnly(text)) return { type: 'unclear', confidence: 0, source: 'chat', keys: [], signals: ['chat'], askModel: false };
    // Distress: no recommendation at all (round 22: "nothing matters, I can't get out of bed" got "a complex task").
    if (A.distressed && A.distressed(text)) return { type: 'unclear', confidence: 0, source: 'personal', keys: [], signals: ['personal'], askModel: false };
    // Sadness, grief, loneliness or being overwhelmed, with no task in it, is no task either: no model advice and no
    // switch (30-agent test, 23 Dec: "I can't stop crying and I feel so alone" switched Gemini to Helium).
    // A question counts as a task unless the question itself is the feeling ("Why does everyone leave me?").
    // The question parts of the text, each from the last stop before it. A linear scan: the regex this replaced
    // took about a second on a long paste with no question mark (bug hunt, 24 Dec).
    const questions = [];
    for (let i = 0, start = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '?') { questions.push(text.slice(start, i + 1)); start = i + 1; } else if ('.!:,\n'.includes(c)) start = i + 1;
    }
    const asksSomething = questions.some((q) => !EMOTION.test(q) && !/\b(why|what'?s wrong with) (me|does everyone|do people)\b|למה (?:כולם|אף אחד|אני)/i.test(q));
    if (text.length <= 400 && EMOTION.test(text) && !TASK_ASK.test(text) && !asksSomething) return { type: 'unclear', confidence: 0, source: 'personal', keys: [], signals: ['personal: feelings'], askModel: false };
    // Material pasted with no request yet ("paste first, type second"): wait for the request (round 22: a pasted
    // JSON with no ask was "clearly hard", and auto-switch moved to deep thinking before the user typed anything).
    if (A.typedRequest && text.length > 300) {
      const r = A.typedRequest(text, 300);
      if (r.pasted && r.noAsk) return { type: 'unclear', confidence: 0, source: 'waiting', keys: [], signals: ['waiting for the request'], askModel: false };
    }
    const k = A.classify(text);
    // A clear writing or code request about a video ("write a script for my video") stays what it is.
    // A question inside a picture request ("which model would you recommend?") doesn't make it an analysis task (user's
    // chat, 23 Dec): only a sure writing or code request about media stays what it is.
    const sure = wordsAreSure(k) && (k.type === 'writing' || k.type === 'code');
    // A long or 3D film is no single generation: the work is planning it (script, scenes, consistency), which is where a
    // stronger reasoning level helps. ChatGPT itself recommended High for "a 2-minute 3D movie" (user's chat, 23 Dec).
    if (!sure && k.type !== 'code' && mediaRequest(text) && mediaKind(text) === 'video' && LONG_VIDEO.test(text)) return { type: 'analysis', confidence: 0.6, source: 'words', keys: [], signals: k.signals.concat('long video: planning'), askModel: false };
    if (!sure && k.type !== 'code' && mediaRequest(text)) return { type: 'unclear', confidence: 0, source: 'media', media: mediaKind(text), keys: [], signals: ['media request'], askModel: false };
    // A short how-to about a phone or an app, with no code in it, is a short question.
    if (!sure && text.length <= 140 && DEVICE.test(text) && HOW_TO.test(text) && !/[{};=<>]|```/.test(text)) return { type: 'short', confidence: 0.6, source: 'words', keys: [], signals: ['device how-to'], askModel: false };
    // Asking for a keyboard shortcut is a lookup, however much setup comes with it ("in Excel what's the shortcut to
    // bold text? I use Windows 11, Office 365…").
    if (!sure && text.length <= 240 && /\b(keyboard )?shortcuts?\b|קיצור(י)? (מקשים|מקלדת)/i.test(text) && /\?|\b(what|how|which)\b|(^|\s)(מה|איך|איזה)(\s|$)/i.test(text) && !/[{};=<>]|```/.test(text)) return { type: 'short', confidence: 0.6, source: 'words', keys: [], signals: k.signals.concat('asks for a shortcut'), askModel: false };
    if (wordsAreSure(k)) return { type: k.type, confidence: k.confidence, source: 'words', keys: k.keys, signals: k.signals, askModel: false };
    // "Give me an idea for dinner", "תן רעיון לארוחת ערב": a quick suggestion, not "?" (10-agent review, 23 Dec).
    if (k.type === 'short' && text.length <= 90 && IDEA_ASK.test(text)) return { type: 'short', confidence: 0.6, source: 'words', keys: [], signals: k.signals.concat('asks for an idea'), askModel: false };
    const e = A.examplesClassify ? A.examplesClassify(text) : null;
    // "Write an algorithm", "תכתוב לי ניתוח מעמיק": the only writing word is the verb, and the words name code or
    // analysis. The words win over the examples there (30-agent test, 23 Dec: both were read as writing).
    const wHits = (k.signals.find((x) => /^writing: /.test(x)) || '').replace(/^writing: /, '').split(/,\s*/).filter(Boolean);
    const sc = k.scores || {};
    const named = ['code', 'analysis'].includes(k.type) ? k.type : ((sc.code || 0) > (sc.writing || 0) || (sc.analysis || 0) > (sc.writing || 0)) ? ((sc.code || 0) >= (sc.analysis || 0) ? 'code' : 'analysis') : null;
    if (e && e.type === 'writing' && named && wHits.length && wHits.every((x) => WRITE_VERB.test(x))) {
      return { type: named, confidence: 0.5, source: 'words', keys: k.keys, signals: k.signals.concat('only the verb says writing'), askModel: true };
    }
    // The examples name a type that none of the message's words point to, or the words already chose code over
    // writing ("an email, then a Bash script"): the words win (30-agent test round 2, 24 Dec: mixed requests were
    // read by their first clause only). Only for a request in parts ("..., then ...").
    const hitTypes = ['code', 'analysis', 'writing', 'summary'].filter((x) => k.signals.some((g) => g.startsWith(x + ': ')));
    const multiPart = /\b(and then|then|after that|afterwards)\b|(^|\s)(ואז|אחר כך|אחרי זה|ולאחר מכן)(\s|$)/i.test(text);
    if (e && e.prob >= EXAMPLES_MIN && multiPart && hitTypes.length && !k.signals.includes('only a noun points to the type') && (!hitTypes.includes(e.type) || (e.type === 'writing' && k.signals.includes('mixed: code wins')))) {
      const top = k.signals.includes('mixed: code wins') ? 'code' : hitTypes.slice().sort((a, b) => (sc[b] || 0) - (sc[a] || 0))[0];
      if (top !== e.type) return { type: top, confidence: 0.5, source: 'words', keys: k.keys, signals: k.signals.concat('words over examples'), askModel: true };
    }
    if (e && e.prob >= EXAMPLES_MIN) {
      const type = e.type === 'code' && !CODE_HINT.test(text) ? 'analysis' : e.type;
      return { type, confidence: e.prob, source: 'examples', keys: [], signals: k.signals.concat('examples'), askModel: true };
    }
    // "Explain ..." with nothing else to go on is a request to explain something: analysis, not "?" (10-agent test).
    if (/\bexplain\b|(^|\s)ו?(תסביר|תסבירי|להסביר)(\s|$)/i.test(text) && !k.signals.includes('needs context')) return { type: 'analysis', confidence: 0.4, source: 'words', keys: [], signals: k.signals.concat('asks to explain'), askModel: true };
    // A plain question ("whats the minimum ceiling height for a habitable room under the IRC") or a request for a
    // recipe or one line of text is a task, not "?" (QA, 26 Dec: three such asks got no advice).
    if (text.length <= 200 && !text.includes('\n') && /^\s*(what|whats|what's|how|hows|how's|which|who|when|where|is|are|can|does|do)\b|^\s*[וש]?(מה|איך|כמה|איזה|איזו|מי|מתי|איפה|האם)(\s|$)/i.test(text)) return { type: 'short', confidence: 0.4, source: 'words', keys: [], signals: k.signals.concat('a plain question'), askModel: true };
    if (text.length <= 200 && /\b(recipe|one line|a line|a sentence|a caption|a toast|a note)\b|(^|\s)(מתכון|שורה|משפט|ברכה)(\s|$)/i.test(text)) return { type: 'writing', confidence: 0.4, source: 'words', keys: [], signals: k.signals.concat('asks for a bit of text'), askModel: true };
    return { type: 'unclear', confidence: e ? e.prob : 0, source: 'none', keys: k.keys, signals: k.signals, askModel: true };
  }

  const api = { detect, EXAMPLES_MIN, wordsAreSure, mediaRequest, chatOnly };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
