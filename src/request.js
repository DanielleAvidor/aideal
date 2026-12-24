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
    + 'what|why|how|which|tl;?dr)\\b|'
    + '^\\s*(?:תסכם|תסכמי|סכם|סכמי|תתקן|תתקני|תקן|תקני|תתרגם|תתרגמי|תרגם|תרגמי|תסביר|תסבירי|הסבר|הסבירי|תכתוב|תכתבי|כתוב|כתבי|'
    + 'תנסח|תנסחי|נסח|נסחי|תערוך|תערכי|ערוך|ערכי|תשפר|תשפרי|שפר|שפרי|תענה|תעני|ענה|עני|תכין|תכיני|הכן|הכיני|תבדוק|תבדקי|בדוק|בדקי|'
    + 'תקצר|תקצרי|קצר|קצרי|תן|תני|מה|למה|איך|איזה|תוכל|תוכלי|בבקשה|אפשר|אשמח|אני צריך|אני צריכה|רוצה|בנקודות|בקצרה|סיכום|לסכם|לתרגם|לתקן|לקצר)(?:\\s|$)'
    // A short closing line in Hebrew that names the job ("בנקודות", "סיכום קצר בבקשה", "📝 תסכם"), emoji first or not.
    + '|^[\\p{Extended_Pictographic}\\s]*(?:תסכם|תסכמי|סכם|תתרגם|תתקן|תקצר|תסביר|בנקודות|בקצרה|סיכום|tl;?dr|summary|bullets?)[\\s.!?]*$', 'iu');
  const TYPED_VOICE = /\b(i|i'm|im|i've|ive|my|we|we're|our|us|me|can (you|u)|could (you|u)|please|pls|plz|need|want|help)\b|\?|(^|\s)(אני|שלי|שלנו|אנחנו|יש לי|יש לנו|תוכל|תוכלי|בבקשה|צריך|צריכה|רוצה|תעזור|תעזרי)(\s|$)/i;
  const CODE_LINE = /[;{}]\s*$|^\s*(def|function|class|import|from|return|const|let|var|for|if|while|#include)\b|=>/;

  const isAsk = (line) => ASK.test(line);
  const readsAsRequest = (line) => isAsk(line) || /:\s*$/.test(line);

  // opts.voice (default true): keep a long first line that reads as typed. The difficulty model was trained without
  // this rule and is measured that way, so difficulty.js turns it off; type detection uses it.
  function typedRequest(text, short, opts) {
    const useVoice = !opts || opts.voice !== false;
    // Past 20,000 characters keep the start and the end: the ask is often the last line (round 22: "summarize this in
    // 3 bullets" after a 21k paste was cut off, and the paste's first line became the request).
    const t = text.length > 20000 ? text.slice(0, 12000) + '\n' + text.slice(-4000).replace(/^[^\n]*\n/, '') : text;
    if (t.length <= short) return { request: t, pasted: false, code: false };
    const lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      const one = lines[0] || '';
      return { request: one.length > 350 ? one.slice(0, 200) + ' … ' + one.slice(-150) : one, pasted: false, code: false };
    }
    // A long first line is pasted text, unless it reads as typed: the user writing about themselves or asking ("I wrote
    // this essay…", "our sensors die in 3 months…", "can u group them…"). People who type in English often write a
    // long one-line intro before the paste (24 Dec: those intros were dropped, so the paste alone set the type).
    const voice = useVoice && lines[0].length > 200 && TYPED_VOICE.test(lines[0].slice(0, 300));
    let first = lines[0].length > 200 && !voice ? '' : voice ? lines[0].slice(0, 200) + ' … ' + lines[0].slice(-150) : lines[0];
    const tailLine = lines[lines.length - 1];
    const last = tailLine.length <= 150 && isAsk(tailLine) && tailLine !== first ? tailLine : '';
    if (last && first && !readsAsRequest(first) && lines.length > 3) first = '';
    const code = lines.filter((l) => CODE_LINE.test(l)).length >= 3;
    // Nothing reads as a request: the user pasted first and hasn't typed the ask yet.
    // Only when the first line is plainly material too: long, code, a row of data, JSON, or an email's header or greeting.
    const head = lines[0] || '';
    const typedAsk = /\?|\b(how|what|why|which|summari[sz]e|write|explain|help|need|can you|please|tell me|review|check|fix|compare|analy[sz]e)\b|תסכם|תכתוב|תסביר|תבדוק|תעזור|צריך|צריכה|בבקשה/i;
    const material = (!first && !typedAsk.test(head.slice(0, 400))) || CODE_LINE.test(head) || /^[^\s,]+(,[^,]{0,25}){2,}$|\t.*\t|\|.*\|/.test(head) || /^[{[<]/.test(head)
      || /^(from|to|subject|date|dear|hi|hello|hey)\b|^(מאת|אל|נושא|תאריך|שלום|היי)(\s|:|,)/i.test(head);
    const noAsk = !last && material && !isAsk(head) && !lines.slice(-2).some(isAsk);
    return { request: [first, last].filter(Boolean).join('\n'), pasted: true, code, noAsk };
  }

  const api = { typedRequest, isAsk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
