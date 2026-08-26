import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
import httpx

from app.main import app
from app.config import settings

client = TestClient(app)

# Test 1: Valid Indian Phone Number
def test_valid_indian_phone_number():
    response = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "+919876543210"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["country_code"] == "IN"
    assert data["country"] == "India"
    assert "+91" in data["calling_code"]
    assert "location_info" in data
    assert "Associated / Provider-reported location" in data["location_info"]["disclaimer"]


# Test 2: Invalid Phone Number Structure
def test_invalid_phone_number():
    response = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "+910000000000"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is False
    assert any("validity check" in w.lower() or "invalid" in w.lower() for w in data["warnings"])


# Test 3: Malformed Input
def test_malformed_input():
    # Empty string should return 400 Bad Request
    response = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "   "}
    )
    assert response.status_code == 400

    # Non-digit string
    response2 = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "invalid_alphanumeric_input"}
    )
    assert response2.status_code == 200
    data2 = response2.json()
    assert data2["valid"] is False
    assert data2["line_type"] == "INVALID"


# Test 4: Missing API Credentials (Unconfigured State)
def test_missing_api_credentials():
    with patch.object(settings, "PHONE_LOOKUP_API_KEY", ""):
        response = client.post(
            "/api/v1/phone/analyze",
            json={"phone_number": "+919876543210"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["provider_configured"] is False
        assert any("Provider API key not configured" in w for w in data["warnings"])
        # Must not fabricate fake carrier/location
        assert data["source"] == "Google libphonenumber (Offline ITU Registry)"


# Test 5: Provider API Failure (Simulated 500 / Timeout Error)
@patch.object(settings, "PHONE_LOOKUP_API_KEY", "test_mock_api_key")
@patch("httpx.AsyncClient.get")
def test_provider_api_failure(mock_get):
    mock_response = AsyncMock()
    mock_response.status_code = 500
    mock_get.return_value = mock_response

    response = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "+919876543210"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["provider_configured"] is True
    assert any("status 500" in w for w in data["warnings"])


# Test 6: Successful Provider Response (Mocked Live Provider API)
@patch.object(settings, "PHONE_LOOKUP_API_KEY", "valid_mock_key")
@patch("httpx.AsyncClient.get")
def test_successful_provider_response(mock_get):
    from unittest.mock import MagicMock
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "valid": True,
        "number": "+919876543210",
        "type": "MOBILE",
        "carrier": "Bharti Airtel",
        "location": "India",
        "country": {"name": "India", "code": "IN"}
    }
    mock_get.return_value = mock_response

    response = client.post(
        "/api/v1/phone/analyze",
        json={"phone_number": "+919876543210"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["provider_configured"] is True
    assert data["valid"] is True
    assert data["carrier"] == "Bharti Airtel"
    assert data["source"] == "AbstractAPI Live Phone Validation"
    assert data["confidence"] == "HIGH (Live Network Verified)"
