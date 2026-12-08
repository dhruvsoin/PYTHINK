/* PYTHINK — application shell: router, editor, trace viewer, lesson renderer, progress. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- utils */
  const $ = (s, r) => (r || document).querySelector(s);
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let timers = [];
  const clearTimers = () => { timers.forEach(clearInterval); timers = []; };

  /* ---------------------------------------------------------------- store */
  const Store = {
    key: (window.APP_CONFIG && window.APP_CONFIG.storageKey) || 'rawpy.v1',
    listeners: [], timer: null,
    d: { done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } },
    load() {
      try { const x = JSON.parse(localStorage.getItem(this.key)); if (x) this.d = Object.assign(this.d, x); } catch (e) { /* private mode etc. */ }
    },
    save() {
      try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* ignore */ }
      // Debounced notification: a future backend sync hooks in here without touching the rest of the app.
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        const cb = window.APP_CONFIG && window.APP_CONFIG.onStateChange;
        try { if (cb) cb(this.d); this.listeners.forEach((f) => f(this.d)); } catch (e) { console.error(e); }
      }, 1500);
    },
  };

  /* ---------------------------------------------------------------- derived data */
  const lessons = window.LESSONS;
  const byId = Object.fromEntries(lessons.map((l, i) => [l.id, Object.assign(l, { n: i + 1 })]));
  const exOf = (l) => l.blocks.filter((b) => b.t === 'ex');
  const allEx = lessons.flatMap(exOf);
  const lessonDone = (l) => exOf(l).every((e) => Store.d.done[e.id]);
  const lessonCount = (l) => exOf(l).filter((e) => Store.d.done[e.id]).length;

  function gaps() {
    const out = [];
    for (const l of lessons) for (const b of l.blocks) {
      if (b.t === 'pred' && Store.d.pred[b.id] && Store.d.pred[b.id].ok === false) out.push({ kind: 'PREDICTION', lesson: l, text: b.q, b });
      if (b.t === 'recall' && Store.d.recall[b.id] && Store.d.recall[b.id].rate === 'no') out.push({ kind: 'RECALL', lesson: l, text: b.q, b });
    }
    return out;
  }
  function refreshChrome() {
    const done = allEx.filter((e) => Store.d.done[e.id]).length;
    const pct = Math.round((done / allEx.length) * 100);
    $('#progBar').style.width = pct + '%';
    $('#progTxt').textContent = pct + '%';
    $('#gapCount').textContent = gaps().length;
  }

  /* a <pre> whose text is highlighted Python */
  const hlPy = window.hlPy;
  const T = window.Telemetry || { log() {}, status: () => ({ on: false }) };
  function codePre(code, cls) { const p = el('pre', 'hlp' + (cls ? ' ' + cls : '')); p.innerHTML = hlPy(code); return p; }

  /* ---------------------------------------------------------------- editor */
  function Editor(initial, opts) {
    opts = opts || {};
    const root = el('div', 'ed');
    const gut = el('div', 'gut');
    const main = el('div', 'main');
    const ta = document.createElement('textarea');
    ta.spellcheck = false; ta.wrap = 'off';
    ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off'); ta.setAttribute('aria-label', 'Python code editor');
    ta.value = initial;
    const hlWrap = el('div', 'hlwrap'), hl = el('pre', 'hl'); hlWrap.appendChild(hl);
    main.append(hlWrap, ta); root.append(gut, main);
    ta.addEventListener('scroll', () => { hl.style.transform = 'translateX(' + (-ta.scrollLeft) + 'px)'; });
    let marks = [];
    const LH = 22, PAD = 10;
    function fit() {
      const n = ta.value.split('\n').length;
      ta.style.height = n * LH + PAD * 2 + 'px';
      gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
      hl.innerHTML = hlPy(ta.value) + '\n';
    }
    function insert(text) {
      if (!document.execCommand('insertText', false, text)) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); fit(); }
    }
    ta.addEventListener('input', () => { fit(); clear('err'); if (opts.onChange) opts.onChange(ta.value); });
    ta.addEventListener('keydown', (e) => {
      const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (opts.onRun) opts.onRun(); return; }
      if (e.key === 'Tab') {
        e.preventDefault();
        const multi = v.slice(s, en).includes('\n');
        if (!multi && !e.shiftKey) { insert('    '); return; }
        const ls = v.lastIndexOf('\n', s - 1) + 1;
        const block = v.slice(ls, en);
        const nb = block.split('\n').map((ln) => (e.shiftKey ? ln.replace(/^( {1,4}|\t)/, '') : '    ' + ln)).join('\n');
        ta.setRangeText(nb, ls, en, 'select'); fit();
        if (opts.onChange) opts.onChange(ta.value);
        return;
      }
      if (e.key === 'Enter' && s === en) {
        const before = v.slice(0, s);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        let ind = line.match(/^\s*/)[0];
        if (/:\s*$/.test(line)) ind += '    ';
        e.preventDefault(); insert('\n' + ind); return;
      }
      if (e.key === 'Backspace' && s === en && s > 0) {
        const before = v.slice(0, s);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        if (line.length >= 4 && /^ +$/.test(line) && line.length % 4 === 0) {
          e.preventDefault(); ta.setSelectionRange(s - 4, s); document.execCommand('delete');
        }
      }
    });
    function clear(cls) {
      marks = marks.filter((m) => { if (!cls || m.cls === cls) { m.el.remove(); return false; } return true; });
    }
    function mark(line, cls) {
      if (!line) return;
      const m = el('div', 'mk ' + cls);
      m.style.top = PAD + (line - 1) * LH + 'px';
      main.insertBefore(m, hlWrap);
      marks.push({ el: m, cls });
    }
    fit();
    return { el: root, ta, get: () => ta.value, set(v) { ta.value = v; fit(); clear(); }, mark, clear, fit };
  }

  /* ---------------------------------------------------------------- result display */
  function showOutput(host, res) {
    host.innerHTML = '';
    const text = res.stdout || '';
    const pre = el('pre', 'out' + (text ? '' : ' empty'));
    pre.textContent = text || '(no output)';
    host.appendChild(pre);
    if (res.error) {
      const eb = el('div', 'err-box');
      const e = res.error;
      eb.textContent = e.tb ? 'Traceback (most recent call last)\n' + e.tb : e.type + ': ' + e.msg;
      const hint = errorHint(e);
      if (hint) eb.appendChild(el('small', '', esc(hint)));
      host.appendChild(eb);
    }
  }
  function errorHint(e) {
    const t = e.type;
    if (t === 'SyntaxError' || t === 'IndentationError') return 'The code is not valid Python. Check the marked line, and the line above it: a missing colon, bracket or quote there is often the cause.';
    if (t === 'NameError') return 'A name was used before it was assigned or is misspelled. Names exist only after the assignment has RUN.';
    if (t === 'TypeError') return 'An operation got the wrong TYPE of value (e.g. text + number). Check what each side actually is with type().';
    if (t === 'ValueError') return 'Right type, unusable value (e.g. int("abc")).';
    if (t === 'IndexError') return 'A position past the end of a sequence. Valid indexes are 0 to len-1.';
    if (t === 'KeyError') return 'That key is not in the dictionary. Use "in" or .get() to check first.';
    if (t === 'EOFError') return 'input() needs a line of text. Type it into the STDIN box (one line per input() call).';
    if (t === 'RecursionError') return 'A recursive function never reached its base case.';
    if (t === 'ZeroDivisionError') return 'Division or modulo by zero.';
    if (t === 'AttributeError') return 'That object has no such attribute or method. Is it None, or a different type than you expected?';
    return '';
  }

  /* ---------------------------------------------------------------- trace viewer */
  function TraceView(res, ed) {
    const steps = res.steps;
    const root = el('div', 'trace');
    const ctl = el('div', 'tr-ctl');
    const first = el('button', '', '⏮'), prev = el('button', '', '◀'), play = el('button', '', '▶ PLAY'), next = el('button', '', '▶'), last = el('button', '', '⏭');
    const range = document.createElement('input'); range.type = 'range'; range.min = 0; range.max = steps.length - 1; range.value = 0;
    const lab = el('span', 'lab');
    ctl.append(first, prev, range, next, last, play, lab);
    const body = el('div', 'tr-body');
    const frames = el('div', 'tr-frames');
    const side = el('div', 'tr-side');
    body.append(frames, side);
    const foot = el('div', 'tr-foot', 'STEPS RECORDED: ' + steps.length + (res.truncated ? ' (capped: the program ran longer than the recorder keeps)' : '') + (res.error ? ' · STOPPED BY ' + esc(res.error.type) : ''));
    root.append(ctl, body, foot);
    let i = 0, ticking = null;

    function show(k) {
      i = Math.max(0, Math.min(steps.length - 1, k));
      range.value = i;
      const s = steps[i], p = i > 0 ? steps[i - 1] : null;
      lab.textContent = 'STEP ' + (i + 1) + '/' + steps.length + ' · ABOUT TO RUN LINE ' + s.line;
      ed.clear('cur'); ed.mark(s.line, 'cur');
      frames.innerHTML = '';
      s.stack.forEach((f, d) => {
        const box = el('div', 'frame' + (d === s.stack.length - 1 ? ' cur' : ''));
        box.appendChild(el('h5', '', esc(f.fn === 'global' ? 'GLOBAL FRAME' : f.fn + '()')));
        if (!f.vars.length) box.appendChild(el('div', 'empty', 'no names yet'));
        else {
          const t = document.createElement('table');
          const pf = p && p.stack[d] && p.stack[d].fn === f.fn ? p.stack[d] : null;
          f.vars.forEach((v) => {
            const old = pf ? pf.vars.find((x) => x[0] === v[0]) : null;
            const changed = !old || old[1] !== v[1];
            const tr = document.createElement('tr');
            if (changed) tr.className = 'chg';
            tr.innerHTML = '<td>' + esc(v[0]) + '</td><td>' + esc(v[1]) + (v[3] != null ? '<span class="ref">#' + v[3] + '</span>' : '') + '<span class="ty">' + esc(v[2]) + '</span></td>';
            t.appendChild(tr);
          });
          box.appendChild(t);
        }
        frames.appendChild(box);
      });
      side.innerHTML = '';
      let evText;
      if (s.ev === 'return') evText = s.stack.length === 1 ? 'PROGRAM FINISHED' : 'RETURNING ' + esc(s.ret) + ' from ' + esc(s.stack[s.stack.length - 1].fn) + '()';
      else evText = 'NEXT: run line ' + s.line;
      side.appendChild(el('h5', '', 'WHAT HAPPENS'));
      side.appendChild(el('div', 'tr-ev', evText));
      side.appendChild(el('h5', '', '<br>OUTPUT SO FAR'));
      const o = el('pre'); o.textContent = (res.stdout || '').slice(0, s.out); side.appendChild(o);
      side.appendChild(el('div', '', 'Same <b>#n</b> badge on two names = the very same object (aliasing). Yellow rows changed since the previous step.'));
    }
    first.onclick = () => show(0); last.onclick = () => show(steps.length - 1);
    prev.onclick = () => show(i - 1); next.onclick = () => show(i + 1);
    range.oninput = () => show(+range.value);
    play.onclick = () => {
      if (ticking) { clearInterval(ticking); ticking = null; play.textContent = '▶ PLAY'; return; }
      play.textContent = '❚❚ PAUSE';
      ticking = setInterval(() => { if (i >= steps.length - 1) { clearInterval(ticking); ticking = null; play.textContent = '▶ PLAY'; } else show(i + 1); }, 650);
      timers.push(ticking);
    };
    show(0);
    return root;
  }

  /* ---------------------------------------------------------------- generic runnable cell */
  /* o: {code,key,title,tag,fix,note,prompt,danger,stdin,tests,hints,sol,onPass,playground} */
  function Cell(o) {
    const box = el('div', 'cell' + (o.danger ? ' danger' : ''));
    const inner = el('div', 'cell-body');
    box.appendChild(inner);
    const bar = el('div', 'cell-bar');
    bar.innerHTML = '<span class="tag' + (o.fix ? ' fix' : '') + '" title="' + esc(o.tagTitle || '') + '">' + esc(o.tag || 'DEMO') + '</span><span>' + esc(o.title || '') + '</span><span class="sp status"></span>';
    inner.appendChild(bar);
    if (o.prompt) inner.appendChild(el('div', 'cell-prompt', o.prompt));
    if (o.note) inner.appendChild(el('div', 'cell-note', o.note));
    const saved = o.key && Store.d.code[o.key];
    const ed = Editor(saved != null ? saved : o.code, {
      onRun: () => run(false),
      onChange: (v) => { if (o.key) { Store.d.code[o.key] = v; Store.save(); } if (o.onCode) o.onCode(v); },
    });
    inner.appendChild(ed.el);
    let stdinTa = null;
    if (/input\s*\(/.test(o.code) || o.playground) {
      const sd = el('div', 'stdin', '<label>STDIN</label>');
      stdinTa = document.createElement('textarea');
      stdinTa.placeholder = 'one line per input() call';
      stdinTa.value = o.stdin || '';
      stdinTa.addEventListener('input', () => { if (o.onStdin) o.onStdin(stdinTa.value); });
      sd.appendChild(stdinTa); inner.appendChild(sd);
    }
    const actions = el('div', 'cell-actions');
    const bRun = el('button', 'hot', '▶ RUN'), bTrace = el('button', '', '⏱ TRACE');
    actions.append(bRun, bTrace);
    let bCheck, bHint, bSol;
    if (o.tests) {
      bCheck = el('button', 'hot', '✔ CHECK'); bHint = el('button', '', '? HINT'); bSol = el('button', '', 'SOLUTION');
      actions.append(bCheck, bHint, bSol);
    }
    const bReset = el('button', '', '↺ RESET'); actions.append(bReset);
    actions.appendChild(el('span', 'sp', 'CTRL+ENTER = RUN'));
    inner.appendChild(actions);
    const out = el('div'); const trh = el('div'); const tests = el('div'); const help = el('div');
    inner.append(out, trh, tests, help);

    const status = $('.status', bar);
    const btns = () => [bRun, bTrace, bCheck].filter(Boolean);
    const busy = (on, label) => { btns().forEach((b) => (b.disabled = on)); status.textContent = on ? (label || 'WORKING…') : ''; };
    const lines = () => (stdinTa ? stdinTa.value.split('\n').filter((_, k, a) => !(k === a.length - 1 && a[k] === '')) : []);

    async function run(trace) {
      busy(true, Runner.status === 'ready' ? 'RUNNING…' : 'LOADING PYTHON (first time takes a few seconds)…');
      trh.innerHTML = ''; tests.innerHTML = ''; ed.clear();
      const res = await (trace ? Runner.trace(ed.get(), lines()) : Runner.run(ed.get(), lines()));
      busy(false);
      showOutput(out, res);
      if (res.error && res.error.line) ed.mark(res.error.line, 'err');
      if (trace && res.steps && res.steps.length) trh.appendChild(TraceView(res, ed));
      else if (trace && !res.error) trh.appendChild(el('div', 'tr-foot', 'NOTHING TO TRACE'));
    }
    bRun.onclick = () => run(false);
    bTrace.onclick = () => run(true);
    bReset.onclick = () => { ed.set(o.code); if (o.key) { delete Store.d.code[o.key]; Store.save(); } out.innerHTML = ''; trh.innerHTML = ''; tests.innerHTML = ''; };

    if (o.tests) {
      let attempts = 0, hintN = 0;
      const unlock = () => { bSol.disabled = !(attempts >= 2 || hintN >= o.hints.length); bSol.textContent = bSol.disabled ? 'SOLUTION (after 2 checks)' : 'SOLUTION'; };
      unlock();
      bHint.onclick = () => {
        if (hintN >= o.hints.length) return;
        hintN++; T.log('hint', { ex: o.key, n: hintN });
        help.querySelectorAll('.hintbox').forEach((n) => n.remove());
        const hb = el('div', 'hintbox', '<b>HINTS ' + hintN + '/' + o.hints.length + '</b><br>' + o.hints.slice(0, hintN).map((h, k) => (k + 1) + '. ' + h).join('<br>'));
        help.prepend(hb);
        bHint.textContent = hintN >= o.hints.length ? 'NO MORE HINTS' : '? HINT (' + hintN + '/' + o.hints.length + ')';
        bHint.disabled = hintN >= o.hints.length;
        unlock();
      };
      bSol.onclick = () => {
        T.log('solution', { ex: o.key });
        help.querySelectorAll('.solbox').forEach((n) => n.remove());
        const sb = el('div', 'solbox', '<div class="w">▌ ONE POSSIBLE SOLUTION. You learn far more from 10 more minutes of your own trying. Read it, close it, then write it again from memory.</div>');
        const pre = codePre(o.sol); sb.appendChild(pre);
        const cp = el('button', '', 'COPY INTO EDITOR'); cp.style.marginTop = '8px'; cp.onclick = () => { ed.set(o.sol); if (o.key) { Store.d.code[o.key] = o.sol; Store.save(); } };
        sb.appendChild(cp); help.appendChild(sb);
      };
      bCheck.onclick = async () => {
        busy(true, Runner.status === 'ready' ? 'CHECKING…' : 'LOADING PYTHON…');
        tests.innerHTML = ''; trh.innerHTML = ''; ed.clear();
        const res = await Runner.grade(ed.get(), o.tests, lines());
        busy(false);
        { const failed = []; res.results.forEach((r, i) => { if (!r.ok) failed.push(i); });
          T.log('check', { ex: o.key, pass: res.results.length > 0 && !failed.length && !res.error, failed, total: res.results.length, err: res.error ? res.error.type : null, attempt: attempts + 1, hints: hintN, code: ed.get() }); }
        out.innerHTML = '';
        if (res.error) {
          showOutput(out, res);
          if (res.error.line) ed.mark(res.error.line, 'err');
          if (!res.results.length) { attempts++; unlock(); return; }
        }
        const t = el('div', 'tests');
        let pass = 0;
        res.results.forEach((r) => { if (r.ok) pass++; t.appendChild(el('div', r.ok ? 'ok' : 'no', '<b class="m">' + (r.ok ? 'PASS' : 'FAIL') + '</b><span>' + esc(r.msg) + '</span>')); });
        const all = res.results.length > 0 && pass === res.results.length && !res.error;
        t.appendChild(el('div', 'sum ' + (all ? 'pass' : 'fail'), all ? '■ CLEARED. Now explain to yourself WHY it works.' : pass + ' / ' + res.results.length + ' PASSED. Read the failing line, then trace it.'));
        tests.appendChild(t);
        if (all) { Store.d.done[o.key] = true; Store.save(); refreshChrome(); if (o.onPass) o.onPass(); }
        else { attempts++; unlock(); }
      };
    }
    box.api = { ed, run };
    return box;
  }

  /* ---------------------------------------------------------------- lesson blocks */
  function renderBlock(b, lesson) {
    switch (b.t) {
      case 'h': return el('h3', '', esc(b.text));
      case 'p': return el('p', '', b.html);
      case 'why': return el('div', 'box why', b.html);
      case 'trap': return el('div', 'box trap', b.html);
      case 'note': return el('div', 'box note', b.html);
      case 'demo': return Cell({ code: b.code, title: b.title || 'Run it', note: b.note, danger: b.danger, tag: b.danger ? 'DANGER' : 'DEMO' });
      case 'pred': return Pred(b);
      case 'ex': return Exercise(b);
      case 'recall': return Recall(b);
    }
    return el('div');
  }

  function Exercise(b) {
    const badge = Store.d.done[b.id] ? ' ✓ CLEARED' : '';
    const lvl = (window.LEVELS && window.LEVELS[b.id]) || 2;
    const stars = '★'.repeat(lvl) + '☆'.repeat(3 - lvl);
    const c = Cell({
      key: b.id, code: b.starter, title: b.title + badge, tag: (b.fix ? 'FIX' : b.spec ? 'SPEC' : 'EXERCISE') + ' ' + stars,
      tagTitle: ['', 'Level 1: warm-up', 'Level 2: standard', 'Level 3: stretch'][lvl], fix: b.fix, prompt: b.prompt,
      tests: b.tests, hints: b.hints || [], sol: b.sol, stdin: b.stdin ? b.stdin.join('\n') : '',
      onPass: () => { const s = c.querySelector('.cell-bar span:nth-child(2)'); if (s && !/CLEARED/.test(s.textContent)) s.textContent += ' ✓ CLEARED'; },
    });
    return c;
  }

  function Pred(b) {
    const root = el('div', 'pred');
    root.appendChild(el('div', 'ph', '▌ PREDICT FIRST. Commit to an answer before you run anything.'));
    root.appendChild(el('div', 'pq', b.q));
    if (b.code) { const pre = codePre(b.code, 'snip'); root.appendChild(pre); }
    const opts = el('div', 'opts');
    const btns = b.opts.map((t, i) => { const x = el('button', '', ''); x.textContent = t; x.onclick = () => answer(i, true); return x; });
    btns.forEach((x) => opts.appendChild(x));
    root.appendChild(opts);
    const after = el('div');
    root.appendChild(after);
    function answer(i, fresh) {
      const ok = i === b.ans;
      btns.forEach((x, k) => { x.disabled = true; x.style.boxShadow = 'none'; x.classList.add(k === b.ans ? 'right' : k === i ? 'wrong' : 'dim'); });
      after.innerHTML = '';
      const rv = el('div', 'reveal', '<div class="v ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'CORRECT' : 'NOT QUITE: answer was “' + esc(b.opts[b.ans]) + '”') + '</div><div>' + b.why + '</div>');
      const again = el('button', '', '↺ ANSWER AGAIN'); again.style.marginTop = '10px';
      again.onclick = () => { delete Store.d.pred[b.id]; Store.save(); refreshChrome(); btns.forEach((x) => { x.disabled = false; x.className = ''; x.style.boxShadow = ''; }); after.innerHTML = ''; };
      rv.appendChild(again);
      after.appendChild(rv);
      if (b.code && b.run) {
        const w = el('div', 'after');
        w.style.paddingTop = '14px';
        w.appendChild(Cell({ code: b.code, title: 'Now run it. Trace it. See if the machine agrees', tag: 'CHECK YOURSELF' }));
        after.appendChild(w);
      }
      if (fresh) { Store.d.pred[b.id] = { c: i, ok }; T.log('pred', { id: b.id, c: i, ok }); Store.save(); refreshChrome(); }
    }
    const prior = Store.d.pred[b.id];
    if (prior) answer(prior.c, false);
    return root;
  }

  function Recall(b) {
    const st = Store.d.recall[b.id] || (Store.d.recall[b.id] = { text: '', rate: null });
    const root = el('div', 'recall');
    root.appendChild(el('div', 'rh', '▌ RECALL. Answer in your own words BEFORE revealing.'));
    root.appendChild(el('div', 'rq', b.q));
    const ta = document.createElement('textarea'); ta.value = st.text || ''; ta.placeholder = 'Write your explanation here…';
    ta.oninput = () => { st.text = ta.value; Store.save(); };
    root.appendChild(ta);
    const bt = el('div', 'rbtn'); const rev = el('button', '', 'REVEAL MODEL ANSWER');
    bt.appendChild(rev); root.appendChild(bt);
    const ans = el('div', 'ans', b.a); ans.style.display = 'none';
    root.appendChild(ans);
    const yes = el('button', 'hot', 'I GOT IT'), no = el('button', '', 'NOT YET: SAVE TO GAPS');
    function mark() { yes.style.opacity = st.rate === 'yes' ? 1 : .6; no.style.opacity = st.rate === 'no' ? 1 : .6; }
    yes.onclick = () => { st.rate = 'yes'; T.log('recall', { id: b.id, rate: 'yes' }); Store.save(); mark(); refreshChrome(); };
    no.onclick = () => { st.rate = 'no'; T.log('recall', { id: b.id, rate: 'no' }); Store.save(); mark(); refreshChrome(); };
    rev.onclick = () => { ans.style.display = 'block'; rev.disabled = true; bt.append(yes, no); mark(); };
    if (st.rate) { ans.style.display = 'block'; rev.disabled = true; bt.append(yes, no); mark(); }
    return root;
  }

  /* ---------------------------------------------------------------- pages */
  const Telemetry_on = () => !!(T.status && T.status().on);
  function pageHome(app) {
    const next = lessons.find((l) => !lessonDone(l)) || lessons[lessons.length - 1];
    const hero = el('section', 'hero');
    hero.innerHTML = '<div class="hero-l"><h1>PYTHON,<br>FROM <em>ZERO</em>.<br>NO MAGIC.</h1>' +
      '<p>Most courses show you WHAT to type. This one makes you predict, watch the machine, and explain WHY. Runs in your browser; nothing to install.</p>' +
      '<div class="cta"></div></div>' +
      '<div class="win" aria-hidden="true"><div class="win-bar"><i></i><i></i><i></i><span>predict.py</span></div></div>';
    $('.win', hero).appendChild(codePre(['a = [1, 2]', 'b = a', 'b.append(3)', 'print(a)   # what prints?', '', '# [1, 2] ?   [1, 2, 3] ?', '# commit to an answer first.'].join('\n')));
    const cta = $('.cta', hero);
    const go = el('a', 'btn', (Store.d.done[exOf(lessons[0])[0].id] || lessons.some(lessonDone) ? 'CONTINUE → ' : 'START → ') + 'LESSON ' + next.n + ': ' + esc(next.title));
    go.href = '#/lesson/' + next.id; cta.appendChild(go);
    const pg = el('a', 'btn', 'OPEN PLAYGROUND'); pg.href = '#/play'; cta.appendChild(pg);
    app.appendChild(hero);
    const doneN = allEx.filter((e) => Store.d.done[e.id]).length;
    const stats = el('section', 'stats');
    [[lessons.length, 'LESSONS'], [allEx.length, 'GRADED EXERCISES'], [Object.keys(window.UNITS).length, 'UNITS'], [doneN + '/' + allEx.length, 'YOURS SO FAR']]
      .forEach((x) => stats.appendChild(el('div', 'stat', '<b>' + x[0] + '</b><span>' + x[1] + '</span>')));
    app.appendChild(stats);
    const pil = el('a', 'btn', Telemetry_on() ? 'PILOT: JOINED ✓ (manage / export)' : 'TAKING PART IN A CLASS SESSION? JOIN THE PILOT →');
    pil.href = '#/pilot'; pil.style.cssText = 'margin-bottom:36px;display:inline-block';
    app.appendChild(pil);
    const words = 'PREDICT FIRST ▪ RUN IT ▪ TRACE THE MACHINE ▪ ASK WHY ▪ BREAK IT ▪ EXPLAIN IT ▪ ';
    app.appendChild(el('div', 'ticker', '<div>' + words.repeat(6) + '</div>'));
    const rules = el('section', 'rules');
    [['01', 'PREDICT', 'Before every demo you commit to an answer. Wrong predictions are not failures; they mark exactly where your mental model is broken, and they are saved to GAPS.'],
     ['02', 'WATCH THE MACHINE', 'TRACE steps through your code line by line: names, values, call frames, and which names point at the SAME object.'],
     ['03', 'ASK WHY', 'Every lesson has a block explaining why the language is built this way: the design reason, not just the rule.'],
     ['04', 'BREAK IT, THEN EXPLAIN IT', 'FIX exercises hand you broken code. RECALL cards make you explain in your own words before you can see the model answer.']]
      .forEach((r) => rules.appendChild(el('div', 'rule', '<span class="n">' + r[0] + '</span><h3>' + r[1] + '</h3><p>' + r[2] + '</p>')));
    app.appendChild(rules);
    Object.keys(window.UNITS).forEach((u) => {
      const sec = el('section', 'unit u' + u);
      sec.appendChild(el('div', 'unit-h', '<h2>UNIT ' + u + ' · ' + window.UNITS[u].name + '</h2><span>' + esc(window.UNITS[u].sub) + '</span>'));
      const tiles = el('div', 'tiles');
      lessons.filter((l) => l.unit == u).forEach((l) => {
        const tot = exOf(l).length, dn = lessonCount(l);
        const a = el('a', 'tile' + (dn === tot ? ' done' : ''));
        a.href = '#/lesson/' + l.id;
        a.innerHTML = '<span class="st">' + (dn === tot ? '✓ DONE' : dn ? dn + '/' + tot : 'NEW') + '</span><span class="num">' + String(l.n).padStart(2, '0') + '</span><h3>' + esc(l.title) + '</h3><p>' + esc(l.q) + '</p><div class="bar"><i style="width:' + Math.round((dn / tot) * 100) + '%"></i></div>';
        tiles.appendChild(a);
      });
      sec.appendChild(tiles); app.appendChild(sec);
    });
  }

  function pageLesson(app, id) {
    const l = byId[id];
    if (!l) { app.appendChild(el('div', 'empty-state', 'NO SUCH LESSON')); return; }
    const wrap = el('div', 'lesson');
    const side = el('aside', 'side', '<h4>ALL LESSONS</h4>');
    lessons.forEach((x) => {
      const a = el('a', x.id === id ? 'cur' : '', '<span>' + String(x.n).padStart(2, '0') + '</span><span>' + esc(x.title) + '</span><span class="ck">' + (lessonDone(x) ? '✓' : '') + '</span>');
      a.href = '#/lesson/' + x.id; side.appendChild(a);
    });
    const main = el('div');
    main.appendChild(el('div', 'l-head', '<span class="k">UNIT ' + l.unit + ' · ' + window.UNITS[l.unit].name + ' · LESSON ' + l.n + '/' + lessons.length + '</span><h1>' + esc(l.title) + '</h1><p class="q">' + esc(l.q) + '</p>'));
    const blocks = el('div', 'blocks');
    l.blocks.forEach((b) => blocks.appendChild(renderBlock(b, l)));
    main.appendChild(blocks);
    const pager = el('div', 'pager');
    const prev = lessons[l.n - 2], nxt = lessons[l.n];
    if (prev) { const a = el('a', 'btn', '← ' + esc(prev.title)); a.href = '#/lesson/' + prev.id; pager.appendChild(a); } else pager.appendChild(el('span'));
    if (nxt) { const a = el('a', 'btn', esc(nxt.title) + ' →'); a.href = '#/lesson/' + nxt.id; pager.appendChild(a); }
    else { const a = el('a', 'btn', 'BACK TO THE MAP'); a.href = '#/'; pager.appendChild(a); }
    main.appendChild(pager);
    wrap.append(side, main); app.appendChild(wrap);
  }

  const PLAY_EXAMPLES = {
    'Hello': 'name = "world"\nprint(f"hello, {name}")\n',
    'Aliasing': 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)\nc = a.copy()\nc.append(5)\nprint(a, c)\n',
    'Recursion': 'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(4))\n',
    'Closure': 'def make_counter():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc\n\nc = make_counter()\nprint(c(), c(), c())\n',
  };
  function pagePlay(app) {
    app.appendChild(el('h1', 'page-h', 'PLAYGROUND'));
    const tryCode = sessionStorage.getItem('rawpy.try');
    if (tryCode != null) { Store.d.play.code = tryCode; sessionStorage.removeItem('rawpy.try'); Store.save(); }
    const start = Store.d.play.code || PLAY_EXAMPLES.Hello;
    const bar = el('div', 'cell-actions'); bar.style.border = '3px solid #0b0b0b'; bar.style.marginBottom = '16px'; bar.style.background = '#fff';
    bar.appendChild(el('b', '', 'LOAD EXAMPLE:'));
    const cell = Cell({
      code: start, title: 'Free sandbox. Use TRACE to see every step', tag: 'PLAY', playground: true, stdin: Store.d.play.stdin || '',
      onCode: (v) => { Store.d.play.code = v; Store.save(); }, onStdin: (v) => { Store.d.play.stdin = v; Store.save(); },
    });
    Object.keys(PLAY_EXAMPLES).forEach((k) => { const b = el('button', '', k); b.onclick = () => { cell.api.ed.set(PLAY_EXAMPLES[k]); Store.d.play.code = PLAY_EXAMPLES[k]; Store.save(); }; bar.appendChild(b); });
    app.appendChild(bar); app.appendChild(cell);
    app.appendChild(el('p', '', '<br>Everything runs locally in a Python engine inside your browser. Files you create live in a private virtual disk. Code that runs longer than 8 seconds is killed, so infinite loops cannot freeze the page.'));
  }

  function pageRef(app) {
    app.appendChild(el('h1', 'page-h', 'REFERENCE'));
    app.appendChild(el('p', '', 'Compact recall aid, <b>not</b> a teacher: if a line here surprises you, find the lesson that explains it. Press TRY IT to load a snippet into the playground.'));
    const grid = el('div', 'ref-grid');
    window.REF.cheats.forEach((c) => {
      const card = el('div', 'ref-card', '<h3>' + esc(c.t) + '</h3>');
      const pre = codePre(c.code); card.appendChild(pre);
      const b = el('button', 'tryit', 'TRY IT'); b.onclick = () => { sessionStorage.setItem('rawpy.try', c.code); location.hash = '#/play'; };
      card.appendChild(b); grid.appendChild(card);
    });
    app.appendChild(grid);
    app.appendChild(el('h1', 'page-h', '<br>WHICH TOOL FOR WHICH JOB?'));
    app.appendChild(el('p', '', 'A deliberately SHORT list: at most a few picks per job, standard library first. Type to filter.'));
    const filt = document.createElement('input');
    filt.type = 'search'; filt.placeholder = 'filter: e.g. "http", "test", "async"…'; filt.className = 'filter';
    filt.setAttribute('aria-label', 'Filter libraries');
    app.appendChild(filt);
    const t = el('table', 'atlas', '<tr><th>I want to…</th><th>Use</th><th>Why</th></tr>');
    const rowsEls = window.REF.atlas.map((r) => {
      const tr = el('tr', '', '<td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td>');
      tr._text = (r[0] + ' ' + r[1] + ' ' + r[2]).toLowerCase();
      t.appendChild(tr); return tr;
    });
    filt.addEventListener('input', () => { const q = filt.value.trim().toLowerCase(); rowsEls.forEach((tr) => { tr.style.display = !q || tr._text.includes(q) ? '' : 'none'; }); });
    app.appendChild(t);
    const how = el('div', 'box note');
    how.innerHTML = '<b>How to judge a library before depending on it</b><br>1. <b>Standard library first</b>: nothing to install, nothing to go stale.<br>2. <b>Is it alive?</b> Last release date, recent commits, issues getting answers.<br>3. <b>Is it used?</b> PyPI download counts are better evidence than GitHub stars.<br>4. <b>Licence</b> compatible with your use. 5. <b>Maintenance cost</b>: each dependency is code you now have to trust and update.';
    how.style.marginTop = '24px';
    app.appendChild(how);
    app.appendChild(el('h1', 'page-h', '<br>KEEP GOING'));
    app.appendChild(el('p', '', 'Open-source projects that inspired this course: <a href="https://github.com/TheAlgorithms/Python">TheAlgorithms/Python</a> (read real, tested algorithms), <a href="https://github.com/trekhleb/learn-python">trekhleb/learn-python</a> (assertion-driven playground), <a href="https://github.com/gto76/python-cheatsheet">gto76/python-cheatsheet</a> (dense reference), <a href="https://github.com/Asabeneh/30-Days-Of-Python">Asabeneh/30-Days-Of-Python</a> (another pacing), <a href="https://github.com/vinta/awesome-python">vinta/awesome-python</a> (the long list of libraries). The lessons and exercises here are original.'));
  }

  function pageGaps(app) {
    app.appendChild(el('h1', 'page-h', 'YOUR GAPS'));
    app.appendChild(el('p', '', 'Wrong predictions and recall questions you marked “not yet”. These are the exact places your mental model of Python disagrees with the real one. They are the most valuable thing on this site: go fix them.'));
    app.appendChild(el('p', '', '<br>'));
    const g = gaps();
    if (!g.length) { app.appendChild(el('div', 'empty-state', 'NO GAPS RECORDED. EITHER YOU ARE FLAWLESS OR YOU HAVE NOT STARTED.')); return; }
    g.forEach((x) => {
      const row = el('div', 'gap', '<div class="t"><small>' + x.kind + ' · LESSON ' + x.lesson.n + ': ' + esc(x.lesson.title) + '</small>' + x.text + '</div>');
      const a = el('a', 'btn', 'REVISIT'); a.href = '#/lesson/' + x.lesson.id; row.appendChild(a);
      app.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------- pilot (learner) and insights (instructor) */
  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function pagePilot(app) {
    app.appendChild(el('h1', 'page-h', 'PILOT SESSION'));
    app.appendChild(el('div', 'box note', '<b>Help improve this course.</b> If you join, PYTHINK records <b>what you did</b>, not who you are: which exercises you checked, which tests failed, whether you used hints or the solution, and your prediction and recall answers. It uses a random anonymous ID. No name, no email. <b>Your code is not recorded</b> unless you tick the second box. Nothing is sent anywhere automatically: you export a file and hand it to your instructor. You can delete everything at any time.'));
    const box = el('div', 'cell'); box.style.marginTop = '24px';
    const body = el('div', 'cell-prompt'); box.appendChild(el('div', 'cell-bar', '<span class="tag">YOUR CHOICE</span><span>PILOT DATA</span>')); box.appendChild(body);
    app.appendChild(box);
    function draw() {
      const s = T.status; const st = T.status();
      body.innerHTML = '';
      const row = (h) => { const d = el('div', '', h); d.style.margin = '10px 0'; body.appendChild(d); return d; };
      const sess = document.createElement('input'); sess.className = 'filter'; sess.placeholder = 'SESSION CODE (from your instructor, optional)'; sess.value = st.session || '';
      sess.oninput = () => { if (st.on) T.setSession(sess.value); };
      const share = document.createElement('input'); share.type = 'checkbox'; share.checked = !!st.shareCode;
      share.onchange = () => { T.setShareCode(share.checked); };
      row('<b>Status:</b> ' + (st.on ? 'JOINED · ' + st.count + ' events recorded · anonymous ID ' + esc(st.id.slice(0, 8)) : 'NOT JOINED. Nothing is being recorded.'));
      body.appendChild(sess);
      const lab = el('label', ''); lab.style.cssText = 'display:block;margin:10px 0;font-weight:700'; lab.appendChild(share); lab.appendChild(el('span', '', ' Also include my code when I check an exercise (helps find confusing tests; off by default)')); body.appendChild(lab);
      const bt = row('');
      if (!st.on) {
        const j = el('button', 'hot', 'JOIN THE PILOT'); j.onclick = () => { T.optIn(sess.value, share.checked); draw(); refreshChrome(); }; bt.appendChild(j);
      } else {
        const x = el('button', 'hot', 'EXPORT MY FILE'); x.onclick = () => { download('pythink-' + (st.session || 'pilot') + '-' + st.id.slice(0, 8) + '.json', JSON.stringify(T.exportObject(exportMeta()), null, 1)); };
        const l = el('button', '', 'PAUSE RECORDING'); l.onclick = () => { T.optOut(); draw(); };
        bt.append(x, l);
      }
      const d = el('button', '', 'DELETE ALL PILOT DATA'); d.style.marginLeft = '12px'; d.onclick = () => { if (confirm('Delete all recorded pilot data and your anonymous ID from this browser?')) { T.erase(); draw(); } }; bt.appendChild(d);
    }
    draw();
  }
  function exportMeta() { return { lessons: lessons.length, exercises: allEx.length }; }

  function pageInsights(app) {
    app.appendChild(el('h1', 'page-h', 'INSIGHTS'));
    app.appendChild(el('p', '', 'For instructors. Load the export files your learners sent you (several at once is fine). Everything is computed in this browser; the files are not uploaded. Flags are prompts to <b>look</b>, not verdicts: with fewer than 3 learners per exercise nothing is flagged.'));
    const files = [];
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.multiple = true; inp.className = 'filter';
    const mine = el('button', '', 'ADD MY OWN LOCAL DATA'); mine.onclick = () => { files.push(T.exportObject ? window.Telemetry.exportObject() : null); draw(); };
    const bar = el('div', ''); bar.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:16px';
    bar.append(inp, mine); app.appendChild(bar);
    const out = el('div'); app.appendChild(out);
    inp.onchange = async () => {
      for (const f of Array.from(inp.files)) { try { files.push(JSON.parse(await f.text())); } catch (e) { out.appendChild(el('div', 'err-box', 'Could not read ' + esc(f.name))); } }
      draw();
    };
    const pct = (x) => (x == null ? '–' : Math.round(x * 100) + '%');
    const title = {}; lessons.forEach((l) => l.blocks.forEach((b) => { if (b.t === 'ex') title[b.id] = 'L' + l.n + ' · ' + b.title; if (b.t === 'pred') title[b.id] = 'L' + l.n + ' · ' + (b.q || '').slice(0, 70); if (b.t === 'recall') title[b.id] = 'L' + l.n + ' · ' + (b.q || '').slice(0, 70); }));
    const testMsg = {}; allEx.forEach((b) => { testMsg[b.id] = b.tests.map((t) => t[1]); });
    function table(head, rows) {
      const t = el('table', 'atlas'); t.style.marginBottom = '28px';
      t.appendChild(el('thead', '', '<tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr>'));
      const tb = el('tbody'); rows.forEach((r) => tb.appendChild(el('tr', '', r.map((c) => '<td>' + c + '</td>').join('')))); t.appendChild(tb); return t;
    }
    function draw() {
      out.innerHTML = '';
      const A = window.Telemetry.aggregate(files.filter(Boolean));
      out.appendChild(el('div', 'stats', '<div class="stat"><b>' + A.learners + '</b><span>LEARNERS</span></div><div class="stat"><b>' + A.sessions.length + '</b><span>SESSIONS ' + esc(A.sessions.join(', ')) + '</span></div><div class="stat"><b>' + A.ex.reduce((s, x) => s + x.checks, 0) + '</b><span>CHECKS</span></div>'));
      if (!A.learners) { out.appendChild(el('div', 'empty-state', 'NO DATA LOADED YET')); return; }
      const flagged = [].concat(A.ex, A.pred, A.recall).filter((r) => r.flags.length);
      out.appendChild(el('h3', '', 'LOOK AT THESE FIRST (' + flagged.length + ')'));
      out.appendChild(flagged.length ? table(['ITEM', 'WHY FLAGGED'], flagged.map((r) => [esc(title[r.id] || r.id), esc(r.flags.join(' '))])) : el('div', 'empty-state', 'NOTHING FLAGGED (or not enough learners yet)'));
      out.appendChild(el('h3', '', 'EXERCISES'));
      out.appendChild(table(['EXERCISE', 'LEARNERS', 'CLEARED', 'FIRST TRY', 'MEAN TRIES', 'HINTS', 'SOLUTION', 'MOST-FAILED TEST'],
        A.ex.sort((a, b) => a.clearRate - b.clearRate).map((x) => [esc(title[x.id] || x.id), x.learners, pct(x.clearRate), pct(x.firstTryRate), x.meanAttempts == null ? '–' : x.meanAttempts.toFixed(1), pct(x.hintRate), pct(x.solRate),
          x.worstTest == null ? '–' : '#' + (x.worstTest + 1) + ' (' + x.worstCount + '×): ' + esc(((testMsg[x.id] || [])[x.worstTest]) || '')])));
      out.appendChild(el('h3', '', 'PREDICTIONS'));
      out.appendChild(table(['PREDICTION', 'ANSWERS', 'CORRECT'], A.pred.sort((a, b) => a.rate - b.rate).map((p) => [esc(title[p.id] || p.id), p.n, pct(p.rate)])));
      out.appendChild(el('h3', '', 'RECALL CARDS'));
      out.appendChild(table(['CARD', 'RATINGS', 'NOT YET'], A.recall.sort((a, b) => b.noRate - a.noRate).map((r) => [esc(title[r.id] || r.id), r.n, pct(r.noRate)])));
    }
    draw();
  }


  function pageAccount(app) {
    app.appendChild(el('h1', 'page-h', 'ACCOUNT'));
    const A = window.Account;
    if (!A || !A.enabled) { app.appendChild(el('div', 'empty-state', 'ACCOUNTS ARE NOT ENABLED ON THIS SITE. YOUR PROGRESS STAYS IN THIS BROWSER.')); return; }
    const box = el('div', 'cell'); box.appendChild(el('div', 'cell-bar', '<span class="tag">SYNC</span><span>SAVE YOUR PROGRESS TO AN ACCOUNT</span>'));
    const body = el('div', 'cell-prompt'); box.appendChild(body); app.appendChild(box);
    function draw() {
      body.innerHTML = '';
      const u = A.user();
      if (u && A.token()) {
        body.appendChild(el('p', '', '<b>Signed in as</b> ' + esc(u.email) + (u.role === 'instructor' ? ' · INSTRUCTOR' : '') + '<br><b>Sync:</b> ' + esc(A.status)));
        const out = el('button', 'hot', 'SIGN OUT');
        out.onclick = () => { A.logout(); window.RawPy.setState({}); draw(); }; /* clears this browser so the next person starts clean; your progress stays on your account */
        body.appendChild(out);
        body.appendChild(el('p', '', '<small>Signing out clears the progress shown in this browser. It stays saved on your account.</small>'));
        return;
      }
      body.appendChild(el('p', '', 'Sign in to keep your progress across devices. Progress you already made in this browser is merged into your account, not lost.'));
      const em = document.createElement('input'); em.className = 'filter'; em.type = 'email'; em.placeholder = 'EMAIL'; em.autocomplete = 'email';
      const pw = document.createElement('input'); pw.className = 'filter'; pw.type = 'password'; pw.placeholder = 'PASSWORD (8+ characters)'; pw.autocomplete = 'current-password';
      const msg = el('div', ''); msg.style.cssText = 'margin:10px 0;font-weight:700';
      const go = (kind) => async () => {
        msg.textContent = '…';
        try { await A.auth(kind, em.value, pw.value); await A.pull(window.RawPy); draw(); refreshChrome(); }
        catch (e) { msg.textContent = e.message; }
      };
      const li = el('button', 'hot', 'SIGN IN'), re = el('button', '', 'CREATE ACCOUNT'); li.onclick = go('login'); re.onclick = go('register'); re.style.marginLeft = '12px';
      body.append(em, pw, li, re, msg);
    }
    draw();
  }

  /* dev/self-test page: exercises the engine end to end (used for automated verification) */
  async function pageSelfTest(app) {
    const pre = el('pre', 'out'); pre.id = 'selftest'; pre.textContent = 'running…'; app.appendChild(pre);
    const r = {};
    r.run = await Runner.run('print(1+2)\nx=[1]\ny=x\ny.append(2)\nprint(x)', []);
    r.trace = await Runner.trace('a=[1]\nb=a\nb.append(2)\ndef f(n):\n    return n+1\nf(a[0])', []);
    r.err = await Runner.run('print(undefined_name)', []);
    r.grade = await Runner.grade('def sq(x):\n    return x*x', [['sq(3)==9', 'sq(3) is 9'], ['sq(2)==5', 'wrong on purpose']], []);
    r.loop = await Runner.run('while True:\n    pass', []);
    r.after = await Runner.run('print("alive after timeout")', []);
    const sum = {
      runOut: r.run.stdout, traceSteps: r.trace.steps.length, aliasSame: (() => { const s = r.trace.steps[r.trace.steps.length - 2]; const v = s.stack[0].vars; const a = v.find((x) => x[0] === 'a'), b = v.find((x) => x[0] === 'b'); return a && b && a[3] === b[3]; })(),
      errType: r.err.error && r.err.error.type, gradeOk: r.grade.results.map((x) => x.ok), timeout: !!r.loop.timeout, afterOut: r.after.stdout,
    };
    pre.textContent = 'SELFTEST ' + JSON.stringify(sum);
  }

  /* ---------------------------------------------------------------- router */
  function route() {
    clearTimers();
    const app = $('#app'); app.innerHTML = '';
    const hash = location.hash || '#/';
    const parts = hash.slice(2).split('/');
    { const al = $('#acctLink'); if (al && window.Account && window.Account.enabled) { al.hidden = false; const u = window.Account.user(); al.textContent = u ? 'ACCOUNT' : 'LOGIN'; } }
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === (parts[0] || 'home') || (parts[0] === 'lesson' && a.dataset.nav === 'home')));
    if (parts[0] === 'lesson') pageLesson(app, parts[1]);
    else if (parts[0] === 'play') pagePlay(app);
    else if (parts[0] === 'ref') pageRef(app);
    else if (parts[0] === 'gaps') pageGaps(app);
    else if (parts[0] === 'pilot') pagePilot(app);
    else if (parts[0] === 'account') pageAccount(app);
    else if (parts[0] === 'insights') pageInsights(app);
    else if (parts[0] === 'selftest') pageSelfTest(app);
    else pageHome(app);
    window.scrollTo(0, 0);
    refreshChrome();
  }

  Store.load();
  /* Public API for the future auth/backend layer (see docs/DEPLOYMENT.md "Adding login and a database"). */
  window.RawPy = {
    getState: () => JSON.parse(JSON.stringify(Store.d)),
    setState(d) {
      Store.d = Object.assign({ done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } }, d || {});
      try { localStorage.setItem(Store.key, JSON.stringify(Store.d)); } catch (e) { /* ignore */ }
      route();
    },
    onChange(fn) { Store.listeners.push(fn); },
  };
  Runner.onStatus((s) => {
    const c = $('#engine');
    c.className = 'chip ' + s;
    c.textContent = s === 'ready' ? 'ENGINE: READY' : s === 'error' ? 'ENGINE: OFFLINE' : 'ENGINE: LOADING PYTHON…';
  });
  Runner.boot();
  window.addEventListener('hashchange', route);
  const gate = window.APP_CONFIG && window.APP_CONFIG.beforeStart;
  if (gate) Promise.resolve(gate(window.RawPy)).catch((e) => console.error('beforeStart failed', e)).then(route);
  else route();
})();
