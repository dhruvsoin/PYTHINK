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

Most beginner courses show you *what to type*. You can copy the syntax and still not know why `b = a; b.append(3)` changes `a`. That wrong mental model, not the syntax, is what breaks people later.

PYTHINK is built around fixing it. Every lesson runs the same loop:

```
 PREDICT  →  RUN  →  TRACE  →  WHY  →  PRACTISE  →  RECALL
 commit to    see the   watch the   the design    graded       explain it
 an answer    output    machine     reason        exercises    in your words
```

Wrong predictions aren't failures. They're saved on a **Gaps** page, so you can see exactly where your model of Python disagrees with the real one.

## What's inside

| | |
|---|---|
| **32 lessons in 8 units** | Values and names, loops, collections, functions, recursion, errors, files, regex, dates, HTTP, CSV, classes, generators, decorators, sorting, graphs, dynamic programming |
| **126 graded exercises** | Three levels (★ to ★★★). *Exercises* to write, *FIX* tasks that start from broken code, *SPEC* tasks written against doctest-style examples |
| **Step tracer** | Replays your code line by line, showing the call stack and which names point at the *same object* (`#n` tags) |
| **Real Python, in the browser** | [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly) in a Web Worker. Infinite loops are killed after 8 seconds and the engine restarts |
| **Playground, reference, Gaps** | Free experiments, cheat cards, a "which library for which job" table, and your personal list of misconceptions |
| **Pilot mode** | Opt-in anonymous activity logging for class sessions, plus an instructor page that flags exercises that are too hard, too easy or unfair |
| **Optional accounts** | A FastAPI backend for login and cross-device sync. The site works fully without it |

Design: brutalist. Thick borders, hard shadows, one acid-yellow accent.

## Run it locally

```bash
git clone https://github.com/dhruvsoin/PYTHINK.git
cd PYTHINK
npm run serve        # or: python -m http.server 8000
# open http://localhost:8000
```

The first load downloads the Python engine (about 13 MB, then cached). To check that the engine works in your browser, open `/#/selftest`.

## How it's checked

```bash
npm test                              # lint, harness, telemetry, account sync, exercise validation, render smoke test
cd backend && python -m pytest -q     # API tests
```

The exercise validator runs **every reference solution through the real grader and confirms every starter fails**, so a broken or already-solved exercise can't ship. CI runs everything on Python 3.11 and 3.12.

## Project layout

```
index.html, css/        The page and the design system
js/                     The app, the Python harness, and the course content (js/content/)
backend/                Optional FastAPI service: accounts, progress sync, event collection
tools/                  Lint, tests, validator, build, and deploy checks
docs/                   Everything else: guide, architecture, deployment, pilot handbook
```

No framework, no bundler, no runtime dependencies. The site is plain scripts, so it also opens from any static host.

## Documentation

| Doc | For |
|---|---|
| [Guide](docs/GUIDE.md) | The complete picture: learners, instructors and maintainers |
| [Pilot handbook](docs/PILOT.md) | Running a class session and improving exercises from real data |
| [Architecture](docs/ARCHITECTURE.md) | How it's built and why |
| [Deployment](docs/DEPLOYMENT.md) | Hosting, self-hosting the engine, enabling accounts |
| [Backend API](docs/BACKEND.md) · [Vercel guide](docs/VERCEL.md) | The optional API and how to deploy it |

## Status

A working prototype with verified content. Every exercise is tested and the engine runs in a real browser, but it hasn't been through a full classroom pilot yet. Known gaps: no password reset or email verification, no database migrations, and the content security policy is still report-only. See the [deployment notes](docs/DEPLOYMENT.md#known-limits).

## Contributing

Issues and ideas are welcome, especially from teachers and from beginners who got stuck on a lesson. To add an exercise, see "Editing and adding content" in the [guide](docs/GUIDE.md). `npm test` must pass.

## License

[MIT](LICENSE). The Python engine (Pyodide) is loaded at runtime under its own licence (MPL-2.0).
