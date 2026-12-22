// AIdeal decision mechanism (PRD section 7): fixed rules, same input -> same recommendation.
// decide({ type, options, currentId, preference, quota, difficulty, clearlyHard }) ->
//   clearlyHard: false lets savings mode keep a hard-looking task on the advanced model (difficulty.js clear).
//   { state: 'fits' | 'switch' | 'unclear' | 'quota_out' | 'none', target, reason, lowQuota }
(function (root) {
  const LEVELS = ['light', 'advanced', 'deep'];
  const idx = (level) => LEVELS.indexOf(level);

  // What each preference asks for, per task type: a level, or the best rank for a task.
  // The "savings" column doubles as the minimum level the task needs.
  const SPEC = {
    best: { short: { level: 'light' }, summary: { rank: 'summary' }, writing: { rank: 'writing' }, code: { rank: 'code' }, analysis: { level: 'deep' } },
    // Balance gives each task the model that is enough for it: the advanced level, deep thinking only when the task is
    // hard (HARD_FLOOR below). Round 19: users on a top model were told "fits" for easy writing, which spent quota.
    // Analysis too gets deep thinking only when hard (round 21, 10-agent test: every medium analysis went to deep
    // thinking, "this needs reasoning" on a slide outline and a definition question).
    balance: { short: { level: 'light' }, summary: { level: 'light' }, writing: { level: 'advanced' }, code: { level: 'advanced' }, analysis: { level: 'advanced' } },
    savings: { short: { level: 'light' }, summary: { level: 'light' }, writing: { level: 'light' }, code: { level: 'advanced' }, analysis: { level: 'advanced' } },
  };
  // A simple analysis question ("explain simply the difference between X and Y") needs no more than a light model.
  const MIN_LEVEL = { short: 'light', summary: 'light', writing: 'light', code: 'advanced', analysis: 'light' };

  // Difficulty moves the level within the table: a hard task (multi-step reasoning or careful judgment) gets deep
  // thinking whatever its type; a simple one gets at most the type's minimum (except under "best fit", which never lowers).
  const HARD_FLOOR = { short: 'deep', summary: 'deep', writing: 'deep', code: 'deep', analysis: 'deep' };

  const REASON = {
    short: 'enough_light', summary: 'enough_light', writing: 'better_writing', code: 'better_code', analysis: 'better_thinking',
  };

  // Ranks within TIE points of each other are a tie (benchmark noise, assumed reasoning levels): the current option
  // wins a tie, then the one that uses less of the plan's allowance.
  const TIE = 3;
  function byRank(task, currentId) {
    return (a, b) => {
      const d = b.rank[task] - a.rank[task];
      if (Math.abs(d) >= TIE) return d;
      return ((b.id === currentId) - (a.id === currentId)) || ((a.cost || 0) - (b.cost || 0)) || d;
    };
  }

  // Best option at a level; if the level is missing, the closest level above, then below (never below min).
  function pickAtLevel(cands, level, task, min, currentId) {
    const order = [idx(level)];
    for (let d = 1; d < LEVELS.length; d++) order.push(idx(level) + d, idx(level) - d);
    for (const i of order) {
      if (i < idx(min) || i < 0 || i >= LEVELS.length) continue;
      const at = cands.filter((o) => o.level === LEVELS[i]).sort(byRank(task, currentId));
      if (at.length) return at[0];
    }
    return null;
  }

  // other: the picker is on a model AIdeal has no rank for (ChatGPT's "Older models", e.g. "5.6 High"), given as
  //   { level, name }. The recommendation then moves to the current model at no lower level, unless the task is simple.
  // soft: a medium task with no sign of a hard one (difficulty.js points and model), so a step down from deep thinking
  //   is safe to suggest under balance or savings.
  function decide({ type, options, currentId, preference, quota, difficulty, clearlyHard = true, other = null, soft = false }) {
    const pref = SPEC[preference] ? preference : 'balance';
    const q = (id) => (quota && quota[id]) || 'unknown';
    if (!options || options.length < 2) return { state: 'none' };
    if (!SPEC[pref][type]) return { state: 'unclear' };

    const usable = options.filter((o) => q(o.id) !== 'out');
    if (!usable.length) return { state: 'quota_out' };
    // Premium options (ChatGPT Pro, Claude Fable: tight weekly allowance or extra charges) are recommended only under
    // "best fit", unless nothing else is left.
    const regular = usable.filter((o) => !o.premium);
    const cands = pref === 'best' || !regular.length ? usable : regular;

    const spec = SPEC[pref][type];
    const min = MIN_LEVEL[type];
    // Best fit: among options that tie on rank, the stronger one (a user who asked for the best fit on Google AI Plus
    // gets Helium for client copy, not Auto; 10-agent re-test).
    const bestOrder = (a, b) => {
      const d = b.rank[spec.rank] - a.rank[spec.rank];
      return Math.abs(d) >= TIE ? d : (idx(b.level) - idx(a.level)) || byRank(spec.rank, currentId)(a, b);
    };
    let target = spec.level
      ? pickAtLevel(cands, spec.level, type, min, currentId)
      : cands.slice().sort(pref === 'best' ? bestOrder : byRank(spec.rank, currentId))[0];
    if (!target) target = cands.slice().sort(byRank(type, currentId))[0];

    let reason = REASON[type];
    // A best-fit pick that won only on the tie-break is not better at the task: say why it's suggested instead
    // ("כי הוא כותב טוב יותר" for Helium over Auto, which share one measurement, was a false claim; re-test 2).
    if (pref === 'best' && !spec.level) {
      const plain = cands.slice().sort(byRank(spec.rank, currentId))[0];
      if (plain && plain.id !== target.id && Math.abs(plain.rank[spec.rank] - target.rank[spec.rank]) < TIE) {
        reason = difficulty === 'hard' ? 'hard_task' : 'medium_task';
      }
    }
    let floor = min;
    // Savings mode spends deep thinking only on clearly hard tasks; one that only looks hard gets the advanced model.
    const hardFloor = pref === 'savings' && !clearlyHard ? 'advanced' : HARD_FLOOR[type];
    if (difficulty === 'hard' && idx(hardFloor) > idx(target.level)) {
      // The floor's level, or the closest one above the current target when the plan has no such level (Google AI
      // Plus has no deep thinking: hard writing stayed on Auto, 10-agent test).
      const up = pickAtLevel(cands, hardFloor, type, LEVELS[idx(target.level) + 1], currentId);
      if (up) { target = up; reason = 'hard_task'; }
    }
    // A medium task needs a capable model: never the light one. It isn't lowered from deep thinking either: the
    // rules miss many hard tasks phrased casually, and a hard task on a weaker model is the costlier mistake
    // (round 11: capping medium at "advanced" in balance saved deep thinking on 9 of 42 messages but sent 3 more
    // hard tasks below it).
    if (difficulty === 'medium' && idx(target.level) < idx('advanced')) {
      const up = pickAtLevel(cands, 'advanced', type, 'advanced', currentId);
      if (up) { target = up; reason = 'medium_task'; }
    }
    // Balance: a medium analysis that might be hard (not soft) still gets deep thinking; only one with no sign of a
    // hard task stays on the advanced model. Logic puzzles and estimates hide their difficulty in plain words.
    if (pref === 'balance' && type === 'analysis' && difficulty === 'medium' && !soft && idx(target.level) < idx('deep')) {
      const up = pickAtLevel(cands, 'deep', type, LEVELS[idx(target.level) + 1], currentId);
      if (up) { target = up; reason = 'better_thinking'; }
    }
    if (difficulty === 'hard') floor = LEVELS[Math.max(idx(min), Math.min(idx(hardFloor), idx(target.level)))];
    if (difficulty === 'medium') floor = LEVELS[Math.max(idx(min), Math.min(idx('advanced'), idx(target.level)))];
    if (difficulty === 'simple' && pref !== 'best' && idx(target.level) > idx(min)) {
      const down = pickAtLevel(cands, min, type, min, currentId);
      if (down) { target = down; reason = 'simple_task'; }
    }
    let lowQuota = false;
    if (q(target.id) === 'low') {
      const sameLevel = cands.filter((o) => o.level === target.level && o.id !== target.id && q(o.id) !== 'low')
        .sort(byRank(type, currentId))[0];
      const lower = LEVELS[idx(target.level) - 1];
      if (sameLevel) {
        target = sameLevel;
      } else if (pref === 'balance' && lower && idx(lower) >= idx(floor)) {
        const down = cands.filter((o) => o.level === lower && q(o.id) !== 'low').sort(byRank(type, currentId))[0];
        if (down) { target = down; reason = 'saves_quota'; } else lowQuota = true;
      } else {
        lowQuota = true;
      }
    }

    if (other) {
      if (difficulty !== 'simple' && idx(target.level) < idx(other.level)) {
        const same = pickAtLevel(cands, other.level, type, other.level, currentId);
        if (same) target = same;
      }
      return { state: 'switch', target, reason: 'newer_model', lowQuota };
    }

    const current = options.find((o) => o.id === currentId);
    if (current && q(current.id) !== 'out') {
      // Compared with every usable option, premium included: a user who chose ChatGPT Pro isn't told to leave it.
      // Best fit on deep thinking, simple task: say that the advanced model is enough, so the badge tells something
      // ("✓ Opus fits" on every message told a Max user nothing; 10-agent re-test). Never below the advanced model.
      if (pref === 'best' && difficulty === 'simple' && current.level === 'deep' && idx(target.level) >= idx(current.level)) {
        const lighter = pickAtLevel(cands.filter((o) => !o.premium), 'advanced', type, 'advanced', currentId);
        if (lighter && lighter.level === 'advanced') return { state: 'switch', target: lighter, reason: 'step_down', lowQuota: false };
      }
      const top2 = usable.filter((o) => o.level === current.level).sort(byRank(type, currentId)).slice(0, 2).map((o) => o.id);
      const sameAsTarget = current.id === target.id;
      const closeEnough = current.level === target.level && top2.includes(current.id) && q(current.id) !== 'low';
      if (sameAsTarget || closeEnough) {
        return { state: 'fits', target: current, reason, lowQuota: q(current.id) === 'low' };
      }
      // A task of medium difficulty isn't moved down from deep thinking: the user chose more than enough, and a step
      // down for real work (building a site) reads as wrong (live test, 22 Dec). Only simple tasks step down.
      // Round 21: unless nothing in the task looks hard (soft), and the user didn't ask for the best fit; then balance
      // suggests the advanced model, which is what users on a top model asked for (10-agent test, 22 Dec).
      if (idx(target.level) < idx(current.level) && difficulty === 'medium' && current.level === 'deep'
        && q(current.id) !== 'low' && !current.premium && (!soft || pref === 'best')) {
        return { state: 'fits', target: current, reason, lowQuota: false };
      }
      // Best fit never lowers, and for a simple task it doesn't push up either: a spelling question on Auto needs no
      // stronger model (10-agent test, 22 Dec).
      if (pref === 'best' && difficulty === 'simple' && idx(target.level) > idx(current.level) && q(current.id) !== 'low') {
        return { state: 'fits', target: current, reason, lowQuota: false };
      }
      // A step down says why it is enough and what it saves, never why the task needs more.
      if (idx(target.level) < idx(current.level)) reason = 'step_down';
    }
    return { state: 'switch', target, reason, lowQuota };
  }

  const api = { decide, SPEC, MIN_LEVEL, TIE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
