from fastapi import APIRouter, HTTPException, status
from app.schemas.correlation import CorrelationRequest, CorrelationGraphResponse
from app.services.correlation_engine import correlate_case_evidence

router = APIRouter(prefix="/api/v1/correlation", tags=["Evidence Correlation Engine"])

@router.post(
    "/analyze",
    response_model=CorrelationGraphResponse,
    status_code=status.HTTP_200_OK,
    summary="Correlate Investigation Case Evidence",
    description="Builds a deterministic, evidence-backed correlation graph combining Phone, URL, Domain, IP, Location, Carrier, and Financial indicators."
)
async def analyze_correlation(request: CorrelationRequest):
    if not request.case_id or not request.case_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="case_id parameter is required and cannot be empty."
        )

    try:
        graph = correlate_case_evidence(request)
        return graph
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing evidence correlation graph: {str(e)}"
        )
