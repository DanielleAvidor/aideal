// Opens the settings page on install (where consent is asked) and when the badge asks for it.
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
  // Before 1.0.10 a site with no plan chosen counted as paid; now it counts as free. Users who updated keep what they
  // had, so their recommendations don't change overnight (round 23).
  if (details.reason === 'update' && /^1\.0\.[0-9]$/.test(details.previousVersion || '')) {
    chrome.storage.local.get('settings', (d) => {
      const s = d && d.settings;
      if (!s || !s.consent) return;
      const plans = Object.assign({}, s.plans);
      let changed = false;
      for (const k of ['chatgpt', 'claude', 'gemini']) if (!plans[k]) { plans[k] = 'paid'; changed = true; }
      if (changed) chrome.storage.local.set({ settings: Object.assign({}, s, { plans }) });
    });
  }
});
// The toolbar button opens the settings page too.
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

// Chrome's built-in model (Gemini Nano, Prompt API for extensions, Chrome 138+). It runs on this computer;
// AIdeal uses it only when it is already downloaded ("available") and the user has not turned it off.
const TYPES = ['short', 'summary', 'writing', 'code', 'analysis', 'unclear'];
const SYSTEM = [
  'You label a message that a user is about to send to an AI chat assistant. Reply with the task type only.',
  'short: a quick factual question, a definition, a greeting or thanks.',
  'summary: asks to summarize, shorten or give the main points of a text, or pastes a long text with no other request.',
  'writing: asks to write, rewrite, translate, proofread or improve the wording of a message, post, letter or story.',
  'code: programming, scripts, errors, SQL, regex, spreadsheet formulas, developer tools.',
  'analysis: reasoning, comparing options, deciding, planning, math or logic, finding causes in data.',
  'unclear: depends on earlier messages in the chat ("again", "make it shorter", "the second one") or is too vague.',
  'The message may be in Hebrew, English or both.',
  'Also rate how hard the task is for an AI model:',
  'simple: a light model does it well (a fact, a short rewrite, a short summary, a one-line formula).',
  'medium: needs a capable model but not deep reasoning (a normal email, a standard function, a plain plan).',
  'hard: needs multi-step reasoning or careful judgment (math or logic, decisions with constraints, non-obvious bugs, design).',
].join('\n');
const LEVELS = ['simple', 'medium', 'hard'];
const SCHEMA = {
  type: 'object',
  properties: { type: { type: 'string', enum: TYPES }, difficulty: { type: 'string', enum: LEVELS } },
  required: ['type', 'difficulty'],
};

let base = null; // a promise of the base session; lost when Chrome stops the idle worker
async function nanoState() {
  if (typeof LanguageModel === 'undefined') return 'unsupported';
  try { return await LanguageModel.availability({ expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] }); } catch (e) { return 'unavailable'; }
}
// One question per tab at a time: a newer message from the same tab replaces the older question.
const current = new Map();
async function nanoClassify(text, tabKey) {
  if ((await nanoState()) !== 'available') return null;
  if (current.get(tabKey)) current.get(tabKey).abort();
  const ctrl = new AbortController();
  current.set(tabKey, ctrl);
  const timer = setTimeout(() => ctrl.abort(), 6000);
  let session = null;
  try {
    if (!base) {
      base = LanguageModel.create({
        initialPrompts: [{ role: 'system', content: SYSTEM }],
        expectedInputs: [{ type: 'text', languages: ['en'] }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
      });
    }
    session = await (await base).clone({ signal: ctrl.signal });
    // Only the request matters; a long paste is cut to its start and end.
    const msg = text.length > 1200 ? text.slice(0, 600) + '\n[...]\n' + text.slice(-400) : text;
    const out = await session.prompt('Message:\n' + msg, { responseConstraint: SCHEMA, signal: ctrl.signal });
    const parsed = JSON.parse(out);
    return {
      type: TYPES.includes(parsed.type) ? parsed.type : null,
      difficulty: LEVELS.includes(parsed.difficulty) ? parsed.difficulty : null,
    };
  } catch (e) {
    if (!ctrl.signal.aborted) base = null; // a broken base session is made again next time
    return null;
  } finally {
    clearTimeout(timer);
    if (current.get(tabKey) === ctrl) current.delete(tabKey);
    if (session) session.destroy();
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // Only AIdeal's own content scripts and pages may ask.
  if (!msg || sender.id !== chrome.runtime.id) return false;
  if (msg.type === 'openOptions') { chrome.runtime.openOptionsPage(); return false; }
  if (msg.type === 'nanoState') { nanoState().then((state) => sendResponse({ state })); return true; }
  if (msg.type === 'nanoClassify' && typeof msg.text === 'string') {
    // The page's own checks come first; this one holds even if a page skipped them (security review, 24 Dec).
    chrome.storage.local.get('settings').then((d) => {
      const st = d.settings || {};
      if (!st.consent || st.off || st.nano === false) { sendResponse({ type: null, difficulty: null }); return; }
      nanoClassify(msg.text, (sender.tab && sender.tab.id) || 'page').then((r) => sendResponse(r || { type: null, difficulty: null }), () => sendResponse({ type: null, difficulty: null }));
    }, () => sendResponse({ type: null, difficulty: null }));
    return true;
  }
  return false;
});
