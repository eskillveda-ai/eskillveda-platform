# 🔌 REST API Contracts Specification

## 1. Global REST Conventions

- **Protocol**: HTTP/1.1 or HTTP/2 over TLS.
- **Base URL**: `http://localhost:8000/api/v1` (Gateway)
- **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <JWT>`
- **Response Format**:
```json
{
  "status": "success | error",
  "code": 200,
  "data": {},
  "error": {
    "message": "Detailed error string",
    "details": []
  }
}
```

---

## 2. Student Service Contracts (`/api/v1/student`)

| Endpoint | Method | Payload / Params | Expected Response | HTTP Status |
|---|---|---|---|---|
| `/profile` | GET | Header Token | Student stats, bio, active roadmaps | 200 OK |
| `/courses` | GET | Header Token | List of enrolled courses with completion % | 200 OK |
| `/ai/skill-gap` | POST | `{ targetRole, currentSkills }` | Skill gap analysis & recommended courses | 200 OK |
| `/ai/study-plan` | POST | `{ goal, weeklyHours }` | AI weekly schedule roadmap | 200 OK |

---

## 3. Mentor Service Contracts (`/api/v1/mentor`)

| Endpoint | Method | Payload / Params | Expected Response | HTTP Status |
|---|---|---|---|---|
| `/overview` | GET | Header Token | Mentor metrics (mentees, earnings, rating) | 200 OK |
| `/mentees` | GET | Header Token | List of active assigned mentees | 200 OK |
| `/reviews/pending` | GET | Header Token | Pending student submissions requiring review | 200 OK |
| `/ai/review-assistant` | POST | `{ studentSubmission, reviewType }` | AI-generated feedback summary draft | 200 OK |

---

## 4. HTTP Error Handling Standard

| Code | Status Text | Cause |
|---|---|---|
| **400** | Bad Request | Invalid JSON body or missing required fields |
| **401** | Unauthorized | Missing or expired JWT token |
| **403** | Forbidden | User role (e.g. student trying to access `/api/v1/mentor`) |
| **404** | Not Found | Resource or endpoint does not exist |
| **500** | Internal Error | Microservice runtime error |
| **503** | Service Unavailable | Downstream microservice unreachable via Gateway |
