from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., description="Suspicious URL to analyze (e.g. http://sbi-kyc-verify-update.help/login.php)")

class UrlIndicator(BaseModel):
    name: str = Field(..., description="Indicator description (e.g. Raw IP Hostname)")
    status: str = Field(..., description="Indicator status: VERIFIED | POTENTIAL_INDICATOR | WARNING | UNAVAILABLE")
    description: str = Field(..., description="Detailed technical signal note")
    severity: str = Field(..., description="LOW | MEDIUM | HIGH | CRITICAL")

class ThreatReputation(BaseModel):
    provider_configured: bool = Field(default=False)
    status: str = Field(default="Threat reputation provider not configured.")
    vendor: str = Field(default="Unconfigured")
    reputation_score: Optional[int] = Field(default=None)

class UrlAnalysisResponse(BaseModel):
    url: str
    valid: bool
    scheme: str
    hostname: str
    domain: str
    tld: str
    port: Optional[int] = None
    path: str
    query_params: Dict[str, Any] = Field(default_factory=dict)
    resolved_ip: str
    dns_info: Dict[str, Any] = Field(default_factory=dict)
    tls_available: bool
    redirect_count: int
    redirect_chain: List[str] = Field(default_factory=list)
    final_url: str
    indicators: List[UrlIndicator] = Field(default_factory=list)
    threat_reputation: ThreatReputation
    risk_score: int
    risk_level: str
    reasons: List[str] = Field(default_factory=list)
    source: str
    warnings: List[str] = Field(default_factory=list)
