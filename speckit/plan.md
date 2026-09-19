# 📐 AI LearnBridge Microservices Architecture Implementation Plan

## 1. Executive Summary & Goals
This document defines the comprehensive plan for transitioning the **AI LearnBridge** platform from a monolithic layout into a clean **Microservices Architecture**.

### Key Objectives:
1. Decouple platform into 3 core components:
   - **UI Component (Frontend Web Application)**
   - **Student Dashboard Microservice**
   - **Mentor Dashboard Microservice**
2. Standardize inter-service and frontend-backend communications strictly via **REST APIs** with JSON payloads and Bearer Token JWT authentication.
3. Establish a living **LLM Wiki Knowledge Base** in `speckit/wiki/` so future developers and AI agents can seamlessly update specs as new requirements emerge.

---

## 2. Architecture & Service Boundaries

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

### Component Details:
- **UI Component (Frontend)**: React 18 SPA on Port `5173`. Uses centralized REST clients (`studentService.js`, `mentorService.js`).
- **API Gateway**: Reverse Proxy router on Port `8000`. Directs `/api/v1/student/*` to Port 8001 and `/api/v1/mentor/*` to Port 8002.
- **Student Dashboard Service**: FastAPI microservice on Port `8001`. Handles course progress, roadmaps, student AI tools (Skill Gap Analyzer, AI Study Plan Generator).
- **Mentor Dashboard Service**: FastAPI microservice on Port `8002`. Handles mentee management, student review queue, earnings, and mentor AI tools (AI Review Assistant).

---

## 3. Technology Stack & Protocol Specifications

- **Communication Protocol**: Synchronous REST over HTTP/1.1 or HTTP/2.
- **Payload Format**: JSON (`Content-Type: application/json`).
- **Authentication**: JWT Bearer Tokens (`Authorization: Bearer <TOKEN>`).
- **Backend Framework**: Python FastAPI + Uvicorn.
- **Frontend Framework**: React 18, Vite, Vanilla CSS.

---

## 4. Rollout Strategy & Phasing

1. **Phase 1: Specifications & LLM Wiki Setup**: Document microservices topology, REST contracts, and establish the LLM Wiki Knowledge Base.
2. **Phase 2: Microservice Scaffolding & API Gateway**: Implement FastAPI backends for Student (`8001`), Mentor (`8002`), and API Gateway (`8000`).
3. **Phase 3: Student Service REST Integration**: Build student profile, courses, and AI endpoints.
4. **Phase 4: Mentor Service REST Integration**: Build mentor overview, mentee list, review queue, and AI endpoints.
5. **Phase 5: Frontend Decoupling**: Integrate React REST API clients (`studentService.js`, `mentorService.js`) and bind UI components.
6. **Phase 6: Verification & Maintenance**: Validate frontend builds, end-to-end API calls, and maintain wiki updates.
