# 📋 AI LearnBridge Microservices Task Breakdown & Execution Checklist

This document tracks all actionable implementation tasks for building and maintaining the **Microservice Architecture** and **LLM Wiki Knowledge Base**.

---

## 🎯 Phase 1: Microservices Architecture Specs & LLM Wiki Knowledge Base
- [x] **Task 1.1**: Prepare full Microservices Architecture Specification document (`speckit/microservice_architecture_spec.md`).
- [x] **Task 1.2**: Create LLM Wiki Knowledge Base root index (`speckit/wiki/index.md`).
- [x] **Task 1.3**: Write System Architecture Overview Wiki page (`speckit/wiki/architecture_overview.md`).
- [x] **Task 1.4**: Write UI Component Specification Wiki page (`speckit/wiki/ui_component_spec.md`).
- [x] **Task 1.5**: Write Student Dashboard Microservice Wiki page (`speckit/wiki/student_service_spec.md`).
- [x] **Task 1.6**: Write Mentor Dashboard Microservice Wiki page (`speckit/wiki/mentor_service_spec.md`).
- [x] **Task 1.7**: Write REST API Contracts Specification Wiki page (`speckit/wiki/api_contracts.md`).
- [x] **Task 1.8**: Write Future Extension Guide & SOP Wiki page (`speckit/wiki/future_extension_guide.md`).

---

## 🛠️ Phase 2: Microservice Backend Scaffolding & API Gateway
- [x] **Task 2.1**: Scaffold Student Dashboard Microservice in `backend/student_service` (FastAPI on Port 8001).
- [x] **Task 2.2**: Scaffold Mentor Dashboard Microservice in `backend/mentor_service` (FastAPI on Port 8002).
- [x] **Task 2.3**: Build REST API Gateway in `backend/gateway.py` (Port 8000) routing `/api/v1/student` -> 8001 and `/api/v1/mentor` -> 8002.
- [x] **Task 2.4**: Configure CORS middleware on all microservices to accept UI Component origin.

---

## 🎓 Phase 3: Student Dashboard Service REST Endpoints
- [x] **Task 3.1**: Implement `GET /api/v1/student/profile` endpoint returning student bio & summary stats.
- [x] **Task 3.2**: Implement `GET /api/v1/student/courses` endpoint returning enrolled courses & module progress.
- [x] **Task 3.3**: Implement `POST /api/v1/student/ai/skill-gap` endpoint for AI Skill Gap analysis.
- [x] **Task 3.4**: Implement `POST /api/v1/student/ai/study-plan` endpoint for AI Study Plan generation.

---

## 👨‍🏫 Phase 4: Mentor Dashboard Service REST Endpoints
- [x] **Task 4.1**: Implement `GET /api/v1/mentor/overview` endpoint returning mentor analytics & ratings.
- [x] **Task 4.2**: Implement `GET /api/v1/mentor/mentees` endpoint returning assigned student list.
- [x] **Task 4.3**: Implement `POST /api/v1/mentor/reviews/{id}/feedback` endpoint for submitting student reviews.
- [x] **Task 4.4**: Implement `POST /api/v1/mentor/ai/review-assistant` endpoint for AI-assisted review drafting.

---

## 🖥️ Phase 5: UI Component Decoupling & REST Integration
- [x] **Task 5.1**: Build centralized REST API fetch wrapper with Bearer token headers (`frontend/src/services/api.js`).
- [x] **Task 5.2**: Create Student REST API service client (`frontend/src/services/studentService.js`).
- [x] **Task 5.3**: Create Mentor REST API service client (`frontend/src/services/mentorService.js`).
- [x] **Task 5.4**: Update `Dashboard.jsx` to consume microservice data with fallback caching.

---

## 🧪 Phase 6: Verification & Maintenance Protocol
- [x] **Task 6.1**: Validate frontend production build (`npm run build`).
- [x] **Task 6.2**: Verify REST API Gateway routing and response headers.
- [x] **Task 6.3**: Maintain LLM Wiki Knowledge Base synchronization for any future requirement additions.
