"""Tables. Events are append-only and anonymous: they are NOT linked to user accounts on purpose."""
import time
import uuid

from sqlalchemy import JSON, BigInteger, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


def _uuid() -> str:
    return uuid.uuid4().hex


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    pw_hash: Mapped[str] = mapped_column(String(300))
    role: Mapped[str] = mapped_column(String(16), default="learner")  # learner | instructor
    created_at: Mapped[int] = mapped_column(BigInteger, default=lambda: int(time.time()))


class Progress(Base):
    """One row per user: the whole client state, with an integer version for conflict detection."""
    __tablename__ = "progress"
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    state: Mapped[dict] = mapped_column(JSON, default=dict)
    version: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[int] = mapped_column(BigInteger, default=lambda: int(time.time()))


class SessionCode(Base):
    __tablename__ = "session_codes"
    code: Mapped[str] = mapped_column(String(24), primary_key=True)
    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120), default="")
    created_at: Mapped[int] = mapped_column(BigInteger, default=lambda: int(time.time()))


class LoginAttempt(Base):
    """Failed logins, for rate limiting. key = client ip | email."""
    __tablename__ = "login_attempts"
    pk: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    key: Mapped[str] = mapped_column(String(300), index=True)
    ts: Mapped[int] = mapped_column(BigInteger)


class Event(Base):
    __tablename__ = "events"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)  # client event id or content hash => idempotent
    learner: Mapped[str] = mapped_column(String(32), index=True)    # anonymous id chosen by the browser
    session_code: Mapped[str] = mapped_column(String(24), default="", index=True)
    type: Mapped[str] = mapped_column(String(16))
    ts: Mapped[int] = mapped_column(BigInteger)                     # client time, ms since epoch
    schema_v: Mapped[int] = mapped_column(Integer, default=1)
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    received_at: Mapped[int] = mapped_column(BigInteger, default=lambda: int(time.time()))
    __table_args__ = (Index("ix_events_session_learner", "session_code", "learner"),)
