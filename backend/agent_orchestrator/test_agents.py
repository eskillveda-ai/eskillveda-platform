#!/usr/bin/env python3
"""
Test Suite: Tri-Agent Ecosystem & Multi-Agent Orchestrator
Validates that UI Agent, Backend Agent, and Agent Architect tools and planning algorithms function properly.
"""

import sys
import json
import unittest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "backend"))

import mcp_backend_db_server as be_mcp
import mcp_ui_server as ui_mcp
import mcp_agent_architect_server as arch_mcp

class TestTriAgentEcosystem(unittest.TestCase):

    def test_agent_registry_contains_three_agents(self):
        res = arch_mcp.tool_agent_registry_list({})
        self.assertNotIn("isError", res)
        data = json.loads(res["content"][0]["text"])
        agents = data["agents"]
        self.assertIn("ui_agent", agents)
        self.assertIn("backend_agent", agents)
        self.assertIn("agent_architect", agents)
        self.assertEqual(agents["ui_agent"]["skills"], ["ui-ux-design-system"])
        self.assertIn("backend-api-architecture", agents["backend_agent"]["skills"])
        self.assertIn("agent-architect-optimizer", agents["agent_architect"]["skills"])

    def test_orchestrator_dependency_ordered_mode(self):
        # A requirement containing backend API and frontend display
        req = "Build a student leaderboard with a new database table, a FastAPI endpoint, and display it in a sleek animated UI table"
        res = arch_mcp.tool_orchestrator_plan_workflow({"requirement": req})
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["execution_mode"], "DEPENDENCY_ORDERED_SEQUENTIAL")
        steps = data["workflow_steps"]
        self.assertGreaterEqual(len(steps), 2)
        self.assertEqual(steps[0]["agent"], "backend-agent")
        self.assertEqual(steps[1]["agent"], "ui-agent")

    def test_orchestrator_single_agent_ui_dispatch(self):
        req = "Redesign the navbar and add responsive glassmorphism dark theme styles"
        res = arch_mcp.tool_orchestrator_plan_workflow({"requirement": req})
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["execution_mode"], "SINGLE_AGENT_DISPATCH")
        self.assertEqual(data["workflow_steps"][0]["agent"], "ui-agent")

    def test_orchestrator_single_agent_backend_dispatch(self):
        req = "Add a PostgreSQL index to the users table and optimize the student profile query"
        res = arch_mcp.tool_orchestrator_plan_workflow({"requirement": req})
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["execution_mode"], "SINGLE_AGENT_DISPATCH")
        self.assertEqual(data["workflow_steps"][0]["agent"], "backend-agent")

    def test_backend_mcp_inspect_schema(self):
        res = be_mcp.tool_db_inspect_schema({"table_name": "users"})
        self.assertNotIn("isError", res)
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["table"]["table_name"], "users")
        self.assertGreater(data["table"]["column_count"], 0)

    def test_backend_mcp_query_safety(self):
        # Unsafe query without allow_destructive should be blocked
        unsafe_res = be_mcp.tool_db_validate_query({"query": "DROP TABLE users;"})
        self.assertTrue(unsafe_res.get("isError", False))

        # Safe query should pass
        safe_res = be_mcp.tool_db_validate_query({"query": "SELECT id, email FROM users WHERE role = 'student';"})
        self.assertFalse(safe_res.get("isError", False))

    def test_ui_mcp_contrast_calculation(self):
        # White on Dark Slate
        res = ui_mcp.tool_ui_audit_contrast({"foreground_hex": "#FFFFFF", "background_hex": "#0F172A"})
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["compliance"]["WCAG_AA_normal_text"], "PASS")

    def test_agent_scaffold_generator(self):
        res = arch_mcp.tool_agent_create_scaffold({
            "agent_id": "qa-automation-agent",
            "role_title": "QA Automation & Integration Specialist",
            "description": "Executes automated end-to-end integration tests, regression checks, and performance benchmarks."
        })
        data = json.loads(res["content"][0]["text"])
        self.assertEqual(data["status"], "SCAFFOLD_READY")
        self.assertIn("qa-automation-agent", data["generated_skill_preview"])

if __name__ == "__main__":
    unittest.main()
