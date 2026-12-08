<div align="center">

# PYTHINK

**Learn Python by thinking, not copying.**

Predict what code will do. Watch the machine run it. Learn *why* the language works that way.
Python runs in your browser: nothing to install, no account needed.

[![CI](https://github.com/dhruvsoin/PYTHINK/actions/workflows/ci.yml/badge.svg)](https://github.com/dhruvsoin/PYTHINK/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)

### [▶ Try it live](https://dhruvsoin.github.io/PYTHINK/)

</div>

---

## Why this exists

Most beginner courses show you *what to type*. You can copy the syntax and still not know why `b = a; b.append(3)` changes `a`. That wrong mental model, not the syntax, is what breaks people later. Every PYTHINK lesson runs the same loop:

```
 PREDICT  →  RUN  →  TRACE  →  WHY  →  PRACTISE  →  RECALL
 commit to    see the   watch the   the design    graded       explain it
 an answer    output    machine     reason        exercises    in your words
```

Wrong predictions aren't failures. They're saved on a **Gaps** page, so you can see exactly where your model of Python disagrees with the real one.

## Features

| | |
|---|---|
| **32 lessons, 8 units** | Values and names, loops, collections, functions, recursion, errors, files, regex, dates, HTTP, CSV, classes, generators, decorators, sorting, graphs, dynamic programming |
| **126 graded exercises** | Levels ★ to ★★★. Normal exercises, *FIX* tasks that start from broken code, and *SPEC* tasks written against doctest-style examples. Hints are always available; the solution unlocks after two checks or once all hints are used |
| **Step tracer** | Replays your code line by line: call stack, variables, and which names point at the *same object* (`#n` tags) |
| **Real Python in the browser** | [Pyodide](https://pyodide.org) (CPython as WebAssembly) in a Web Worker. Runaway code is killed after 8 seconds and the engine restarts |
| **Playground, reference, Gaps** | Free experiments, cheat cards, a "which library for which job" table, and your personal list of misconceptions |
| **Pilot mode** | Opt-in, anonymous activity logging for class sessions, and an instructor page (`/#/insights`) that flags exercises that are too hard, too easy or unfair |
| **Optional accounts** | A FastAPI backend for login and cross-device sync. The site works fully without it |

Design: brutalist. Thick borders, hard shadows, one acid-yellow accent.

## Quick start

```bash
git clone https://github.com/dhruvsoin/PYTHINK.git
cd PYTHINK
npm run serve          # or: python -m http.server 8000
# open http://localhost:8000
```

The first load downloads the Python engine (about 13 MB, then cached). Open `/#/selftest` to check the engine works in your browser; it should print `"timeout":true`.

## Architecture

A static single-page app. There is no framework, no bundler and no runtime dependency: classic `<script>` tags, hash routing (`#/lesson/...`), and lesson content written as plain JavaScript data.

```
 Browser tab                                       Web Worker
┌───────────────────────────────┐   code, tests   ┌────────────────────────────────┐
│ app.js   router, editor,      │ ──────────────► │ Pyodide (CPython → WebAssembly) │
│          trace viewer, pages  │                 │  harness.js (Python):           │
│ runner.js  worker + timeouts  │ ◄────────────── │   run · trace (sys.settrace) ·  │
│ content/*  the course (data)  │  JSON results   │   grade (tests as expressions)  │
└──────────────┬────────────────┘                 └────────────────────────────────┘
               │ progress in localStorage
               ▼   (optional) account.js ──► FastAPI backend ──► Postgres
```

How the pieces work:

- **Running code.** RUN sends your code to the worker. A Python *harness* captures output and errors. If the worker doesn't answer within the timeout (8 s run and trace, 15 s grade), it is terminated and rebooted, so an infinite loop can never freeze the page.
- **Tracing.** TRACE uses `sys.settrace` to record each line, the call stack and every variable, tagging objects with ids so you can *see* aliasing. Capped at 300 steps.
- **Grading.** Each exercise has tests written as Python expressions, evaluated in your namespace. They check behaviour, not exact text. Helpers include `out`, `src`, `runin`, `raises`, `script` and `doctests`.
- **Content.** Lessons are arrays of blocks (`B.p`, `B.why`, `B.pred`, `B.demo`, `B.ex`, `B.recall`...). Predictions are gated: you commit before the demo unlocks.
- **Progress.** One JSON object in `localStorage` (`done`, `code`, `pred`, `recall`, `play`). Pilot data is kept separately.
- **Extension points.** `js/config.js` exposes `apiUrl`, `beforeStart`, `onStateChange` and `telemetryEndpoint`, so login, sync and data collection plug in without touching lesson or grader code.

## Folder structure

```
PYTHINK/
├── index.html              Page shell and script load order
├── css/style.css           The whole design system
├── js/
│   ├── config.js           Settings and hooks (Pyodide URL, apiUrl, timeouts)
│   ├── harness.js          The Python side that runs inside the worker
│   ├── runner.js           Worker lifecycle, timeouts, call API
│   ├── app.js              Router, editor, trace viewer, lesson renderer, all pages
│   ├── blocks.js           Lesson block helpers and unit names
│   ├── content/u1..u8.js   The course, one file per unit
│   ├── levels.js           Difficulty (1-3) for every exercise
│   ├── reference.js        Cheat cards and the library table
│   ├── highlight.js        Tiny Python syntax highlighter
│   ├── telemetry.js        Opt-in pilot events and analysis
│   └── account.js          Optional login and progress sync
├── backend/                FastAPI service: app/ (code), api/ (Vercel entry), tests/
├── tools/                  Lint, tests, exercise validator, build, deploy checks
├── deploy/, Dockerfile     Optional self-hosting with nginx
├── _headers                Security headers for Netlify / Cloudflare-style hosts
└── .github/workflows/      ci.yml (tests) and pages.yml (deploy)
```

## Testing

```bash
npm test                              # everything below, in order
cd backend && python -m pytest -q     # API tests
```

| Check | What it guarantees |
|---|---|
| `lint` | Unique ids, every exercise has a level and hints, balanced HTML, every lesson has WHY / prediction / exercise / recall |
| `validate` | **Every reference solution passes and every starter fails**, run through the real grader, so a broken or pre-solved exercise can't ship |
| `harness-test` | The Python side: tracing, object ids, step cap, input handling, grading helpers |
| `telemetry-test`, `account-test` | Consent rules, analysis flags, sync and conflict merging |
| `smoke` | Every page renders against a stub DOM |

CI runs the lot on Python 3.11 and 3.12, plus the backend tests.

## Adding an exercise

Inside a lesson in `js/content/`:

```js
B.ex({
  id: 'lists-ends',                          // unique across the course
  title: 'First and last',
  prompt: R`Write <code>ends(xs)</code> returning the first and last items as a tuple.`,
  starter: 'def ends(xs):\n    pass\n',
  tests: [['ends([1,2,3]) == (1, 3)', 'ends([1,2,3]) is (1, 3)'],   // [python expression, message]
          ['ends([7]) == (7, 7)', 'a one-item list']],
  hints: ['Indexes start at 0.', 'The last item is xs[-1].'],
  sol: 'def ends(xs):\n    return xs[0], xs[-1]\n',
})
```

Add `'lists-ends': 1` to `js/levels.js`, then run `npm test`.

## Pilot sessions

Give learners a session code. They open **PILOT**, join, work normally, and export a file. You load the files at `/#/insights` and get a list of items worth fixing (clear rate under 40%, most people peeking at the solution, one test failing most, predictions almost everyone gets right or wrong). Flags need at least 3 learners per item.

Recorded: exercise checks (pass/fail, failing test numbers, error type), hint and solution use, prediction answers, recall ratings. **Not** recorded: names, emails, IP addresses, or learner code (unless they tick a separate box). Learners can pause or delete everything at any time. With under-18s or an institution, get the consent it requires.

## Optional backend

`backend/` adds accounts, progress sync, event collection and instructor exports. It is off until the site is built with its address: `node tools/build.js --api-url https://your-api`, or set the `API_URL` repository variable used by the Pages workflow.

| Endpoint | Who | What |
|---|---|---|
| `POST /api/auth/register`, `/login` | anyone | Signed token. scrypt-hashed passwords, rate-limited logins |
| `GET`/`PUT /api/progress` | signed in | Progress with a version. A stale write gets 409 and the browser merges instead of overwriting |
| `POST /api/events` | anyone | Opt-in events; anonymous, idempotent, size-limited, never linked to accounts |
| `POST`/`GET /api/sessions`, `GET /api/sessions/{code}/export` | instructor | Session codes and per-learner exports in the Insights format |

Run it: `cd backend && pip install -r requirements-dev.txt && SECRET_KEY=change-me uvicorn asgi:app --port 8765` (docs at `/docs`).

Settings (environment variables): `SECRET_KEY`, `DATABASE_URL` (SQLite by default, `postgres://...` in production), `CORS_ORIGINS` (your site's origin), `INSTRUCTOR_EMAILS`, `PYTHINK_ENV=production`.

## Deploying

- **Site:** static files. The live site uses GitHub Pages: run the *Deploy to GitHub Pages* workflow from the Actions tab. Any static host works with `npm run build` and the `dist/` folder. `npm run build:selfhost` bundles the Python engine so no CDN is needed, and the Dockerfile serves it with nginx.
- **API on Vercel:** import the repo with **Root Directory** `backend`, add the environment variables above (with a Postgres `DATABASE_URL` from Neon or Supabase, since serverless has no disk), deploy, then set the repo variable `API_URL` and re-run the Pages workflow.
- **Cost model:** learner code runs in the learner's browser, so server load doesn't grow with users. Only bandwidth does (about 350 KB of app plus the cached engine).

## Status and known limits

A working prototype with verified content. Every exercise is tested and the engine runs in a real browser, but it hasn't been through a full classroom pilot. Known gaps: no password reset, email verification or database migrations; the content security policy is report-only; the Docker setup has not been run; the HTTP lesson uses canned responses and time zones use fixed offsets, because the browser sandbox can't make arbitrary requests or guarantee a time-zone database.

## Contributing

Issues and ideas are welcome, especially from teachers and from beginners who got stuck on a lesson. `npm test` must pass.

## License

[MIT](LICENSE). The Python engine (Pyodide) is loaded at runtime under its own licence (MPL-2.0).
