from fastapi.testclient import TestClient
from api.main import app
import pytest

client = TestClient(app)

def test_health_check():
    """Test if the FastAPI server boots up correctly."""
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ML Engine is running seamlessly."}

def test_safe_transaction():
    """Test a standard, low-risk transaction."""
    payload = {
        "upiId": "honest.merchant@okhdfc",
        "amount": 250.0,
        "networkType": "WiFi"
    }
    response = client.post("/api/v1/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "risk" in data
    assert "confidence" in data

def test_heuristic_rule_block():
    """Test if the Rules Engine catches known scam domains immediately."""
    payload = {
        "upiId": "claim.free.cashback@ybl",
        "amount": 100.0,
        "networkType": "4G"
    }
    response = client.post("/api/v1/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk"] == "HIGH"
    assert data["source"] == "Rules Engine"