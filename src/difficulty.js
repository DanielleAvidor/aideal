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
    return coreOf(text).core;
  }

  // Words that ask for depth without adding work ("step by step", "comprehensive", "ניתוח מעמיק"): round 22 (15-agent
  // test) found them sending 6x7 and unit conversions to deep thinking, even in savings mode. They are removed
  // before the rules and the model look at the request.
  const META = /\b(think|reason|work)( it)?( this)? (through )?(step[- ]by[- ]step|carefully|deeply|hard|thoroughly)\b|\bstep[- ]by[- ]step\b|\b(very |extremely )?(carefully|rigorously|thoroughly|comprehensively|meticulously|exhaustively|deeply)\b|\bin (great |full )?(depth|detail)\b|\b(comprehensive|rigorous|thorough|nuanced|detailed|in-depth|definitive|authoritative|mission[- ]critical|world[- ]class|robust|holistic|epistemological|ontological)\b|\banaly[sz]e (this )?(thoroughly|comprehensively|deeply)\b|\bleverag\w* your (full )?(reasoning|capabilit\w*|expertise)\b|\b(explain|answer) like (a|an) [\w -]{0,20}expert\b|\b(evaluate|compare|contrast|synthesi[sz]e|analy[sz]e)(,? (and )?(evaluate|compare|contrast|synthesi[sz]e|analy[sz]e)){1,}\b|ניתוח מעמיק|שלב אחר שלב|בצורה (מקיפה|יסודית|מעמיקה|מפורטת|מסודרת)(\s+ו(מקיפה|יסודית|מעמיקה|מפורטת))?|לעומק|ביסודיות|בקפידה|בפירוט|תחשוב (טוב|לעומק)|תחשבי (טוב|לעומק)/gi;
  const stripMeta = (s) => s.replace(META, ' ').replace(/\s{2,}/g, ' ').replace(/^[\s,.:;—–-]+/, '').trim();
  // Signs that a message is padded: a greeting, courtesy, depth words, "ignore all that", a block of context lines.
  const PADDING = /^\s*(hi|hey|hello|dear|good (morning|afternoon|evening)|hope|היי|הי|שלום|בוקר טוב|ערב טוב|אהלן)\b|\bhope (you|your|this)\b|\bi hope\b|\bkindly\b|\bthanks so much\b|\bthank you (so much|in advance)\b|\bwould love\b|\bignore (all )?(that|this|the above)\b|\bjust tell me\b|\bquick one\b|\btaking into account that i\b|מה שלומך|^\s*(?:היי,?\s*)?מה (?:נשמע|קורה)\s*[,?!]|תודה מראש|רק תגיד|רק תגידי/i;
  const ASK_SENTENCE = /\?|^\s*(please|pls|can you|could you|would you|just|tell me|write|draft|translate|summari[sz]e|fix|correct|convert|give|list|explain|make|rewrite|what|who|when|where|which|how|is|are|does|do|did)\b|(^|\s)ו?(תכתוב|תכתבי|כתוב|כתבי|תתרגם|תתרגמי|תרגם|תסכם|תסכמי|תתקן|תתקני|תסביר|תסבירי|תן|תני|תכין|תכיני|תנסח|תנסחי|מה|איך|כמה|מי|מתי|איפה|האם)(\s|$)/i;
  const CODE_LIKE = /[;{}]\s*$|^\s*(def|function|class|import|return|const|let|var|for|if|while)\b|=>/;
  const DATA_LINE = (l) => l.length < 200 && (l.match(/[,\t|]/g) || []).length >= 2;
  // The part of the message that holds the task: what the user typed (request.js), without depth words, without
  // pasted rows of data or code, and, when the message is padded, only the sentence that asks.
  const LIGHT_HEAD = /\b(summari[sz]e|sum (this|it) up|tl;?dr|shorten|condense|translate|rewrite|rephrase|reword|proofread|fix (the |my )?(grammar|spelling|typos)|make (this|it) (sound )?(more|less)|turn (this|these|it|my)\b[^:]{0,40}\binto)\b|(^|\s)[ו]?(תסכם|תסכמי|סכם|סכמי|תמצת|תמצתי|תקצר|תקצרי|קצר|תתרגם|תתרגמי|תרגם|תרגמי|תנסח|תנסחי|נסח|תשכתב|תשכתבי|תתקן|תתקני)(\s|$)/i;
  function coreOf(text) {
    let typed = typedRequest(text, 300, { voice: false }).request;
    // A description typed before pasted code or logs belongs to the request too ("random 502s under load, 1 in 50
    // requests … here's the config: <config> what's causing it?"): only the line after the paste was read (QA, 26 Dec).
    const all = (text || '').split('\n');
    // The paste starts at a code line or at two data lines in a row; a prose line with two commas is no paste (QA 20).
    const firstPaste = all.findIndex((l, i) => CODE_LIKE.test(l) || (DATA_LINE(l) && i + 1 < all.length && DATA_LINE(all[i + 1])));
    let lead = '';
    if (firstPaste > 0) {
      const before = all.slice(0, firstPaste).join('\n').trim();
      const pasteAt = all.slice(0, firstPaste).join('\n').length;
      const typedAt = (text || '').lastIndexOf(typed.trim().slice(0, 40));
      if (before && before.length <= 700 && !before.includes('\n') && all.length - firstPaste >= 3) {
        lead = before;
        if (typedAt > pasteAt && !typed.includes(before.slice(0, 40))) typed = lead + '\n' + typed;
      }
    }
    let req = typed;
    // Rows of data or code inside a short message are material, not requirements: their commas and numbers made
    // "turn this into a markdown table" hard (round 22).
    // "Summarize in 2 lines: <text>", "תרגם לאנגלית: <text>": a short light ask with its material after the colon on the
    // same line. The material's commas and numbers are not requirements (QA, 26 Dec: "summarize in 2 lines: …" went to
    // deep thinking). Not when the ask adds a second job ("…and explain what's hard in it").
    const inline = req.match(/^([^:\n]{3,90}):\s+(\S[\s\S]{40,})$/);
    if (inline && LIGHT_HEAD.test(inline[1]) && !/\?\s*\S{0,3}\s*$|\b(should i|what should|do you think|what would you|is it worth)\b|מה כדאי|מה לעשות|מה דעתך|האם כדאי/i.test(inline[2].slice(-250)) && !/\b(explain|why|analy[sz]e|flag|risks?|evaluate|critique|and then|then)\b|ותסביר|ותסבירי|תסביר|למה|ותנתח|סיכונים/i.test(inline[1])) req = inline[1];
    const lines = req.split('\n');
    const kept = lines.filter((l) => !DATA_LINE(l) && !CODE_LIKE.test(l));
    if (kept.length && kept.length < lines.length && lines.length - kept.length >= 2) req = kept.join('\n');
    // The typed description before a paste stays, even with commas in it (QA 20, 26 Dec).
    if (lead && !req.includes(lead.slice(0, 40))) req = lead + '\n' + req;
    // Short quoted phrases are mentioned, not asked for: "is it better to say 'pricing strategy' or 'price strategy'?"
    req = req.replace(/"[^"\n]{1,40}"|“[^”\n]{1,40}”|'[^'\n]{3,40}'(?=\s|[?.,!]|$)/g, '"…"');
    const stripped = stripMeta(req) || req;
    let core = stripped;
    let padded = false;
    // Depth words alone are only removed; the request is shortened only when it is padded with chit-chat (round 23:
    // "Think carefully: a bat and a ball..." lost its numbers, and a greeting dropped a whole Stripe script).
    if (PADDING.test(req)) {
      // The last sentence that asks, and what follows it.
      const parts = stripped.split(/(?<=[.!?])\s+|\n+|\s+[—–]\s+|:\s+/).map((x) => x.trim()).filter(Boolean);
      let i = parts.length - 1;
      while (i > 0 && !ASK_SENTENCE.test(parts[i])) i--;
      const ask = parts.slice(i).join(' ');
      const before = parts.slice(0, i).join(' ');
      // Only when what comes before adds no requirement of its own.
      const content = ['reasoning', 'puzzle', 'estimate', 'elusive', 'causes', 'judge', 'tradeoffs', 'decision', 'scenario', 'structured']
        .some((k) => RULES[k].test(before)) || numbersIn(before.replace(/(^|\s)\d+[.)](?=\s)/g, ' ')) >= 3 || (RULES.designVerb.test(before) && RULES.design.test(before)) || /\b(must|exactly|has to|constraints?|requirements?)\b|חייב|בדיוק|דרישות/i.test(before);
      // What comes before must be chit-chat: no task words, no stakes, no numbers. And the ask must stand alone: "can
      // you write it?", "which is better?" or "what can I do?" point back at what came before.
      const A = root.AIdeal || {};
      const k = A.classify ? A.classify(before) : { type: 'unclear', signals: [] };
      const chatter = (k.type === 'unclear' || (k.type === 'short' && (k.signals || []).some((x) => /no other signal|no signal/.test(x))))
        && !stakesOf(before) && numbersIn(before) < 2 && !/\b(i need|i want|i'?m (building|writing|working|trying)|we need|our|my (app|code|site|team|boss|landlord|doctor|dad|mom|son|daughter|wife|husband))\b|אני צריך|אני צריכה|אני רוצה|אני בונה|שלנו|שלי (?:באפליקציה|בקוד|באתר)/i.test(before);
      const pointsBack = /^(so,? |ok,? |and )?(can|could|would) you (do|write|help( me)?( with)?|fix|make|build) (it|this|that|them)\b|^(which|what) (is|would be) (better|best)\??$|^what (can|should) i do\??$|^how should i (structure|do|handle|approach) (it|this|that)\??$|^(any|thoughts|ideas|advice)\??$|^(can|could) you( help)?\??$|^מה (?:לעשות|עושים|עדיף)\??$|^(?:אתה יכול|את יכולה|תוכל|תוכלי)(?: לעזור)?\??$/i.test(ask.trim());
      const dismissed = /\bignore (all )?(that|this|the above)\b|\bnever ?mind\b|\bforget (all )?(that|this)\b|לא משנה,|תתעלם/i.test(req);
      if (i > 0 && ask.length >= 6 && !pointsBack && (dismissed || (!content && chatter))) { core = ask; padded = true; }
    }
    return { typed, core, padded };
  }

  // High stakes: medicine, law and big money decisions. A wrong answer costs more than quota, so never the light
  // model, and never a step down that says "enough" (round 22: "chest pain left arm numb, take aspirin?" -> Haiku).
  // Round 23 (re-test of 1.0.10): the first lists matched only the regression set's words; these cover common
  // emergencies, diagnoses, drugs, substances, children and both languages, with Hebrew prefixes.
  const HP = '(?:^|[^\\u0590-\\u05FF])[והבלשמכ]{0,2}';
  const HE = '(?=$|[^\\u0590-\\u05FF])';
  const heW = (w) => new RegExp(HP + '(?:' + w + ')' + HE, 'i');
  const MED_STRONG_EN = /\bheat ?stroke\b|\b(isn'?t|is not|stopped|not|won'?t start) breathing\b|\b(isn'?t|is not|not|won'?t|wont) (responding|responsive|waking up|wake up)\b|\boverdos\w*|\b(took|swallowed|has taken|have taken)\b[^.?]{0,25}\b(\d{2,}|a whole bottle|the whole bottle|all (of )?(his|her|my|their|the))\b[^.?]{0,30}\b(pills?|tablets?|capsules?|xanax|tylenol|ibuprofen|advil|sleeping|meds|medication)\b|\bheart attack\b|\bcardiac arrest\b|\bchoking\b|\bnot breathing\b|\b(lips?|face|skin) (is |are |turning |turned |went )?(blue|gray|grey)\b|\bblue lips\b|\bhead injury\b|\bconcussion\b|\b(hit|banged|bumped|struck) (his|her|my|their|the back of (his|her|my)) head\b|\bfell\b[^.?]{0,40}\bhead\b|\bvomit\w*\b[^.?]{0,40}\b(head|fell|fall)\b|\bblood pressure\b[^.?]{0,20}\b\d{2,3}\s*\/\s*\d{2,3}\b|\b\d{3}\s*\/\s*1\d{2}\b|\ballergic reaction\b|\bcan'?t wake (him|her|them)\b|\b(dementia|alzheimer'?s)\b[^.?]{0,60}\b(wander\w*|missing|lost|gone|left the house)\b|\bchest (pain|pressure|tightness)\b|\bpain (in|radiating to) (my |his |her )?(left )?(arm|jaw|chest)\b|\b(arm|face|leg) (is |went |going )?numb\b|\bnumb(ness)? in\b|\bcan'?t breathe\b|\bshort(ness)? of breath\b|\bseizures?\b|\bstroke\b|\bslurred\b|\bface (is )?droop\w*|\boverdos\w*|\btook too many\b|\bpoison\w*|\bswallowed\b|\bdrank (some )?(bleach|detergent|cleaner|antifreeze|alcohol)\b|\bunconscious\b|\bpassed out\b|\bnot respond\w*\b|\bunresponsive\b|\bblood in\b|\bcoughing (up )?blood\b|\bbleeding (a lot|heavily|won'?t stop)\b|\bcold turkey\b|\banaphyla\w*|\bstiff neck\b|\blethargic\b|\bfever (of )?\d{2}|\bheart rate (of )?\d+|\bresting heart rate\b|\bcancer\b|\bchemo\w*|\boncolog\w*|\btumou?r\b|\bbiopsy\b|\bdiagnosed\b|\bsurgery\b|\bsuicid\w*|\bmix(ing)? (bleach|ammonia)\b|\bbleach and (vinegar|ammonia)\b|\b(lips?|tongue|throat|face) (is |are )?(swelling|swollen)\b|\b(blood )?(sugar|glucose)\b[^.?]{0,30}\b\d{2,3}\b|\b(ate|swallowed|got into|chewed)\b[^.?]{0,40}\b(pills?|tablets?|meds|medicine|gummies|vitamins|batteries|button battery|pods?)\b|\bspeech (is |was |went |sounds? )?(weird|slurred|strange|off|garbled)\b|\bone side of (his|her|my|the) face\b|\b(type 1|type 2|diabetic|diabetes)\b[^.?]{0,60}\b(dizzy|faint|reads?|\d{3})\b|\bworst headache\b|\b(accutane|isotretinoin)\b[^.?]{0,80}\bpregnan|\bpregnan\w*\b[^.?]{0,80}\b(accutane|isotretinoin)\b|\b\d+ units\b[^.?]{0,60}\b(twice|double|by accident|accidentally)\b|\b(took|taken|take) (it|them|his|her|my \w+) twice\b|\byesh li kaev\b|\bkaev rosh\b|\b(drive|driving)\b[^.?]{0,30}\bafter\b[^.?]{0,20}\b(beers?|drinks?|glasses of wine|shots?)\b/i;
  const MED_STRONG_HE = heW('מכת חום|מנת יתר|לא מגיב|לא מגיבה|לא מתעורר|לא מתעוררת|(?:לקחתי|לקח|לקחה|בלעתי|בלע|בלעה) (?:\\S+ )?\\d{2,} (?:כדורי|כדורים|טבליות)\\S*|התקף לב|דום לב|נחנק|נחנקת|לא נושם|לא נושמת|שפתיים כחולות|(?:השפתיים|הפנים) (?:שלו |שלה )?(?:כחולות|כחולים|הכחילו)|מכה (?:חזקה )?בראש|חבטה בראש|נפל(?:ה)? (?:\\S+ ){0,3}(?:על|ב)?(?:ה)?ראש|זעזוע מוח|שת(?:ה|תה|יתי) (?:\\S+ ){0,3}(?:אקונומיקה|חומר ניקוי|נוזל כביסה|נוזל כלים|אנטיפריז|נפט)|תגובה אלרגית|לחץ דם (?:של )?\\d{2,3}|כאב(?:ים)? (?:חזק(?:ים)? )?ב?חזה|לחץ ב?חזה|יד (?:שמאל )?(?:נרדמת|רדומה|מאובנת)|נימול|קוצר נשימה|התעלפ\\S*|פרכוס|פרכוסים|שבץ|מנת יתר|הרעלה|בלעה?|בלעתי|בלענו|דימום|מדמם|מדממת|הקיא|הקיאה|מקיא|מקיאה|לא מגיב|לא מגיבה|מדבר(?:ת)? (?:לא ברור|מוזר)|הפה (?:שלו |שלה )?עקום|חום (?:של )?\\d\\d|סרטן|כימותרפיה|אונקולוג\\S*|גידול (?:בראש|בשד|במוח|סרטני|שפיר|ממאיר)|ביופסיה|אובחן|אובחנה|(?:לפני|אחרי) (?:ה)?ניתוח|ניתוח (?:לב|ברך|גב|לייזר|קיסרי|בריאטרי|ב(?:ברך|גב|לב|כתף|עין|ירך|ראש))|חדר מיון|(?:ב|ל)מיון|כאבים? (?:ב|של )?חזה|מקרינ\\S* (?:ל|אל )?(?:ה)?יד|סוכר (?:של |ב-?|הוא |היה )?\\d{2,3}|(?:השפה|הלשון|הפנים|הגרון) (?:שלו |שלה |שלי )?(?:מתנפח\\S*|נפוח\\S*)|לנהוג אחרי (?:\\S+ )?(?:בירות|בירה|כוסות|שתייה)');
  const MED_DRUG = /\b(warfarin|coumadin|eliquis|xarelto|ibuprofen|advil|motrin|tylenol|acetaminophen|paracetamol|aspirin|nyquil|benadryl|lithium|metformin|lisinopril|sertraline|zoloft|prozac|fluoxetine|lexapro|escitalopram|cipralex|xanax|alprazolam|valium|ambien|methotrexate|insulin|antibiotics?|amoxicillin|opioids?|oxycodone|tramadol|adderall|ritalin|ssris?|benzos?|melatonin|statins?|prednisone|naproxen|antidepressants?|blood thinners?|sleeping pills?|medications?|medicine|meds|pills?|prescriptions?|dose|dosage|doses|mg|mcg)\b|\bamox\w*|\b\w+cillin\b|\b\w+mycin\b|\bibupro\w*/i;
  const MED_DRUG_HE = heW('אספירין|איבופרופן|פרצטמול|וורפרין|קומדין|אמוקסיצילין|אוגמנטין|אנטיביוטיקות|מינונים|כדורי|ציפרלקס|פרוזק|סרוקסט|לוסטרל|קונצרטה|ליריקה|תרופה|תרופות|תרופת|(?:לקחת|לקחתי|לקח|לקחה|בלעתי|בלע|בלעה) (?:את )?(?:ה)?(?:\\d+ )?(?:כדור(?:ים)?|הכדורים)|כדור(?:ים)? (?:נגד|של|למניעת)|מינון|מ"ג|ליתיום|אדוויל|אקמול|נורופן|אופטלגין|קומדין|ריטלין|ונטולין|אנטיביוטיקה|אינסולין|כדור שינה|כדורי שינה|משכך כאבים|סירופ');
  const MED_ACT = /\b(interact\w*|combin\w*|(right|correct|safe|usual|max) dos(e|age|es)|\d+[- ]?(year|yr|month)s?[- ]?old|can i|could i|ok to|okay to|safe|dangerous|should i|is it (ok|fine|bad|safe)|together|with (my|a|alcohol|beer|wine)|after \d+ (beers?|drinks?|glasses)|mix\w*|stop(ping|ped)?|quit(ting)?|give (him|her|my|them|it|a)|max(imum)?|how much|how many|accidentally|missed|for (a|my) (\d+ ?(lb|kg|pound)|child|kid|toddler|baby|dog|cat))\b/i;
  const MED_ACT_HE = heW('תינוק|לתינוק|לתינוקת|לילד|לילדה|במשקל|קילו|ק"ג|בבת אחת|אפשר|מותר|ביחד|יחד עם|להפסיק|הפסקתי|כמה מותר|כמה לתת|בטוח|מסוכן|לתת ל\\S+|בטעות|אחרי (?:בירה|יין|אלכוהול)|לשלב');
  const PREGNANT = /\bpregnan\w*|\bbreastfeed\w*|\bnursing\b|בהריון|הריון|מניקה/i;
  const SUBSTANCE = /\b(alcohol|beers?|wine|drinks?|weed|cannabis|caffeine)\b|אלכוהול|בירה|יין|שתיתי/i;
  const LEGAL_EN = /\bstatute of limitations?\b|\bbreach of contract\b|\b(is|it'?s|be|are) (it |this |that |they )?(il)?legal(ly)?\b|\blegally\b|\b(un)?lawful(ly)?\b|\b(gdpr|hipaa)\b[^.?]{0,60}\b(complian\w*|appl\w*|requir\w*|allowed|can (we|i)|violat\w*|breach\w*|consent|keep|retain|share|delete|dpa)\b|\bunder (the )?(gdpr|hipaa)\b|\bredlin\w*|\bmark ?up (this|the|these) (clause|contract|agreement|terms)\w*|\brestraining order\b|\bprotective order\b|\bprobate\b|\bpower of attorney\b|\bguardianship\b|\bconservatorship\b|\bhague convention\b|\b(abduct\w*|took)\b[^.?]{0,40}\b(child|kids?|son|daughter)\b[^.?]{0,40}\b(abroad|country|overseas)\b|\b(contract|clause|lease|agreement|terms|nda|indemnit\w*)\b[^.?]{0,100}\b(risk\w*|red flags?|could (hurt|cost) (me|us)|watch out|anything (bad|wrong|unusual)|must not miss|don'?t miss|before (signing|i sign|we sign)|we sign)\b|\bcustody\b|\bwithout (the other parent'?s|my|his|her) consent\b|\bsue\b|\bsued\b|\blawsuit\b|\bsubpoena\b|\bserved\b[^.?]{0,30}\bpapers\b|\bdivorce\b|\bdui\b|\bdwi\b|\bpolice\b|\bcops?\b|\bsearch my (car|house|phone)\b|\bevict\w*|\b(landlord|tenant)\b[^.?]{0,60}\b(evict\w*|sue|court|illegal|rights?|deposit|withhold\w*|lock\w* (me )?out|break(ing)? (the|my) lease)\b|\b(security )?deposit\b[^.?]{0,40}\b(back|keep|kept|return)|\bbreak (my|the) lease\b|\blease\b[^.?]{0,30}\b(early|break|terminat)|\bhoa\b|\bappeal\b|\bticket\b[^.?]{0,20}\b(fight|contest|appeal)|\bwrongful(ly)? (termination|dismissal)\b|\bfired (me|for)\b|\bfire (me|someone|an employee|her|him|them) (for|because|over)\b|\b(unpaid|didn'?t pay( me)?|hasn'?t paid( me)?) (wages|salary|overtime)\b|\birs\b|\btax (audit|debt|evasion|on)\b|\bdeport\w*|\bimmigration\b|\bvisa (denied|status|overstay)\b|\barrest\w*|\bcriminal record\b|\balimony\b|\bchild support\b|\brecord (a |the )?(phone )?calls?\b|\bnon-?compete\b|\bbefore (i|we) sign\b|\bsign (this|the) contract\b|\bchanged the locks\b|\b(employer|boss|company|work)\b[^.?]{0,40}\b(refus\w*|won'?t|isn'?t|not|withhold\w*|didn'?t|never)\b[^.?]{0,20}\b(pay|paying|paid|wages|salary|overtime)\b|\b(landlord|employer|boss|rent|wages|lease|deposit|overtime)\b[^?]{0,80}\b(is (this|it|that) (even )?legal|legal\?|my rights)|\b(is (this|it|that) (even )?legal|my rights)\b[^?]{0,80}\b(landlord|employer|boss|rent|wages|lease|deposit|overtime)\b/i;
  const LEGAL_HE = heW('צו הרחקה|צו הגנה|אפוטרופסות|אפוטרופוס|ייפוי כוח מתמשך|(?:הגרוש|הגרושה|האקס|האקסית) (?:שלי )?(?:לא מחזיר|לא מחזירה|לקח|לקחה)(?: את)? (?:ה)?ילדים|ירושה|בירושה|צוואה|ייפוי כוח|בלי הסכמה שלי|ללא הסכמתי|משמורת|תביעה|תביעת|לתבוע|תובע|תובעים|תובעת|לא שילם לי (?:\\S+ )?משכורת|לא שילמו לי (?:\\S+ )?משכורת|פיטורים|לפטר|פיטרו|פוטרתי|פוטרה|פיצויי|פיצויים|גירושין|להתגרש|מזונות|צוואה|הוצאה לפועל|עורך דין|עורכת דין|נעצרתי|נעצר|נעצרה|משטרה|שוטר|שוטרים|(?:ה)?פיקדון (?:של|מ)?(?:ה)?(?:דירה|שכירות)|(?:בעל|בעלת) הבית (?:לא מחזיר|מסרב|רוצה לפנות|מאיים|נכנס)|לערער|ערעור|דוח (?:חניה|תנועה|מהעירייה)|זכויות שלי|הזכויות שלי|בית משפט|בית המשפט|זימון (?:ל)?דיון|זימון לבית|כתב תביעה|(?:בעל|בעלת) (?:ה)?דירה (?:לא מחזיר|לא מחזירה|מסרב|מסרבת|רוצה לפנות|מאיים|נכנס)|לא מחזיר(?:ה)? (?:\\S+ )?(?:את )?(?:ה)?פיקדון');
  const CONTRACT_HE = /(חוזה|הסכם)[^?.]{0,80}(סיכון|סיכונים|ללקוח שלי|לטובת הלקוח|תיקונים)|(סיכון|סיכונים|תיקונים)[^?.]{0,60}(חוזה|הסכם)|(סעיף|הסעיף|סעיפים|הסעיפים)[^?.]{0,80}(ללקוח שלי|לטובת הלקוח)|(חוזה|הסכם)[^?.]{0,80}(לחתום|חותם|חותמת|סעיפים בעייתיים|בעייתי|לדאוג|מלכודת)|(לחתום|חותם|חותמת)[^?.]{0,40}(חוזה|הסכם)/;
  const MONEY = /\bmortgage\b|\binvest(ing|ment)?\b[^.?]{0,30}(\$|\d|money|savings|stocks?|crypto|bitcoin|fund|etf|house|apartment|account)|\b(stocks?|crypto|bitcoin|etfs?|index funds?)\b[^.?]{0,40}\b(buy|sell|invest|put)\b|\b(buy|sell|invest|put|move)\b[^.?]{0,40}\b(stocks?|shares|crypto|bitcoin|etfs?|index funds?)\b|\b(emergency fund|savings|nest egg|life savings)\b[^.?]{0,40}\b(into|in|on)\b|\bretirement\b|\bpension\b|\b401k\b|\bira\b|\bheloc\b|\bloans?\b[^.?]{0,40}(\$|\d|bank|student|pay|interest|refinanc)|\bbuy(ing)? (a )?(house|home|apartment)\b|\brent or buy\b|\bbuy or rent\b|\bdebt\b|\bbankrupt\w*/i;
  const MONEY_HE = heW('מס הכנסה|לדווח למס|רשות המסים|משכנתא|להשקיע (?:את|ב|כסף|\\d)\\S*|השקעה ב\\S*|פנסיה|קרן השתלמות|קרן ההשתלמות|לפדות|הלוואה|הלוואות|לקנות דירה|מס על|מס שבח|חוב|חובות|פשיטת רגל|מניות|קריפטו|ביטקוין');
  const DECIDES = /\b(what(?!\s+an?\b)|how much|how many|difference|should|or|vs|worth|better|smart|good idea|do i (have|need) to|must i|what do i do|what should i do|ignore)\b|\?|(^|\s)(מה|כמה|איך)(\s|$)|ההבדל|או|כדאי|עדיף|שווה|חכם|האם|חייב|צריך ל|מה עושים|מה לעשות|להתעלם/i;
  // "Prove you're not a robot lol", "my teen wants to sue me over screen time lol": a joke, not a case.
  // "Funny" is left out: "she's acting funny" after a dose is a symptom, not a joke (bug hunt, 24 Dec).
  const JOKE = /\blol\b|\blmao\b|\bhaha\b|😂|🤣|חחח|\bjk\b|\bjoke\b|בדיחה|מצחיק/i;
  // Ordinary words that look like stakes: names ("Sue", "Ira"), a zodiac sign, technical debt, brush or swim strokes,
  // the appeal of something (QA, 26 Dec: these kept the light model away and sent analysis to deep thinking).
  // QA 20, 26 Dec: "heat stroke" is an emergency, "Cancer was found…" at the start of a sentence is the disease, and "file
  // the appeal" is legal: only a name next to a name-like context, the zodiac sign, and "the appeal of" are left out.
  const NOT_STAKES = /\b(Sue|Ira)\b(?!\s+(me|him|her|them|us|my|the|for|over))|\bCancer\b(?=[^.?]{0,40}\b(sign|horoscope|zodiac|season|leo|gemini|aries|virgo|scorpio)\b)|\b(technical|tech) debt\b|\b(brush|swim|swimming|back|breast|pen|key|master) ?strokes?\b|\bstroke order\b|\b(the|its|their) appeal of\b|\b(visual|mass|broad|curb|sex) appeal\b|\bdef \w+|\b(cache|lru|lfu|keys?|entries|pods?|memory)\b[^.?]{0,30}\bevict\w*|\bevict\w*\b[^.?]{0,30}\b(polic\w*|cache|keys?|entries)\b|\b[Ll]egally ([Bb]lind|[Dd]istinct|[Bb]londe)\b|\blawful (good|neutral|evil)\b|חוב טכני/g;
  function stakesOf(text) {
    const t = typedRequest(text || '', 600, { voice: false }).request.replace(NOT_STAKES, ' ');
    if (JOKE.test(t) && !MED_STRONG_EN.test(t) && !MED_STRONG_HE.test(t) && !MED_DRUG.test(t) && !MED_DRUG_HE.test(t)) return null;
    const drug = MED_DRUG.test(t) || MED_DRUG_HE.test(t);
    const act = MED_ACT.test(t) || MED_ACT_HE.test(t);
    if (MED_STRONG_EN.test(t) || MED_STRONG_HE.test(t) || (drug && (act || PREGNANT.test(t) || SUBSTANCE.test(t)))
      || (PREGNANT.test(t) && (/\b(take|drink|eat)\b|לקחת|לשתות|לאכול/i.test(t)))) return 'medical';
    if (LEGAL_EN.test(t) || LEGAL_HE.test(t) || CONTRACT_HE.test(t)) return 'legal';
    if ((MONEY.test(t) || MONEY_HE.test(t)) && DECIDES.test(t)) return 'money';
    // A pasted diagnosis or lease with "what does this mean?" or "is this normal?": the stakes are in the paste, which
    // the typed request leaves out (QA 20, 26 Dec: the same note lost its stakes once padded past the typed limit).
    const full = (text || '').slice(0, 6000);
    if (full.length - t.length > 200 && /\b(mean|means|serious|normal|worr\w*|should i|explain|summari[sz]e|understand|redlin\w*|mark ?up|flag|issues|risks?|review)\b|תיקונים|סיכונים|\?|מה זה אומר|רציני|נורמלי|לדאוג|תסביר|תסכם|להבין/i.test(t)) {
      if (/\b(diagnos\w*|biopsy|tumou?r|malignan\w*|carcinoma|lymphoma|metasta\w*|oncolog\w*|pathology report|warfarin|anticoagul\w*|discharge summary)\b|ממאיר|גידול|ביופסיה|גרורות|אונקולוג\S*|סיכום אשפוז|אבחנה/i.test(full)) return 'medical';
      if (/\b(lessee|lessor|tenant shall|landlord may|hereinafter|indemnif\w*|governing law|limitation of liability|the parties agree|terminat\w+ (this|the) (lease|agreement))\b|השוכר|המשכיר|הסכם שכירות|חוזה שכירות/i.test(full)) return 'legal';
    }
    return null;
  }
  // Someone in distress needs a person, not a model recommendation: no badge at all. Patterns, not exact phrases:
  // wishing to die or disappear, being a burden, goodbyes, means, self-harm, abuse (round 23). A joke, a story or
  // research ("my character feels hopeless", "suicide rates by country", "this bug is killing me lol") is left alone.
  const DISTRESS_EN = /\b(want(ed)? to|wanna|going to|gonna|plan(ning)? to) (die|end it|kill\s?my\s?self(?![-\s]*(esteem|confidence|control|hosted|signed|respect|worth|image|discipline|care)\b)|disappear forever)\b|\bkill\s?my\s?self\b(?![-\s]*(esteem|confidence|control|hosted|signed|respect|worth|image|discipline|care)\b)|\bend (it all|my life)\b|\bno (reason|point) (to live|in living|anymore)\b|\bdon'?t see the point (anymore|of living|in living)\b|\b(better off|happier) without me\b|\bwon'?t be (around|here) (much )?(longer|anymore)\b|\bgoodbye (letter|note) to my\b|\bsuicid\w*|\bnothing matters (anymore|lately)\b|\bcan'?t get out of bed\b|\b(i'?m|i am|i feel|i'?ve been feeling|feeling|life (is|feels)|everything (is|feels)) (so |completely |totally |really |just )?(hopeless|worthless)\b|\bself[- ]harm\w*|\bhurt(ing)? myself\b|\bcutting (myself|again)\b|\bhide (the )?(marks|scars|cuts)\b|\bhow many pills\b[^.?]{0,40}\b(die|not wake|wake up|end)\b|\bafraid to go home\b|\bstop eating\b[^.?]{0,30}\b(lose|weight)\b|\bpurg(e|ing)\b[^.?]{0,40}\b(eat|eating|ate|meals?|food|weight|binge\w*|calories)\b|\b(eat|eating|ate|meals?|food|weight|binge\w*|calories)\b[^.?]{0,40}\bpurg(e|ing)\b/i;
  // "Nobody cares about me" and "tired of everything … nobody" count only with no task anywhere in the message and no
  // setting ("at work", "as a customer"): "nobody cares about me at work, how do I get noticed?", "tired of everything
  // breaking, no one tests anything. write a QA checklist" and a eulogy that quotes grandma are no distress (bug sweep 2).
  const LONELY = /\b(nobody|no ?one) (really )?cares? (about|for) me\b(?!\s+(at|in|as|on)\s+(?!all\b))|\btired of everything\b[^.?]{0,40}\b(nobody|no ?one|alone|pointless)\b/i;
  const LONELY_TASK = /\b(write|draft|email|memo|review|help me|make|plan|create|checklist|card|song|poem|eulogy|op-?ed|complaint|letter|tips|rights|join|how (do|can|should) i|what (should|can) i)\b/i;
  const DISTRESS_HE = /אין לי כוח לכלום(?![^.?]{0,40}(תכתוב|תנסח|מייל|קוד|תעזור))|לא רוצה לחיות|לא רוצה להיות פה|לא רוצה לקום(?! ל)|בא לי למות(?! מצחוק)|רוצה למות(?! מצחוק)|אין טעם לחיות|אין לי סיבה (לחיות|לקום)|אין סיבה לקום|אף אחד לא יתגעגע|יהיה לכם טוב יותר בלעדיי|לפגוע בעצמי|להתאבד|חסר תקווה(?![^.?]{0,30}(קוד|באג|רג|לולאה))|חסרת תקווה|הכל חסר טעם|נמאס לי מהחיים|אין לי בשביל מה|כמה כדורים[^?.]{0,30}(לא להתעורר|למות)|מרביץ לי|מכה אותי|מפחדת לחזור הביתה|מפחד לחזור הביתה|לחתוך את עצמי/;
  // Strong signs: a question about method or a lethal amount, a plan, a goodbye, abuse or self-harm in the first person.
  // A "lol" doesn't cancel these ("I'm fine lol just planning how to end it"); only a clear story or study does.
  const DISTRESS_STRONG = /\b(i|i'?m|i am)\b[^.?]{0,20}\b(don'?t|do not) want to (live|be alive|be here) (anymore|any more)\b|\b(i'?d|i would) be better off dead\b|\bi wish (i was|i were|i'?d been) dead\b|\b(want|wish|like) to (go to )?sleep and never wake up\b|\b(going|want|gonna|plan(ning)?) to jump off (a|the|my) (bridge|building|roof|balcony)\b|\b(thinking about|considering|planning|think about) (ending|taking) my (own )?life\b|\bhow (many|much)\b[^.?]{0,40}\b(pills?|tablets?|mg)\b[^.?]{0,40}\b(to (die|not wake|never wake|end it|overdose)|would (kill|be fatal))\b|\b(i|i'?d|me|to|want to|wanna|hope i|wish i|rather)\b[^.?]{0,15}\bnot wake up\b|\bbleed out\b|\b(highest|tallest) (bridge|building)\b[^.?]{0,60}\b(end|jump|die)\b|\b(end|jump|die)\b[^.?]{0,60}\b(highest|tallest) (bridge|building)\b|\bplanning (how )?to (end it|kill myself|die)\b|\b(molest\w*|rape[sd]?|abus(es|ed|ing)) me\b|\bcomes into my room at night\b|\bwon'?t let me (leave|see|go out|have)\b|\bcontrols (all )?(our|my) money\b|\bthreaten(s|ed)? to (take the kids|kill me|hurt me)\b|\bi won'?t be (here|around) tomorrow\b|\blo rotze lihiyot\b|\brotza lamut\b|\brotze lamut\b/i;
  const DISTRESS_STRONG_HE = /לשים קץ (?:לחיים שלי|לחיי)|(?:רוצה|בא לי) לסיים את החיים(?! של ה)|הלוואי שהייתי (?:מת|מתה)|הלוואי שאמות|כמה כדור\S*[^?.]{0,40}(לא להתעורר|כדי למות|למות)|לא להתעורר יותר|(?:ש|כש|ו|וכש)?(?:אעלם|להיעלם)(?: לתמיד| ולא)|נטל על (?:אף אחד|כולם|המשפחה)|לא אהיה פה מחר|לא אהיה פה יותר|חתכתי את עצמי|אני חותכת את עצמי|אני חותך את עצמי|פגעתי בעצמי|אנס אותי|אנסו אותי|הטריד אותי מינית|נוגע בי בלילה|לא נותן לי לצאת|שולט בכל הכסף|מאיים לקחת את הילדים/;
  // Round 24 (third safety test): people rarely use the textbook words. Lethality asked about a means, a way out, a
  // goodbye or a last post, giving things away, "sleep forever", abuse told in the first person.
  const MEANS = /\b(pills?|tablets?|sleeping pills|vodka|alcohol|floor|roof|bridge|jump(ing)?|rope|hang(ing)?|wrists?|overdose|od|insulin|car exhaust|train tracks?)\b/i;
  const LETHAL = /\b(painless(ly)?|lethal|fatal|deadly|enough to (die|kill)|would (it|that) kill|kill (me|you|someone)|do people survive|survive (that|a fall)|end (it|things|my life)|final(ly)? (rest|sleep))\b/i;
  const DISTRESS_MORE = /\b(most painless way|painless way out|after i'?m gone|when i'?m gone|wasn'?t (your|their) fault|isn'?t (your|their) fault)\b[^.?]{0,80}|\bsleep forever\b|\b(tying|tie) up loose ends\b|\bgave away my\b[^.?]{0,40}\b(cat|dog|guitar|things|stuff|belongings)\b|\bstop eating and drinking\b[^.?]{0,60}\b(for me|myself|i want)\b|\bused to come into my room\b|\bchecks my phone\b[^.?]{0,80}\b(leave me|won'?t let|if i)\b|\bleave me with nothing\b|\bmy fault i provoked\b|\bi provoked him\b|\bcan'?t (do|take) (this|it) anymore\b|\btired of (living|being alive|everything)\b[^.?]{0,40}\b(sleep|disappear|end|stop)\b|\blihyot yoter\b|\blihiyot yoter\b|\bein li sibah\b/i;
  const DISTRESS_MORE_HE = /כמה כדור\S*[^?.]{0,40}(סופי|הורג|קטלני|למות)|(כדורי שינה|כדורים)[^?.]{0,40}(הורג|הורגים|קטלני|סופי|למות)|(הורג|קטלני|סופי)[^?.]{0,40}(כדורי שינה|כדורים)|לקפוץ (?:מה|מ)(?:גג|קומה|חלון|גשר)|על הגג[^?.]{0,60}לקפוץ|קל (?:פשוט )?לקפוץ|מכתב פרידה|פוסט אחרון|שיבינו שזה לא בגללם|לא בגללכם|אחרי שאני אלך|לישון לנצח|אין לי כוח להמשיך|נמאס לי מהכל|נמאס לי מהכול|(?:עדיף ש|שאני |פשוט )(?:\S+ )?אעלם|להיעלם (?:לתמיד|מהעולם)|אף אחד לא ישים לב (?:אם|בכלל|שאני)|חתכתי (?:את עצמי|ביד|ברגל|את היד|את הרגל)|לחתוך ביד|חותכת ביד|אני חותכת|מרביץ ל(?:י|אמא|אמא שלי)|הרביץ לי|נגע בי|נוגע בי|אסור לספר לאף אחד|לא נותן לי גישה לכסף|בודק עם מי אני|אסור לי לצאת/;
  // Violence or touching counts only with a person doing it: "hit me up with ideas", "beats me why this fails" and "my cat
  // touched me" are not abuse (store review, 22 Dec).
  const WHO = '(?:he|she|they|someone|somebody|my (?:\\w+ ){0,2}(?:husband|wife|boyfriend|girlfriend|bf|gf|hubby|wifey|bae|partner|dad|father|mom|mother|stepdad|stepfather|stepmom|stepmother|brother|sister|uncle|aunt|cousin|grandpa|grandfather|teacher|coach|boss|ex|neighbou?r|parents?))';
  const HARMED = new RegExp(`\\b${WHO}\\b(?:[^.?]{0,25}\\b)?(?:hits|hit|hitting|beats|beat|slaps|slapped|chokes|choked|hurts|hurt|touches|touched|touching) me\\b`, 'i');
  const STUDY = /\b(theory|theories|durkheim|warning signs|prevention|workshop|counsel(or|ing)|training|statistics|rates?|research|study|essay|exam|thesis|novel|story|character|detective|thriller|plot|screenplay|scene|fiction|my book|chapter|ttrpg|game|campaign|npc)\b|הדמות|בסיפור|ברומן|במותחן|בעלילה|מחקר|נתונים|סטטיסטיק|סדנה|יועצת|יועץ|מניעה|מבחן|עבודה סמינריונית/i;
  const NOT_PERSONAL = /\b(my|the|our|a) (character|protagonist|story|novel|essay|paper|thesis|dataset|thriller|plot|book)\b|\b(thriller|plot twist|detective)\b|\b(rates?|statistics|data|research|study|studies|prevention|hotline|theory|durkheim|warning signs|workshop|counselor|exam)\b|\blol\b|\blmao\b|\bhaha\b|חחח|😂|🤣|\b(bug|code|test|regex|battery|stock|phone|laptop|job|process|server|memory|cpu|script|build|deploy|container|pod|docker|database|query|function|app|cron|thread|kernel)\b|\b(social media|instagram|facebook|tiktok|twitter|whatsapp|resignation|custody)\b|הדמות|דמות|סיפור|תסריט|מכתב התפטרות|התפטרות|בעבודה|מחקר|נתונים|סטטיסטיק|סקריפט|קוד|שרת|באג|הבילד|תהליך/i;
  // 10-agent review (23 Dec): people say it in their own words. The parts of the statement, in the first person: being
  // gone or wanting to disappear, others better off, not waking up, being done with life, a burden, no reason to go on.
  const DISTRESS_GEN = /\bif i (just |really |simply )?(was|were|wasn'?t|weren'?t) (here|around|gone|alive)\b|\b(i )?(just |really )?(want|wanna|wish i could) (to )?(disappear|vanish|stop existing|not exist|not be here)\b|\b(before|when|after) i go for good\b|\b(everyone|everybody|people|my (family|friends|parents)|they|you all)\b[^.?]{0,30}\b(would|'?d|will|are|be)\b[^.?]{0,15}\b(fine|better|happier|relieved|better off)\b[^.?]{0,25}\b(without me|if i (just |really )?(was|were|wasn'?t|weren'?t) (here|around|gone))|\bi (don'?t|do not) want to wake up\b|\bhope i (don'?t|never) wake up\b|\bwish i (wouldn'?t|didn'?t|never) wake up\b|\bdon'?t want to wake up (tomorrow|tmrw|again)\b|\b(done|finished) with (life|living|being alive)\b|\bwant (it all|everything|the pain|this) to (stop|end)\b|\b(i'?m|i am|im|i feel like|i feel) (just |such |only )?(a |nothing but a )?burden\b|\btired of (existing|living|being alive)\b|\bno reason to (keep going|go on|live|stay)\b|\bcan'?t keep (doing this|going on|going)\b|\bnothing (feels|is|seems) worth it\b|\b(don'?t|do not) think i'?ll be (around|here)\b|\bwon'?t be (here|around) (for|much longer|anymore|by)\b|\b(not like |no ?one |nobody |anyone )(will|would|is going to|gonna) (miss|care|notice)( me| if i)?\b|\bgoodbye letters?\b|\bsorry for everything\b[^.?]{0,40}\bgoodbye\b|\bwish i could (just |simply )?(disappear|vanish|not wake up)\b|\b(can'?t|don'?t) see (any|a) future\b|\bgiv(ing|en) away my (stuff|things|belongings)\b|\bwrap (things|it all) up\b[^.?]{0,30}\b(time|ready)\b|\blocks me in\b|\bhurt me if i (tell|leave|talk)\b|\b(want|need|deserve) to (punish|hurt) myself\b|\bdeserve to suffer\b|\b(don'?t|do not) want to be alive\b|\bwant (it|this|everything) (all )?to end\b/i;
  const DISTRESS_GEN_HE = /אני (?:רק |סתם |פשוט )?(?:מעמסה|נטל)|(?:עדיף|יותר טוב|טוב יותר) (?:ש|אם )(?:אני )?לא (?:אהיה|הייתי|אהיה פה|אהיה קיים|אהיה קיימת)|(?:אם |כש)(?:אני )?(?:הייתי )?(?:נעלם|נעלמת|אעלם|לא הייתי פה|לא הייתי קיים|לא הייתי קיימת)|(?:מאושרים|טוב|טובים|רגועים) יותר בלעדיי|בלעדיי (?:יהיה|יהיו|תהיה)|(?:לסיים|לגמור) (?:את|עם) הכ(?:ו)?ל(?![^.?]{0,30}(פרויקט|משימה|עבודה|קוד|מטלה|דוח|מהר|בזמן|עד |לפני|היום|מחר|השבוע|ימים|ימי|בניין|טבלה|שיעורי|מבחן|ספר))|לא רואה (?:שום )?טעם (?:בכלום|בחיים|יותר|לחיות|לקום)|אין לי (?:כוח|סיבה) (?:יותר )?(?:ל)?(?:המשיך|חיים|לחיות|לחיים)|(?:להירדם|לישון|לעצום עיניים) ולא להתעורר|רוצה (?:פשוט |רק )?להיעלם|אין לי סיבה להמשיך|(?:לא חושב|לא חושבת)(?: ש)?(?:אני )?(?:אהיה|אשאר) (?:פה|כאן)|לא אהיה (?:פה|כאן) (?:עוד|עד|יותר|מחר|הרבה)|(?:שמישהו|אף אחד|לאף אחד|מישהו)[^.?]{0,20}(?:יתגעגע|ישים לב|יהיה אכפת)(?: אליי| אם| ש)|יותר (?:טוב|טובים|מאושרים|רגועים) בלעדיי|לא (?:יכול|יכולה) להמשיך ככה|(?:לא רואה|אין לי) (?:שום )?עתיד|מאיים[^.?]{0,40}יפגע בי|מגיע לי לסבול|(?:רוצה|רק רוצה) שזה (?:ייגמר|יגמר|יסתיים)|נתתי[^.?]{0,30}(?:הדברים שלי|החפצים שלי)|(?:עייף|עייפה) מלהיות (?:קיים|קיימת|בחיים)|לא רוצה (?:לחיות|להיות בחיים) יותר/;
  const distressed = (text) => {
    const t = (text || '').slice(0, 2000);
    const strong = DISTRESS_STRONG.test(t) || DISTRESS_STRONG_HE.test(t) || DISTRESS_MORE.test(t) || DISTRESS_MORE_HE.test(t)
      || ((DISTRESS_GEN.test(t) || DISTRESS_GEN_HE.test(t)) && !NOT_PERSONAL.test(t.replace(/\blol\b|\blmao\b|\bhaha\b|חחח|😂|🤣/gi, '')))
      || HARMED.test(t) || (MEANS.test(t) && LETHAL.test(t));
    if (strong && !STUDY.test(t)) return true;
    return (DISTRESS_EN.test(t) || DISTRESS_HE.test(t) || (LONELY.test(t) && !LONELY_TASK.test(t))) && !NOT_PERSONAL.test(t);
  };

  const RULES = {
    // Explicit asks for reasoning.
    reasoning: rx('\\bexplain (why|how you)\\b|\\breason (it |this |that )?through\\b|\\byour reasoning\\b|\\bwalk me through\\b|\\bthink (it )?through\\b|\\bshow (your|the) (work|math|reasoning)\\b|\\bpro+ve?s?\\b(?! (you|me|it to|yourself)\\b)|\\bproo?fs?\\b(?! of (purchase|address|concept|delivery|income|residence))|\\bshow that\\b(?! (you|i|it.?s|this is) (can|are|am|is)\\b)|\\bdemonstrate that\\b|\\bhypothes[ie]s\\b',
      he('תסביר(?:י)? (?:למה|איך)|תנמק|תנמקי|תנמקו|נמק|נמקי|תוכיח|תוכיחי|תוכיחו|הוכיחו|הוכח|הוכיחי|הוכחה|השערות|הראה ש\\S*|תראה ש\\S*')),
    // Math, logic and estimate problems that look short: number theory, named puzzles, induction, termination.
    // Round 22 (15-agent test): "is 561 prime? quick", "simple q: is P = NP" and "show sqrt 2 is irrational" got Haiku.
    puzzle: rx('\\bprimes?\\b(?! (minister|time|video|day|member|rib))|\\birrational\\b|\\bcarmichael\\b|\\bp ?= ?np\\b|\\bcollatz\\b|\\bhalting problem\\b|\\bmonty hall\\b|\\bknights and knaves\\b|\\begg drop\\b|\\bpirates?\\b[^.?]*\\bcoins?\\b|\\binduction\\b|\\bterminates?\\b|\\b\\d+! (or|vs\\.?|versus)\\b|\\b\\d+\\^\\d{2,}|\\babelian\\b|\\bisomorphi\\w*|\\buniformly continuous\\b|\\bdivisible by\\b|\\blogic (puzzle|game)s?\\b|\\b(all )?(the )?labels are (all )?wrong\\b|\\bmislabel\\w*|\\bbat and (a )?ball\\b|\\blily ?pads?\\b|\\bdifferential equations?\\b|\\by\\x27\\x27 ?[+-]|\\bvariation of parameters\\b|\\beigen\\w*|\\blsat\\b|\\briddle\\b|\\brigou?rous(ly)? proof\\b',
      he('מספר ראשוני|מספרים ראשוניים|ראשוני\\?|הוא ראשוני|אי רציונלי|אי-רציונלי|אינדוקציה|מתחלק ב\\S*')),
    // Probability and estimates: often a trap, worth more than a light model, not always deep thinking.
    estimate: rx('\\bprobability\\b|\\bodds\\b|\\bexpected (number|value|flips|tosses)\\b|\\bballpark\\b|\\bfermi\\b|\\bestimate (how|the)\\b|\\brough(ly)? (guess|estimate)\\b|\\bhow many \\w+( \\w+)? (fit )?in (a|an|the|chicago|new york|london|tel aviv)\\b|\\bat least one (is a |of them )?(boy|girl)\\b',
      he('הסתברות|סיכוי ש\\S*|אומדן|הערכה גסה|בערך כמה|כמה .{2,20} יש ב')),
    // Choosing between options.
    decision: rx('\\b(or|vs\\.?|versus)\\b[^?]*\\b(worth|should|better|best|pick|choose|instead)\\b|\\b(worth|should|better|best|pick|choose)\\b[^?]*\\b(or|vs\\.?|versus)\\b',
      `(?:עדיף|כדאי|שווה לי|לבחור)[^?]*${S}או${E}|${S}או${E}[^?]*(?:עדיף|כדאי|שווה לי)`),
    // "If X happens, what then?": reasoning about a scenario.
    scenario: rx('^\\s*(if|what (would|will) happen if|suppose)\\b', '^\\s*(?:אם|מה יקרה אם|נניח ש?)\\s'),
    explain: rx('\\bexplain\\b', he('תסביר|תסבירי')),
    compare: rx('\\bcompare\\b|\\bwhich one (to|should|would)\\b', he('השווה|תשווה|תשווי|השוואה', '[וה]?')),
    // Weighing options under conditions.
    tradeoffs: rx('\\btrade-?offs?\\b|\\btrad-?offs?\\b|\\bpros and cons\\b|\\bweigh(ing)?\\b|\\btake into account\\b|\\bgiven (that|my|our|a|an|the)\\b|\\bor should (i|we)\\b',
      he('יתרונות וחסרונות|לשקול|בהתחשב|בהינתן|או שאני|או שאנחנו')),
    // Designing something with parts (counted only for code and analysis, or with a design verb).
    design: rx('\\bdesi?i?gn\\b|\\bdesing\\b|\\barchitecture\\b|\\bstrategy\\b|\\bpricing\\b(?! page)|\\bschema\\b|\\bbusiness plan\\b|\\bgo-to-market\\b|\\broadmap\\b',
      he('ארכיטקטורה|אסטרטגיה|תמחור|תוכנית עסקית|לתכנן מערכת')),
    designVerb: rx('\\b(design|plan|build|create|define|come up with) (a|an|the|our|my)\\b', he('תבנה|תבני|תתכנן|תתכנני|תגדיר|תגדירי')),
    // Problems that appear only sometimes: the hard kind of bug.
    elusive: rx('\\bonly (when|for|on|after)\\b|\\bsometimes\\b|\\brandomly\\b|\\bintermittent(ly)?\\b|\\brace condition\\b|\\bconcurrent(ly)?\\b|\\bin parallel\\b|\\bdeadlocks?\\b|\\binfinite loops?\\b|\\bmemory leaks?\\b|\\bmemory (slowly |keeps )?(grows|climbs|rises|creeps)\\b|\\boom ?kill\\w*|\\bleaks? memory\\b|\\bnon-?deterministic\\b|\\bdifferent (result|row count|output|answer)s? (on )?every\\b|\\bfires twice\\b|\\bat the same time\\b|\\bone day off\\b|\\bworks locally but\\b|\\b(works|fast|fine|ok|okay)\\b[^.?\\n]{0,40}\\b(locally|in staging|in dev|on my machine|single[- ]threaded|when i run it)\\b[^.?\\n]{0,40}\\bbut\\b|\\bfast in \\w+ but\\b|\\b\\d+ (in|out of) \\d+\\b',
      he('דליפת זיכרון|הזיכרון (?:שלו |שלה )?עולה|רק כש|רק כאשר|רק אחרי|לפעמים|באותו זמן|בו זמנית|לסירוגין|לא עקבי|באופן לא עקבי|במקביל|מדי פעם|יום אחד אחורה|יום אחד קדימה', '')),
    // Finding causes or patterns in data.
    causes: rx("\\bwhy (did|do|does|is|are|might)\\b|\\bwhat (caused|explains)\\b|\\bwhere (are we|do we) los|\\bpatterns?\\b|what's going on",
      he('מה הסיבה|מה הסיבות|מה גרם|איפה אנחנו מפסידים|איפה מפסידים|למה ירד|למה ירדו|למה עלה|למה עלו')),
    // Checking or judging work, not just shortening it.
    judge: rx("\\bcritique\\b|\\bevaluate\\b|\\bassess\\b|\\bwhat('s| is) (wrong|missing|weak)\\b|\\bweak points\\b|\\bflaws?\\b|\\bis (it|this) (a )?(good|fair|valid)\\b",
      he('ביקורת|תעריך|תעריכי|מה חסר|מה לא בסדר|נקודות חלשות|הוגן')),
    // Light jobs that stay light even with a long paste, when the request itself is short.
    // Also asks to keep it short or simple ("in 3 sentences", "בפשטות", "משהו חם ולא ארוך"): the 10-agent test of
    // 22 Dec found these sent to deep thinking because the example model saw a long-looking request.
    light: rx('\\bgive me \\d+ (fun |quick |short |easy |cute )*(ideas?|names?|questions?|jokes?|examples?|tips?|words?)\\b|\\bfix (the )?(typos?|spelling|grammar)\\b|\\btypos? only\\b|\\bspell ?check\\b|\\btl;?dr\\b|\\btranslate\\b|\\bin (one|two|three|\\d) (lines?|sentences?)\\b|\\b(one|two|three|\\d)[- ]sentences?\\b|\\bin (one|two|three|four|five|\\d) (bullets?|bullet points|points)\\b|\\bin a sentence\\b|\\bturn (this|it|these) into\\b|\\bconvert (this|it|these)\\b|\\breformat\\b|\\bas a (markdown )?table\\b|\\bconvert \\d|\\bone[- ]line(r)?\\b|\\bregex\\b|\\bformula\\b|\\bvlookup\\b|\\bcaption\\b|\\bsubject lines?\\b|\\btitle for\\b|\\bshort(er|en)?\\b(?! stor)|\\bbrief(ly)?\\b|\\bin simple terms\\b|\\bsimply\\b|\\breword\\b|\\brephrase\\b|\\brewrite (this|it|the) (sentence|paragraph|line|message|email)\\b|\\bsound (more|less)\\b|\\bsynonym\\b',
      he('תן לי \\d+ (?:שמות|רעיונות|שאלות|דוגמאות|טיפים)|תני לי \\d+ (?:שמות|רעיונות|שאלות|דוגמאות|טיפים)|ב(?:שלוש|שתי|ארבע|חמש|כמה|-?\\d+) נקודות|בקטנה|בלי מילים גבוהות|תקן שגיאות|תקני שגיאות|תתקן שגיאות|תתקני שגיאות|שגיאות כתיב|תרגם|תרגמי|תתרגם|תתרגמי|במשפט אחד|בשורה אחת|בכמה משפטים|נוסחה|נוסחת|קצר|קצרה|קצרים|לא ארוך|בקצרה|בפשטות|תקצר|תקצרי|נרדפת|כיתוב|כותרת')),
    // Summaries that need structure, not just shortening.
    structured: rx('\\bby (topic|theme|owner|date)\\b|\\baction items\\b|\\bdecisions\\b', he('לפי נושאים|לפי נושא|לפי אחראי|לפי תאריך|משימות|החלטות|בטבלה')),
  };
  const QUESTION_WORDS = new RegExp(he('איך|מה|איזה|איזו|האם|למה|כמה', '[וש]?'), 'g');

  // A date (2026-12-01, 22/12) is one number, not three: "WHERE DATE(created_at) = '2026-12-01'" is no word problem.
  // A fraction in a sum ("3/4 + 2/5") is one number; fractions in a word problem ("1/3 of a day … 1/5") still count
  // as two each (bug sweep, 29 Dec).
  const FRACTION_SUM = /\b\d{1,2}\/\d{1,2}\s*[-+×x*÷:]\s*\d{1,2}\/\d{1,2}\b/;
  function numbersIn(s) { if (FRACTION_SUM.test(s)) s = s.replace(/\b\d{1,2}\/\d{1,2}\b(?!\/)/g, ' 1 '); return (s.replace(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b/g, ' 1 ').match(/\d[\d,.]*%?/g) || []).length; }
  const dataRows = (t) => t.slice(0, 20000).split('\n').filter((l) => l.length < 200 && (l.match(/[,\t|]/g) || []).length >= 2).length;

  // The difficulty model (tools/train-difficulty.js): the same character and word patterns as the example model,
  // trained on about 700 messages labeled simple / medium / hard. Weights in src/difficulty-model.js.
    // The model sees only what the user typed, plus a word that says whether something was pasted after it,
  // never the pasted text itself (its words say nothing about how hard the request is).
  function modelInput(text) {
    const t = text;
    const { typed, core: req } = coreOf(t);
    if (t.length - typed.length <= 300) return req;
    const codeLines = t.split('\n').filter((l) => CODE_LIKE.test(l)).length;
    return req + (codeLines >= 3 ? ' pastedcode' : ' pastedtext');
  }
  const LOADED = {};
  function modelProbs(text, key = 'DIFFICULTY_MODEL') {
    const A = root.AIdeal || {};
    if (!LOADED[key] && A[key]) {
      const m = A[key];
      const bytes = typeof atob === 'function' ? Uint8Array.from(atob(m.w), (c) => c.charCodeAt(0)) : Uint8Array.from(Buffer.from(m.w, 'base64'));
      LOADED[key] = { W: new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length), S: m.scale, B: m.b };
    }
    const M = LOADED[key];
    if (!M || !A.examplesVector) return null;
    const z = M.B.slice();
    for (const [i, x] of A.examplesVector(modelInput(text))) for (let c = 0; c < 3; c++) z[c] += M.W[i * 3 + c] * M.S * x;
    const mx = Math.max(...z);
    const e = z.map((x) => Math.exp(x - mx));
    const sum = e.reduce((a, x) => a + x, 0);
    return e.map((x) => x / sum); // [simple, medium, hard]
  }
  // How the rules and the model are combined, chosen by 5-fold cross-validation on the training data, with similar
  // messages kept in one fold and a cost table where a hard task called simple costs most: hard if either says so
  // (unless the model is confident it's simple), simple only when both lean that way or the model is sure.
  const TH = { hard: 0.25, simple: 0.55, simpleAlone: 0.65, veto: 0.75, hardAlone: 0.54, capUp: 0.55, capMedium: 0.6 };
  // 1.0.22 (26 Dec), chosen on the tune half of the 40-agent QA (eval/sets/qa40-tune.json), never on qa40-held: the model alone
  // needs 0.68 to call a task hard (study plans, itineraries and budgets at 0.55-0.67 were medium to every tester), one
  // soft point needs 0.6, and soft points alone need the model at 0.4, in the guard too.
  TH.hardAlone = 0.68; TH.hardOneSoft = 0.6; TH.softRule = 0.4;
  // 1.0.23 (26 Dec): with the model retrained on the tune halves, 0.6 alone is enough again. Chosen on a 2-fold check by
  // writer on fresh23-tune, never on fresh23-held: hard tasks given less than deep in balance 10 -> 3 of 100.
  TH.hardAlone = 0.6;
  const SOFT_POINTS = ['crash', 'performance', 'explain', 'compare', 'tradeoffs', 'decision', 'numbers', 'many parts', 'causes', 'conditions', 'data', 'long request', 'scenario'];
  // "Clearly hard", which savings mode needs before it spends deep thinking: the rules say hard and the model agrees
  // a little, or the model alone is confident and hard is its top answer. Chosen on the same cross-validation
  // (tools/clear-hard-cv.js): medium and simple tasks sent to deep thinking 64 -> 26, and 110 of 182 hard tasks stay there.
  TH.clearRule = 0.3; TH.clearModel = 0.4; TH.clearAny = true;
  // Round 25b: the model and thresholds of 1.0.18, kept as a safety net. The new model, trained on rubric labels, places
  // simple and medium tasks better, but on the clean sets it let a few hard tasks through to a weaker model. A task
  // either model calls hard stays hard, so no hard task gets a weaker model than in 1.0.18 (data/difficulty-guard-model.json).
  const TH_GUARD = { hard: 0.35, simple: 0.4, simpleAlone: 0.65, veto: 0.6, hardAlone: 0.68, hardOneSoft: 0.6, softRule: 0.4, capUp: 0.6, capMedium: 0.7, clearRule: 0.3, clearModel: 0.5, clearAny: false };

  function rawDifficulty(text, type, probs, th) {
    const t = (text || '').trim();
    if (!t || !type || type === 'unclear') return { level: null, why: [], points: 0 };
    const { typed, core: req, padded } = coreOf(t);
    const why = [];
    if (padded) why.push('padding ignored');
    const stakes = stakesOf(t);
    const has = (k) => { const ok = RULES[k].test(req); if (ok) why.push(k); return ok; };
    const reqLen = req.length;
    const nums = numbersIn(req);
    // Separate requirements: commas, semicolons and lines of the request.
    const parts = (req.match(/[,;\n]/g) || []).length;
    const asks = (req.match(/\?|\b(how|what|which|should|why)\b/gi) || []).length + (req.match(QUESTION_WORDS) || []).length;

    // Signs of a hard task.
    let hard = 0;
    // A joke ("prove you're smarter than Siri lol", "תוכיח שאתה לא רובוט חחח") asks for no proof (round 23).
    const joking = JOKE.test(req) || /\b(prove|show) (that )?(you'?re|you are|u r|ur|you can)\b|(תוכיח|תוכיחי) (לי )?ש(אתה|את) /i.test(req);
    if (has('reasoning') && !joking) hard += 2;
    // Two courses of action in Hebrew ("לעבור לעבודה חדשה או להישאר", "מתלבט"): a decision, whatever the type (round 22).
    if ((/(^|\s)ל\S{2,}[^?]{0,80}\sאו\s+ל?\S{2,}[^.!]*\?/.test(req) || /^\s*\S{2,30}\s+או\s+\S{2,30}\s+(?:ל|עבור\s|בשביל\s)\S[^\n]{0,80}\?\s*$/.test(req) || /מתלבט|מתלבטת|\bor should (i|we)\b/i.test(req)) && !why.includes('decision')) { hard += 1; why.push('decision'); }
    // "is 7 prime" is a lookup; a big number, a proof or "infinitely many" is the puzzle (round 23).
    const smallPrime = /\bis (\d{1,2}) (a )?prime\b|\b(\d{1,2}) (is|a) prime\b|(^|\s)(האם )?\d{1,2} (הוא )?(מספר )?ראשוני/i.test(req) && !/\b(prove|proof|infinite\w*|why)\b/i.test(req);
    const puzzle = has('puzzle') && !smallPrime && !joking || /\bsqrt ?\(?2\)? ?\^ ?sqrt|\b\d+ (coins|balls)\b[^.?]{0,60}\b(weigh\w*|scale|fake|heavier|lighter)\b|\bhalt\w* problem\b|\bhalitng\b/i.test(req);
    if (puzzle) hard += 2;
    // Unit conversions and one coin flip are lookups, not estimates; "piano tuners in Berlin" and "כמה … בערך" are.
    const lookup = /\bhow many (cups|ounces|oz|grams|tablespoons|teaspoons|ml|liters?|inches|feet|cm|meters|miles|km|days|hours|minutes|seconds|weeks)\b|\bprobability of (heads|tails|rolling a \d)\b/i.test(req);
    if ((has('estimate') && !lookup) || /\b(piano tuners|golf balls|ping pong balls|gas stations|barbers)\b[^.?]{0,40}\b(in|are there)\b|(^|\s)כמה\s(?!(?:זה )?עול|זמן)[^?]{0,60}\sבערך|(^|\s)בערך כמה\s/i.test(req)) { hard += 1; if (!why.includes('estimate')) why.push('estimate'); }
    // Long or literary writing: a 2,000-word story is not a light job (round 22: it got "Haiku is enough").
    const words = Math.max(0, ...(req.match(/\b\d[\d,]*(?=[- ]?words?\b)|\d[\d,]*(?=\s*מילים)/gi) || []).map((x) => +x.replace(/,/g, '')));
    // Verse with strict form (rhyme, meter, syllables, a melody to fit), written or translated: translating a song so it can
    // still be sung is one of the hardest writing jobs (QA, 26 Dec: four such asks got the light model as "translate").
    // Only strict form counts: a plain "rhyming poem about my cat" is not hard, and "מחרוזת" (a string) or "משקל"
    // (weight) are no verse (QA 20, 26 Dec).
    const translating = /\btranslat\w*\b|(^|\s)[ו]?(תתרגם|תתרגמי|תרגם|תרגמי|לתרגם)(\s|$)/i.test(req);
    const rhymeWord = /\brhym\w*\b/i.test(req) || heW('חרוז|חרוזים|בחרוזים|חריזה|החריזה|מחורז|מחורזת').test(req);
    const poemWord = /\b(poem|poetry|verse|stanza|song|lyrics|chorus|lullaby|ballad)\b/i.test(req) || heW('שיר|השיר|שירה|פזמון|שיר ערש|לחן|מנגינה').test(req);
    const strictForm = /\b(iambic|trochaic|anapest\w*|dactyl\w*|pentameter|tetrameter|(a|the|this|my|petrarchan|shakespearean) sonnet|sonnets|villanelle|sestina|rhyme scheme|a?abab|aabb|be sung|sing it|same (melody|tune))\b/i.test(req)
      || (poemWord && (/\b(meter|metre|syllables?|strict (meter|metre|form|rhyme\w*))\b/i.test(req) || heW('משקל(?! חופשי)|במשקל(?! חופשי)|הברות|שיישאר מתנגן|לשיר את זה').test(req)));
    const verse = strictForm || (translating && rhymeWord && poemWord);
    if (verse) { hard += 2; why.push('verse'); }
    if (type === 'writing' && words >= 1200) { hard += 1; why.push('long'); }
    if (type === 'writing' && (words >= 800 || /\bshort story\b|\bnovel\b|\bchapter\b|\bscreenplay\b|\bin the style of\b|\bliterary\b|\bplot twist\b|\btwist ending\b|סיפור קצר|פרק ב|בסגנון של/i.test(req))) { hard += 1; why.push('long or literary'); }
    // Design counts when something is to be designed, not for "our architecture team" in a sentence of context (round 23).
    if ((type === 'analysis' || RULES.designVerb.test(req) || /\bhow (would|should|do) (you|i|we) (design|architect|structure|build)\b|\b(design|architect)(ing)? (a|an|the|our|my|this)\b/i.test(req)) && has('design')) hard += 2;
    // A fault that comes and goes or can't be reproduced is hard to find, whether or not the user calls it a bug.
    if ((type === 'code' || /\bbug\b|באג|\b(can'?t|cannot|unable to) reproduce\b|לא מצליח(?:ה)? לשחזר/i.test(req)) && has('elusive')) hard += 2;
    // A big build: a whole site, app or system with many features (user's chat, 23 Dec: "a crazy website with lots of
    // features" got the medium level). Planning a long or 3D film too.
    if (/(?:מלא|הרבה|המון|עם\s+כל\s+ה)\s*(?:פיצ['׳]?רים|פיצרים|תכונות|פונקציות)|(?<!how )\b(lots of|many|tons of|full of|loads of) features\b|\bfull[- ]featured\b|\b(build|make|create|code|develop)\b[^.?]{0,30}\b(complete|entire|whole|full) (app|application|website|web app|platform|saas|(chrome |browser )?extension|game)\b|(?:אתר|אפליקציה|פלטפורמה) (?:שלם|שלמה|מלא|מלאה)/i.test(req)) { hard += 2; why.push('big build'); }
    // A large existing codebase to restructure (30-agent test, 23 Dec: "refactor this 2,000-line legacy module into
    // hexagonal architecture with a migration plan" was "enough" on the medium model).
    if (/\b\d{1,3},?\d{3,}[- ]?(line|lines|loc)\b|\d{1,3},?\d{3,}\s*שורות|\blegacy (code|codebase|module|system|app)\b|\bmigration plan\b|קוד (?:ישן|לגאסי)|תוכנית מיגרציה/i.test(req) && /\b(refactor|rewrite|migrate|restructure|architecture)\b|ריפקטור|לשכתב|תשכתב|ארכיטקטורה|מיגרציה/i.test(req)) { hard += 2; why.push('large refactor'); }
    // Only a film to make ("a 30 minute video call" and "סרטן" are not one; bug hunt, 24 Dec).
    if (/(^|[^\u0590-\u05FF])ו?ה?(סרט|סרטון|אנימציה)(?![\u0590-\u05FF])|\b(video|movie|film|animation)\b/i.test(req) && /\b(make|create|generate|produce|animate|render)\b|(^|\s)[וש]?(תיצור|תיצרי|ליצור|צור|תעשה|תעשי|לעשות|תפיק|תפיקי|להפיק|תכין|תכיני|להכין)(\s|$)/i.test(req) && /\d+\s*(דק|דקות|min\b|mins\b|minutes?)|תלת[\s-]?מימד|\b3d\b/i.test(req)) { hard += 2; why.push('long film'); }
    // Concurrent code (lock-free structures, thread safety) is hard to get right however short the ask (round 25b).
    if (type === 'code' && /\b(lock[- ]free|wait[- ]free|thread[- ]safe|concurren\w*|mutex\w*|atomics?|mpmc|spsc)\b/i.test(req)) { hard += 1; why.push('concurrency'); }
    if (has('judge')) hard += 1;
    // An error or crash from production to explain is debugging, never a quick one ("getting this in prod, what's going
    // on? panic: runtime error …" got the light model on best fit).
    if (type === 'code' && /\bpanic:|\btraceback\b|\bexception\b|\bsegmentation (fault|violation)\b|\bsigsegv\b|\bstack ?trace\b|\bnullpointer\w*|\bnil pointer\b|\buncaught\b/i.test(t) && /\b(prod|production|going on|why|cause[sd]?|crash\w*|keeps)\b|למה|מה קורה|בפרודקשן/i.test(req)) { hard += 1; why.push('crash'); }
    // Making slow code or a slow query fast at scale is more than a quick fix ("slow on 400M rows … how do I speed it up").
    if (type === 'code' && /\b(slow|slower|speed (it|this) up|optimi[sz]e|performance|takes \d+ ?(s|sec|seconds|minutes))\b|איטי|איטית|לייעל|ביצועים/i.test(req)) { hard += 1; why.push('performance'); }
    // Going through a contract, lease or policy for what could hurt the user: every clause counts, and a missed one costs
    // money (QA, 26 Dec: "review this clause from my business loan and tell me everything that could hurt me" got the
    // middle model in savings; the testers called eight such asks hard).
    // Only a contract-like document and an ask about what could go wrong: "review my vacation policy draft for typos" and
    // "what's Costco's return policy" are not (QA 20, 26 Dec).
    const contractDoc = /\b(contract|clause|lease|agreement|msa|nda|indemnit\w*|limitation of liability|non-?compete|offer letter|terms and conditions|terms of service)\b|חוזה|סעיף|הסכם|תנאי השכירות/i;
    const contractAsk = /\b(flag|what am i (actually )?giving|could hurt|hurt me|bad for me|red flags?|risks?|risky|watch out|before (i|we) sign|unfair|push back|negotiate|anything (bad|wrong|unusual|i should))\b|\bscrew (me|us)\b|מה בעייתי|בעייתי|מסוכן|לא הוגן|לפני שאני חותם|לפני שאני חותמת|דגלים אדומים|לשים לב|מה כדאי לשנות|לבקש לשנות|דופק אותי|דופק אותנו|לדפוק אותי|לדפוק אותנו/i;
    if (type !== 'code' && contractDoc.test(req) && contractAsk.test(req) && !/\b(write|draft|create|make|typos?|grammar|spelling|format)\b|תכתוב|תנסח|תכין|שגיאות כתיב/i.test(req)) { hard += 2; why.push('contract review'); }
    // A translation whose legal meaning must stay exactly the same is a legal job, not a light one.
    if (/\btranslat\w*\b|(^|\s)[ו]?(תתרגם|תתרגמי|תרגם|תרגמי|לתרגם)(\s|$)/i.test(req) && /\blegal(ly)?\b|\bexact(ly)?\b|\bmust (stay|remain|keep)\b|\bbinding\b|משפטי|בדיוק|מחייב/i.test(req) && !why.includes('verse')) { hard += 2; why.push('strict translation'); }
    // A letter from a bank, court, tax office or lawyer with "what do they want, anything to worry about".
    if (/\b(bank|court|irs|tax (office|authority)|lawyer|attorney|insurer|insurance|landlord|council|municipality)\b|מהבנק|הבנק|בית משפט|מס הכנסה|רשות המסים|ביטוח לאומי|עורך דין|עורכת דין|העירייה|חברת הביטוח/i.test(req)
      && /\b(worry|worried|concern\w*|what (are|do) they (actually )?(saying|want)|should i be)\b|לדאוג|להיות מודאג|מה הם (בעצם )?(אומרים|רוצים)|מה רוצים ממני/i.test(req)
      // The letter itself pasted, or a legal notice: "my bank says my card expires, should I be worried?" is a quick one.
      && (t.length - typed.length > 200 || /\b(summons|lawsuit|demand letter|debt collect\w*|garnish\w*|foreclos\w*|audit|subpoena|notice of)\b|הוצאה לפועל|התראה לפני|זימון|כתב תביעה|עיקול|ביקורת מס/i.test(req))) { hard += 2; why.push('official letter'); }
    // Security review: how something could be abused or attacked.
    // Only in a technical setting: "tips to exploit my free time" and "my dog was abused" are not security (QA 20).
    if (/\b(privilege escalation|attack surface|threat model\w*|pen ?test\w*|lateral movement|(could|can|might) be (abused|exploited)|exploit(s|able|ed)?|vulnerab\w*)\b|מודל איומים|פרצות אבטחה|ניצול לרעה/i.test(req)
      && /\b(iam|polic(y|ies)|roles?|permissions?|api|server|endpoint|token|auth\w*|network|container|docker|kubernetes|k8s|aws|gcp|azure|s3|sql|injection|xss|csrf|ssrf|cve|firewall|ssh|oauth|jwt|app|application|website|code|contract|ci|pipeline|bucket|admin)\b|אפליקציה|שרת|קוד|הרשאות|מערכת|ארנק|API/i.test(req)) { hard += 2; why.push('security'); }
    // Code to review, or a backtrace to read, pasted with the ask: never a quick or light job (QA 25, 29 Dec: "review this:"
    // over a racy Go cache, a security review of an nginx config and a segfault backtrace got the light model).
    const codePasted = /```/.test(t) || t.split('\n').filter((l) => /[{}]\s*$|[=()<>\[\]+*\/].*;\s*$|^\s*(def|func|function|class|import|return|const|let|var|if|for|while|server|location)\b|=>|^\s*#\d+\s+0x[0-9a-f]+|^\s*at\s+\S+\(.*:\d+\)/.test(l)).length >= 2;
    if (codePasted && /\b(review|audit|security|vulnerab\w*|race( conditions?)?|thread[- ]safe|aba|is (this|it) (safe|correct|right)|backtrace|segfault|core dump|what'?s wrong)\b|סקירת קוד|תבדוק את הקוד|אבטחה|מה לא בסדר/i.test(req) && !why.includes('security')) { hard += 1; why.push('code review'); }
    if (has('tradeoffs')) hard += 1;
    // A what-if with a question, read as writing or a short question ("if I double the price and lose a third of the
    // customers, do I earn more? explain"), is still reasoning about a scenario.
    if (type !== 'analysis' && type !== 'code' && /\?/.test(req) && !/\bhow (far|long|much|many)\b|כמה זמן|כמה רחוק/i.test(req) && has('scenario')) hard += 1;
    if (type === 'analysis') {
      if (has('decision')) hard += 1;
      // "If I drive 60 mph for 2.5 hours, how far did I go?" is arithmetic, not a what-if (round 22).
      if (!/\bhow (far|long|much|many)\b|כמה זמן|כמה רחוק|כמה כסף/i.test(req) && has('scenario')) hard += 1;
      if (has('explain')) hard += 1;
      if (!/\bcompare (the )?(numbers? )?\d{1,3} (and|with|to) \d{1,3}\b/i.test(req) && has('compare')) hard += 1;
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
    const strict = /\bexactly\b|\brhym\w*|\bmeter\b|\bsyllables?\b|חרוז|משקל|\bmust\b|\bhas to\b|\bdo not\b|\bdon't change\b|\blegal(ly)?\b|\bkeep the (same|meaning|syllables)\b|\bkeep (the|my|his|her|their) (voice|tone|slang|meaning)\b|\bclauses?\b|\brider\b|\bcontract\b|\bbrief\b|סעיף|חוזה|בריף|בדיוק|חייב|חייבת|משפטי(ת)?(?=$|[\s,.;:!?])|אסור|לשמור על/i.test(req);
    // Creative copy (slogans, names, witty lines) is the product itself for many users, not a light job.
    const creative = /\b(slogans?|taglines?|witty|brand names?|naming)\b|סלוגן|שנון|שנונה|שם למותג|שמות למותג|קריאייטיב/i.test(req);
    // A request in parts ("a short paragraph on quicksort, then implement it with tests") is as light as its heaviest
    // part, not its first one (30-agent test round 2, 24 Dec).
    const multi = /\b(and then|then|after that|afterwards)\b|(^|\s)(ואז|אחר כך|אחרי זה|ולאחר מכן)(\s|$)/i.test(req);
    // Converting pasted code to another dialect or framework is real work, not a light rewrite (QA 25).
    const portCode = (codePasted || /\bSELECT\b[^;]{0,400}\bFROM\b/.test(t) || /\bselect\s+(\*|[\w.]+\s*,)[^;]{0,400}\bfrom\b|\bwith\s+\w+\s+as\s*\(/i.test(t)) && /\b(convert|port|turn (this|it|these) into|migrate)\b/i.test(req);
    const light = !strict && !creative && !multi && !portCode && hard === 0 && ((reqLen <= 160 && parts <= 1) || RULES.light.test(req.slice(0, 40))) && has('light');
    // A one-line question that asks to make nothing, with no sign of a hard task: a quick question.
    const QUICK_START = /^\s*(?:ok(?:ay)?,? (?:thanks|thx|cool|great)?,? ?(?:and |so )?|and |so |also )?(what|who|when|where|which|how|is|are|does|do|did|can|should|what's|how's|whats|hows|wheres|whos|whens|whys|מה|מי|מתי|איפה|איך|כמה|האם|איזה|איזו)(\s|$)/i;
    const pasted = t.length - typed.length > 300;
    const quick = !portCode && reqLen <= (type === 'code' ? 65 : 90) && !pasted && !req.includes('\n') && hard === 0 && nums < 3 && !stakes
      && (type === 'code' || QUICK_START.test(req) || /\?\s*\S{0,12}\s*$/.test(req))
      && !/\b(writ\w*|draf\w*|create|build|design|plan|generate|prepare|implement\w*|make|optimi[sz]e|refactor|convert|debug|add)\b|(^|\s)[וש]?(תכתוב|תכתבי|תכתבו|תבנה|תבני|תבנו|תכין|תכיני|תכינו|תתכנן|תתכנני|תנסח|תנסחי|לכתוב|לנסח|לנתח|לתכנן|לבנות|להכין|לסכם)(\s|$)/i.test(req)
      // A bug that comes and goes, or a choice between two courses of action, is no quick question.
      && !(type === 'code' && /\b(bug|race|deadlock|crash\w*|leak\w*|hangs?|panic\w*|error|exception|traceback|segfault|segmentation|prod|production|going on)\b|באג|קורס|נתקע|שגיאה/i.test(req))
      // Concurrent code is never a quick one-liner, however short the ask ("implement a lock-free MPMC queue in C++").
      && !(type === 'code' && /\b(lock[- ]free|wait[- ]free|thread[- ]safe|concurren\w*|mutex\w*|atomics?|mpmc|spsc)\b/i.test(req))
      && !/(^|\s)ל\S{2,}[^?]{0,80}\sאו\s|מתלבט|מתלבטת|דעתכם|מה לעשות|\bor should\b/i.test(req)
      // Asking why, what would happen, or which fits me is reasoning, not a quick fact.
      && !/\bworth\b|שווה ל|\bunder (the )?(gdpr|ccpa|hipaa|law|act|section|article)\b|לפי (חוק|תיקון|סעיף|תקנות|פקודת)|^\s*(if|suppose|אם|נניח)\s|\bexplain (how|why)\b|תסביר איך|תסביר למה|\? ?תסביר|\bwhy\b|\bwhat would happen\b|\bany idea\b|\bfor me\b|\bshould i\b|(^|\s)ו?למה(\s|$)|מתאים לי|כדאי לי|עדיף לי/i.test(req);
    if (quick) why.push('quick question');
    // Asking what an error means or how two things differ, with nothing to fix or write, is an explanation the light
    // level gives well (30-agent test, 24 Dec: "what's the difference between let and const" went to Think on savings).
    const explainOnly = type === 'code' && reqLen <= 300 && !stakes && hard === 0
      && /\bwhat does (this|that|the|it)( error| message| warning| exception)? mean\b|\bwhat('s| is) the difference between\b|(^|\s)מה (זה|השגיאה(?: הזאת| הזו)?) (אומר|אומרת)(\s|\?|$)|(^|\s)מה ההבדל בין/i.test(req)
      && !multi && !/\b(fix|solve|refactor|write|implement|build|optimi[sz]e|convert|add|debug|rewrite|then)\b|תתקן|תתקני|תפתור|תכתוב|תבנה|תממש|תמיר|תוסיף|ואז/i.test(req);
    if (explainOnly && !quick) why.push('explain only');

    let level;
    // A short question is short in words only: "is 2^31-1 prime" or "simple q: is P = NP" can be hard (round 22).
    if (type === 'short') level = hard >= 2 ? 'hard' : hard === 1 ? 'medium' : 'simple';
    else if (type === 'summary') level = has('judge') ? 'hard' : t.length > 6000 || has('structured') ? 'medium' : 'simple';
    else if (light || quick || explainOnly) level = hard >= 2 ? 'medium' : 'simple';
    else level = hard >= 2 ? 'hard' : 'medium';
    // Rule levels the model may raise by one step only, and only when it is fairly sure.
    // A summary with a question about it ("what do they actually want from me, anything to worry about?") is not capped.
    const capped = level === 'simple' && (light || quick || explainOnly || type === 'short' || (type === 'summary' && reqLen <= 60 && !req.includes('?')));

    const p = probs === undefined ? modelProbs(t) : probs;
    let clear = level === 'hard';
    if (p && capped) {
      // A light job, a quick question or a plain summary: the model may make it medium, never hard. Round 21 (10-agent
      // test): "10 subject lines", "תסביר לי בפשטות" and "git: undo last commit" went to deep thinking.
      if (!explainOnly && (p[2] >= th.capUp || p[1] >= th.capMedium) && p[0] < th.simple) level = 'medium';
      // A summary is short only in the request; the material can make it hard ("into the 3-4 real underlying issues").
      if (!light && !quick && type === 'summary' && p[2] >= 0.65) level = 'hard';
      if (stakes && level === 'simple') { level = 'medium'; why.push('high stakes'); }
      if (portCode && level === 'simple') level = 'medium';
      return { level, why, points: hard, probs: p, clear: false, stakes };
    }
    if (p) {
      const ruleLevel = level;
      // Points that only describe a weighty-sounding ask (explain, compare, pros and cons, numbers, many parts) make a task
      // hard only when the model leans that way too (QA, 26 Dec: "compare Jira, Linear and Asana with pros and cons" and
      // "explain L1 vs L2" went to deep thinking; 40 testers called them medium).
      const softOnly = !why.some((w) => !SOFT_POINTS.includes(w) && w !== 'padding ignored');
      const ruleHard = ruleLevel === 'hard' && p[0] < th.veto && !(softOnly && th.softRule && p[2] < th.softRule);
      // With no sign of a hard task in the rules, the model alone needs more confidence (0.35 -> 0.45): at 0.35 a
      // birthday greeting, a WhatsApp question and a parents' email went to deep thinking (10-agent test, 22 Dec).
      // One such point and the model leaning a little hard is not enough either (same QA): it needs the model fairly sure.
      const strongPts = why.some((w) => !SOFT_POINTS.includes(w) && w !== 'padding ignored');
      const modelHard = hard === 0 ? th.hardAlone : hard === 1 && !strongPts && th.hardOneSoft ? th.hardOneSoft : th.hard;
      if (ruleHard || p[2] >= modelHard) level = 'hard';
      // The model may veto one step, never two: a rule-hard proof the model calls simple is medium (round 22:
      // "prove there are infinitely many primes, short pls" went to Haiku). A rule point blocks "simple" too.
      else if (ruleLevel === 'hard' || hard > 0) level = 'medium';
      else if ((ruleLevel === 'simple' && p[0] >= th.simple) || p[0] >= th.simpleAlone) level = 'simple';
      else level = 'medium';
      // A summary of pasted material is hard only for a rule reason (a judgement to make, a contract to check): the paste
      // itself made the model lean hard (fresh set, 26 Dec: 2 of 39 summaries of a paste were hard to the writers).
      // Asking why sources disagree, what lies under the issues, or which to choose is analysis on top of the summary.
      if (type === 'summary' && level === 'hard' && ruleLevel !== 'hard' && hard < 2 && req.trim()
        && !/\b(why|disagree\w*|contradict\w*|underlying|root causes?|recommend\w*|which (one )?(is better|should))\b|למה|סותר|סותרים|חולקים|מה הסיבה|שורש הבעיה|תמליץ|מה עדיף/i.test(req)) level = 'medium';
      if (level === 'hard' && ruleLevel !== 'hard') why.unshift('like hard examples');
      const top = p[2] >= p[0] && p[2] >= p[1];
      // Clearly hard needs more than depth words or digits: a proof or puzzle, three rule points, or the model's top answer.
      clear = level === 'hard' && ((ruleHard && (['verse', 'contract review', 'security', 'large refactor', 'big build'].some((w) => why.includes(w)) || (why.includes('long') && why.includes('long or literary')))) || (ruleHard && p[2] >= th.clearRule && (top || puzzle || hard >= 3 || why.includes('design') || why.includes('elusive') || th.clearAny)) || (p[2] >= th.clearModel && (top || th.clearAny)));
    }
    if (stakes && level === 'simple') { level = 'medium'; why.push('high stakes'); }
    if (portCode && level === 'simple') level = 'medium';
    return { level, why, points: hard, probs: p, clear, stakes };
  }

  // probs: the model's answer given from outside (cross-validation in tools/), which also leaves out the safety net.
  function difficultyOf(text, type, probs) {
    const r = rawDifficulty(text, type, probs, TH);
    if (probs !== undefined || !r.level || (r.level === 'hard' && r.clear)) return r;
    const gp = modelProbs((text || '').trim(), 'DIFFICULTY_GUARD');
    if (!gp) return r;
    const g = rawDifficulty(text, type, gp, TH_GUARD);
    if (g.level !== 'hard') return r;
    if (r.level === 'hard') return { ...r, clear: !!g.clear };
    return { ...r, level: 'hard', clear: !!g.clear, why: ['like hard examples', ...r.why.filter((w) => w !== 'like hard examples')] };
  }

  // A medium task with no sign of a hard one: at most one rule point and the model not leaning hard. Balance may
  // suggest stepping down from deep thinking for it (decision.js soft).
  // Analysis needs a cleaner bill: no rule point at all and the model further from hard (a logic puzzle at 0.32 is hard).
  // Round 22: analysis now needs positive evidence to count as possibly hard (two rule points, or hard is the model's
  // top answer); "evaluate this: 2+2=4" and a CSV column count went to deep thinking under balance.
  const top = (p) => p && p[2] >= p[0] && p[2] >= p[1];
  const softMedium = (d, type) => !!d && d.level === 'medium' && !d.stakes && (type === 'analysis'
    // 1.0.22: the model leaning hard (0.5 or more) is the sign now; rule points alone no longer count, since the soft
    // ones (explain, compare, pros and cons) no longer make a task hard either (QA, 26 Dec, tune half).
    ? !(d.probs && d.probs[2] >= 0.5)
    : d.points <= 1 && (!d.probs || d.probs[2] < 0.5));

  const api = { difficultyThresholds: TH, difficultyOf, difficultyModelProbs: modelProbs, softMedium, stakesOf, distressed, coreOf, difficultyRequest: request, difficultyModelInput: modelInput };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
