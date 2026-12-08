from tests.conftest import register


def test_default_then_roundtrip(client, learner):
    r = client.get("/api/progress", headers=learner).json()
    assert r["state"] == {} and r["version"] == 0
    r = client.put("/api/progress", headers=learner, json={"state": {"done": {"x": True}}, "base_version": 0})
    assert r.status_code == 200 and r.json()["version"] == 1
    assert client.get("/api/progress", headers=learner).json()["state"] == {"done": {"x": True}}


def test_stale_write_is_rejected_with_server_state(client, learner):
    client.put("/api/progress", headers=learner, json={"state": {"a": 1}, "base_version": 0})
    # a second device that still thinks version is 0
    r = client.put("/api/progress", headers=learner, json={"state": {"a": 2}, "base_version": 0})
    assert r.status_code == 409
    d = r.json()["detail"]
    assert d["state"] == {"a": 1} and d["version"] == 1
    assert client.get("/api/progress", headers=learner).json()["state"] == {"a": 1}  # not overwritten


def test_users_cannot_see_each_others_progress(client, learner):
    other = register(client, "other@example.com")
    client.put("/api/progress", headers=learner, json={"state": {"secret": 1}, "base_version": 0})
    assert client.get("/api/progress", headers=other).json()["state"] == {}


def test_requires_auth_and_size_limit(client, learner):
    assert client.get("/api/progress").status_code == 401
    assert client.put("/api/progress", json={"state": {}, "base_version": 0}).status_code == 401
    big = {"blob": "x" * 5000}
    assert client.put("/api/progress", headers=learner, json={"state": big, "base_version": 0}).status_code == 413
