from fastapi import APIRouter, HTTPException, status
from app.schemas.url import UrlAnalysisRequest, UrlAnalysisResponse
from app.services.url_intelligence import analyze_url_intelligence

router = APIRouter(prefix="/api/v1/url", tags=["URL Intelligence"])

@router.post(
    "/analyze",
    response_model=UrlAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze Suspicious URL Intelligence",
    description="Parses, checks DNS resolution, probes TLS/HTTPS availability, and evaluates potential threat indicators."
)
async def analyze_url(request: UrlAnalysisRequest):
    if not request.url or not request.url.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="url parameter is required and cannot be empty."
        )

    try:
        result = await analyze_url_intelligence(request.url)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing URL intelligence lookup: {str(e)}"
        )
