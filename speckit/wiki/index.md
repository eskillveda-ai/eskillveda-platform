# 📚 LLM Wiki Knowledge Base - AI LearnBridge

Welcome to the **AI LearnBridge LLM Wiki Knowledge Base**. This repository wiki serves as an authoritative, living knowledge base for LLM assistants, AI agents, and core developers working on the AI LearnBridge microservices platform.

---

## 🎯 Core Planning & Specification Documents

- 📐 **[Implementation Plan](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/plan.md)**: Master architecture plan and rollout strategy.
- 📋 **[Task Checklist](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/tasks.md)**: Actionable task matrix across all implementation phases.
- 🏛️ **[Microservices Spec](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/microservice_architecture_spec.md)**: Service topology, ports, and REST protocol definitions.

---

## 📂 Wiki Navigation Index

| Topic | Document Link | Summary |
|---|---|---|
| **System Architecture** | [architecture_overview.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/architecture_overview.md) | High-level microservices topology, ports, API gateway routing, and security. |
| **UI Component Spec** | [ui_component_spec.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/ui_component_spec.md) | Design system, React component structure, routes, state management, REST integration. |
| **Student Service Spec** | [student_service_spec.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/student_service_spec.md) | Domain models, endpoints, student AI tools, database schemas. |
| **Mentor Service Spec** | [mentor_service_spec.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/mentor_service_spec.md) | Domain models, endpoints, mentee management, analytics, mentor AI tools. |
| **REST API Contracts** | [api_contracts.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/api_contracts.md) | Complete OpenAPI/JSON spec for requests, responses, status codes, and headers. |
| **Future Extension Guide** | [future_extension_guide.md](file:///e:/eskillveda/AIVeda_repo/eSkillVeda/speckit/wiki/future_extension_guide.md) | Standard Operating Procedure (SOP) for updating this wiki when requirements change. |

---

## 🤖 Instructions for LLM Agents Reading & Updating this Wiki
- **Read First**: Always read `index.md` and relevant topic files before writing new code or modifying existing microservices.
- **Maintain Contracts**: Ensure REST API payload structures remain backwards compatible.
- **Update on Changes**: Whenever a new endpoint, field, microservice, or prompt workflow is added, update the corresponding page in `speckit/wiki/` and record the change in `future_extension_guide.md`.
