"""
Comprehensive Verification and Test Suite for eSkillVeda / AI LearnBridge Platform
Verifies all functional requirements and microservices:
1. Student Dashboard Microservice (Port 8001)
2. Mentor Dashboard Microservice (Port 8002)
3. Hiring AI Agent Microservice (Port 8003)
4. VidyAI AI School Microservice (Port 8004)
5. Gateway Routing Configuration
6. Frontend Build Verification & Asset Integrity
"""

import sys
import os
import json

# Ensure UTF-8 output encoding on Windows console
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient

def test_student_microservice():
    print("\n--- [1] Testing Student Microservice (Phase 3 Requirements) ---")
    from student_service.app.main import app as student_app
    client = TestClient(student_app)

    # 1. Health check
    res = client.get("/")
    assert res.status_code == 200, f"Student root failed: {res.text}"
    assert res.json().get("status") == "online"
    print("  [PASS] Student Service Health: Online")

    # 2. Student Profile
    res = client.get("/api/v1/student/profile", headers={"Authorization": "Bearer test_token"})
    assert res.status_code == 200, f"Profile failed: {res.text}"
    data = res.json()["data"]
    assert data["role"] == "student"
    assert "stats" in data
    assert data["stats"]["courses"] >= 1
    print(f"  [PASS] Student Profile: {data['name']} (Stats: {data['stats']})")

    # 3. Enrolled Courses
    res = client.get("/api/v1/student/courses", headers={"Authorization": "Bearer test_token"})
    assert res.status_code == 200, f"Courses failed: {res.text}"
    courses = res.json()["data"]
    assert len(courses) >= 3
    print(f"  [PASS] Student Courses: Loaded {len(courses)} courses (First: '{courses[0]['title']}')")

    # 4. AI Skill Gap Analysis
    payload_gap = {
        "targetRole": "Fullstack Developer",
        "currentSkills": ["React", "FastAPI"]
    }
    res = client.post("/api/v1/student/ai/skill-gap", json=payload_gap)
    assert res.status_code == 200, f"Skill gap failed: {res.text}"
    gap_data = res.json()
    assert gap_data["status"] == "success"
    assert "missingSkills" in gap_data
    assert "readinessScore" in gap_data
    print(f"  [PASS] AI Skill Gap Analysis: Readiness={gap_data['readinessScore']}%, Missing={gap_data['missingSkills']}")

    # 5. AI Study Plan Generation
    payload_plan = {
        "goal": "Master Microservices & React 19",
        "weeklyHours": 15
    }
    res = client.post("/api/v1/student/ai/study-plan", json=payload_plan)
    assert res.status_code == 200, f"Study plan failed: {res.text}"
    plan_data = res.json()
    assert plan_data["status"] == "success"
    assert len(plan_data["weeklyPlan"]) == 4
    print(f"  [PASS] AI Study Plan: Generated {len(plan_data['weeklyPlan'])}-week curriculum")


def test_mentor_microservice():
    print("\n--- [2] Testing Mentor Microservice (Phase 4 Requirements) ---")
    from mentor_service.app.main import app as mentor_app
    client = TestClient(mentor_app)

    # 1. Health check
    res = client.get("/")
    assert res.status_code == 200, f"Mentor root failed: {res.text}"
    assert res.json().get("status") == "online"
    print("  [PASS] Mentor Service Health: Online")

    # 2. Mentor Overview
    res = client.get("/api/v1/mentor/overview", headers={"Authorization": "Bearer test_token"})
    assert res.status_code == 200, f"Mentor overview failed: {res.text}"
    data = res.json()["data"]
    assert data["role"] == "mentor"
    assert "stats" in data
    print(f"  [PASS] Mentor Overview: {data['name']} - {data['title']} (Rating: {data['stats']['rating']})")

    # 3. Assigned Mentees
    res = client.get("/api/v1/mentor/mentees", headers={"Authorization": "Bearer test_token"})
    assert res.status_code == 200, f"Mentor mentees failed: {res.text}"
    mentees = res.json()["data"]
    assert len(mentees) >= 2
    print(f"  [PASS] Assigned Mentees: Retrieved {len(mentees)} students (First: '{mentees[0]['name']}')")

    # 4. Review Feedback Submission
    review_id = "rev_999"
    payload_feedback = {
        "feedbackText": "Superb understanding of microservices and REST API routing.",
        "rating": 5,
        "approved": True
    }
    res = client.post(f"/api/v1/mentor/reviews/{review_id}/feedback", json=payload_feedback)
    assert res.status_code == 200, f"Review feedback failed: {res.text}"
    fb_data = res.json()
    assert fb_data["status"] == "success"
    print(f"  [PASS] Mentor Review Feedback: Submitted for {review_id} (Approved: {fb_data['details']['approved']})")

    # 5. AI Review Assistant
    payload_ai_review = {
        "studentSubmission": "FastAPI Gateway implementation with Bearer Token validation",
        "reviewType": "Code Architecture"
    }
    res = client.post("/api/v1/mentor/ai/review-assistant", json=payload_ai_review)
    assert res.status_code == 200, f"Review assistant failed: {res.text}"
    ai_rev = res.json()
    assert ai_rev["status"] == "success"
    assert len(ai_rev["keyHighlights"]) >= 1
    print(f"  [PASS] AI Review Assistant: Suggestion drafted with {len(ai_rev['keyHighlights'])} highlights")


def test_hiring_microservice():
    print("\n--- [3] Testing Hiring AI Agent Microservice ---")
    from hiring_service.app.main import app as hiring_app
    client = TestClient(hiring_app)

    # 1. Health & Database
    res = client.get("/api/v1/hiring_ai_agent/health")
    assert res.status_code == 200, f"Hiring health failed: {res.text}"
    health = res.json()
    assert health["db_status"] == "connected"
    print(f"  [PASS] Hiring Service Health: DB Connected, {health['jobs_count']} Active Jobs")

    # 2. Get Jobs
    res = client.get("/api/v1/hiring_ai_agent/jobs")
    assert res.status_code == 200, f"Jobs failed: {res.text}"
    jobs = res.json().get("jobs", [])
    assert len(jobs) >= 1
    test_job = jobs[0]
    print(f"  [PASS] Hiring Jobs Directory: {len(jobs)} positions available (First: '{test_job['title']}')")

    # 3. Match Scoring (Candidate AI Evaluation)
    sample_resume = "Experienced Python and FastAPI backend developer with React frontend knowledge and Docker CI/CD experience."
    match_payload = {
        "job_id": test_job["id"],
        "job_title": test_job["title"],
        "job_description": test_job["description"],
        "required_skills": test_job["required_skills"],
        "resume_text": sample_resume
    }
    res = client.post("/api/v1/hiring_ai_agent/candidate/match-score", json=match_payload)
    assert res.status_code == 200, f"Match score failed: {res.text}"
    score_data = res.json()
    assert "match_score" in score_data
    print(f"  [PASS] Candidate Match Scoring: Score={score_data['match_score']}/100, Assessment={score_data['rating_label']}")

    # 4. Top 50 Deduplicated Candidate Reranking
    rerank_payload = {
        "job_title": test_job["title"],
        "description": test_job["description"],
        "required_skills": test_job["required_skills"],
        "top_k": 50
    }
    res = client.post("/api/v1/hiring_ai_agent/match", json=rerank_payload)
    assert res.status_code == 200, f"Reranking failed: {res.text}"
    matches_dict = res.json().get("matches", {})
    assert len(matches_dict) == 50
    print(f"  [PASS] Recruiter Bulk Reranking: Evaluated and ranked {len(matches_dict)} candidates (Top: {matches_dict['rank 1']['candidate_name']})")


def test_vidyai_microservice():
    print("\n--- [4] Testing VidyAI AI School Microservice ---")
    from vidyai_service.app.main import app as vidyai_app
    client = TestClient(vidyai_app)

    # 1. Health check
    res = client.get("/")
    assert res.status_code == 200, f"VidyAI health failed: {res.text}"
    health = res.json()
    assert health["status"] == "online"
    print(f"  [PASS] VidyAI Service Health: {health['status']} ({health['service']})")

    # 2. State & Central Board Directory Search
    board_payload = {
        "query": "CBSE ICSE SEBA",
        "maxResults": 6
    }
    res = client.post("/api/v1/vidyai/search-boards", json=board_payload)
    assert res.status_code == 200, f"Board search failed: {res.text}"
    boards = res.json().get("boards", [])
    assert len(boards) >= 1
    print(f"  [PASS] VidyAI Board Directory: Found {len(boards)} boards (First: '{boards[0]['name']}')")

    # 3. Multi-tier Translation
    trans_payload = {
        "text": "Photosynthesis is the process by which green plants create food using sunlight.",
        "sourceLang": "en",
        "targetLang": "hi",
        "curriculumDomain": "Science"
    }
    res = client.post("/api/v1/vidyai/translate", json=trans_payload)
    assert res.status_code == 200, f"Translation failed: {res.text}"
    trans_data = res.json()
    assert "text" in trans_data
    print(f"  [PASS] VidyAI Multi-tier Translation: Engine='{trans_data.get('engine', 'Gemini Live')}', Result='{trans_data['text'][:40]}...'")


def test_gateway_configuration():
    print("\n--- [5] Testing REST API Gateway Configuration ---")
    from gateway import app as gateway_app, STUDENT_SERVICE_URL, MENTOR_SERVICE_URL, HIRING_SERVICE_URL, VIDYAI_SERVICE_URL
    client = TestClient(gateway_app)

    res = client.get("/")
    assert res.status_code == 200, f"Gateway health failed: {res.text}"
    gw_info = res.json()
    assert gw_info["status"] == "online"
    assert "/api/v1/student/*" in gw_info["routes"]
    assert "/api/v1/mentor/*" in gw_info["routes"]
    assert "/api/v1/hiring_ai_agent/*" in gw_info["routes"]
    assert "/api/v1/vidyai/*" in gw_info["routes"]
    print("  [PASS] Gateway Route Manifest:")
    for route, target in gw_info["routes"].items():
        print(f"         {route} -> {target}")


def test_frontend_build_artifacts():
    print("\n--- [6] Testing Frontend Build & Asset Integrity ---")
    dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))
    assert os.path.exists(dist_dir), f"Dist directory does not exist: {dist_dir}"
    
    index_html = os.path.join(dist_dir, "index.html")
    assert os.path.exists(index_html), "dist/index.html is missing"
    
    with open(index_html, "r", encoding="utf-8") as f:
        html_content = f.read()
    
    assert "<div id=\"root\"></div>" in html_content or 'id="root"' in html_content, "Root div missing in index.html"
    assert "<script type=\"module\"" in html_content, "Module bundle missing in index.html"
    
    assets_dir = os.path.join(dist_dir, "assets")
    assets = os.listdir(assets_dir)
    js_files = [a for a in assets if a.endswith(".js")]
    css_files = [a for a in assets if a.endswith(".css")]
    
    print(f"  [PASS] Frontend Build Distribution:")
    print(f"         - index.html: Verified ({os.path.getsize(index_html)} bytes)")
    print(f"         - JavaScript Bundles: {len(js_files)} modules compiled")
    print(f"         - CSS Style Assets: {len(css_files)} stylesheets compiled")
    assert len(js_files) > 0, "No JS files generated"
    assert len(css_files) > 0, "No CSS files generated"


if __name__ == "__main__":
    print("==================================================================")
    print("🚀 ESKILLVEDA PLATFORM - FULL SPECIFICATION VERIFICATION SUITE")
    print("==================================================================")
    
    test_student_microservice()
    test_mentor_microservice()
    test_hiring_microservice()
    test_vidyai_microservice()
    test_gateway_configuration()
    test_frontend_build_artifacts()
    
    print("\n==================================================================")
    print("✅ ALL REQUIREMENTS IMPLEMENTED & VERIFIED WORKING FLAWLESSLY!")
    print("==================================================================")
