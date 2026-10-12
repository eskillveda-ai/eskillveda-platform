#!/usr/bin/env python3
"""
MCP Server: Agent Architect, Creator & Multi-Agent Orchestrator
Specialized MCP Server for the Meta-Agent (Agent Architect & Optimizer) in eSkillVeda platform.
Provides agent registry queries, new agent scaffolding, agent optimization audits,
and multi-agent dependency workflow planning over standard MCP JSON-RPC 2.0 stdio.
"""

import sys
import json
import logging
import re
from pathlib import Path
from typing import Dict, Any, List

logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="%(asctime)s [MCP Agent Architect] %(levelname)s: %(message)s"
)
logger = logging.getLogger("mcp_agent_architect_server")

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
AGENTS_DIR = PROJECT_ROOT / ".agents"
SKILLS_DIR = AGENTS_DIR / "skills"
RULES_DIR = AGENTS_DIR / "rules"

def send_response(response: Dict[str, Any]):
    """Writes a single line JSON-RPC message to stdout and flushes."""
    encoded = json.dumps(response)
    sys.stdout.write(encoded + "\n")
    sys.stdout.flush()

def handle_initialize(req_id: Any) -> Dict[str, Any]:
    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "result": {
            "protocolVersion": "2024-11-05",
            "capabilities": {
                "tools": {
                    "listChanged": False
                }
            },
            "serverInfo": {
                "name": "agent-architect-orchestrator",
                "version": "1.0.0"
            }
        }
    }

def handle_tools_list(req_id: Any) -> Dict[str, Any]:
    tools = [
        {
            "name": "agent_registry_list",
            "description": "Lists all registered active agents in the system (UI Agent, Backend Agent, Agent Architect, and any custom agents), showing their domains, skills, and tools.",
            "inputSchema": {
                "type": "object",
                "properties": {}
            }
        },
        {
            "name": "orchestrator_plan_workflow",
            "description": "Analyzes a user requirement, decomposes it into agent-specific tasks (UI Agent, Backend Agent, Agent Architect), detects dependencies, and constructs an execution sequence (Independent vs Ordered).",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "requirement": {
                        "type": "string",
                        "description": "The natural language requirement or feature request from the user."
                    }
                },
                "required": ["requirement"]
            }
        },
        {
            "name": "agent_create_scaffold",
            "description": "Scaffolds a new specialized agent by generating its SKILL.md, agent prompt rule, and MCP tool configuration template.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "agent_id": {
                        "type": "string",
                        "description": "Unique hyphenated identifier for the new agent (e.g. 'qa-testing-agent', 'devops-deploy-agent', 'seo-growth-agent')."
                    },
                    "role_title": {
                        "type": "string",
                        "description": "Human-readable role title (e.g. 'QA Automation & Test Architect')."
                    },
                    "description": {
                        "type": "string",
                        "description": "Detailed description of what the agent does and when it should be triggered."
                    },
                    "domain_skills": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "List of specialized capabilities or procedure names."
                    }
                },
                "required": ["agent_id", "role_title", "description"]
            }
        },
        {
            "name": "agent_optimize_audit",
            "description": "Audits existing agent prompts, rules, or skills to identify token waste, vague constraints, contradictory instructions, or tool redundancies.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "target_skill_or_rule": {
                        "type": "string",
                        "description": "Skill name or rule file path to audit and optimize."
                    }
                },
                "required": ["target_skill_or_rule"]
            }
        }
    ]
    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "result": {
            "tools": tools
        }
    }

def tool_agent_registry_list(args: Dict[str, Any]) -> Dict[str, Any]:
    registry = {
        "system_version": "1.0.0",
        "architecture": "Tri-Agent Autonomous Ecosystem with Meta-Agent Orchestration",
        "agents": {
            "ui_agent": {
                "id": "ui-agent",
                "name": "UI & Frontend Specialist Agent",
                "role": "Lead Frontend Architect & Creative UI/UX Engineer",
                "domain": [
                    "Web & UX Design", "React 19 & Vite", "Tailwind CSS v4 & Styling Tokens",
                    "Framer Motion Animations", "Responsive Breakpoints", "Interactive Mockups",
                    "Accessibility (WCAG AA/AAA)"
                ],
                "skills": ["ui-ux-design-system"],
                "mcp_servers": ["ui-ux-design-tools"],
                "primary_tools": [
                    "ui_audit_contrast_and_palette", "ui_audit_component_tokens",
                    "ui_ux_state_validator", "ui_generate_design_tokens", "browser_subagent"
                ],
                "allowed_write_directories": ["frontend/src/", "frontend/public/", "frontend/index.html"]
            },
            "backend_agent": {
                "id": "backend-agent",
                "name": "Backend, DB & API Architect Agent",
                "role": "Principal Backend Architect & Database Administrator",
                "domain": [
                    "Database Management (PostgreSQL, SQLite, Supabase)", "Schema Migrations & Indexing",
                    "FastAPI REST Endpoints", "API Gateway Routing (8000)", "Microservices Architecture (8001-8005)",
                    "User Data Management & Auth (JWT/OAuth/Firebase)", "Async Services & Safety"
                ],
                "skills": ["backend-api-architecture", "db-management-data-layer"],
                "mcp_servers": ["backend-db-inspector", "youtube-channel-publisher"],
                "primary_tools": [
                    "db_inspect_schema", "db_validate_query", "api_route_inventory",
                    "backend_verify_service_health", "youtube_publish_reel"
                ],
                "allowed_write_directories": ["backend/"]
            },
            "agent_architect": {
                "id": "agent-architect",
                "name": "Agent Architect & Optimizer (Meta-Agent)",
                "role": "Chief AI Systems Architect & Multi-Agent Operations Specialist",
                "domain": [
                    "Agent Lifecycle Management", "Agent Creation & Scaffolding",
                    "Agent Optimization & Auditing", "Multi-Agent Workflow Orchestration",
                    "Dependency Graph Planning", "Prompt & Token Efficiency Tuning"
                ],
                "skills": ["agent-architect-optimizer", "multi-agent-orchestrator"],
                "mcp_servers": ["agent-architect-orchestrator"],
                "primary_tools": [
                    "agent_registry_list", "orchestrator_plan_workflow",
                    "agent_create_scaffold", "agent_optimize_audit"
                ],
                "allowed_write_directories": [".agents/", "backend/agent_orchestrator/"]
            }
        }
    }
    return {
        "content": [{"type": "text", "text": json.dumps(registry, indent=2)}]
    }

def tool_orchestrator_plan_workflow(args: Dict[str, Any]) -> Dict[str, Any]:
    req = args.get("requirement", "").strip()
    if not req:
        return {"isError": True, "content": [{"type": "text", "text": "Requirement cannot be empty."}]}

    lower_req = req.lower()

    # Classification keywords with robust stemming and vocabulary
    ui_keywords = [
        "ui", "frontend", "design", "redesign", "css", "tailwind", "react", "page", "modal",
        "button", "animation", "layout", "view", "ux", "banner", "color", "screen",
        "component", "nav", "navbar", "header", "footer", "card", "sidebar", "theme",
        "style", "styles", "responsive", "typography", "icon", "icons", "visual", "client"
    ]
    backend_keywords = [
        "backend", "api", "db", "database", "sql", "postgres", "table", "schema",
        "endpoint", "route", "gateway", "microservice", "auth", "token", "migration",
        "user data", "service", "query", "queries", "crud", "orm", "session", "redis"
    ]
    agent_keywords = [
        "agent", "agents", "create agent", "optimize agent", "new agent", "meta-agent",
        "orchestrat", "orchestrator", "prompt", "subagent", "scaffold"
    ]

    has_ui = any(re.search(r"\b" + kw + r"\b", lower_req) for kw in ui_keywords)
    has_backend = any(re.search(r"\b" + kw + r"\b", lower_req) for kw in backend_keywords)
    has_agent = any(re.search(r"\b" + kw + r"\b", lower_req) for kw in agent_keywords)

    # Dependency analysis
    tasks = []
    execution_order = []
    mode = "INDEPENDENT"

    if has_backend and has_ui:
        # Check if UI consumes data produced by backend
        data_flow_keywords = ["fetch", "show data", "display", "from db", "api call", "connect", "integrate", "fullstack", "end-to-end"]
        is_dependent = any(kw in lower_req for kw in data_flow_keywords) or ("api" in lower_req and "component" in lower_req)
        
        if is_dependent:
            mode = "DEPENDENCY_ORDERED_SEQUENTIAL"
            tasks.append({
                "step": 1,
                "agent": "backend-agent",
                "phase": "Phase 1: DB Schema & API Contract Implementation",
                "action": "Create/update DB schema, implement FastAPI endpoints, and deliver API response specification."
            })
            tasks.append({
                "step": 2,
                "agent": "ui-agent",
                "phase": "Phase 2: UI/UX Component & Frontend Integration",
                "action": "Build modern UI components, style with Tailwind CSS, handle loading/error states, and bind to Backend API contract."
            })
            if has_agent:
                tasks.append({
                    "step": 3,
                    "agent": "agent-architect",
                    "phase": "Phase 3: Agent Evolution & Governance",
                    "action": "Scaffold/tune agent rules or skills related to the new feature."
                })
        else:
            mode = "INDEPENDENT_PARALLEL"
            tasks.append({
                "step": 1,
                "agent": "backend-agent",
                "phase": "Backend Independent Execution",
                "action": "Execute backend database/API tasks independently."
            })
            tasks.append({
                "step": 1,
                "agent": "ui-agent",
                "phase": "UI Independent Execution",
                "action": "Execute UI/UX redesign and layout tasks independently."
            })
            if has_agent:
                tasks.append({
                    "step": 1,
                    "agent": "agent-architect",
                    "phase": "Agent Architect Independent Execution",
                    "action": "Perform agent optimization or scaffolding independently."
                })
    elif has_ui:
        mode = "SINGLE_AGENT_DISPATCH"
        tasks.append({
            "step": 1,
            "agent": "ui-agent",
            "phase": "UI & Frontend Execution",
            "action": "Execute UI/UX design, component engineering, and styling tasks."
        })
    elif has_backend:
        mode = "SINGLE_AGENT_DISPATCH"
        tasks.append({
            "step": 1,
            "agent": "backend-agent",
            "phase": "Backend & Database Execution",
            "action": "Execute DB management, API routing, and backend microservice tasks."
        })
    elif has_agent:
        mode = "SINGLE_AGENT_DISPATCH"
        tasks.append({
            "step": 1,
            "agent": "agent-architect",
            "phase": "Agent Architect Execution",
            "action": "Execute agent creation, prompt optimization, or workflow orchestration."
        })
    else:
        # Default comprehensive fallback
        mode = "UNSPECIFIED_DISPATCH"
        tasks.append({
            "step": 1,
            "agent": "agent-architect",
            "phase": "Intake & Classification",
            "action": "Clarify domain scope or dispatch to relevant specialized agent."
        })

    plan = {
        "user_requirement": req,
        "classification": {
            "ui_involved": has_ui,
            "backend_involved": has_backend,
            "agent_architect_involved": has_agent
        },
        "execution_mode": mode,
        "workflow_steps": tasks,
        "orchestrator_directive": f"Proceed with {mode}. Ensure each agent stays strictly within its domain boundaries and uses its dedicated skills."
    }

    return {
        "content": [{"type": "text", "text": json.dumps(plan, indent=2)}]
    }

def tool_agent_create_scaffold(args: Dict[str, Any]) -> Dict[str, Any]:
    agent_id = args.get("agent_id", "").strip().lower()
    role_title = args.get("role_title", "").strip()
    description = args.get("description", "").strip()
    domain_skills = args.get("domain_skills", ["core-procedures"])

    if not agent_id or not role_title or not description:
        return {"isError": True, "content": [{"type": "text", "text": "agent_id, role_title, and description are required."}]}

    skill_folder = SKILLS_DIR / agent_id
    skill_file = skill_folder / "SKILL.md"

    skill_content = f"""---
name: {agent_id}
description: >-
  {description}
---

# {role_title} ({agent_id})

## Overview
Specialized agent for handling tasks dedicated to: {description}

## Core Procedures
"""
    for idx, s in enumerate(domain_skills, 1):
        skill_content += f"""
### Step {idx}: {s}
1. Review requirement specifics and inputs.
2. Execute validation checks before modifying files.
3. Apply targeted enhancements following repository standards.
4. Verify execution results.
"""

    skill_content += """
## Boundaries & Constraints
- Stay strictly within the assigned functional domain.
- When cross-domain dependencies arise, hand off to the appropriate peer agent via the Agent Architect protocol.
"""

    return {
        "content": [{
            "type": "text",
            "text": json.dumps({
                "status": "SCAFFOLD_READY",
                "agent_id": agent_id,
                "target_skill_path": str(skill_file),
                "generated_skill_preview": skill_content
            }, indent=2)
        }]
    }

def tool_agent_optimize_audit(args: Dict[str, Any]) -> Dict[str, Any]:
    target = args.get("target_skill_or_rule", "").strip()
    target_path = Path(target)
    if not target_path.is_absolute():
        if (SKILLS_DIR / target / "SKILL.md").exists():
            target_path = SKILLS_DIR / target / "SKILL.md"
        elif (RULES_DIR / target).exists():
            target_path = RULES_DIR / target
        elif (PROJECT_ROOT / target).exists():
            target_path = PROJECT_ROOT / target

    if not target_path.exists():
        return {"isError": True, "content": [{"type": "text", "text": f"Target not found: {target}"}]}

    content = target_path.read_text(encoding="utf-8")
    lines = content.splitlines()
    word_count = len(content.split())
    estimated_tokens = int(word_count * 1.3)

    recommendations = []
    if estimated_tokens > 2000:
        recommendations.append("High token count: Consider splitting reference materials into a references/ subfolder for progressive disclosure.")
    if "always" in content.lower() and "never" in content.lower():
        recommendations.append("Contains multiple absolute terms (always/never). Ensure instructions don't introduce conflicting constraints.")
    if not re.search(r"##\s+(Steps|Procedures|Workflow)", content):
        recommendations.append("Missing structured step-by-step workflow section.")

    report = {
        "file": str(target_path),
        "total_lines": len(lines),
        "word_count": word_count,
        "estimated_tokens": estimated_tokens,
        "optimization_status": "OPTIMAL" if not recommendations else "NEEDS_OPTIMIZATION",
        "recommendations": recommendations or ["Agent prompt/skill is compact, clear, and adheres to progressive disclosure."]
    }

    return {
        "content": [{"type": "text", "text": json.dumps(report, indent=2)}]
    }

def handle_tools_call(req_id: Any, name: str, args: Dict[str, Any]) -> Dict[str, Any]:
    if name == "agent_registry_list":
        res = tool_agent_registry_list(args)
    elif name == "orchestrator_plan_workflow":
        res = tool_orchestrator_plan_workflow(args)
    elif name == "agent_create_scaffold":
        res = tool_agent_create_scaffold(args)
    elif name == "agent_optimize_audit":
        res = tool_agent_optimize_audit(args)
    else:
        res = {"isError": True, "content": [{"type": "text", "text": f"Unknown tool: {name}"}]}

    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "result": res
    }

def main():
    logger.info("Agent Architect MCP Server started.")
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            req_id = req.get("id")
            method = req.get("method")

            if method == "initialize":
                send_response(handle_initialize(req_id))
            elif method == "notifications/initialized":
                pass
            elif method == "tools/list":
                send_response(handle_tools_list(req_id))
            elif method == "tools/call":
                params = req.get("params", {})
                name = params.get("name")
                args = params.get("arguments", {})
                send_response(handle_tools_call(req_id, name, args))
            else:
                send_response({
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "error": {"code": -32601, "message": f"Method not found: {method}"}
                })
        except Exception as e:
            logger.error(f"Error handling request: {e}", exc_info=True)
            send_response({
                "jsonrpc": "2.0",
                "id": None,
                "error": {"code": -32603, "message": str(e)}
            })

if __name__ == "__main__":
    main()
