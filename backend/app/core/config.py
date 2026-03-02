from typing import Optional, List
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    APP_NAME: str = "TryOnYou API"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite:///./tryonyou.db"

    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # HuggingFace & VTON
    ACTIVE_VTON_MODEL: str = "idm_vton" # idm_vton, ootd, kolors
    HF_TRYON_SPACE: str = "yisol/IDM-VTON"
    HF_KOLORS_SPACE: str = "Kwai-Kolors/Kolors-Virtual-Try-On"
    HF_TOKEN: Optional[str] = None
    REPLICATE_API_TOKEN: Optional[str] = None

    # Groq (AI Agent — llama-3.3-70b)
    GROQ_API_KEY: Optional[str] = None

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Storage
    UPLOAD_DIR: str = "uploads"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
