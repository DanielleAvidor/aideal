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

  // Asking for a picture, video, song or voice: a separate tool makes it, not a stronger model, so no advice.
  const MEDIA = /(^|[^\u0590-\u05FF])[והבכלמש]{0,2}(סרטון|סרטונים|וידאו|אנימציה|לוגו|איור|איורים|לחן|מנגינה|קריינות|תמונה\s+של|תמונות\s+של|תצייר|תציירי|לצייר|צייר|ציירי)(?=$|[^\u0590-\u05FF])|\b(video|videos|animation|logo|illustration|drawing|voiceover|voice-over|melody|image of|picture of|photo of|draw)\b/i;
  const MEDIA_ASK = /(תיצור|תיצרי|ליצור|צור|צרי|נבנה|לבנות|תבנה|תבני|נעשה|שנעשה|תעשה|תעשי|לעשות|תכין|תכיני|להכין|הכן|תפיק|תפיקי|להפיק|תצייר|תציירי|לצייר|צייר|ציירי|\b(generate|create|make|draw|render|design|produce|animate)\b)/i;
  // Thanks, ok, a thumbs-up: no task, so no advice (round 19: a switch prompt on "תודה" was noise).
  const CHAT = /^\s*(תודה( רבה)?|תודה!+|תודות|סבבה|אחלה|מעולה|מושלם|יופי|אוקיי?|אוקי|בסדר|כן|לא|נהדר|וואו|thanks?( a lot| so much)?|thank you|thx|ty|ok(ay)?|cool|great|perfect|nice|got it|yes|no|👍|🙏|❤️|😊)[\s!.,🙏❤️😊👍]*$/i;
  function chatOnly(text) { return CHAT.test(text || ''); }
  // Everyday device how-to ("how do I make the letters bigger on my phone"): a quick answer, not code.
  const DEVICE = /(טלפון|פלאפון|אייפון|סמסונג|אנדרואיד|וואטסאפ|ווטסאפ|ווצאפ|אינסטגרם|פייסבוק|טיקטוק|iphone|android|samsung|whatsapp|instagram|facebook|tiktok)/i;
  const HOW_TO = /(^|\s)(איך|איפה|מה עושים|למה לא|מה עוד|מה לבדוק)(\s|$)|לא מראה|לא עובד|לא מצליח|\bhow (do|can|to)\b|\bwhere (do|is|are)\b|\bnot (working|showing)\b|\bdoesn't work\b/i;
  // A brief for a campaign or a script mentions a video but asks for text: not a media request (10-agent test).
  const TEXT_BRIEF = /תסריט|קונספט|קמפיין|סלוגן|פוסטים|קופי|\b(script|concept|campaign|brief|slogan|copy|storyboard)\b/i;
  // The example model called legal and privacy questions code ("software that logs keystrokes"). Code needs a sign of code.
  const CODE_HINT = /[{};=<>`]|\(\)|\b(code|function|script|bug|error|python|javascript|typescript|java|sql|query|regex|excel|formula|api|json|html|css|git|docker|bash|terminal|postgres|mysql|pandas|react|node|npm|class|method|variable|compile|deploy|server|database|repo|button|screen|layout|scroll|website|web ?page|navbar|font|mobile)\b|קוד|באג|פונקציה|סקריפט|שאילתה|אקסל|נוסחה|גיט|שרת|פייתון/i;
  const MEDIA_KIND = [['video', /סרטון|סרטונים|וידאו|אנימציה|video|animation/i], ['audio', /לחן|מנגינה|קריינות|melody|voice/i]];
  function mediaKind(text) { for (const [k, r] of MEDIA_KIND) if (r.test(text)) return k; return 'image'; }
  function mediaRequest(text) {
    const t = (text || '').slice(0, 400);
    return MEDIA.test(t) && MEDIA_ASK.test(t) && !TEXT_BRIEF.test(t);
  }

  // -> { type, confidence, source: 'words' | 'examples' | 'none' | 'media', keys, askModel }
  function detect(text) {
    const A = root.AIdeal;
    if (chatOnly(text)) return { type: 'unclear', confidence: 0, source: 'chat', keys: [], signals: ['chat'], askModel: false };
    const k = A.classify(text);
    // A clear writing or code request about a video ("write a script for my video") stays what it is.
    const sure = wordsAreSure(k) && k.type !== 'unclear' && k.type !== 'short';
    if (!sure && k.type !== 'code' && mediaRequest(text)) return { type: 'unclear', confidence: 0, source: 'media', media: mediaKind(text), keys: [], signals: ['media request'], askModel: false };
    // A short how-to about a phone or an app, with no code in it, is a short question.
    if (!sure && text.length <= 140 && DEVICE.test(text) && HOW_TO.test(text) && !/[{};=<>]|```/.test(text)) return { type: 'short', confidence: 0.6, source: 'words', keys: [], signals: ['device how-to'], askModel: false };
    if (wordsAreSure(k)) return { type: k.type, confidence: k.confidence, source: 'words', keys: k.keys, signals: k.signals, askModel: false };
    const e = A.examplesClassify ? A.examplesClassify(text) : null;
    if (e && e.prob >= EXAMPLES_MIN) {
      const type = e.type === 'code' && !CODE_HINT.test(text) ? 'analysis' : e.type;
      return { type, confidence: e.prob, source: 'examples', keys: [], signals: k.signals.concat('examples'), askModel: true };
    }
    // "Explain ..." with nothing else to go on is a request to explain something: analysis, not "?" (10-agent test).
    if (/\bexplain\b|(^|\s)ו?(תסביר|תסבירי|להסביר)(\s|$)/i.test(text) && !k.signals.includes('needs context')) return { type: 'analysis', confidence: 0.4, source: 'words', keys: [], signals: k.signals.concat('asks to explain'), askModel: true };
    return { type: 'unclear', confidence: e ? e.prob : 0, source: 'none', keys: k.keys, signals: k.signals, askModel: true };
  }

  const api = { detect, EXAMPLES_MIN, wordsAreSure, mediaRequest, chatOnly };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
