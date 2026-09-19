# 👨‍🏫 Mentor Dashboard Microservice Specification

## 1. Service Overview
- **Service Name**: `mentor-dashboard-service`
- **Port**: 8002
- **Base Endpoint**: `/api/v1/mentor`
- **Primary Responsibility**: Manages mentor analytics, assigned mentees list, student code/resume review queue, mentor AI feedback tools, session booking, and earnings tracking.

---

## 2. Domain Data Model (PostgreSQL / Relational Schema)

### Tables:
1. `mentors`: `id`, `user_id`, `expertise_areas`, `hourly_rate`, `total_earnings`, `average_rating`.
2. `mentee_assignments`: `id`, `mentor_id`, `student_id`, `status` (active, completed), `assigned_at`.
3. `review_requests`: `id`, `mentor_id`, `student_id`, `artifact_type` (resume, project_code), `artifact_url`, `status` (pending, reviewed), `ai_draft_feedback`, `final_feedback`, `submitted_at`.

---

## 3. REST API Endpoint Details

### 3.1 `GET /api/v1/mentor/overview`
- **Auth**: Required (`mentor` role).
- **Response**:
```json
{
  "status": "success",
  "data": {
    "mentorId": "mentor_987",
    "studentsCount": 14,
    "activeCourses": 5,
    "earnings": "$2,450",
    "rating": "4.9 / 5.0",
    "pendingReviews": 3
  }
}
```

### 3.2 `GET /api/v1/mentor/mentees`
- **Auth**: Required (`mentor` role).
- **Response**: List of assigned students, their current course, and progress status.

### 3.3 `POST /api/v1/mentor/reviews/{reviewId}/feedback`
- **Auth**: Required (`mentor` role).
- **Request Body**:
```json
{
  "feedbackText": "Great work on the project structure! Recommend adding error boundaries.",
  "rating": 5,
  "approved": true
}
```

### 3.4 `POST /api/v1/mentor/ai/review-assistant`
- **Auth**: Required (`mentor` role).
- **Request Body**:
```json
{
  "studentSubmission": "https://github.com/student/sample-app",
  "reviewType": "code_quality"
}
```
- **Response**: AI-generated code review draft and constructive feedback suggestions powered by Gemini API.
