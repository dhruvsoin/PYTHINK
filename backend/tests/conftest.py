import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.db import make_engine
from app.main import create_app


@pytest.fixture()
def settings():
    s = Settings.__new__(Settings)
    s.env, s.database_url, s.secret_key = "test", "sqlite://", "test-secret-key-test-secret-key-0123"
    s.token_ttl_seconds, s.cors_origins = 3600, ["http://localhost:8000"]
    s.instructor_emails = {"teacher@example.com", "teacher2@example.com"}
    s.login_max_attempts, s.login_window_seconds = 3, 300
    s.max_events_per_request, s.max_state_bytes = 20, 2000
    return s


@pytest.fixture()
def client(settings):
    app = create_app(settings, make_engine("sqlite://"))
    return TestClient(app)


def register(client, email, password="correct horse battery"):
    r = client.post("/api/auth/register", json={"email": email, "password": password})
    assert r.status_code == 201, r.text
    return {"Authorization": "Bearer " + r.json()["token"]}


@pytest.fixture()
def learner(client):
    return register(client, "learner@example.com")


@pytest.fixture()
def teacher(client):
    return register(client, "teacher@example.com")
