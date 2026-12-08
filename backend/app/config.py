"""Settings, read from environment variables (never hard-code secrets)."""
import os
import secrets
import warnings


class Settings:
    def __init__(self) -> None:
        self.env = os.getenv("PYTHINK_ENV", "dev")
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./pythink.db")
        key = os.getenv("SECRET_KEY")
        if not key:
            if self.env == "production":
                raise RuntimeError("SECRET_KEY must be set when PYTHINK_ENV=production")
            warnings.warn("SECRET_KEY not set: using a random key; tokens die on restart (dev only).")
            key = secrets.token_urlsafe(32)
        self.secret_key = key
        self.token_ttl_seconds = int(os.getenv("TOKEN_TTL_SECONDS", str(60 * 60 * 24 * 7)))
        self.cors_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:8000").split(",") if o.strip()]
        # Registering with one of these emails makes the account an instructor.
        self.instructor_emails = {e.strip().lower() for e in os.getenv("INSTRUCTOR_EMAILS", "").split(",") if e.strip()}
        self.login_max_attempts = int(os.getenv("LOGIN_MAX_ATTEMPTS", "8"))
        self.login_window_seconds = int(os.getenv("LOGIN_WINDOW_SECONDS", "300"))
        self.max_events_per_request = int(os.getenv("MAX_EVENTS_PER_REQUEST", "500"))
        self.max_state_bytes = int(os.getenv("MAX_STATE_BYTES", str(2 * 1024 * 1024)))


def get_settings() -> Settings:
    return Settings()
