import time

from app.security import hash_password, make_token, verify_password
from tests.conftest import register


def test_register_login_me(client):
    h = register(client, "A@Example.com")  # email is normalised
    me = client.get("/api/auth/me", headers=h).json()
    assert me["email"] == "a@example.com" and me["role"] == "learner"
    r = client.post("/api/auth/login", json={"email": "a@example.com", "password": "correct horse battery"})
    assert r.status_code == 200 and r.json()["token"]


def test_duplicate_email_conflicts(client):
    register(client, "a@example.com")
    r = client.post("/api/auth/register", json={"email": "A@example.com", "password": "another long password"})
    assert r.status_code == 409


def test_validation(client):
    assert client.post("/api/auth/register", json={"email": "nope", "password": "longenough1"}).status_code == 422
    assert client.post("/api/auth/register", json={"email": "a@example.com", "password": "short"}).status_code == 422


def test_wrong_password_and_unknown_user_look_the_same(client):
    register(client, "a@example.com")
    a = client.post("/api/auth/login", json={"email": "a@example.com", "password": "wrong password!"})
    b = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "wrong password!"})
    assert a.status_code == b.status_code == 401 and a.json() == b.json()


def test_login_rate_limit(client):
    register(client, "a@example.com")
    for _ in range(3):
        assert client.post("/api/auth/login", json={"email": "a@example.com", "password": "bad password!!"}).status_code == 401
    # locked out, even for the right password
    assert client.post("/api/auth/login", json={"email": "a@example.com", "password": "correct horse battery"}).status_code == 429


def test_instructor_role_only_from_allow_list(client):
    assert client.get("/api/auth/me", headers=register(client, "teacher@example.com")).json()["role"] == "instructor"
    assert client.get("/api/auth/me", headers=register(client, "student@example.com")).json()["role"] == "learner"


def test_bad_tokens_rejected(client, settings):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"}).status_code == 401
    expired = make_token("x", settings.secret_key, -10)
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"}).status_code == 401
    forged = make_token("x", "some-other-secret-some-other-secret", 3600)
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {forged}"}).status_code == 401


def test_token_for_deleted_user_rejected(client, settings):
    ghost = make_token("does-not-exist", settings.secret_key, 3600)
    assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {ghost}"}).status_code == 401


def test_password_hashing():
    h = hash_password("secret value")
    assert "secret value" not in h and verify_password("secret value", h) and not verify_password("other", h)
    assert hash_password("secret value") != h  # unique salt
    assert not verify_password("x", "not a hash")


def test_rate_limit_is_stored_in_the_database_not_memory(settings):
    """Two separate app instances sharing one database must share the lockout (serverless safety)."""
    from fastapi.testclient import TestClient

    from app.db import make_engine
    from app.main import create_app
    engine = make_engine("sqlite://")
    a, b = TestClient(create_app(settings, engine)), TestClient(create_app(settings, engine))
    register(a, "a@example.com")
    for _ in range(3):
        a.post("/api/auth/login", json={"email": "a@example.com", "password": "bad password!!"})
    r = b.post("/api/auth/login", json={"email": "a@example.com", "password": "correct horse battery"})
    assert r.status_code == 429


def test_postgres_url_is_normalised():
    from app.db import make_engine
    e = make_engine("postgres://u:p@localhost/db")
    assert e.url.drivername == "postgresql+psycopg"
