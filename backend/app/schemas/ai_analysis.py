from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class AIAnalysisRequest(BaseModel):
    case_id: str = Field(..., description="Unique case identifier (e.g. FS-2026-8842)")
    phone_data: Optional[Dict[str, Any]] = Field(None, description="Phone Intelligence metadata")
    url_data: Optional[Dict[str, Any]] = Field(None, description="URL Intelligence metadata")
    message_data: Optional[Dict[str, Any]] = Field(None, description="Message / IOC Extraction metadata")
    correlation_graph: Optional[Dict[str, Any]] = Field(None, description="Evidence correlation graph dictionary")
    additional_evidence: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="Additional evidence items")

class AIAnalysisResponse(BaseModel):
    case_id: str
    configured: bool = Field(..., description="True if LLM provider API key is configured")
    status: str = Field(..., description="Status description: AI analysis completed | AI analyst not configured | Error")
    assessment: str = Field(default="", description="High-level forensic AI assessment narrative")
    key_indicators: List[str] = Field(default_factory=list, description="Extracted key indicators list")
    evidence_summary: List[str] = Field(default_factory=list, description="Structured evidence summary list")
    correlations: List[str] = Field(default_factory=list, description="Correlated entity relationships")
    recommended_verification: List[str] = Field(default_factory=list, description="Recommended verification actions")
    risk_interpretation: str = Field(default="", description="AI explanation of existing deterministic risk score")
    confidence: float = Field(default=0.85, description="AI assessment confidence score (0.0 - 1.0)")
    limitations: List[str] = Field(default_factory=list, description="Investigative boundaries & evidence limitations")
    source: str = Field(default="FraudShield AI Neural Core Analyst")
    warnings: List[str] = Field(default_factory=list)
