// Optional online features: a leaderboard and anonymous ride logs, through the Supabase REST API
// with plain fetch. The game never needs them: every call fails quietly and the game carries on.
// The limits below copy the table checks in database/schema.sql (the database has the last word).
(function (root) {
  const WH = root.WH || (root.WH = {});

  const LEVEL_IDS = ['pine', 'ridge', 'peak'];
  const MIN_TIME = { pine: 35, ridge: 55, peak: 80 };        // a faster finish is not believable
  const MODES = ['ride', 'race'];
  const CONTROLS = ['keys', 'swipe', 'buttons'];
  const GRAPHICS = ['high', 'medium', 'low'];

  const whole = (n, lo, hi) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo);
  const tenths = (n, lo, hi) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n * 100) / 100)) : lo);

  // A name for the leaderboard: letters, digits, space . _ - only, 1 to 16 characters, or null.
  function cleanNickname(text) {
    const name = String(text === undefined || text === null ? '' : text).normalize('NFKC')
      .replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
    return name || null;
  }

  // The row for the leaderboard, or null when it would be refused (not finished, silly time, no name).
  function scoreRow(level, nickname, state, version) {
    const name = cleanNickname(nickname);
    if (!name || !LEVEL_IDS.includes(level) || !state || state.status !== 'finished') return null;
    if (!(state.score >= 0 && state.score <= 50000)) return null;
    const time = tenths(state.time, 0, 1800);
    if (time < MIN_TIME[level]) return null;
    return {
      level, nickname: name, score: whole(state.score, 0, 50000), time_s: time,
      stars: whole(state.stars, 0, 400), falls: whole(state.collisions + state.badLandings, 0, 50),
      tricks: whole(state.jumps, 0, 400), version: String(version || '').slice(0, 20)
    };
  }

  // Anonymous numbers about one ride, for the dashboard. No name and nothing that identifies a person.
  function rideRow(level, mode, state, extra) {
    if (!LEVEL_IDS.includes(level) || !MODES.includes(mode) || !state) return null;
    if (!CONTROLS.includes(extra.controls) || !GRAPHICS.includes(extra.graphics)) return null;
    return {
      level, mode, finished: state.status === 'finished',
      time_s: tenths(state.time, 0, 3600), distance_m: tenths(state.d, 0, 2500),
      score: whole(state.score, 0, 50000), stars: whole(state.stars, 0, 400),
      hearts: whole(state.hearts, 0, 50), falls: whole(state.collisions + state.badLandings, 0, 50),
      tricks: whole(state.jumps, 0, 400), controls: extra.controls, graphics: extra.graphics,
      version: String(extra.version || '').slice(0, 20)
    };
  }

  // options: { url, key, fetch, timeoutMs }. Every method returns a promise that never rejects.
  function createOnline(options) {
    const { url, key, fetch: fetchFn } = options || {};
    const timeoutMs = (options && options.timeoutMs) || 6000;
    const enabled = Boolean(url && key && typeof fetchFn === 'function');

    // Sends one request. Returns the response, or null when there is no connection or it took too long.
    async function send(path, init) {
      if (!enabled) return null;
      const controller = typeof AbortController === 'undefined' ? null : new AbortController();
      const timer = setTimeout(() => { if (controller) controller.abort(); }, timeoutMs);
      try {
        // Only the "apikey" header: publishable keys are not login tokens.
        return await fetchFn(`${url}/rest/v1/${path}`, Object.assign({}, init, {
          headers: Object.assign({ apikey: key }, init.headers),
          signal: controller ? controller.signal : undefined
        }));
      } catch (error) {
        return null;
      } finally {
        clearTimeout(timer);
      }
    }

    const post = (table, row) => send(table, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    });

    // The best scores on one mountain: { ok, rows: [{ nickname, score, time }] }.
    async function topScores(level, limit = 10) {
      if (!LEVEL_IDS.includes(level)) return { ok: false, rows: [] };
      const res = await send(`scores?level=eq.${level}&select=nickname,score,time_s` +
        `&order=score.desc,created_at.asc&limit=${whole(limit, 1, 50)}`, { method: 'GET', headers: {} });
      if (!res || !res.ok) return { ok: false, rows: [] };
      try {
        const data = await res.json();
        const rows = (Array.isArray(data) ? data : [])
          .filter((r) => r && typeof r.nickname === 'string' && Number.isFinite(r.score))
          .map((r) => ({ nickname: r.nickname.slice(0, 16), score: r.score, time: Number(r.time_s) || 0 }));
        return { ok: true, rows };
      } catch (error) {
        return { ok: false, rows: [] };
      }
    }

    // Adds one score. Returns { ok, rank } where rank is 1 for the best (or null when unknown).
    async function submitScore(row) {
      if (!row) return { ok: false, rank: null };
      const res = await post('scores', row);
      if (!res || !res.ok) return { ok: false, rank: null };
      let rank = null;
      const better = await send(`scores?level=eq.${row.level}&score=gt.${row.score}&select=id&limit=1`,
        { method: 'GET', headers: { Prefer: 'count=exact', Range: '0-0' } });
      const range = better && better.headers && better.headers.get && better.headers.get('content-range');
      const total = range && /\/(\d+)$/.exec(range);
      if (total) rank = Number(total[1]) + 1;
      return { ok: true, rank };
    }

    async function logRide(row) {
      if (!row) return { ok: false };
      const res = await post('ride_logs', row);
      return { ok: Boolean(res && res.ok) };
    }

    return { enabled, topScores, submitScore, logRide };
  }

  WH.online = { createOnline, scoreRow, rideRow, cleanNickname, LEVEL_IDS, MIN_TIME };

  if (typeof module !== 'undefined') module.exports = WH;
})(typeof globalThis !== 'undefined' ? globalThis : this);
