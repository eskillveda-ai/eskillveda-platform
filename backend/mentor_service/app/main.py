from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

app = FastAPI(
    title="Mentor Dashboard Microservice",
    description="REST API service for Mentor Workspace analytics, mentee management, reviews, and mentor AI tools.",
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
class FeedbackSubmission(BaseModel):
    feedbackText: str
    rating: int
    approved: bool

class ReviewAssistantRequest(BaseModel):
    studentSubmission: str
    reviewType: str

class ReviewAssistantResponse(BaseModel):
    status: str
    reviewType: str
    aiSuggestedFeedback: str
    keyHighlights: List[str]
    improvementAreas: List[str]

# Dummy authentication helper
def verify_mentor_token(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        pass
    return "mentor_987"

@app.get("/")
def root():
    return {"service": "Mentor Dashboard Microservice", "status": "online", "port": 8002}

@app.get("/api/v1/mentor/overview")
def get_mentor_overview(mentor_id: str = Depends(verify_mentor_token)):
    return {
        "status": "success",
        "data": {
            "mentorId": mentor_id,
            "name": "Dr. Alex Vance",
            "email": "alex.vance@eskillveda.com",
            "role": "mentor",
            "title": "Senior AI & Cloud Architect",
            "stats": {
                "students": 18,
                "courses": 4,
                "earnings": "$3,850",
                "rating": "4.9 / 5.0",
                "pendingReviews": 4
            }
        }
    }

@app.get("/api/v1/mentor/mentees")
def get_assigned_mentees(mentor_id: str = Depends(verify_mentor_token)):
    return {
        "status": "success",
        "data": [
            {
                "id": "m_student_1",
                "name": "Jane Student",
                "email": "jane@example.com",
                "enrolledCourse": "Fullstack React & Node.js Masterclass",
                "progressPercentage": 85,
                "status": "Active",
                "lastActive": "2 hours ago"
            },
            {
                "id": "m_student_2",
                "name": "Mark Miller",
                "email": "mark.m@example.com",
                "enrolledCourse": "AI & Prompt Engineering",
                "progressPercentage": 45,
                "status": "Needs Review",
                "lastActive": "1 day ago"
            },
            {
                "id": "m_student_3",
                "name": "Sarah Connor",
                "email": "sarah.c@example.com",
                "enrolledCourse": "Data Structures & System Design",
                "progressPercentage": 92,
                "status": "Active",
                "lastActive": "30 mins ago"
            }
        ]
    }

@app.post("/api/v1/mentor/reviews/{review_id}/feedback")
def submit_review_feedback(review_id: str, feedback: FeedbackSubmission):
    return {
        "status": "success",
        "reviewId": review_id,
        "message": "Feedback submitted successfully.",
        "details": feedback
    }

@app.post("/api/v1/mentor/ai/review-assistant", response_model=ReviewAssistantResponse)
def generate_ai_review_feedback(request: ReviewAssistantRequest):
    return ReviewAssistantResponse(
        status="success",
        reviewType=request.reviewType,
        aiSuggestedFeedback=(
            f"The submission ({request.studentSubmission}) demonstrates solid implementation of component separation and REST API design. "
            "Clean exception handling and clear interface definitions observed."
        ),
        keyHighlights=[
            "Excellent modular file organization",
            "Clear REST API schema contracts",
            "Proper CORS configuration"
        ],
        improvementAreas=[
            "Consider adding request rate-limiting middleware",
            "Include automated integration tests for high throughput"
        ]
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8002, reload=True)
