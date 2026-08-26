from typing import List, Optional
from pydantic import BaseModel, Field

class IpAnalysisRequest(BaseModel):
    ip: str = Field(..., description="IPv4 or IPv6 address to analyze (e.g. 103.224.18.90)")

class IpAnalysisResponse(BaseModel):
    ip_address: str
    version: str = Field(..., description="IPv4 | IPv6 | Invalid")
    valid: bool
    country: str = Field(default="Unknown")
    country_code: str = Field(default="N/A")
    region: str = Field(default="Unknown")
    city: str = Field(default="Unknown")
    latitude: Optional[float] = Field(default=None)
    longitude: Optional[float] = Field(default=None)
    timezone: str = Field(default="UTC")
    isp: str = Field(default="Unknown ISP")
    organization: str = Field(default="Unknown Organization")
    asn: str = Field(default="N/A")
    source: str = Field(default="FraudShield IP Intelligence Module")
    confidence: float = Field(default=0.85, description="Confidence rating (0.0 - 1.0)")
    warnings: List[str] = Field(default_factory=list)
    provider_configured: bool = Field(default=False)
    disclaimer: str = Field(
        default="IP geolocation is approximate and does not establish physical presence."
    )
