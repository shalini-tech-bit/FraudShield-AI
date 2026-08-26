from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ExtractedIOC(BaseModel):
    value: str = Field(..., description="Extracted indicator value")
    type: str = Field(..., description="PHONE | URL | DOMAIN | IP | EMAIL | UPI | CRYPTO")
    context: Optional[str] = Field(None, description="Surrounding text snippet for forensic reference")
    start_pos: Optional[int] = Field(None, description="Character start index in raw message")
    end_pos: Optional[int] = Field(None, description="Character end index in raw message")

class MessageIndicator(BaseModel):
    category: str = Field(..., description="SOCIAL_ENGINEERING | CREDENTIAL_LURE | PAYMENT_REQUEST | URGENCY")
    name: str = Field(..., description="Indicator classification name")
    matched_text: str = Field(..., description="Matched pattern string")
    severity: str = Field(..., description="LOW | MEDIUM | HIGH | CRITICAL")

class MessageAnalysisRequest(BaseModel):
    message: str = Field(..., description="Raw message, SMS, WhatsApp, or text payload to analyze")

class MessageAnalysisResponse(BaseModel):
    message: str
    valid: bool
    phones: List[ExtractedIOC] = Field(default_factory=list)
    urls: List[ExtractedIOC] = Field(default_factory=list)
    domains: List[ExtractedIOC] = Field(default_factory=list)
    ips: List[ExtractedIOC] = Field(default_factory=list)
    emails: List[ExtractedIOC] = Field(default_factory=list)
    upi_ids: List[ExtractedIOC] = Field(default_factory=list)
    crypto_addresses: List[ExtractedIOC] = Field(default_factory=list)
    keywords: List[str] = Field(default_factory=list)
    social_engineering_indicators: List[MessageIndicator] = Field(default_factory=list)
    risk_indicators: List[MessageIndicator] = Field(default_factory=list)
    risk_score: int
    risk_level: str
    reasons: List[str] = Field(default_factory=list)
    source: str = Field(default="FraudShield Message IOC Extractor")
    warnings: List[str] = Field(default_factory=list)
