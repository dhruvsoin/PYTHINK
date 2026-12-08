# DEPLOYMENT

## Scaling model
The app is static files. Learner code runs in the learner's browser (Pyodide in a Web Worker), so server CPU does not grow with users. Cost is bandwidth: about 314 KB of app files plus the Pyodide download (about 13 MB, cached by the browser). Any CDN-backed static host handles large audiences.

## Build
```
npm run build            # dist/, Pyodide from jsDelivr
npm run build:selfhost   # dist/ + vendored Pyodide (run tools/vendor-pyodide.js first if vendor/ is absent)
npm run check:dist       # file, hash and size-budget checks
```
Self-hosting removes the third-party CDN dependency (useful for schools or firewalled networks). The host must serve `.wasm` as `application/wasm`.

## Hosts
- **Docker/nginx:** `docker build -t pythink .` (add `--build-arg SELF_HOST=1` to self-host Pyodide), then `docker run -p 8080:8080 pythink`. Config in `deploy/`.
- **Netlify / Cloudflare Pages:** build command `npm run build`, publish `dist`. Headers come from `_headers` / `netlify.toml`.
- **Vercel:** `vercel.json` is included.
- **GitHub Pages:** manual workflow `.github/workflows/pages.yml`.

## Headers and CSP
Security headers are set; the Content-Security-Policy is **Report-Only**. It has not been tested in a browser, and an enforcing policy that blocks blob workers or WASM would break the app. Watch the console, fix, then enforce.

## Adding login and a database
Seams exist in `js/config.js` and `window.RawPy`:
1. `APP_CONFIG.beforeStart = async (RawPy) => { /* authenticate, fetch saved state */ RawPy.setState(saved); }`. Routing waits for it.
2. Set `storageKey` per user (e.g. `rawpy.v1.<userId>`) so accounts on one browser do not mix.
3. `APP_CONFIG.onStateChange = (state) => ...` fires on debounced saves; send state to the API.
4. Suggested API: `GET /api/progress` and `PUT /api/progress` with the state JSON `{done, code, pred, recall, play}`. Table: `progress(user_id, state jsonb, updated_at)`.
5. Conflicts: last write wins by `updated_at`; fine for one learner on a few devices. Merge `done` sets if you need more.
6. Server-side grading is not needed (tests run client-side); do not use client-side completion for certificates without re-verifying on a server.

## Known limits
No real-browser test yet; Docker/nginx configs unrun; CSP untested; the HTTP lesson uses canned responses; time zones use fixed offsets because the browser may lack a tz database.

## Pilot data
Opt-in telemetry is described in PILOT.md. By default nothing leaves the browser: learners export a file. To collect automatically, set `APP_CONFIG.telemetryEndpoint` to a URL that accepts `POST` with JSON `{v:1, learner, session, events:[{t, ts, ...}]}`; it is called only for learners who opted in. Event types: `check`, `hint`, `solution`, `pred`, `recall`. Add CORS for your site's origin, rate-limit the endpoint, and apply your consent and retention rules (see PILOT.md).

## The API (optional)
To enable accounts and server-side pilot collection, deploy `backend/` (Vercel guide: backend/VERCEL.md) with `PYTHINK_ENV=production`, a `SECRET_KEY`, a PostgreSQL `DATABASE_URL` and `CORS_ORIGINS` set to your site's origin, then set `apiUrl` in `js/config.js` before building. Put it behind HTTPS and a reverse proxy; add the API origin to the CSP `connect-src`. Tables are auto-created for dev; use migrations in production.
