// Dev tool: runs every exercise's reference solution (and starter) through the REAL Python harness.
// Usage: node tools/validate.js   (needs `python` on PATH)
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), os = require('os');
const root = path.join(__dirname, '..');
const ctx = { window: {}, console };
ctx.window = ctx; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
load('js/harness.js'); load('js/blocks.js');
for (const f of fs.readdirSync(path.join(root, 'js/content')).sort()) load('js/content/' + f);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rawpy-'));
fs.writeFileSync(path.join(tmp, 'harness.py'), ctx.HARNESS_PY);
const jobs = [];
for (const L of ctx.LESSONS) for (const b of L.blocks) {
  if (b.t === 'ex') jobs.push({ lesson: L.id, id: b.id, starter: b.starter, sol: b.sol, tests: b.tests, stdin: b.stdin || [], hangs: !!b.hangs });
  if ((b.t === 'demo' && !b.danger) || (b.t === 'pred' && b.code)) jobs.push({ lesson: L.id, id: b.id || 'demo', demo: b.code, demoOnly: true });
}
fs.writeFileSync(path.join(tmp, 'jobs.json'), JSON.stringify(jobs));
fs.writeFileSync(path.join(tmp, 'run.py'), `
import json, sys, os
sys.path.insert(0, ${JSON.stringify(tmp)})
os.chdir(${JSON.stringify(tmp)})
exec(open(${JSON.stringify(path.join(tmp, 'harness.py'))}).read())
jobs = json.load(open(${JSON.stringify(path.join(tmp, 'jobs.json'))}))
bad = 0; n = 0
for j in jobs:
    if j.get('demoOnly'):
        r, _ = _exec(j['demo'], ['5','3','2'], False)
        t, _ = _exec(j['demo'], ['5','3','2'], True)
        n += 1
        if r['error'] and 'NameError' not in r['error']['type'] and j['id'] not in ('names-p4',):
            # demos may deliberately error (listed) - report others
            exp = ('TypeError','NameError','KeyError','RecursionError','ZeroDivisionError','ValueError','IndexError','AttributeError','AssertionError')
            if r['error']['type'] not in exp:
                print('DEMO ERROR', j['lesson'], j['id'], r['error']['type'], r['error']['msg']); bad += 1
        continue
    n += 1
    g = _grade(j['sol'], j['tests'], j['stdin'])
    fails = [x['msg'] for x in g['results'] if not x['ok']]
    if g['error'] or fails or not g['results']:
        bad += 1; print('SOLUTION FAILS', j['lesson'], j['id'], g['error'], fails)
    s = {'results': []} if j.get('hangs') else _grade(j['starter'], j['tests'], j['stdin'])
    if s['results'] and all(x['ok'] for x in s['results']):
        bad += 1; print('STARTER ALREADY PASSES', j['lesson'], j['id'])
print('checked', n, 'items;', bad, 'problems')
sys.exit(1 if bad else 0)
`);
const r = cp.spawnSync('python', ['-I', path.join(tmp, 'run.py')], { encoding: 'utf8', timeout: 180000 });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
console.log('lessons:', ctx.LESSONS.length, 'exercises:', jobs.filter(j => !j.demoOnly).length);
process.exit(r.status || 0);
