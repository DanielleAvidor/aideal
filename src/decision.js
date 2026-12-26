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
  // downFirst: below before above (savings mode, when the level it wants is used up).
  function pickAtLevel(cands, level, task, min, currentId, downFirst) {
    const order = [idx(level)];
    for (let d = 1; d < LEVELS.length; d++) order.push(...(downFirst ? [idx(level) - d, idx(level) + d] : [idx(level) + d, idx(level) - d]));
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
  //   is safe to suggest under balance.
  // stakes: 'medical' | 'legal' | 'money' (difficulty.js stakesOf): never the light model, never "enough" from deep.
  function decide(args) {
    const res = decideRaw(args);
    // When an option is used up, say so instead of claiming the pick is better at the task (round 22: "Sonnet writes
    // better code than Opus" once Opus was marked out).
    const { quota } = args;
    // The model in use is used up: that is the reason to move, not that the other one is "better" (round 23).
    if (quota && quota[args.currentId] === 'out' && res.state === 'switch' && res.target && res.target.id !== args.currentId) {
      const cur = (args.options || []).find((o) => o.id === args.currentId);
      return Object.assign({}, res, { reason: 'quota_fallback', usedUp: cur ? cur.name : '', usedUpId: cur ? cur.id : '' });
    }
    if (quota && Object.values(quota).includes('out') && res.target && res.reason !== 'step_down_none') {
      const free = Object.fromEntries(Object.entries(quota).filter(([, v]) => v !== 'out'));
      const ideal = decideRaw(Object.assign({}, args, { quota: free }));
      if (ideal.target && ideal.target.id !== res.target.id && quota[ideal.target.id] === 'out') {
        return Object.assign({}, res, { reason: 'quota_fallback', usedUp: ideal.target.name, usedUpId: ideal.target.id });
      }
    }
    return res;
  }

  function decideRaw({ type, options, currentId, preference, quota, difficulty, clearlyHard = true, other = null, soft = false, stakes = null }) {
    const pref = SPEC[preference] ? preference : 'balance';
    const q = (id) => (quota && quota[id]) || 'unknown';
    if (!options || options.length < 2) return { state: 'none' };
    if (!SPEC[pref][type]) return { state: 'unclear' };

    const usable = options.filter((o) => q(o.id) !== 'out');
    if (!usable.length) return { state: 'quota_out' };
    const current = options.find((o) => o.id === currentId);
    // Premium options (ChatGPT Pro, Plus Extra High, Claude Fable: tight weekly allowance or extra charges): only under
    // "best fit", and there only for hard tasks or when the user is already on one. Round 22: best fit sent a thank-you
    // note to Extra High, and savings fell back to Fable once the regular models were used up.
    const regular = usable.filter((o) => !o.premium);
    let cands;
    if (pref === 'best') cands = difficulty === 'hard' || (current && current.premium) || !regular.length ? usable : regular;
    else if (!regular.length) return { state: 'quota_out' };
    else cands = regular;

    // High stakes and nothing at the advanced level or above is left: say the quota is out rather than "better: the
    // light model" for a child's dose (round 23).
    if (stakes && !cands.some((o) => idx(o.level) >= idx('advanced'))) return { state: 'quota_out' };
    const spec = SPEC[pref][type];
    let min = MIN_LEVEL[type];
    // Savings: a one-line script or a regex is fine on the light model (round 22: "print hello world" -> Sonnet).
    if (pref !== 'best' && type === 'code' && difficulty === 'simple' && !stakes) min = 'light';
    if (stakes && idx(min) < idx('advanced')) min = 'advanced';
    // Best fit: among options that tie on rank, the stronger one (a user who asked for the best fit on Google AI Plus
    // gets Helium for client copy, not Auto; 10-agent re-test).
    const bestOrder = (a, b) => {
      const d = b.rank[spec.rank] - a.rank[spec.rank];
      return Math.abs(d) >= TIE ? d : (idx(b.level) - idx(a.level)) || byRank(spec.rank, currentId)(a, b);
    };
    const downFirst = pref === 'savings';
    let target = spec.level
      ? pickAtLevel(cands, idx(spec.level) < idx(min) ? min : spec.level, type, min, currentId, downFirst)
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
    // A medium task needs a capable model: never the light one.
    if (difficulty === 'medium' && idx(target.level) < idx('advanced')) {
      const up = pickAtLevel(cands, 'advanced', type, 'advanced', currentId);
      if (up) { target = up; reason = stakes ? 'high_stakes' : 'medium_task'; }
    }
    if (stakes && idx(target.level) < idx('advanced')) {
      const up = pickAtLevel(cands, 'advanced', type, 'advanced', currentId);
      if (up) { target = up; reason = 'high_stakes'; }
    }
    // Balance: a medium analysis with positive signs of a hard one (not soft) still gets deep thinking.
    if (pref === 'balance' && type === 'analysis' && difficulty === 'medium' && (!soft || stakes) && idx(target.level) < idx('deep')) {
      const up = pickAtLevel(cands, 'deep', type, LEVELS[idx(target.level) + 1], currentId);
      if (up) { target = up; reason = 'better_thinking'; }
    }
    if (difficulty === 'hard') floor = LEVELS[Math.max(idx(min), Math.min(idx(hardFloor), idx(target.level)))];
    if (difficulty === 'medium') floor = LEVELS[Math.max(idx(min), Math.min(idx('advanced'), idx(target.level)))];
    // Best fit for a simple task never reaches past the advanced level by rank alone (round 23: "regex for an email"
    // from Haiku went to Opus "because it writes better code").
    if (difficulty === 'simple' && pref === 'best' && !stakes && idx(target.level) > idx('advanced') && (!current || idx(current.level) < idx('deep'))) {
      const capped = pickAtLevel(cands, LEVELS[Math.max(idx(min), idx('advanced'))], type, min, currentId);
      if (capped && idx(capped.level) < idx(target.level)) target = capped;
    }
    if (difficulty === 'simple' && pref !== 'best' && idx(target.level) > idx(min)) {
      const down = pickAtLevel(cands, min, type, min, currentId);
      if (down) { target = down; reason = 'simple_task'; }
    }
    // "A light model is enough" only when the pick is a light model (round 22: "Better: Opus · a light model is enough").
    if (reason === 'enough_light' && target.level !== 'light') reason = difficulty === 'hard' ? 'hard_task' : 'medium_task';
    let lowQuota = false;
    // High stakes on deep thinking: low quota is shown as a warning, never as "Sonnet is enough" (round 23).
    if (q(target.id) === 'low' && stakes && current && current.id === target.id && current.level === 'deep') lowQuota = true;
    else if (q(target.id) === 'low') {
      const sameLevel = cands.filter((o) => o.level === target.level && o.id !== target.id && q(o.id) !== 'low')
        .sort(byRank(type, currentId))[0];
      const lower = LEVELS[idx(target.level) - 1];
      if (sameLevel) {
        target = sameLevel;
      } else if (pref !== 'best' && lower && idx(lower) >= idx(floor)) {
        // Savings steps down too: it is the stricter mode (round 22).
        const down = cands.filter((o) => o.level === lower && q(o.id) !== 'low').sort(byRank(type, currentId))[0];
        // "Saves quota" only for a real step down from where the user is; a step up keeps its own reason (round 23).
        // "A light model is enough" only when it is one (bug hunt, 24 Dec); an advanced pick is "enough for this".
        if (down) { target = down; if (!current || idx(down.level) < idx(current.level) || down.id === current.id) reason = down.level === 'light' ? 'saves_quota' : 'step_down'; } else lowQuota = true;
      } else {
        lowQuota = true;
      }
    }

    if (other) {
      // Best fit never moves down, here too (round 23).
      if ((difficulty !== 'simple' || pref === 'best') && idx(target.level) < idx(other.level)) {
        const same = pickAtLevel(cands, other.level, type, other.level, currentId);
        if (same) target = same;
      }
      // "The newer model that replaces the older one" only for the same level or above: Haiku doesn't replace an older
      // Sonnet, so a step down reads as one (10-agent review, 23 Dec).
      // A simple question on an older premium option ("5.6 Pro") goes to the regular deep one, as it does from the
      // current Pro; and a move from a premium option to a regular one is a step down, which switches by itself only
      // under savings (bug hunt, 24 Dec: Pro to High read as "the newer model" and switched under balance).
      if (difficulty === 'simple' && !stakes && target.premium) {
        const reg = pickAtLevel(cands.filter((o) => !o.premium), 'deep', type, 'deep', currentId);
        if (reg && !reg.premium) target = reg;
      }
      const stepDown = idx(target.level) < idx(other.level) || (other.premium && !target.premium);
      return { state: 'switch', target, reason: stepDown ? 'step_down' : 'newer_model', lowQuota };
    }

    if (current && q(current.id) !== 'out') {
      const rk = (o) => (o.rank && o.rank[type] != null ? o.rank[type] : 0);
      const fits = () => ({ state: 'fits', target: current, reason, lowQuota: q(current.id) === 'low' });
      // Best fit never moves down, with one exception: a simple task on deep thinking, where the advanced model is
      // nearly as good, says so ("✓ Opus fits" on every message told a Max user nothing). Round 22: best fit told Opus
      // and Pro users "Better: Haiku" on quick questions, and Carbon users "Helium" for code 60 points weaker.
      if (pref === 'best' && q(current.id) !== 'low') {
        // A premium option (Pro, Extra High, Fable) for a simple question: the regular deep one gives the same answer
        // without the tight allowance (round 24: "72 F in C" on Pro "fits").
        if (difficulty === 'simple' && current.premium && !stakes) {
          const reg = pickAtLevel(cands.filter((o) => !o.premium), 'deep', type, 'deep', currentId);
          if (reg && !reg.premium) return { state: 'switch', target: reg, reason: 'step_down', lowQuota: false };
        }
        if (difficulty === 'simple' && current.level === 'deep' && !stakes) {
          const lighter = pickAtLevel(cands.filter((o) => !o.premium), 'advanced', type, 'advanced', currentId);
          if (lighter && lighter.level === 'advanced' && rk(current) - rk(lighter) <= 20) return { state: 'switch', target: lighter, reason: 'step_down', lowQuota: false };
          return fits();
        }
        if (idx(target.level) < idx(current.level)) return fits();
        // ...and for a simple task it doesn't push up either, once the current model meets the type's minimum.
        if (difficulty === 'simple' && idx(target.level) > idx(current.level) && idx(current.level) >= idx(min)) return fits();
      }
      // On a premium option (Extra High, Pro, Fable), the regular option at the same level is enough, and moving there
      // is a step down, never "better" (QA, 26 Dec: savings never left premium, and Extra High -> High said "Better" and
      // switched by itself under balance).
      // Balance leaves a user already on it there (no nag, no switch); savings steps down to the regular option.
      if (current.premium && !target.premium && target.level === current.level && !stakes && q(current.id) !== 'low') {
        if (pref === 'savings') return { state: 'switch', target, reason: 'step_down', lowQuota };
        if (pref === 'balance') return fits();
      }
      const atLevel = usable.filter((o) => o.level === current.level && (pref !== 'savings' || !o.premium || o.id === current.id)).sort(byRank(type, currentId));
      const top2 = atLevel.slice(0, 2).map((o) => o.id);
      const sameAsTarget = current.id === target.id;
      // Two options at a level are not automatically a tie (round 22: Neon "fits" a hard task 25 points below Carbon).
      const closeEnough = current.level === target.level && q(current.id) !== 'low'
        && ((atLevel.length >= 3 && top2.includes(current.id)) || Math.abs(rk(target) - rk(current)) < TIE);
      if (sameAsTarget || closeEnough) return fits();
      // A costlier option that measures the same is no better (Gemini Auto and Helium share one measurement): a simple
      // task fits; a harder one still moves, since Auto may pick a faster model, but never "because it's better".
      if (idx(target.level) > idx(current.level) && rk(target) - rk(current) < TIE) {
        if (difficulty === 'simple' && !stakes) return fits();
        reason = current.id === 'auto' ? 'auto_unsure' : stakes ? 'high_stakes' : difficulty === 'hard' ? 'hard_task' : 'medium_task';
      }
      // A medium task isn't moved down from deep thinking under balance when something in it might be hard.
      // Savings steps down (round 22: Opus "fits" omelette steps and phone comparisons under savings).
      if (idx(target.level) < idx(current.level) && difficulty === 'medium' && current.level === 'deep' && (q(current.id) !== 'low' || stakes)) {
        // High stakes keep deep thinking in every mode: "Sonnet is enough" is no advice for a drug interaction (round 23).
        const keep = stakes || (pref === 'balance' && !soft);
        if (keep && !current.premium) return { state: 'fits', target: current, reason, lowQuota: q(current.id) === 'low' };
        // From a premium deep option, the regular deep one (Plus Extra High -> High), not two levels down.
        if (keep && current.premium && stakes) return { state: 'fits', target: current, reason: 'high_stakes', lowQuota: q(current.id) === 'low' };
        if (keep && current.premium) {
          const deepReg = pickAtLevel(cands, 'deep', type, 'deep', currentId);
          if (deepReg && deepReg.id !== current.id) return { state: 'switch', target: deepReg, reason: 'step_down', lowQuota: false };
          return fits();
        }
      }
      // High stakes on a deep model (premium included) stay there: no "Enough … saves quota" for chest pain or a
      // drug question (round 24). Low quota shows as the warning instead.
      if (stakes && current.level === 'deep' && idx(target.level) <= idx(current.level) && target.id !== current.id) {
        return { state: 'fits', target: current, reason: 'high_stakes', lowQuota: q(current.id) === 'low' };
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
