from fastapi.testclient import TestClient

from services.rest_api.app.main import app


def test_core_rest_endpoints():
    with TestClient(app) as client:
        assert client.get("/health").json()["status"] == "ok"
        assert len(client.get("/api/v1/assets").json()) >= 6
        assert len(client.get("/api/v1/tags").json()) >= 30
        assert isinstance(client.get("/api/v1/alarms").json(), list)
        assert isinstance(client.get("/api/v1/events").json(), list)
        assert "rest_api" in client.get("/api/v1/protocols/status").json()
        assert len(client.get("/api/v1/protocols/mappings").json()) >= 30


def test_drift_api_flow_and_websocket_payload():
    with TestClient(app) as client:
        drifts = client.get("/api/v1/simulation/drifts").json()
        assert len(drifts) == 8
        enabled = client.post("/api/v1/simulation/drifts/BR101_TEMPERATURE_DRIFT/enable").json()
        assert enabled["enabled"] is True
        disabled = client.post("/api/v1/simulation/drifts/BR101_TEMPERATURE_DRIFT/disable").json()
        assert disabled["enabled"] is False
        client.post("/api/v1/simulation/drifts/enable-demo")
        status = client.get("/api/v1/simulation/status").json()
        assert status["active_drift_count"] >= 1
        client.post("/api/v1/simulation/drifts/reset-all")
        assert client.get("/api/v1/simulation/status").json()["active_drift_count"] == 0
        with client.websocket_connect("/ws/live") as websocket:
            payload = websocket.receive_json()
            assert "drifts" in payload
            assert "tags" in payload
