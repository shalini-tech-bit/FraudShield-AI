import { CaseItem, EvidenceItem, ReportItem, AuditLogItem } from '../types';

export const INITIAL_CASES: CaseItem[] = [
  {
    id: 'FS-2026-8842',
    title: 'Urgent Banking KYC Suspension Phishing Campaign',
    sourceType: 'MESSAGE',
    riskScore: 89,
    riskLevel: 'CRITICAL',
    status: 'FLAGGED',
    createdAt: '2026-08-21 14:22:10 UTC',
    updatedAt: '2026-08-21 18:45:00 UTC',
    aiSummary: 'Suspicious SMS payload detected impersonating a major national bank. The message threatens immediate account blockage within 2 hours unless the recipient clicks an unverified shortlink and inputs net banking credentials & OTP. The attached UPI VPA handle is associated with known fraudulent peer-to-peer transfers.',
    analystNotes: 'High-volume SMS campaign reported across multi-telecom circles. Recommended blocking associated URL domain at proxy level.',
    indicators: [
      {
        id: 'IND-101',
        type: 'URL',
        value: 'http://sbi-kyc-verify-update.help/login.php',
        context: 'Primary phishing landing page contained in SMS payload',
        riskRating: 'CRITICAL',
        details: 'Domain registered 3 hours ago via offshore registrar. No valid SSL certificate.',
        flaggedAt: '2026-08-21 14:22:15 UTC'
      },
      {
        id: 'IND-102',
        type: 'PHONE',
        value: '+91 98765 43210',
        context: 'Originating SMS sender ID / spoofed sender',
        riskRating: 'HIGH',
        details: 'SIM box routing pattern detected across circle 4 (Northern Region).',
        flaggedAt: '2026-08-21 14:22:15 UTC'
      },
      {
        id: 'IND-103',
        type: 'UPI',
        value: 'refund-sbi-service@ybl',
        context: 'Fraudulent UPI VPA handle embedded in phishing page',
        riskRating: 'CRITICAL',
        details: 'Multiple fraudulent transaction chargebacks reported against this VPA within last 48 hours.',
        flaggedAt: '2026-08-21 14:25:30 UTC'
      },
      {
        id: 'IND-104',
        type: 'KEYWORD',
        value: 'ACCOUNT BLOCKED',
        context: 'High-pressure social engineering trigger word',
        riskRating: 'MEDIUM',
        details: 'Calculated urgency multiplier factor: 1.85',
        flaggedAt: '2026-08-21 14:22:10 UTC'
      },
      {
        id: 'IND-105',
        type: 'KEYWORD',
        value: 'URGENT KYC UPDATE',
        context: 'Credential harvesting lure',
        riskRating: 'HIGH',
        details: 'Matches active phishing template signature #9021',
        flaggedAt: '2026-08-21 14:22:10 UTC'
      }
    ],
    locationIntel: {
      region: 'North-Western Telecom Circle',
      city: 'Jaipur Region',
      country: 'India',
      confidenceScore: 78,
      evidenceSupporting: [
        'SMS gateway routing origin IP prefix (103.224.X.X)',
        'Carrier cell tower handshake telemetry from SMS header metadata',
        'Registered WHOIS proxy DNS node response latency (18ms)'
      ],
      approximateCoords: {
        lat: 26.9124,
        lng: 75.7873
      },
      associatedIP: '103.224.18.92',
      isp: 'M-Telecom Infrastructure Ltd',
      asn: 'ASN58492',
      disclaimer: 'Associated Location is approximate and confidence-based, derived from network routing, ISP WHOIS, and cellular gateway signals. Physical location is not guaranteed.'
    },
    evidenceItems: [
      {
        id: 'EVD-9041',
        caseId: 'FS-2026-8842',
        fileName: 'sms_payload_raw_header.txt',
        sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        timestamp: '2026-08-21 14:22:10 UTC',
        source: 'Telecom Gateway Sensor #04',
        evidenceType: 'SMS',
        chainOfCustodyStatus: 'SEALED & VERIFIED',
        fileSize: '4.2 KB',
        notes: 'Forensically preserved SMS PDU raw data log.'
      },
      {
        id: 'EVD-9042',
        caseId: 'FS-2026-8842',
        fileName: 'phishing_DOM_snapshot.html',
        sha256Hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        timestamp: '2026-08-21 14:26:00 UTC',
        source: 'Web Crawler Sensor #12',
        evidenceType: 'URL_PAYLOAD',
        chainOfCustodyStatus: 'SEALED & VERIFIED',
        fileSize: '128.6 KB',
        notes: 'Captured full HTML DOM snapshot including credential POST endpoint.'
      }
    ],
    recentTimeline: [
      {
        id: 'TL-1',
        timestamp: '2026-08-21 14:22:10 UTC',
        action: 'Ingestion',
        actor: 'Automated SOC Ingest Pipeline',
        details: 'Received suspicious SMS payload from SMS gateway telemetry sensor.',
        type: 'INFO'
      },
      {
        id: 'TL-2',
        timestamp: '2026-08-21 14:22:15 UTC',
        action: 'AI Indicator Extraction',
        actor: 'FraudShield Extraction Engine',
        details: 'Extracted 1 phishing URL, 1 phone number, 1 UPI ID, and 2 urgency keywords.',
        type: 'WARNING'
      },
      {
        id: 'TL-3',
        timestamp: '2026-08-21 14:25:30 UTC',
        action: 'Risk Scoring & Flagging',
        actor: 'FraudShield Risk Engine v2.1',
        details: 'Risk score evaluated at 89/100 (CRITICAL). Case automatically flagged for immediate investigator review.',
        type: 'ALERT'
      }
    ]
  },
  {
    id: 'FS-2026-8841',
    title: 'Fake Utility Bill Payment Extortion & Malicious App',
    sourceType: 'URL',
    riskScore: 76,
    riskLevel: 'HIGH',
    status: 'UNDER_REVIEW',
    createdAt: '2026-08-21 11:05:44 UTC',
    updatedAt: '2026-08-21 15:10:00 UTC',
    aiSummary: 'Malicious Android APK download link disguised as an official Electricity Bill rebate portal. The APK contains malware capable of reading SMS OTPs and forwarding device contact lists to a remote C2 server.',
    analystNotes: 'Sample APK submitted for automated sandbox analysis.',
    indicators: [
      {
        id: 'IND-201',
        type: 'URL',
        value: 'https://power-bill-rebate-online.apk-store.net/app.apk',
        context: 'Direct malware APK payload URL',
        riskRating: 'HIGH',
        details: 'Hosted on bulletproof hosting infrastructure.'
      },
      {
        id: 'IND-202',
        type: 'EMAIL',
        value: 'support-billing@power-rebate-portal.org',
        context: 'Phishing email sender address',
        riskRating: 'MEDIUM',
        details: 'SPF and DMARC checks failed.'
      },
      {
        id: 'IND-203',
        type: 'UPI',
        value: 'powerbillpay@paytm',
        context: 'Fraudulent payment collection account',
        riskRating: 'HIGH',
        details: 'Associated with 14 complaint tickets.'
      }
    ],
    locationIntel: {
      region: 'Western Metro Area',
      city: 'Mumbai Region',
      country: 'India',
      confidenceScore: 64,
      evidenceSupporting: [
        'BGP Autonomous System Routing Path',
        'Registrant Contact Country Code (+91)',
        'Domain DNS Resolver Geolocation'
      ],
      approximateCoords: {
        lat: 19.0760,
        lng: 72.8777
      },
      associatedIP: '185.220.101.4',
      isp: 'Global Cybernet Node',
      asn: 'ASN44120',
      disclaimer: 'Associated Location is approximate and confidence-based, derived from network routing and DNS data.'
    },
    evidenceItems: [
      {
        id: 'EVD-9038',
        caseId: 'FS-2026-8841',
        fileName: 'Electricity_Rebate_App.apk',
        sha256Hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        timestamp: '2026-08-21 11:06:00 UTC',
        source: 'Investigator File Upload',
        evidenceType: 'IMAGE',
        chainOfCustodyStatus: 'SEALED & VERIFIED',
        fileSize: '14.8 MB'
      }
    ],
    recentTimeline: [
      {
        id: 'TL-10',
        timestamp: '2026-08-21 11:05:44 UTC',
        action: 'Case Created',
        actor: 'Analyst FS-SOC-09',
        details: 'Manual case submission via FraudShield New Investigation form.',
        type: 'INFO'
      }
    ]
  },
  {
    id: 'FS-2026-8839',
    title: 'Work From Home Telegram Part-Time Job Fraud',
    sourceType: 'PHONE',
    riskScore: 62,
    riskLevel: 'MEDIUM',
    status: 'OPEN',
    createdAt: '2026-08-20 19:40:12 UTC',
    updatedAt: '2026-08-21 09:15:00 UTC',
    aiSummary: 'Task-based social media rating fraud scheme soliciting investments in exchange for artificial daily returns. The scheme eventually freezes user withdrawal requests demanding high processing fees.',
    analystNotes: 'Initial contact made via WhatsApp, redirecting to Telegram group.',
    indicators: [
      {
        id: 'IND-301',
        type: 'PHONE',
        value: '+91 91234 56789',
        context: 'Recruiter WhatsApp contact number',
        riskRating: 'MEDIUM',
        details: 'Virtual VoIP number operator.'
      },
      {
        id: 'IND-302',
        type: 'UPI',
        value: 'merchant-task-settlement@icici',
        context: 'Mule account for task deposit payments',
        riskRating: 'HIGH',
        details: 'Mule account pattern detected.'
      }
    ],
    locationIntel: {
      region: 'Southern Region',
      city: 'Bengaluru Region',
      country: 'India',
      confidenceScore: 55,
      evidenceSupporting: [
        'Carrier HLR Registration Lookup',
        'Virtual VoIP Gateway Origin'
      ],
      approximateCoords: {
        lat: 12.9716,
        lng: 77.5946
      },
      associatedIP: '49.207.210.15',
      isp: 'South Telecom Bharti',
      asn: 'ASN24560',
      disclaimer: 'Associated Location is approximate and confidence-based.'
    },
    evidenceItems: [
      {
        id: 'EVD-9035',
        caseId: 'FS-2026-8839',
        fileName: 'telegram_chat_export.pdf',
        sha256Hash: '4355a46b19d348dc2f57c046f8ee6db06883f3a7e0889163098d7522d4f357c4',
        timestamp: '2026-08-20 19:42:00 UTC',
        source: 'Victim Evidence Submission',
        evidenceType: 'DOCUMENT',
        chainOfCustodyStatus: 'UNDER_VERIFICATION',
        fileSize: '2.4 MB'
      }
    ],
    recentTimeline: [
      {
        id: 'TL-20',
        timestamp: '2026-08-20 19:40:12 UTC',
        action: 'Evidence Registered',
        actor: 'FraudShield Ingest Portal',
        details: 'Victim submitted chat logs and payment receipt proof.',
        type: 'INFO'
      }
    ]
  },
  {
    id: 'FS-2026-8835',
    title: 'Unsolicited OTP Bypass & Credit Limit Enhancement Link',
    sourceType: 'UPI',
    riskScore: 35,
    riskLevel: 'LOW',
    status: 'CLOSED',
    createdAt: '2026-08-19 10:14:00 UTC',
    updatedAt: '2026-08-20 16:00:00 UTC',
    aiSummary: 'Low confidence phishing attempt referencing credit card upgrade. Extracted links were inactive at time of analysis.',
    analystNotes: 'Domain taken down by hosting provider prior to full investigation.',
    indicators: [
      {
        id: 'IND-401',
        type: 'URL',
        value: 'http://card-limit-boost-free.site',
        context: 'Inactive phishing landing page',
        riskRating: 'LOW',
        details: 'HTTP 404 response / Domain suspended.'
      }
    ],
    locationIntel: {
      region: 'Central Region',
      city: 'Indore Region',
      country: 'India',
      confidenceScore: 42,
      evidenceSupporting: [
        'DNS Resolver cached records'
      ],
      approximateCoords: {
        lat: 22.7196,
        lng: 75.8577
      },
      associatedIP: '103.15.28.1',
      isp: 'Central Net Systems',
      asn: 'ASN18920',
      disclaimer: 'Associated Location is approximate and confidence-based.'
    },
    evidenceItems: [
      {
        id: 'EVD-9029',
        caseId: 'FS-2026-8835',
        fileName: 'sms_body.txt',
        sha256Hash: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3',
        timestamp: '2026-08-19 10:15:00 UTC',
        source: 'Automated Scanner',
        evidenceType: 'SMS',
        chainOfCustodyStatus: 'ARCHIVED',
        fileSize: '1.1 KB'
      }
    ],
    recentTimeline: [
      {
        id: 'TL-30',
        timestamp: '2026-08-20 16:00:00 UTC',
        action: 'Case Closed',
        actor: 'Analyst FS-SOC-02',
        details: 'Target domain neutralised by registrar.',
        type: 'INFO'
      }
    ]
  }
];

export const MOCK_REPORTS: ReportItem[] = [
  {
    id: 'RPT-2026-042',
    caseId: 'FS-2026-8842',
    caseTitle: 'Urgent Banking KYC Suspension Phishing Campaign',
    date: '2026-08-21',
    riskLevel: 'CRITICAL',
    status: 'GENERATED',
    reportType: 'FULL_FORENSIC',
    generatedBy: 'Analyst FS-SOC-09'
  },
  {
    id: 'RPT-2026-041',
    caseId: 'FS-2026-8841',
    caseTitle: 'Fake Utility Bill Payment Extortion & Malicious App',
    date: '2026-08-21',
    riskLevel: 'HIGH',
    status: 'GENERATED',
    reportType: 'LAW_ENFORCEMENT_BRIEF',
    generatedBy: 'Analyst FS-SOC-09'
  },
  {
    id: 'RPT-2026-039',
    caseId: 'FS-2026-8839',
    caseTitle: 'Work From Home Telegram Part-Time Job Fraud',
    date: '2026-08-20',
    riskLevel: 'MEDIUM',
    status: 'DRAFT',
    reportType: 'EXECUTIVE_SUMMARY',
    generatedBy: 'Analyst FS-SOC-04'
  }
];

export const SAMPLE_INPUT_PRESETS = {
  MESSAGE: `ALERT: Dear Customer, your SBI Bank NetBanking Account will be BLOCKED today due to incomplete KYC! To avoid permanent deactivation, click immediately to complete verification: http://sbi-kyc-verify-update.help/login.php and transfer transaction charge of Re 1 to UPI ID: refund-sbi-service@ybl. Helpline contact: +91 98765 43210. Do not ignore!`,
  URL: `http://sbi-kyc-verify-update.help/login.php?session_id=89210&user_target=victim`,
  EMAIL: `From: Fraud Prevention Team <security-alert@banking-update-notice.org>
To: target.user@example.com
Subject: URGENT: Unauthorised Transaction Suspended - Verify Identity Now

Dear Valued Account Holder,

Our security automated engine flagged an unauthorised transfer of ₹48,500 from your account. 
If you did NOT authorise this payment, download the attached Security Verification Form or update your credentials immediately at:
https://banking-security-resolve-portal.net/verify

Failure to verify within 4 hours will result in legal freezing under Cyber Regulation Code 402.

Support Helpline: +91 88990 01122
UPI Dispute Settlement ID: claim-refund-fast@okicici`,
  PHONE: `+91 98765 43210`,
  UPI: `refund-sbi-service@ybl`
};
