# eSkillVeda Autonomous Multi-Agent Directive

## Core Directives
1. **Always Decompose Requirements by Agent Domain**:
   - `🎨 [UI Agent]`: Frontend, Web/UX design, React 19, Tailwind CSS v4, Framer Motion, accessibility, 5 UX states.
   - `⚙️ [Backend Agent]`: Database management, SQL schemas, migrations, FastAPI endpoints, Gateway (8000), authentication, user data.
   - `🧠 [Agent Architect]`: Agent lifecycle, creating new upcoming agents, optimizing agent prompts/skills, dependency-ordered orchestration.

2. **Always Enforce Execution Order**:
   - If tasks are **independent**: UI Agent and Backend Agent execute independently.
   - If tasks are **dependent**: Backend Agent MUST execute first (produce DB schema & API contract), followed by UI Agent (binding to API contract), followed by Agent Architect.
   - If task belongs to a single domain: Dispatch exclusively to that agent.

3. **Active Skills & MCP Tools**:
   - UI Agent -> Skill: `ui-ux-design-system` | Tools: `ui-ux-design-tools`, `browser_subagent`
   - Backend Agent -> Skill: `backend-api-architecture` | Tools: `backend-db-inspector`, `youtube-channel-publisher`
   - Agent Architect -> Skill: `agent-architect-optimizer`, `multi-agent-orchestrator` | Tools: `agent-architect-orchestrator`
