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

  function noticeFromText(text, site, now) {
    if (!site || !text) return null;
    if (site.quotaOut && new RegExp(site.quotaOut, 'i').test(text)) {
      return { state: 'out', at: now, until: now + DEFAULT_OUT_HOURS * HOUR };
    }
    if (site.quotaLow && new RegExp(site.quotaLow, 'i').test(text)) return { state: 'low', at: now };
    return null;
  }

  const api = { quotaState, countSend, markOut, noticeFromText, DEFAULT_OUT_HOURS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AIdeal = Object.assign(root.AIdeal || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
