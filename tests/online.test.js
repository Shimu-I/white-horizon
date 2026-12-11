// The optional online features: payloads that match the database, and no crash without internet.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const WH = require('../game/js/online.js');
const { createOnline, scoreRow, rideRow, cleanNickname } = WH.online;

const finished = { status: 'finished', score: 1850, time: 62.345, stars: 8, collisions: 1, badLandings: 0,
  jumps: 5, hearts: 1, d: 900 };
const crashed = { status: 'crashed', score: 300, time: 20.1, stars: 1, collisions: 2, badLandings: 1,
  jumps: 2, hearts: 0, d: 310.5 };

// Columns and allowed words of the tables, read from the SQL file so the two cannot drift apart.
function columns(table) {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  const body = new RegExp(`create table if not exists public\\.${table} \\(([\\s\\S]*?)\\n\\);`).exec(sql)[1];
  return body.split('\n').map((l) => /^\s{2}(\w+)\s+(uuid|timestamptz|text|integer|numeric|boolean)/.exec(l))
    .filter(Boolean).map((m) => ({ name: m[1], has_default: /default/.test(m.input) }));
}
const required = (table) => columns(table).filter((c) => !c.has_default).map((c) => c.name).sort();

test('a score row has exactly the columns the database needs', () => {
  const row = scoreRow('pine', 'Shimu', finished, 'update-021');
  assert.deepStrictEqual(Object.keys(row).sort(), [...required('scores'), 'version'].sort());
  assert.strictEqual(row.score, 1850);
  assert.strictEqual(row.falls, 1);
  assert.strictEqual(row.time_s, 62.35);          // rounded to hundredths
});

test('a ride log row has exactly the columns the database needs', () => {
  const row = rideRow('ridge', 'race', crashed, { controls: 'swipe', graphics: 'medium', version: 'update-021' });
  assert.deepStrictEqual(Object.keys(row).sort(), [...required('ride_logs'), 'version'].sort());
  assert.strictEqual(row.finished, false);
  assert.strictEqual(row.falls, 3);
});

test('rows the database would refuse are never built', () => {
  assert.strictEqual(scoreRow('pine', 'Shimu', crashed, 'v'), null, 'not finished');
  assert.strictEqual(scoreRow('pine', '', finished, 'v'), null, 'no name');
  assert.strictEqual(scoreRow('pine', '###', finished, 'v'), null, 'name of only symbols');
  assert.strictEqual(scoreRow('peak', 'A', { ...finished, time: 40 }, 'v'), null, 'faster than possible');
  assert.strictEqual(scoreRow('moon', 'A', finished, 'v'), null, 'unknown mountain');
  assert.strictEqual(scoreRow('pine', 'A', { ...finished, score: 90000 }, 'v'), null, 'silly score');
  assert.strictEqual(rideRow('pine', 'watch', finished, { controls: 'keys', graphics: 'low' }), null, 'watching is not logged');
  assert.strictEqual(rideRow('pine', 'ride', finished, { controls: 'mouse', graphics: 'low' }), null);
});

test('names are cleaned', () => {
  assert.strictEqual(cleanNickname('  Shimu   Ibrahim  '), 'Shimu Ibrahim');
  assert.strictEqual(cleanNickname('<b>Ayla</b>'), 'bAylab');
  assert.strictEqual(cleanNickname('x'.repeat(40)).length, 16);
  assert.strictEqual(cleanNickname('আমি'), 'আমি', 'other alphabets are fine');
  assert.strictEqual(cleanNickname(null), null);
});

function fake(handler) {
  const calls = [];
  const fetch = async (url, init) => { calls.push({ url, init }); return handler(url, init); };
  return { calls, fetch };
}
const ok = (body, headers = {}) => ({ ok: true, status: 200, json: async () => body, headers: { get: (k) => headers[k] ?? null } });

test('the leaderboard request uses only the public key, and reads the rows', async () => {
  const net = fake(() => ok([{ nickname: 'Ayla', score: 2100, time_s: '70.2' }, { bad: true }]));
  const online = createOnline({ url: 'https://x.supabase.co', key: 'sb_publishable_abc', fetch: net.fetch });
  const result = await online.topScores('pine');
  assert.deepStrictEqual(result, { ok: true, rows: [{ nickname: 'Ayla', score: 2100, time: 70.2 }] });
  const { url, init } = net.calls[0];
  assert.match(url, /^https:\/\/x\.supabase\.co\/rest\/v1\/scores\?level=eq\.pine&/);
  assert.deepStrictEqual(Object.keys(init.headers), ['apikey']);
  assert.strictEqual(init.headers.apikey, 'sb_publishable_abc');
});

test('submitting a score posts it and reports the rank', async () => {
  const net = fake((url, init) => (init.method === 'POST' ? ok(null) : ok([], { 'content-range': '0-0/4' })));
  const online = createOnline({ url: 'https://x.supabase.co', key: 'k', fetch: net.fetch });
  const result = await online.submitScore(scoreRow('pine', 'Shimu', finished, 'update-021'));
  assert.deepStrictEqual(result, { ok: true, rank: 5 });
  assert.strictEqual(net.calls[0].init.method, 'POST');
  assert.match(net.calls[0].url, /\/rest\/v1\/scores$/);
  assert.strictEqual(JSON.parse(net.calls[0].init.body).nickname, 'Shimu');
  assert.strictEqual(net.calls[0].init.headers.Prefer, 'return=minimal');
});

test('with no internet every call fails quietly', async () => {
  const net = fake(() => { throw new TypeError('Failed to fetch'); });
  const online = createOnline({ url: 'https://x.supabase.co', key: 'k', fetch: net.fetch });
  assert.deepStrictEqual(await online.topScores('pine'), { ok: false, rows: [] });
  assert.deepStrictEqual(await online.submitScore(scoreRow('pine', 'A', finished, 'v')), { ok: false, rank: null });
  assert.deepStrictEqual(await online.logRide(rideRow('pine', 'ride', finished, { controls: 'keys', graphics: 'high' })), { ok: false });
});

test('a refused request (database says no) is reported as failed, not thrown', async () => {
  const net = fake(() => ({ ok: false, status: 400, json: async () => ({}), headers: { get: () => null } }));
  const online = createOnline({ url: 'https://x.supabase.co', key: 'k', fetch: net.fetch });
  assert.deepStrictEqual(await online.submitScore(scoreRow('pine', 'A', finished, 'v')), { ok: false, rank: null });
});

test('a request that never answers is given up on', async () => {
  const net = fake((url, init) => new Promise((resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(new Error('aborted')));
  }));
  const online = createOnline({ url: 'https://x.supabase.co', key: 'k', fetch: net.fetch, timeoutMs: 30 });
  assert.deepStrictEqual(await online.topScores('ridge'), { ok: false, rows: [] });
});

test('without a url, a key or fetch, nothing is sent', async () => {
  const net = fake(() => ok([]));
  assert.strictEqual(createOnline({ url: '', key: 'k', fetch: net.fetch }).enabled, false);
  assert.strictEqual(createOnline({ url: 'u', key: 'k' }).enabled, false);
  const off = createOnline({ url: '', key: '', fetch: net.fetch });
  assert.deepStrictEqual(await off.topScores('pine'), { ok: false, rows: [] });
  assert.strictEqual(net.calls.length, 0);
});

test('the public settings never contain a secret key', () => {
  require('../game/js/online-config.js');
  const { url, key } = globalThis.WH.ONLINE_CONFIG;
  assert.match(url, /^https:\/\/[a-z0-9]+\.supabase\.co$/);
  assert.match(key, /^sb_publishable_/);
  assert.doesNotMatch(JSON.stringify(globalThis.WH.ONLINE_CONFIG), /secret|service_role/i);
});
