/* PYTHINK — opt-in pilot telemetry.
   Purpose: learn which exercises, tests, hints and predictions work, so the rubric can be improved.
   Rules: off until the learner opts in; anonymous random id (no name/email); the event log lives in its own
   localStorage key; code text is NEVER logged unless the learner ticks a second box; the learner can
   export or delete everything at any time. Nothing leaves the browser unless the learner exports a file
   or APP_CONFIG.telemetryEndpoint is set by the host (off by default). */
(function () {
  const KEY = 'pythink.pilot.v1';
  const MAX_EVENTS = 5000;
  let st = { on: false, shareCode: false, id: '', session: '', events: [], sent: 0 };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && typeof x === 'object') st = Object.assign(st, x); } catch (e) { /* ignore */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } };
  const cfg = () => (window.APP_CONFIG && window.APP_CONFIG.telemetryEndpoint) || null;

  function newId() {
    try { const a = new Uint8Array(8); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); }
    catch (e) { return String(Math.random()).slice(2, 18); }
  }
  const cleanSession = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);

  function flush() {
    const url = cfg();
    if (!url || !st.on || st.sent >= st.events.length) return;
    const batch = st.events.slice(st.sent);
    const body = JSON.stringify({ v: 1, learner: st.id, session: st.session, events: batch });
    try {
      fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true })
        .then((r) => { if (r.ok) { st.sent += batch.length; persist(); } }).catch(() => {});
    } catch (e) { /* ignore */ }
  }
  let flushTimer = null, seq = 0;

  const T = {
    status: () => ({ on: st.on, shareCode: st.shareCode, id: st.id, session: st.session, count: st.events.length }),
    optIn(session, shareCode) {
      if (!st.id) st.id = newId();
      st.on = true; st.session = cleanSession(session); st.shareCode = !!shareCode; persist();
    },
    setSession(s) { st.session = cleanSession(s); persist(); },
    setShareCode(b) { st.shareCode = !!b; persist(); },
    optOut() { st.on = false; persist(); },
    /** delete every event and the anonymous id */
    erase() { st = { on: false, shareCode: false, id: '', session: '', events: [], sent: 0 }; persist(); },
    log(type, data) {
      if (!st.on) return;
      const ts = Date.now();
      const e = Object.assign({ t: type, ts, id: ts.toString(36) + '-' + (seq++).toString(36) + Math.random().toString(36).slice(2, 5) }, data || {});
      if (e.code != null && !st.shareCode) delete e.code;
      st.events.push(e);
      if (st.events.length > MAX_EVENTS) { const cut = st.events.length - MAX_EVENTS; st.events.splice(0, cut); st.sent = Math.max(0, st.sent - cut); }
      persist();
      if (cfg()) { clearTimeout(flushTimer); flushTimer = setTimeout(flush, 5000); }
    },
    exportObject(meta) {
      return { v: 1, kind: 'pythink-pilot', learner: st.id, session: st.session, exportedAt: new Date().toISOString(), meta: meta || {}, events: st.events.slice() };
    },

    /* ------------------------------------------------------------ analysis (pure; used by the Insights page and tests)
       files: array of exportObject() results. meta: { ex: {id: {tests:[msg...]}} }.
       Returns per-exercise, per-prediction and per-recall statistics plus plain-language flags. */
    aggregate(files) {
      const ex = {}, pr = {}, rc = {};
      const learners = new Set(), sessions = new Set();
      const E = (id) => ex[id] || (ex[id] = { id, learners: new Set(), checks: 0, cleared: new Set(), firstTry: new Set(), attemptsToClear: [], hintUsers: new Set(), solUsers: new Set(), failIdx: {}, errTypes: {}, perL: {} });
      (files || []).forEach((f) => {
        if (!f || f.kind !== 'pythink-pilot' || !Array.isArray(f.events)) return;
        const L = String(f.learner || 'anon');
        learners.add(L); if (f.session) sessions.add(f.session);
        f.events.forEach((e) => {
          if (e.t === 'check' && e.ex) {
            const x = E(e.ex); x.learners.add(L); x.checks++;
            const p = x.perL[L] || (x.perL[L] = { n: 0, done: false });
            if (!p.done) {
              p.n++;
              if (e.pass) { p.done = true; x.cleared.add(L); x.attemptsToClear.push(p.n); if (p.n === 1) x.firstTry.add(L); }
            }
            (e.failed || []).forEach((i) => { x.failIdx[i] = (x.failIdx[i] || 0) + 1; });
            if (e.err) x.errTypes[e.err] = (x.errTypes[e.err] || 0) + 1;
          } else if (e.t === 'hint' && e.ex) { E(e.ex).learners.add(L); E(e.ex).hintUsers.add(L); }
          else if (e.t === 'solution' && e.ex) { E(e.ex).learners.add(L); E(e.ex).solUsers.add(L); }
          else if (e.t === 'pred' && e.id) { const p = pr[e.id] || (pr[e.id] = { id: e.id, n: 0, ok: 0, picks: {} }); p.n++; if (e.ok) p.ok++; p.picks[e.c] = (p.picks[e.c] || 0) + 1; }
          else if (e.t === 'recall' && e.id) { const r = rc[e.id] || (rc[e.id] = { id: e.id, n: 0, no: 0 }); r.n++; if (e.rate === 'no') r.no++; }
        });
      });
      const avg = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
      const exRows = Object.values(ex).map((x) => {
        const n = x.learners.size, flags = [];
        const clearRate = n ? x.cleared.size / n : 0;
        const hintRate = n ? x.hintUsers.size / n : 0, solRate = n ? x.solUsers.size / n : 0;
        const worst = Object.entries(x.failIdx).sort((a, b) => b[1] - a[1])[0];
        if (n >= 3) {
          if (clearRate < 0.4) flags.push('HARD: under 40% clear it. Is the prompt unclear, or the step too big?');
          if (solRate > 0.5) flags.push('SOLUTION PEEKED by over half. Hints may not be doing their job.');
          if (clearRate > 0.85 && x.firstTry.size / n > 0.8) flags.push('TOO EASY: over 80% pass first try. Consider a higher level or a sharper trap.');
          if (worst && x.checks >= 6 && worst[1] / x.checks > 0.5) flags.push('ONE TEST FAILS MOST (test #' + (Number(worst[0]) + 1) + '). Check it is fair and that a hint points at it.');
        }
        return { id: x.id, learners: n, checks: x.checks, clearRate, firstTryRate: n ? x.firstTry.size / n : 0, meanAttempts: avg(x.attemptsToClear), hintRate, solRate, worstTest: worst ? Number(worst[0]) : null, worstCount: worst ? worst[1] : 0, errTypes: x.errTypes, flags };
      });
      const prRows = Object.values(pr).map((p) => {
        const flags = [];
        if (p.n >= 5) {
          if (p.ok / p.n < 0.35) flags.push('MISLEADING? under 35% correct. Check the wording and the WHY.');
          if (p.ok / p.n > 0.95) flags.push('NOT DISCRIMINATING: nearly everyone is right.');
        }
        return { id: p.id, n: p.n, rate: p.n ? p.ok / p.n : 0, picks: p.picks, flags };
      });
      const rcRows = Object.values(rc).map((r) => ({ id: r.id, n: r.n, noRate: r.n ? r.no / r.n : 0, flags: r.n >= 5 && r.no / r.n > 0.5 ? ['OVER HALF SAY "NOT YET": the lesson may not teach this.'] : [] }));
      return { learners: learners.size, sessions: Array.from(sessions), ex: exRows, pred: prRows, recall: rcRows };
    },
  };
  window.Telemetry = T;
})();
