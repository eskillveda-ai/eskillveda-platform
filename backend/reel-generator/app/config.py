import os
from pydantic_settings import BaseSettings
from pathlib import Path

# Resolve base directories
BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseSettings):
    GOOGLE_API_KEY: str = ""
    PEXELS_API_KEY: str = ""
    PORT: int = 8002
    HOST: str = "127.0.0.1"
    
    # Media output and temp directories
    OUTPUT_DIR: str = str(BASE_DIR / "outputs")
    TEMP_DIR: str = str(BASE_DIR / "temp")
    
    # Default model
    GEMINI_MODEL: str = "gemini-2.0-flash"  # or gemini-2.5-flash / gemini-1.5-flash
    
    # Sarvam AI API for Indian languages & voices
    SARVAM_API_KEY: str = "sk_5ucb2imz_fEyUD1ASTFYENE7YrnrM25st"
    
    # Tavily Web Search API for contextual grounding
    TAVILY_API_KEY: str = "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"

    class Config:
        env_file = str(BASE_DIR / ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()

# Ensure directories exist
os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
os.makedirs(settings.TEMP_DIR, exist_ok=True)
