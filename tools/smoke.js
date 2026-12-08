// Dev tool: executes app.js against a stub DOM and renders every page + lesson.
// Catches ReferenceErrors / TypeErrors in rendering code. It does NOT test real browser behaviour or Pyodide.
// Usage: node tools/smoke.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function stub(tag) {
  const e = {
    tag, children: [], style: {}, dataset: {}, className: '', _html: '', textContent: '', value: '', disabled: false,
    classList: { toggle() {}, add() {}, remove() {} },
    set innerHTML(v) { this._html = v; if (v === '') this.children = []; }, get innerHTML() { return this._html; },
    append(...k) { this.children.push(...k); }, appendChild(k) { this.children.push(k); return k; }, prepend(k) { this.children.unshift(k); },
    insertBefore(k) { this.children.push(k); return k; }, remove() {}, setAttribute() {}, addEventListener() {},
    querySelector() { return stub('q'); }, querySelectorAll() { return []; }, setSelectionRange() {}, setRangeText() {},
    scrollIntoView() {}, focus() {}, closest() { return stub('c'); },
  };
  return e;
}
const doc = { createElement: stub, querySelector: () => stub('q'), querySelectorAll: () => [], execCommand: () => true };
const store = {};
const win = {
  document: doc, location: { hash: '#/' }, addEventListener() {}, scrollTo() {}, console,
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  setInterval: () => 0, clearInterval() {}, setTimeout, clearTimeout,
};
win.window = win; win.self = win;
const ctx = vm.createContext(Object.assign(win, { Array, Object, JSON, Math, String, Number, Promise, Set, Map, RegExp, Error }));
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
['js/config.js', 'js/harness.js', 'js/blocks.js', 'js/levels.js', 'js/highlight.js', 'js/telemetry.js', 'js/account.js'].forEach(load);
fs.readdirSync(path.join(root, 'js/content')).sort().forEach(f => load('js/content/' + f));
load('js/reference.js');
// Runner stub (no worker in node)
vm.runInContext(`window.Runner = { status:'ready', onStatus(fn){ fn('ready'); }, boot(){}, run: async()=>({stdout:'',steps:[]}), trace: async()=>({stdout:'',steps:[]}), grade: async()=>({results:[]}) };`, ctx);

const routes = ['#/', '#/play', '#/ref', '#/gaps', '#/pilot', '#/insights', '#/account'];
const ids = vm.runInContext('LESSONS.map(l => l.id)', ctx);
ids.forEach(i => routes.push('#/lesson/' + i));
routes.push('#/lesson/does-not-exist');
// Hook: capture hashchange handler is not needed; app.js calls route() on load. We re-run by re-evaluating with each hash.
let failures = 0;
for (const r of routes) {
  win.location.hash = r;
  try { load('js/app.js'); }
  catch (e) { failures++; console.log('FAIL', r, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
// --- start-up gate + RawPy API (the seams for a future login/database layer)
(async () => {
  win.location.hash = '#/';
  let gateSawApi = false, synced = null;
  win.APP_CONFIG.beforeStart = (api) => new Promise((res) => setTimeout(() => { gateSawApi = typeof api.setState === 'function' && typeof api.getState === 'function'; res(); }, 10));
  win.APP_CONFIG.onStateChange = (st) => { synced = st; };
  load('js/app.js');
  await new Promise((r) => setTimeout(r, 50));
  if (!gateSawApi) { failures++; console.log('FAIL beforeStart did not receive the RawPy API'); }
  // setState replaces progress, persists it and re-renders without throwing
  win.RawPy.setState({ done: { 'values-time': true }, play: { code: 'x=1', stdin: '' } });
  const saved = JSON.parse(store[win.APP_CONFIG.storageKey] || 'null');
  if (!saved || !saved.done || !saved.done['values-time'] || !saved.recall) { failures++; console.log('FAIL setState did not persist a complete state', saved); }
  if (!win.RawPy.getState().done['values-time']) { failures++; console.log('FAIL getState does not reflect setState'); }
  // custom storage key (per-user progress) is honoured
  win.APP_CONFIG.storageKey = 'rawpy.v1.user42'; win.APP_CONFIG.beforeStart = null;
  load('js/app.js');
  win.RawPy.setState({ done: { 'dec-leap': true } });
  if (!store['rawpy.v1.user42']) { failures++; console.log('FAIL per-user storage key ignored'); }
  console.log('rendered', routes.length, 'routes + gate/API checks;', failures, 'failures');
  process.exit(failures ? 1 : 0);
})();
