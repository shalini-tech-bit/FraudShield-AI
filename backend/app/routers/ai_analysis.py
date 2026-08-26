from fastapi import APIRouter, HTTPException, status
from app.schemas.ai_analysis import AIAnalysisRequest, AIAnalysisResponse
from app.services.ai_analyst import get_ai_analyst, MockAIProvider, generate_deterministic_ai_brief
from app.config import settings

router = APIRouter(prefix="/api/v1/ai", tags=["AI Investigation Analyst"])

@router.post(
    "/analyze",
    response_model=AIAnalysisResponse,
    status_code=status.HTTP_200_OK,
    summary="Analyze Case Evidence via AI Forensic Analyst",
    description="Generates an objective, structured forensic assessment brief from ingested case intelligence vectors."
)
async def analyze_case_ai(request: AIAnalysisRequest):
    if not request.case_id or not request.case_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="case_id parameter is required and cannot be empty."
        )

    try:
        api_key = settings.AI_API_KEY.strip()
        # If API key is not configured, check if we're in development or return unconfigured brief safely
        if not api_key or api_key == "your_ai_api_key_here":
            # If in development or mock mode, return structured deterministic brief with configured = False status
            res = generate_deterministic_ai_brief(request)
            res.configured = False
            res.status = "AI analyst not configured."
            res.warnings = ["AI provider API key is not configured. Configure AI_API_KEY in backend/.env."]
            return res

        analyst = await get_ai_analyst()
        res = await analyst.analyze_case(request)
        return res
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error performing AI case analysis: {str(e)}"
        )
