# 📝 Future Requirement Extension & Maintenance Guide for LLMs

This guide outlines the protocol for LLMs and developers to update and extend the **AI LearnBridge LLM Wiki Knowledge Base** whenever new requirements or microservices are introduced.

---

## 1. SOP for Adding a New Requirement or Microservice

When a user requests a new feature, service, or integration (e.g. "Add live video session service" or "Add AI quiz evaluation"):

### Step 1: Identify the Impacted Microservices
- Is it part of `Student Service`?
- Is it part of `Mentor Service`?
- Does it require a **New Microservice** (e.g., `Evaluation Service`)?

### Step 2: Update the Specific Wiki File
- If modifying an existing service, update its respective spec file (e.g. `student_service_spec.md` or `mentor_service_spec.md`).
- If creating a new service:
  1. Create `eSkillVeda/speckit/wiki/<service_name>_spec.md`.
  2. Document service purpose, port, tech stack, data models, and REST endpoints.

### Step 3: Update `index.md` and `api_contracts.md`
- Add the new file link and summary to the table in `speckit/wiki/index.md`.
- Register the new REST API endpoints in `speckit/wiki/api_contracts.md`.

### Step 4: Record Change in the Changelog Table Below

---

## 2. Requirement Revision Changelog

| Date | Version | Changed By | Summary of Changes | Wiki Files Updated |
|---|---|---|---|---|
| **2026-08-01** | v1.0.0 | AI LearnBridge Team | Initial Microservices Architecture (UI Component, Student Dashboard Service, Mentor Dashboard Service, REST API Spec, LLM Wiki) | All core wiki files initialized |

---

## 3. Template for New Service Specification

```markdown
# 🚀 [Service Name] Microservice Specification

## 1. Service Overview
- **Service Name**: `<service-id>`
- **Port**: `<PORT_NUMBER>`
- **Base Endpoint**: `/api/v1/<service>`
- **Primary Responsibility**: Brief description of purpose.

## 2. Domain Data Model
Specify schema (MongoDB / PostgreSQL / JSON).

## 3. REST API Endpoints
List endpoints, auth requirements, request/response JSON samples.
```
