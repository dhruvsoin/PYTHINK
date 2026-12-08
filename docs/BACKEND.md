# PYTHINK API

A small FastAPI service that adds **accounts, progress sync, anonymous learning events and instructor exports** to PYTHINK. The site works without it (everything stays in the browser); set `APP_CONFIG.apiUrl` in `js/config.js` to turn it on.

## Run locally
```
cd backend
python -m venv .venv && .venv/Scripts/pip install -r requirements-dev.txt     # Linux/macOS: .venv/bin/pip
.venv/Scripts/python -m pytest -q                                         # 22 tests
SECRET_KEY=change-me INSTRUCTOR_EMAILS=you@example.com \
  .venv/Scripts/python -m uvicorn asgi:app --port 8765
```
Then set `apiUrl: 'http://127.0.0.1:8765'` in `js/config.js` and serve the site (CORS defaults to `http://localhost:8000`; change with `CORS_ORIGINS`). Interactive API docs: `http://127.0.0.1:8765/docs`.

## Configuration (environment variables)
| Variable | Default | Meaning |
|---|---|---|
| `PYTHINK_ENV` | `dev` | `production` refuses to start without `SECRET_KEY` |
| `SECRET_KEY` | random in dev | Signs login tokens |
| `DATABASE_URL` | `sqlite:///./pythink.db` | `postgresql+psycopg://user:pass@host/db` in production |
| `CORS_ORIGINS` | `http://localhost:8000` | Comma-separated site origins allowed to call the API |
| `INSTRUCTOR_EMAILS` | empty | Registering with one of these emails creates an instructor |
| `TOKEN_TTL_SECONDS` | 7 days | Login lifetime |
| `LOGIN_MAX_ATTEMPTS` / `LOGIN_WINDOW_SECONDS` | 8 / 300 | Login rate limit per IP+email |

## Endpoints
| Method and path | Who | What |
|---|---|---|
| `POST /api/auth/register`, `/login` | anyone | Returns a signed token. Passwords are hashed with scrypt; unknown email and wrong password are indistinguishable |
| `GET /api/auth/me` | signed in | Who am I |
| `GET /api/progress`, `PUT /api/progress` | signed in | Your progress JSON with a version number. A write based on an old version returns **409** with the server state, so the client merges instead of overwriting |
| `POST /api/events` | anyone (anonymous) | Batch of opt-in learning events; idempotent (retries are safe); size-limited |
| `POST /api/sessions`, `GET /api/sessions` | instructor | Create / list your session codes |
| `GET /api/sessions/{code}/export` | the session's instructor | Events grouped per learner, in the same file format the Insights page loads |
| `GET /api/health` | anyone | Liveness |

## Design notes
- **Events are anonymous and not linked to accounts** on purpose: the research data cannot be tied back to a login.
- **Authorisation** is tested explicitly: learners cannot read other learners' progress or any export; instructors cannot read each other's sessions (404, so codes aren't revealed).
- Tables are created automatically for dev. For production use Alembic migrations (`alembic` is included; migrations are the next step).
- The login rate limiter is in memory (one process). Use the reverse proxy or Redis when you run several instances.

## Tests
`pytest` covers auth, tokens (expired, forged, deleted user), rate limiting, progress conflicts, isolation between users, event validation, idempotency and limits, and instructor access. From the repo root, `node tools/account-test.js` tests the browser sync logic and `node tools/e2e-api.js <url>` runs the real browser scripts against a running server.

## Deploy
Vercel (serverless + external Postgres): see [VERCEL.md](VERCEL.md).
