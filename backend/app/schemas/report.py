from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ReportGenerationRequest(BaseModel):
    case_id: str = Field(..., description="Unique case identifier (e.g. FS-2026-8842)")
    case_data: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Case metadata")
    evidence: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="Ingested evidence items list")
    phone_intelligence: Optional[Dict[str, Any]] = Field(default=None, description="Phone Intelligence results")
    url_intelligence: Optional[Dict[str, Any]] = Field(default=None, description="URL Intelligence results")
    message_intelligence: Optional[Dict[str, Any]] = Field(default=None, description="Message / IOC Extraction results")
    ip_intelligence: Optional[Dict[str, Any]] = Field(default=None, description="IP & Location Intelligence results")
    location_intelligence: Optional[Dict[str, Any]] = Field(default=None, description="Location Intelligence parameters")
    correlation_graph: Optional[Dict[str, Any]] = Field(default=None, description="Evidence Correlation Graph")
    ai_analysis: Optional[Dict[str, Any]] = Field(default=None, description="AI Forensic Analyst brief")
    risk_assessment: Optional[Dict[str, Any]] = Field(default=None, description="Rule-based risk assessment details")
    chain_of_custody: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="Custody timeline events")

class ReportGenerationResponse(BaseModel):
    report_id: str
    case_id: str
    pdf_url: str
    json_url: str
    created_at: str
    status: str = Field(..., description="READY | FAILED | GENERATING")
    title: str = Field(..., description="Report title")
    disclaimer: str = Field(
        default="Forensic-oriented investigation report. Does not represent automated legal admissibility."
    )
