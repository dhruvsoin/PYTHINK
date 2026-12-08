"""Password hashing (scrypt, stdlib) and signed expiring tokens (JWT HS256)."""
import base64
import hashlib
import hmac
import os
import time
from collections import defaultdict, deque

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
    """Sliding window, in memory. Good for one process; use Redis (or the proxy) when you run several."""

    def __init__(self, max_attempts: int, window: int) -> None:
        self.max, self.window = max_attempts, window
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def blocked(self, key: str) -> bool:
        q, now = self.hits[key], time.monotonic()
        while q and now - q[0] > self.window:
            q.popleft()
        return len(q) >= self.max

    def record(self, key: str) -> None:
        self.hits[key].append(time.monotonic())

    def reset(self, key: str) -> None:
        self.hits.pop(key, None)
