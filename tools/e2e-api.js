// End-to-end: the REAL js/account.js + js/telemetry.js against a RUNNING backend.
// Usage: start the API (see the README, "Optional backend"), then:  node tools/e2e-api.js http://127.0.0.1:8765
const vm = require('vm'), fs = require('fs'), path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8765';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

function browser() { // one fake browser: its own localStorage and its own copy of the scripts
  const store = {};
  const w = { APP_CONFIG: { apiUrl: base }, crypto: require('crypto').webcrypto, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, fetch };
  w.window = w;
  vm.createContext(Object.assign(w, { JSON, Object, Array, Promise, String, Number, Set, Date, Math, Uint8Array, setTimeout, clearTimeout }));
  ['js/telemetry.js', 'js/account.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), w));
  let cur = { done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } };
  const RawPy = { getState: () => JSON.parse(JSON.stringify(cur)), setState: d => { cur = Object.assign({ done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } }, d); } };
  return { w, A: w.Account, T: w.Telemetry, RawPy, set: v => { cur = v; }, get: () => cur };
}
const st = done => ({ done, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } });
const email = 'e2e' + Date.now() + '@example.com', pw = 'a long enough password';

(async () => {
  // device 1: register, anonymous progress is uploaded
  const d1 = browser(); d1.set(st({ 'values-sum': true }));
  await d1.A.auth('register', email, pw); await d1.A.pull(d1.RawPy);
  ok(d1.A.status === 'synced', 'device 1 registered and synced');

  // device 2: sign in fresh, gets device 1's progress
  const d2 = browser(); await d2.A.auth('login', email, pw); await d2.A.pull(d2.RawPy);
  ok(d2.get().done['values-sum'], 'device 2 sees device 1 progress');

  // both progress offline, then sync: nothing lost
  d1.set(st({ 'values-sum': true, 'names-swap': true })); await d1.A.push(d1.get(), d1.RawPy);
  d2.set(st({ 'values-sum': true, 'str-edges': true })); await d2.A.push(d2.get(), d2.RawPy); // stale => 409 => merge
  const final = (await d1.A.api('/api/progress')).body.state.done;
  ok(final['names-swap'] && final['str-edges'] && final['values-sum'], 'stale write merged, no progress lost: ' + Object.keys(final).join(','));

  // wrong password rejected
  let bad = false; try { await browser().A.auth('login', email, 'wrong password!!'); } catch (e) { bad = true; }
  ok(bad, 'wrong password rejected');

  // instructor session + opted-in learner events flow through the real endpoint, then export
  const t = browser(); await t.A.auth('register', 'teacher@example.com', pw).catch(async () => t.A.auth('login', 'teacher@example.com', pw));
  const code = 'E2E' + String(Date.now()).slice(-6);
  const cs = await t.A.api('/api/sessions', { method: 'POST', body: JSON.stringify({ code, name: 'e2e' }) });
  ok(cs.status === 201, 'instructor created session ' + code);
  const ln = browser(); ln.T.optIn(code, false);
  ln.T.log('check', { ex: 'values-sum', pass: false, failed: [0], total: 2, err: null, attempt: 1, hints: 0, code: 'secret()' });
  ln.T.log('hint', { ex: 'values-sum', n: 1 });
  await new Promise(r => setTimeout(r, 5600)); // telemetry flushes after 5 s
  const ex = await t.A.api('/api/sessions/' + code + '/export');
  const evs = ex.body && ex.body[0] && ex.body[0].events || [];
  ok(ex.ok && evs.length === 2, 'two events arrived and are exportable (' + evs.length + ')');
  ok(evs.every(e => !('code' in e)), 'learner code was not sent (not opted in)');
  const learnerSees = await d1.A.api('/api/sessions/' + code + '/export');
  ok(learnerSees.status === 403, 'a learner cannot read the export');
  console.log('e2e complete; ' + fail + ' failures'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e); process.exit(1); });
