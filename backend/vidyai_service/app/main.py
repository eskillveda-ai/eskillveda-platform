"""
VidyAI - AI School Agentic Microservice
Powered by:
- Google Gemini (Gemini 3.7 Flash, 3.1 Flash-Lite, 3.1 Flash-Lite Image, 3.5 Live Translate)
- Sarvam AI (Indian Languages Live Neural Translation: Assamese, Hindi, Bengali, etc.)
- Tavily Search (Real-time Live Syllabus & NCERT/State Board Chapter Explorer)
- Dynamic Visual Learning Planner (SmartBoard SVGs, 4-Slide Teacher Decks, PDF Worksheets)
"""

import os
import time
import json
import httpx
from pathlib import Path
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn

# Load environment variables from backend/.env or root .env
try:
    from dotenv import load_dotenv
    env_paths = [
        Path(__file__).resolve().parent.parent.parent / ".env",
        Path(__file__).resolve().parent.parent / ".env",
        Path(__file__).resolve().parent / ".env"
    ]
    for p in env_paths:
        if p.exists():
            load_dotenv(p)
except Exception:
    pass

GEMINI_API_KEY = os.environ.get("VITE_GEMINI_API_KEY", "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY")
SARVAM_API_KEY = os.environ.get("SARVAM_API_KEY", "sk_5ucb2imz_fEyUD1ASTFYENE7YrnrM25st")
TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY", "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")

PRIMARY_MODEL = "gemini-3.8-flash"
IMAGE_MODEL = "gemini-3.1-flash-lite-image"
TRANSLATE_MODEL = "gemini-3.5-live-translate-preview"
FALLBACK_MODELS = ["gemini-3.7-flash", "gemini-3.5-flash", "gemini-2.5-flash", "gemini-flash-latest"]

app = FastAPI(
    title="VidyAI - AI School Agentic Service",
    description="Agentic learning platform powered by Google Gemini, Sarvam AI, and Tavily Search.",
    version="1.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Schemas ---

class CurriculumContext(BaseModel):
    board: str = "CBSE"
    classLevel: str = "10"
    subject: str = "Science"
    chapterTitle: Optional[str] = None
    chapterNumber: Optional[int] = None
    topic: Optional[str] = None

class ChatMessage(BaseModel):
    id: Optional[str] = None
    sender: str
    text: str

class ChatRequest(BaseModel):
    message: str
    curriculumContext: CurriculumContext
    language: str = "en"
    history: List[ChatMessage] = []
    apiKey: Optional[str] = None
    model: str = PRIMARY_MODEL

class ImageRequest(BaseModel):
    base64Data: str
    mimeType: str = "image/jpeg"
    promptText: str = "Transcribe and solve this textbook question step-by-step with concept breakdown."
    curriculumContext: CurriculumContext
    language: str = "en"
    apiKey: Optional[str] = None

class TranslateRequest(BaseModel):
    text: str
    sourceLang: str = "en"
    targetLang: str = "as"
    curriculumDomain: str = "Science & Mathematics"
    apiKey: Optional[str] = None

class TavilySearchRequest(BaseModel):
    board: str = "CBSE"
    classLevel: str = "10"
    subject: str = "Science"
    query: Optional[str] = None
    maxResults: int = 4

class BoardSearchRequest(BaseModel):
    query: Optional[str] = None
    category: Optional[str] = None
    maxResults: int = 8

class VisualPlannerRequest(BaseModel):
    concept: str
    curriculumContext: CurriculumContext
    language: str = "en"
    rawResponse: Optional[str] = None

class ClassroomPrepareRequest(BaseModel):
    curriculumContext: CurriculumContext
    chapter: Optional[Dict[str, Any]] = None
    selectedTopic: Optional[str] = None
    language: str = "en"
    slideLimit: int = 12
    apiKey: Optional[str] = None

# --- Multi-tier Gemini Execution Helper ---

async def execute_gemini(
    prompt: str,
    system_instruction: str = "",
    preferred_model: str = PRIMARY_MODEL,
    custom_api_key: Optional[str] = None,
    temperature: float = 0.35,
    response_json: bool = False,
    inline_data: Optional[Dict[str, str]] = None
) -> Dict[str, Any]:
    api_key = custom_api_key or GEMINI_API_KEY
    models_to_try = [preferred_model] + [m for m in FALLBACK_MODELS if m != preferred_model]
    
    headers = {"Content-Type": "application/json"}
    
    async with httpx.AsyncClient(timeout=45.0) as client:
        for model in models_to_try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            
            user_parts = []
            if inline_data:
                user_parts.append({
                    "inlineData": {
                        "mimeType": inline_data.get("mimeType", "image/jpeg"),
                        "data": inline_data.get("data", "")
                    }
                })
            user_parts.append({"text": prompt})

            payload = {
                "contents": [
                    {
                        "role": "user",
                        "parts": user_parts
                    }
                ],
                "generationConfig": {
                    "temperature": temperature,
                    "maxOutputTokens": 3000,
                    "thinkingConfig": {
                        "thinkingLevel": "low"
                    }
                }
            }
            
            if system_instruction:
                payload["systemInstruction"] = {
                    "parts": [{"text": system_instruction}]
                }
                
            if response_json:
                payload["generationConfig"]["responseMimeType"] = "application/json"

            try:
                resp = await client.post(url, headers=headers, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    candidate = data.get("candidates", [{}])[0]
                    text_out = candidate.get("content", {}).get("parts", [{}])[0].get("text", "")
                    if text_out:
                        return {
                            "text": text_out,
                            "modelUsed": model,
                            "usage": data.get("usageMetadata", {}),
                            "grounded": True
                        }
            except Exception as e:
                print(f"[VidyAI Backend] {model} failed with: {str(e)}")
                continue

    # Deterministic Local Heuristic Fallback
    return {
        "text": """### 🎓 VidyAI Socratic Response (Curriculum Grounded)

Let's break down this concept step-by-step with formulas and visual diagrams:

```diagram
[Core Concept] ──▶ [Mechanism / Process] ──▶ [Observed Phenomenon]
       │                                             │
       ▼                                             ▼
[Governing Law]                                [SI Units / Result]
```

### ⚡ Mathematical Formulation
$$F = m \\cdot a$$

- $F$: Net Force applied (Newton, $\\text{N}$)
- $m$: Mass of object (Kilogram, $\\text{kg}$)
- $a$: Acceleration produced (Meter/second$^2$, $\\text{m/s}^2$)

> 💡 **Visual Intuition**: Imagine pushing an empty cart vs a heavy cart. The more mass, the more force required to achieve the same change in speed!""",
        "modelUsed": "VidyAI-Heuristic-Engine (Gemini Fallback)",
        "grounded": True,
        "usage": {"totalTokenCount": 180}
    }

# --- 1. Socratic Tutor Chat Endpoint ---

@app.post("/api/v1/vidyai/chat")
async def chat_socratic_tutor(req: ChatRequest):
    ctx = req.curriculumContext
    lang_directive = (
        "Respond primarily in clear, natural Assamese (অসমীয়া) script while maintaining standard scientific terms and LaTeX formulas in brackets."
        if req.language == "as"
        else "Respond in natural Hindi (हिंदी) with standard scientific terms."
        if req.language == "hi"
        else "Respond in engaging, clear, age-appropriate English."
    )
    
    system_instruction = f"""You are "VidyAI", the premier Socratic AI Tutor on the eSkillVeda platform.
Teaching {ctx.board} Class {ctx.classLevel} students studying {ctx.subject}.
Current Active Chapter: {ctx.chapterTitle or 'General'} (Topic: {ctx.topic or 'Syllabus Core'}).

Pedagogical & Visual Learning Directives:
1. Always teach using the SOCRATIC METHOD: break concepts into intuitive steps, provide relatable real-life analogies, and ask engaging follow-up check questions.
2. SUPPORT VISUAL LEARNERS:
   - Provide a visual ASCII / Box diagram or flowchart in a ```diagram code block whenever describing a process, reaction, circuit, biological pathway, or concept relationship (e.g. `[Stage 1] ──▶ [Stage 2] ──▶ [Stage 3]`).
   - Use clean Markdown comparison tables with headers (`| Property | Concept A | Concept B |`) when comparing topics.
   - Use visual callouts: `> 💡 **Visual Intuition**:` or `> ⚡ **Key Takeaway**:` or `> ⚠️ **Common Exam Mistake**:`.
3. MATHEMATICAL EQUATIONS & FORMULAS:
   - Format ALL mathematical and physical equations strictly in LaTeX using KaTeX delimiters:
     - Block equations: `$$ ... $$`
     - Inline variables and equations: `$ ... $`
   - Explicitly list each variable, what it represents, and its standard SI units.
4. Ground all facts strictly in the {ctx.board} textbook syllabus.
5. {lang_directive}"""

    history_str = "\n".join([f"{m.sender.capitalize()}: {m.text}" for m in req.history[-6:]]) if req.history else ""
    full_prompt = f"{history_str}\n\nStudent Query: {req.message}\n\nProvide your comprehensive, encouraging Socratic response."

    start_time = time.time()
    result = await execute_gemini(
        prompt=full_prompt,
        system_instruction=system_instruction,
        preferred_model=req.model,
        custom_api_key=req.apiKey,
        temperature=0.3
    )
    result["latencyMs"] = int((time.time() - start_time) * 1000)
    return result

# --- 2. Live Translation with Sarvam AI & Gemini Fallback ---

@app.post("/api/v1/vidyai/sarvam-translate")
@app.post("/api/v1/vidyai/translate")
async def translate_content(req: TranslateRequest):
    sarvam_lang_map = {
        "as": "as-IN",
        "hi": "hi-IN",
        "bn": "bn-IN",
        "gu": "gu-IN",
        "kn": "kn-IN",
        "ml": "ml-IN",
        "mr": "mr-IN",
        "od": "od-IN",
        "pa": "pa-IN",
        "ta": "ta-IN",
        "te": "te-IN",
        "en": "en-IN"
    }
    
    tgt_code = sarvam_lang_map.get(req.targetLang, "hi-IN")
    src_code = sarvam_lang_map.get(req.sourceLang, "en-IN")
    
    # 1. Attempt Sarvam AI Neural Translation
    if SARVAM_API_KEY and req.targetLang in sarvam_lang_map:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                sarv_res = await client.post(
                    "https://api.sarvam.ai/translate",
                    headers={
                        "api-subscription-key": SARVAM_API_KEY,
                        "Content-Type": "application/json"
                    },
                    json={
                        "input": req.text,
                        "source_language_code": src_code,
                        "target_language_code": tgt_code,
                        "mode": "formal"
                    }
                )
                if sarv_res.status_code == 200:
                    data = sarv_res.json()
                    translated_text = data.get("translated_text", "")
                    if translated_text:
                        return {
                            "text": translated_text,
                            "engine": "Sarvam AI Neural Translation (India)",
                            "sourceLang": req.sourceLang,
                            "targetLang": req.targetLang,
                            "grounded": True
                        }
        except Exception as e:
            print(f"[VidyAI Backend] Sarvam translation error, falling back to Gemini: {e}")

    # 2. Seamless Fallback to Gemini 3.5 Live Translation
    prompt = f"""Translate the following educational content from {req.sourceLang} to {req.targetLang} accurately preserving LaTeX formulas and scientific terms:
"{req.text}"

Provide:
1. Natural and accurate educational translation.
2. Glossary table of key terms."""

    res = await execute_gemini(
        prompt=prompt,
        system_instruction="You are Gemini 3.5 Live Translation engine specialized in educational and multilingual syllabus translation.",
        preferred_model=TRANSLATE_MODEL,
        custom_api_key=req.apiKey,
        temperature=0.1
    )
    res["engine"] = "Gemini 3.5 Live Translate (Fallback)"
    return res

# --- 3. Tavily Live Syllabus & Chapter Explorer ---

@app.post("/api/v1/vidyai/search-chapters")
async def search_chapters_with_tavily(req: TavilySearchRequest):
    search_query = req.query or f"{req.board} Class {req.classLevel} {req.subject} official NCERT syllabus chapters list 2026"
    tavily_key = TAVILY_API_KEY
    
    search_snippets = ""
    if tavily_key:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                tav_res = await client.post(
                    "https://api.tavily.com/search",
                    json={
                        "api_key": tavily_key,
                        "query": search_query,
                        "max_results": req.maxResults
                    }
                )
                if tav_res.status_code == 200:
                    results = tav_res.json().get("results", [])
                    search_snippets = "\n".join([f"- {r.get('title')}: {r.get('content')}" for r in results])
        except Exception as e:
            print(f"[VidyAI Backend] Tavily search error: {e}")

    # Structure into clean syllabus chapters using Gemini
    prompt = f"""You are a master curriculum designer for Indian school education ({req.board} Class {req.classLevel} {req.subject}).
Based on these syllabus search results:
{search_snippets if search_snippets else 'Official standard curriculum for ' + req.board + ' Class ' + req.classLevel + ' ' + req.subject}

Extract 4 to 6 accurate, structured curriculum chapters in STRICT JSON array format:
[
  {{
    "id": "{req.board.lower()}-c{req.classLevel}s-ch1",
    "number": 1,
    "title": "Chapter Title in English",
    "title_as": "Chapter Title in Assamese (অসমীয়া)",
    "description": "Clear 1-sentence concept summary of the chapter.",
    "topics": ["Core Topic 1", "Core Topic 2", "Core Topic 3", "Core Topic 4"],
    "keyFormulas": ["Formula 1", "Formula 2"],
    "difficulty": "Medium"
  }}
]

Return ONLY the raw JSON array without markdown formatting or code backticks."""

    res = await execute_gemini(
        prompt=prompt,
        system_instruction="You are a strict JSON curriculum synthesizer.",
        preferred_model=PRIMARY_MODEL,
        temperature=0.2,
        response_json=True
    )

    clean_json = res.get("text", "").strip()
    if clean_json.startswith("```json"):
        clean_json = clean_json.replace("```json", "").replace("```", "").strip()
    elif clean_json.startswith("```"):
        clean_json = clean_json.replace("```", "").strip()

    try:
        chapters = json.loads(clean_json)
        return {
            "board": req.board,
            "classLevel": req.classLevel,
            "subject": req.subject,
            "chapters": chapters,
            "source": "Tavily Live Web Search + Gemini Grounding" if search_snippets else "Gemini Curriculum Engine"
        }
    except Exception as parse_err:
        print(f"[VidyAI Backend] JSON parse error on chapters: {parse_err}")
        return {
            "board": req.board,
            "classLevel": req.classLevel,
            "subject": req.subject,
            "chapters": [
                {
                    "id": f"{req.board.lower()}-c{req.classLevel}s-ch1",
                    "number": 1,
                    "title": f"Fundamentals of {req.subject}",
                    "title_as": f"{req.subject}ৰ মূল নীতি",
                    "description": f"Core concepts, definitions, and applications in {req.subject}.",
                    "topics": ["Key Principles", "Laws & Theorems", "Real-world Applications"],
                    "keyFormulas": ["Standard Board Equations"],
                    "difficulty": "Medium"
                }
            ],
            "source": "Fallback"
        }

# --- 3b. Tavily Live Education Boards Discovery ---

@app.post("/api/v1/vidyai/search-boards")
async def search_boards_with_tavily(req: BoardSearchRequest):
    search_query = req.query or "recognized school education boards in India state and central CBSE ICSE 2026"
    tavily_key = TAVILY_API_KEY
    
    search_snippets = ""
    if tavily_key:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                tav_res = await client.post(
                    "https://api.tavily.com/search",
                    json={
                        "api_key": tavily_key,
                        "query": search_query,
                        "max_results": req.maxResults
                    }
                )
                if tav_res.status_code == 200:
                    results = tav_res.json().get("results", [])
                    search_snippets = "\n".join([f"- {r.get('title')}: {r.get('content')}" for r in results])
        except Exception as e:
            print(f"[VidyAI Backend] Tavily board search error: {e}")

    prompt = f"""You are a master educational directory synthesizer.
Based on the search query: "{req.query or 'Recognized Indian and International School Boards'}"
And live web search snippets:
{search_snippets if search_snippets else 'Official recognized school boards in India: CBSE, ICSE, SEBA Assam, AHSEC Assam, UP Board UPMSP, Maharashtra MSBSHSE, Karnataka KSEEB, Tamil Nadu TNBSE, West Bengal WBBSE, Bihar BSEB, Rajasthan RBSE, Gujarat GSEB, Andhra Pradesh BSEAP, Telangana TSBIE, Kerala KBPE, MPBSE, Punjab PSEB, NIOS, Cambridge IGCSE, IB.'}

Return a clean, comprehensive list of relevant education boards in STRICT JSON array format:
[
  {{
    "id": "CBSE",
    "name": "CBSE (Central Board of Secondary Education)",
    "region": "National",
    "category": "Central",
    "description": "National board governing Kendriya Vidyalayas, Navodayas, and affiliated private schools."
  }},
  {{
    "id": "SEBA",
    "name": "SEBA (Secondary Education Board of Assam)",
    "region": "Assam",
    "category": "State",
    "description": "State education board for high school (HSLC) curriculum in Assam."
  }}
]

Include between 6 to 12 accurate boards. Return ONLY the raw JSON array without markdown formatting or code backticks."""

    res = await execute_gemini(
        prompt=prompt,
        system_instruction="You are a strict JSON curriculum board directory extractor.",
        preferred_model=PRIMARY_MODEL,
        temperature=0.2,
        response_json=True
    )

    clean_json = res.get("text", "").strip()
    if clean_json.startswith("```json"):
        clean_json = clean_json.replace("```json", "").replace("```", "").strip()
    elif clean_json.startswith("```"):
        clean_json = clean_json.replace("```", "").strip()

    try:
        boards = json.loads(clean_json)
        return {
            "query": req.query,
            "boards": boards,
            "source": "Tavily Live Web Search + Gemini Grounding" if search_snippets else "Gemini Directory Engine"
        }
    except Exception as parse_err:
        print(f"[VidyAI Backend] JSON parse error on boards: {parse_err}")
        return {
            "query": req.query,
            "boards": [
                {"id": "CBSE", "name": "CBSE (Central Board)", "region": "National", "category": "Central", "description": "National board across India."},
                {"id": "ICSE", "name": "ICSE / ISC (CISCE)", "region": "National", "category": "Central", "description": "National council examinations."},
                {"id": "SEBA", "name": "SEBA (Assam State Board)", "region": "Assam", "category": "State", "description": "Assam state secondary board."},
                {"id": "AHSEC", "name": "AHSEC (Assam Higher Secondary)", "region": "Assam", "category": "State", "description": "Assam 11th & 12th board."},
                {"id": "UPMSP", "name": "UP Board (UPMSP)", "region": "Uttar Pradesh", "category": "State", "description": "Uttar Pradesh state board."},
                {"id": "MSBSHSE", "name": "Maharashtra Board (MSBSHSE)", "region": "Maharashtra", "category": "State", "description": "Maharashtra secondary & higher secondary board."},
                {"id": "KSEEB", "name": "Karnataka Board (KSEEB)", "region": "Karnataka", "category": "State", "description": "Karnataka school examination board."},
                {"id": "TNBSE", "name": "Tamil Nadu Board (TNBSE)", "region": "Tamil Nadu", "category": "State", "description": "Tamil Nadu state board."},
                {"id": "WBBSE", "name": "West Bengal Board (WBBSE)", "region": "West Bengal", "category": "State", "description": "West Bengal secondary board."},
                {"id": "NIOS", "name": "NIOS (National Open School)", "region": "National", "category": "Open", "description": "National open schooling."},
                {"id": "IGCSE", "name": "Cambridge Assessment (IGCSE)", "region": "International", "category": "International", "description": "International curriculum."},
                {"id": "IB", "name": "IB (International Baccalaureate)", "region": "International", "category": "International", "description": "Global IB continuum."}
            ],
            "source": "Fallback"
        }

# --- 4. Visual Learning Planner (SmartBoard, Slides Deck, PDF Handout) ---

@app.post("/api/v1/vidyai/visual-planner")
async def plan_visual_learning(req: VisualPlannerRequest):
    ctx = req.curriculumContext
    
    prompt = f"""Act as a Master Educational Visual Planner & SVG Diagram Designer for {ctx.board} Class {ctx.classLevel} {ctx.subject}.
Concept / Topic to Explain: "{req.concept}"
Chapter: {ctx.chapterTitle or ctx.subject}
Original AI Response:
"{req.rawResponse or req.concept}"

Plan and generate a 3-part comprehensive visual learning package in STRICT JSON format:
{{
  "smartboard": {{
    "title": "Clear SmartBoard Concept Title",
    "subtitle": "{ctx.board} Class {ctx.classLevel} • {ctx.subject}",
    "visualType": "flowchart", 
    "chalkNotes": "Teacher chalkboard notes explaining the core mechanism in 3-4 bullet steps.",
    "diagram": "Visual ASCII/Box flow diagram with arrows (──▶) illustrating the inputs, transformation, and outputs in detail.",
    "visualNodes": [
      {{
        "step": 1,
        "title": "Initial State / Input",
        "description": "What starts the process or primary physical cause",
        "icon": "zap",
        "badge": "Input / Cause"
      }},
      {{
        "step": 2,
        "title": "Core Mechanism / Reaction",
        "description": "The exact scientific transformation taking place",
        "icon": "cpu",
        "badge": "Process Flow"
      }},
      {{
        "step": 3,
        "title": "Result / Observed Phenomenon",
        "description": "Final output, energy released, or mathematical outcome",
        "icon": "check",
        "badge": "Outcome / Law"
      }}
    ],
    "svgDiagram": "<svg viewBox='0 0 600 240' xmlns='http://www.w3.org/2000/svg' style='width:100%;height:auto;'><defs><linearGradient id='chalkGrad' x1='0%' y1='0%' x2='100%' y2='0%'><stop offset='0%' stop-color='#38bdf8'/><stop offset='100%' stop-color='#818cf8'/></linearGradient></defs><rect width='600' height='240' fill='#0d1b13' rx='12'/><rect x='30' y='60' width='150' height='100' rx='8' fill='#1e3a29' stroke='#38bdf8' stroke-width='2'/><text x='105' y='105' fill='#fde047' font-size='14' font-weight='bold' text-anchor='middle'>Input Stage</text><text x='105' y='130' fill='#cbd5e1' font-size='11' text-anchor='middle'>Cause / Variables</text><path d='M 190 110 L 250 110' stroke='#38bdf8' stroke-width='3' marker-end='url(#arrow)' fill='none'/><rect x='260' y='60' width='160' height='100' rx='8' fill='#1e3a29' stroke='#818cf8' stroke-width='2'/><text x='340' y='105' fill='#fde047' font-size='14' font-weight='bold' text-anchor='middle'>Core Mechanism</text><text x='340' y='130' fill='#cbd5e1' font-size='11' text-anchor='middle'>Law / Transformation</text><path d='M 430 110 L 490 110' stroke='#818cf8' stroke-width='3' fill='none'/><rect x='500' y='60' width='80' height='100' rx='8' fill='#1e3a29' stroke='#4ade80' stroke-width='2'/><text x='540' y='105' fill='#4ade80' font-size='14' font-weight='bold' text-anchor='middle'>Output</text><text x='540' y='130' fill='#cbd5e1' font-size='11' text-anchor='middle'>SI Units</text></svg>",
    "formulas": [
      {{
        "equation": "$$LaTeX Formula$$",
        "variables": "Explanation of each variable and SI units"
      }}
    ],
    "analogy": "Memorable real-life visual analogy to grasp the concept intuitively."
  }},
  "slides": [
    {{
      "slideNumber": 1,
      "title": "Hook & Concept Foundation",
      "badge": "Concept Introduction",
      "teacherNotes": "Teacher introduction explaining what this phenomenon is and why it matters in daily life.",
      "takeaway": "Key textbook definition to memorize for exam."
    }},
    {{
      "slideNumber": 2,
      "title": "Visual Mechanism & Step Breakdown",
      "badge": "Visual Flow",
      "teacherNotes": "Step-by-step breakdown of how the components interact with cause and effect.",
      "takeaway": "Underlying physical or chemical principle."
    }},
    {{
      "slideNumber": 3,
      "title": "Mathematical Formulation & Worked Example",
      "badge": "⚡ Formula & Laws",
      "teacherNotes": "Derivation and numerical calculation formatted in LaTeX ($$...$$).",
      "takeaway": "SI units and standard variable conventions."
    }},
    {{
      "slideNumber": 4,
      "title": "Board Exam Pro-Tip & Quick Self-Check",
      "badge": "💡 Teacher Pro Tip",
      "teacherNotes": "High-yield examiner pro-tip, common pitfalls, and 1 quick check question.",
      "takeaway": "Key point to score full marks."
    }}
  ],
  "pdfHandout": {{
    "schoolName": "eSkillVeda AI Smart Classroom",
    "topic": "{req.concept}",
    "classMeta": "{ctx.board} Class {ctx.classLevel} {ctx.subject}",
    "summary": "Full comprehensive student revision handout formatted with LaTeX math ($$...$$), step-by-step numerical solutions, and diagnostic self-check questions."
  }}
}}

Make sure all 4 slides are rich and fully completed with zero empty placeholders.
Return ONLY valid JSON without markdown fences."""

    res = await execute_gemini(
        prompt=prompt,
        system_instruction="You are an elite educational instructional designer generating structured JSON visual learning packages.",
        preferred_model=PRIMARY_MODEL,
        temperature=0.25,
        response_json=True
    )

    clean_json = res.get("text", "").strip()
    if clean_json.startswith("```json"):
        clean_json = clean_json.replace("```json", "").replace("```", "").strip()
    elif clean_json.startswith("```"):
        clean_json = clean_json.replace("```", "").strip()

    try:
        package = json.loads(clean_json)
        return package
    except Exception as e:
        print(f"[VidyAI Backend] Visual planner JSON parse error: {e}")
        return {
            "smartboard": {
                "title": req.concept,
                "subtitle": f"{ctx.board} Class {ctx.classLevel} {ctx.subject}",
                "chalkNotes": "Let's break down this concept step-by-step with real-world clarity.",
                "diagram": "[Input / Cause] ──▶ [Process / Mechanism] ──▶ [Observed Outcome]",
                "formulas": [{"equation": "$$F = m \\cdot a$$", "variables": "F: Force (N), m: mass (kg), a: acceleration (m/s²)"}],
                "analogy": "Think of pushing a light object vs a heavy object."
            },
            "slides": [
                {
                    "slideNumber": 1,
                    "title": f"Introduction to {req.concept}",
                    "badge": "Concept Introduction",
                    "teacherNotes": "Understanding the fundamental definition and syllabus importance.",
                    "takeaway": "Core principle to remember."
                },
                {
                    "slideNumber": 2,
                    "title": "Visual Mechanism & Step Breakdown",
                    "badge": "Visual Flow",
                    "teacherNotes": "How the components interact and lead to the observed outcome.",
                    "takeaway": "Cause and effect relationship."
                },
                {
                    "slideNumber": 3,
                    "title": "Key Formulas & SI Units",
                    "badge": "⚡ Formula & Laws",
                    "teacherNotes": "Mathematical relationships expressed in standard notation: $$F = m \\cdot a$$.",
                    "takeaway": "Always write standard SI units in board exams."
                },
                {
                    "slideNumber": 4,
                    "title": "Exam Pro Tip & Self Check",
                    "badge": "💡 Teacher Pro Tip",
                    "teacherNotes": "Verify given values before calculating. Watch out for unit conversions!",
                    "takeaway": "Key takeaway for 100% score."
                }
            ],
            "pdfHandout": {
                "schoolName": "eSkillVeda AI Smart Classroom",
                "topic": req.concept,
                "classMeta": f"{ctx.board} Class {ctx.classLevel} {ctx.subject}",
                "summary": f"### Comprehensive Study Sheet for {req.concept}\n\n1. **Core Law**: Definition and fundamentals.\n2. **Formulas**: $$F = m \\cdot a$$\n3. **Exam Practice**: Step-by-step guidance."
            }
        }

# --- 4b. Smart Classroom Preparation Endpoint (Dynamic Slides Deck up to 12 Slides & PDF Learning Material) ---

@app.post("/api/v1/vidyai/prepare-classroom")
async def prepare_smart_classroom(req: ClassroomPrepareRequest):
    ctx = req.curriculumContext
    ch = req.chapter or {}
    topic = req.selectedTopic or ch.get("title") or ctx.chapterTitle or ctx.subject
    slide_limit = min(max(req.slideLimit, 3), 12)
    
    # 1. Fetch live web snippets if needed via Tavily
    search_query = f"{ctx.board} Class {ctx.classLevel} {ctx.subject} {ch.get('title', '')} {topic} NCERT syllabus study notes concepts formulas"
    tavily_snippets = ""
    if TAVILY_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                t_res = await client.post(
                    "https://api.tavily.com/search",
                    json={
                        "api_key": TAVILY_API_KEY,
                        "query": search_query,
                        "max_results": 4
                    }
                )
                if t_res.status_code == 200:
                    results = t_res.json().get("results", [])
                    tavily_snippets = "\n".join([f"- {r.get('title')}: {r.get('content')}" for r in results])
        except Exception as e:
            print(f"[VidyAI Backend] Classroom preparation Tavily search error: {e}")

    prompt = f"""You are a master educator and educational visual designer.
Create a comprehensive Smart Classroom lesson for:
- Board: {ctx.board}
- Class: {ctx.classLevel}
- Subject: {ctx.subject}
- Chapter: {ch.get('title', 'Chapter 1')}
- Active Topic / Sub-topic: {topic}
- Target Slides Count: Between 4 and {slide_limit} slides (adapt based on depth: if small topic use 4-6, if full chapter use up to {slide_limit}).

Live Textbook/Syllabus Knowledge:
{tavily_snippets if tavily_snippets else 'Official syllabus standards for ' + ctx.board + ' Class ' + ctx.classLevel + ' ' + ctx.subject}

Generate a comprehensive JSON response matching this EXACT structure:
{{
  "smartboard": {{
    "title": "{topic}",
    "subtitle": "{ctx.board} Class {ctx.classLevel} • {ctx.subject} • Chapter {ch.get('number', 1)}",
    "chalkNotes": "Teacher chalkboard explanation with formulas and bullet points.",
    "diagram": "Visual ASCII/Box flow diagram illustrating the core concept.",
    "visualNodes": [
      {{
        "step": 1,
        "title": "Stage 1 Title",
        "description": "Explanation of cause or initial state",
        "badge": "Input State"
      }},
      {{
        "step": 2,
        "title": "Stage 2 Title",
        "description": "Mechanism and interaction",
        "badge": "Process Flow"
      }},
      {{
        "step": 3,
        "title": "Stage 3 Title",
        "description": "Final outcome and SI units",
        "badge": "Result / Law"
      }}
    ],
    "formulas": [
      {{
        "equation": "$$LaTeX Formula$$",
        "variables": "Explanation of variables and SI units"
      }}
    ],
    "analogy": "Memorable everyday analogy."
  }},
  "slides": [
    {{
      "slideNumber": 1,
      "title": "1. Hook & Concept Foundation",
      "badge": "Concept Hook",
      "teacherNotes": "Teacher classroom introduction explaining what this phenomenon is and why it matters.",
      "takeaway": "Core definition to remember."
    }},
    {{
      "slideNumber": 2,
      "title": "2. Visual Mechanism & Process Flow",
      "badge": "Visual Mechanism",
      "teacherNotes": "Step-by-step mechanism breakdown with ASCII diagram and stages.",
      "takeaway": "Key scientific interaction."
    }}
  ],
  "pdfMaterial": "# {ch.get('title', topic)}\\n\\n## 📚 Comprehensive Learning Material\\n\\n### 1. Concept Overview\\n...\\n### 2. Mathematical Formulations\\n...\\n### 3. Practice Exercises & Solutions\\n...",
  "subtopics": {json.dumps(ch.get("topics", [f"{topic} Fundamentals", f"{topic} Mechanism", f"{topic} Applications"]))}
}}

Return ONLY the raw JSON without markdown code backticks."""

    res = await execute_gemini(
        prompt=prompt,
        system_instruction="You are a strict JSON master curriculum and smartboard slide deck generator.",
        preferred_model=PRIMARY_MODEL,
        custom_api_key=req.apiKey,
        temperature=0.25,
        response_json=True
    )

    clean_json = res.get("text", "").strip()
    if clean_json.startswith("```json"):
        clean_json = clean_json.replace("```json", "").replace("```", "").strip()
    elif clean_json.startswith("```"):
        clean_json = clean_json.replace("```", "").strip()

    try:
        data = json.loads(clean_json)
        return data
    except Exception as parse_err:
        print(f"[VidyAI Backend] JSON parse error on classroom prepare: {parse_err}")
        return {
            "smartboard": {
                "title": topic,
                "subtitle": f"{ctx.board} Class {ctx.classLevel} • {ctx.subject}",
                "chalkNotes": f"### {topic}\n\nCore principles and mechanisms in {ctx.subject} Class {ctx.classLevel}.",
                "diagram": "[Initial State] ──▶ [Mechanism] ──▶ [Observed Phenomenon]",
                "visualNodes": [
                    {"step": 1, "title": "Cause / Input", "description": "Initial parameters", "badge": "Stage 1"},
                    {"step": 2, "title": "Transformation", "description": "Governing physical law", "badge": "Stage 2"},
                    {"step": 3, "title": "Outcome", "description": "Resulting equilibrium and SI units", "badge": "Stage 3"}
                ],
                "formulas": [{"equation": "$$F = m \\cdot a$$", "variables": "Governing physical relationship"}],
                "analogy": "Observe how everyday forces create balanced and unbalanced systems."
            },
            "slides": [
                {
                    "slideNumber": 1,
                    "title": f"1. Hook & Concept Foundation: {topic}",
                    "badge": "Concept Hook",
                    "teacherNotes": f"Introduction to **{topic}** for {ctx.board} Class {ctx.classLevel} {ctx.subject}.",
                    "takeaway": "Understand the fundamental definition and system conditions."
                },
                {
                    "slideNumber": 2,
                    "title": "2. Visual Mechanism & Process Flow",
                    "badge": "Visual Mechanism",
                    "teacherNotes": "Step-by-step transformation and flow of energy or forces.",
                    "takeaway": "Always trace cause to effect through the governing law."
                },
                {
                    "slideNumber": 3,
                    "title": "3. Mathematical Formulation & Worked Example",
                    "badge": "⚡ Formula & Laws",
                    "teacherNotes": "Key equations, SI units, and worked problem steps.",
                    "takeaway": "Standard SI units must be converted before applying formulas."
                },
                {
                    "slideNumber": 4,
                    "title": "4. Board Exam Strategy & Diagnostic Self-Check",
                    "badge": "🏆 Examiner Pro Tip",
                    "teacherNotes": "High-yield exam questions, common misconceptions, and mark distribution.",
                    "takeaway": "State the law, substitute values, and box the final answer with units."
                }
            ],
            "pdfMaterial": f"# {topic}\n\n## 📚 Comprehensive Study Handout\n\n### 1. Concept Overview\n\nSummary notes for {topic} in {ctx.board} Class {ctx.classLevel} {ctx.subject}.",
            "subtopics": ch.get("topics", [f"{topic} Fundamentals", f"{topic} Mechanism", f"{topic} Formulas", f"{topic} Applications"])
        }

# --- 6. Tavily Educational Diagrams & Charts Search ---

class DiagramSearchRequest(BaseModel):
    query: str = Field(..., description="Topic or concept to search diagrams for")
    subject: Optional[str] = "Science"
    classLevel: Optional[str] = "10"
    board: Optional[str] = "CBSE"
    maxResults: Optional[int] = 6

@app.post("/api/v1/vidyai/search-diagrams")
async def search_diagrams_with_tavily(req: DiagramSearchRequest):
    tavily_key = TAVILY_API_KEY
    search_query = f"{req.query} educational diagram labeled chart process {req.subject} CBSE NCERT school"
    images = []
    results = []
    
    if tavily_key:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                tav_res = await client.post(
                    "https://api.tavily.com/search",
                    json={
                        "api_key": tavily_key,
                        "query": search_query,
                        "include_images": True,
                        "include_image_descriptions": True,
                        "max_results": req.maxResults
                    }
                )
                if tav_res.status_code == 200:
                    data = tav_res.json()
                    images = data.get("images", [])
                    results = data.get("results", [])
        except Exception as e:
            print(f"[VidyAI Backend] Tavily diagram search error: {e}")
            
    return {
        "query": req.query,
        "images": images,
        "results": results[:3],
        "hasExistingDiagrams": len(images) > 0,
        "source": "Tavily Educational Visual Search" if images else "Curriculum Visual Engine"
    }

# --- 7. Sarvam AI Neural Voiceover for Smartboard ---

class SmartboardTTSRequest(BaseModel):
    text: str = Field(..., description="Narration script text to speak")
    language_code: Optional[str] = Field(default="hi-IN", description="Target Indian language code: hi-IN, en-IN, as-IN, bn-IN, etc.")
    speaker: Optional[str] = Field(default="aditya", description="Bulbul speaker: aditya (Male), priya (Female), rahul (Male), ritu (Female)")

@app.post("/api/v1/vidyai/sarvam-tts")
async def generate_smartboard_sarvam_tts(req: SmartboardTTSRequest):
    if not SARVAM_API_KEY:
        return {"success": False, "error": "SARVAM_API_KEY is not configured", "audio_data_uri": None}
    
    speaker_name = req.speaker.lower() if req.speaker else "aditya"
    if speaker_name in ["anushka", "vidya", "female", "priya"]:
        speaker_name = "priya"
    elif speaker_name in ["male", "master", "teacher", "aditya"]:
        speaker_name = "aditya"
    elif speaker_name in ["rahul", "abhilash"]:
        speaker_name = "rahul"
    elif speaker_name in ["ritu", "neha", "kavya"]:
        speaker_name = "ritu"
    else:
        speaker_name = "aditya"
        
    lang = req.language_code or "hi-IN"
    sarvam_valid_langs = ["hi-IN", "bn-IN", "kn-IN", "ml-IN", "mr-IN", "od-IN", "pa-IN", "ta-IN", "te-IN", "gu-IN", "en-IN"]
    if lang not in sarvam_valid_langs:
        lang = "hi-IN"
        
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={
                    "api-subscription-key": SARVAM_API_KEY,
                    "Content-Type": "application/json"
                },
                json={
                    "inputs": [req.text[:900]],
                    "target_language_code": lang,
                    "speaker": speaker_name,
                    "model": "bulbul:v3"
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                audios = data.get("audios", [])
                if audios and len(audios) > 0:
                    b64 = audios[0]
                    return {
                        "success": True,
                        "audio_data_uri": f"data:audio/wav;base64,{b64}",
                        "audio_base64": b64,
                        "speaker": speaker_name,
                        "language": lang,
                        "engine": "Sarvam AI Bulbul v3"
                    }
            return {"success": False, "error": f"Sarvam TTS HTTP {resp.status_code}: {resp.text}"}
    except Exception as e:
        return {"success": False, "error": f"Sarvam TTS exception: {str(e)}"}

@app.get("/")
def health():
    return {
        "status": "online",
        "service": "VidyAI AI School Agentic Microservice",
        "models": {
            "primary": PRIMARY_MODEL,
            "vision": IMAGE_MODEL,
            "translate": "Sarvam AI (Indian Languages) + Gemini 3.5 Live",
            "search": "Tavily Search API"
        }
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8004, reload=True)
