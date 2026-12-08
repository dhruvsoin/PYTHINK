LEARNER = "0123456789abcdef"


def batch(events, learner=LEARNER, session="CLASS-A"):
    return {"v": 1, "learner": learner, "session": session, "events": events}


EV = {"t": "check", "ts": 1000, "ex": "values-sum", "pass": False, "failed": [1]}


def test_accepts_anonymous_events(client):
    r = client.post("/api/events", json=batch([EV, {"t": "hint", "ts": 1001, "ex": "values-sum", "n": 1}]))
    assert r.status_code == 200 and r.json() == {"accepted": 2, "duplicates": 0}


def test_reposting_is_idempotent(client):
    client.post("/api/events", json=batch([EV]))
    r = client.post("/api/events", json=batch([EV]))  # e.g. a retry after a dropped response
    assert r.json() == {"accepted": 0, "duplicates": 1}


def test_explicit_ids_dedupe_and_are_scoped_per_learner(client):
    e = dict(EV, id="abc")
    assert client.post("/api/events", json=batch([e])).json()["accepted"] == 1
    assert client.post("/api/events", json=batch([e])).json()["accepted"] == 0
    # another learner using the same id is NOT blocked by the first one
    assert client.post("/api/events", json=batch([e], learner="fedcba9876543210")).json()["accepted"] == 1


def test_validation(client):
    assert client.post("/api/events", json=batch([{"t": "hack", "ts": 1}])).status_code == 422
    assert client.post("/api/events", json=batch([EV], learner="NOT HEX!")).status_code == 422
    assert client.post("/api/events", json=batch([{"t": "check", "ts": -5}])).status_code == 422
    assert client.post("/api/events", json={"learner": LEARNER}).status_code == 422


def test_size_limits(client):
    many = [dict(EV, ts=i) for i in range(21)]
    assert client.post("/api/events", json=batch(many)).status_code == 413
    huge = dict(EV, code="x" * 9000)
    assert client.post("/api/events", json=batch([huge])).status_code == 413
