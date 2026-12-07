// Verifies dist/ is a coherent, deployable site. Usage: node tools/build.js && node tools/check-dist.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const dist = path.join(__dirname, '../dist');
const problems = [];
const bad = (m) => problems.push(m);
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.log('dist/index.html missing: run node tools/build.js'); process.exit(1); }
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// every local asset referenced by index.html exists and is fingerprinted
const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^(https?:|data:)/.test(u));
const version = JSON.parse(fs.readFileSync(path.join(dist, 'version.json'), 'utf8')).version;
for (const r of refs) {
  const [file, q] = r.split('?');
  if (!fs.existsSync(path.join(dist, file))) bad('referenced file missing: ' + file);
  if (/^(js|css)\//.test(file) && q !== 'v=' + version) bad('asset not fingerprinted with the current version: ' + r);
}
// no dev tooling or private docs in the site
for (const f of ['tools', 'DECISIONS.md', 'PLAN.md', 'CHECKLIST.md', 'ARCHITECTURE.md', 'node_modules', '.git']) if (fs.existsSync(path.join(dist, f))) bad('should not be deployed: ' + f);
// script order: config, harness, blocks must precede content, app last
const order = refs.filter(r => r.endsWith('.js') || r.includes('.js?')).map(r => r.split('?')[0]);
const pos = (n) => order.indexOf(n);
if (!(pos('js/config.js') < pos('js/runner.js') && pos('js/blocks.js') < pos('js/content/u1.js') && pos('js/levels.js') < pos('js/app.js') && order[order.length - 1] === 'js/app.js')) bad('script order wrong: ' + order.join(', '));
// every content file in js/content is loaded
for (const f of fs.readdirSync(path.join(dist, 'js/content'))) if (!order.includes('js/content/' + f)) bad('content file not loaded by index.html: ' + f);
// config sane and loadable
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dist, 'js/config.js'), 'utf8'), ctx);
const c = ctx.APP_CONFIG;
if (!c || !/\/$/.test(c.pyodideUrl)) bad('APP_CONFIG.pyodideUrl missing or lacks trailing slash');
if (c && c.pyodideUrl.startsWith('/')) for (const f of ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) if (!fs.existsSync(path.join(dist, c.pyodideUrl, f))) bad('self-hosted pyodide file missing: ' + c.pyodideUrl + f);
if (!c || !c.storageKey) bad('APP_CONFIG.storageKey missing');
// size budget (raw bytes of app code, excluding pyodide)
let total = 0; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'pyodide') walk(p); } else total += fs.statSync(p).size; } })(dist);
console.log('app payload (uncompressed):', (total / 1024).toFixed(0), 'KB | version', version);
if (total > 600 * 1024) bad('app payload exceeds 600 KB budget: consider lazy-loading units');
if (problems.length) { console.log(problems.length + ' PROBLEMS'); problems.forEach(p => console.log('  - ' + p)); process.exit(1); }
console.log('dist ok');
