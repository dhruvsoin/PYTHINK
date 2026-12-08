"""PYTHINK API. `create_app` takes its settings and engine as arguments so tests can build isolated apps."""
import hashlib
import json
import time
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import Settings, get_settings
from .db import Base, make_engine, make_session_factory, session_dependency
from .models import Event, Progress, SessionCode, User, _uuid
from .schemas import (
    Credentials, EventBatch, ProgressIn, ProgressOut, SessionIn, SessionOut, TokenOut, UserOut, clean_session,
)
from .security import RateLimiter, hash_password, make_token, read_token, verify_password

MAX_EVENT_BYTES = 8 * 1024


def create_app(settings: Settings | None = None, engine=None) -> FastAPI:
    cfg = settings or get_settings()
    engine = engine or make_engine(cfg.database_url)
    Base.metadata.create_all(engine)  # fine for dev; production uses Alembic migrations
    get_db = session_dependency(make_session_factory(engine))
    limiter = RateLimiter(cfg.login_max_attempts, cfg.login_window_seconds)

    app = FastAPI(title="PYTHINK API", version="0.1.0")
    app.add_middleware(CORSMiddleware, allow_origins=cfg.cors_origins, allow_methods=["GET", "POST", "PUT"],
                       allow_headers=["authorization", "content-type"])
    DB = Annotated[Session, Depends(get_db)]

    def current_user(db: DB, authorization: Annotated[str | None, Header()] = None) -> User:
        if not authorization or not authorization.lower().startswith("bearer "):
            raise HTTPException(401, "missing token")
        uid = read_token(authorization[7:].strip(), cfg.secret_key)
        user = db.get(User, uid) if uid else None
        if not user:
            raise HTTPException(401, "invalid or expired token")
        return user

    Me = Annotated[User, Depends(current_user)]

    def instructor(user: Me) -> User:
        if user.role != "instructor":
            raise HTTPException(403, "instructors only")
        return user

    Teacher = Annotated[User, Depends(instructor)]

    @app.get("/api/health")
    def health():
        return {"ok": True}

    # ------------------------------------------------------------------ auth
    @app.post("/api/auth/register", response_model=TokenOut, status_code=201)
    def register(body: Credentials, db: DB):
        if db.scalar(select(User).where(User.email == body.email)):
            raise HTTPException(409, "email already registered")
        role = "instructor" if body.email in cfg.instructor_emails else "learner"
        user = User(id=_uuid(), email=body.email, pw_hash=hash_password(body.password), role=role)
        db.add(user)
        db.add(Progress(user_id=user.id, state={}, version=0))
        db.commit()
        return TokenOut(token=make_token(user.id, cfg.secret_key, cfg.token_ttl_seconds), role=role)

    @app.post("/api/auth/login", response_model=TokenOut)
    def login(body: Credentials, db: DB, request: Request):
        key = f"{request.client.host if request.client else '?'}|{body.email}"
        if limiter.blocked(db, key):
            raise HTTPException(429, "too many attempts; try again later")
        user = db.scalar(select(User).where(User.email == body.email))
        # verify against a dummy hash when the user is unknown so timing doesn't reveal which emails exist
        ok = verify_password(body.password, user.pw_hash if user else _DUMMY_HASH)
        if not user or not ok:
            limiter.record(db, key)
            raise HTTPException(401, "wrong email or password")
        limiter.reset(db, key)
        return TokenOut(token=make_token(user.id, cfg.secret_key, cfg.token_ttl_seconds), role=user.role)

    @app.get("/api/auth/me", response_model=UserOut)
    def me(user: Me):
        return UserOut(id=user.id, email=user.email, role=user.role)

    # ------------------------------------------------------------------ progress
    @app.get("/api/progress", response_model=ProgressOut)
    def get_progress(user: Me, db: DB):
        p = db.get(Progress, user.id)
        return ProgressOut(state=p.state, version=p.version, updated_at=p.updated_at)

    @app.put("/api/progress", response_model=ProgressOut)
    def put_progress(body: ProgressIn, user: Me, db: DB):
        if len(json.dumps(body.state)) > cfg.max_state_bytes:
            raise HTTPException(413, "state too large")
        p = db.get(Progress, user.id)
        if body.base_version != p.version:
            # someone (another device) wrote since the client last synced: tell it, don't overwrite silently
            raise HTTPException(409, detail={"error": "stale", "state": p.state, "version": p.version})
        p.state, p.version, p.updated_at = body.state, p.version + 1, int(time.time())
        db.commit()
        return ProgressOut(state=p.state, version=p.version, updated_at=p.updated_at)

    # ------------------------------------------------------------------ events (anonymous, idempotent)
    @app.post("/api/events")
    def post_events(batch: EventBatch, db: DB):
        if len(batch.events) > cfg.max_events_per_request:
            raise HTTPException(413, f"at most {cfg.max_events_per_request} events per request")
        session = clean_session(batch.session)
        rows: dict[str, Event] = {}
        for e in batch.events:
            payload = {k: v for k, v in e.model_dump().items() if k not in ("t", "ts", "id")}
            canon = json.dumps(payload, sort_keys=True, separators=(",", ":"))
            if len(canon) > MAX_EVENT_BYTES:
                raise HTTPException(413, "event too large")
            eid = e.id or hashlib.sha256(f"{batch.learner}|{e.t}|{e.ts}|{canon}".encode()).hexdigest()[:32]
            eid = f"{batch.learner}:{eid}"[:64]  # scope ids to the learner so one learner can't block another's ids
            rows[eid] = Event(id=eid, learner=batch.learner, session_code=session, type=e.t, ts=e.ts,
                              schema_v=batch.v, payload=payload)
        existing = set(db.scalars(select(Event.id).where(Event.id.in_(rows.keys()))))
        new = [r for k, r in rows.items() if k not in existing]
        db.add_all(new)
        db.commit()
        return {"accepted": len(new), "duplicates": len(batch.events) - len(new)}

    # ------------------------------------------------------------------ instructor sessions
    @app.post("/api/sessions", response_model=SessionOut, status_code=201)
    def create_session(body: SessionIn, user: Teacher, db: DB):
        code = clean_session(body.code)
        if len(code) < 3:
            raise HTTPException(422, "session code needs at least 3 letters/numbers")
        if db.get(SessionCode, code):
            raise HTTPException(409, "session code already taken")
        s = SessionCode(code=code, owner_id=user.id, name=body.name)
        db.add(s)
        db.commit()
        return SessionOut(code=s.code, name=s.name, created_at=s.created_at)

    @app.get("/api/sessions", response_model=list[SessionOut])
    def list_sessions(user: Teacher, db: DB):
        rows = db.scalars(select(SessionCode).where(SessionCode.owner_id == user.id).order_by(SessionCode.created_at))
        return [SessionOut(code=s.code, name=s.name, created_at=s.created_at) for s in rows]

    @app.get("/api/sessions/{code}/export")
    def export_session(code: str, user: Teacher, db: DB):
        """Same shape as the browser's exported files, so the Insights page can load it directly."""
        code = clean_session(code)
        s = db.get(SessionCode, code)
        if not s or s.owner_id != user.id:
            raise HTTPException(404, "no such session")  # 404, not 403: don't reveal others' codes
        by_learner: dict[str, list[dict]] = {}
        for ev in db.scalars(select(Event).where(Event.session_code == code).order_by(Event.ts)):
            by_learner.setdefault(ev.learner, []).append({"t": ev.type, "ts": ev.ts, "id": ev.id, **ev.payload})
        return [{"v": 1, "kind": "pythink-pilot", "learner": lid, "session": code, "events": evs}
                for lid, evs in by_learner.items()]

    return app


# A valid-format hash of a random password, used only to equalise login timing for unknown emails.
_DUMMY_HASH = hash_password("not-a-real-password")
