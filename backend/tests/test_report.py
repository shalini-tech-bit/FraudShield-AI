import os
import json
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.report_service import REPORTS_DIR

client = TestClient(app)

# Test 1: Successful Report Generation
def test_successful_report_generation():
    payload = {
        "case_id": "FS-2026-RPT-101",
        "case_data": {"case_id": "FS-2026-RPT-101", "status": "UNDER_REVIEW", "riskScore": 88, "riskLevel": "CRITICAL"},
        "evidence": [
            {
                "evidence_id": "EVD-FS-8812",
                "original_filename": "phishing_lure.txt",
                "file_type": "TXT",
                "file_size_formatted": "4.2 KB",
                "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                "integrity_status": "VERIFIED"
            }
        ],
        "phone_intelligence": {"phone_number": "+919876543210", "carrier": "Airtel", "line_type": "MOBILE"},
        "url_intelligence": {"url": "http://sbi-kyc-verify.help", "domain": "sbi-kyc-verify.help", "resolved_ip": "103.224.18.90"},
        "chain_of_custody": [
            {"event_type": "COLLECTED", "timestamp": "2026-08-22 10:00:00 UTC", "actor": "Investigator FS-SOC-09", "description": "Evidence ingested."}
        ]
    }
    response = client.post("/api/v1/reports/generate", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "READY"
    assert data["report_id"].startswith("RPT-FS-2026-RPT-101-")
    assert "/pdf" in data["pdf_url"]
    assert "/json" in data["json_url"]


# Test 2: Missing Optional Intelligence Handling
def test_missing_optional_intelligence():
    payload = {
        "case_id": "FS-2026-RPT-102",
        "case_data": {"case_id": "FS-2026-RPT-102"}
    }
    response = client.post("/api/v1/reports/generate", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "READY"


# Test 3: Missing Evidence Handling
def test_missing_evidence():
    payload = {
        "case_id": "FS-2026-RPT-103",
        "evidence": []
    }
    response = client.post("/api/v1/reports/generate", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "READY"


# Test 4: PDF Creation Verification
def test_pdf_creation_verification():
    payload = {
        "case_id": "FS-2026-RPT-104",
        "phone_intelligence": {"phone_number": "+919876543210"}
    }
    gen_res = client.post("/api/v1/reports/generate", json=payload)
    rpt_id = gen_res.json()["report_id"]

    pdf_res = client.get(f"/api/v1/reports/{rpt_id}/pdf")
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert pdf_res.content.startswith(b"%PDF")


# Test 5: JSON Generation Verification
def test_json_generation_verification():
    payload = {
        "case_id": "FS-2026-RPT-105",
        "url_intelligence": {"url": "http://phish.com"}
    }
    gen_res = client.post("/api/v1/reports/generate", json=payload)
    rpt_id = gen_res.json()["report_id"]

    json_res = client.get(f"/api/v1/reports/{rpt_id}/json")
    assert json_res.status_code == 200
    data = json_res.json()
    assert data["case_id"] == "FS-2026-RPT-105"
    assert data["report_id"] == rpt_id


# Test 6: Malformed Case Data (Empty case_id 400)
def test_malformed_case_data():
    response = client.post("/api/v1/reports/generate", json={"case_id": "   "})
    assert response.status_code == 400


# Test 7: AI Unconfigured State Handling
def test_ai_unconfigured_state_in_report():
    payload = {
        "case_id": "FS-2026-RPT-107",
        "ai_analysis": {"configured": False, "status": "AI analyst not configured."}
    }
    response = client.post("/api/v1/reports/generate", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "READY"


# Test 8: Chain of Custody Inclusion
def test_chain_of_custody_inclusion():
    payload = {
        "case_id": "FS-2026-RPT-108",
        "chain_of_custody": [
            {"event_type": "COLLECTED", "timestamp": "2026-08-22 11:00:00 UTC", "actor": "Analyst FS-01", "description": "Ingested."}
        ]
    }
    gen_res = client.post("/api/v1/reports/generate", json=payload)
    rpt_id = gen_res.json()["report_id"]

    json_res = client.get(f"/api/v1/reports/{rpt_id}/json")
    data = json_res.json()
    assert len(data["chain_of_custody"]) == 1
    assert data["chain_of_custody"][0]["event_type"] == "COLLECTED"


# Test 9: SHA-256 Inclusion
def test_sha256_hash_inclusion():
    sha = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    payload = {
        "case_id": "FS-2026-RPT-109",
        "evidence": [{"evidence_id": "EVD-1", "sha256": sha}]
    }
    gen_res = client.post("/api/v1/reports/generate", json=payload)
    rpt_id = gen_res.json()["report_id"]

    json_res = client.get(f"/api/v1/reports/{rpt_id}/json")
    data = json_res.json()
    assert data["evidence"][0]["sha256"] == sha


# Test 10: Nonexistent Report Access (404)
def test_nonexistent_report_access():
    pdf_res = client.get("/api/v1/reports/RPT-NONEXISTENT-999/pdf")
    assert pdf_res.status_code == 404
    json_res = client.get("/api/v1/reports/RPT-NONEXISTENT-999/json")
    assert json_res.status_code == 404
