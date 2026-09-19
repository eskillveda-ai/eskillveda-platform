# 🎓 Student Dashboard Microservice Specification

## 1. Service Overview
- **Service Name**: `student-dashboard-service`
- **Port**: 8001
- **Base Endpoint**: `/api/v1/student`
- **Primary Responsibility**: Manages all student dashboard metrics, course progress, roadmaps, student AI tools (skill gap analysis, career advisor), and resume project links.

---

## 2. Domain Data Model (MongoDB / JSON Schema)

```json
{
  "studentId": "user_12345",
  "bio": "Aspiring Full Stack Engineer",
  "enrolledCourses": [
    {
      "courseId": "course_react_101",
      "courseTitle": "Fullstack React & Node Masterclass",
      "progressPercentage": 75,
      "completedModules": ["m1", "m2", "m3"],
      "totalModules": 4,
      "isPaid": true,
      "enrolledAt": "2026-01-15T10:00:00Z"
    }
  ],
  "skillGapAnalysis": {
    "targetRole": "Fullstack Developer",
    "missingSkills": ["Docker", "GraphQL", "Redis"],
    "recommendedActionPlan": ["Complete Docker Basics", "Implement Caching"],
    "lastAnalyzedAt": "2026-07-28T14:30:00Z"
  },
  "stats": {
    "coursesCount": 3,
    "resumesCount": 2,
    "blogsCount": 4,
    "avgProgress": 68
  }
}
```

---

## 3. REST API Endpoint Details

### 3.1 `GET /api/v1/student/profile`
- **Auth**: Required (`student` role).
- **Response**:
```json
{
  "status": "success",
  "data": {
    "studentId": "user_12345",
    "name": "Jane Student",
    "email": "jane@example.com",
    "stats": {
      "coursesCount": 3,
      "resumesCount": 2,
      "blogsCount": 4,
      "avgProgress": 68
    }
  }
}
```

### 3.2 `GET /api/v1/student/courses`
- **Auth**: Required (`student` role).
- **Response**: Array of enrolled course objects with progress metadata.

### 3.3 `POST /api/v1/student/ai/skill-gap`
- **Auth**: Required (`student` role).
- **Request Body**:
```json
{
  "targetRole": "Frontend Architect",
  "currentSkills": ["React", "CSS", "JavaScript"]
}
```
- **Response**: AI-generated skill gap analysis, list of missing skills, and recommended roadmap steps.

### 3.4 `POST /api/v1/student/ai/study-plan`
- **Auth**: Required (`student` role).
- **Request Body**:
```json
{
  "goal": "Prepare for Senior React Developer Interview in 30 days",
  "weeklyHours": 10
}
```
- **Response**: Personalised 4-week structured schedule generated via Gemini API.
