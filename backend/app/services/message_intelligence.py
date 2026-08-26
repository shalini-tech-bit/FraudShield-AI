import re
import logging
from typing import List, Dict, Any, Tuple

from app.schemas.message import (
    MessageAnalysisResponse,
    ExtractedIOC,
    MessageIndicator
)

logger = logging.getLogger("fraudshield.message_intelligence")

# Regex Patterns for Deterministic Extraction
REGEX_PATTERNS = {
    "EMAIL": re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'),
    "UPI": re.compile(r'\b[a-zA-Z0-9.\-_]{2,64}@(?:ybl|okicici|oksbi|okaxis|paytm|apl|ibl|sbi|icici|axis|upi|postbank|jupiteraxis|gpay|phonepe)\b', re.IGNORECASE),
    "URL": re.compile(r'https?://[^\s<>"{}|\^~\[\]`]+|(?:[a-zA-Z0-9-]+\.)+(?:com|org|net|help|xyz|top|info|site|cc|tk|cfd|in|co|biz|live|store|work|download|zip)[^\s<>"{}|\^~\[\]`]*', re.IGNORECASE),
    "IPV4": re.compile(r'\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b'),
    "IPV6": re.compile(r'\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\b'),
    "PHONE": re.compile(r'(?:\+?91[\s-]?)?[6-9]\d{9}\b|\b(?:\+1[\s-]?)?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}\b'),
    "CRYPTO_BTC": re.compile(r'\b(?:1[a-km-zA-HJ-NP-Z1-9]{25,34}|3[a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[a-zA-HJ-NP-Z0-9]{39,59})\b'),
    "CRYPTO_ETH": re.compile(r'\b0x[a-fA-F0-9]{40}\b'),
}

# Heuristic Social Engineering & Threat Language Patterns
URGENCY_REGEX = re.compile(r'\b(urgent|immediately|block|blocked|suspended|expired|expiration|24 hours|deactivated|action required|penalty|fine|arrest|legal action|terminate)\b', re.IGNORECASE)
CREDENTIAL_REGEX = re.compile(r'\b(kyc|update|verify|login|password|passcode|pin|otp|netbanking|account|card|credential|security)\b', re.IGNORECASE)
PAYMENT_REGEX = re.compile(r'\b(pay|transfer|deposit|refund|lottery|reward|cashback|amount|credited|debited|rupees|inr|rs\.?|prize)\b', re.IGNORECASE)
IMPERSONATION_REGEX = re.compile(r'\b(sbi|hdfc|icici|paytm|electricity|customer care|bank|telecom|government|police|income tax|telecom provider)\b', re.IGNORECASE)

def get_context_snippet(text: str, start: int, end: int, window: int = 25) -> str:
    s = max(0, start - window)
    e = min(len(text), end + window)
    snippet = text[s:e].replace('\n', ' ')
    if s > 0:
        snippet = "..." + snippet
    if e < len(text):
        snippet = snippet + "..."
    return snippet

async def analyze_message_intelligence(raw_message: str) -> MessageAnalysisResponse:
    cleaned = raw_message.strip()

    if not cleaned:
        return MessageAnalysisResponse(
            message=raw_message,
            valid=False,
            phones=[],
            urls=[],
            domains=[],
            ips=[],
            emails=[],
            upi_ids=[],
            crypto_addresses=[],
            keywords=[],
            social_engineering_indicators=[],
            risk_indicators=[],
            risk_score=0,
            risk_level="LOW",
            reasons=["Empty message text submitted."],
            source="FraudShield Message IOC Extractor",
            warnings=["No text submitted for IOC extraction."]
        )

    phones: list[ExtractedIOC] = []
    urls: list[ExtractedIOC] = []
    domains: list[ExtractedIOC] = []
    ips: list[ExtractedIOC] = []
    emails: list[ExtractedIOC] = []
    upi_ids: list[ExtractedIOC] = []
    crypto_addresses: list[ExtractedIOC] = []
    keywords_found: set[str] = set()

    social_indicators: list[MessageIndicator] = []
    risk_indicators: list[MessageIndicator] = []
    reasons: list[str] = []
    warnings: list[str] = []

    # 1. Deterministic Extraction for UPI
    for m in REGEX_PATTERNS["UPI"].finditer(cleaned):
        val = m.group(0)
        upi_ids.append(ExtractedIOC(
            value=val,
            type="UPI",
            context=get_context_snippet(cleaned, m.start(), m.end()),
            start_pos=m.start(),
            end_pos=m.end()
        ))

    # 2. Deterministic Extraction for Emails
    for m in REGEX_PATTERNS["EMAIL"].finditer(cleaned):
        val = m.group(0)
        # Avoid duplicate if matched by UPI
        if not any(u.value.lower() == val.lower() for u in upi_ids):
            emails.append(ExtractedIOC(
                value=val,
                type="EMAIL",
                context=get_context_snippet(cleaned, m.start(), m.end()),
                start_pos=m.start(),
                end_pos=m.end()
            ))

    # 3. Deterministic Extraction for URLs & Domains
    for m in REGEX_PATTERNS["URL"].finditer(cleaned):
        val = m.group(0)
        urls.append(ExtractedIOC(
            value=val,
            type="URL",
            context=get_context_snippet(cleaned, m.start(), m.end()),
            start_pos=m.start(),
            end_pos=m.end()
        ))

        # Extract root domain from URL if available
        host_match = re.search(r'//([^/:]+)|(?:\b|^)([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)', val)
        if host_match:
            dom_val = (host_match.group(1) or host_match.group(2) or "").split(':')[0]
            if dom_val and not any(d.value.lower() == dom_val.lower() for d in domains):
                domains.append(ExtractedIOC(
                    value=dom_val,
                    type="DOMAIN",
                    context=f"Domain extracted from URL {val}",
                    start_pos=m.start(),
                    end_pos=m.end()
                ))

    # 4. Deterministic Extraction for IPv4 / IPv6
    for m in REGEX_PATTERNS["IPV4"].finditer(cleaned):
        val = m.group(0)
        ips.append(ExtractedIOC(
            value=val,
            type="IP",
            context=get_context_snippet(cleaned, m.start(), m.end()),
            start_pos=m.start(),
            end_pos=m.end()
        ))

    for m in REGEX_PATTERNS["IPV6"].finditer(cleaned):
        val = m.group(0)
        if not any(i.value == val for i in ips):
            ips.append(ExtractedIOC(
                value=val,
                type="IP",
                context=get_context_snippet(cleaned, m.start(), m.end()),
                start_pos=m.start(),
                end_pos=m.end()
            ))

    # 5. Deterministic Extraction for Phones
    for m in REGEX_PATTERNS["PHONE"].finditer(cleaned):
        val = m.group(0)
        # Verify not part of IP address or timestamp
        if not any(val in i.value for i in ips):
            phones.append(ExtractedIOC(
                value=val,
                type="PHONE",
                context=get_context_snippet(cleaned, m.start(), m.end()),
                start_pos=m.start(),
                end_pos=m.end()
            ))

    # 6. Deterministic Extraction for Crypto Addresses
    for m in REGEX_PATTERNS["CRYPTO_BTC"].finditer(cleaned):
        val = m.group(0)
        crypto_addresses.append(ExtractedIOC(
            value=val,
            type="CRYPTO",
            context=get_context_snippet(cleaned, m.start(), m.end()),
            start_pos=m.start(),
            end_pos=m.end()
        ))

    for m in REGEX_PATTERNS["CRYPTO_ETH"].finditer(cleaned):
        val = m.group(0)
        if not any(c.value == val for c in crypto_addresses):
            crypto_addresses.append(ExtractedIOC(
                value=val,
                type="CRYPTO",
                context=get_context_snippet(cleaned, m.start(), m.end()),
                start_pos=m.start(),
                end_pos=m.end()
            ))

    # 7. Pattern / Social Engineering & Threat Language Analysis
    for m in URGENCY_REGEX.finditer(cleaned):
        kw = m.group(0).lower()
        keywords_found.add(kw)
        social_indicators.append(MessageIndicator(
            category="URGENCY",
            name="High Pressure / Urgency Language",
            matched_text=m.group(0),
            severity="HIGH"
        ))

    for m in CREDENTIAL_REGEX.finditer(cleaned):
        kw = m.group(0).lower()
        keywords_found.add(kw)
        risk_indicators.append(MessageIndicator(
            category="CREDENTIAL_LURE",
            name="Credential / Security Verification Lure",
            matched_text=m.group(0),
            severity="HIGH"
        ))

    for m in PAYMENT_REGEX.finditer(cleaned):
        kw = m.group(0).lower()
        keywords_found.add(kw)
        risk_indicators.append(MessageIndicator(
            category="PAYMENT_REQUEST",
            name="Financial Payment / Refund Lure",
            matched_text=m.group(0),
            severity="MEDIUM"
        ))

    for m in IMPERSONATION_REGEX.finditer(cleaned):
        kw = m.group(0).lower()
        keywords_found.add(kw)
        social_indicators.append(MessageIndicator(
            category="SOCIAL_ENGINEERING",
            name="Entity Impersonation Trigger",
            matched_text=m.group(0),
            severity="MEDIUM"
        ))

    # 8. Deduplicate & Calculate Risk Score
    risk_score = 10  # Base text score

    if phones:
        risk_score += 15
        reasons.append(f"Extracted {len(phones)} telephone number IOC(s).")

    if urls:
        risk_score += 25
        reasons.append(f"Extracted {len(urls)} URL / domain hyperlink IOC(s).")

    if upi_ids:
        risk_score += 25
        reasons.append(f"Extracted {len(upi_ids)} UPI / VPA financial handle IOC(s).")

    if ips:
        risk_score += 20
        reasons.append(f"Extracted {len(ips)} IP address gateway IOC(s).")

    if emails:
        risk_score += 10
        reasons.append(f"Extracted {len(emails)} email address IOC(s).")

    if crypto_addresses:
        risk_score += 30
        reasons.append(f"Extracted {len(crypto_addresses)} cryptocurrency wallet address IOC(s).")

    if any(i.category == "URGENCY" for i in social_indicators):
        risk_score += 15
        reasons.append("High pressure / urgency threat language detected.")

    if any(i.category == "CREDENTIAL_LURE" for i in risk_indicators):
        risk_score += 18
        reasons.append("Credential harvesting / KYC verification lure detected.")

    if any(i.category == "PAYMENT_REQUEST" for i in risk_indicators):
        risk_score += 15
        reasons.append("Financial payment / refund lure detected.")

    if not reasons:
        reasons.append("Plain text payload analyzed. No high-risk IOCs or social engineering triggers detected.")

    if risk_score > 98:
        risk_score = 98

    # Determine Risk Level
    if risk_score >= 80:
        risk_level = "CRITICAL"
    elif risk_score >= 65:
        risk_level = "HIGH"
    elif risk_score >= 45:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return MessageAnalysisResponse(
        message=cleaned,
        valid=True,
        phones=phones,
        urls=urls,
        domains=domains,
        ips=ips,
        emails=emails,
        upi_ids=upi_ids,
        crypto_addresses=crypto_addresses,
        keywords=sorted(list(keywords_found)),
        social_engineering_indicators=social_indicators,
        risk_indicators=risk_indicators,
        risk_score=risk_score,
        risk_level=risk_level,
        reasons=reasons,
        source="FraudShield Message IOC Extractor",
        warnings=warnings
    )
