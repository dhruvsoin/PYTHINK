# Deploying the API on Vercel

The API runs as a Vercel **Python serverless function** (FastAPI). Serverless means there is **no persistent disk**, so it needs an external **PostgreSQL** database. The code already handles that (`postgres://` URLs are normalised, no idle connections are kept, and the login rate limit lives in the database).

## 1. Create a PostgreSQL database (free tiers exist)
Pick one: **Neon** (neon.tech) or **Supabase**, or a Postgres from the Vercel Marketplace (Storage tab). Create a project and copy the **pooled** connection string (it looks like `postgresql://user:password@host/dbname?sslmode=require`). Use the pooled/"transaction" URL, since serverless opens many short connections.

## 2. Create the Vercel project
1. vercel.com, **Add New, Project**, import the `PYTHINK` GitHub repo.
2. Set **Root Directory** to `backend` (important: the static site is deployed separately).
3. Framework preset: Other. No build command needed.
4. Add **Environment Variables** (Production):

| Name | Value |
|---|---|
| `PYTHINK_ENV` | `production` |
| `SECRET_KEY` | a long random string, e.g. the output of `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `DATABASE_URL` | the connection string from step 1 |
| `CORS_ORIGINS` | the exact origin(s) of your website, e.g. `https://dhruvsoin.github.io` (no path, no trailing slash) |
| `INSTRUCTOR_EMAILS` | your email(s), comma-separated. Anyone registering with these becomes an instructor, so register that account yourself first |

5. Deploy. Check `https://<your-project>.vercel.app/api/health` returns `{"ok":true}` and `/docs` shows the API.

Tables are created automatically on the first request.

## 3. Point the website at it
In GitHub: repo, **Settings, Secrets and variables, Actions, Variables**, add `API_URL` = `https://<your-project>.vercel.app`. Then run the **Deploy to GitHub Pages** workflow. The build writes the URL into the site, and a LOGIN link appears in the top bar.

(Locally: `node tools/build.js --api-url https://<your-project>.vercel.app`.)

## 4. Smoke test
- Create an account on the site, sign in on a second browser, confirm progress syncs.
- Register your instructor email, create a session code (API `POST /api/sessions` via `/docs`), join the pilot with that code in a learner browser, and export the session.

## Things to know
- **Cold starts:** the first request after idle can take a second or two.
- **Limits:** Vercel function time, memory and request-size limits apply (free tiers are small). Progress is capped at 2 MB per user and events at 500 per request.
- **Secrets** live only in Vercel's environment settings, never in the repo.
- **Password reset / email verification / migrations** are not built yet. Tables are auto-created, so schema changes need a migration tool (Alembic is included) before real users.
- **CSP:** the site's content-security policy (report-only) should list the API origin under `connect-src`; add it in `_headers`, `netlify.toml` and `vercel.json` before enforcing it.
- **Cost/abuse:** `/api/events` accepts anonymous posts (needed for opt-in telemetry). It is size-limited, but add Vercel's firewall/rate limiting if it is ever abused.
