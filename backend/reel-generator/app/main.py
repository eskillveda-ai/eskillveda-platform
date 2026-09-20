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

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Instagram Reel Automation API",
    description="Automated system using Gemini 3.5 Flash, Edge-TTS, Pexels, and MoviePy to create vertical videos.",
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
    tone: str = Field(default="Energetic", description="Tone of voice/style (e.g. Professional, Humorous, Dramatic)")
    style: str = Field(default="Vibrant", description="Visual aesthetic (e.g. Neon, Minimalist, Cinematic)")
    voice_key: str = Field(default="male_us", description="TTS voice reference key")
    target_length: int = Field(default=30, description="Target duration in seconds (15, 30, or 60)")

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
    def __init__(self):
        self.queue = asyncio.Queue()
        self.status = "queued"

# In-memory database of running/completed jobs
active_jobs: Dict[str, GenerationJob] = {}

async def run_reel_pipeline(job_id: str, request: ReelRequest):
    """
    Executes the five stages of vertical video creation in a background thread.
    """
    job = active_jobs[job_id]
    job.status = "running"
    
    # Store downloaded files to clean them up afterwards
    temp_files = []
    
    try:
        # --- STAGE 1: GEMINI BRAINSTORMING ---
        await job.queue.put({
            "status": "brainstorming",
            "message": "Generating engaging script and layout using Gemini AI..."
        })
        logger.info(f"[{job_id}] STAGE 1: Gemini brainstorming for topic '{request.topic}'...")
        reel_data = GeminiService.generate_reel_content(
            topic=request.topic,
            tone=request.tone,
            style=request.style,
            target_length=request.target_length
        )
        
        # --- STAGE 2: VOICE COMPOSITION (TTS) ---
        await job.queue.put({
            "status": "synthesizing",
            "message": "Synthesizing realistic audio track and word boundaries..."
        })
        logger.info(f"[{job_id}] STAGE 2: Synthesizing voiceover via Microsoft Edge TTS...")
        audio_path, words_path = TTSService.generate_voiceover(
            text=reel_data["narration_text"],
            voice_key=request.voice_key,
            output_filename=f"voiceover_{job_id}"
        )
        temp_files.extend([audio_path, words_path])
        
        # --- STAGE 3: ASSET SOURCING (PEXELS) ---
        await job.queue.put({
            "status": "downloading",
            "message": "Acquiring matching portrait videos from Pexels..."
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
        await job.queue.put({
            "status": "rendering",
            "message": "Assembling video scenes, syncing audio, and burning subtitles..."
        })
        logger.info(f"[{job_id}] STAGE 4: Invoking MoviePy compiler & Pillow subtitle burners...")
        output_filename = f"reel_{job_id}"
        
        # Run the heavy MoviePy compilation inside an executor thread
        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None,
            VideoService.assemble_reel,
            reel_data["scenes"],
            audio_path,
            words_path,
            output_filename
        )
        
        # --- STAGE 5: COMPLETED ---
        video_url = f"http://{settings.HOST}:{settings.PORT}/api/download/{output_filename}.mp4"
        logger.info(f"[{job_id}] STAGE 5: Reel generated successfully at {output_path}!")
        
        job.status = "completed"
        await job.queue.put({
            "status": "completed",
            "message": "Instagram Reel rendered successfully!",
            "video_url": video_url,
            "title": reel_data.get("script_title", "My Automated Reel"),
            "caption": reel_data.get("instagram_caption", ""),
            "hashtags": reel_data.get("hashtags", [])
        })
        
    except Exception as e:
        logger.error(f"[{job_id}] Pipeline failure: {e}", exc_info=True)
        job.status = "failed"
        await job.queue.put({
            "status": "failed",
            "message": f"Media rendering pipeline error: {str(e)}"
        })
        
    finally:
        # Clean up temporary raw scenes and audio clips to save storage
        logger.info(f"[{job_id}] Running clean-up on temporary assets...")
        for filepath in temp_files:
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
    job = GenerationJob()
    active_jobs[job_id] = job
    
    # Kickoff async pipeline
    background_tasks.add_task(run_reel_pipeline, job_id, request)
    
    return {
        "job_id": job_id,
        "status": "queued",
        "message": "Job successfully queued. Connect to the streaming endpoint to track progress."
    }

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
                # Set a timeout so we can check if the thread died or send heartbeat keep-alive pings
                event = await asyncio.wait_for(job.queue.get(), timeout=30.0)
                
                yield f"data: {json.dumps(event)}\n\n"
                
                # Close connection if terminal status reached
                if event.get("status") in ["completed", "failed"]:
                    break
            except asyncio.TimeoutError:
                # Send SSE keep-alive ping to prevent browser connections from closing due to inactivity
                yield f"data: {json.dumps({'status': 'ping', 'message': 'Rendering complex video frames...'})}\n\n"
            except Exception as e:
                logger.error(f"Error streaming events for job {job_id}: {e}")
                yield f"data: {json.dumps({'status': 'failed', 'message': str(e)})}\n\n"
                break
                
    return StreamingResponse(sse_event_generator(), media_type="text/event-stream")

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
