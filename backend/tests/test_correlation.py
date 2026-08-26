import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Test 1: Phone-only Correlation Graph
def test_phone_only_correlation():
    payload = {
        "case_id": "FS-2026-101",
        "phone_data": {
            "phone_number": "+919876543210",
            "international_format": "+91 98765 43210",
            "line_type": "MOBILE",
            "carrier": "Airtel / Telecom Carrier",
            "country_code": "IN",
            "location_info": {
                "associated_location": "India",
                "disclaimer": "Associated / Provider-reported location."
            }
        }
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["case_id"] == "FS-2026-101"
    assert data["total_nodes"] >= 3  # Case, Phone, Carrier, Location
    assert data["total_edges"] >= 2
    
    # Verify every edge contains evidence_ref and reason
    for edge in data["edges"]:
        assert edge["evidence_ref"] is not None and len(edge["evidence_ref"]) > 0
        assert edge["reason"] is not None and len(edge["reason"]) > 0


# Test 2: URL-only Correlation Graph
def test_url_only_correlation():
    payload = {
        "case_id": "FS-2026-102",
        "url_data": {
            "url": "http://sbi-kyc-verify.help/login.php",
            "hostname": "sbi-kyc-verify.help",
            "domain": "sbi-kyc-verify.help",
            "tld": "help",
            "scheme": "http",
            "resolved_ip": "103.224.18.90",
            "risk_level": "HIGH"
        }
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_nodes"] >= 4  # Case, URL, Domain, IP
    assert any(n["type"] == "IP" and n["label"] == "103.224.18.90" for n in data["nodes"])
    assert any(e["relation"] == "RESOLVED_TO_IP" for e in data["edges"])


# Test 3: Combined Phone + URL Correlation Graph
def test_combined_phone_and_url_correlation():
    payload = {
        "case_id": "FS-2026-103",
        "phone_data": {
            "phone_number": "+919876543210",
            "international_format": "+91 98765 43210",
            "line_type": "MOBILE",
            "carrier": "Airtel"
        },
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
    assert any(e["relation"] == "CO_OCCURRING_INDICATOR" for e in data["edges"])
    assert len(data["correlated_insights"]) >= 3


# Test 4: Graph with Extra Indicators (UPI, Email)
def test_correlation_with_extra_indicators():
    payload = {
        "case_id": "FS-2026-104",
        "extra_indicators": [
            {"type": "UPI", "value": "pay-sbi-fraud@ybl"},
            {"type": "EMAIL", "value": "support-verify@sbi-phish.com"}
        ]
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert any(n["type"] == "UPI" and n["label"] == "pay-sbi-fraud@ybl" for n in data["nodes"])
    assert any(n["type"] == "EMAIL" and n["label"] == "support-verify@sbi-phish.com" for n in data["nodes"])
    assert any(e["relation"] == "EXTRACTED_UPI_VPA" for e in data["edges"])


# Test 5: Missing / Empty Case ID
def test_missing_case_id():
    response = client.post("/api/v1/correlation/analyze", json={"case_id": "  "})
    assert response.status_code == 400


# Test 6: Evidence Reference Integrity Check
def test_edge_evidence_ref_integrity():
    payload = {
        "case_id": "FS-2026-105",
        "phone_data": {
            "phone_number": "+919876543210",
            "carrier": "Reliance Jio"
        },
        "url_data": {
            "url": "https://secure-bank-login.xyz/verify",
            "domain": "secure-bank-login.xyz",
            "resolved_ip": "198.51.100.42"
        },
        "extra_indicators": [
            {"type": "UPI", "value": "mule.vpa@okhdfcbank"}
        ]
    }
    response = client.post("/api/v1/correlation/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    
    # Every edge MUST have a non-empty evidence_ref and reason
    for edge in data["edges"]:
        assert "evidence_ref" in edge and len(edge["evidence_ref"].strip()) > 0
        assert "reason" in edge and len(edge["reason"].strip()) > 0
        assert "confidence" in edge and 0.0 <= edge["confidence"] <= 1.0
