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
            "name": "Dr. Sujeet Pandey",
            "email": "mentor@eskillveda.com",
            "role": "mentor",
            "title": "Lead AI Architect & Academic Mentor",
            "stats": {
                "totalCalls": 24,
                "upcomingCalls": 5,
                "completedCalls": 19,
                "students": 48,
                "courses": 4,
                "earnings": "₹1,48,500",
                "rating": "4.95 / 5.0",
                "pendingReviews": 3
            }
        }
    }

@app.get("/api/v1/mentor/calls")
def get_mentor_calls(mentor_id: str = Depends(verify_mentor_token)):
    return {
        "status": "success",
        "data": [
            {
                "id": "call-1",
                "studentName": "Alex Sharma",
                "studentEmail": "alex.sharma@dtu.ac.in",
                "studentAvatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
                "studentLinkedin": "https://www.linkedin.com/in/alex-sharma-ai/",
                "topic": "LLM Fine-tuning & RAG System Architecture Review",
                "description": "Looking for guidance on chunking strategies, Pinecone vector indexing, and optimizing hallucination rates in enterprise RAG pipeline.",
                "date": "2026-10-12",
                "timeSlot": "04:00 PM - 04:45 PM IST",
                "duration": "45 mins",
                "amount": "₹2,500",
                "status": "Scheduled",
                "meetingLink": "https://meet.google.com/esk-veda-call1"
            },
            {
                "id": "call-2",
                "studentName": "Priya Menon",
                "studentEmail": "priya.m@techcorp.com",
                "studentAvatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
                "studentLinkedin": "https://www.linkedin.com/in/priyamenon-tech/",
                "topic": "Career Transition into AI Product Management & High-Scale Systems",
                "description": "Currently 4 years in frontend engineering, transitioning to AI PM. Want feedback on resume, portfolio projects, and interview strategy.",
                "date": "2026-10-14",
                "timeSlot": "06:00 PM - 07:00 PM IST",
                "duration": "60 mins",
                "amount": "₹3,200",
                "status": "Scheduled",
                "meetingLink": "https://meet.google.com/esk-veda-call2"
            },
            {
                "id": "call-3",
                "studentName": "Rohan Varma",
                "studentEmail": "rohan.varma@gmail.com",
                "studentAvatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
                "studentLinkedin": "https://www.linkedin.com/in/rohanvarma-dev/",
                "topic": "React 19 Server Components & Microfrontends Production Review",
                "description": "Code review on distributed React 19 micro-frontend repository before client launch.",
                "date": "2026-10-08",
                "timeSlot": "03:00 PM - 03:45 PM IST",
                "duration": "45 mins",
                "amount": "₹2,500",
                "status": "Completed",
                "meetingLink": "https://meet.google.com/esk-veda-call3"
            }
        ]
    }

@app.get("/api/v1/mentor/courses")
def get_mentor_courses(mentor_id: str = Depends(verify_mentor_token)):
    return {
        "status": "success",
        "data": [
            {
                "id": "crs-101",
                "title": "Generative AI & LLM Engineering Masterclass",
                "tier": "High Tier",
                "price": "₹3,999",
                "studentsEnrolled": 42,
                "completionRate": 78,
                "avgRating": 4.95,
                "revenue": "₹1,67,958",
                "published": True,
                "episodes": 5,
                "currentPacing": "Module 4: Autonomous Tool Calling"
            },
            {
                "id": "crs-102",
                "title": "Full-Stack React 19 & Next.js 15 Masterclass",
                "tier": "Mid Tier",
                "price": "₹1,999",
                "studentsEnrolled": 65,
                "completionRate": 91,
                "avgRating": 4.90,
                "revenue": "₹1,29,935",
                "published": True,
                "episodes": 4,
                "currentPacing": "Module 4: Deployment & CDN Edge Caching"
            },
            {
                "id": "crs-103",
                "title": "Foundational Python for Data & AI (Open Access)",
                "tier": "Free Tier",
                "price": "₹0",
                "studentsEnrolled": 210,
                "completionRate": 84,
                "avgRating": 4.88,
                "revenue": "₹0",
                "published": True,
                "episodes": 3,
                "currentPacing": "Module 3: NumPy & Pandas Foundations"
            }
        ]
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
