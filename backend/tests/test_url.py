import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
import httpx

from app.main import app
from app.config import settings

client = TestClient(app)

# Test 1: Valid HTTPS URL
@patch("app.services.url_intelligence.resolve_dns_ip", new_callable=AsyncMock)
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_valid_https_url(mock_probe, mock_dns):
    mock_dns.return_value = ("93.184.216.34", {"resolved": True, "ip": "93.184.216.34"})
    mock_probe.return_value = (True, 0, ["https://example.com/login"], "https://example.com/login", [])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "https://example.com/login"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["scheme"] == "https"
    assert data["hostname"] == "example.com"
    assert data["domain"] == "example.com"
    assert data["resolved_ip"] == "93.184.216.34"
    assert data["tls_available"] is True


# Test 2: Invalid / Empty URL
def test_invalid_url():
    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "   "}
    )
    assert response.status_code == 400


# Test 3: Raw IP URL
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_raw_ip_url(mock_probe):
    mock_probe.return_value = (False, 0, ["http://192.168.1.1/login.php"], "http://192.168.1.1/login.php", [])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "http://192.168.1.1/login.php"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["hostname"] == "192.168.1.1"
    assert any(i["name"] == "Raw IP Hostname" for i in data["indicators"])
    assert any("raw IP" in r for r in data["reasons"])


# Test 4: Suspicious URL Characteristics
@patch("app.services.url_intelligence.resolve_dns_ip", new_callable=AsyncMock)
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_suspicious_url_characteristics(mock_probe, mock_dns):
    mock_dns.return_value = ("103.224.18.90", {"resolved": True, "ip": "103.224.18.90"})
    mock_probe.return_value = (False, 4, ["http://sbi.netbanking.verify.update.phish.help/login.php"], "http://sbi.netbanking.verify.update.phish.help/login.php", [])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "http://sbi.netbanking.verify.update.phish.help/login.php?session_id=89210&user_target=victim"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert data["risk_score"] >= 65
    assert data["risk_level"] in ("HIGH", "CRITICAL")
    assert any(i["name"] == "Excessive Subdomains" for i in data["indicators"])
    assert any(i["name"] == "Suspicious TLD" for i in data["indicators"])
    assert any(i["name"] == "Credential Path Lures" for i in data["indicators"])


# Test 5: DNS Failure / Unresolvable Domain
@patch("app.services.url_intelligence.resolve_dns_ip", new_callable=AsyncMock)
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_dns_failure(mock_probe, mock_dns):
    mock_dns.return_value = ("UNAVAILABLE", {"resolved": False, "error": "DNS resolution failed"})
    mock_probe.return_value = (False, 0, [], "", ["Safe HTTP probe request timed out."])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "http://non-existent-domain-xyz-904128.test/login"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["resolved_ip"] == "UNAVAILABLE"
    assert data["dns_info"]["resolved"] is False
    assert any("DNS resolution failed" in w for w in data["warnings"])


# Test 6: Probe Timeout Simulation
@patch("app.services.url_intelligence.resolve_dns_ip", new_callable=AsyncMock)
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_timeout_simulation(mock_probe, mock_dns):
    mock_dns.return_value = ("1.1.1.1", {"resolved": True})
    mock_probe.return_value = (False, 0, [], "", ["Safe HTTP probe request timed out (4.0s limit)."])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "http://slow-responding-host.org/path"}
    )
    assert response.status_code == 200
    data = response.json()
    assert any("timed out" in w for w in data["warnings"])


# Test 7: Unavailable Threat Reputation Provider
def test_unavailable_threat_provider():
    with patch.object(settings, "URL_THREAT_INTEL_API_KEY", ""):
        response = client.post(
            "/api/v1/url/analyze",
            json={"url": "https://example.com"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["threat_reputation"]["provider_configured"] is False
        assert "Threat reputation provider not configured." in data["threat_reputation"]["status"]
        assert any("Threat reputation provider not configured" in w for w in data["warnings"])


# Test 8: Successful Analysis with Configured Threat Provider Mock
@patch.object(settings, "URL_THREAT_INTEL_API_KEY", "mock_vt_api_key")
@patch("app.services.url_intelligence.resolve_dns_ip", new_callable=AsyncMock)
@patch("app.services.url_intelligence.probe_http_tls", new_callable=AsyncMock)
def test_successful_analysis_with_provider_mock(mock_probe, mock_dns):
    mock_dns.return_value = ("93.184.216.34", {"resolved": True})
    mock_probe.return_value = (True, 0, ["https://example.com"], "https://example.com", [])

    response = client.post(
        "/api/v1/url/analyze",
        json={"url": "https://example.com"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["threat_reputation"]["provider_configured"] is True
    assert data["threat_reputation"]["vendor"] == "virustotal"
    assert data["valid"] is True
