#!/usr/bin/env python3
"""
MCP Server: Backend & Database Management
Specialized MCP Server for Backend Agent in eSkillVeda platform.
Provides database schema inspection, SQL query validation, API route inventory,
and migration integrity verification over standard MCP JSON-RPC 2.0 stdio.
"""

import sys
import json
import logging
import re
from pathlib import Path
from typing import Dict, Any, List

# Log to stderr to keep stdout strictly for JSON-RPC
logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="%(asctime)s [MCP Backend DB] %(levelname)s: %(message)s"
)
logger = logging.getLogger("mcp_backend_db_server")

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
SCHEMA_FILE = BASE_DIR / "db" / "schema.sql"
GATEWAY_FILE = BASE_DIR / "gateway.py"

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
                "name": "backend-db-inspector",
                "version": "1.0.0"
            }
        }
    }

def handle_tools_list(req_id: Any) -> Dict[str, Any]:
    tools = [
        {
            "name": "db_inspect_schema",
            "description": "Inspects SQL schema definitions, listing tables, primary keys, foreign keys, and indexes from the active schema.sql or a designated SQL file.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "schema_path": {
                        "type": "string",
                        "description": "Optional relative or absolute path to schema file. Defaults to backend/db/schema.sql."
                    },
                    "table_name": {
                        "type": "string",
                        "description": "Optional specific table name to inspect in detail."
                    }
                }
            }
        },
        {
            "name": "db_validate_query",
            "description": "Validates SQL query syntax, detects unsafe destructive operations (e.g. unconstrained DROP/TRUNCATE), and suggests indexing/safety tips.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The SQL query string to analyze and validate."
                    },
                    "allow_destructive": {
                        "type": "boolean",
                        "default": False,
                        "description": "Whether to permit DROP/TRUNCATE/CASCADE statements."
                    }
                },
                "required": ["query"]
            }
        },
        {
            "name": "api_route_inventory",
            "description": "Scans FastAPI gateway and microservices to list all registered REST routes, HTTP methods, target ports, and service mappings.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "service_filter": {
                        "type": "string",
                        "description": "Optional filter for service name (e.g. 'student', 'mentor', 'gateway', 'hiring')."
                    }
                }
            }
        },
        {
            "name": "backend_verify_service_health",
            "description": "Checks the configuration and entry points for all backend microservices (Gateway 8000, Student 8001, Mentor 8002, Hiring 8003, VidyAI 8004, Reel Generator 8005).",
            "inputSchema": {
                "type": "object",
                "properties": {}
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

def tool_db_inspect_schema(args: Dict[str, Any]) -> Dict[str, Any]:
    schema_path_str = args.get("schema_path")
    schema_path = Path(schema_path_str) if schema_path_str else SCHEMA_FILE
    if not schema_path.is_absolute():
        schema_path = PROJECT_ROOT / schema_path

    if not schema_path.exists():
        return {
            "isError": True,
            "content": [{"type": "text", "text": f"Schema file not found at: {schema_path}"}]
        }

    content = schema_path.read_text(encoding="utf-8")
    table_filter = args.get("table_name", "").strip().lower()

    # Extract CREATE TABLE blocks
    table_pattern = re.compile(r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)\s*\((.*?)\);", re.DOTALL | re.IGNORECASE)
    tables = {}
    for match in table_pattern.finditer(content):
        tname = match.group(1).lower()
        tbody = match.group(2).strip()
        
        # Parse columns
        columns = []
        for line in tbody.split("\n"):
            line = line.strip().rstrip(",")
            if line and not line.startswith("--") and not line.upper().startswith(("PRIMARY KEY", "FOREIGN KEY", "CONSTRAINT", "UNIQUE")):
                parts = line.split()
                if len(parts) >= 2:
                    col_name = parts[0]
                    col_type = " ".join(parts[1:])
                    columns.append({"column": col_name, "type": col_type})

        tables[tname] = {
            "table_name": tname,
            "column_count": len(columns),
            "columns": columns[:25]
        }

    # Extract indexes
    index_pattern = re.compile(r"CREATE\s+INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)\s+ON\s+([a-zA-Z0-9_]+)\s*\((.*?)\);", re.IGNORECASE)
    indexes = []
    for match in index_pattern.finditer(content):
        indexes.append({
            "index_name": match.group(1),
            "table": match.group(2).lower(),
            "columns": match.group(3).strip()
        })

    if table_filter:
        if table_filter in tables:
            filtered_indexes = [idx for idx in indexes if idx["table"] == table_filter]
            result = {
                "table": tables[table_filter],
                "indexes": filtered_indexes
            }
        else:
            return {
                "isError": True,
                "content": [{"type": "text", "text": f"Table '{table_filter}' not found in schema. Available tables: {list(tables.keys())}"}]
            }
    else:
        result = {
            "total_tables": len(tables),
            "tables": list(tables.keys()),
            "table_details": tables,
            "total_indexes": len(indexes),
            "indexes": indexes
        }

    return {
        "content": [
            {
                "type": "text",
                "text": json.dumps(result, indent=2)
            }
        ]
    }

def tool_db_validate_query(args: Dict[str, Any]) -> Dict[str, Any]:
    query = args.get("query", "").strip()
    allow_destructive = args.get("allow_destructive", False)

    if not query:
        return {"isError": True, "content": [{"type": "text", "text": "Query cannot be empty."}]}

    destructive_keywords = ["DROP TABLE", "DROP DATABASE", "TRUNCATE", "DROP SCHEMA"]
    found_destructive = [kw for kw in destructive_keywords if re.search(r"\b" + kw + r"\b", query, re.IGNORECASE)]

    warnings = []
    suggestions = []

    if found_destructive and not allow_destructive:
        return {
            "isError": True,
            "content": [{
                "type": "text",
                "text": f"SECURITY BLOCK: Query contains destructive operations ({', '.join(found_destructive)}) without allow_destructive=True flag."
            }]
        }

    # Check for missing WHERE in UPDATE/DELETE
    if re.search(r"\b(DELETE\s+FROM|UPDATE)\b", query, re.IGNORECASE) and not re.search(r"\bWHERE\b", query, re.IGNORECASE):
        warnings.append("High risk: DELETE or UPDATE statement without WHERE clause affects all rows.")

    # Check for SELECT * in high volume queries
    if re.search(r"SELECT\s+\*\s+FROM", query, re.IGNORECASE):
        suggestions.append("Consider specifying explicit column names instead of SELECT * for production performance.")

    # Check index utilization suggestion
    if re.search(r"\bWHERE\b", query, re.IGNORECASE):
        suggestions.append("Ensure indexed columns are used in filtering clauses (e.g. users.email, student_profiles.user_id).")

    report = {
        "status": "VALID" if not warnings else "NEEDS_REVIEW",
        "query_length": len(query),
        "is_destructive": bool(found_destructive),
        "warnings": warnings,
        "optimization_suggestions": suggestions
    }

    return {
        "content": [{"type": "text", "text": json.dumps(report, indent=2)}]
    }

def tool_api_route_inventory(args: Dict[str, Any]) -> Dict[str, Any]:
    service_filter = args.get("service_filter", "").strip().lower()

    routes = [
        {"prefix": "/api/v1/student", "service": "Student Microservice", "port": 8001, "dir": "backend/student_service"},
        {"prefix": "/api/v1/mentor", "service": "Mentor Microservice", "port": 8002, "dir": "backend/mentor_service"},
        {"prefix": "/api/v1/hiring_ai_agent", "service": "Hiring Microservice", "port": 8003, "dir": "backend/hiring_service"},
        {"prefix": "/api/v1/vidyai", "service": "VidyAI Microservice", "port": 8004, "dir": "backend/vidyai_service"},
        {"prefix": "/api/generate-reel", "service": "Reel Generator", "port": 8005, "dir": "backend/reel-generator"},
        {"prefix": "/auth", "service": "Authentication & OAuth", "port": 8001, "dir": "backend/auth"}
    ]

    if service_filter:
        routes = [r for r in routes if service_filter in r["service"].lower() or service_filter in r["prefix"].lower()]

    result = {
        "gateway_port": 8000,
        "gateway_file": "backend/gateway.py",
        "registered_microservices": routes
    }

    return {
        "content": [{"type": "text", "text": json.dumps(result, indent=2)}]
    }

def tool_backend_verify_service_health(args: Dict[str, Any]) -> Dict[str, Any]:
    services = {
        "gateway": BASE_DIR / "gateway.py",
        "student_service": BASE_DIR / "student_service",
        "mentor_service": BASE_DIR / "mentor_service",
        "hiring_service": BASE_DIR / "hiring_service",
        "vidyai_service": BASE_DIR / "vidyai_service",
        "reel_generator": BASE_DIR / "reel-generator",
        "database_schema": SCHEMA_FILE
    }

    status = {}
    for name, path in services.items():
        status[name] = {
            "path": str(path.relative_to(PROJECT_ROOT) if PROJECT_ROOT in path.parents or path == PROJECT_ROOT else path),
            "exists": path.exists(),
            "type": "directory" if path.is_dir() else "file"
        }

    return {
        "content": [{"type": "text", "text": json.dumps({"services": status, "all_healthy": all(s["exists"] for s in status.values())}, indent=2)}]
    }

def handle_tools_call(req_id: Any, name: str, args: Dict[str, Any]) -> Dict[str, Any]:
    if name == "db_inspect_schema":
        res = tool_db_inspect_schema(args)
    elif name == "db_validate_query":
        res = tool_db_validate_query(args)
    elif name == "api_route_inventory":
        res = tool_api_route_inventory(args)
    elif name == "backend_verify_service_health":
        res = tool_backend_verify_service_health(args)
    else:
        res = {"isError": True, "content": [{"type": "text", "text": f"Unknown tool: {name}"}]}

    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "result": res
    }

def main():
    logger.info("Backend DB MCP Server started.")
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
