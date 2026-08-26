import os
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import FileResponse

from app.schemas.report import ReportGenerationRequest, ReportGenerationResponse
from app.services.report_service import generate_investigation_report, REPORTS_DIR

router = APIRouter(prefix="/api/v1/reports", tags=["Final Investigation Report Generation"])

@router.post(
    "/generate",
    response_model=ReportGenerationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Generate Comprehensive Forensic Investigation Report",
    description="Combines case evidence, phone intel, URL intel, message IOCs, IP/location intel, correlation graph, AI Analyst brief, and chain of custody into professional PDF and JSON reports."
)
async def create_report(request: ReportGenerationRequest):
    if not request.case_id or not request.case_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="case_id parameter is required and cannot be empty."
        )

    try:
        res = generate_investigation_report(request)
        return res
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating investigation report: {str(e)}"
        )

@router.get(
    "/{report_id}/pdf",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Download Generated PDF Forensic Investigation Report",
    description="Streams the generated professional PDF report document."
)
async def get_report_pdf(report_id: str):
    pdf_path = os.path.join(REPORTS_DIR, f"{report_id}.pdf")
    if not os.path.exists(pdf_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"PDF report file '{report_id}.pdf' not found."
        )
    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"FraudShield_Investigation_Report_{report_id}.pdf"
    )

@router.get(
    "/{report_id}/json",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Export Structured JSON Investigation Report",
    description="Downloads structured JSON report containing all case evidence and intelligence vectors."
)
async def get_report_json(report_id: str):
    json_path = os.path.join(REPORTS_DIR, f"{report_id}.json")
    if not os.path.exists(json_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"JSON report file '{report_id}.json' not found."
        )
    return FileResponse(
        json_path,
        media_type="application/json",
        filename=f"FraudShield_Investigation_Report_{report_id}.json"
    )
