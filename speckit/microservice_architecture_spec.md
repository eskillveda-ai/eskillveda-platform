# AI LearnBridge - Microservices Architecture Specification

## 1. Executive Summary
This document specifies the microservices architecture for **AI LearnBridge**, breaking down the existing platform into decoupled, independently deployable microservices:
1. **UI Component (Frontend)**
2. **Student Dashboard Microservice**
3. **Mentor Dashboard Microservice**

All inter-service and frontend-backend communications rely on asynchronous/synchronous **REST APIs** over HTTP/HTTPS with JSON payloads and Bearer Token JWT Authentication.

---

## 2. System Topology & Component Overview

```
                      +-----------------------------+
                      |     UI Component (React)     |
                      |   (Vite / Single Page App)  |
                      +--------------+--------------+
                                     |
                                     | REST API (HTTP/JSON + JWT)
                                     v
                      +-----------------------------+
                      |     API Gateway / Router    |
                      |   (Port 8000 / Reverse Proxy)|
                      +----+-------------------+----+
                           |                   |
            +--------------+                   +--------------+
            | REST API                         | REST API
            v                                  v
+-----------------------+          +-----------------------+
|  Student Dashboard    |          |   Mentor Dashboard    |
|     Microservice      |          |     Microservice      |
|    (Port 8001/FastAPI)|          |    (Port 8002/FastAPI) |
+-----------+-----------+          +-----------+-----------+
            |                                  |
            v                                  v
+-----------------------+          +-----------------------+
|  Student DB (MongoDB) |          |  Mentor DB (PostgreSQL)|
+-----------------------+          +-----------------------+
```

---

## 3. Microservice Definitions & Responsibilities

### 3.1 Component 1: UI Component (Frontend Web App)
- **Tech Stack**: React 18, Vite, Lucide Icons, Vanilla CSS Design System.
- **Port**: 5173 (Dev) / 80 (Prod).
- **Responsibilities**:
  - Render Role-based Dashboards (`/dashboard/student`, `/dashboard/mentor`).
  - Auth Token state handling and REST API header injection (`Authorization: Bearer <token>`).
  - Modular UI widgets: Course progress card, AI Skill Gap analyzer, Mentee management table, Feedback modal.
  - Fault tolerance: Render fallback states if a microservice is offline.

### 3.2 Component 2: Student Dashboard Microservice
- **Tech Stack**: Python FastAPI / Node.js Express.
- **Port**: 8001.
- **Database**: MongoDB / PostgreSQL (`student_db`).
- **Responsibilities**:
  - Enrolled courses state, module completion, roadmap progress tracking.
  - Resume builder integration and student project tracking.
  - Student AI Tools: Skill gap analysis, personalized study plan generator, career guidance agent.
  - REST endpoints for student dashboard metrics and activity feed.

### 3.3 Component 3: Mentor Dashboard Microservice
- **Tech Stack**: Python FastAPI / Node.js Express.
- **Port**: 8002.
- **Database**: PostgreSQL / MongoDB (`mentor_db`).
- **Responsibilities**:
  - Mentee list management, student assignment tracking, review submission.
  - Mentor schedule & session management.
  - Mentor AI Tools: AI Review assistant, feedback summary generator, mentee progress evaluator.
  - Mentor analytics: Active mentees count, courses mentored, rating, earnings metrics.

---

## 4. REST API Communication Protocol & Endpoints

### 4.1 Common Headers
All REST API requests require:
```http
Content-Type: application/json
Authorization: Bearer <JWT_ACCESS_TOKEN>
X-Correlation-ID: <UUID>
```

### 4.2 Core REST API Endpoint Matrix

| Microservice | Base Path | Method | Endpoint | Description |
|---|---|---|---|---|
| **Student Service** | `/api/v1/student` | GET | `/profile` | Fetch student profile & dashboard stats |
| **Student Service** | `/api/v1/student` | GET | `/courses` | Fetch student enrolled courses & progress |
| **Student Service** | `/api/v1/student` | POST | `/ai/skill-gap` | Execute AI Skill Gap analysis |
| **Student Service** | `/api/v1/student` | POST | `/ai/study-plan` | Generate personalized AI study plan |
| **Mentor Service** | `/api/v1/mentor` | GET | `/overview` | Fetch mentor summary stats & analytics |
| **Mentor Service** | `/api/v1/mentor` | GET | `/mentees` | List assigned mentees with status |
| **Mentor Service** | `/api/v1/mentor` | POST | `/feedback` | Submit student review & AI feedback |
| **Mentor Service** | `/api/v1/mentor` | POST | `/ai/review-assistant` | AI summary generation for mentee code/resume |

---

## 5. Security & Authentication Flow
1. User logs in via Auth service (`/api/auth/login`), receives a signed JWT with claims (`user_id`, `email`, `role`).
2. UI Component stores JWT in secure storage / Context.
3. Every REST request to Student or Mentor microservice carries `Bearer <JWT>`.
4. Microservice validates JWT signature, extracts `user_id` and `role`, and enforces Role-Based Access Control (RBAC).

---

## 6. Data Consistency & Service Decoupling
- **Database-per-service Pattern**: Student Dashboard service and Mentor Dashboard service own their data stores independently.
- **REST Sync & Async webhooks**: Data exchanges between Student and Mentor (e.g. mentor requesting student progress) occur over REST endpoints or asynchronous webhook events.
