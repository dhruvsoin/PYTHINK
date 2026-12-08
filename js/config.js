/* Deployment configuration. Edit this file (or let tools/build.js rewrite it) per environment.
   Nothing else in the code base needs to change to move between environments. */
window.APP_CONFIG = {
  // Where the Python engine (Pyodide) is loaded from. Must end with "/".
  // Default: public CDN. Self-hosted: "/pyodide/" (see docs/DEPLOYMENT.md and tools/vendor-pyodide.js).
  pyodideUrl: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',

  // localStorage key for learner progress. When login is added, make this per-user,
  // e.g. 'rawpy.v1.' + userId, so two people on one browser do not share progress.
  storageKey: 'rawpy.v1',

  // Milliseconds before learner code is killed (infinite-loop protection).
  timeouts: { run: 8000, trace: 8000, grade: 15000 },

  // ---- Seams for the future backend (login + database). Unused today. ----
  // Called once before the first page renders. Return a Promise to delay start-up, e.g. to
  // authenticate and call RawPy.setState(savedProgress) with data fetched from your API.
  beforeStart: null,   // function (RawPy) { return Promise }
  // Called (debounced ~1.5 s) with the whole progress object after every change. POST it to your API.
  onStateChange: null, // function (state) { ... }
  // Base URL of the PYTHINK API (e.g. 'https://api.example.com'). null = no accounts, everything stays in this browser.
  apiUrl: null,
  telemetryEndpoint: null, // optional URL; if set, opted-in learners POST pilot events here (JSON). Off by default.
};
