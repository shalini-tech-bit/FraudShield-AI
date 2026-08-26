from typing import List, Optional
from pydantic import BaseModel, Field

class CustodyEvent(BaseModel):
    event_id: str = Field(..., description="Unique event identifier (e.g. EVT-8812)")
    evidence_id: str = Field(..., description="Parent evidence identifier")
    timestamp: str = Field(..., description="ISO 8601 UTC timestamp")
    event_type: str = Field(..., description="COLLECTED | HASHED | ANALYZED | CORRELATED | REVIEWED | SEALED | ARCHIVED")
    actor: str = Field(..., description="Investigator or system process ID")
    description: str = Field(..., description="Detailed description of custody action")
    hash_reference: str = Field(..., description="Authoritative SHA-256 hash at event time")

class EvidenceItemResponse(BaseModel):
    evidence_id: str
    case_id: str
    original_filename: str
    file_type: str
    file_size_bytes: int
    file_size_formatted: str
    sha256: str
    created_at: str
    uploaded_at: str
    source: str
    status: str = Field(..., description="COLLECTED | ANALYZING | REVIEWED | SEALED | ARCHIVED")
    integrity_status: str = Field(..., description="VERIFIED | INTEGRITY MISMATCH | UNVERIFIED")
    custody_timeline: List[CustodyEvent] = Field(default_factory=list)

class IntegrityVerificationResponse(BaseModel):
    evidence_id: str
    recorded_sha256: str
    calculated_sha256: str
    integrity_status: str = Field(..., description="VERIFIED | INTEGRITY MISMATCH")
    verification_timestamp: str
    details: str

class SealEvidenceRequest(BaseModel):
    actor: Optional[str] = Field("Investigator FS-SOC-09", description="Investigator performing seal action")
    notes: Optional[str] = Field("Sealed for forensic custody preservation", description="Sealing justification notes")
