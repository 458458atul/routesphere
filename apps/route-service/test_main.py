from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "OK"

def test_optimize_route():
    payload = {
        "stops": [
            {"id": "1", "latitude": 19.0760, "longitude": 72.8777, "demand_kg": 10},
            {"id": "2", "latitude": 18.5204, "longitude": 73.8567, "demand_kg": 15}
        ]
    }
    response = client.post("/optimize", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "success"
    assert len(data["optimized_sequence"]) == 2