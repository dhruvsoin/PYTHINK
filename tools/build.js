// Zero-dependency production build: copies the site into dist/, fingerprints asset URLs for cache-busting,
// optionally points the app at a self-hosted Pyodide, and writes version.json.
//
//   node tools/build.js                          -> dist/ using the public CDN for Pyodide
//   node tools/build.js --pyodide-url /pyodide/  -> dist/ expecting Pyodide at /pyodide/ (see vendor-pyodide.js)
//   node tools/build.js --api-url https://api.example.com  (or env PYTHINK_API_URL) -> turns on accounts
//   node tools/build.js --with-vendor            -> also copies vendor/pyodide into dist/pyodide (implies --pyodide-url /pyodide/)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const argv = process.argv.slice(2);
const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };
const withVendor = argv.includes('--with-vendor');
const apiUrl = opt('--api-url') || process.env.PYTHINK_API_URL || null;
let pyodideUrl = opt('--pyodide-url') || (withVendor ? '/pyodide/' : null);

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const f of ['index.html', 'robots.txt', '_headers']) if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(dist, f));
copyDir(path.join(root, 'css'), path.join(dist, 'css'));
copyDir(path.join(root, 'js'), path.join(dist, 'js'));

if (pyodideUrl) {
  if (!pyodideUrl.endsWith('/')) pyodideUrl += '/';
  const cfgPath = path.join(dist, 'js/config.js');
  const cfg = fs.readFileSync(cfgPath, 'utf8');
  const re = /pyodideUrl:\s*'[^']*'/;
  if (!re.test(cfg)) throw new Error('could not find pyodideUrl in js/config.js');
  fs.writeFileSync(cfgPath, cfg.replace(re, "pyodideUrl: '" + pyodideUrl + "'"));
}
if (apiUrl) {
  if (!/^https?:\/\/[^\s'"]+$/.test(apiUrl)) throw new Error('--api-url must look like https://host (got ' + apiUrl + ')');
  const cfgPath = path.join(dist, 'js/config.js');
  const cfg = fs.readFileSync(cfgPath, 'utf8');
  const re = /apiUrl:\s*null/;
  if (!re.test(cfg)) throw new Error('could not find apiUrl: null in js/config.js');
  fs.writeFileSync(cfgPath, cfg.replace(re, "apiUrl: '" + apiUrl.replace(/\/$/, '') + "'"));
}
if (withVendor) {
  const v = path.join(root, 'vendor/pyodide');
  if (!fs.existsSync(v)) throw new Error('vendor/pyodide missing: run `node tools/vendor-pyodide.js` first');
  copyDir(v, path.join(dist, 'pyodide'));
}

// content hash over every asset (after config rewrite) -> version + cache-busting query string
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (p !== path.join(dist, 'pyodide')) walk(p); } else files.push(p); } })(dist);
files.sort();
const h = crypto.createHash('sha256');
for (const f of files) { h.update(path.relative(dist, f)); h.update(fs.readFileSync(f)); }
const version = h.digest('hex').slice(0, 10);

const idx = path.join(dist, 'index.html');
let html = fs.readFileSync(idx, 'utf8');
let n = 0;
html = html.replace(/(src|href)="((?:js|css)\/[^"?]+)"/g, (m, attr, url) => { n++; return attr + '="' + url + '?v=' + version + '"'; });
fs.writeFileSync(idx, html);
fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify({ version, built: new Date().toISOString(), pyodideUrl: pyodideUrl || 'cdn' }, null, 2) + '\n');
console.log('built dist/  version', version, '| fingerprinted', n, 'asset URLs |', files.length, 'files |', pyodideUrl ? 'pyodide at ' + pyodideUrl : 'pyodide from CDN');
