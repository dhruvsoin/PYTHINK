# PYTHINK: the complete guide

PYTHINK is a website that teaches Python from zero. Its idea: you do not learn programming by copying syntax, you learn it by building a correct **mental model** of what the machine does, and by asking *why* it was designed that way. So every lesson makes you **predict** first, **watch** the machine run, **explain** why, and **practise** with graded exercises. Python runs inside your own browser. There is nothing to install and no account.

This guide has three parts:

1. [For learners](#part-1-for-learners): how to use it and get the most out of it.
2. [For instructors and admins](#part-2-for-instructors-and-admins): running sessions, reading results, editing content, publishing.
3. [How it works](#part-3-how-it-works): the mechanism, limits, and what is not built yet.

There is no "admin login". Today the admin is whoever runs the sessions (the **instructor**) and whoever hosts and maintains the site (the **maintainer**). Both are covered in Part 2.

---

## Part 1: For learners

### 1.1 What you get
- **8 units, 32 lessons, 126 graded exercises**, in order, from "what is a value?" up to sorting, graphs and dynamic programming.
- Every lesson starts with a question you should be able to answer by the end.
- A **step tracer** that replays your code line by line, showing every name, its value, the call stack, and which names point at the *same object* (the thing most beginners get wrong).
- A **playground** for free experiments, a **reference** page, and a **Gaps** page that remembers where your thinking was wrong.
- Your progress and code are saved automatically **in your own browser**.

### 1.2 Getting started
1. Open the site. Python takes a few seconds to load the first time (the chip at the top shows `ENGINE: LOADING PYTHON…`, then `ENGINE: READY`). It needs an internet connection for that first load.
2. On the home page (the **MAP**) click **START → LESSON 1**. The page remembers where you are and offers **CONTINUE** next time.
3. Work down each lesson in order. Later lessons assume earlier ones.

### 1.3 Anatomy of a lesson
Each lesson mixes these building blocks:

| Block | What it is | What to do |
|---|---|---|
| **Question** (yellow) | The thing this lesson will let you answer | Keep it in mind |
| **Prose** | Short explanation | Read it, but don't stop here |
| **PREDICT FIRST** | A short snippet and several answers | Commit to an answer **before** running anything. Wrong answers are useful, not failures |
| **Demo** (`CHECK YOURSELF`) | Runnable code after you answer | Press RUN, then TRACE, and see whether the machine agrees with you |
| **WHY IS IT BUILT THIS WAY?** (black box) | The design reason behind the rule | This is the part that makes it stick |
| **TRAP** (red) | A common mistake | Try to cause it on purpose |
| **EXERCISE / FIX / SPEC** | Graded tasks | See 1.5 |
| **RECALL card** | A question you answer in your own words | Write first, then reveal the model answer and rate yourself |

### 1.4 The code editor
Every code box is editable and coloured (keywords, strings, numbers, comments).

| Control | What it does |
|---|---|
| **▶ RUN** or **Ctrl+Enter** | Runs your code and shows the output. Errors show the Python traceback with the failing line highlighted and a plain-language hint |
| **⏱ TRACE** | Runs the code and gives you a player: step, scrub, and watch variables change. A name that points to the same object as another gets the same `#n` tag |
| **↺ RESET** | Restores the original starter code |
| **Tab / Shift+Tab** | Indent / unindent (also works on a selected block) |
| **Enter** | Keeps the indent, and adds one after a line ending in `:` |
| **Backspace** | Removes four spaces at once when you are on an indent |
| **STDIN box** | Appears when code uses `input()`. Put one line per `input()` call |

Limits to know: a run is stopped after **8 seconds** (an infinite loop shows a friendly message and the engine restarts), a check after **15 seconds**, and a trace records the first **300 steps**.

### 1.5 Exercises
Three kinds, with 1 to 3 stars of difficulty (★☆☆ warm-up, ★★☆ standard, ★★★ stretch):
- **EXERCISE**: write code to meet the prompt.
- **FIX**: you are given *broken* code. Find and repair the bug. Reading code is half of programming.
- **SPEC**: you get a written specification with doctest-style examples (`>>> f(2)` then the expected result), like professional libraries. Write code that meets the spec.

Buttons:
- **✔ CHECK** runs your code against hidden tests and lists each as PASS or FAIL with a message. Pass all of them to clear the exercise (it shows ✓ CLEARED).
- **? HINT** gives hints one at a time, from nudge to near-answer.
- **SOLUTION** unlocks after **2 checks** or after you have used all the hints. It is one possible solution. The advice on screen is deliberate: read it, close it, write it again from memory. **COPY INTO EDITOR** is there if you need it.

Failing is the normal path. When a test fails, read its message, then use **TRACE** to see what your code actually did.

### 1.6 The other pages
- **MAP**: all lessons by unit, with per-lesson progress. Top-right shows overall percentage.
- **PLAYGROUND**: an empty editor with examples (Hello, Aliasing, Recursion, Closure). Your code there is saved too.
- **REFERENCE**: cheat cards (press **TRY IT** to load one into the playground) and a "which library for which job" table you can filter by typing. It is a memory aid, not a teacher.
- **GAPS**: every prediction you got wrong and every recall card you rated "not yet", each with a **REVISIT** link. This is your personal list of the exact places your model of Python disagrees with the real one. Check it before you move on to a new unit.
- **PILOT**: only if your instructor asks you to join a session (1.8).

### 1.7 A good way to study
1. Predict honestly. Do not run the demo first.
2. After running, if you were wrong, ask which belief of yours was false, not just what the answer was.
3. Read the WHY box and try to say it out loud in your own words.
4. Do the exercise without the solution. Use hints *before* the solution.
5. At the end of a unit, open **GAPS** and redo those.

### 1.8 Your data and privacy
- Progress, answers and code are stored in **your browser's localStorage** on this device. Nothing about your progress is sent anywhere by default.
- Clearing your browser data for the site, or using another browser or device, starts you from scratch. (Accounts and cross-device sync are planned, not built.)
- **Pilot sessions (optional).** If your instructor runs a session, you can join on the **PILOT** page with a session code. If you join, the site records *what you did* (which exercises you checked and what failed, whether you used hints or the solution, your prediction answers and recall ratings), with a random anonymous ID. It records **no name or email**, and **not your code** unless you tick a separate box. Nothing is sent automatically: you click **EXPORT MY FILE** and give the file to your instructor. You can **pause** recording or **delete all pilot data** at any time.

### 1.9 Troubleshooting
| Problem | Try |
|---|---|
| `ENGINE: LOADING` for a long time, or `ENGINE: OFFLINE` | Check your connection and reload. The Python engine is about 13 MB the first time, then cached |
| My code seems to hang | Wait 8 seconds. It will stop and tell you; look at your loop condition |
| Text looks wrong or old after an update | Hard reload: **Ctrl+Shift+R** |
| I lost progress | It is tied to this browser and device. Different browser, private window, or cleared data means a fresh start |
| An exercise fails but looks right | Read the failing test's message exactly; use TRACE; check whitespace and exact wording in printed output |
| The editor text looks doubled or misaligned | Zoom to 100%, reload, and report it with a screenshot |

---

## Part 2: For instructors and admins

### 2.1 Roles
- **Learner**: uses the site (Part 1).
- **Instructor**: runs sessions, collects pilot files, reads the Insights report, decides what to change.
- **Maintainer**: edits content, runs the tests, builds and hosts the site.

One person can be all three.

### 2.2 Running a session
1. Decide a **session code** (letters, numbers, `-`/`_`, up to 24, e.g. `CLASS-A`). It groups files from one cohort.
2. Give learners the link and the code. Tell them what is collected (section 1.8) and that joining is **optional**.
3. Learners open **PILOT**, enter the code, click **JOIN THE PILOT**, and work normally.
4. At the end each learner clicks **EXPORT MY FILE** and sends you the `.json` file (email, shared folder, LMS upload).
5. Open **`/#/insights`**, load all the files at once (multi-select), and read the report.

Tip: a session of **8 to 10 learners or more** gives usable signals; fewer is anecdotal.

### 2.3 What is recorded
| Event | Fields |
|---|---|
| `check` | exercise id, pass/fail, numbers of the failing tests, error type, attempt number, hints used (and code, only if the learner opted in) |
| `hint` | exercise id, hint number |
| `solution` | exercise id |
| `pred` | prediction id, option chosen, correct or not |
| `recall` | card id, rating `yes` / `no` |

Not recorded: names, emails, IPs, device info, recall text, anything while not joined. The log lives in the learner's browser (key `pythink.pilot.v1`, capped at the latest 5000 events). Deleting pilot data erases the events and the anonymous ID.

### 2.4 The Insights page
Everything is computed in your browser; files are not uploaded. It shows:
- Totals: learners, sessions, checks.
- **LOOK AT THESE FIRST**: flagged items (rules below).
- **Exercises** table: learners, % cleared, % first try, mean tries to clear, % who used hints, % who viewed the solution, and the most-failed test (with its message).
- **Predictions** table: how many answered and % correct.
- **Recall cards** table: % who said "not yet".

Flag rules (only with **at least 3 learners** per item):
| Flag | Rule | Usual meaning |
|---|---|---|
| HARD | under 40% cleared | Prompt unclear or the step is too big |
| SOLUTION PEEKED | over 50% viewed the solution | Hints are not helping |
| TOO EASY | over 85% cleared and over 80% first try | Raise the level or sharpen the trap |
| ONE TEST FAILS MOST | one test is over 50% of failed checks (at least 6 checks) | Test may be unfair, or no hint points at it |
| MISLEADING? | prediction under 35% correct (at least 5 answers) | Wording or WHY needs work |
| NOT DISCRIMINATING | prediction over 95% correct | Distractors too weak |
| NOT YET | recall over 50% "not yet" (at least 5 ratings) | The lesson may not teach it |

These are prompts to *look*, never verdicts. Do not grade people with this: it is a sample for improving the course.

### 2.5 The improvement loop
1. Run a session. 2. Fix the top flagged items (reword a prompt, add a hint aimed at the most-failed test, split a big step, strengthen a distractor, adjust a level). 3. Run `npm test` and publish. 4. Run the next session and compare the same items. Note what you changed and why.

### 2.6 Consent and responsibility
- Joining must be genuinely optional, and learners must be told what is collected (the PILOT page says so).
- With **under-18s** or inside a school or company, get the consent your institution requires.
- Treat exported files as personal-data-adjacent (anonymous ID plus behaviour): store securely, share minimally, delete after analysis.
- Ask for "include my code" only when you have a reason and have told learners.

### 2.7 Maintainer: running and testing locally
Requirements: Node.js and Python on your PATH.
```
npm run serve        # serves the folder at http://localhost:8000 (or: python -m http.server 8000)
npm test             # lint + harness + telemetry + validate + smoke
```
What `npm test` checks:
| Step | Checks |
|---|---|
| `lint` | unique ids, every exercise has a level and hints, balanced HTML, each lesson has WHY/prediction/exercise/recall, valid cross-references |
| `harness-test` | the Python side: tracing, object ids, step cap, EOF handling, grading helpers |
| `telemetry-test` | opt-in gating, code privacy, aggregation and flag logic |
| `validate` | every reference solution passes its tests, every starter fails, every demo runs (using your local Python) |
| `smoke` | every page renders against a stub DOM; login/state seams work |

Open `/#/selftest` in a real browser to test the actual engine (run, trace, grade, timeout kill, recovery). A healthy line ends with `"timeout":true` and `"afterOut":"alive after timeout\n"`.

### 2.8 Maintainer: editing and adding content
Lessons are JavaScript data in `js/content/u*.js`, built with helpers from `js/blocks.js`. Use `R` (String.raw) so backslashes work.

Add an exercise inside a lesson's block list:
```js
B.ex({
  id: 'lists-first',              // unique across the whole course
  title: 'First and last',
  prompt: R`Write <code>ends(xs)</code> returning the first and last items as a tuple.`,
  starter: 'def ends(xs):\n    pass\n',
  tests: [['ends([1,2,3]) == (1, 3)', 'ends([1,2,3]) is (1, 3)'],
          ['ends([7]) == (7, 7)', 'one-item list']],   // [python expression, message]
  hints: ['Indexes start at 0.', 'The last item is xs[-1].'],
  sol: 'def ends(xs):\n    return xs[0], xs[-1]\n',
})
```
Then give it a difficulty in `js/levels.js` (`'lists-first': 1`), and run `npm test`. Lint refuses an exercise with no level or no hints, and validate refuses a solution that does not pass or a starter that already passes.

Other blocks: `B.p` (prose), `B.h` (heading), `B.why`, `B.trap`, `B.note`, `B.demo(code)`, `B.pred({id,q,code,opts,ans,why})` (`ans` is the index of the right option), `B.recall(id, question, answer)`. Mark a deliberately dangerous demo (for example an infinite loop) with `danger: true`, and an exercise whose starter loops forever by design with `hangs: true`, so `validate` does not run them to completion.

Grading helpers available inside tests: `out` (printed output), `src` (the learner's source), `runin(*input_lines)` (re-run the learner's code with given input), `tok`, `outs`, `lines`, `raises`, `script`, `doctests`, `writefile`, `readfile`. Tests are Python expressions evaluated in the learner's namespace, so you can test behaviour rather than text.

To add a new lesson file, add its `<script>` tag in `index.html` before `levels.js` and keep the order (the build verifies it).

### 2.9 Maintainer: building and hosting
```
npm run build            # dist/ with fingerprinted assets, Python engine from a CDN
npm run build:selfhost   # dist/ plus a vendored copy of the engine (no third-party CDN)
npm run check:dist       # verifies files, hashes and size budget (600 KB)
```
Hosting options (full detail in [DEPLOYMENT.md](DEPLOYMENT.md)): Docker with nginx, Netlify or Cloudflare Pages, Vercel, GitHub Pages. It is static files, so any static host works. Learner code runs in the learner's browser, so your server cost does **not** grow with the number of learners; only bandwidth does (about 340 KB of app files plus the Python engine, which browsers cache).

CI (GitHub Actions) runs the tests on Python 3.11 and 3.12 for every push.

### 2.10 Maintainer: accounts, database and automatic collection
A backend now exists in `backend/` (FastAPI; see [backend/README.md](backend/README.md)) and is **off by default**. Set `apiUrl` in `js/config.js` to enable the **LOGIN** page, progress sync across devices, and automatic delivery of opted-in pilot events to the server. Instructors (emails listed in `INSTRUCTOR_EMAILS`) can create session codes and export a session's events in the format the Insights page loads. Learners' events are anonymous and not linked to their accounts. Not built yet: database migrations, password reset, email verification, and the data pipeline and ML phases (see the roadmap). The hooks it uses:
- `APP_CONFIG.beforeStart(RawPy)`: run your sign-in, load saved state, call `RawPy.setState(saved)`. The app waits for it.
- `APP_CONFIG.storageKey`: make it per-user so accounts sharing a browser don't mix.
- `APP_CONFIG.onStateChange(state)`: debounced; send progress to your API.
- `APP_CONFIG.telemetryEndpoint`: a URL that accepts `POST {v, learner, session, events[]}`; used only for learners who opted in.
See [DEPLOYMENT.md](DEPLOYMENT.md) for a suggested API and table. Do not use client-side completion as proof for certificates without re-verifying on a server.

### 2.11 Admin checklist for a first live session
- [ ] Open `/#/selftest` on the machine type your learners use; confirm the line.
- [ ] Try one exercise end to end, then **PILOT → join → export**, then load the file at **/#/insights**.
- [ ] Confirm learners can reach the engine CDN from their network (or self-host it).
- [ ] Choose a session code and write the consent sentence you will say aloud.
- [ ] Decide where exported files go and when they will be deleted.

---

## Part 3: How it works

### 3.1 One-paragraph architecture
A static single-page app: `index.html` loads classic scripts, hash-routing (`#/lesson/...`) swaps pages, and lesson content is plain JavaScript data. When you press RUN, the page sends your code to a **Web Worker** running **Pyodide** (CPython compiled to WebAssembly). A small Python "harness" inside the worker runs your code, captures output and errors, records trace steps with `sys.settrace`, and evaluates graders' tests in your namespace. Results come back as JSON and the page renders them.

### 3.2 Why the main design choices
- **Python in the browser**: no server to run untrusted code, no cost per learner, works offline-ish after the first load.
- **Worker + kill on timeout**: an infinite loop can't freeze the page; the worker is terminated and restarted.
- **Tests as Python expressions**: checks behaviour, not exact text, and one grader works for every exercise.
- **Predict-first, WHY boxes, Gaps**: the teaching method, built into the mechanics rather than left to discipline.
- **No framework or build step needed to run it**: it also opens from a plain file or any static host.

### 3.3 Data model
Progress is one JSON object in `localStorage["rawpy.v1"]`: `{done, code, pred, recall, play}`. Pilot data is separate in `pythink.pilot.v1`. Keeping them apart means pilot analytics can be deleted without touching progress.

### 3.4 What has and has not been verified
Verified: every solution passes and every starter fails under CPython 3.11; the harness behaves as specified; telemetry logic; all pages render under a stub DOM; the engine boots and runs in a real browser (selftest).
Not verified: the account/login pages in a real browser (the sync logic and the server are tested end to end with scripts), a full click-through of every page in a real browser (layout, editor alignment, trace viewer), Python 3.12 locally (CI covers it), the Docker/nginx configs, enforcing the content-security policy (it is report-only), and production Postgres.

### 3.5 Known limits
- Progress is per browser until you add accounts.
- The HTTP lesson uses canned responses (browsers can't make arbitrary requests from the sandbox); time zones use fixed offsets because the browser may not carry a time-zone database.
- A trace stops after 300 steps; very long loops are not fully traceable by design.
- Syntax highlighting is a simple pass, not a parser, so unusual code may be coloured slightly wrongly. It never changes what the code does.
- Pilot flags are statistical hints from small samples.

### 3.6 Map of the repository
| Path | Purpose |
|---|---|
| `index.html`, `css/style.css` | Page shell and the brutalist design system |
| `js/app.js` | Router, editor, trace viewer, lesson renderer, pilot and insights pages |
| `js/runner.js`, `js/harness.js` | Worker lifecycle; the Python side |
| `js/blocks.js`, `js/content/*`, `js/levels.js`, `js/reference.js` | Course content and difficulty |
| `js/highlight.js`, `js/telemetry.js`, `js/config.js` | Highlighter, pilot telemetry, configuration seams |
| `tools/` | Lint, harness test, telemetry test, validate, smoke, build, check-dist, vendor-pyodide |
| `Dockerfile`, `deploy/`, `_headers`, `netlify.toml`, `vercel.json`, `.github/` | Deployment and CI |
| `README.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `PILOT.md`, `GUIDE.md` | Documentation |

### 3.7 Where to go next
[README.md](README.md) (overview), [ARCHITECTURE.md](ARCHITECTURE.md) (internals), [DEPLOYMENT.md](DEPLOYMENT.md) (hosting and backend seams), [PILOT.md](PILOT.md) (session procedure).
