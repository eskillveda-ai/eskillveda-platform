from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

app = FastAPI(
    title="Student Dashboard Microservice",
    description="REST API service for Student Dashboard metrics, course progress, and student AI tools.",
    version="1.0.0"
)

# Enable CORS for UI Component
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas
class SkillGapRequest(BaseModel):
    targetRole: str
    currentSkills: List[str]

class SkillGapResponse(BaseModel):
    status: str
    targetRole: str
    missingSkills: List[str]
    recommendedRoadmap: List[str]
    readinessScore: int

class StudyPlanRequest(BaseModel):
    goal: str
    weeklyHours: int

class StudyPlanResponse(BaseModel):
    status: str
    weeklyPlan: List[dict]

# Dummy authentication helper
def verify_student_token(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        # For development flexibility, allow requests or log warning
        pass
    return "student_123"

@app.get("/")
def root():
    return {"service": "Student Dashboard Microservice", "status": "online", "port": 8001}

@app.get("/api/v1/student/profile")
def get_student_profile(student_id: str = Depends(verify_student_token)):
    return {
        "status": "success",
        "data": {
            "studentId": student_id,
            "name": "Jane Student",
            "email": "student@eskillveda.com",
            "role": "student",
            "bio": "Fullstack Web & AI Development Student",
            "stats": {
                "courses": 4,
                "resumes": 2,
                "blogs": 3,
                "avgProgress": 72
            }
        }
    }

@app.get("/api/v1/student/courses")
def get_enrolled_courses(student_id: str = Depends(verify_student_token)):
    return {
        "status": "success",
        "data": [
            {
                "id": "c1",
                "title": "Fullstack React & Node.js Masterclass",
                "category": "Web Development",
                "progressPercentage": 85,
                "totalModules": 12,
                "completedModules": 10,
                "isPaid": True,
                "nextLesson": "Building RESTful API Interceptors"
            },
            {
                "id": "c2",
                "title": "AI & Prompt Engineering for Engineers",
                "category": "Artificial Intelligence",
                "progressPercentage": 60,
                "totalModules": 8,
                "completedModules": 5,
                "isPaid": True,
                "nextLesson": "Fine-tuning & Structured Outputs"
            },
            {
                "id": "c3",
                "title": "Data Structures & System Design",
                "category": "Computer Science",
                "progressPercentage": 40,
                "totalModules": 15,
                "completedModules": 6,
                "isPaid": False,
                "nextLesson": "Microservices Architecture & REST API Protocols"
            }
        ]
    }

@app.post("/api/v1/student/ai/skill-gap", response_model=SkillGapResponse)
def analyze_skill_gap(request: SkillGapRequest):
    # Standard role analysis rules
    role_requirements = {
        "Frontend Architect": ["React", "TypeScript", "Performance Optimization", "Micro-frontends", "CI/CD"],
        "Fullstack Developer": ["React", "Node.js", "FastAPI", "PostgreSQL", "Docker", "REST API"],
        "AI Engineer": ["Python", "PyTorch", "FastAPI", "LangChain", "Gemini API", "Vector Databases"]
    }
    
    required = role_requirements.get(request.targetRole, ["Data Structures", "System Design", "REST APIs", "Git"])
    missing = [skill for skill in required if skill not in request.currentSkills]
    match_count = len(required) - len(missing)
    readiness = int((match_count / max(len(required), 1)) * 100)
    
    return SkillGapResponse(
        status="success",
        targetRole=request.targetRole,
        missingSkills=missing if missing else ["Advanced System Architecture"],
        recommendedRoadmap=[f"Module: Mastering {skill}" for skill in (missing or ["Architecture Patterns"])],
        readinessScore=readiness
    )

@app.post("/api/v1/student/ai/study-plan", response_model=StudyPlanResponse)
def generate_study_plan(request: StudyPlanRequest):
    return StudyPlanResponse(
        status="success",
        weeklyPlan=[
            {"week": 1, "topic": "Core Fundamentals & REST Architecture", "hours": request.weeklyHours},
            {"week": 2, "topic": "Hands-on Microservice Scaffolding & API Integration", "hours": request.weeklyHours},
            {"week": 3, "topic": "AI Tools Integration & State Optimization", "hours": request.weeklyHours},
            {"week": 4, "topic": "Portfolio Deployment & Interview Practice", "hours": request.weeklyHours}
        ]
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
