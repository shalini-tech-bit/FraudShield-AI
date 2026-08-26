import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load .env file from backend directory if present
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env'))

class Settings(BaseSettings):
    PHONE_LOOKUP_API_KEY: str = ""
    PHONE_LOOKUP_PROVIDER: str = "abstractapi"
    URL_THREAT_INTEL_API_KEY: str = ""
    URL_THREAT_INTEL_PROVIDER: str = "virustotal"
    IP_GEO_PROVIDER: str = "ipapi"
    IP_GEO_API_KEY: str = ""
    AI_PROVIDER: str = "openai"
    AI_API_KEY: str = ""
    AI_MODEL: str = "gpt-4o-mini"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173"
    ENVIRONMENT: str = "development"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
