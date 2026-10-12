#!/usr/bin/env python3
"""
Agent Registry & Orchestrator CLI Helper
Provides programmatic management for the eSkillVeda Multi-Agent Ecosystem.
Allows listing agents, planning workflows, scaffolding new agents, and auditing optimizations.
"""

import sys
import json
import argparse
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent.parent

# Import the orchestrator tool logic directly
sys.path.insert(0, str(PROJECT_ROOT / "backend"))
import mcp_agent_architect_server as architect
import mcp_backend_db_server as backend_mcp
import mcp_ui_server as ui_mcp

def main():
    parser = argparse.ArgumentParser(description="eSkillVeda Agent Registry & Multi-Agent CLI")
    subparsers = parser.add_subparsers(dest="command", help="Command to run")

    # Command: list
    subparsers.add_parser("list", help="List registered active agents")

    # Command: plan
    plan_parser = subparsers.add_parser("plan", help="Plan a multi-agent workflow for a requirement")
    plan_parser.add_argument("requirement", type=str, help="Natural language requirement prompt")

    # Command: scaffold
    scaffold_parser = subparsers.add_parser("scaffold", help="Scaffold a new upcoming agent")
    scaffold_parser.add_argument("--id", required=True, help="Hyphenated agent identifier (e.g. qa-agent)")
    scaffold_parser.add_argument("--title", required=True, help="Human-readable title")
    scaffold_parser.add_argument("--description", required=True, help="Agent mission and trigger description")

    # Command: audit
    audit_parser = subparsers.add_parser("audit", help="Audit an existing skill or rule for optimization")
    audit_parser.add_argument("--target", required=True, help="Skill name or file path to audit")

    # Command: health
    subparsers.add_parser("health", help="Verify health of all agents and services")

    args = parser.parse_args()

    if args.command == "list":
        result = architect.tool_agent_registry_list({})
        print(result["content"][0]["text"])

    elif args.command == "plan":
        result = architect.tool_orchestrator_plan_workflow({"requirement": args.requirement})
        print(result["content"][0]["text"])

    elif args.command == "scaffold":
        result = architect.tool_agent_create_scaffold({
            "agent_id": args.id,
            "role_title": args.title,
            "description": args.description
        })
        print(result["content"][0]["text"])

    elif args.command == "audit":
        result = architect.tool_agent_optimize_audit({"target_skill_or_rule": args.target})
        print(result["content"][0]["text"])

    elif args.command == "health":
        be_health = backend_mcp.tool_backend_verify_service_health({})
        print("Backend Services Health:")
        print(be_health["content"][0]["text"])
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
