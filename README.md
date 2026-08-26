# FraudShield AI - Cyber Fraud Investigation & Intelligence Console

FraudShield AI is an AI-powered cyber fraud investigation and intelligence platform designed as a student minor project. It equips cyber crime investigators and SOC analysts with automated threat vector parsing, indicator extraction (URLs, phone numbers, email addresses, UPI handles, threat keywords), confidence-based approximate location intelligence, and cryptographic digital evidence management.

---

## 🛡️ Project Purpose

Online fraud campaigns (banking SMS phishing, UPI mule transfers, fake job scams, malicious APK distribution) often involve multiple fragmented indicators across various communication channels. **FraudShield AI** provides a unified forensic investigation console to:
1. **Ingest Suspicious Content:** Analyze suspicious text messages, phishing URLs, emails, phone numbers, UPI VPAs, and digital evidence artifacts.
2. **Extract & Score Threat Indicators:** Detect URLs, phone numbers, email addresses, UPI IDs, and high-pressure urgency keywords with automated risk scoring (0–100 score & Risk Levels: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`).
3. **Approximate Location Intelligence:** Correlate domain DNS, Autonomous System (ASN), ISP WHOIS, and cellular SMS gateway telemetry to compute an **Associated Location** with explicit confidence indicators.
4. **Digital Evidence Chain of Custody:** Track evidence artifacts with SHA-256 cryptographic hashes and verified audit trails.
5. **Export Forensic Reports:** Generate executive summaries and law enforcement intelligence briefs.

---

## 🎨 UI Architecture & Design System

The frontend is built using **React 18**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**, engineered specifically with a **Dark Forensic / SOC Aesthetic**:

- **Dark Charcoal Palette (`#0B0F17`):** Near-black backgrounds for reduced investigator eye strain during long SOC shifts.
- **Restrained Cyan & Tactical Accents (`#06B6D4` / `#00F0FF`):** Cyan accents for primary interactive elements, with subtle, non-distracting borders.
- **Component-Based Modular Design:**
  - `src/components/layout/`: Navigation Sidebar, Header with Active Case Context, and Main Container.
  - `src/components/ui/`: Reusable SOC Badges, Metric Cards, Panel Cards, and Risk Gauge Meters.
  - `src/context/`: `InvestigationContext` for global application state management.
  - `src/services/`: Modular API abstraction layer (`investigationService.ts` and `apiConfig.ts`) decoupled from business logic components.
  - `src/views/`: Individual module views (`DashboardView`, `NewInvestigationView`, `CaseDetailsView`, `LocationIntelView`, `EvidenceView`, `CasesView`, `AIAnalysisView`, `ReportsView`, `SettingsView`).

---

## 🔌 Python / FastAPI Backend Integration

The system includes a Python/FastAPI backend located in `/backend` that delivers real phone-number intelligence.

### Architecture Flow
```
Phone Input (+91XXXXXXXXXX)
  │
  ▼
React Frontend (NewInvestigationView)
  │
  ▼  POST http://localhost:8000/api/v1/phone/analyze
FastAPI Backend (/backend/app/main.py)
  │
  ├──► Google libphonenumber (E.164 parsing, ITU syntax validation, line type, country code)
  └──► Phone Lookup Provider API (AbstractAPI / Numverify if PHONE_LOOKUP_API_KEY is set)
  │
  ▼
Normalized PhoneIntelligenceResponse
  │
  ▼
React Forensic Case Details View (Verified Information vs Provider-Reported Information)
```

---

## 🛠️ How to Run

### 1. Run Python FastAPI Backend

```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Backend API will be running at `http://localhost:8000`. Test endpoints via Swagger UI at `http://localhost:8000/docs`.

### 2. Run Pytest Suite

```bash
python -m pytest backend/tests/
```

### 3. Run Frontend UI

```bash
npm install
npm run dev
```
Frontend console runs at `http://localhost:3000`.

### 4. Build Frontend

```bash
npm run build
```

---

## 🔑 Environment Variables & Security

Copy `.env.example` to `backend/.env`:

```env
PHONE_LOOKUP_API_KEY=your_api_key_here
PHONE_LOOKUP_PROVIDER=abstractapi
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

> 🔒 **Security Rules:**
> - API keys are strictly kept inside `backend/.env` and are **never exposed to React or committed to GitHub**.
> - If `PHONE_LOOKUP_API_KEY` is not set, the backend displays verified E.164 parsing metadata with a `Provider not configured` status without fabricating fake carrier or location results.

---

## 📍 Phone Intelligence & Location Boundaries

In accordance with strict cybersecurity investigation standards:
- Phone intelligence results clearly distinguish **Verified Information** (E.164 ITU syntax, calling code, national/international formats) from **Provider-Reported Information** (Carrier name, service type, confidence rating).
- Location metadata is explicitly labeled **"Associated / Provider-reported location"**.
- The system explicitly does **NOT** assert or claim a person's exact physical location, address, or live GPS telemetry from a phone lookup alone.
