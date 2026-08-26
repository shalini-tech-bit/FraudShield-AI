import io
import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.evidence_service import STORAGE_DIR

client = TestClient(app)

# Test 1: Successful Upload
def test_successful_evidence_upload():
    file_content = b"Sample forensic evidence payload text content."
    files = {"file": ("evidence_sample.txt", io.BytesIO(file_content), "text/plain")}
    data = {"case_id": "FS-2026-EVD-101", "source": "Direct Intake"}

    response = client.post("/api/v1/evidence/upload", files=files, data=data)
    assert response.status_code == 201
    res_data = response.json()
    assert res_data["evidence_id"].startswith("EVD-FS-")
    assert res_data["case_id"] == "FS-2026-EVD-101"
    assert res_data["file_type"] == "TXT"
    assert len(res_data["sha256"]) == 64
    assert res_data["integrity_status"] == "VERIFIED"
    assert len(res_data["custody_timeline"]) >= 2


# Test 2: Deterministic SHA-256 Calculation Verification
def test_sha256_calculation():
    import hashlib
    content = b"Forensic data verification 12345"
    expected_hash = hashlib.sha256(content).hexdigest()

    files = {"file": ("hash_test.json", io.BytesIO(content), "application/json")}
    response = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-EVD-102"})
    assert response.status_code == 201
    res_data = response.json()
    assert res_data["sha256"] == expected_hash


# Test 3: Duplicate File Hash Consistency
def test_duplicate_file_hash_consistency():
    content = b"Exact duplicate file bytes for testing."
    
    files1 = {"file": ("copy1.csv", io.BytesIO(content), "text/csv")}
    res1 = client.post("/api/v1/evidence/upload", files=files1, data={"case_id": "FS-2026-103"})
    
    files2 = {"file": ("copy2.csv", io.BytesIO(content), "text/csv")}
    res2 = client.post("/api/v1/evidence/upload", files=files2, data={"case_id": "FS-2026-103"})

    assert res1.status_code == 201
    assert res2.status_code == 201
    assert res1.json()["sha256"] == res2.json()["sha256"]


# Test 4: Invalid File Type Rejection
def test_invalid_file_type_rejection():
    malicious_bytes = b"echo 'malicious script execution'"
    files = {"file": ("payload.sh", io.BytesIO(malicious_bytes), "application/x-sh")}
    response = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-104"})
    assert response.status_code == 400
    assert "not authorized" in response.json()["detail"]


# Test 5: Oversized File Rejection
def test_oversized_file_rejection():
    large_content = b"A" * (11 * 1024 * 1024)  # 11 MB
    files = {"file": ("oversized.txt", io.BytesIO(large_content), "text/plain")}
    response = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-105"})
    assert response.status_code == 400
    assert "exceeds maximum limit" in response.json()["detail"]


# Test 6: Malformed / Empty File Handling
def test_empty_file_upload():
    files = {"file": ("empty.txt", io.BytesIO(b""), "text/plain")}
    response = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-106"})
    assert response.status_code == 400
    assert "empty" in response.json()["detail"]


# Test 7: Path Traversal Filename Protection
def test_path_traversal_protection():
    content = b"Safe content inside path traversal test"
    files = {"file": ("../../../../etc/passwd.txt", io.BytesIO(content), "text/plain")}
    response = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-107"})
    assert response.status_code == 201
    res_data = response.json()
    assert ".." not in res_data["original_filename"]
    assert "/" not in res_data["original_filename"]


# Test 8: Integrity Verification Success
def test_integrity_verification_success():
    files = {"file": ("test_verify.png", io.BytesIO(b"\x89PNG\r\n\x1a\nfake_image_bytes"), "image/png")}
    upload_res = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-108"})
    ev_id = upload_res.json()["evidence_id"]

    verify_res = client.get(f"/api/v1/evidence/{ev_id}/integrity")
    assert verify_res.status_code == 200
    v_data = verify_res.json()
    assert v_data["integrity_status"] == "VERIFIED"
    assert v_data["recorded_sha256"] == v_data["calculated_sha256"]


# Test 9: Integrity Mismatch Handling (File Altered)
def test_integrity_mismatch():
    content = b"Original un-tampered forensic file content."
    files = {"file": ("tamper_test.txt", io.BytesIO(content), "text/plain")}
    upload_res = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-109"})
    ev_id = upload_res.json()["evidence_id"]

    # Simulating disk tampering by modifying stored bytes
    file_path = os.path.join(STORAGE_DIR, f"{ev_id}.dat")
    with open(file_path, "wb") as f:
        f.write(b"TAMPERED MODIFIED EVIDENCE BYTES")

    verify_res = client.get(f"/api/v1/evidence/{ev_id}/integrity")
    assert verify_res.status_code == 200
    v_data = verify_res.json()
    assert v_data["integrity_status"] == "INTEGRITY MISMATCH"
    assert v_data["recorded_sha256"] != v_data["calculated_sha256"]


# Test 10: Chain-of-Custody Creation & Immutability
def test_custody_timeline_creation():
    files = {"file": ("custody.pdf", io.BytesIO(b"%PDF-1.4 fake pdf"), "application/pdf")}
    upload_res = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-110"})
    ev_id = upload_res.json()["evidence_id"]

    get_res = client.get(f"/api/v1/evidence/{ev_id}")
    assert get_res.status_code == 200
    g_data = get_res.json()
    types = [e["event_type"] for e in g_data["custody_timeline"]]
    assert "COLLECTED" in types
    assert "HASHED" in types


# Test 11: Evidence Sealing Workflow
def test_evidence_sealing():
    files = {"file": ("seal_test.txt", io.BytesIO(b"Seal test file content"), "text/plain")}
    upload_res = client.post("/api/v1/evidence/upload", files=files, data={"case_id": "FS-2026-111"})
    ev_id = upload_res.json()["evidence_id"]

    seal_res = client.post(f"/api/v1/evidence/{ev_id}/seal", json={
        "actor": "Senior Analyst FS-SOC-01",
        "notes": "Sealed evidence vault for court submission."
    })
    assert seal_res.status_code == 200
    s_data = seal_res.json()
    assert s_data["status"] == "SEALED"
    assert any(e["event_type"] == "SEALED" for e in s_data["custody_timeline"])


# Test 12: Invalid Evidence Access (404)
def test_invalid_evidence_access():
    response = client.get("/api/v1/evidence/EVD-NONEXISTENT-999")
    assert response.status_code == 404
