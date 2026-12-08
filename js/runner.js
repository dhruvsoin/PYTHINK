/* Runner: owns a Web Worker that hosts Pyodide. Main thread never runs user code,
   so an infinite loop can be killed by terminating the worker. */
(function () {
  const CFG = window.APP_CONFIG || {};
  const PYODIDE_URL = CFG.pyodideUrl || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const T = Object.assign({ run: 8000, trace: 8000, grade: 15000 }, CFG.timeouts || {});

  // Worker source is a string -> Blob URL, so the app also works when opened from file://
  const WORKER_SRC = `
    let py = null, readyResolve, readyReject;
    const ready = new Promise((a, b) => { readyResolve = a; readyReject = b; });
    self.onmessage = async (e) => {
      const m = e.data;
      if (m.type === 'init') {
        try {
          importScripts(m.url + 'pyodide.js');
          py = await loadPyodide({ indexURL: m.url });
          py.runPython(m.harness);
          readyResolve(); self.postMessage({ type: 'ready' });
        } catch (err) { readyReject(err); self.postMessage({ type: 'initfail', error: String(err) }); }
        return;
      }
      try {
        await ready;
        py.globals.set('_args', JSON.stringify(m.args));
        const r = py.runPython('_dispatch(_args)');
        self.postMessage({ type: 'result', id: m.id, data: r });
      } catch (err) { self.postMessage({ type: 'fail', id: m.id, error: String(err) }); }
    };`;

  const Runner = {
    status: 'loading',            // loading | ready | error
    listeners: [],
    worker: null,
    pending: new Map(),
    nextId: 1,
    readyPromise: null,

    onStatus(fn) { this.listeners.push(fn); fn(this.status); },
    setStatus(s, detail) { this.status = s; this.listeners.forEach(f => f(s, detail)); },

    boot() {
      this.setStatus('loading');
      const blob = new Blob([WORKER_SRC], { type: 'application/javascript' });
      this.worker = new Worker(URL.createObjectURL(blob));
      this.readyPromise = new Promise((resolve, reject) => {
        this.worker.onmessage = (e) => {
          const m = e.data;
          if (m.type === 'ready') { this.setStatus('ready'); resolve(); }
          else if (m.type === 'initfail') { this.setStatus('error', m.error); reject(new Error(m.error)); }
          else if (m.type === 'result' || m.type === 'fail') {
            const p = this.pending.get(m.id);
            if (!p) return;
            this.pending.delete(m.id);
            clearTimeout(p.timer);
            if (m.type === 'result') p.resolve(JSON.parse(m.data));
            else p.reject(new Error(m.error));
          }
        };
        this.worker.onerror = (e) => { this.setStatus('error', e.message); reject(new Error(e.message)); };
      });
      this.readyPromise.catch(() => {});
      this.worker.postMessage({ type: 'init', url: PYODIDE_URL, harness: window.HARNESS_PY });
    },

    killAndReboot() {
      try { this.worker.terminate(); } catch (e) {}
      this.pending.forEach(p => { clearTimeout(p.timer); p.reject(new Error('cancelled')); });
      this.pending.clear();
      this.boot();
    },

    /** op: 'run' | 'trace' | 'grade'. Resolves with parsed result; {timeout:true} if killed. */
    async call(args, timeoutMs = 8000) {
      try { await this.readyPromise; }
      catch (e) { return { error: { type: 'EngineError', msg: 'Python engine failed to load. Check your internet connection (Pyodide is fetched from a CDN) and reload.', line: null, tb: '' }, stdout: '', steps: [], results: [] }; }
      return new Promise((resolve) => {
        const id = this.nextId++;
        const timer = setTimeout(() => {
          this.pending.delete(id); // so killAndReboot does not 'cancel' this call before we report the timeout
          this.killAndReboot();
          resolve({ timeout: true, stdout: '', steps: [], results: [],
            error: { type: 'Timeout', msg: 'Your code did not finish within ' + (timeoutMs / 1000) + ' seconds. Most likely an infinite loop: what makes the loop condition become false?', line: null, tb: '' } });
        }, timeoutMs);
        this.pending.set(id, {
          timer,
          resolve,
          reject: (err) => resolve({ error: { type: 'InternalError', msg: String(err.message || err), line: null, tb: '' }, stdout: '', steps: [], results: [] }),
        });
        this.worker.postMessage({ type: 'call', id, args });
      });
    },

    run(code, stdin) { return this.call({ op: 'run', code, stdin: stdin || [] }, T.run); },
    trace(code, stdin) { return this.call({ op: 'trace', code, stdin: stdin || [] }, T.trace); },
    grade(code, tests, stdin) { return this.call({ op: 'grade', code, tests, stdin: stdin || [] }, T.grade); },
  };

  window.Runner = Runner;
})();
