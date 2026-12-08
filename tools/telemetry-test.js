// Tests the pilot telemetry module: consent gating, code privacy, aggregation and flags.
const vm = require('vm'), fs = require('fs'), path = require('path');
const store = {};
const win = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }, crypto: require('crypto').webcrypto, APP_CONFIG: {} };
win.window = win;
const ctx = vm.createContext(Object.assign(win, { JSON, Date, Math, Array, Object, Set, String, Number, Uint8Array, crypto: win.crypto, fetch: undefined, setTimeout, clearTimeout }));
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/telemetry.js'), 'utf8'), ctx);
const T = win.Telemetry; let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };

T.log('check', { ex: 'a', pass: true });
ok(T.status().count === 0, 'nothing is recorded before opt-in');
T.optIn('class a!', false);
ok(T.status().session === 'CLASSA', 'session code is sanitised');
T.log('check', { ex: 'a', pass: false, code: 'secret()' });
ok(!('code' in T.exportObject().events[0]), 'code is dropped unless the learner opts in');
T.setShareCode(true); T.log('check', { ex: 'a', pass: false, code: 'x=1' });
ok(T.exportObject().events[1].code === 'x=1', 'code is kept when opted in');
const id = T.status().id; ok(/^[0-9a-f]{16}$/.test(id), 'anonymous id format');
T.optOut(); T.log('hint', { ex: 'a' }); ok(T.status().count === 2, 'paused means not recorded');
T.erase(); ok(T.status().count === 0 && !T.status().id && !T.status().on, 'erase removes everything');

// aggregation
const mk = (learner, events) => ({ kind: 'pythink-pilot', v: 1, learner, session: 'S', events });
const files = [];
for (let i = 0; i < 5; i++) files.push(mk('L' + i, [
  { t: 'check', ex: 'hard', pass: false, failed: [1] }, { t: 'check', ex: 'hard', pass: false, failed: [1] }, { t: 'solution', ex: 'hard' },
  { t: 'check', ex: 'easy', pass: true, failed: [] },
  { t: 'pred', id: 'p1', c: 0, ok: i === 0 }, { t: 'recall', id: 'r1', rate: 'no' },
]));
files.push({ kind: 'junk' }); files.push(null);
const A = T.aggregate(files);
ok(A.learners === 5, 'junk files ignored, 5 learners');
const hard = A.ex.find(x => x.id === 'hard'), easy = A.ex.find(x => x.id === 'easy');
ok(hard.clearRate === 0 && hard.solRate === 1 && hard.worstTest === 1, 'hard stats');
ok(hard.flags.some(f => /^HARD/.test(f)) && hard.flags.some(f => /SOLUTION PEEKED/.test(f)) && hard.flags.some(f => /ONE TEST FAILS MOST/.test(f)), 'hard exercise flagged three ways');
ok(easy.clearRate === 1 && easy.firstTryRate === 1 && easy.meanAttempts === 1 && easy.flags.some(f => /TOO EASY/.test(f)), 'easy exercise flagged');
ok(A.pred[0].rate === 0.2 && A.pred[0].flags.length === 1, 'misleading prediction flagged');
ok(A.recall[0].noRate === 1 && A.recall[0].flags.length === 1, 'recall flagged');
const few = T.aggregate([mk('x', [{ t: 'check', ex: 'z', pass: false, failed: [0] }])]);
ok(few.ex[0].flags.length === 0, 'no flags with fewer than 3 learners');
// attempts after clearing are not counted
const re = T.aggregate([mk('q', [{ t: 'check', ex: 'z', pass: false }, { t: 'check', ex: 'z', pass: true }, { t: 'check', ex: 'z', pass: false }])]);
ok(re.ex[0].meanAttempts === 2, 'mean tries counts up to first clear only');
console.log('telemetry checks complete; ' + fail + ' failures'); process.exit(fail ? 1 : 0);
