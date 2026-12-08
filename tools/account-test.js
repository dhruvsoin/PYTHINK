// Tests js/account.js: state merging and the sync/conflict protocol, against a small fake of the API's rules.
const vm = require('vm'), fs = require('fs'), path = require('path');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };

function setup(serverState, serverVersion) {
  const store = {}; const srv = { state: serverState, version: serverVersion, puts: 0 };
  const win = { APP_CONFIG: { apiUrl: 'http://api.test' }, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  win.window = win;
  win.fetch = async (url, o) => {
    const p = url.replace('http://api.test', ''); const method = (o && o.method) || 'GET';
    const res = (status, body) => ({ ok: status < 400, status, json: async () => body });
    if (!/bearer tok/i.test((o.headers || {}).authorization || '')) return res(401, { detail: 'missing token' });
    if (p === '/api/progress' && method === 'GET') return res(200, { state: srv.state, version: srv.version });
    if (p === '/api/progress' && method === 'PUT') {
      const b = JSON.parse(o.body); srv.puts++;
      if (b.base_version !== srv.version) return res(409, { detail: { error: 'stale', state: srv.state, version: srv.version } });
      srv.state = b.state; srv.version++; return res(200, { state: srv.state, version: srv.version });
    }
    return res(404, {});
  };
  vm.createContext(Object.assign(win, { JSON, Object, Array, Promise, String, Number, Set }));
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/account.js'), 'utf8'), win);
  store['pythink.token'] = 'tok'; store['pythink.user'] = JSON.stringify({ email: 'a@b.co', role: 'learner' });
  let cur = { done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } };
  const RawPy = { getState: () => JSON.parse(JSON.stringify(cur)), setState: d => { cur = Object.assign({ done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } }, d); } };
  return { A: win.Account, srv, RawPy, cfg: win.APP_CONFIG, get cur() { return cur; }, set cur(v) { cur = v; } };
}
const st = (done, code) => ({ done, code: code || {}, pred: {}, recall: {}, play: { code: '', stdin: '' } });

(async () => {
  // merge: union, never lose a cleared exercise, preferred side wins ties
  const { A } = setup({}, 0);
  const m = A.mergeState(st({ a: true }, { x: 'local' }), st({ b: true }, { x: 'server', y: 'y' }), 'server');
  ok(m.done.a && m.done.b, 'done is a union'); ok(m.code.x === 'server' && m.code.y === 'y', 'server wins ties, other keys kept');
  ok(A.mergeState(st({}, { x: 'L' }), st({}, { x: 'S' }), 'local').code.x === 'L', 'local preference works');
  ok(A.mergeState(st({ a: true }), st({}), 'server').done.a, 'cleared on one device stays cleared');
  ok(A.isBlank(st({})) && !A.isBlank(st({ a: 1 })), 'isBlank');

  // fresh account: local progress is uploaded
  let t = setup({}, 0); t.cur = st({ a: true });
  await t.A.pull(t.RawPy);
  ok(t.srv.version === 1 && t.srv.state.done.a, 'blank server adopts local progress'); ok(t.A.status === 'synced', 'status synced');

  // new device: server progress is adopted
  t = setup(st({ s: true }), 3);
  await t.A.pull(t.RawPy);
  ok(t.cur.done.s && t.srv.puts === 0, 'blank local adopts server progress without writing');

  // both have progress: merged and pushed
  t = setup(st({ s: true }), 3); t.cur = st({ l: true });
  await t.A.pull(t.RawPy);
  ok(t.cur.done.s && t.cur.done.l && t.srv.state.done.l && t.srv.state.done.s, 'both-sided progress merged on both ends');

  // stale push: another device wrote in between; client merges instead of overwriting
  t = setup(st({ s: true }), 3); await t.A.pull(t.RawPy);
  t.srv.state = st({ s: true, other: true }); t.srv.version = 9; // other device wrote
  await t.A.push(st({ s: true, mine: true }), t.RawPy);
  ok(t.srv.state.done.other && t.srv.state.done.mine, 'conflict merged, nothing lost'); ok(t.srv.version === 10, 'version advanced once after merge');

  // logged out: nothing is sent
  t = setup(st({ s: true }), 3); t.A.logout();
  await t.A.push(st({ x: true }), t.RawPy);
  ok(t.srv.puts === 0, 'no push when signed out');

  // 401 logs out cleanly
  t = setup({}, 0); t.srv.version = 1; const orig = t.A.api; t.A.api = async () => ({ ok: false, status: 401, body: {} });
  await t.A.pull(t.RawPy); ok(!t.A.token(), 'expired token signs the user out');

  // seams are installed, and telemetry is pointed at the API
  t = setup({}, 0); ok(typeof t.cfg.beforeStart === 'function' && typeof t.cfg.onStateChange === 'function', 'hooks installed');
  ok(t.cfg.telemetryEndpoint === 'http://api.test/api/events', 'telemetry endpoint defaults to the API');
  // disabled when apiUrl is not set
  const w2 = { APP_CONFIG: {}, localStorage: { getItem() { return null; }, setItem() {} } }; w2.window = w2;
  vm.createContext(Object.assign(w2, { JSON, Object, Array, Promise, String, Number, Set }));
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/account.js'), 'utf8'), w2);
  ok(!w2.Account.enabled && !w2.APP_CONFIG.beforeStart, 'does nothing without apiUrl');
  console.log('account checks complete; ' + fail + ' failures'); process.exit(fail ? 1 : 0);
})();
