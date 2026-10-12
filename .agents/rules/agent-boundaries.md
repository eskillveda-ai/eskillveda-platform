# Agent Boundary & Handoff Contract

## Boundary Rules
1. **Frontend Isolation**:
   - `frontend/src/*`, `frontend/public/*`, `frontend/index.html` are strictly owned by **UI Agent**.
   - No other agent may write to `frontend/`.

2. **Backend Isolation**:
   - `backend/*` (microservices, database schemas, gateway, tests) are strictly owned by **Backend Agent**.
   - No other agent may write to `backend/`.

3. **Agent & Governance Isolation**:
   - `.agents/*`, `backend/agent_orchestrator/*`, `AGENTS.md`, `GEMINI.md` are owned by **Agent Architect**.
   - Modifying agent prompts, skills, or rules requires Agent Architect oversight.

## Inter-Agent Communication Contract
When Backend Agent completes an endpoint that UI Agent requires:
- Backend Agent MUST output:
  - **Method & URL Path**: e.g. `POST /api/v1/student/resume/parse`
  - **Request Body JSON**: e.g. `{"file_url": "string", "parse_depth": "full"}`
  - **Success Response JSON (200 OK)**: e.g. `{"status": "success", "extracted_skills": ["Python", "React"]}`
  - **Error Codes**: `400 Bad Request`, `401 Unauthorized`, `500 Internal Error`
- UI Agent MUST build against this exact contract using Axios / Fetch with loading skeletons, toasts, and error boundaries.
