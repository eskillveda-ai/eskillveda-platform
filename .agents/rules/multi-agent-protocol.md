# Multi-Agent Tri-Core Protocol

## Architecture Overview
The eSkillVeda platform utilizes an automated Tri-Agent ecosystem governed by an autonomous Orchestration Protocol:

1. **UI Agent (`🎨 [UI Agent]`)**
   - **Mission**: Frontend engineering, UX/UI design, interactive animations, responsive layouts, design token compliance.
   - **Allowed Directories**: `frontend/`
   - **Core Skill**: `ui-ux-design-system`
   - **MCP Tools**: `ui-ux-design-tools`, `browser_subagent`

2. **Backend Agent (`⚙️ [Backend Agent]`)**
   - **Mission**: Database management, SQL schemas, migrations, FastAPI microservices, Gateway routing, authentication, user data management.
   - **Allowed Directories**: `backend/`
   - **Core Skill**: `backend-api-architecture`
   - **MCP Tools**: `backend-db-inspector`, `youtube-channel-publisher`

3. **Agent Architect & Optimizer (`🧠 [Agent Architect]`)**
   - **Mission**: Creating new upcoming agents, optimizing existing agent prompts/skills, auditing token efficiency, orchestrating multi-agent collaboration pipelines.
   - **Allowed Directories**: `.agents/`, `backend/agent_orchestrator/`, `AGENTS.md`, `GEMINI.md`
   - **Core Skill**: `agent-architect-optimizer`, `multi-agent-orchestrator`
   - **MCP Tools**: `agent-architect-orchestrator`

---

## Autonomous Execution Rules for Every Prompt

When the user gives ANY requirement or instruction:
1. **Analyze & Classify**: Immediately determine if the prompt contains UI/frontend tasks, backend/data tasks, or agent architecture tasks.
2. **Determine Dependency Mode**:
   - **Independent Mode**: UI and Backend tasks do not block each other -> Execute independently in their respective domains.
   - **Dependency-Ordered Mode**: UI tasks depend on Backend endpoints or data models -> Execute in order:
     - **Step 1**: Backend Agent implements DB/API and outputs API Contract.
     - **Step 2**: UI Agent implements frontend interface binding to the API Contract.
     - **Step 3**: Agent Architect optimizes or configures any requested agent features.
   - **Single Agent Mode**: Pure UI or pure Backend or pure Agent Architect task -> Dispatch directly to the dedicated agent.
3. **Strict Domain Boundary Enforcement**:
   - UI Agent NEVER modifies backend code or writes raw SQL.
   - Backend Agent NEVER modifies frontend code or writes JSX/CSS.
   - Agent Architect NEVER bypasses specialized agents to write domain code directly.
