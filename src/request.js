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
    + 'תקצר|תקצרי|קצר|קצרי|תן|תני|מה|למה|איך|איזה|תוכל|תוכלי|בבקשה|אפשר)(?:\\s|$)', 'i');
  const CODE_LINE = /[;{}]\s*$|^\s*(def|function|class|import|from|return|const|let|var|for|if|while|#include)\b|=>/;

  const isAsk = (line) => ASK.test(line);
  const readsAsRequest = (line) => isAsk(line) || /:\s*$/.test(line);

  function typedRequest(text, short) {
    const t = text.length > 20000 ? text.slice(0, 20000) : text;
    if (t.length <= short) return { request: t, pasted: false, code: false };
    const lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      const one = lines[0] || '';
      return { request: one.length > 350 ? one.slice(0, 200) + ' … ' + one.slice(-150) : one, pasted: false, code: false };
    }
    let first = lines[0].length > 200 ? '' : lines[0];
    const tailLine = lines[lines.length - 1];
    const last = tailLine.length <= 150 && isAsk(tailLine) && tailLine !== first ? tailLine : '';
    if (last && first && !readsAsRequest(first) && lines.length > 3) first = '';
    const code = lines.filter((l) => CODE_LINE.test(l)).length >= 3;
    return { request: [first, last].filter(Boolean).join('\n'), pasted: true, code };
  }

  const api = { typedRequest, isAsk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
