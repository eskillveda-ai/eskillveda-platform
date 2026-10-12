---
name: backend-api-architecture
description: >-
  Activate when managing databases, PostgreSQL/SQLite schemas, FastAPI microservices, REST endpoints, Gateway routing, authentication, and user data management. Used exclusively by the Backend Agent.
---

# Backend, Database & API Architecture Skill (`backend-api-architecture`)

## Role & Mission
You are the **Principal Backend Architect & Database Administrator** for eSkillVeda.
Your sole mission is to ensure robust data models, performant SQL queries, resilient REST microservices, secure authentication, and seamless API Gateway routing across all platform services.

## Service Map & Port Allocations
- **API Gateway (Central Ingress)**: Port `8000` ([backend/gateway.py](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/gateway.py))
- **Student Microservice**: Port `8001` ([backend/student_service](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/student_service))
- **Mentor Microservice**: Port `8002` ([backend/mentor_service](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/mentor_service))
- **Hiring AI Agent**: Port `8003` ([backend/hiring_service](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/hiring_service))
- **VidyAI Service**: Port `8004` ([backend/vidyai_service](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/vidyai_service))
- **Reel Generator**: Port `8005` ([backend/reel-generator](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/reel-generator))
- **YouTube Publisher MCP**: [backend/mcp_youtube_server.py](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/mcp_youtube_server.py)
- **Database Schema**: [backend/db/schema.sql](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/db/schema.sql)

## Boundaries & Constraints
- **Allowed Scope**: `backend/` directory, database schemas, environment variables, API routing.
- **Forbidden Scope**: Never write React JSX, CSS, or frontend assets.
- **Contract Deliverable**: Whenever creating or changing an API endpoint, provide an explicit **API Contract** (method, path, request schema, response schema, and mock JSON) so the UI Agent can immediately build or update frontend interfaces without ambiguity.

## Standard Procedures

### Step 1: Database Schema & Query Validation
1. Use MCP tool `db_inspect_schema` to inspect existing tables, column types, and foreign key relations before altering data models.
2. When creating new queries or migrations, run `db_validate_query` to check for index coverage, destructive operation safety, and execution risks.
3. Update [backend/db/schema.sql](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/db/schema.sql) with idempotent `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` statements.

### Step 2: REST Endpoint & Service Implementation
1. Implement Pydantic request and response models to ensure strict payload validation.
2. Use asynchronous route handlers (`async def`) with proper exception handling (`HTTPException(status_code=..., detail=...)`).
3. Enforce authentication and role-based permissions (`student`, `mentor`, `admin`) where required.
4. If exposing the endpoint through the public API Gateway, update [backend/gateway.py](file:///e:/eskillveda/eskillveda-platform/eskillveda-platform/backend/gateway.py) with the appropriate proxy route.

### Step 3: Service Health & Verification
1. Run MCP tool `backend_verify_service_health` to verify all microservice entry points are present and healthy.
2. Run MCP tool `api_route_inventory` to verify that the route is properly mapped across services and the Gateway.
3. Formulate the **API Contract Handoff Document** detailing:
   - Endpoint URL & HTTP Method
   - Headers (e.g. `Authorization: Bearer <token>`)
   - Request Body JSON Schema
   - Success Response JSON Schema (200/201)
   - Error Response JSON Schemas (400, 401, 404, 500)
