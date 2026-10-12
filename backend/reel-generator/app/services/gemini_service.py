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
        tavily_context: str = "",
        model: str = None
    ) -> dict:
        """
        Calls Gemini API (defaults to Gemini 3.8 Flash) using structured output to brainstorm a vertical video concept
        grounded in Tavily live web intelligence, with Sarvam Indian language and tailored visual style.
        Includes automated multi-tier fallback (gemini-3.8-flash -> 3.7-flash -> 3.5-flash -> 2.0-flash).
        """
        api_key = settings.GOOGLE_API_KEY
        if not api_key:
            raise ValueError("GOOGLE_API_KEY is not set. Please update your backend .env file.")

        primary_model = model or settings.GEMINI_MODEL or "gemini-3.8-flash"
        candidate_models = [
            primary_model,
            "gemini-3.8-flash",
            "gemini-3.7-flash",
            "gemini-3.5-flash",
            "gemini-2.5-flash",
            "gemini-2.0-flash",
            "gemini-flash-latest"
        ]
        # Deduplicate preserving order
        models_to_try = list(dict.fromkeys(candidate_models))
        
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
        You are an elite, viral YouTube Shorts & Reels Content Creator and Senior Mentor at eSkillVeda powered by Gemini 3.8.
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

        last_error = None
        for current_model in models_to_try:
            # 1. Try Google GenAI SDK
            try:
                from google import genai
                from google.genai import types
                
                logger.info(f"Calling Gemini (model: {current_model}) using google-genai SDK...")
                client = genai.Client(api_key=api_key)
                response = client.models.generate_content(
                    model=current_model,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=ReelResponseSchema,
                        temperature=0.7,
                    ),
                )
                if response.text:
                    res_json = json.loads(response.text)
                    if isinstance(res_json, dict) and res_json.get("script_title") and res_json.get("narration_text") and res_json.get("scenes"):
                        res_json["model_used"] = current_model
                        return res_json
                    else:
                        logger.warning(f"Incomplete JSON from {current_model} via google-genai SDK: {list(res_json.keys()) if isinstance(res_json, dict) else res_json}")
            except Exception as e:
                err_str = str(e)
                logger.warning(f"google-genai SDK failed with model {current_model}: {err_str}")
                if "429" in err_str or "503" in err_str or "RESOURCE_EXHAUSTED" in err_str or "quota" in err_str.lower():
                    last_error = err_str
                    continue

            # 2. Try old google-generativeai SDK
            try:
                import google.generativeai as old_genai
                old_genai.configure(api_key=api_key)
                model_inst = old_genai.GenerativeModel(current_model)
                
                logger.info(f"Calling Gemini (model: {current_model}) using google-generativeai SDK...")
                response = model_inst.generate_content(
                    prompt,
                    generation_config={
                        "response_mime_type": "application/json",
                        "response_schema": ReelResponseSchema
                    }
                )
                if response.text:
                    res_json = json.loads(response.text)
                    if isinstance(res_json, dict) and res_json.get("script_title") and res_json.get("narration_text") and res_json.get("scenes"):
                        res_json["model_used"] = current_model
                        return res_json
                    else:
                        logger.warning(f"Incomplete JSON from {current_model} via old_genai: {list(res_json.keys()) if isinstance(res_json, dict) else res_json}")
            except Exception as e:
                err_str = str(e)
                logger.warning(f"google-generativeai SDK failed with model {current_model}: {err_str}")
                if "429" in err_str or "503" in err_str or "quota" in err_str.lower():
                    last_error = err_str
                    continue

            # 3. Try Raw HTTP API Request
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{current_model}:generateContent?key={api_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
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
                
                response = requests.post(url, json=payload, timeout=20)
                if response.status_code == 200:
                    data = response.json()
                    text_response = data["candidates"][0]["content"]["parts"][0]["text"]
                    res_json = json.loads(text_response)
                    if isinstance(res_json, dict) and res_json.get("script_title") and res_json.get("narration_text") and res_json.get("scenes"):
                        res_json["model_used"] = current_model
                        return res_json
                    else:
                        logger.warning(f"Incomplete JSON from {current_model} via REST: {list(res_json.keys()) if isinstance(res_json, dict) else res_json}")
                else:
                    logger.warning(f"REST Gemini endpoint failed for {current_model} ({response.status_code}): {response.text[:120]}")
                    last_error = f"Status {response.status_code}: {response.text[:100]}"
            except Exception as e:
                logger.warning(f"REST request failed for {current_model}: {e}")
                last_error = str(e)

        # Fallback synthesis: If Google API is unreachable, synthesize structured storyboard
        logger.warning(f"All Gemini models exhausted ({last_error}). Providing resilient synthesized storyboard.")
        return {
            "model_used": f"{primary_model} (Synthesized Fallback)",
            "script_title": f"{topic[:40]} - Essential Blueprint",
            "narration_text": f"Stop overlooking this core concept! Here is what you need to know about {topic}. First, master the core building blocks. Second, integrate clean architecture. Subscribe to eSkillVeda for deep dives!",
            "scenes": [
                {
                    "scene_number": 1,
                    "duration_seconds": 5.0,
                    "pexels_search_query": "computer programming code",
                    "narration_segment": f"Stop overlooking this core concept! Here is the truth about {topic}."
                },
                {
                    "scene_number": 2,
                    "duration_seconds": 12.0,
                    "pexels_search_query": "network server data flow",
                    "narration_segment": f"First, understand the foundational mechanics and how data flows through your system."
                },
                {
                    "scene_number": 3,
                    "duration_seconds": 8.0,
                    "pexels_search_query": "futuristic digital technology",
                    "narration_segment": "Second, eliminate common production bottlenecks before scaling."
                },
                {
                    "scene_number": 4,
                    "duration_seconds": 5.0,
                    "pexels_search_query": "developer workstation typing",
                    "narration_segment": "Subscribe to eSkillVeda for weekly live masterclasses!"
                }
            ],
            "instagram_caption": f"Master {topic} with enterprise precision! 🚀 Join @Eskillveda for top engineering blueprints.",
            "hashtags": ["#eSkillVeda", "#Gemini38", "#SoftwareArchitecture", "#AI", "#TechTips"]
        }
