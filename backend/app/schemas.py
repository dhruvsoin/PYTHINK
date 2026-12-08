import re
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator

EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$")
SESSION_RE = re.compile(r"[^A-Z0-9_-]")
EVENT_TYPES = {"check", "hint", "solution", "pred", "recall"}


def clean_session(s: str) -> str:
    return SESSION_RE.sub("", (s or "").upper())[:24]


class Credentials(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.strip().lower()
        if not EMAIL_RE.match(v):
            raise ValueError("invalid email")
        return v


class TokenOut(BaseModel):
    token: str
    role: str


class UserOut(BaseModel):
    id: str
    email: str
    role: str


class ProgressIn(BaseModel):
    state: dict[str, Any]
    base_version: int = Field(ge=0)


class ProgressOut(BaseModel):
    state: dict[str, Any]
    version: int
    updated_at: int


class EventIn(BaseModel):
    """One telemetry event as the browser produces it: {t, ts, id?, ...fields}."""
    model_config = ConfigDict(extra="allow")
    t: str
    ts: int = Field(ge=0)
    id: str | None = Field(default=None, max_length=64)

    @field_validator("t")
    @classmethod
    def _type(cls, v: str) -> str:
        if v not in EVENT_TYPES:
            raise ValueError("unknown event type")
        return v


class EventBatch(BaseModel):
    v: int = 1
    learner: str = Field(pattern=r"^[0-9a-f]{8,32}$")
    session: str = Field(default="", max_length=64)
    events: list[EventIn]


class SessionIn(BaseModel):
    code: str
    name: str = Field(default="", max_length=120)


class SessionOut(BaseModel):
    code: str
    name: str
    created_at: int
