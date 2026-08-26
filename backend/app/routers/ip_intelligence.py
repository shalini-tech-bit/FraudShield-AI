from fastapi import APIRouter, HTTPException, status
from app.schemas.ip_intelligence import IpAnalysisRequest, IpAnalysisResponse
from app.services.ip_intelligence import analyze_ip_intelligence

router = APIRouter(prefix="/api/v1/ip", tags=["IP & Location Intelligence Module"])

@router.post(
    "/analyze",
    response_model=IpAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze IPv4 / IPv6 Geolocation Intelligence",
    description="Validates IP address and retrieves approximate IP-associated geolocation, ISP, ASN, and organizational metadata."
)
async def analyze_ip(request: IpAnalysisRequest):
    if not request.ip or not request.ip.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="ip parameter is required and cannot be empty."
        )

    try:
        res = await analyze_ip_intelligence(request.ip)
        return res
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing IP geolocation analysis: {str(e)}"
        )
