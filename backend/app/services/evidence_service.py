import os
import re
import uuid
import hashlib
import datetime
from typing import Dict, Any, List, Optional, Tuple

from app.schemas.evidence import (
    EvidenceItemResponse,
    CustodyEvent,
    IntegrityVerificationResponse
)

STORAGE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "storage", "evidence")
os.makedirs(STORAGE_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".txt", ".csv", ".json", ".pdf", ".png", ".jpg", ".jpeg"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB limit

# In-memory store for metadata (persistent during server runtime)
EVIDENCE_STORE: Dict[str, EvidenceItemResponse] = {}

def sanitize_filename(filename: str) -> str:
    # Path traversal protection
    clean_base = os.path.basename(filename)
    clean_name = re.sub(r'[^a-zA-Z0-9_.-]', '_', clean_base)
    return clean_name or "evidence_file.txt"

def get_file_extension(filename: str) -> str:
    return os.path.splitext(filename)[1].lower()

def format_file_size(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    elif size_bytes < 1024 * 1024:
        return f"{(size_bytes / 1024):.1f} KB"
    else:
        return f"{(size_bytes / (1024 * 1024)):.2f} MB"

def compute_sha256(content_bytes: bytes) -> str:
    return hashlib.sha256(content_bytes).hexdigest()

def get_current_utc_timestamp() -> str:
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

async def store_and_register_evidence(
    file_bytes: bytes,
    original_filename: str,
    case_id: str,
    source: Optional[str] = None
) -> EvidenceItemResponse:
    # 1. File Size Validation
    size_bytes = len(file_bytes)
    if size_bytes == 0:
        raise ValueError("File content is empty.")
    if size_bytes > MAX_FILE_SIZE:
        raise ValueError(f"File size ({format_file_size(size_bytes)}) exceeds maximum limit of 10 MB.")

    # 2. File Extension & Type Validation
    clean_name = sanitize_filename(original_filename)
    ext = get_file_extension(clean_name)
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File extension '{ext}' is not authorized. Supported formats: TXT, CSV, JSON, PDF, PNG, JPG.")

    # 3. Deterministic SHA-256 Hashing
    calculated_sha256 = compute_sha256(file_bytes)

    # 4. Generate Backend Evidence ID & File Path
    evidence_id = f"EVD-FS-{uuid.uuid4().hex[:8].upper()}"
    file_storage_path = os.path.join(STORAGE_DIR, f"{evidence_id}.dat")

    with open(file_storage_path, "wb") as f:
        f.write(file_bytes)

    now_timestamp = get_current_utc_timestamp()
    source_channel = source.strip() if source and source.strip() else "Investigator Direct Upload"

    # 5. Build Initial Custody Timeline Events
    evt_collected = CustodyEvent(
        event_id=f"EVT-{uuid.uuid4().hex[:6].upper()}",
        evidence_id=evidence_id,
        timestamp=now_timestamp,
        event_type="COLLECTED",
        actor="Investigator FS-SOC-09",
        description=f"Evidence file '{clean_name}' ({format_file_size(size_bytes)}) ingested into vault.",
        hash_reference=calculated_sha256
    )

    evt_hashed = CustodyEvent(
        event_id=f"EVT-{uuid.uuid4().hex[:6].upper()}",
        evidence_id=evidence_id,
        timestamp=now_timestamp,
        event_type="HASHED",
        actor="FraudShield Cryptographic Core",
        description=f"Authoritative SHA-256 hash generated: {calculated_sha256}",
        hash_reference=calculated_sha256
    )

    item = EvidenceItemResponse(
        evidence_id=evidence_id,
        case_id=case_id.strip(),
        original_filename=clean_name,
        file_type=ext.replace(".", "").upper(),
        file_size_bytes=size_bytes,
        file_size_formatted=format_file_size(size_bytes),
        sha256=calculated_sha256,
        created_at=now_timestamp,
        uploaded_at=now_timestamp,
        source=source_channel,
        status="COLLECTED",
        integrity_status="VERIFIED",
        custody_timeline=[evt_collected, evt_hashed]
    )

    EVIDENCE_STORE[evidence_id] = item
    return item

def get_evidence_by_id(evidence_id: str) -> Optional[EvidenceItemResponse]:
    return EVIDENCE_STORE.get(evidence_id)

def verify_evidence_integrity(evidence_id: str) -> IntegrityVerificationResponse:
    item = get_evidence_by_id(evidence_id)
    if not item:
        raise KeyError(f"Evidence ID '{evidence_id}' not found in vault.")

    file_storage_path = os.path.join(STORAGE_DIR, f"{evidence_id}.dat")
    now_timestamp = get_current_utc_timestamp()

    if not os.path.exists(file_storage_path):
        item.integrity_status = "INTEGRITY MISMATCH"
        return IntegrityVerificationResponse(
            evidence_id=evidence_id,
            recorded_sha256=item.sha256,
            calculated_sha256="FILE_NOT_FOUND",
            integrity_status="INTEGRITY MISMATCH",
            verification_timestamp=now_timestamp,
            details="Storage file missing from vault disk."
        )

    with open(file_storage_path, "rb") as f:
        stored_bytes = f.read()

    current_sha256 = compute_sha256(stored_bytes)
    is_valid = (current_sha256.lower() == item.sha256.lower())

    if is_valid:
        item.integrity_status = "VERIFIED"
        return IntegrityVerificationResponse(
            evidence_id=evidence_id,
            recorded_sha256=item.sha256,
            calculated_sha256=current_sha256,
            integrity_status="VERIFIED",
            verification_timestamp=now_timestamp,
            details="SHA-256 hash matches authoritative vault hash. Evidence integrity confirmed."
        )
    else:
        item.integrity_status = "INTEGRITY MISMATCH"
        return IntegrityVerificationResponse(
            evidence_id=evidence_id,
            recorded_sha256=item.sha256,
            calculated_sha256=current_sha256,
            integrity_status="INTEGRITY MISMATCH",
            verification_timestamp=now_timestamp,
            details="CRITICAL: Stored file hash does not match recorded SHA-256 hash! Tampering detected."
        )

def seal_evidence_item(evidence_id: str, actor: str, notes: str) -> EvidenceItemResponse:
    item = get_evidence_by_id(evidence_id)
    if not item:
        raise KeyError(f"Evidence ID '{evidence_id}' not found in vault.")

    now_timestamp = get_current_utc_timestamp()
    item.status = "SEALED"

    seal_event = CustodyEvent(
        event_id=f"EVT-{uuid.uuid4().hex[:6].upper()}",
        evidence_id=evidence_id,
        timestamp=now_timestamp,
        event_type="SEALED",
        actor=actor,
        description=f"Evidence sealed in vault. Justification: {notes}",
        hash_reference=item.sha256
    )

    item.custody_timeline.append(seal_event)
    return item
