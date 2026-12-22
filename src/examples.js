// AIdeal example-based detector: compares a message with a few hundred labeled examples, on this computer only.
// A small linear model over character and word patterns, trained by tools/train.js; weights in src/examples-model.js.
// examplesClassify(text) -> { type, prob, probs } or null when no model is loaded.
(function (root) {
  const CLASSES = ['short', 'summary', 'writing', 'code', 'analysis', 'unclear'];
  const BITS = 14;
  const SIZE = 1 << BITS;

  // FNV-1a, folded to the table size.
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0) & (SIZE - 1);
  }

  const CODE_LINE = /[;{}]\s*$|^\s*(def|function|class|import|from|return|const|let|var|for|if|while|#include)\b|=>/;
  const HE = /[\u0590-\u05FF]/;

  // The request is what the user typed (request.js). Pasted text is replaced by one marker word, because its own
  // words (an email's "strategy", an article's "compare") say nothing about the task.
  const typedRequest = (root.AIdeal && root.AIdeal.typedRequest) || require('./request.js').typedRequest;
  function requestPart(text) {
    const r = typedRequest(text, 300);
    if (!r.pasted) return r.request;
    return (r.request + (r.code ? ' pastedcode' : ' pastedtext')).trim();
  }

  function features(text) {
    const t = (text || '').trim();
    const f = [];
    const lines = t.split('\n');
    const codeLines = lines.filter((l) => CODE_LINE.test(l)).length;
    const dataLines = lines.filter((l) => l.length < 200 && (l.match(/[,\t|]/g) || []).length >= 2 && /\d/.test(l)).length;
    const len = t.length;
    f.push('len:' + (len <= 12 ? 'xs' : len <= 30 ? 's' : len <= 60 ? 'm' : len <= 140 ? 'l' : len <= 600 ? 'xl' : len <= 1500 ? 'paste' : 'longpaste'));
    if (codeLines >= 3 || /```/.test(t)) f.push('meta:code');
    if (dataLines >= 3) f.push('meta:data');
    if (/\b[A-Z][A-Za-z]*(Error|Exception)\b|Traceback/.test(t)) f.push('meta:error');
    if (/`[^`\n]{1,200}`/.test(t)) f.push('meta:backtick');
    const req = requestPart(t).toLowerCase().replace(/\d+/g, '0');
    if (req.includes('?')) f.push('meta:q');
    if (req !== t.toLowerCase().replace(/\d+/g, '0')) f.push('meta:hasbody');
    f.push(HE.test(req) ? 'meta:he' : 'meta:en');
    const words = req.split(/[^\p{L}\p{N}'"-]+/u).filter(Boolean);
    f.push('nwords:' + Math.min(words.length, 12));
    if (words[0]) f.push('first:' + words[0]);
    if (words[1]) f.push('first2:' + words[0] + ' ' + words[1]);
    for (let i = 0; i < words.length; i++) {
      let w = words[i];
      f.push('w:' + w);
      // Hebrew prefixes (ו, ה, ב, כ, ל, מ, ש) glued to the word: add the bare word too.
      if (HE.test(w) && w.length > 3 && /^[והבכלמש]/.test(w)) f.push('w:' + w.slice(1));
      if (i + 1 < words.length) f.push('b:' + w + ' ' + words[i + 1]);
      w = ' ' + w + ' ';
      for (let n = 3; n <= 5; n++) for (let j = 0; j + n <= w.length; j++) f.push('c:' + w.slice(j, j + n));
    }
    return f;
  }

  // Bucket counts, scaled so long messages don't dominate.
  function vector(text) {
    const v = new Map();
    for (const s of features(text)) { const h = hash(s); v.set(h, (v.get(h) || 0) + 1); }
    let norm = 0;
    for (const x of v.values()) norm += x * x;
    norm = Math.sqrt(norm) || 1;
    for (const [k, x] of v) v.set(k, x / norm);
    return v;
  }

  let W = null; // Int8Array(SIZE * CLASSES.length), scaled by S
  let S = 1;
  let B = null;
  function load(model) {
    if (!model) return false;
    const bytes = typeof atob === 'function'
      ? Uint8Array.from(atob(model.w), (c) => c.charCodeAt(0))
      : Uint8Array.from(Buffer.from(model.w, 'base64'));
    W = new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length);
    S = model.scale;
    B = Float32Array.from(model.b);
    return true;
  }

  function scoresFor(v, w, b, scale) {
    const k = CLASSES.length;
    const sc = scale || 1;
    const z = Array.from(b);
    for (const [i, x] of v) for (let c = 0; c < k; c++) z[c] += w[i * k + c] * sc * x;
    const m = Math.max(...z);
    const e = z.map((x) => Math.exp(x - m));
    const s = e.reduce((a, x) => a + x, 0);
    return e.map((x) => x / s);
  }

  function examplesClassify(text) {
    if (!W && root.AIdeal && root.AIdeal.EXAMPLES_MODEL) load(root.AIdeal.EXAMPLES_MODEL);
    if (!W) return null;
    const probs = scoresFor(vector(text), W, B, S);
    let top = 0;
    for (let c = 1; c < probs.length; c++) if (probs[c] > probs[top]) top = c;
    return { type: CLASSES[top], prob: probs[top], probs: Object.fromEntries(CLASSES.map((c, i) => [c, probs[i]])) };
  }

  const api = { examplesClassify, examplesFeatures: features, examplesVector: vector, examplesScores: scoresFor, loadExamplesModel: load, EXAMPLE_CLASSES: CLASSES, EXAMPLE_SIZE: SIZE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
