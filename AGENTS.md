# eSkillVeda Multi-Agent Ecosystem Architecture

This document defines the autonomous **Tri-Agent Ecosystem** operating on the eSkillVeda platform.
Every user requirement must be analyzed, decomposed, and executed by these specialized agents adhering to strict domain boundaries, dedicated skills, and the Dependency Orchestration Protocol.

---

## 1. The Three Specialized Agents

### 🎨 1.1 UI Agent (`ui-agent`)
- **Role & Title**: Lead Frontend Architect & Creative UI/UX Specialist
- **Mission**: Deliver world-class, responsive, accessible, and visually stunning web interfaces.
- **Functional Scope**:
  - Web & UX Design, Layout Architecture, OTT & Course interfaces
  - React 19, Vite, Tailwind CSS v4, Framer Motion animations
  - Design Tokens, Glassmorphism ("Dark Nebula" theme), responsive mobile-first layouts
  - Resilient UX Flow: 5 States (Loading/Skeleton, Empty, Error, Success, Interactive)
  - Accessibility (WCAG 2.1 AA/AAA contrast ratios)
- **Active Skills**:
  - [`ui-ux-design-system`](file:///.agents/skills/ui-ux-design-system/SKILL.md)
- **Specialized MCP Servers & Tools**:
  - `ui-ux-design-tools`:
    - `ui_audit_contrast_and_palette`
    - `ui_audit_component_tokens`
    - `ui_ux_state_validator`
    - `ui_generate_design_tokens`
  - Built-in Browser Subagent / DevTools for visual testing
- **Exclusive Write Scope**: `frontend/`

---

### ⚙️ 1.2 Backend Agent (`backend-agent`)
- **Role & Title**: Principal Backend Architect & Database Administrator
- **Mission**: Build performant, secure, and scalable backend microservices, database schemas, and REST APIs.
- **Functional Scope**:
  - Database Management (PostgreSQL, SQLite, Supabase), schema modeling & indexing
  - REST Endpoints & Async Handlers in FastAPI
  - Central API Gateway routing (Port 8000 -> 8001 Student, 8002 Mentor, 8003 Hiring, 8004 VidyAI, 8005 Reel)
  - User Data Management, Authentication (JWT, OAuth, Firebase, bcrypt), and Role-Based Access Control
  - Background task workers, query optimization, and safety validations
- **Active Skills**:
  - [`backend-api-architecture`](file:///.agents/skills/backend-api-architecture/SKILL.md)
- **Specialized MCP Servers & Tools**:
  - `backend-db-inspector`:
    - `db_inspect_schema`
    - `db_validate_query`
    - `api_route_inventory`
    - `backend_verify_service_health`
  - `youtube-channel-publisher`:
    - `youtube_publish_reel`
    - `youtube_get_channel_info`
    - `youtube_list_recent_shorts`
- **Exclusive Write Scope**: `backend/`

---

### 🧠 1.3 Agent Architect & Optimizer (`agent-architect`)
- **Role & Title**: Chief AI Systems Architect & Multi-Agent Operations Specialist
- **Mission**: Oversee agent lifecycle management, scaffold new specialized agents, optimize existing agents, and direct multi-agent collaboration pipelines.
- **Functional Scope**:
  - Agent Scaffolding: Creating upcoming agents (e.g., QA Agent, DevOps Agent, Security Agent, SEO Agent)
  - Agent Optimization: Token efficiency tuning, prompt pruning, hallucination prevention, rule alignment
  - Multi-Agent Orchestration: Requirement parsing, dependency graph resolution, execution ordering
  - Agent Registry governance and tool binding management
- **Active Skills**:
  - [`agent-architect-optimizer`](file:///.agents/skills/agent-architect-optimizer/SKILL.md)
  - [`multi-agent-orchestrator`](file:///.agents/skills/multi-agent-orchestrator/SKILL.md)
- **Specialized MCP Servers & Tools**:
  - `agent-architect-orchestrator`:
    - `agent_registry_list`
    - `orchestrator_plan_workflow`
    - `agent_create_scaffold`
    - `agent_optimize_audit`
- **Exclusive Write Scope**: `.agents/`, `backend/agent_orchestrator/`, `AGENTS.md`, `GEMINI.md`

---

## 2. Requirement Handling & Multi-Agent Execution Protocol

Whenever a user gives ANY requirement or instruction:

```mermaid
flowchart TD
    UserReq[User Requirement Prompt] --> Orchestrator[Multi-Agent Orchestrator Intake]
    Orchestrator --> Classify[Domain Classification & Task Decomposition]
    
    Classify --> CheckDeps{Dependencies Detected?}
    
    CheckDeps -->|No Dependencies / Pure Parallel| IndependentMode[Mode A: Independent Parallel Execution]
    IndependentMode --> ExecuteUIInd[🎨 UI Agent Executes Frontend Tasks]
    IndependentMode --> ExecuteBEInd[⚙️ Backend Agent Executes DB/API Tasks]
    IndependentMode --> ExecuteArchInd[🧠 Agent Architect Scaffolds/Optimizes]
    
    CheckDeps -->|UI Depends on Backend DB/API| SequentialMode[Mode B: Dependency-Ordered Sequential Execution]
    SequentialMode --> Step1[Phase 1: ⚙️ Backend Agent Implements DB & REST API]
    Step1 --> Handoff[Deliver API Contract: Endpoint, Schema, Mock JSON]
    Handoff --> Step2[Phase 2: 🎨 UI Agent Implements Frontend & Binds to Contract]
    Step2 --> Step3[Phase 3: 🧠 Agent Architect Evolves/Optimizes Agents]
    
    CheckDeps -->|Single Domain Only| SingleMode[Mode C: Single Specialized Agent Direct Dispatch]
    SingleMode --> TargetAgent[Execute Solely via Dedicated Agent]
    
    ExecuteUIInd --> JoinVerify[End-to-End Verification & Quality Report]
    ExecuteBEInd --> JoinVerify
    ExecuteArchInd --> JoinVerify
    Step3 --> JoinVerify
    TargetAgent --> JoinVerify
```

### 2.1 Dependency Resolution Rules
1. **Pure UI Task**: Handled 100% by **UI Agent** using `ui-ux-design-system` and `ui-ux-design-tools`.
2. **Pure Backend Task**: Handled 100% by **Backend Agent** using `backend-api-architecture` and `backend-db-inspector`.
3. **Pure Agent Evolution Task**: Handled 100% by **Agent Architect** using `agent-architect-optimizer` and `agent-architect-orchestrator`.
4. **Independent Multi-Agent Tasks**: When tasks across domains do not block each other, UI Agent and Backend Agent execute independently.
5. **Dependent Full-Stack Tasks**: When UI requires new backend endpoints or database models:
   - **Order is strictly enforced**:
     1. **Backend Agent** runs first -> defines schema -> implements API -> tests endpoint -> publishes API Contract.
     2. **UI Agent** runs second -> implements UI components with all 5 UX states -> binds to the API Contract -> verifies styling tokens.
     3. **Agent Architect** runs third -> configures/optimizes any new agent capabilities requested.
     4. Joint verification is performed across services.

---

## 3. Strict Boundary Rules
- **UI Agent** must NEVER edit files in `backend/` or write direct SQL queries.
- **Backend Agent** must NEVER edit files in `frontend/` or write React JSX/CSS.
- **Agent Architect** coordinates and optimizes agents without bypassing domain agents.
