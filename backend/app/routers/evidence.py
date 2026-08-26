from typing import Optional
from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form
from app.schemas.evidence import (
    EvidenceItemResponse,
    IntegrityVerificationResponse,
    SealEvidenceRequest
)
from app.services.evidence_service import (
    store_and_register_evidence,
    get_evidence_by_id,
    verify_evidence_integrity,
    seal_evidence_item
)

router = APIRouter(prefix="/api/v1/evidence", tags=["Digital Evidence & Chain of Custody"])

@router.post(
    "/upload",
    response_model=EvidenceItemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload Investigation Evidence",
    description="Stores evidence file safely, computes SHA-256 hash, and initializes immutable chain of custody log."
)
async def upload_evidence(
    file: UploadFile = File(...),
    case_id: str = Form(...),
    source: Optional[str] = Form(None)
):
    if not case_id or not case_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="case_id parameter is required and cannot be empty."
        )

    try:
        content_bytes = await file.read()
        item = await store_and_register_evidence(
            file_bytes=content_bytes,
            original_filename=file.filename or "evidence.txt",
            case_id=case_id,
            source=source
        )
        return item
    except ValueError as ve:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error uploading evidence: {str(e)}"
        )

@router.get(
    "/{evidence_id}",
    response_model=EvidenceItemResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Evidence Item Details & Custody Timeline",
    description="Retrieves evidence metadata, SHA-256 hash, and full chain of custody log."
)
async def get_evidence(evidence_id: str):
    item = get_evidence_by_id(evidence_id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence item '{evidence_id}' not found in vault."
        )
    return item

@router.get(
    "/{evidence_id}/integrity",
    response_model=IntegrityVerificationResponse,
    status_code=status.HTTP_200_OK,
    summary="Verify Evidence Cryptographic Integrity",
    description="Reads stored file bytes, re-computes SHA-256 hash, and compares against authoritative recorded hash."
)
async def check_evidence_integrity(evidence_id: str):
    try:
        res = verify_evidence_integrity(evidence_id)
        return res
    except KeyError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence item '{evidence_id}' not found in vault."
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error verifying integrity: {str(e)}"
        )

@router.post(
    "/{evidence_id}/seal",
    response_model=EvidenceItemResponse,
    status_code=status.HTTP_200_OK,
    summary="Seal Evidence Item in Vault",
    description="Marks evidence status as SEALED and appends immutable SEALED event to custody timeline."
)
async def seal_evidence(evidence_id: str, request: SealEvidenceRequest):
    try:
        item = seal_evidence_item(
            evidence_id=evidence_id,
            actor=request.actor or "Investigator FS-SOC-09",
            notes=request.notes or "Sealed for forensic preservation"
        )
        return item
    except KeyError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence item '{evidence_id}' not found in vault."
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error sealing evidence: {str(e)}"
        )
