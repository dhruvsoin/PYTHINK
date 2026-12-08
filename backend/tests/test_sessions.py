from tests.conftest import register

L1, L2 = "0123456789abcdef", "fedcba9876543210"


def post(client, learner, session, events):
    assert client.post("/api/events", json={"v": 1, "learner": learner, "session": session, "events": events}).status_code == 200


def test_learner_cannot_manage_sessions(client, learner):
    assert client.post("/api/sessions", headers=learner, json={"code": "CLASS-A"}).status_code == 403
    assert client.get("/api/sessions", headers=learner).status_code == 403
    assert client.get("/api/sessions/CLASS-A/export", headers=learner).status_code == 403
    assert client.post("/api/sessions", json={"code": "CLASS-A"}).status_code == 401


def test_create_and_list(client, teacher):
    r = client.post("/api/sessions", headers=teacher, json={"code": "class a!", "name": "Period 3"})
    assert r.status_code == 201 and r.json()["code"] == "CLASSA"  # sanitised like the browser does
    assert client.post("/api/sessions", headers=teacher, json={"code": "CLASSA"}).status_code == 409
    assert client.post("/api/sessions", headers=teacher, json={"code": "a"}).status_code == 422
    assert [s["code"] for s in client.get("/api/sessions", headers=teacher).json()] == ["CLASSA"]


def test_export_groups_by_learner_in_browser_format(client, teacher):
    client.post("/api/sessions", headers=teacher, json={"code": "CLASS-A"})
    post(client, L1, "class-a", [{"t": "check", "ts": 2, "ex": "e1", "pass": True, "failed": []}, {"t": "hint", "ts": 1, "ex": "e1", "n": 1}])
    post(client, L2, "CLASS-A", [{"t": "pred", "ts": 3, "id": "p1", "c": 0, "ok": True}])
    post(client, L1, "OTHER", [{"t": "hint", "ts": 4, "ex": "zzz", "n": 1}])  # a different session: must not leak in
    out = client.get("/api/sessions/CLASS-A/export", headers=teacher).json()
    assert {f["learner"] for f in out} == {L1, L2}
    f1 = next(f for f in out if f["learner"] == L1)
    assert f1["kind"] == "pythink-pilot" and f1["session"] == "CLASS-A"
    assert [e["t"] for e in f1["events"]] == ["hint", "check"]  # ordered by time
    assert all(e["ex"] != "zzz" for e in f1["events"])


def test_other_instructor_cannot_read_my_session(client, teacher):
    client.post("/api/sessions", headers=teacher, json={"code": "CLASS-A"})
    post(client, L1, "CLASS-A", [{"t": "hint", "ts": 1, "ex": "e", "n": 1}])
    other = register(client, "teacher2@example.com")
    assert client.get("/api/sessions/CLASS-A/export", headers=other).status_code == 404
    assert client.get("/api/sessions/NOPE/export", headers=teacher).status_code == 404
    assert client.get("/api/sessions", headers=other).json() == []
