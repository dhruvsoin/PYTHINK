/* Python-side harness. Runs inside Pyodide (in a Web Worker).
   Provides: run (plain), trace (step recorder using sys.settrace), grade (exercise tests). */
window.HARNESS_PY = String.raw`
import sys, io, builtins, traceback, reprlib, json, re, types

_R = reprlib.Repr()
_R.maxstring = 60; _R.maxother = 60; _R.maxlist = 8; _R.maxdict = 6
_R.maxtuple = 8; _R.maxset = 8; _R.maxlevel = 3; _R.maxlong = 30

class _Halt(BaseException):
    pass

_IMMUT = (int, float, str, bool, type(None), complex, bytes)

def _short(v):
    try:
        if isinstance(v, types.FunctionType): return '<function ' + v.__name__ + '>'
        if isinstance(v, type): return '<class ' + v.__name__ + '>'
        r = _R.repr(v)
    except Exception:
        r = '<unprintable>'
    return re.sub(r' at 0x[0-9a-fA-F]+', '', r)

def _tb(e, code):
    src = code.split('\n')
    rows = []
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == '<user>':
            text = src[fr.lineno - 1].strip() if 0 < (fr.lineno or 0) <= len(src) else ''
            rows.append('  line ' + str(fr.lineno) + ', in ' + fr.name + '\n      ' + text)
    if len(rows) > 8:
        rows = rows[:3] + ['  ... (' + str(len(rows) - 6) + ' more frames) ...'] + rows[-3:]
    msg = e.msg if isinstance(e, SyntaxError) else str(e)
    if isinstance(e, SyntaxError) and e.lineno:
        rows.append('  line ' + str(e.lineno))
        if e.text: rows.append('      ' + e.text.strip())
    rows.append(type(e).__name__ + ': ' + msg)
    return '\n'.join(rows)

def _line_of(e):
    if isinstance(e, SyntaxError): return e.lineno
    line = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == '<user>': line = fr.lineno
    return line

def _exec(code, stdin, trace, maxsteps=300, quiet=False):
    out = io.StringIO()
    old_out, old_in = sys.stdout, builtins.input
    lines = list(stdin)
    ns = {'__name__': '__main__'}
    steps = []; ids = {}
    err = None; truncated = False

    def fake_input(prompt=''):
        if not quiet: sys.stdout.write(str(prompt))
        if not lines:
            raise EOFError('input() was called but there is no input left (use the stdin box)')
        v = lines.pop(0)
        if not quiet: sys.stdout.write(v + '\n')
        return v

    def refid(v):
        if isinstance(v, _IMMUT) or isinstance(v, (types.FunctionType, type, types.ModuleType)): return None
        k = id(v)
        if k not in ids: ids[k] = len(ids) + 1
        return ids[k]

    def snap(frame):
        vs = []
        for k, v in list(frame.f_locals.items()):
            if k.startswith('__') or isinstance(v, types.ModuleType): continue
            vs.append([k, _short(v), type(v).__name__, refid(v)])
        return vs

    def stack(frame):
        fs = []; f = frame
        while f is not None:
            if f.f_code.co_filename == '<user>':
                nm = f.f_code.co_name
                fs.append({'fn': 'global' if nm == '<module>' else nm, 'vars': snap(f)})
            f = f.f_back
        fs.reverse()
        return fs

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<user>': return None
        if event == 'line' or event == 'return':
            if len(steps) >= maxsteps: raise _Halt()
            st = {'line': frame.f_lineno, 'ev': event, 'stack': stack(frame), 'out': len(out.getvalue())}
            if event == 'return': st['ret'] = _short(arg)
            steps.append(st)
        return tracer

    sys.stdout = out
    builtins.input = fake_input
    try:
        co = compile(code, '<user>', 'exec')
        if trace: sys.settrace(tracer)
        try:
            exec(co, ns)
        finally:
            sys.settrace(None)
    except _Halt:
        truncated = True
    except SystemExit:
        pass
    except BaseException as e:
        err = {'type': type(e).__name__, 'msg': (e.msg if isinstance(e, SyntaxError) else str(e)),
               'line': _line_of(e), 'tb': _tb(e, code)}
    finally:
        sys.stdout = old_out
        builtins.input = old_in
    text = out.getvalue()
    if len(text) > 20000: text = text[:20000] + '\n... (output cut)'
    return {'stdout': text, 'error': err, 'steps': steps, 'truncated': truncated}, ns

class _Res:
    def __init__(self, r, ns):
        self.out = r['stdout']; self.ns = ns
        self.err = r['error']['type'] if r['error'] else None
        self.msg = r['error']['msg'] if r['error'] else None

def _grade(code, tests, stdin):
    res, ns = _exec(code, stdin, False)
    results = []
    # The first pass has no stdin unless the exercise supplies it; tests feed input via runin().
    # Running out of input there is expected, not a student error.
    if res['error'] and res['error']['type'] == 'EOFError' and not stdin:
        res['error'] = None
    if res['error'] is None:
        def runin(*lines):
            r, n = _exec(code, [str(x) for x in lines], False, quiet=True)
            return _Res(r, n)
        def tok(*lines): return runin(*lines).out.split()
        def outs(*lines): return runin(*lines).out.strip()
        def lines_(*lines):
            o = runin(*lines).out.strip()
            return o.split('\n') if o else []
        def raises(f, *a):
            try: f(*a)
            except BaseException as e: return type(e).__name__
            return None
        def script(*outs):
            it = iter(outs)
            def f():
                f.calls += 1
                o = next(it)
                if isinstance(o, BaseException): raise o
                return o
            f.calls = 0
            return f
        def doctests(fn):
            import doctest
            finder = doctest.DocTestFinder(recurse=False)
            runner = doctest.DocTestRunner(verbose=False)
            failed = attempted = 0
            for t in finder.find(fn, getattr(fn, '__name__', 'f'), globs=dict(g)):
                r = runner.run(t, out=lambda s: None, clear_globs=False)
                failed += r.failed; attempted += r.attempted
            return failed, attempted
        def writefile(path, text):
            with open(path, 'w') as fh: fh.write(text)
        def readfile(path):
            with open(path) as fh: return fh.read()
        g = dict(ns)
        g.update(out=res['stdout'], src=code, runin=runin, tok=tok, outs=outs, lines=lines_,
                 raises=raises, script=script, doctests=doctests, writefile=writefile, readfile=readfile)
        real = sys.stdout
        for expr, msg in tests:
            sys.stdout = io.StringIO()
            try:
                ok = bool(eval(expr, g))
                results.append({'ok': ok, 'msg': msg})
            except BaseException as e:
                results.append({'ok': False, 'msg': msg + '   [raised ' + type(e).__name__ + ': ' + str(e)[:90] + ']'})
            finally:
                sys.stdout = real
    return {'stdout': res['stdout'], 'error': res['error'], 'results': results}

def _dispatch(blob):
    a = json.loads(blob)
    op = a['op']
    if op == 'run':
        r, _ = _exec(a['code'], a.get('stdin', []), False)
        r.pop('steps')
    elif op == 'trace':
        r, _ = _exec(a['code'], a.get('stdin', []), True, maxsteps=a.get('max', 300))
    elif op == 'grade':
        r = _grade(a['code'], a['tests'], a.get('stdin', []))
    else:
        r = {'error': {'type': 'Internal', 'msg': 'unknown op'}}
    return json.dumps(r, default=str)
`;
