from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers.phone import router as phone_router
from app.routers.url import router as url_router
from app.routers.correlation import router as correlation_router
from app.routers.message import router as message_router
from app.routers.ai_analysis import router as ai_router
from app.routers.ip_intelligence import router as ip_router
from app.routers.evidence import router as evidence_router
from app.routers.report import router as report_router

app = FastAPI(
    title="FraudShield AI - Forensic Intelligence Backend",
    version="1.0.0",
    description="Python FastAPI backend providing real phone, URL, message IOC extraction, IP geolocation, evidence correlation, digital evidence vault, AI forensic analyst, and PDF/JSON report generation endpoints."
)

# CORS setup
origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(phone_router)
app.include_router(url_router)
app.include_router(correlation_router)
app.include_router(message_router)
app.include_router(ai_router)
app.include_router(ip_router)
app.include_router(evidence_router)
app.include_router(report_router)

@app.get("/health", tags=["Health"])
@app.get("/api/v1/health", tags=["Health"])
async def health_check():
    return {
        "status": "online",
        "service": "FraudShield AI Backend",
        "version": "1.0.0",
        "provider_configured": bool(settings.PHONE_LOOKUP_API_KEY and settings.PHONE_LOOKUP_API_KEY != "your_api_key_here")
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
