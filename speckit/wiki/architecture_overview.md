# 🏗️ Microservice Architecture Overview

## 1. System Architecture Diagram

```
+-----------------------------------------------------------------------+
|                            UI Component                               |
|                         (React / Vite Web App)                        |
+-----------------------------------+-----------------------------------+
                                    | REST API Calls (Bearer Token JWT)
                                    v
+-----------------------------------------------------------------------+
|                            API Gateway                                |
|                   (Reverse Proxy / Route Dispatcher)                  |
+-------------------+-------------------------------+-------------------+
                    |                               |
                    v                               v
+-----------------------------------+ +---------------------------------+
|   Student Dashboard Microservice  | |   Mentor Dashboard Microservice |
|           (Port: 8001)            | |           (Port: 8002)          |
|  - Student Dashboard & Metrics    | |  - Mentor Workspace & Mentees   |
|  - Skill Gap Analyzer             | |  - Review Assistant & Feedback  |
|  - Enrolled Courses & Roadmaps    | |  - Mentor Session Scheduler     |
|  - Student AI Tools               | |  - Mentor AI Tools & Earnings   |
+-----------------+-----------------+ +----------------+----------------+
                  |                                    |
                  v                                    v
+-----------------------------------+ +---------------------------------+
|         Student Database          | |         Mentor Database         |
|             (MongoDB)             | |           (PostgreSQL)          |
+-----------------------------------+ +---------------------------------+
```

---

## 2. Component Boundaries & Responsibilities

### Component 1: UI Component
- Single Page Application built with React 18, Vite, and Vanilla CSS.
- Communicates exclusively via REST API.
- Implements micro-frontend pattern for modular tabs (`StudentDashboardView`, `MentorDashboardView`).
- Consumes JWT issued by Auth service and forwards headers on every request.

### Component 2: Student Dashboard Microservice
- Independent FastAPI / Node.js backend.
- Manages student profile extensions, course enrollment records, progress percentages, resume building triggers, and student AI tools.
- Exposes REST endpoints under `/api/v1/student`.

### Component 3: Mentor Dashboard Microservice
- Independent FastAPI / Node.js backend.
- Manages mentor profiles, assigned mentees, code/resume review requests, earnings, session bookings, and mentor AI tools.
- Exposes REST endpoints under `/api/v1/mentor`.

---

## 3. Port & Service Mapping

| Service Name | Protocol | Port | Base Path | Database |
|---|---|---|---|---|
| Frontend UI Component | HTTP | 5173 / 80 | `/` | Browser Storage |
| API Gateway | HTTP | 8000 | `/api/v1` | N/A |
| Student Dashboard Service | REST | 8001 | `/api/v1/student` | MongoDB (`student_db`) |
| Mentor Dashboard Service | REST | 8002 | `/api/v1/mentor` | PostgreSQL (`mentor_db`) |
| Auth Service | REST | 5000 | `/api/v1/auth` | MongoDB (`auth_db`) |
