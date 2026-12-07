// Structural lint for lesson content. Catches mistakes the executable validator cannot:
// duplicate ids (progress is keyed by id!), bad prediction answers, missing levels/hints, unbalanced HTML tags,
// dangling "lesson N" references. Usage: node tools/lint.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
const load = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
['js/harness.js', 'js/blocks.js', 'js/levels.js', 'js/reference.js'].forEach(load);
fs.readdirSync(path.join(root, 'js/content')).sort().forEach(f => load('js/content/' + f));

const errors = [], infos = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
const L = ctx.LESSONS, N = L.length;
const ids = new Map();
const claim = (id, where) => { if (!id) return err(where, 'missing id'); if (ids.has(id)) err(where, 'duplicate id "' + id + '" (also ' + ids.get(id) + ')'); ids.set(id, where); };

function balanced(html, where) {
  if (typeof html !== 'string') return;
  for (const t of ['b', 'i', 'code', 'p', 'div', 'span']) {
    const open = (html.match(new RegExp('<' + t + '(\\s[^>]*)?>', 'g')) || []).length;
    const close = (html.match(new RegExp('</' + t + '>', 'g')) || []).length;
    if (open !== close) err(where, 'unbalanced <' + t + '> (' + open + ' open / ' + close + ' close)');
  }
}
function refs(html, lessonN, where) {
  if (typeof html !== 'string') return;
  for (const m of html.matchAll(/lessons? (\d+)/gi)) {
    const n = +m[1];
    if (n < 1 || n > N) err(where, 'references nonexistent lesson ' + n);
    else infos.push('lesson ' + lessonN + ' -> lesson ' + n + ' (' + L[n - 1].title + ')');
  }
}

L.forEach((l, i) => {
  const w = 'lesson ' + (i + 1) + ' [' + l.id + ']';
  claim('lesson:' + l.id, w);
  if (!ctx.UNITS[l.unit]) err(w, 'unknown unit ' + l.unit);
  if (!l.title || !l.q) err(w, 'missing title or question');
  if (!l.blocks.some(b => b.t === 'ex')) err(w, 'no exercises');
  if (!l.blocks.some(b => b.t === 'recall')) err(w, 'no recall cards');
  if (!l.blocks.some(b => b.t === 'pred')) err(w, 'no predictions');
  if (!l.blocks.some(b => b.t === 'why')) err(w, 'no WHY block (the point of this course)');
  for (const b of l.blocks) {
    const bw = w + ' / ' + (b.id || b.t);
    for (const k of ['html', 'prompt', 'why', 'a', 'q']) { balanced(b[k], bw + '.' + k); refs(b[k], i + 1, bw + '.' + k); }
    if (b.t === 'pred') {
      claim('pred:' + b.id, bw);
      if (!Array.isArray(b.opts) || b.opts.length < 2) err(bw, 'needs >= 2 options');
      else if (!Number.isInteger(b.ans) || b.ans < 0 || b.ans >= b.opts.length) err(bw, 'answer index out of range');
      else if (new Set(b.opts).size !== b.opts.length) err(bw, 'duplicate options');
      if (!b.why) err(bw, 'missing explanation');
    } else if (b.t === 'ex') {
      claim('ex:' + b.id, bw);
      if (!b.starter || !b.sol || !b.prompt) err(bw, 'missing starter/solution/prompt');
      if (!Array.isArray(b.tests) || !b.tests.length) err(bw, 'no tests');
      else b.tests.forEach((t, k) => { if (!Array.isArray(t) || typeof t[0] !== 'string' || typeof t[1] !== 'string' || !t[0].trim() || !t[1].trim()) err(bw, 'test ' + k + ' malformed'); });
      if (!Array.isArray(b.hints) || !b.hints.length) err(bw, 'needs at least one hint');
      else b.hints.forEach((h, k) => { balanced(h, bw + '.hint' + k); refs(h, i + 1, bw + '.hint' + k); });
      const lv = ctx.LEVELS[b.id];
      if (![1, 2, 3].includes(lv)) err(bw, 'no difficulty level in js/levels.js');
    } else if (b.t === 'recall') {
      claim('recall:' + b.id, bw);
      if (!b.q || !b.a) err(bw, 'missing question/answer');
    } else if (b.t === 'demo') {
      if (!b.code || !b.code.trim()) err(bw, 'empty demo');
    } else if (!['h', 'p', 'why', 'trap', 'note'].includes(b.t)) err(bw, 'unknown block type ' + b.t);
  }
});
const exIds = new Set(L.flatMap(l => l.blocks.filter(b => b.t === 'ex').map(b => b.id)));
for (const k of Object.keys(ctx.LEVELS)) if (!exIds.has(k)) err('js/levels.js', 'level for unknown exercise "' + k + '"');
if (ctx.REF.cheats.length < 1 || ctx.REF.atlas.some(r => r.length !== 3 || r.some(x => !x))) err('js/reference.js', 'malformed reference data');
for (const u of Object.keys(ctx.UNITS)) if (!L.some(l => l.unit == u)) err('UNITS', 'unit ' + u + ' has no lessons');
// units must be contiguous in lesson order, or lesson numbers become confusing
let last = 0; L.forEach((l, i) => { if (l.unit < last) err('lesson ' + (i + 1), 'unit order goes backwards'); last = l.unit; });

console.log('lessons:', N, '| exercises:', exIds.size, '| unique ids:', ids.size);
if (process.argv.includes('--refs')) [...new Set(infos)].forEach(x => console.log('  ' + x));
if (errors.length) { console.log(errors.length + ' LINT ERRORS'); errors.forEach(e => console.log('  - ' + e)); process.exit(1); }
console.log('lint ok');
