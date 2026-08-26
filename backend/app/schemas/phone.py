from typing import List, Optional
from pydantic import BaseModel, Field

class PhoneAnalysisRequest(BaseModel):
    phone_number: str = Field(..., description="Phone number to analyze (e.g. +919876543210 or 9876543210)")

class LocationMetadata(BaseModel):
    associated_location: str = Field(..., description="Provider-reported region or country code")
    disclaimer: str = Field(
        default="Associated / Provider-reported location. Does NOT represent current physical or live GPS location.",
        description="Explaining location boundaries"
    )

class PhoneAnalysisResponse(BaseModel):
    phone_number: str
    valid: bool
    country: str
    country_code: str
    calling_code: str
    national_format: str
    international_format: str
    line_type: str
    carrier: str
    source: str
    provider_configured: bool
    confidence: str
    location_info: LocationMetadata
    warnings: List[str] = Field(default_factory=list)
