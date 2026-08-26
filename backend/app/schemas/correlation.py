from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class CorrelationNode(BaseModel):
    id: str = Field(..., description="Unique node ID")
    label: str = Field(..., description="Human-readable node label")
    type: str = Field(..., description="CASE | PHONE | URL | DOMAIN | IP | LOCATION | CARRIER | UPI | EMAIL")
    details: Optional[str] = Field(None, description="Technical node description")
    risk_level: Optional[str] = Field("LOW", description="LOW | MEDIUM | HIGH | CRITICAL")

class CorrelationEdge(BaseModel):
    source: str = Field(..., description="Source node ID")
    target: str = Field(..., description="Target node ID")
    relation: str = Field(..., description="Relationship classification")
    evidence_ref: str = Field(..., description="Source evidence ID or identifier")
    confidence: float = Field(default=1.0, description="Correlation confidence score (0.0 - 1.0)")
    reason: str = Field(..., description="Deterministic justification for correlation edge")

class CorrelationRequest(BaseModel):
    case_id: str = Field(..., description="Case Identifier (e.g. FS-2026-8842)")
    phone_data: Optional[Dict[str, Any]] = Field(None, description="Phone Intelligence response dictionary")
    url_data: Optional[Dict[str, Any]] = Field(None, description="URL Intelligence response dictionary")
    extra_indicators: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="Extracted indicators list")

class CorrelationGraphResponse(BaseModel):
    case_id: str
    total_nodes: int
    total_edges: int
    nodes: List[CorrelationNode]
    edges: List[CorrelationEdge]
    correlated_insights: List[str] = Field(default_factory=list)
