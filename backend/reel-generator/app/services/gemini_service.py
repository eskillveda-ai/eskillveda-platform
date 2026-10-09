import json
import logging
import requests
from pydantic import BaseModel, Field
from typing import List
from app.config import settings

logger = logging.getLogger(__name__)

class SceneSchema(BaseModel):
    scene_number: int = Field(description="Sequential scene index starting from 1")
    duration_seconds: float = Field(description="Target video duration in seconds (typically 3 to 8 seconds)")
    pexels_search_query: str = Field(description="Vivid, simple 2-3 word query to search stock portrait videos on Pexels (e.g. 'businessman walking', 'neon abstract waves', 'focused student studying')")
    narration_segment: str = Field(description="The voiceover script spoken during this scene. Keep it highly engaging.")

class ReelResponseSchema(BaseModel):
    script_title: str = Field(description="A short, catchy title of the Reel")
    narration_text: str = Field(description="The entire vocal script as a continuous string")
    scenes: List[SceneSchema] = Field(description="Timeline breakdown of scenes")
    instagram_caption: str = Field(description="High-converting Instagram caption with hooks")
    hashtags: List[str] = Field(description="5 to 10 viral Instagram hashtags")

class GeminiService:
    @staticmethod
    def generate_reel_content(
        topic: str,
        tone: str = "Energetic",
        style: str = "Vibrant",
        target_length: int = 30,
        language: str = "en-IN",
        tavily_context: str = ""
    ) -> dict:
        """
        Calls Gemini API using structured output to brainstorm a vertical video concept
        grounded in Tavily live web intelligence, with Sarvam Indian language and tailored visual style.
        """
        api_key = settings.GOOGLE_API_KEY
        if not api_key:
            raise ValueError("GOOGLE_API_KEY is not set. Please update your backend .env file.")

        model = settings.GEMINI_MODEL
        
        # Determine language guidance
        lang_directive = "Write narration in fluent Indian English (natural, crisp technical tone)."
        if language == "hi-IN":
            lang_directive = "Write narration in engaging, viral Hindi / Hinglish (conversational tone for Indian tech students and professionals)."
        elif language == "ta-IN":
            lang_directive = "Write narration in natural, accessible Tamil (தமிழ்) tailored for tech learners."
        elif language == "te-IN":
            lang_directive = "Write narration in natural, engaging Telugu (తెలుగు)."
        elif language == "kn-IN":
            lang_directive = "Write narration in clear, accessible Kannada (ಕನ್ನಡ)."
        elif language == "mr-IN":
            lang_directive = "Write narration in clear Marathi (मराठी)."
        elif language == "bn-IN":
            lang_directive = "Write narration in engaging Bengali (বাংলা)."

        # Determine visual style guidance
        style_lower = (style or "").lower()
        if "architecture" in style_lower or "diagram" in style_lower:
            visual_directive = """
VISUAL STYLE: SYSTEM ARCHITECTURE & DIAGRAMS
- Each scene should depict clear architectural blueprints, dataflow diagrams, microservice topologies, vector pipeline nodes, or flowcharts.
- Suggest Pexels stock video queries that reflect tech nodes, circuit networks, data pipelines, coding blueprints, or server racks (e.g. 'circuit board data flow', 'digital network nodes', 'programming server infrastructure').
"""
        elif "real" in style_lower or "scenario" in style_lower or "photo" in style_lower:
            visual_directive = """
VISUAL STYLE: REAL-WORLD SCENARIO / PHOTOREALISTIC
- Each scene should depict realistic human scenarios in real workplaces, developer setups, laboratory beakers, terminal consoles, or conference discussions.
- Suggest Pexels queries matching real humans and tools (e.g. 'software engineer terminal screen', 'laboratory chemist beaker', 'office team collaboration').
"""
        elif "cartoon" in style_lower or "animation" in style_lower:
            visual_directive = """
VISUAL STYLE: CARTOONIST / 3D ISOMETRIC ANIMATION
- Each scene should evoke playful 3D isometric animations, colorful stylized vector graphics, and engaging visual metaphors.
- Suggest Pexels queries focusing on 3D motion graphics, colorful abstract shapes, or playful animated tech elements.
"""
        else:
            visual_directive = f"""
VISUAL STYLE: {style.upper()}
- Modern 9:16 vertical video aesthetic, high-contrast typography, and dynamic pacing.
"""

        # Build prompt with Tavily grounding context
        prompt = f"""
        You are an elite, viral YouTube Shorts & Reels Content Creator and Senior Mentor at eSkillVeda.
        Your task is to generate a vertical video (9:16 aspect ratio) concept, script, and visual roadmap based on the user's topic.

        USER TOPIC/IDEA: "{topic}"
        SPEAKER TONE: "{tone}"
        TARGET LANGUAGE: {language} ({lang_directive})
        TARGET DURATION: {target_length} seconds (Strict limit! Keep total scene durations near this value)
        
        {visual_directive}

        {tavily_context}

        CRITICAL RULES:
        1. Narration should be direct, captivating, with an irresistible hook in the first 2 seconds.
        2. Keep the script concise so it can be spoken in {target_length} seconds. Average speaking rate is 2.5 to 3 words per second.
        3. {lang_directive}
        4. For Pexels search queries, ensure they are simple, direct nouns/verbs (e.g. 'coding screen', 'digital network nodes', 'laboratory microscope') that find good stock video matches.
        5. Return exactly the required JSON format.
        """

        # Try Google GenAI SDK first
        try:
            from google import genai
            from google.genai import types
            
            logger.info("Calling Gemini using google-genai SDK...")
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ReelResponseSchema,
                    temperature=0.7,
                ),
            )
            if response.text:
                return json.loads(response.text)
        except Exception as e:
            logger.warning(f"Failed using google-genai SDK: {e}. Falling back to old google-generativeai...")

        # Fallback 1: Old google-generativeai SDK
        try:
            import google.generativeai as old_genai
            old_genai.configure(api_key=api_key)
            model_inst = old_genai.GenerativeModel(model)
            
            logger.info("Calling Gemini using google-generativeai SDK...")
            response = model_inst.generate_content(
                prompt,
                generation_config={
                    "response_mime_type": "application/json",
                    "response_schema": ReelResponseSchema
                }
            )
            if response.text:
                return json.loads(response.text)
        except Exception as e:
            logger.warning(f"Failed using old google-generativeai SDK: {e}. Falling back to direct REST request...")

        # Fallback 2: Raw HTTP API Request (highly resilient!)
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
                "responseSchema": {
                    "type": "OBJECT",
                    "properties": {
                        "script_title": {"type": "STRING"},
                        "narration_text": {"type": "STRING"},
                        "scenes": {
                            "type": "ARRAY",
                            "items": {
                                "type": "OBJECT",
                                "properties": {
                                    "scene_number": {"type": "INTEGER"},
                                    "duration_seconds": {"type": "NUMBER"},
                                    "pexels_search_query": {"type": "STRING"},
                                    "narration_segment": {"type": "STRING"}
                                },
                                "required": ["scene_number", "duration_seconds", "pexels_search_query", "narration_segment"]
                            }
                        },
                        "instagram_caption": {"type": "STRING"},
                        "hashtags": {
                            "type": "ARRAY",
                            "items": {"type": "STRING"}
                        }
                    },
                    "required": ["script_title", "narration_text", "scenes", "instagram_caption", "hashtags"]
                },
                "temperature": 0.7
            }
        }
        
        response = requests.post(url, json=payload)
        if response.status_code != 200:
            raise Exception(f"Gemini API request failed ({response.status_code}): {response.text}")
            
        data = response.json()
        try:
            text_response = data["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text_response)
        except (KeyError, IndexError, json.JSONDecodeError) as e:
            logger.error(f"Failed to parse REST response: {data}. Error: {e}")
            raise Exception("Failed to parse response structure from Gemini API.")
