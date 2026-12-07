// Downloads the Pyodide runtime files this app needs into vendor/pyodide/ so you can self-host them
// (no third-party CDN at runtime). Pinned version; sizes are checked; nothing is executed.
//   node tools/vendor-pyodide.js            then:   node tools/build.js --with-vendor
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const VERSION = '0.26.4';
const BASE = 'https://cdn.jsdelivr.net/pyodide/v' + VERSION + '/full/';
const FILES = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
const out = path.join(__dirname, '../vendor/pyodide');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const manifest = {};
  for (const f of FILES) {
    const res = await fetch(BASE + f);
    if (!res.ok) throw new Error(f + ': HTTP ' + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error(f + ' suspiciously small (' + buf.length + ' bytes)');
    fs.writeFileSync(path.join(out, f), buf);
    manifest[f] = { bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') };
    console.log('  ' + f.padEnd(22) + (buf.length / 1024 / 1024).toFixed(2) + ' MB');
  }
  fs.writeFileSync(path.join(out, 'MANIFEST.json'), JSON.stringify({ version: VERSION, source: BASE, files: manifest }, null, 2) + '\n');
  console.log('vendored Pyodide', VERSION, 'into vendor/pyodide/');
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
