# PYTHINK

Learn Python from zero by predicting, tracing and explaining *why*, not by copying syntax. Brutalist design. Python runs in your browser (Pyodide), so there is nothing to install and no server executes learner code.

## Run it

```
npm run serve          # or: python -m http.server 8000
# open http://localhost:8000/
```

The first load downloads the Python engine (Pyodide 0.26.4, CPython 3.12) from a CDN. To check the engine in a browser, open `/#/selftest`; it prints one `SELFTEST {...}` line.

## What is in it

- 8 units, 32 lessons, 126 graded exercises (levels 1-3), 82 predictions, 63 recall cards.
- Each lesson opens with a question: predict-first gates, WHY boxes, runnable demos, FIX (broken code) and SPEC (write to a specification, doctests) exercises.
- A step tracer showing the call stack and which names point at the same object.
- Playground, cheat cards, a "which library for which job" atlas, and a Gaps page built from your wrong predictions.
- Topics include strings, collections, functions, recursion, errors, files/JSON, regex, datetime, modules/venv, HTTP/APIs, CSV/statistics, classes, generators, decorators, sorting, graphs and dynamic programming.

## Developer checks

```
npm test            # lint + harness-test + validate + smoke (needs node and python on PATH)
npm run build       # dist/ with fingerprinted assets
npm run check:dist  # verify dist/
```

Status: all checks pass locally (CPython 3.11). CI runs Python 3.11 and 3.12. It has **not** been exercised in a real browser yet; see DEPLOYMENT.md for known limits.

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md): Docker/nginx, Netlify, Cloudflare Pages, Vercel, GitHub Pages, self-hosted Pyodide, and how to add login and a database later.

## Docs

- [GUIDE.md](GUIDE.md): the complete guide for learners, instructors/admins and maintainers
- [PILOT.md](PILOT.md): running sessions and improving the rubric
- [ARCHITECTURE.md](ARCHITECTURE.md): how it is built and why
- [DEPLOYMENT.md](DEPLOYMENT.md): hosting, scaling, and the login/database seams

## License

MIT, see [LICENSE](LICENSE). Pyodide, loaded at runtime, has its own licence (MPL-2.0).

## Pilot sessions

Want to run it with a class and improve the exercises from real use? See [PILOT.md](PILOT.md). Learners can opt in to anonymous activity logging, export a file, and an instructor page (`/#/insights`) shows which exercises, tests and predictions need work.

## Accounts and backend (optional)

`backend/` is a FastAPI service for accounts, progress sync, anonymous learning events and instructor exports. The site runs without it. See [backend/README.md](backend/README.md).

## Live site
https://dhruvsoin.github.io/PYTHINK/ (GitHub Pages, deployed by the manual workflow).
