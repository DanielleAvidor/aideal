// AIdeal quota estimate (PRD section 7): the site's own limit notices first, then the user's "my quota ran out" mark.
// Messages are not counted: limits per plan are rarely published, so anything else is "unknown", never a guess.
(function (root) {
  const HOUR = 3600 * 1000;
  const DEFAULT_OUT_HOURS = 5; // initial value when the site shows no reset time
  const NOTICE_LOW_TTL = 3 * HOUR;

  function quotaState(record, now) {
    const r = record || {};
    if (r.manualOutUntil && r.manualOutUntil > now) return 'out';
    if (r.notice && r.notice.state === 'out' && r.notice.until > now) return 'out';
    if (r.notice && r.notice.state === 'low' && now - r.notice.at < NOTICE_LOW_TTL) return 'low';
    return 'unknown';
  }

  function markOut(record, now, limit, untilFromSite) {
    const hours = (limit && limit.windowHours) || DEFAULT_OUT_HOURS;
    return Object.assign({}, record, { manualOutUntil: untilFromSite || now + hours * HOUR });
  }

  // Upgrade offers and help links talk about limits without saying one was reached (round 22: "Upgrade to Plus to get
  // higher usage limits" next to the box marked the model used up for 5 hours).
  const UPSELL = /\b(upgrade|get (plus|pro|more)|subscribe|higher|more|increase[sd]?|learn (more|how)|see (details|usage|plans)|about|how (do|does|to))\b[^.!?]{0,40}\blimits?\b|\blimits?\b[^.!?]{0,20}\b(details|faq|help)\b|שדרג|לשדרג|מידע נוסף|מגבלות גבוהות/i;
  const DAY = 24 * HOUR;
  // Whole names or the usual short forms with a word end: "mon" inside "monthly" is no Monday (round 23).
  const WEEKDAYS = ['sun(day)?', 'mon(day)?', 'tue(s|sday)?', 'wed(nesday)?', 'thu(rs?|rsday)?', 'fri(day)?', 'sat(urday)?'];
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const HE_MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  const HE_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  // When the site says the limit resets: "at 3:00 PM", "until 6:41 PM", "resets Mon 9:00 AM", "עד 15:00", "tomorrow",
  // a weekly limit. Read in the user's own time zone; a time already past today means tomorrow. Null when it says none.
  function untilFrom(text, now) {
    // "5 p.m." reads as "5 pm" (bug sweep, 23 Dec).
    const t = text.toLowerCase().replace(/\b([ap])\.m\.?/g, '$1m');
    const base = new Date(now);
    let at = null;
    // "7.30pm" as well as "7:30 pm" (10-agent review, 23 Dec: it read as 18:00).
    const m12 = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b/);
    // Hebrew afternoon and evening: "2 בצהריים", "8 בערב".
    // "ב-9:30 בערב" and "ב-2 בצהריים" too: the time-of-day word wins over a 24-hour reading (QA, 26 Dec: 9:30 in the
    // evening read as 9:30 in the morning).
    const mhe = text.match(/(?:^|\s|ב-?|ב)(\d{1,2})(?::(\d{2}))?\s*(בצהריים|אחה"צ|אחר הצהריים|בערב|בלילה|בבוקר)/);
    // "12 בלילה" is midnight and "8 בבוקר" stays 8 (QA 20, 26 Dec: read as noon and as 00:00).
    const heHour = (h, word) => (word === 'בבוקר' ? (h === 12 ? 0 : h) : word === 'בלילה' ? (h === 12 ? 0 : h < 5 ? h : h + 12) : h < 12 ? h + 12 : h);
    const m24 = t.match(/(?:^|[^\d])(\d{1,2}):(\d{2})(?![\d:])/);
    if (m12) { let h = +m12[1] % 12; if (m12[3] === 'pm') h += 12; at = [h, +(m12[2] || 0)]; }
    else if (mhe && +mhe[1] <= 12) at = [heHour(+mhe[1], mhe[3]) % 24, +(mhe[2] || 0)];
    else if (m24 && +m24[1] < 24) at = [+m24[1], +m24[2]];
    else if (mhe) at = [heHour(+mhe[1], mhe[3]) % 24, +(mhe[2] || 0)];
    else if (/\bnoon\b|(^|\s)(ב)?צהריים/.test(t)) at = [12, 0];
    else if (/\bmidnight\b|חצות|מידנייט/.test(t)) at = [0, 0];
    // A time in UTC ("3:00 PM UTC", "15:00 GMT") is converted to the user's clock.
    const utc = /\b(utc|gmt|z)\b/.test(t);
    // A duration: "in 3 hours", "in 45 minutes", "בעוד שעתיים".
    // "in 2h" and "in 1 hour 30 minutes" too (bug sweep, 23 Dec).
    const dur = t.match(/\bin (\d+(?:\.\d+)?|an?|one) ?(hours?|hrs?|h|minutes?|mins?|m|days?|d)\b(?:,? (?:and )?(\d+) ?(minutes?|mins?|m)\b)?/) || text.match(/בעוד (?:כ-?\s*)?(\d+|שעה|שעתיים|יומיים|יום) ?(שעות|דקות|ימים)?(?:\s*ו-?\s*(\d+|חצי) ?(דקות|שעות)?)?/);
    if (dur && !at) {
      const n = /^(an?|one|שעה|יום)$/.test(dur[1]) ? 1 : /^(שעתיים|יומיים)$/.test(dur[1]) ? 2 : +dur[1];
      const unit = dur[2] || dur[1];
      const ms = /^(min|m$|דק)/.test(unit) ? 60000 : /^(day|d$|ימ|יום|יומ)/.test(unit) ? DAY : HOUR;
      // "יומיים ו-3 שעות": the unit after the second number counts (it read as 3 minutes).
      const extraUnit = dur[4] === 'שעות' || (!dur[4] && /^(ימ|יום|יומ)/.test(unit) && dur[3] !== 'חצי') ? HOUR : 60000;
      const extra = dur[3] === 'חצי' ? (/^(ימ|יום|יומ)/.test(unit) ? 12 * HOUR : 30 * 60000) : dur[3] ? +dur[3] * extraUnit : 0;
      return Math.min(now + n * ms + extra, now + 8 * DAY);
    }
    let dayShift = null;
    let dateAt = null;
    // A date: "Dec 24", "24 December", "12/24".
    // Month names whole or as the usual short forms ("10 decisions left" is no December 10th).
    const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
    const md = t.match(new RegExp(`\\b${MON}\\.? (\\d{1,2})\\b(?!:)|\\b(\\d{1,2}) ${MON}\\b`));
    // Hebrew: "עד 24 בדצמבר"; numbers: "24.12" (day first) or "12/24" (month first in English) after a word that
    // introduces a date (bug sweep, 23 Dec: these were ignored, so the mark ended a day early).
    const hm = text.match(new RegExp(`(\\d{1,2}) ?(?:ב|ל)?-?(${HE_MONTHS.join('|')})`));
    // Whole words only, and never a version or a price: "limit on 6.2 Sol", "ב-6.2 Sol", "version 6.2", "ב-9.12 $" made
    // an 8-day mark (10-agent review, 23 Dec).
    const nd = t.match(/(?:\b(?:until|till|on|by|resets?|after)|(?:^|\s)(?:עד|ב-?|בתאריך|מ-?))\s*(\d{1,2})([./])(\d{1,2})(?:\2(\d{2,4}))?(?![\d.:/])(?!\s*(?:[a-z\u0590-\u05FF$₪€£]|\(|-\w))/);
    let mon = -1, dd = 0;
    if (md) { mon = MONTHS.indexOf((md[1] || md[4]).slice(0, 3)); dd = +(md[2] || md[3]); }
    else if (hm) { mon = HE_MONTHS.indexOf(hm[2]); dd = +hm[1]; }
    else if (nd) {
      let a = +nd[1], b = +nd[3];
      const dayFirst = nd[2] === '.' || /[\u0590-\u05FF]/.test(text) || a > 12;
      if (!dayFirst) [a, b] = [b, a];
      if (b >= 1 && b <= 12 && a >= 1 && a <= 31) { mon = b - 1; dd = a; }
    }
    if (mon >= 0 && dd >= 1 && dd <= 31) {
      const d = new Date(base); d.setHours(0, 0, 0, 0); d.setMonth(mon, dd);
      if (d.getTime() < now - DAY) d.setFullYear(d.getFullYear() + 1);
      dateAt = d;
    }
    const wd = WEEKDAYS.findIndex((d) => new RegExp(`\\b(${d})\\b`).test(t));
    // 'שני' is also "second": only after "יום" or "ב-" (round 23: "the second model" read as Monday).
    const hd = HE_DAYS.findIndex((d) => new RegExp(`(יום|ביום)\\s+${d}(?![\\u0590-\\u05FF])`).test(text));
    const day = wd >= 0 ? wd : hd;
    // The same weekday as today means today if the time is still ahead, else a week on (round 23: always a week on).
    if (day >= 0) dayShift = (day - base.getDay() + 7) % 7;
    else if (/\btomorrow\b|מחר/.test(t)) dayShift = 1;
    if (at) {
      let d = dateAt ? new Date(dateAt) : new Date(base);
      if (utc) {
        // UTC: the calendar day is the UTC one, and a time already past rolls on in whole UTC days (bug sweep, 23 Dec:
        // the local day was used, so the mark could land a day late or already expired).
        const y = dateAt ? [d.getFullYear(), d.getMonth(), d.getDate()] : [base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()];
        let ms = Date.UTC(y[0], y[1], y[2], at[0], at[1]);
        if (!dateAt) { if (dayShift != null) { ms += ((dayShift - (base.getUTCDay() - base.getDay() + 7) % 7 + 7) % 7) * DAY; } while (ms <= now) ms += dayShift != null ? 7 * DAY : DAY; }
        return Math.min(ms, now + 8 * DAY);
      }
      d.setHours(at[0], at[1], 0, 0);
      if (dateAt) { /* the date says the day */ }
      else if (dayShift != null) { d.setDate(d.getDate() + dayShift); if (d.getTime() <= now) d.setDate(d.getDate() + 7); }
      else if (d.getTime() <= now) d.setDate(d.getDate() + 1);
      return Math.min(d.getTime(), now + 8 * DAY);
    }
    // A date with no time that is already today or past: the site's day hasn't ended, so the default applies (null).
    if (dateAt) return dateAt.getTime() > now ? Math.min(dateAt.getTime(), now + 8 * DAY) : null;
    if (dayShift != null) { const d = new Date(base); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (dayShift || 7)); return d.getTime(); }
    if (/\bweekly\b|\bthis week\b|שבועי|השבוע/.test(t)) return now + 7 * DAY;
    return null;
  }

  function noticeFromText(raw, site, now) {
    if (!site || !raw) return null;
    // Curly apostrophes and odd spaces read as plain ones ("You’ve reached your limit").
    // Sentences that only offer more drop out; a notice next to an offer still counts.
    const all = String(raw).replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u00a0\u202f]/g, ' ');
    // A dash also ends a clause: "You've reached your limit — upgrade for higher limits" (bug sweep, 23 Dec).
    // A clause that says the limit was reached is never dropped as an offer ("You've reached your limit, upgrade for
    // higher limits"; "no more messages left until your limit resets").
    const OUT = site.quotaOut ? new RegExp(site.quotaOut, 'i') : null;
    const text = all.split(/(?<=[.!?·∙])\s+|\s+[—–]\s+/).filter((x) => !UPSELL.test(x) || (OUT && OUT.test(x))).join(' ');
    if (!text.trim()) return null;
    // A limit on a tool (pictures, files, video, deep research, voice) is not the chat model's quota: only when the
    // tool word sits next to "limit" and the notice names no model (10-agent review, 23 Dec: "Uploads are paused"
    // next to a model limit dropped the whole notice).
    const TOOL = '(?:images?|image generations?|pictures?|photos?|files?|file uploads?|uploads?|attachments?|videos?|video generations?|deep research|voice|agent mode|canvas)';
    const FEATURE_LIMIT = new RegExp(`\\b${TOOL}( requests?)?\\s+(?:\\w+\\s+){0,2}(limit|cap)s?\\b|\\blimits? (?:for|on|of) (?:\\d+\\s+)?(?:\\w+\\s+){0,2}${TOOL}\\b|(?:מגבלת|מכסת|מגבלה היומית של|המגבלה היומית של)\\s+(?:\\S+\\s+)?(?:ה)?(?:תמונות|קבצים|העלאות|וידאו|סרטונים)`, 'i');
    const MODEL_NAMED = (site.options || []).some((o) => new RegExp(o.match, 'i').test(text.replace(new RegExp(TOOL, 'gi'), ' ')))
      || (site.currentModels || []).some((m) => text.toLowerCase().includes(m));
    if (FEATURE_LIMIT.test(text) && !MODEL_NAMED) return null;
    // "Almost out of usage. Your limits will reset at 6 PM" is a low quota, not a used-up one.
    // A low-quota notice that also says when the limit resets is still low ("You're close to your limit for Neon. It
    // resets at 2:00 AM", "You have 5 messages left. Your limit will reset at 2 PM"): it was read as used up, and on
    // Claude a notice that names no model marked every model (QA, 26 Dec). Only words that say the limit was reached
    // make it used up.
    const REACHED = /\b(you've|you have) (reached|hit)\b|\blimit reached\b|\bno more (messages|responses)\b|(?<!(almost|nearly|running) )\bout of (free |extra )?(messages|usage)\b|הגעת (למגבלה|למגבלת|למכסה)|נגמרה (לך )?המכסה/i;
    if (site.quotaLow && new RegExp(site.quotaLow, 'i').test(text) && !REACHED.test(text)) return { state: 'low', at: now };
    if (OUT && OUT.test(text)) {
      // The reset time is read from the whole notice: it often sits in the sentence that also offers an upgrade
      // ("Upgrade to Plus, or try again after 6:41 PM"), which the match above leaves out (round 23).
      return { state: 'out', at: now, until: untilFrom(text, now) || untilFrom(all, now) || now + DEFAULT_OUT_HOURS * HOUR };
    }
    if (site.quotaLow && new RegExp(site.quotaLow, 'i').test(text)) return { state: 'low', at: now };
    return null;
  }

  const api = { quotaState, markOut, noticeFromText, untilFrom, DEFAULT_OUT_HOURS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
