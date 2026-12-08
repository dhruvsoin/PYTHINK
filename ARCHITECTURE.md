# ARCHITECTURE

How PYTHINK is built, from the actual files. Reasons are marked **[CLAUDE]** (chosen by Claude under the user's delegation) or **[INFERRED]** (reconstructed from the code). The user chose only the product goal and the brutalist theme.

## 1. Pattern in one paragraph

A **static, client-only single-page application**. There is no server, database or API of our own. The browser loads plain HTML/CSS/JS, renders lessons from JavaScript data, and runs learners' Python in a **WebAssembly CPython (Pyodide) inside a Web Worker**. A Python-side "harness" provides running, step tracing and grading. Progress lives in `localStorage`.

```
┌────────────────────────── Browser tab ──────────────────────────┐
│  index.html ── loads ──► js/*.js, css/style.css                  │
│                                                                  │
│  MAIN THREAD                                                     │
│  ┌───────────┐  render   ┌───────────────────────────────────┐   │
│  │ app.js    │──────────►│ DOM: pages, cells, trace viewer   │   │
│  │ router    │           └───────────────────────────────────┘   │
│  │ Store ────┼──► localStorage (key "rawpy.v1")                  │
│  │ Editor    │                                                   │
│  └─────┬─────┘      reads LESSONS / UNITS / REF (plain data)     │
│        │ Runner.run / trace / grade  (Promise, with timeout)     │
│  ┌─────▼─────┐   postMessage (JSON)                              │
│  │ runner.js │◄──────────────────────┐                           │
│  └─────┬─────┘                       │                           │
│        │                       WEB WORKER (Blob URL)             │
│        └───────────────────►  ┌──────────────────────────────┐   │
│                               │ Pyodide 0.26.4 (CPython/WASM) │   │
│                               │  harness.py  →  _dispatch()   │   │
│                               │   run │ trace │ grade         │   │
│                               └──────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
          ▲ Pyodide files fetched once from cdn.jsdelivr.net
```

## 2. Technology stack

| Layer | Technology | Where | Why |
|---|---|---|---|
| Markup | HTML5, a single `index.html` | `index.html` | One shell; pages are built in JS. |
| Style | Hand-written CSS with custom properties | `css/style.css` | No build step; the brutalist system is small enough to hand-write. |
| Logic | Vanilla JavaScript (classic scripts, no modules) | `js/*.js` | **[CLAUDE]** Works when opened from `file://`, needs no tooling. |
| Python runtime | **Pyodide v0.26.4** (CPython compiled to WebAssembly) | CDN `cdn.jsdelivr.net/pyodide/v0.26.4/full/` | **[CLAUDE]** Real CPython semantics matter for a "why Python behaves so" course. Pinned for stability. |
| Concurrency | Web Worker created from a Blob URL | `js/runner.js` | **[CLAUDE]** Lets the app kill infinite loops. |
| Tracing | Python `sys.settrace` | `js/harness.js` | **[CLAUDE]** Uses the real interpreter, so it can't disagree with real behaviour. |
| Persistence | `localStorage` (key `rawpy.v1`) | `js/app.js` `Store` | **[CLAUDE]** No server needed. |
| Fonts | System font stacks only | `css/style.css` | No downloads; fits the raw look. |
| Dev tools | Node.js + local Python | `tools/validate.js`, `tools/smoke.js` | Offline content validation. Not shipped to learners. |

**Not used (and why it matters to the question):**
- **Frameworks** (React, Vue, …): none. **[CLAUDE]** to avoid a build step.
- **Backend / server code**: none.
- **Database**: none. Only browser `localStorage`.
- **Our own APIs**: none. The only network call is fetching Pyodide from a CDN.
- **Authentication / accounts**: none.
- **Third-party integrations**: only the Pyodide CDN. Reference links to GitHub are plain `<a>` links.
- **Package manager / bundler / transpiler**: none (`package.json` does not exist).

## 3. Folder structure

```
Python Plan/
├── index.html            Shell: top bar, <main id="app">, footer, script tags (load order matters)
├── css/
│   └── style.css         Whole design system (brutalist)
├── js/
│   ├── config.js         window.APP_CONFIG: Pyodide URL, storage key, timeouts, beforeStart / onStateChange hooks
│   ├── highlight.js      window.hlPy: tiny regex Python highlighter (editor overlay, snippets, solutions, cards)
│   ├── levels.js         window.LEVELS: exercise id -> difficulty 1..3 (lint requires one per exercise)
│   ├── harness.js        window.HARNESS_PY: the Python source run inside Pyodide
│   ├── blocks.js         window.LESSONS, window.UNITS, window.R (String.raw), window.B (block helpers)
│   ├── content/
│   │   ├── u1.js         Unit 1 THE MACHINE: values, names, strings, decisions
│   │   ├── u2.js         Unit 2 REPETITION: while, for, patterns
│   │   ├── u3.js         Unit 3 COLLECTIONS: lists, dicts, sets/tuples, comprehensions
│   │   ├── u4.js         Unit 4 FUNCTIONS: functions, functions as values, recursion
│   │   ├── u5.js         Unit 5 REALITY: errors, files/JSON/stdlib
│   │   ├── u5b.js        Unit 5 continued: regex, datetime, modules/environments, HTTP/JSON APIs, tables/CSV/stats
│   │   ├── u6.js         Unit 6 STRUCTURE: classes, cost of code, capstone
│   │   ├── u7.js         Unit 7 LEVEL UP: args, generators, decorators, inheritance, specs/doctests
│   │   └── u8.js         Unit 8 ALGORITHMS: sorting, graphs, dynamic programming
│   ├── reference.js      window.REF: cheat-sheet cards and the "which tool" table
│   ├── runner.js         window.Runner: worker lifecycle, timeouts, call API
│   └── app.js            Router, Store, Editor, Cell, TraceView, Pred, Recall, pages
├── tools/                Developer-only checks
│   ├── validate.js       Runs every solution/starter/demo through the real harness
│   ├── lint.js           Structure checks on content (ids, levels, hints, HTML balance, refs)
│   ├── harness-test.js   ~35 behavioural checks of the Python harness
│   ├── smoke.js          Executes app.js against a stub DOM for every route + seam checks
│   ├── build.js          Builds dist/ with fingerprinted assets
│   ├── check-dist.js     Verifies dist/ (files, hashes, size budget)
│   └── vendor-pyodide.js Downloads Pyodide for self-hosting
├── README.md
├── Dockerfile · deploy/ · _headers · netlify.toml · vercel.json · .github/workflows/
├── ARCHITECTURE.md · DEPLOYMENT.md
```

**Script load order** (from `index.html`): `config.js` → `harness.js` → `blocks.js` → `content/u1…u5, u5b, u6, u7, u8.js` → `levels.js` → `reference.js` → `runner.js` → `app.js`. Content files depend on `B` and `R` from `blocks.js`; `reference.js` uses `R`; `app.js` depends on everything before it. **[INFERRED]** Because they're classic scripts sharing `window`, reordering them breaks the app.

## 4. Components

### 4.1 `blocks.js`: the content model
A lesson is `{id, unit, title, q, blocks[]}`. Block types, created with `B.*`:

| Helper | Block | Fields |
|---|---|---|
| `B.p`, `B.h` | paragraph, heading | `html` / `text` |
| `B.why`, `B.trap`, `B.note` | callout boxes | `html` |
| `B.demo` | runnable example | `code`, `title`, `note`, `danger` |
| `B.pred` | prediction | `id, q, code, opts[], ans, why, run` |
| `B.ex` | graded exercise | `id, title, prompt, starter, tests[], hints[], sol, fix, stdin, hangs` |
| `B.recall` | recall card | `id, q, a` |

`window.UNITS` names the eight units. Lesson number `n` is assigned at runtime from array order.

### 4.2 `harness.js`: the Python side
One big `String.raw` string, executed once when the worker starts. Public entry: `_dispatch(json)` with `op` ∈ `run | trace | grade`.

- `_exec(code, stdin, trace, maxsteps, quiet)`: compiles the code as `<user>`, swaps `sys.stdout` for a `StringIO`, replaces `input()` with one that reads from the supplied lines, runs the code, restores everything, returns `{stdout, error, steps, truncated}` and the namespace. Errors carry `type`, `msg`, `line`, and a condensed traceback that only lists `<user>` frames.
- **Trace recorder:** a `sys.settrace` function that, for `line` and `return` events in `<user>` frames, records line number, the call stack (function name + variables as short reprs + type name + stable `#n` id for non-immutable objects) and the amount of stdout produced so far. Stops after 300 steps (`_Halt`).
- `_grade(code, tests, stdin)`: runs the code, then `eval`s each test expression in a dictionary made of the learner's names plus helpers: `out`, `src`, `runin`, `tok`, `outs`, `lines`, `raises`, `script` (a scripted fake callable that returns or raises a sequence of outcomes and counts its calls), `writefile`, `readfile`. Each test's `stdout` is swallowed; exceptions inside a test count as a failure with the exception named.
- **Quirk:** if the first pass ends in `EOFError` with no stdin, that is not reported as an error (tests supply input via `runin`).

### 4.3 `runner.js`: the bridge
`window.Runner` owns one worker built from a string via `Blob`. API: `boot()`, `run(code, stdin)`, `trace(...)`, `grade(code, tests, stdin)`, `onStatus(fn)`, `status`.
- Messages are JSON strings in both directions; each call has an id.
- The timeout clock starts only after the engine reports ready, so the first-load download does not count. Limits: 8 s run/trace, 15 s grade.
- On timeout: terminate the worker, reject outstanding calls, boot a fresh one, return a synthetic `Timeout` error that asks "what makes the loop condition become false?".
- If Pyodide cannot load (e.g. offline), calls resolve with an `EngineError` describing it, and the status chip shows OFFLINE.

### 4.4 `app.js`: the application
| Part | Responsibility |
|---|---|
| `Store` | Load/save `rawpy.v1`: `done`, `code`, `pred`, `recall`, `play`. |
| derived data | `byId`, `exOf`, `lessonDone`, `gaps()`, `refreshChrome()` (progress bar, gap counter). |
| `Editor` | `<textarea>` + line gutter + highlight overlays; Tab/Shift-Tab, auto-indent, smart backspace, Ctrl+Enter. API: `get/set/mark/clear`. |
| `showOutput` / `errorHint` | Output pane and friendly one-line explanations per error type. |
| `TraceView` | Step controls (first/prev/slider/next/last/play), frame boxes with changed-row highlight, `#n` badges, "output so far". |
| `Cell` | The reusable runnable unit: editor, optional STDIN box, RUN/TRACE, and, when tests exist, CHECK/HINT/SOLUTION. Used for demos, exercises and the playground. |
| `Pred`, `Recall`, `Exercise` | Lesson-specific wrappers around `Cell`/DOM. |
| Pages | `pageHome`, `pageLesson`, `pagePlay`, `pageRef`, `pageGaps`, `pageSelfTest`. |
| Router | `route()` on `hashchange`: `#/`, `#/lesson/<id>`, `#/play`, `#/ref`, `#/gaps`, `#/selftest`. |

## 5. Data flow

### 5.1 Page load
1. Browser parses `index.html`, loads scripts in order. Data globals are populated.
2. `app.js` loads `Store` from `localStorage`, registers a status listener, calls `Runner.boot()` (creates the worker and starts downloading Pyodide), then renders the current route.
3. When Pyodide and the harness are ready the worker posts `ready`; the top-bar chip changes to READY.

### 5.2 Running code (RUN / TRACE)
1. `Cell` collects the editor text and STDIN lines → `Runner.run|trace`.
2. Runner waits for the engine, posts `{op, code, stdin}` to the worker with a timer.
3. Worker calls `_dispatch` → `_exec` → returns JSON.
4. Main thread parses it, `showOutput` renders stdout/error, marks the error line in the editor, and `TraceView` is mounted for traces.

### 5.3 Checking an exercise
`CHECK` → `Runner.grade(code, tests, stdin)` → harness runs the code, evaluates each test, returns `{results:[{ok,msg}], error, stdout}`. If all pass: `Store.done[id] = true`, saved, progress bar updated, badge set to CLEARED. Otherwise an attempt counter increments; after 2 attempts (or when hints are exhausted) the SOLUTION button unlocks.

### 5.4 Prediction / recall
`Pred`: click → compare to `ans` → reveal explanation, optionally mount a runnable cell with the same code → save `{c, ok}` to the store. A wrong answer appears on `#/gaps`. `Recall`: text autosaves; reveal shows the model answer; "I GOT IT" / "NOT YET" saves the rating.

### 5.5 Infinite loop
Timer fires → worker terminated → new worker booted → user sees a `Timeout` error and the engine chip reloads. (Learner code and progress are untouched; only in-flight output is lost.)

## 6. Persistence schema (`localStorage["rawpy.v1"]`)

```json
{
  "done":   { "<exerciseId>": true },
  "code":   { "<exerciseId>": "<learner's editor text>" },
  "pred":   { "<predId>": { "c": <choice index>, "ok": true|false } },
  "recall": { "<recallId>": { "text": "...", "rate": "yes"|"no"|null } },
  "play":   { "code": "...", "stdin": "..." }
}
```
Key name has a version suffix **[INFERRED]** so a future change can migrate or ignore old data. There is no migration code today.

## 7. Verification tooling

| Tool | What it does | What it does *not* do |
|---|---|---|
| `node tools/validate.js` | Evaluates `harness.js` plus all content in a Node VM, writes the harness and jobs to a temp folder, runs them with `python -I`. Checks: every solution passes all its tests; every starter fails (except `hangs`); every demo/prediction snippet runs without an unexpected exception (`danger` demos skipped). | Does not run Pyodide or Python 3.12 (it uses the local CPython). Does not check lesson prose. |
| `node tools/lint.js`, `harness-test.js` | Structure checks on content; behavioural checks of the harness (aliasing ids, step cap, EOF handling...). | Not the browser. |
| `node tools/smoke.js` | Loads the scripts against a stub DOM and renders every route and every lesson. | Not a browser: no layout, no real events, no worker, no Pyodide. |
| `#/selftest` route | When opened in a browser, runs the real engine through run, trace, grade, infinite-loop kill and recovery, and prints one `SELFTEST {...}` line. | **Has not been run yet.** |

## 8. Cross-cutting concerns

- **Security:** lesson HTML is trusted (authored in the repo) and inserted with `innerHTML`. Anything derived from the learner or from program output is inserted with `textContent` or `esc()`. Learner Python runs in a worker with no access to our DOM, but it shares the worker with the grader, so it is not a tamper-proof sandbox.
- **Error handling:** engine failures and timeouts become ordinary result objects with an `error`, so the UI shows them in the same panel as Python errors.
- **Performance:** one Pyodide instance per tab. The first load is the slow path (CDN download and boot). Traces are capped at 300 steps and output at 20,000 characters.
- **Offline use:** works only after the browser has cached Pyodide, which is not guaranteed; there is no service worker.
- **Browser compatibility:** relies on Web Workers, Blob URLs, WebAssembly, `localStorage`, CSS custom properties and `document.execCommand('insertText')` (used to keep the editor's undo history; falls back to `setRangeText`). Not tested on any browser yet.

## 9. Extending it

- **New lesson:** add `LESSONS.push({...})` in a content file using `B.*` helpers; run `node tools/validate.js`; it must pass before shipping.
- **New exercise helper for tests:** add it to the `g.update(...)` call in `_grade` in `harness.js`.
- **New page:** add a `pageX(app)` function and a branch in `route()`.
- **New block type:** add a helper in `blocks.js` and a `case` in `renderBlock` in `app.js`.

## 10. Configuration seams (for login / database later)

`js/config.js` defines `window.APP_CONFIG`: `pyodideUrl`, `storageKey`, `timeouts {run, trace, grade}`, `beforeStart(RawPy)` and `onStateChange(state)`. `app.js` exposes `window.RawPy = { getState, setState, onChange }` before routing starts. If `beforeStart` is set, routing waits for its promise, so an auth layer can log in and load the user's saved state first. `Store.save()` is debounced and calls `onStateChange` and listeners. See DEPLOYMENT.md for how to use these.

## 11. Difficulty, SPEC exercises, doctests

Every exercise has a level (1-3, shown as stars) from `levels.js`. SPEC exercises give a written specification and doctest-style examples; the `doctests` helper in the grading namespace runs them. Other grading helpers: `out, src, runin, tok, outs, lines, raises, script, writefile, readfile`.

## 12. Build and deploy

`npm run build` copies the app into `dist/` and appends `?v=<hash>` to asset URLs. `build:selfhost` also vendors Pyodide (about 13 MB) and points `pyodideUrl` at it. `check:dist` enforces a 600 KB budget on app files (currently about 314 KB). Dockerfile (node build, then nginx-unprivileged on 8080), `_headers`, `netlify.toml`, `vercel.json`, and GitHub Actions CI (Python 3.11 and 3.12) are included. Docker/nginx configs have not been run.

## 13. Verification summary (current)

32 lessons, 126 exercises (48 level 1, 65 level 2, 13 level 3), 522 test assertions, 82 predictions, 63 recall cards, 14 cheat cards, 32 atlas rows. `npm test` runs lint, harness-test, validate (233 items) and smoke (37 routes). All pass locally on CPython 3.11. Not done: a real-browser run, Python 3.12 locally (CI covers it), CSP enforcement.

## 14. Editor highlighting

The editor is a transparent `<textarea>` over a `<pre class="hl">` layer that `hlPy` fills on every input; horizontal scroll is mirrored with a transform. Read-only snippets use `codePre`. It is a regex pass, not a parser, so odd syntax can be coloured slightly wrong but never changes behaviour. Layout alignment of the two layers has not been checked in a browser.

## 15. Pilot telemetry

`js/telemetry.js` (`window.Telemetry`) is opt-in and anonymous: random id, session code, events in their own localStorage key `pythink.pilot.v1` (capped at 5000), code text only if the learner ticks a second box. `app.js` logs `check`, `hint`, `solution`, `pred`, `recall`. The `#/pilot` page handles consent, export and deletion; `#/insights` loads exported files and runs `Telemetry.aggregate`, which computes per-item statistics and flags. Optional `APP_CONFIG.telemetryEndpoint` sends batches for opted-in learners. Tested by `tools/telemetry-test.js`.

## 16. Backend and accounts

`backend/` is a separate FastAPI + SQLAlchemy service (SQLite in dev, PostgreSQL in production). `js/account.js` connects the browser to it through the existing seams and does nothing unless `APP_CONFIG.apiUrl` is set: `beforeStart` pulls and merges progress, `onStateChange` pushes it, `telemetryEndpoint` defaults to `/api/events`. Progress has an integer version; a stale write gets 409 plus the server state and the client merges (union of cleared exercises; server wins ties) rather than overwriting. Events are anonymous and idempotent (`learner:eventid`). Tested by `backend/tests` (22), `tools/account-test.js` and `tools/e2e-api.js` (real client scripts against a running server).
