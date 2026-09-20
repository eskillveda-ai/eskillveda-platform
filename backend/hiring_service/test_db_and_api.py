"""
Automated Integration & DB Test Suite for Hiring AI Agent
Tests:
1. SQLite DB Schema creation & seeding
2. User Sign Up (Recruiter & Candidate)
3. User Sign In
4. Job Creation & Fetching
5. Candidate Resume Match Score (Gemini Flash -> Cohere -> Local NLP)
6. Candidate Resume Enhancement
7. Candidate Resume Gap Analysis
8. Candidate Application Submission (DB Insert)
9. Recruiter Fetching Applications (DB Query)
10. Recruiter Bulk Rerank Top 50 Unique Resumes
11. Interview Scheduling & DB persistence
"""

import sys
import os
import json

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
from fastapi.testclient import TestClient
from backend.hiring_service.app.main import app, get_db

client = TestClient(app)

def run_all_tests():
    print("==========================================================")
    print("[TEST SUITE] STARTING HIRING AI AGENT BACKEND & DB TEST SUITE")
    print("==========================================================")
    
    # 1. Test Health
    res = client.get("/api/v1/hiring_ai_agent/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    health_data = res.json()
    print(f"[PASS] 1. Health & DB Check Passed: {health_data['db_status']} | Jobs in DB: {health_data['jobs_count']}")
    
    # 2. Test User Sign Up (Candidate)
    cand_email = f"test.candidate.{os.getpid()}@example.com"
    res = client.post("/api/v1/hiring_ai_agent/auth/signup", json={
        "email": cand_email,
        "password": "securepassword123",
        "full_name": "Siddharth Verma",
        "role": "candidate",
        "headline": "Full-Stack AI Developer",
        "skills": ["Python", "FastAPI", "React", "LangChain"]
    })
    assert res.status_code == 200, f"Candidate signup failed: {res.text}"
    cand_user = res.json()["user"]
    print(f"[PASS] 2. Candidate Sign Up Passed: {cand_user['full_name']} ({cand_user['role']})")
    
    # 3. Test User Sign In (Recruiter)
    rec_email = f"recruiter.{os.getpid()}@eskillveda.com"
    res = client.post("/api/v1/hiring_ai_agent/auth/signin", json={
        "email": rec_email,
        "password": "recruiterpass"
    })
    assert res.status_code == 200, f"Recruiter signin failed: {res.text}"
    rec_user = res.json()["user"]
    print(f"[PASS] 3. Recruiter Sign In Passed: {rec_user['full_name']} ({rec_user['role']})")
    
    # 4. Test Job Retrieval
    res = client.get("/api/v1/hiring_ai_agent/jobs")
    assert res.status_code == 200
    jobs = res.json()["jobs"]
    assert len(jobs) > 0, "No jobs returned from DB"
    test_job = jobs[0]
    print(f"[PASS] 4. Job DB Query Passed: Retrieved {len(jobs)} active jobs. Target: '{test_job['title']}'")
    
    # 5. Test Candidate Match Scoring
    sample_resume = """
    Siddharth Verma - Full-Stack AI Engineer
    Experience: 4 years designing distributed Python and FastAPI microservices with React 19 frontends.
    Skills: Python, FastAPI, React, PostgreSQL, Docker, LangChain, RAG, PyTorch.
    Achievements: Scaled high-throughput inference service handling 50k requests/min.
    """
    res = client.post("/api/v1/hiring_ai_agent/candidate/match-score", json={
        "job_id": test_job["id"],
        "job_title": test_job["title"],
        "job_description": test_job["description"],
        "required_skills": test_job["required_skills"],
        "resume_text": sample_resume
    })
    assert res.status_code == 200, f"Match score failed: {res.text}"
    score_data = res.json()
    print(f"[PASS] 5. Candidate Match Score Passed: Score={score_data['match_score']}/100 | Label: {score_data['rating_label']}")
    
    # 6. Test Candidate Resume Enhancement
    res = client.post("/api/v1/hiring_ai_agent/candidate/enhance-resume", json={
        "job_title": test_job["title"],
        "job_description": test_job["description"],
        "required_skills": test_job["required_skills"],
        "resume_text": sample_resume
    })
    assert res.status_code == 200, f"Resume enhance failed: {res.text}"
    enhance_data = res.json()
    print(f"[PASS] 6. AI Resume Enhancement Passed: Estimated New Score={enhance_data['estimated_new_score']}% | Added Keywords={len(enhance_data['added_keywords'])}")
    
    # 7. Test Resume Gap Analysis
    res = client.post("/api/v1/hiring_ai_agent/candidate/resume-gap", json={
        "target_role": "Principal AI Architect",
        "target_industry": "Enterprise GenAI",
        "resume_text": sample_resume
    })
    assert res.status_code == 200, f"Resume gap failed: {res.text}"
    gap_data = res.json()["analysis"]
    print(f"[PASS] 7. Resume Gap Analysis Passed: Level={gap_data['current_match_level']} | Gaps Identified={len(gap_data['critical_skill_gaps'])}")
    
    # 8. Test Candidate Application Submission (DB Insert)
    res = client.post("/api/v1/hiring_ai_agent/candidate/apply", json={
        "job_id": test_job["id"],
        "job_title": test_job["title"],
        "candidate_id": cand_user["id"],
        "candidate_name": cand_user["full_name"],
        "candidate_email": cand_user["email"],
        "candidate_phone": "+91 98111 22334",
        "match_score": enhance_data["estimated_new_score"],
        "original_resume": sample_resume,
        "enhanced_resume": enhance_data["enhanced_full_resume"],
        "matched_skills": score_data["matched_skills"],
        "missing_skills": score_data["missing_skills"]
    })
    assert res.status_code == 200, f"Application submission failed: {res.text}"
    app_res = res.json()
    app_id = app_res["application_id"]
    print(f"[PASS] 8. Candidate Application Submission DB Insert Passed: ID={app_id}")
    
    # 9. Test Recruiter Fetching Applications (DB Query)
    res = client.get("/api/v1/hiring_ai_agent/recruiter/applications")
    assert res.status_code == 200
    rec_apps = res.json()["applications"]
    found_app = any(a["id"] == app_id for a in rec_apps)
    assert found_app, "Submitted application was not found in recruiter applications DB query"
    print(f"[PASS] 9. Recruiter Application DB Query Passed: Found {len(rec_apps)} applications (including newly submitted ID: {app_id})")
    
    # 10. Test Recruiter Top 50 Unique Candidate Chunk Reranking
    res = client.post("/api/v1/hiring_ai_agent/match", json={
        "job_title": test_job["title"],
        "description": test_job["description"],
        "required_skills": test_job["required_skills"],
        "top_k": 50
    })
    assert res.status_code == 200, f"Recruiter match failed: {res.text}"
    matches_data = res.json()
    top_50_dict = matches_data["matches"]
    assert len(top_50_dict) == 50, f"Expected 50 matches, got {len(top_50_dict)}"
    assert "rank 1" in top_50_dict and "rank 50" in top_50_dict
    
    names = [c["candidate_name"] for c in top_50_dict.values()]
    unique_names = set(names)
    assert len(names) == len(unique_names), f"Found duplicate candidates in Top 50! Unique count: {len(unique_names)}"
    print(f"[PASS] 10. Recruiter Top 50 Chunk Reranking Passed: Exactly 50 unique candidates verified (Rank 1 to 50)")
    
    # 11. Test Interview Scheduling DB Operation
    res = client.post("/api/v1/hiring_ai_agent/schedule-interview", json={
        "job_title": test_job["title"],
        "candidate_ids": [cand_user["id"]],
        "candidate_emails": [cand_user["email"]],
        "panel_interviewers": ["Lead Architect", "HR Partner"],
        "interview_date": "2026-09-25",
        "interview_time": "14:00 IST",
        "meeting_link": "https://meet.google.com/esk-veda-hire",
        "notes": "Technical Architecture Round 1"
    })
    assert res.status_code == 200, f"Interview schedule failed: {res.text}"
    sched_data = res.json()
    print(f"[PASS] 11. Interview Scheduler DB Operation Passed: Invite ID={sched_data['invite_id']}")
    
    print("==========================================================")
    print("[SUCCESS] ALL 11 BACKEND & DB TESTS COMPLETED SUCCESSFULLY!")
    print("==========================================================")

if __name__ == "__main__":
    run_all_tests()
