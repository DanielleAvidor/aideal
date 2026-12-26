// AIdeal: the part of a message that the user typed, as opposed to what they pasted. Type detection
// (classifier.js, examples.js) and difficulty (difficulty.js) all read only this part, so the same rule lives here.
//
// typedRequest(text, short) -> { request, pasted, code }
//   A message up to `short` characters is all request. In a longer one:
//   - A single long line is a typed paragraph: its start and its end are kept (an ask often comes last).
//   - The first line is typed unless it is long (a long first line among many is pasted text).
//   - The last line is typed only when it reads like an ask, since a pasted email or article also ends with a short line.
//   - When the message ends with an ask and the first line doesn't read like a request (no ask word, no closing
//     colon), the first line was pasted too ("Hi Dana,") and only the ask is kept.
(function (root) {
  const ASK = new RegExp('\\?\\s*$|^\\s*(please|pls|can you|could you|would you|summari[sz]e|fix|translate|explain|rewrite|rephrase|'
    + 'write|draft|reply|respond|answer|make|review|improve|proofread|edit|shorten|correct|check|list|give|tell|help|turn|convert|'
    + 'what|why|how|which|tl;?dr|add|now (in|do|make|add|try|write|translate|turn|convert|the same|same)|same (for|in|but)|rename|flag|pull out|extract|find|compare|accept|refuse|i need|we need|need a|ok|okay|shorter|make it|in english|in hebrew|to english|to hebrew)\\b|'
    + '^\\s*ו?(?:תסכם|תסכמי|סכם|סכמי|תתקן|תתקני|תקן|תקני|תתרגם|תתרגמי|תרגם|תרגמי|תסביר|תסבירי|הסבר|הסבירי|תכתוב|תכתבי|כתוב|כתבי|'
    + 'תנסח|תנסחי|נסח|נסחי|תערוך|תערכי|ערוך|ערכי|תשפר|תשפרי|שפר|שפרי|תענה|תעני|ענה|עני|תכין|תכיני|הכן|הכיני|תבדוק|תבדקי|בדוק|בדקי|'
    + 'תקצר|תקצרי|קצר|קצרי|תן|תני|מה|למה|איך|איזה|תוכל|תוכלי|בבקשה|אפשר|אשמח|אני צריך|אני צריכה|רוצה|בנקודות|בקצרה|סיכום|לסכם|לתרגם|לתקן|לקצר|תעשה|תעשי|תשכתב|תשכתבי|תהפוך|תהפכי|תוסיף|תוסיפי|תחזיר|תחזירי|לאנגלית|לעברית|יאללה|אז|צריך|צריכה|גם|ועכשיו|עכשיו)(?:\\s|$)'
    // A short closing line in Hebrew that names the job ("בנקודות", "סיכום קצר בבקשה", "📝 תסכם"), emoji first or not.
    + '|^[\\p{Extended_Pictographic}\\s]*(?:תסכם|תסכמי|סכם|תתרגם|תתקן|תקצר|תסביר|בנקודות|בקצרה|סיכום|tl;?dr|summary|bullets?)[\\s.!?]*$', 'iu');
  const TYPED_VOICE = /\b(i|i'm|im|i've|ive|my|we|we're|our|us|me|can (you|u)|could (you|u)|please|pls|plz|need|want|help)\b|\?|(^|\s)(אני|שלי|שלנו|אנחנו|יש לי|יש לנו|תוכל|תוכלי|בבקשה|צריך|צריכה|רוצה|תעזור|תעזרי)(\s|$)/i;
  const CODE_LINE = /[;{}]\s*$|^\s*(def|function|class|import|from\s+\S+\s+import|return|const|let|var|for|if|while|#include)\b|=>|^\s*```/;
  // A short closing line the user typed after a paste, even with no ask word: a question anywhere in it, or the user's
  // own voice ("ok I need a reply that accepts the guarantee but refuses the sprinkler thing"). Not an email's own
  // sign-off (QA, 26 Dec: these asks were missed and the badge stayed hidden).
  const SIGN_OFF = /^\s*(thanks|thank you|best|regards|cheers|sincerely|looking forward|let me know|talk soon|bye|תודה|בברכה|להתראות|שלך|נשמח|אשמח לשמוע)\b/i;
  const typedTail = (line) => line.length <= 150 && !SIGN_OFF.test(line) && line.split(/\s+/).length >= 3 && (/\?/.test(line) || /^\s*(ok|okay|pls|please|can you|could you|would you|i need|i want|i'd like|we need|need a|help me|hey|אז|ו?אני צריכ?ה?|צריך|צריכה|תעשה|רוצה|יאללה|אוקיי|טוב אז|אפשר)(\s|,|$)/i.test(line));

  // An ask that opens with a verb of the job, and ask words anywhere in a line written in the user's own voice.
  const LEAD_ASK = /^\s*(?:please |pls |can you |could you |i need you to |help me )?(?:refactor|rewrite|implement|build|create|design|debug|optimi[sz]e|port|migrate|convert|review|go through|summari[sz]e|analy[sz]e|explain|translate|fix|write|draft|compare|check|find|extract|pull out|list|tell me|help)\b|^\s*ו?(?:תעבור|תעברי|תסכם|תסכמי|תסביר|תסבירי|תתרגם|תתרגמי|תתקן|תתקני|תבדוק|תבדקי|תכתוב|תכתבי|תנסח|תנסחי|תשכתב|תמצא|תמצאי|תוציא|תוציאי|תשווה|תנתח|תנתחי|תעזור|תעזרי|תגיד|תגידי)(?:\s|$)/i;
  const ASK_WORD = /\b(can you|could you|please|pls|tell me|explain|summari[sz]e|review|go through|help me|what (changed|do|does|should)|how (much|many|do|should))\b|(^|\s)ו?(תעבור|תעברי|תגיד|תגידי|תסביר|תסבירי|תסכם|תסכמי|תבדוק|תבדקי|תכתוב|תנסח|תעזור|תעזרי|תמצא|תוציא|תשווה|תנתח|בבקשה)(\s|$)/i;
  // A Hebrew request to "you" anywhere in the line ("זה הדוח מהקרן. תסביר לי בפשטות כמה הוא יקבל").
  const HE_ASK_ANY = /(^|\s)ו?(תעבור|תעברי|תגיד|תגידי|תסביר|תסבירי|תסכם|תסכמי|תבדוק|תבדקי|תכתוב|תכתבי|תנסח|תנסחי|תתרגם|תתרגמי|תעזור|תעזרי|תמצא|תמצאי|תוציא|תוציאי|תשווה|תנתח|תנתחי)(\s|$)/;
  const isAsk = (line) => ASK.test(line);
  const readsAsRequest = (line) => isAsk(line) || /:\s*$/.test(line);

  // opts.voice (default true): keep a long first line that reads as typed. The difficulty model was trained without
  // this rule and is measured that way, so difficulty.js turns it off; type detection uses it.
  function typedRequest(text, short, opts) {
    const useVoice = !opts || opts.voice !== false;
    // Past 20,000 characters keep the start and the end: the ask is often the last line (round 22: "summarize this in
    // 3 bullets" after a 21k paste was cut off, and the paste's first line became the request).
    const t = text.length > 20000 ? text.slice(0, 12000) + '\n' + text.slice(-4000).replace(/^[^\n]*\n/, '') : text;
    if (t.length <= short) {
      // "סכם לי בנקודות:" with a few pasted lines after it: the ask is the first line, the rest is material (QA, 26 Dec:
      // a 4-line chat under 300 characters counted as typed, and its words made a summary hard).
      const ls = t.split('\n').map((l) => l.trim()).filter(Boolean);
      if (ls.length >= 3 && /:\s*$/.test(ls[0]) && isAsk(ls[0]) && ls[0].length <= 150) return { request: ls[0], pasted: true, code: ls.slice(1).filter((l) => CODE_LINE.test(l)).length >= 3 };
      return { request: t, pasted: false, code: false };
    }
    const lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      const one = lines[0] || '';
      return { request: one.length > 350 ? one.slice(0, 200) + ' … ' + one.slice(-150) : one, pasted: false, code: false };
    }
    // A long first line is pasted text, unless it reads as typed: the user writing about themselves or asking ("I wrote
    // this essay…", "our sensors die in 3 months…", "can u group them…"). People who type in English often write a
    // long one-line intro before the paste (24 Dec: those intros were dropped, so the paste alone set the type).
    const voice = useVoice && lines[0].length > 200 && TYPED_VOICE.test(lines[0].slice(0, 300));
    // A long ask set apart by an empty line, before or after the paste, is typed too: "refactor this module to ports &
    // adapters, keep behaviour identical … add unit tests" over 400 lines of code, or a two-line ask in Hebrew under a
    // pasted contract (fresh set, 26 Dec: both were dropped, and the badge waited for a request that was already there).
    const blockFirst = /^\s*[^\n]+\n\s*\n/.test(t);
    const blockLast = /\n\s*\n[^\n]+\s*$/.test(t);
    const longAsk = (l) => l.length <= 600 && !SIGN_OFF.test(l) && l.split(/\s+/).length >= 3 && (isAsk(l) || LEAD_ASK.test(l) || HE_ASK_ANY.test(l)
      || (TYPED_VOICE.test(l.slice(0, 300)) && (/\?/.test(l) || ASK_WORD.test(l))));
    const leadAsk = useVoice && lines[0].length > 200 && !voice && blockFirst && longAsk(lines[0]);
    let first = lines[0].length > 200 && !voice && !leadAsk ? '' : voice || leadAsk ? lines[0].slice(0, 200) + ' … ' + lines[0].slice(-150) : lines[0];
    const tailLine = lines[lines.length - 1];
    const longTail = blockLast && t.length - tailLine.length > 300 && longAsk(tailLine);
    // A short line of plain words under pasted code or rows of data is the ask ("sort by revenue", "refactor this",
    // "תמיין לפי הכנסות"): code and data don't end that way (QA 20, 26 Dec: 22 of 27 such asks were missed).
    const dataRows = lines.filter((l) => /^[^\s,]+(,[^,]{0,25}){2,}$|\t.*\t/.test(l)).length >= 3;
    const codeAbove = lines.slice(0, -1).filter((l) => CODE_LINE.test(l)).length >= 3;
    const tailWords = tailLine.split(/\s+/).length;
    const plainTail = tailLine.length <= 80 && (codeAbove || dataRows) && tailWords <= 10
      && (tailWords >= 2 || /^(optimi[sz]e|refactor|debug|simplify|document|explain|fix|translate|summari[sz]e|ריפקטור|תייעל|תסביר|תתקן|תתרגם|תסכם)$/i.test(tailLine))
      && /\p{L}{2,}/u.test(tailLine) && !/[()=\[\]<>{}"'`#;:,\t|]|^\s*(\/\/|--|\*)/.test(tailLine) && !CODE_LINE.test(tailLine);
    const last = ((tailLine.length <= 150 && (isAsk(tailLine) || typedTail(tailLine) || plainTail)) || longTail) && tailLine !== first
      ? (longTail ? tailLine.slice(0, 250) + ' … ' + tailLine.slice(-150) : tailLine) : '';
    if (last && first && !readsAsRequest(first) && lines.length > 3) first = '';
    const code = lines.filter((l) => CODE_LINE.test(l)).length >= 3;
    // Nothing reads as a request: the user pasted first and hasn't typed the ask yet.
    // Only when the first line is plainly material too: long, code, a row of data, JSON, or an email's header or greeting.
    const head = lines[0] || '';
    const typedAsk = /\?|\b(how|what|why|which|summari[sz]e|write|explain|help|need|can you|please|tell me|review|check|fix|compare|analy[sz]e)\b|תסכם|תכתוב|תסביר|תבדוק|תעזור|צריך|צריכה|בבקשה/i;
    // A greeting counts as an email's opening only when it is a bare greeting ("Hi Moshe,"), never when it asks something
    // ("hey can you summarize these notes for me:"); "From" and "To" only as headers, with a colon (QA, 26 Dec).
    const greeting = head.length <= 40 && !typedAsk.test(head) && /^(dear|hi|hello|hey|good (morning|afternoon|evening)|שלום|היי|הי|אהלן|בוקר טוב|ערב טוב|צהריים טובים)\b[^?]*$/i.test(head);
    const material = (!first && !typedAsk.test(head.slice(0, 400))) || CODE_LINE.test(head) || /^[^\s,]+(,[^,]{0,25}){2,}$|^[^\s;]+(;[^;]{0,25}){2,}$|\t.*\t|\|.*\|/.test(head) || /^[{[<>]/.test(head)
      || /^(from|to|subject|date|cc|sent)\s*:|^(מאת|אל|נושא|תאריך)\s*:|^-{3,}\s*forwarded|^begin forwarded|^on .{4,80} wrote:\s*$/i.test(head) || greeting
      || (/^[A-Z\u0590-\u05FF][^\s,]{1,20},\s*$/.test(head));
    const noAsk = !last && material && !isAsk(head) && !lines.slice(-2).some(isAsk);
    return { request: [first, last].filter(Boolean).join('\n'), pasted: true, code, noAsk };
  }

  const api = { typedRequest, isAsk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
