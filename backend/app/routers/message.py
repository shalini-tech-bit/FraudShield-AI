from fastapi import APIRouter, HTTPException, status
from app.schemas.message import MessageAnalysisRequest, MessageAnalysisResponse
from app.services.message_intelligence import analyze_message_intelligence

router = APIRouter(prefix="/api/v1/message", tags=["Message / IOC Extraction Engine"])

@router.post(
    "/analyze",
    response_model=MessageAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze Suspicious Text Message Payload",
    description="Extracts phone numbers, URLs, domains, IP addresses, emails, UPI VPAs, and threat keywords."
)
async def analyze_message(request: MessageAnalysisRequest):
    if not request.message or not request.message.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="message parameter is required and cannot be empty."
        )

    try:
        result = await analyze_message_intelligence(request.message)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing message IOC extraction: {str(e)}"
        )
