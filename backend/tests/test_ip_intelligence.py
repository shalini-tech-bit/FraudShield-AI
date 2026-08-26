import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
import httpx

from app.main import app
from app.config import settings

client = TestClient(app)

# Test 1: Valid IPv4 Address
@patch.object(settings, "IP_GEO_PROVIDER", "mock")
def test_valid_ipv4_address():
    response = client.post("/api/v1/ip/analyze", json={"ip": "103.224.18.90"})
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["version"] == "IPv4"
    assert data["ip_address"] == "103.224.18.90"
    assert data["country"] != "Location unavailable"


# Test 2: Valid IPv6 Address
@patch.object(settings, "IP_GEO_PROVIDER", "mock")
def test_valid_ipv6_address():
    response = client.post("/api/v1/ip/analyze", json={"ip": "2001:0db8:85a3:0000:0000:8a2e:0370:7334"})
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["version"] == "IPv6"
    assert data["ip_address"] == "2001:0db8:85a3:0000:0000:8a2e:0370:7334"


# Test 3: Invalid / Malformed IP Address
def test_invalid_ip_address():
    response = client.post("/api/v1/ip/analyze", json={"ip": "999.999.999.999"})
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is False
    assert data["version"] == "Invalid"
    assert "Invalid IPv4/IPv6" in data["warnings"][0]


# Test 4: Provider Not Configured
@patch.object(settings, "IP_GEO_API_KEY", "")
@patch.object(settings, "IP_GEO_PROVIDER", "ipapi")
def test_provider_not_configured():
    response = client.post("/api/v1/ip/analyze", json={"ip": "103.224.18.90"})
    assert response.status_code == 200
    data = response.json()
    assert data["provider_configured"] is False
    assert any("not configured" in w for w in data["warnings"])


# Test 5: Successful Provider Response (Mock Provider)
@patch.object(settings, "IP_GEO_PROVIDER", "mock")
def test_successful_provider_response():
    response = client.post("/api/v1/ip/analyze", json={"ip": "8.8.8.8"})
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["latitude"] is not None
    assert data["longitude"] is not None
    assert "IP geolocation is approximate" in data["disclaimer"]


# Test 6: Provider Timeout Simulation
@patch.object(settings, "IP_GEO_API_KEY", "valid_key")
@patch.object(settings, "IP_GEO_PROVIDER", "ipapi")
@patch("httpx.AsyncClient.get", side_effect=httpx.TimeoutException("Timeout"))
def test_provider_timeout(mock_get):
    response = client.post("/api/v1/ip/analyze", json={"ip": "8.8.8.8"})
    assert response.status_code == 200
    data = response.json()
    assert data["provider_configured"] is False
    assert any("timed out" in w for w in data["warnings"])


# Test 7: Provider HTTP Failure
@patch.object(settings, "IP_GEO_API_KEY", "valid_key")
@patch.object(settings, "IP_GEO_PROVIDER", "ipapi")
@patch("httpx.AsyncClient.get")
def test_provider_failure(mock_get):
    mock_res = MagicMock()
    mock_res.status_code = 503
    mock_get.return_value = mock_res

    response = client.post("/api/v1/ip/analyze", json={"ip": "8.8.8.8"})
    assert response.status_code == 200
    data = response.json()
    assert data["provider_configured"] is False
    assert any("503" in w for w in data["warnings"])


# Test 8: Correlation Integration with URL (URL -> Domain -> IP -> Location)
def test_correlation_with_url():
    payload = {
        "case_id": "FS-2026-IP-108",
        "url_data": {
            "url": "http://sbi-kyc-verify.help/login.php",
            "hostname": "sbi-kyc-verify.help",
            "domain": "sbi-kyc-verify.help",
            "resolved_ip": "103.224.18.90"
        }
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    # Check that IP node and Location node exist with evidence reference
    assert any(n["type"] == "IP" and n["label"] == "103.224.18.90" for n in data["nodes"])
    assert any(e["relation"] == "RESOLVED_TO_IP" for e in data["edges"])


# Test 9: Correlation Integration with Message (Extracted IP -> Location)
def test_correlation_with_message():
    payload = {
        "case_id": "FS-2026-IP-109",
        "extra_indicators": [
            {"type": "IP", "value": "103.224.18.90"}
        ]
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert any(n["type"] == "IP" and n["label"] == "103.224.18.90" for n in data["nodes"])


# Test 10: Location Unavailable Handling
def test_location_unavailable():
    response = client.post("/api/v1/ip/analyze", json={"ip": "not-an-ip"})
    assert response.status_code == 200
    data = response.json()
    assert data["country"] == "Location unavailable"
    assert data["region"] == "Location unavailable"
    assert data["city"] == "Location unavailable"
    assert data["confidence"] == 0.0
