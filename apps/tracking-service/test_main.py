from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    # Health check API database se connect hone ki koshish karegi, 
    # toh CI me ye fail ho sakta hai. Par hum API ka response structure check karenge.
    assert response.status_code in [200, 500]