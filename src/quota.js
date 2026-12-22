// AIdeal quota estimate (PRD section 7): site notices first, then the manual button, then the message count.
// Limits per plan are rarely published, so a missing limit means "unknown", never a guess.
(function (root) {
  const HOUR = 3600 * 1000;
  const DEFAULT_OUT_HOURS = 5; // initial value when the site shows no reset time
  const LOW_SHARE = 0.8;       // "low" = under 20% left by count (initial value)
  const NOTICE_LOW_TTL = 3 * HOUR;

  function quotaState(record, now, limit) {
    const r = record || {};
    if (r.manualOutUntil && r.manualOutUntil > now) return 'out';
    if (r.notice && r.notice.state === 'out' && r.notice.until > now) return 'out';
    if (r.notice && r.notice.state === 'low' && now - r.notice.at < NOTICE_LOW_TTL) return 'low';
    if (limit && limit.messages && limit.windowHours) {
      const inWindow = r.windowStart && now - r.windowStart < limit.windowHours * HOUR;
      const used = inWindow ? r.count || 0 : 0;
      return used / limit.messages >= LOW_SHARE ? 'low' : 'ok';
    }
    return 'unknown';
  }

  function countSend(record, now, limit) {
    const r = Object.assign({ count: 0, windowStart: now }, record);
    const windowMs = ((limit && limit.windowHours) || DEFAULT_OUT_HOURS) * HOUR;
    if (!r.windowStart || now - r.windowStart >= windowMs) { r.windowStart = now; r.count = 0; }
    r.count += 1;
    return r;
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
  const HE_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  // When the site says the limit resets: "at 3:00 PM", "until 6:41 PM", "resets Mon 9:00 AM", "עד 15:00", "tomorrow",
  // a weekly limit. Read in the user's own time zone; a time already past today means tomorrow. Null when it says none.
  function untilFrom(text, now) {
    const t = text.toLowerCase();
    const base = new Date(now);
    let at = null;
    const m12 = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
    const m24 = t.match(/(?:^|[^\d])(\d{1,2}):(\d{2})(?![\d:])/);
    if (m12) { let h = +m12[1] % 12; if (m12[3] === 'pm') h += 12; at = [h, +(m12[2] || 0)]; }
    else if (m24 && +m24[1] < 24) at = [+m24[1], +m24[2]];
    // A time in UTC ("3:00 PM UTC", "15:00 GMT") is converted to the user's clock.
    const utc = /\b(utc|gmt|z)\b/.test(t);
    // A duration: "in 3 hours", "in 45 minutes", "בעוד שעתיים".
    const dur = t.match(/\bin (\d+(?:\.\d+)?|an?|one) (hours?|hrs?|minutes?|mins?|days?)\b/) || text.match(/בעוד (\d+|שעה|שעתיים|יומיים|יום) ?(שעות|דקות|ימים)?/);
    if (dur && !at) {
      const n = /^(an?|one|שעה|יום)$/.test(dur[1]) ? 1 : /^(שעתיים|יומיים)$/.test(dur[1]) ? 2 : +dur[1];
      const unit = dur[2] || dur[1];
      const ms = /^(min|דק)/.test(unit) ? 60000 : /^(day|ימ|יום|יומ)/.test(unit) ? DAY : HOUR;
      return Math.min(now + n * ms, now + 8 * DAY);
    }
    let dayShift = null;
    let dateAt = null;
    // A date: "Dec 24", "24 December", "12/24".
    // Month names whole or as the usual short forms ("10 decisions left" is no December 10th).
    const MON = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
    const md = t.match(new RegExp(`\\b${MON}\\.? (\\d{1,2})\\b(?!:)|\\b(\\d{1,2}) ${MON}\\b`));
    if (md) {
      const mon = MONTHS.indexOf((md[1] || md[4]).slice(0, 3));
      md.utcY = base.getFullYear();
      const dd = +(md[2] || md[3]);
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
      // UTC: build the instant from the calendar day in UTC terms, so a UTC+ zone doesn't land a day early.
      if (utc) d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), at[0], at[1]));
      else d.setHours(at[0], at[1], 0, 0);
      if (dateAt) { /* the date says the day */ }
      else if (dayShift != null) { d.setDate(d.getDate() + dayShift); if (d.getTime() <= now) d.setDate(d.getDate() + 7); }
      else if (d.getTime() <= now) d.setDate(d.getDate() + 1);
      return Math.min(d.getTime(), now + 8 * DAY);
    }
    if (dateAt) return Math.min(dateAt.getTime(), now + 8 * DAY);
    if (dayShift != null) { const d = new Date(base); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (dayShift || 7)); return d.getTime(); }
    if (/\bweekly\b|\bthis week\b|שבועי|השבוע/.test(t)) return now + 7 * DAY;
    return null;
  }

  function noticeFromText(raw, site, now) {
    if (!site || !raw) return null;
    // Curly apostrophes and odd spaces read as plain ones ("You’ve reached your limit").
    // Sentences that only offer more drop out; a notice next to an offer still counts.
    const all = String(raw).replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u00a0\u202f]/g, ' ');
    const text = all.split(/(?<=[.!?·∙])\s+/).filter((x) => !UPSELL.test(x)).join(' ');
    if (!text.trim()) return null;
    if (site.quotaOut && new RegExp(site.quotaOut, 'i').test(text)) {
      // The reset time is read from the whole notice: it often sits in the sentence that also offers an upgrade
      // ("Upgrade to Plus, or try again after 6:41 PM"), which the match above leaves out (round 23).
      return { state: 'out', at: now, until: untilFrom(text, now) || untilFrom(all, now) || now + DEFAULT_OUT_HOURS * HOUR };
    }
    if (site.quotaLow && new RegExp(site.quotaLow, 'i').test(text)) return { state: 'low', at: now };
    return null;
  }

  const api = { quotaState, countSend, markOut, noticeFromText, untilFrom, DEFAULT_OUT_HOURS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
