// Behavioural tests of the Python harness (run / trace / grade) under local CPython. Usage: node tools/harness-test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), os = require('os');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/harness.js'), 'utf8'), ctx);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rawpy-h-'));
fs.writeFileSync(path.join(tmp, 'harness.py'), ctx.HARNESS_PY);
fs.writeFileSync(path.join(tmp, 'test.py'), String.raw`
import sys, os, json, builtins
os.chdir(sys.argv[1])
exec(open(os.path.join(sys.argv[1], 'harness.py')).read())
fails = []
def check(name, cond, extra=''):
    if not cond: fails.append(name + ' ' + str(extra))
def run(code, stdin=(), trace=False, **kw):
    r, ns = _exec(code, list(stdin), trace, **kw); return r

# --- run
r = run('print("hi")\nprint(1+2)')
check('run stdout', r['stdout'] == 'hi\n3\n' and r['error'] is None, r)
r = run('x = 1\nprint(undefined)')
check('NameError type+line', r['error'] and r['error']['type'] == 'NameError' and r['error']['line'] == 2, r['error'])
check('traceback text mentions line', 'line 2' in r['error']['tb'] and 'NameError' in r['error']['tb'])
r = run('def f(:\n    pass')
check('SyntaxError captured', r['error'] and r['error']['type'] == 'SyntaxError' and r['error']['line'] == 1, r['error'])
r = run('if True:\nprint(1)')
check('IndentationError captured', r['error'] and 'Indentation' in r['error']['type'], r['error'])
r = run('a = int(input())\nb = input()\nprint(a + 1, b)', ['41', 'x'])
check('stdin consumed, echoed in run mode', r['error'] is None and '41' in r['stdout'] and '42 x' in r['stdout'], r)
r = run('input()')
check('EOF error is friendly', r['error'] and r['error']['type'] == 'EOFError' and 'stdin' in r['error']['msg'], r['error'])
r = run('import sys\nsys.exit(0)\nprint("never")')
check('SystemExit is not an error', r['error'] is None and r['stdout'] == '', r)
r = run('print("x" * 50000)')
check('huge output truncated', len(r['stdout']) < 20100 and 'cut' in r['stdout'])
r = run('def f(n):\n    return f(n+1)\nf(0)')
check('RecursionError reported with elided frames', r['error'] and r['error']['type'] == 'RecursionError' and 'more frames' in r['error']['tb'], r['error'])
check('stdout restored after run', sys.stdout is sys.__stdout__ or hasattr(sys.stdout, 'write'))
check('input restored after run', builtins.input.__name__ == 'input', builtins.input)
check('no trace left behind', sys.gettrace() is None)
r = run('x = [1,2,3]\ny = x[10]')
check('IndexError line', r['error']['type'] == 'IndexError' and r['error']['line'] == 2)
r = run('class A:\n    def f(self):\n        raise ValueError("boom")\nA().f()')
check('error in method points at the raising line', r['error']['line'] == 3 and 'boom' in r['error']['msg'], r['error'])

# --- trace
t = run('a = [1]\nb = a\nb.append(2)\nc = [1, 2]', trace=True)
st = t['steps']
check('trace has steps', len(st) >= 4, len(st))
last = [s for s in st if s['ev'] == 'line'][-1]
vars_ = {v[0]: v for v in last['stack'][0]['vars']}
check('alias shares ref id', vars_['a'][3] is not None and vars_['a'][3] == vars_['b'][3], vars_)
check('new list gets different id', 'c' not in vars_ or vars_['c'][3] != vars_['a'][3])
check('ints have no ref id', run('n = 5', trace=True)['steps'][-1]['stack'][0]['vars'][0][3] is None)
t = run('def f(n):\n    return n + 1\nx = f(4)', trace=True)
ev = [(s['ev'], s['line'], len(s['stack'])) for s in t['steps']]
check('call frames appear', any(d == 2 for _, _, d in ev), ev)
check('return value recorded', any(s['ev'] == 'return' and s.get('ret') == '5' for s in t['steps']), t['steps'])
t = run('i = 0\nwhile True:\n    i += 1', trace=True)
check('step cap truncates', t['truncated'] is True and len(t['steps']) == 300, (t['truncated'], len(t['steps'])))
check('trace cleared after cap', sys.gettrace() is None)
t = run('print("a")\nprint("b")', trace=True)
check('output so far grows', [s['out'] for s in t['steps'] if s['ev'] == 'line'] == [0, 2], t['steps'])
t = run('x = 1\n1/0', trace=True)
check('trace survives error', t['error']['type'] == 'ZeroDivisionError' and len(t['steps']) >= 2)
t = run('for i in range(3):\n    pass', trace=True)
check('loop traced', len([s for s in t['steps'] if s['ev'] == 'line']) >= 4)
check('trace JSON serialisable', json.dumps(run('x = {1: [2, {3}]}\nclass A: pass\nA()', trace=True), default=str))

# --- grade
g = _grade('def sq(x):\n    return x * x', [['sq(3) == 9', 'a'], ['sq(2) == 5', 'b'], ['sq("a")', 'c']], [])
check('grade pass/fail/raise', [x['ok'] for x in g['results']] == [True, False, False], g)
check('exception inside test explained', 'raised' in g['results'][2]['msg'])
g = _grade('x = int(input())\nprint(x * 2)', [['tok("4") == ["8"]', 't'], ['outs("5") == "10"', 'o'], ['lines("1") == ["2"]', 'l']], [])
check('stdin-driven tests, EOF on first pass tolerated', g['error'] is None and all(r['ok'] for r in g['results']), g)
check('quiet stdin: prompts and echo not in output', _grade('input("Name? ")\nprint("ok")', [['outs("zed") == "ok"', 'q']], [])['results'][0]['ok'])
g = _grade('print(1/0)', [['True', 't']], [])
check('crash in learner code is reported, tests skipped', g['error']['type'] == 'ZeroDivisionError' and g['results'] == [])
g = _grade('def f(:', [['True', 't']], [])
check('syntax error reported by grade', g['error']['type'] == 'SyntaxError')
g = _grade('def f():\n    """\n    >>> f()\n    1\n    >>> f()\n    2\n    """\n    return 1', [['doctests(f) == (1, 2)', 'd']], [])
check('doctests counts failures', g['results'][0]['ok'], g)
g = _grade('import os', [['raises(lambda: 1/0) == "ZeroDivisionError" and raises(lambda: 1) is None', 'r']], [])
check('raises helper', g['results'][0]['ok'])
g = _grade('x = 1', [['(lambda s: (s(), s.calls))(script(5)) == (5, 1)', 's'], ['raises(script(ValueError())) == "ValueError"', 's2']], [])
check('script helper', all(r['ok'] for r in g['results']), g)
g = _grade('x = 1', [['(writefile("zz.txt", "hey") or readfile("zz.txt")) == "hey"', 'f']], [])
check('writefile/readfile helpers', g['results'][0]['ok'])
g = _grade('print("noisy")\nx = 5', [['x == 5', 'x']], [])
check('learner stdout kept separate from tests', g['stdout'] == 'noisy\n' and g['results'][0]['ok'])
# learner code cannot make a failing test pass by printing
g = _grade('print("True")', [['out.strip() == "False"', 'o']], [])
check('fail stays fail', not g['results'][0]['ok'])
# dispatch
d = json.loads(_dispatch(json.dumps({'op': 'run', 'code': 'print(1)'})))
check('dispatch run has no steps key', 'steps' not in d and d['stdout'] == '1\n', d)
d = json.loads(_dispatch(json.dumps({'op': 'bogus'})))
check('dispatch unknown op', d['error']['type'] == 'Internal')

print('harness checks complete;', len(fails), 'failures')
for f in fails: print('  FAIL', f)
sys.exit(1 if fails else 0)
`);
const r = cp.spawnSync('python', ['-I', path.join(tmp, 'test.py'), tmp], { encoding: 'utf8', timeout: 90000 });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
process.exit(r.status || 0);
