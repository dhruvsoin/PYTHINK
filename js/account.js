/* PYTHINK — optional accounts and progress sync. Does nothing unless APP_CONFIG.apiUrl is set.
   Plugs into the existing seams: beforeStart (load), onStateChange (save), telemetryEndpoint (events).
   Conflict rule: the server version number decides. A stale write gets 409 + the server state, and the
   two states are MERGED (never silently overwritten). */
(function () {
  const cfg = window.APP_CONFIG || (window.APP_CONFIG = {});
  const TOKEN_KEY = 'pythink.token', USER_KEY = 'pythink.user';
  const empty = () => ({ done: {}, code: {}, pred: {}, recall: {}, play: { code: '', stdin: '' } });
  const isBlank = (s) => !s || (!Object.keys(s.done || {}).length && !Object.keys(s.code || {}).length && !Object.keys(s.pred || {}).length && !Object.keys(s.recall || {}).length);

  /** Pure. Union of both states; where both have a value, `preferred` wins (default: server). */
  function mergeState(local, server, preferred) {
    const a = Object.assign(empty(), local || {}), b = Object.assign(empty(), server || {});
    const first = preferred === 'local' ? a : b, second = preferred === 'local' ? b : a;
    const out = empty();
    ['done', 'code', 'pred', 'recall'].forEach((k) => { out[k] = Object.assign({}, second[k], first[k]); });
    // a cleared exercise stays cleared on either device
    Object.keys(a.done || {}).concat(Object.keys(b.done || {})).forEach((id) => { if (a.done[id] || b.done[id]) out.done[id] = true; });
    out.play = (first.play && first.play.code) ? first.play : second.play || empty().play;
    return out;
  }

  const A = {
    enabled: !!cfg.apiUrl, mergeState, isBlank,
    token: () => { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } },
    user: () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { return null; } },
    version: 0, status: 'idle', listeners: [],
    onStatus(fn) { A.listeners.push(fn); },
    setStatus(s) { A.status = s; A.listeners.forEach((f) => f(s)); },
    async api(path, opts) {
      opts = opts || {};
      const headers = Object.assign({ 'content-type': 'application/json' }, opts.headers || {});
      const t = A.token(); if (t) headers.authorization = 'Bearer ' + t;
      const r = await fetch(cfg.apiUrl.replace(/\/$/, '') + path, Object.assign({}, opts, { headers }));
      let body = null; try { body = await r.json(); } catch (e) { /* no body */ }
      return { ok: r.ok, status: r.status, body };
    },
    async auth(kind, email, password) {
      const r = await A.api('/api/auth/' + kind, { method: 'POST', body: JSON.stringify({ email, password }) });
      if (!r.ok) throw new Error(typeof (r.body && r.body.detail) === 'string' ? r.body.detail : 'Could not ' + kind + ' (check email and an 8+ character password).');
      localStorage.setItem(TOKEN_KEY, r.body.token);
      localStorage.setItem(USER_KEY, JSON.stringify({ email, role: r.body.role }));
      A.version = 0;
      return r.body;
    },
    logout() { try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) { /* ignore */ } A.version = 0; A.setStatus('idle'); },
    /** Load from the server, merge with this browser, and push if the merge has something the server lacks. */
    async pull(RawPy) {
      if (!A.token()) return;
      A.setStatus('syncing');
      const r = await A.api('/api/progress');
      if (r.status === 401) { A.logout(); return; }
      if (!r.ok) { A.setStatus('error'); return; }
      A.version = r.body.version;
      const local = RawPy.getState();
      const merged = isBlank(r.body.state) ? local : isBlank(local) ? r.body.state : mergeState(local, r.body.state, 'server');
      RawPy.setState(merged);
      if (JSON.stringify(merged) !== JSON.stringify(r.body.state)) await A.push(merged, RawPy);
      else A.setStatus('synced');
    },
    async push(state, RawPy) {
      if (!A.token()) return;
      A.setStatus('syncing');
      const r = await A.api('/api/progress', { method: 'PUT', body: JSON.stringify({ state, base_version: A.version }) });
      if (r.ok) { A.version = r.body.version; A.setStatus('synced'); return; }
      if (r.status === 409 && r.body && r.body.detail && r.body.detail.state) {
        A.version = r.body.detail.version;
        const merged = mergeState(state, r.body.detail.state, 'local');
        if (RawPy) RawPy.setState(merged);
        const r2 = await A.api('/api/progress', { method: 'PUT', body: JSON.stringify({ state: merged, base_version: A.version }) });
        if (r2.ok) { A.version = r2.body.version; A.setStatus('synced'); return; }
      }
      if (r.status === 401) { A.logout(); return; }
      A.setStatus('error');
    },
  };
  window.Account = A;

  if (A.enabled) {
    if (!cfg.telemetryEndpoint) cfg.telemetryEndpoint = cfg.apiUrl.replace(/\/$/, '') + '/api/events';
    const prevBefore = cfg.beforeStart, prevChange = cfg.onStateChange;
    cfg.beforeStart = async (RawPy) => { if (prevBefore) await prevBefore(RawPy); try { await A.pull(RawPy); } catch (e) { A.setStatus('error'); } };
    cfg.onStateChange = (state) => { if (prevChange) prevChange(state); if (A.token()) A.push(state, window.RawPy).catch(() => A.setStatus('error')); };
  }
})();
