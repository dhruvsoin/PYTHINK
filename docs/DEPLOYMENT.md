# Deployment

## How it scales
The site is static files. Learner code runs in the learner's browser (Pyodide in a Web Worker), so server CPU does not grow with the number of learners. The cost is bandwidth: about 350 KB of app files plus the Python engine (about 13 MB, cached by the browser). Any CDN-backed static host copes with large audiences.

## Build
```
npm run build            # dist/, Python engine from jsDelivr
npm run build:selfhost   # dist/ + a bundled copy of the engine (run `node tools/vendor-pyodide.js` first)
npm run check:dist       # verifies files, hashes and the size budget
node tools/build.js --api-url https://your-api   # turns on accounts (see below)
```
Self-hosting removes the third-party CDN dependency (useful for schools or firewalled networks). The host must serve `.wasm` as `application/wasm`.

## Where to host the site
- **GitHub Pages (current):** the manual workflow `.github/workflows/pages.yml` builds and deploys. Run it from the Actions tab after changes. The repo variable `API_URL` (optional) is passed to the build.
- **Any static host (Netlify, Cloudflare Pages, Vercel):** build command `npm run build`, publish directory `dist`. `_headers` is picked up by Netlify and Cloudflare.
- **Docker/nginx:** `docker build -t pythink .` (add `--build-arg SELF_HOST=1` to bundle the engine), then `docker run -p 8080:8080 pythink`. Config lives in `deploy/`. This path has not been run yet.

## Headers and CSP
Security headers are set. The Content-Security-Policy is **report-only** and untested in a browser: an enforcing policy that blocks blob workers or WebAssembly would break the app. Watch the console, fix, then enforce. If you enable accounts, add the API origin to `connect-src`.

## Accounts, sync and automatic pilot collection (optional)
Off by default. The site works fully without it. To enable:
1. Deploy the API: [BACKEND.md](BACKEND.md), with the Vercel walkthrough in [VERCEL.md](VERCEL.md).
2. Build the site with the API URL (`--api-url`, the `PYTHINK_API_URL` env var, or the `API_URL` repo variable for the Pages workflow). A LOGIN link appears.

The browser side plugs into three hooks in `js/config.js`: `beforeStart` (load and merge saved progress), `onStateChange` (save it) and `telemetryEndpoint` (deliver opted-in pilot events). On a conflicting write the client merges, so no cleared exercise is lost. Do not treat client-side completion as proof for certificates without re-verifying on a server.

## Known limits
Not tested in a real browser beyond the engine self-test; Docker/nginx unrun; CSP report-only; the HTTP lesson uses canned responses; time zones use fixed offsets because the browser may lack a tz database; the API has no migrations, password reset or email verification yet.
