from dotenv import load_dotenv
import os

load_dotenv()

# Google Gemini Configuration (Primary: gemini-3.6-flash, Fallbacks: gemini-2.0-flash, gemini-1.5-flash)
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY") or os.getenv("VITE_GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

# Cohere API Configuration (Fallback provider)
COHERE_API_KEY = os.getenv("COHERE_API_KEY") or os.getenv("VITE_COHERE_API_KEY", "q3TnSdrPlDMn9fbDXgZhmGraPRMiWLzxkZo4NHtw")
COHERE_MODEL = os.getenv("COHERE_MODEL", "command-r-plus")

AUTH_SECRET_KEY = os.getenv("AUTH_SECRET_KEY", "eskillveda_auth_secret_key_987654321")