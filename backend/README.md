# FraudShield AI - Python / FastAPI Phone Intelligence Backend

This directory contains the Python/FastAPI backend service providing real phone intelligence parsing, E.164 normalization, ITU validity checking, carrier lookup, and location correlation for **FraudShield AI**.

---

## 🏗️ Architecture

```
backend/
├── app/
│   ├── main.py                    # FastAPI application entrypoint & CORS middleware
│   ├── config.py                  # Environment settings (PHONE_LOOKUP_API_KEY, CORS)
│   ├── schemas/
│   │   └── phone.py               # Pydantic schemas (PhoneAnalysisRequest, PhoneAnalysisResponse)
│   ├── services/
│   │   └── phone_intelligence.py  # Google libphonenumber + provider lookup service logic
│   └── routers/
│       └── phone.py               # Endpoint route definitions (POST /api/v1/phone/analyze)
├── tests/
│   └── test_phone.py              # Pytest suite covering 6 test scenarios
├── requirements.txt               # Dependencies (fastapi, phonenumbers, httpx, pytest)
├── .env.example                   # Environment configuration template
└── README.md
```

---

## 🔑 Environment Variables & Secrets

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Parameters:

| Variable | Description | Default |
|---|---|---|
| `PHONE_LOOKUP_API_KEY` | Provider API Key (e.g., AbstractAPI Phone Validation) | `""` (Unconfigured mode) |
| `PHONE_LOOKUP_PROVIDER` | Service provider | `abstractapi` |
| `URL_THREAT_INTEL_API_KEY` | Threat Reputation API Key (e.g., VirusTotal / OpenPhish) | `""` (Unconfigured mode) |
| `URL_THREAT_INTEL_PROVIDER` | Threat reputation provider | `virustotal` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:3000,http://127.0.0.1:3000` |
| `ENVIRONMENT` | System environment | `development` |

> ⚠️ **Security Policy:**
> - Never hardcode API keys in code or commit `.env` to Git.
> - When `URL_THREAT_INTEL_API_KEY` is not set, the service performs technical URL parsing, DNS resolution, and rule-based indicator evaluation and returns `threat_reputation.provider_configured = False` with explicit status `"Threat reputation provider not configured."`. It **never fabricates fake threat reputation scores**.

---

## 🚀 How to Run the Backend

1. **Install Dependencies:**
   ```bash
   python -m pip install -r requirements.txt
   ```

2. **Run Server:**
   ```bash
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
   The backend API will run live at `http://localhost:8000`.

3. **API Documentation:**
   Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🧪 Running Automated Pytest Suite

Execute the 14 automated unit tests covering Phone Intelligence & URL Intelligence:

```bash
python -m pytest tests/
```

---

## 📡 API Endpoint Reference

### 1. `POST /api/v1/phone/analyze`
Accepts `phone_number` and returns structured E.164 parsing and carrier lookup metadata.

### 2. `POST /api/v1/url/analyze`
Accepts `url` and performs safe URL parsing, DNS resolution, TLS availability checks, redirect tracking, and technical indicator extraction.

### 3. `POST /api/v1/message/analyze`

**Request Payload:**
```json
{
  "message": "URGENT: Call +919876543210 or visit http://sbi-kyc-verify.help before 24 hours. Pay fine Rs 2000 to user@ybl or email support@sbi-phish.com from IP 103.224.18.90"
}
```

**Response Payload:**
```json
{
  "message": "URGENT: Call +919876543210 or visit http://sbi-kyc-verify.help before 24 hours. Pay fine Rs 2000 to user@ybl or email support@sbi-phish.com from IP 103.224.18.90",
  "valid": true,
  "phones": [{ "value": "+919876543210", "type": "PHONE", "context": "...URGENT: Call +919876543210 or visit http..." }],
  "urls": [{ "value": "http://sbi-kyc-verify.help", "type": "URL", "context": "...9876543210 or visit http://sbi-kyc-verify.help before..." }],
  "domains": [{ "value": "sbi-kyc-verify.help", "type": "DOMAIN", "context": "Domain extracted from URL http://sbi-kyc-verify.help" }],
  "ips": [{ "value": "103.224.18.90", "type": "IP", "context": "...support@sbi-phish.com from IP 103.224.18.90..." }],
  "emails": [{ "value": "support@sbi-phish.com", "type": "EMAIL", "context": "...user@ybl or email support@sbi-phish.com from IP..." }],
  "upi_ids": [{ "value": "user@ybl", "type": "UPI", "context": "...Pay fine Rs 2000 to user@ybl or email..." }],
  "crypto_addresses": [],
  "keywords": ["24 hours", "pay", "urgent", "verify"],
  "social_engineering_indicators": [
    { "category": "URGENCY", "name": "High Pressure / Urgency Language", "matched_text": "URGENT", "severity": "HIGH" }
  ],
  "risk_indicators": [
    { "category": "CREDENTIAL_LURE", "name": "Credential / Security Verification Lure", "matched_text": "verify", "severity": "HIGH" }
  ],
  "risk_score": 98,
  "risk_level": "CRITICAL",
  "reasons": [
    "Extracted 1 telephone number IOC(s).",
    "Extracted 1 URL / domain hyperlink IOC(s).",
    "Extracted 1 UPI / VPA financial handle IOC(s).",
    "Extracted 1 IP address gateway IOC(s).",
    "Extracted 1 email address IOC(s).",
    "High pressure / urgency threat language detected.",
    "Credential harvesting / KYC verification lure detected."
  ],
  "source": "FraudShield Message IOC Extractor",
  "warnings": []
}
```

### 4. `POST /api/v1/correlation/analyze`
Accepts `case_id`, `phone_data`, `url_data`, and `extra_indicators` and builds a deterministic evidence-backed correlation graph with source evidence references.

### 7. `POST /api/v1/evidence/upload`
Accepts `file` (`UploadFile`), `case_id`, and `source`. Validates format (`TXT`, `CSV`, `JSON`, `PDF`, `PNG`, `JPG`), size (max 10MB), computes SHA-256 hash, and initializes immutable custody log (`COLLECTED`, `HASHED`).

### 8. `GET /api/v1/evidence/{evidence_id}`
Retrieves evidence metadata, SHA-256 hash, and full chain of custody log timeline.

### 9. `GET /api/v1/evidence/{evidence_id}/integrity`
Reads stored bytes, re-computes SHA-256 hash, and returns `VERIFIED` or `INTEGRITY MISMATCH`.

### 11. `POST /api/v1/reports/generate`
Accepts structured case evidence, phone intel, URL intel, message IOCs, IP intel, correlation graph, AI Analyst brief, and chain of custody. Generates a professional forensic PDF report and structured JSON report.

### 12. `GET /api/v1/reports/{report_id}/pdf`
Streams the generated professional PDF investigation report file.

### 13. `GET /api/v1/reports/{report_id}/json`
Downloads the structured JSON investigation report data.

---

## 📑 Report Generation Architecture & Limitations

* **Engine:** ReportLab 4.x PDF Canvas Engine (`backend/app/services/report_service.py`).
* **Format:** Includes 14 forensic sections (Cover, Case Info, Executive Summary, Evidence Inventory, Phone Intel, URL Intel, Message IOCs, IP Intel, Location Intel, Evidence Correlation, AI Analyst Brief, Risk Rating, Custody Log, Disclaimers).
* **Missing Fields:** Never invents missing data. Missing parameters default to `"Not available"` or `"Not provided"`.
* **Legal Disclaimer:** Forensic-oriented investigation report. Does not represent automated legal admissibility.


---

## 🛡️ Digital Evidence Security & Admissibility Model

* **Supported Formats:** `TXT`, `CSV`, `JSON`, `PDF`, `PNG`, `JPG`.
* **Path Traversal Protection:** Filenames are sanitized via `os.path.basename` and regex scrubbing to prevent path traversal attacks (`../../`).
* **No Script Execution:** Uploaded files are stored in non-executable vault storage (`backend/storage/evidence/`).
* **Legal Disclaimer:** Provides forensic-oriented evidence preservation and integrity tracking. Does not represent automated legal admissibility.


**Request Payload:**
```json
{
  "ip": "103.224.18.90"
}
```

**Response Payload:**
```json
{
  "ip_address": "103.224.18.90",
  "version": "IPv4",
  "valid": true,
  "country": "India",
  "country_code": "IN",
  "region": "Delhi NCR",
  "city": "New Delhi",
  "latitude": 28.6139,
  "longitude": 77.2090,
  "timezone": "Asia/Kolkata",
  "isp": "Airtel Broadband Infrastructure",
  "organization": "Bharti Airtel Ltd",
  "asn": "AS24560",
  "source": "Live Provider (ipapi)",
  "confidence": 0.90,
  "warnings": [],
  "provider_configured": true,
  "disclaimer": "IP geolocation is approximate and does not establish physical presence."
}
```

---

## 🔒 Location & Privacy Policy

* **Approximate Geolocation Only:** Location information is derived from network routing hops, domain WHOIS IP resolvers, ISP Autonomous Systems, and cellular gateway metadata.
* **No Physical Tracking:** FraudShield AI never claims a phone number yields a person's exact physical address or live GPS location.
* **Mandatory Disclaimer:** Every API response and UI view displays: `"IP geolocation is approximate and does not establish physical presence."`


**Request Payload:**
```json
{
  "case_id": "FS-2026-8842",
  "phone_data": {
    "phone_number": "+919876543210",
    "international_format": "+91 98765 43210",
    "carrier": "Airtel"
  },
  "url_data": {
    "url": "http://sbi-kyc-verify-update.help/login.php",
    "hostname": "sbi-kyc-verify-update.help",
    "domain": "sbi-kyc-verify-update.help",
    "resolved_ip": "103.224.18.90"
  },
  "correlation_graph": { "total_nodes": 6, "total_edges": 5 }
}
```

**Response Payload:**
```json
{
  "case_id": "FS-2026-8842",
  "configured": true,
  "status": "AI analysis completed.",
  "assessment": "AI Analyst evaluated case #FS-2026-8842. Identified multiple technical risk indicators across submitted digital vectors requiring forensic verification.",
  "key_indicators": [
    "Telephone Indicator: +91 98765 43210",
    "Phishing URL Indicator: http://sbi-kyc-verify-update.help/login.php"
  ],
  "evidence_summary": [
    "Phone vector +91 98765 43210 (Carrier: Airtel).",
    "URL vector http://sbi-kyc-verify-update.help/login.php hosted on domain sbi-kyc-verify-update.help."
  ],
  "correlations": [
    "Domain sbi-kyc-verify-update.help resolves to Gateway IP 103.224.18.90."
  ],
  "recommended_verification": [
    "Verify subscriber details with telecom provider under official warrant.",
    "Perform WHOIS and passive DNS historical trace on domain endpoints.",
    "Report identified mule account VPAs to Cybercrime Portal (1930)."
  ],
  "risk_interpretation": "Risk signals reflect evaluated technical patterns and threat triggers. AI assessment is not proof or a legal conclusion.",
  "confidence": 0.88,
  "limitations": [
    "AI assessment is not proof or a legal conclusion.",
    "Location intelligence is approximate and confidence-based.",
    "Potential indicators require formal law enforcement verification."
  ],
  "source": "FraudShield AI Neural Core Analyst",
  "warnings": []
}
```

**Request Payload:**
```json
{
  "case_id": "FS-2026-8842",
  "phone_data": {
    "phone_number": "+919876543210",
    "international_format": "+91 98765 43210",
    "line_type": "MOBILE",
    "carrier": "Airtel / Telecom Carrier",
    "country_code": "IN",
    "location_info": {
      "associated_location": "India"
    }
  },
  "url_data": {
    "url": "http://sbi-kyc-verify-update.help/login.php",
    "hostname": "sbi-kyc-verify-update.help",
    "domain": "sbi-kyc-verify-update.help",
    "resolved_ip": "103.224.18.90",
    "risk_level": "HIGH"
  },
  "extra_indicators": [
    { "type": "UPI", "value": "pay-sbi-fraud@ybl" }
  ]
}
```

**Response Payload:**
```json
{
  "case_id": "FS-2026-8842",
  "total_nodes": 7,
  "total_edges": 6,
  "nodes": [
    { "id": "node-case-FS-2026-8842", "label": "Case #FS-2026-8842", "type": "CASE", "risk_level": "HIGH" },
    { "id": "node-phone-+919876543210", "label": "+91 98765 43210", "type": "PHONE", "risk_level": "MEDIUM" },
    { "id": "node-url-http://sbi-kyc-verify-update.help/login.php", "label": "sbi-kyc-verify-update.help", "type": "URL", "risk_level": "HIGH" },
    { "id": "node-domain-sbi-kyc-verify-update.help", "label": "sbi-kyc-verify-update.help", "type": "DOMAIN", "risk_level": "HIGH" },
    { "id": "node-ip-103.224.18.90", "label": "103.224.18.90", "type": "IP", "risk_level": "MEDIUM" },
    { "id": "node-upi-pay-sbi-fraud@ybl", "label": "pay-sbi-fraud@ybl", "type": "UPI", "risk_level": "HIGH" }
  ],
  "edges": [
    {
      "source": "node-case-FS-2026-8842",
      "target": "node-phone-+919876543210",
      "relation": "INGESTED_PHONE",
      "evidence_ref": "EVD-PHONE-FS-2026-8842",
      "confidence": 1.0,
      "reason": "Phone number ingested into case file."
    },
    {
      "source": "node-domain-sbi-kyc-verify-update.help",
      "target": "node-ip-103.224.18.90",
      "relation": "RESOLVED_TO_IP",
      "evidence_ref": "DNS_RECORD:sbi-kyc-verify-update.help",
      "confidence": 0.95,
      "reason": "DNS lookup resolved domain sbi-kyc-verify-update.help to IP 103.224.18.90."
    }
  ],
  "correlated_insights": [
    "Phone vector +91 98765 43210 linked to Case #FS-2026-8842.",
    "URL vector sbi-kyc-verify-update.help linked to Case #FS-2026-8842.",
    "Direct correlation: Phone vector and URL vector co-occur in the same incident payload."
  ]
}
```

---

## 🛡️ Security Limitations & Policy

- Defensive investigation tool: network requests are restricted to HEAD/GET probes with 4.0s timeouts, max 5 redirects, and strict input validation.
- No arbitrary file downloads, no credential submissions, no browser automation against dangerous URLs.
- Indicators represent **Potential indicators** and risk patterns, NOT proof of criminal activity.
