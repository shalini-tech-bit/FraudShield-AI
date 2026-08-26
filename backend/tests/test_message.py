import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Test 1: Plain message with no indicators
def test_plain_message_no_indicators():
    response = client.post(
        "/api/v1/message/analyze",
        json={"message": "Hello team, please find the quarterly progress meeting agenda attached."}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["valid"] is True
    assert len(data["phones"]) == 0
    assert len(data["urls"]) == 0
    assert len(data["emails"]) == 0
    assert len(data["upi_ids"]) == 0
    assert len(data["ips"]) == 0
    assert data["risk_level"] == "LOW"


# Test 2: Message containing phone number
def test_message_with_phone_number():
    msg = "Urgent: Your account is on hold. Contact customer support immediately at +919876543210."
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["phones"]) >= 1
    assert any("9876543210" in p["value"] for p in data["phones"])


# Test 3: Message containing URL
def test_message_with_url():
    msg = "Dear customer, your SBI account KYC has expired. Update immediately at http://sbi-kyc-verify-update.help/login.php"
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["urls"]) >= 1
    assert any("sbi-kyc-verify-update.help" in u["value"] for u in data["urls"])
    assert len(data["domains"]) >= 1


# Test 4: Message containing email
def test_message_with_email():
    msg = "Please forward your transaction receipt to support-verify@sbi-phish.com to claim refund."
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["emails"]) >= 1
    assert data["emails"][0]["value"] == "support-verify@sbi-phish.com"


# Test 5: Message containing UPI ID
def test_message_with_upi_id():
    msg = "Pay electricity bill fine Rs 1500 immediately to refund-sbi-service@ybl to prevent power cut."
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["upi_ids"]) >= 1
    assert data["upi_ids"][0]["value"] == "refund-sbi-service@ybl"


# Test 6: Message containing IPv4
def test_message_with_ipv4():
    msg = "Security Alert: Unauthorized access attempt detected from IP address 103.224.18.90."
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["ips"]) >= 1
    assert data["ips"][0]["value"] == "103.224.18.90"


# Test 7: Message containing multiple indicators
def test_message_with_multiple_indicators():
    msg = "URGENT: Call +919876543210 or visit http://sbi-kyc-verify.help before 24 hours. Pay fine Rs 2000 to user@ybl or email support@sbi-phish.com from IP 103.224.18.90"
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert len(data["phones"]) >= 1
    assert len(data["urls"]) >= 1
    assert len(data["upi_ids"]) >= 1
    assert len(data["emails"]) >= 1
    assert len(data["ips"]) >= 1
    assert data["risk_score"] >= 80
    assert data["risk_level"] == "CRITICAL"


# Test 8: Suspicious urgency/payment language
def test_message_urgency_payment_language():
    msg = "WARNING: Your bank account will be blocked within 24 hours! Pay Rs 5000 penalty fee immediately."
    response = client.post("/api/v1/message/analyze", json={"message": msg})
    assert response.status_code == 200
    data = response.json()
    assert any(i["category"] == "URGENCY" for i in data["social_engineering_indicators"])
    assert any(i["category"] == "PAYMENT_REQUEST" for i in data["risk_indicators"])


# Test 9: Malformed / Empty input
def test_empty_message_input():
    response = client.post("/api/v1/message/analyze", json={"message": "   "})
    assert response.status_code == 400


# Test 10: Correlation Integration
def test_message_correlation_integration():
    # 1. Analyze Message
    msg = "Urgent SBI Notice: Contact +919876543210 or visit http://sbi-kyc-verify.help and pay fine to pay-sbi-fraud@ybl"
    msg_res = client.post("/api/v1/message/analyze", json={"message": msg})
    assert msg_res.status_code == 200
    msg_data = msg_res.json()

    # Build extra_indicators array from extracted IOCs
    extra_indicators = []
    for p in msg_data["phones"]:
        extra_indicators.append({"type": "PHONE", "value": p["value"]})
    for u in msg_data["upi_ids"]:
        extra_indicators.append({"type": "UPI", "value": u["value"]})

    # 2. Submit to Correlation Engine
    corr_payload = {
        "case_id": "FS-2026-MSG-100",
        "url_data": {
            "url": msg_data["urls"][0]["value"] if msg_data["urls"] else "http://sbi-kyc-verify.help",
            "hostname": "sbi-kyc-verify.help",
            "domain": "sbi-kyc-verify.help"
        },
        "extra_indicators": extra_indicators
    }
    corr_res = client.post("/api/v1/correlation/analyze", json=corr_payload)
    assert corr_res.status_code == 200
    corr_data = corr_res.json()
    assert corr_data["total_nodes"] >= 4
    assert any(n["type"] == "UPI" and n["label"] == "pay-sbi-fraud@ybl" for n in corr_data["nodes"])
