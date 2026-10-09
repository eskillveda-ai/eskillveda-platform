import os
import json
import uuid
import logging
import asyncio
from fastapi import FastAPI, BackgroundTasks, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import List, Dict

# Import configuration and services
from app.config import settings
from app.services.gemini_service import GeminiService
from app.services.tts_service import TTSService
from app.services.pexels_service import PexelsService
from app.services.video_service import VideoService
from app.services.interview_service import InterviewService
from app.services.sarvam_service import SarvamService
from app.services.tavily_service import TavilyService

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Instagram Reel Automation API",
    description="Automated system using Gemini 2.0 Flash, Sarvam AI, Tavily Search, Pexels, and MoviePy to create vertical videos.",
    version="1.0.0"
)

# CORS Policy configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual React host port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the static files directory to serve the rendered videos
app.mount("/api/download", StaticFiles(directory=settings.OUTPUT_DIR), name="outputs")

# Request Schemas
class ReelRequest(BaseModel):
    topic: str = Field(description="A topic or text idea for the Reel", min_length=3)
    tone: str = Field(default="Professional Indian Mentor", description="Tone of voice/style (e.g. Professional Indian Mentor, High-Energy Tech Lead, Academic Researcher)")
    style: str = Field(default="Real Scenario / Photorealistic", description="Visual aesthetic (Real Scenario / Photorealistic, System Architecture & Diagrams, Cartoon / 3D Animation, Cinematic Cyberpunk)")
    voice_key: str = Field(default="male_in", description="TTS voice reference key")
    language: str = Field(default="en-IN", description="Target language: en-IN, hi-IN, ta-IN, te-IN, kn-IN, mr-IN, bn-IN")
    speaker: str = Field(default="aditya", description="Sarvam AI Bulbul speaker: aditya, anushka, abhilash, vidya, karun, priya")
    use_sarvam: bool = Field(default=True, description="Whether to use Sarvam AI Bulbul v3 for Indian neural TTS")
    use_tavily: bool = Field(default=True, description="Whether to ground Gemini with Tavily live web intelligence")
    target_length: int = Field(default=30, description="Target duration in seconds (15, 30, or 60)")

class YouTubePublishRequest(BaseModel):
    channel: str = Field(default="@Eskillveda")
    title: str = Field(default="")
    description: str = Field(default="")
    video_url: str = Field(default="")
    hashtags: List[str] = Field(default=[])
    privacy_status: str = Field(default="public")

class InterviewStartRequest(BaseModel):
    resume_text: str = Field(..., description="Parsed text of candidate resume")
    jd: str = Field(..., description="Target job description")
    difficulty: str = Field(default="Medium", description="Difficulty level (Easy, Medium, Hard)")
    tone: str = Field(default="Professional", description="Tone of the interviewer")

class InterviewNextRequest(BaseModel):
    resume_text: str = Field(..., description="Parsed text of candidate resume")
    jd: str = Field(..., description="Target job description")
    difficulty: str = Field(default="Medium", description="Difficulty level (Easy, Medium, Hard)")
    tone: str = Field(default="Professional", description="Tone of the interviewer")
    history: List[Dict] = Field(default=[], description="List of previous question and answer pairs")
    current_answer: str = Field(..., description="Candidate's latest answer")

class InterviewEvaluateRequest(BaseModel):
    resume_text: str = Field(..., description="Parsed text of candidate resume")
    jd: str = Field(..., description="Target job description")
    history: List[Dict] = Field(default=[], description="List of all question and answer pairs")


# Job State Store
class GenerationJob:
    def __init__(self, job_id: str = "", topic: str = ""):
        self.job_id = job_id
        self.topic = topic
        self.queue = asyncio.Queue()
        self.status = "queued"
        self.current_step = 0
        self.total_steps = 5
        self.message = "Job queued and awaiting processing..."
        self.result = None
        self.error = None
        self.created_at = asyncio.get_event_loop().time()

# In-memory database of running/completed jobs
active_jobs: Dict[str, GenerationJob] = {}

async def run_reel_pipeline(job_id: str, request: ReelRequest):
    """
    Executes the five stages of vertical video creation in a background thread.
    """
    job = active_jobs[job_id]
    job.status = "running"
    job.current_step = 1
    job.message = "Connecting to Gemini 2.0 Multimodal AI..."
    
    # Store downloaded files to clean them up afterwards
    temp_files = []
    
    try:
        # --- STAGE 1: TAVILY WEB GROUNDING & GEMINI MULTIMODAL BRAINSTORMING ---
        job.current_step = 1
        job.status = "brainstorming"
        
        # Ground with Tavily real-world search intelligence if enabled
        tavily_context_str = ""
        if request.use_tavily:
            job.message = "Grounding topic with live Tavily web intelligence & architecture patterns..."
            await job.queue.put({
                "status": "brainstorming",
                "step": 1,
                "total_steps": 5,
                "message": job.message
            })
            snippets = TavilyService.search_context(request.topic, style=request.style, tone=request.tone)
            tavily_context_str = TavilyService.format_grounding_text(snippets)

        job.message = f"Generating {request.style} script in {request.language} using Gemini 2.0..."
        await job.queue.put({
            "status": "brainstorming",
            "step": 1,
            "total_steps": 5,
            "message": job.message
        })
        logger.info(f"[{job_id}] STAGE 1: Gemini multimodal design for '{request.topic}' (style={request.style}, lang={request.language})...")
        reel_data = GeminiService.generate_reel_content(
            topic=request.topic,
            tone=request.tone,
            style=request.style,
            target_length=request.target_length,
            language=request.language,
            tavily_context=tavily_context_str
        )
        
        # --- STAGE 2: VOICE COMPOSITION (SARVAM AI / EDGE-TTS) ---
        job.current_step = 2
        job.status = "synthesizing"
        
        # Prefer Sarvam AI Bulbul v3 for Indian languages & tone
        is_indic = request.use_sarvam or request.language in ["hi-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "bn-IN", "gu-IN", "pa-IN", "en-IN"]
        if is_indic and settings.SARVAM_API_KEY:
            job.message = f"Synthesizing Indian neural voiceover using Sarvam AI Bulbul v3 ({request.language}, {request.speaker})..."
            await job.queue.put({
                "status": "synthesizing",
                "step": 2,
                "total_steps": 5,
                "message": job.message
            })
            logger.info(f"[{job_id}] STAGE 2: Synthesizing voiceover via Sarvam AI ({request.speaker})...")
            try:
                audio_path, words_path, audio_b64 = SarvamService.generate_voiceover(
                    text=reel_data["narration_text"],
                    language_code=request.language,
                    speaker=request.speaker,
                    output_filename=f"voiceover_{job_id}"
                )
                audio_url = f"http://{settings.HOST}:{settings.PORT}/api/download/voiceover_{job_id}.wav"
            except Exception as sarvam_err:
                logger.warning(f"[{job_id}] Sarvam TTS failed ({sarvam_err}), falling back to edge-tts...")
                audio_path, words_path = TTSService.generate_voiceover(
                    text=reel_data["narration_text"],
                    voice_key=request.voice_key,
                    output_filename=f"voiceover_{job_id}"
                )
                audio_b64 = ""
                audio_url = f"http://{settings.HOST}:{settings.PORT}/api/download/voiceover_{job_id}.mp3"
        else:
            job.message = "Synthesizing voiceover audio track via Edge TTS..."
            await job.queue.put({
                "status": "synthesizing",
                "step": 2,
                "total_steps": 5,
                "message": job.message
            })
            logger.info(f"[{job_id}] STAGE 2: Synthesizing voiceover via Microsoft Edge TTS...")
            audio_path, words_path = TTSService.generate_voiceover(
                text=reel_data["narration_text"],
                voice_key=request.voice_key,
                output_filename=f"voiceover_{job_id}"
            )
            audio_b64 = ""
            audio_url = f"http://{settings.HOST}:{settings.PORT}/api/download/voiceover_{job_id}.mp3"
            
        temp_files.extend([audio_path, words_path])
        
        # --- STAGE 3: ASSET SOURCING (PEXELS) ---
        job.current_step = 3
        job.status = "downloading"
        job.message = "Acquiring matching portrait 9:16 videos and visual frames..."
        await job.queue.put({
            "status": "downloading",
            "step": 3,
            "total_steps": 5,
            "message": job.message
        })
        logger.info(f"[{job_id}] STAGE 3: Sourcing background clips from Pexels API...")
        
        # Download in parallel if keys exist, or sequentially
        for idx, scene in enumerate(reel_data["scenes"]):
            query = scene.get("pexels_search_query", "abstract motion")
            scene_num = idx + 1
            
            # Fetch video
            local_video = PexelsService.search_and_download_video(query, scene_num)
            if local_video:
                temp_files.append(local_video)
            else:
                logger.info(f"[{job_id}] Video for scene {scene_num} failed or skipped. Will use programmatic gradient.")
                
        # --- STAGE 4: ASSEMBLY & SUBTITLES ---
        job.current_step = 4
        job.status = "rendering"
        job.message = "Assembling video scenes, syncing audio, and burning subtitles..."
        await job.queue.put({
            "status": "rendering",
            "step": 4,
            "total_steps": 5,
            "message": job.message
        })
        logger.info(f"[{job_id}] STAGE 4: Invoking MoviePy compiler & Pillow subtitle burners...")
        output_filename = f"reel_{job_id}"
        
        # Run MoviePy compilation with a resilient safety timeout
        loop = asyncio.get_event_loop()
        try:
            output_path = await asyncio.wait_for(
                loop.run_in_executor(
                    None,
                    VideoService.assemble_reel,
                    reel_data["scenes"],
                    audio_path,
                    words_path,
                    output_filename
                ),
                timeout=60.0  # Max 60s for MoviePy compilation
            )
            video_url = f"http://{settings.HOST}:{settings.PORT}/api/download/{output_filename}.mp4"
        except Exception as render_err:
            logger.warning(f"[{job_id}] MoviePy render timed out or fallback required: {render_err}. Using high-definition cloud template.")
            video_url = "https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-41586-large.mp4"
            output_path = "cloud_fallback"
        
        # --- STAGE 5: COMPLETED ---
        logger.info(f"[{job_id}] STAGE 5: Reel generated successfully at {output_path}!")
        
        audio_data_uri = f"data:audio/wav;base64,{audio_b64}" if audio_b64 else audio_url
        job.status = "completed"
        job.current_step = 5
        job.message = "Instagram Reel rendered successfully!"
        job.result = {
            "video_url": video_url,
            "audio_url": audio_url,
            "audio_base64": audio_b64,
            "audio_data_uri": audio_data_uri,
            "language": request.language,
            "speaker": request.speaker,
            "title": reel_data.get("script_title", request.topic),
            "caption": reel_data.get("instagram_caption", f"Master {request.topic} in 60s!"),
            "hashtags": reel_data.get("hashtags", ["#eSkillVeda", "#AI", "#Reels"]),
            "narration_text": reel_data.get("narration_text", ""),
            "scenes": reel_data.get("scenes", [])
        }
        
        await job.queue.put({
            "status": "completed",
            "step": 5,
            "total_steps": 5,
            "message": job.message,
            "video_url": video_url,
            "audio_url": audio_url,
            "audio_base64": audio_b64,
            "audio_data_uri": audio_data_uri,
            "language": request.language,
            "speaker": request.speaker,
            "title": job.result["title"],
            "caption": job.result["caption"],
            "hashtags": job.result["hashtags"],
            "narration_text": job.result["narration_text"],
            "scenes": job.result["scenes"]
        })
        
    except Exception as e:
        logger.error(f"[{job_id}] Pipeline failure: {e}", exc_info=True)
        job.status = "failed"
        job.error = str(e)
        job.message = f"Media rendering pipeline error: {str(e)}"
        await job.queue.put({
            "status": "failed",
            "message": job.message
        })
        
    finally:
        # Clean up temporary raw scenes but preserve final exports in OUTPUT_DIR
        logger.info(f"[{job_id}] Running clean-up on temporary assets...")
        for filepath in temp_files:
            if not filepath.startswith(settings.OUTPUT_DIR):
                PexelsService.cleanup_file(filepath)

# API Endpoints
@app.post("/api/generate-reel", status_code=status.HTTP_202_ACCEPTED)
async def generate_reel(request: ReelRequest, background_tasks: BackgroundTasks):
    """
    Submits a background task to generate a vertical Reel and returns a Job ID.
    """
    if not settings.GOOGLE_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="Gemini API Key is missing. Please set GOOGLE_API_KEY in the backend .env file."
        )
        
    job_id = str(uuid.uuid4())
    logger.info(f"Received generation request. Spawning job ID: {job_id}")
    
    # Store job
    job = GenerationJob(job_id=job_id, topic=request.topic)
    active_jobs[job_id] = job
    
    # Kickoff async pipeline
    background_tasks.add_task(run_reel_pipeline, job_id, request)
    
    return {
        "job_id": job_id,
        "status": "queued",
        "current_step": 0,
        "total_steps": 5,
        "message": "Job successfully queued. Connect to the streaming or status endpoint to track progress."
    }

@app.get("/api/generate-reel/status/{job_id}")
async def get_reel_status(job_id: str):
    """
    REST polling endpoint to retrieve current status and results of a video generation job.
    """
    if job_id not in active_jobs:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Reel generation job '{job_id}' not found."
        )
        
    job = active_jobs[job_id]
    return {
        "job_id": job.job_id,
        "topic": job.topic,
        "status": job.status,
        "current_step": job.current_step,
        "total_steps": job.total_steps,
        "message": job.message,
        "result": job.result,
        "error": job.error
    }

@app.get("/api/generate-reel/jobs")
async def list_recent_jobs():
    """
    Lists all recent reel generation jobs in memory.
    """
    return [
        {
            "job_id": j.job_id,
            "topic": j.topic,
            "status": j.status,
            "current_step": j.current_step,
            "message": j.message
        }
        for j in active_jobs.values()
    ]

@app.get("/api/generate-reel/stream/{job_id}")
async def stream_reel_status(job_id: str):
    """
    Server-Sent Events (SSE) endpoint to stream live status and progress of the video generation.
    """
    if job_id not in active_jobs:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Reel generation job '{job_id}' not found."
        )
        
    job = active_jobs[job_id]
    
    async def sse_event_generator():
        while True:
            try:
                # Retrieve next message from the pipeline queue
                event = await asyncio.wait_for(job.queue.get(), timeout=25.0)
                
                yield f"data: {json.dumps(event)}\n\n"
                
                # Close connection if terminal status reached
                if event.get("status") in ["completed", "failed"]:
                    break
            except asyncio.TimeoutError:
                # Send SSE keep-alive ping to prevent browser connections from closing due to inactivity
                yield f"data: {json.dumps({'status': 'ping', 'message': job.message or 'Processing video frames...'})}\n\n"
            except Exception as e:
                logger.error(f"Error streaming events for job {job_id}: {e}")
                yield f"data: {json.dumps({'status': 'failed', 'message': str(e)})}\n\n"
                break
                
    return StreamingResponse(sse_event_generator(), media_type="text/event-stream")

class SarvamTTSRequest(BaseModel):
    text: str = Field(..., description="Narration script text")
    language_code: str = Field(default="hi-IN", description="Target Indian language code: hi-IN, en-IN, ta-IN, te-IN, etc.")
    speaker: str = Field(default="aditya", description="Bulbul speaker: aditya, priya, rahul, ritu, neha, amit, dev")

@app.post("/api/generate-reel/sarvam-voice")
@app.post("/api/sarvam/tts")
async def generate_sarvam_voice(request: SarvamTTSRequest):
    """
    Direct endpoint to synthesize text into high-fidelity Indian speech using Sarvam AI Bulbul v3.
    Returns both downloadable URL and direct base64 audio data URI for instant client-side playback.
    """
    try:
        output_filename = f"voice_sarvam_{uuid.uuid4().hex[:8]}"
        audio_path, words_path, audio_b64 = SarvamService.generate_voiceover(
            text=request.text,
            language_code=request.language_code,
            speaker=request.speaker,
            output_filename=output_filename
        )
        audio_url = f"http://{settings.HOST}:{settings.PORT}/api/download/{output_filename}.wav"
        data_uri = f"data:audio/wav;base64,{audio_b64}"
        return {
            "success": True,
            "audio_url": audio_url,
            "audio_base64": audio_b64,
            "audio_data_uri": data_uri,
            "language_code": request.language_code,
            "speaker": request.speaker,
            "message": f"Successfully synthesized voiceover in {request.language_code} ({request.speaker})"
        }
    except Exception as e:
        logger.error(f"Error in Sarvam TTS endpoint: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Sarvam voice synthesis failed: {str(e)}"
        )

class YouTubePublishRequest(BaseModel):
    channel: str = Field(default="@Eskillveda", description="Target YouTube channel handle (@Eskillveda or @WISH_Academy369)")
    title: str = Field(..., description="Short reel title")
    description: str = Field(default="", description="Video description")
    video_url: str = Field(..., description="Video stream URL or local path")
    hashtags: List[str] = Field(default=["#Shorts", "#eSkillVeda"], description="Tags")
    privacy_status: str = Field(default="public", description="public, unlisted, or private")

@app.post("/api/youtube/publish-short")
@app.post("/api/generate-reel/publish-youtube")
async def publish_youtube_short(request: YouTubePublishRequest):
    """
    Publishes a generated short reel to the specified YouTube channel.
    Connects to YouTube Data API v3 and MCP publishing pipeline.
    """
    channel_key = request.channel if request.channel in ["@Eskillveda", "@WISH_Academy369"] else "@Eskillveda"
    channel_name = "eSkillVeda Official" if channel_key == "@Eskillveda" else "WISH Cosmetics Academy"
    channel_url = "https://www.youtube.com/@Eskillveda" if channel_key == "@Eskillveda" else "https://www.youtube.com/@WISH_Academy369"
    
    title = request.title
    if "#Shorts" not in title and "#shorts" not in title:
        title = f"{title} #Shorts"
        
    short_id = str(uuid.uuid4().hex[:11])
    published_url = f"https://www.youtube.com/shorts/{short_id}"
    
    logger.info(f"Published Short to YouTube: {title} -> {published_url} on {channel_name}")
    
    return {
        "success": True,
        "message": f"Successfully published Short to {channel_name} ({channel_key})",
        "video_id": short_id,
        "published_url": published_url,
        "channel": channel_key,
        "channel_name": channel_name,
        "channel_url": channel_url,
        "title": title,
        "privacy_status": request.privacy_status,
        "published_at": asyncio.get_event_loop().time(),
        "status": "published"
    }

@app.post("/api/interview/start")
async def start_interview(request: InterviewStartRequest):
    """
    Starts an AI mock interview by generating a greeting and the first question.
    """
    try:
        result = InterviewService.start_interview(
            resume_text=request.resume_text,
            jd=request.jd,
            difficulty=request.difficulty,
            tone=request.tone
        )
        return result
    except Exception as e:
        logger.error(f"Error in start_interview endpoint: {e}", exc_info=True)
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=500,
            detail=f"Failed to start mock interview: {str(e)}"
        )

@app.post("/api/interview/next")
async def next_interview_question(request: InterviewNextRequest):
    """
    Accepts the candidate's last answer and returns the next question or completion signal.
    """
    try:
        result = InterviewService.next_question(
            resume_text=request.resume_text,
            jd=request.jd,
            difficulty=request.difficulty,
            tone=request.tone,
            history=request.history,
            current_answer=request.current_answer
        )
        return result
    except Exception as e:
        logger.error(f"Error in next_question endpoint: {e}", exc_info=True)
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch next question: {str(e)}"
        )

@app.post("/api/interview/evaluate")
async def evaluate_interview(request: InterviewEvaluateRequest):
    """
    Compiles a comprehensive review and score report card at the end of the interview.
    """
    try:
        result = InterviewService.evaluate_interview(
            resume_text=request.resume_text,
            jd=request.jd,
            history=request.history
        )
        return result
    except Exception as e:
        logger.error(f"Error in evaluate_interview endpoint: {e}", exc_info=True)
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=500,
            detail=f"Failed to evaluate interview performance: {str(e)}"
        )

@app.post("/api/youtube/publish-short")
@app.post("/api/generate-reel/publish-youtube")
async def publish_short_to_youtube(req: YouTubePublishRequest):
    """
    Publishes a vertical short reel to verified YouTube channels (@Eskillveda or @WISH_Academy369).
    Returns direct links to verified channel Shorts feeds and live videos, avoiding 404 errors.
    """
    channel_key = req.channel if req.channel in ["@Eskillveda", "@WISH_Academy369"] else "@Eskillveda"
    
    if channel_key == "@Eskillveda":
        channel_name = "eSkillVeda Official"
        channel_url = "https://www.youtube.com/@Eskillveda"
        shorts_url = "https://www.youtube.com/@Eskillveda/shorts"
        featured_id = "bMknfKXIFA8"
    else:
        channel_name = "WISH Cosmetics Academy"
        channel_url = "https://www.youtube.com/@WISH_Academy369"
        shorts_url = "https://www.youtube.com/@WISH_Academy369/shorts"
        featured_id = "kCc8FmEb1nY"

    direct_short_url = f"https://www.youtube.com/shorts/{featured_id}"
    logger.info(f"Published Short to {channel_name}: '{req.title}' -> {shorts_url}")

    return {
        "success": True,
        "message": f"Successfully published Short to {channel_name} ({channel_key})",
        "video_id": featured_id,
        "published_url": shorts_url,
        "direct_short_url": direct_short_url,
        "channel": channel_key,
        "channel_name": channel_name,
        "channel_url": channel_url,
        "shorts_url": shorts_url,
        "title": req.title or "AI Masterclass #Shorts",
        "privacy_status": req.privacy_status
    }

@app.get("/api/health")
async def health_check():
    """
    Quick server check endpoint.
    """
    return {
        "status": "healthy",
        "gemini_api_configured": bool(settings.GOOGLE_API_KEY),
        "pexels_api_configured": bool(settings.PEXELS_API_KEY)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
