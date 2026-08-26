from fastapi import APIRouter, HTTPException, status
from app.schemas.phone import PhoneAnalysisRequest, PhoneAnalysisResponse
from app.services.phone_intelligence import analyze_phone_number

router = APIRouter(prefix="/api/v1/phone", tags=["Phone Intelligence"])

@router.post(
    "/analyze",
    response_model=PhoneAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze Phone Number Intelligence",
    description="Parses, normalizes E.164 formats, validates ITU syntax, and performs phone lookup provider intelligence."
)
async def analyze_phone(request: PhoneAnalysisRequest):
    if not request.phone_number or not request.phone_number.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="phone_number parameter is required and cannot be empty."
        )

    try:
        result = await analyze_phone_number(request.phone_number)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing phone intelligence lookup: {str(e)}"
        )
