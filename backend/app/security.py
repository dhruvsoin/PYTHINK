"""Password hashing (scrypt, stdlib) and signed expiring tokens (JWT HS256)."""
import base64
import hashlib
import hmac
import os
import time

import jwt

_N, _R, _P = 2**14, 8, 1


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    dk = hashlib.scrypt(password.encode(), salt=salt, n=_N, r=_R, p=_P, dklen=32)
    b = lambda x: base64.b64encode(x).decode()  # noqa: E731
    return f"scrypt${_N}${_R}${_P}${b(salt)}${b(dk)}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, n, r, p, salt, dk = stored.split("$")
        if scheme != "scrypt":
            return False
        calc = hashlib.scrypt(password.encode(), salt=base64.b64decode(salt), n=int(n), r=int(r), p=int(p), dklen=32)
        return hmac.compare_digest(calc, base64.b64decode(dk))
    except Exception:  # malformed hash => never authenticate
        return False


def make_token(user_id: str, secret: str, ttl: int) -> str:
    now = int(time.time())
    return jwt.encode({"sub": user_id, "iat": now, "exp": now + ttl}, secret, algorithm="HS256")


def read_token(token: str, secret: str) -> str | None:
    try:
        return jwt.decode(token, secret, algorithms=["HS256"], options={"require": ["exp", "sub"]})["sub"]
    except jwt.PyJWTError:
        return None


class RateLimiter:
    """Sliding window stored in the database, so it holds across serverless instances and restarts.
    One row per failed attempt; old rows are pruned as they are read."""

    def __init__(self, max_attempts: int, window: int) -> None:
        self.max, self.window = max_attempts, window

    def blocked(self, db, key: str) -> bool:
        from sqlalchemy import delete, func, select

        from .models import LoginAttempt
        cutoff = int(time.time()) - self.window
        db.execute(delete(LoginAttempt).where(LoginAttempt.key == key, LoginAttempt.ts < cutoff))
        db.commit()
        return (db.scalar(select(func.count()).select_from(LoginAttempt).where(LoginAttempt.key == key)) or 0) >= self.max

    def record(self, db, key: str) -> None:
        from .models import LoginAttempt
        db.add(LoginAttempt(key=key, ts=int(time.time())))
        db.commit()

    def reset(self, db, key: str) -> None:
        from sqlalchemy import delete

        from .models import LoginAttempt
        db.execute(delete(LoginAttempt).where(LoginAttempt.key == key))
        db.commit()
