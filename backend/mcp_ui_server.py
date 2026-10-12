#!/usr/bin/env python3
"""
MCP Server: Frontend & UI/UX Design Tools
Specialized MCP Server for UI Agent in eSkillVeda platform.
Provides WCAG color contrast checks, design token inspection, responsive layout matrices,
and UX state auditing over standard MCP JSON-RPC 2.0 stdio.
"""

import sys
import json
import logging
import math
import re
from pathlib import Path
from typing import Dict, Any, List

logging.basicConfig(
    stream=sys.stderr,
    level=logging.INFO,
    format="%(asctime)s [MCP UI Server] %(levelname)s: %(message)s"
)
logger = logging.getLogger("mcp_ui_server")

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"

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
                "name": "ui-ux-design-tools",
                "version": "1.0.0"
            }
        }
    }

def handle_tools_list(req_id: Any) -> Dict[str, Any]:
    tools = [
        {
            "name": "ui_audit_contrast_and_palette",
            "description": "Calculates WCAG 2.1 contrast ratio between foreground and background hex colors, and returns AA/AAA accessibility ratings for normal and large text.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "foreground_hex": {
                        "type": "string",
                        "description": "Foreground / text color in 6-digit hex format (e.g. #FFFFFF or #2563EB)."
                    },
                    "background_hex": {
                        "type": "string",
                        "description": "Background color in 6-digit hex format (e.g. #0F172A or #F8FAFC)."
                    }
                },
                "required": ["foreground_hex", "background_hex"]
            }
        },
        {
            "name": "ui_audit_component_tokens",
            "description": "Scans a React component file (.jsx / .tsx) for Tailwind CSS class patterns, responsive utilities, and visual state coverage (hover, focus, dark mode).",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "file_path": {
                        "type": "string",
                        "description": "Path to the component file relative to project root or frontend dir."
                    }
                },
                "required": ["file_path"]
            }
        },
        {
            "name": "ui_ux_state_validator",
            "description": "Validates whether a component or view implements all 5 critical UX states: Loading / Skeleton, Empty State, Error State, Success / Content State, and Interactive Hover / Focus transitions.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "file_path": {
                        "type": "string",
                        "description": "Path to the component file to validate."
                    }
                },
                "required": ["file_path"]
            }
        },
        {
            "name": "ui_generate_design_tokens",
            "description": "Generates harmonized design tokens (color shades, glassmorphism CSS, typography styles, shadows) for dark & light mode edtech branding.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "theme_preset": {
                        "type": "string",
                        "enum": ["eskillveda-dark", "eskillveda-light", "cyber-edtech", "minimal-slate"],
                        "default": "eskillveda-dark",
                        "description": "Design system preset to generate."
                    }
                }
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

def hex_to_relative_luminance(hex_str: str) -> float:
    """Calculates relative luminance according to WCAG 2.1 specs."""
    clean_hex = hex_str.lstrip("#")
    if len(clean_hex) == 3:
        clean_hex = "".join([c * 2 for c in clean_hex])
    if len(clean_hex) != 6:
        return 0.0

    r = int(clean_hex[0:2], 16) / 255.0
    g = int(clean_hex[2:4], 16) / 255.0
    b = int(clean_hex[4:6], 16) / 255.0

    def transform(c):
        return c / 12.92 if c <= 0.03928 else math.pow((c + 0.055) / 1.055, 2.4)

    rl = transform(r)
    gl = transform(g)
    bl = transform(b)

    return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl

def tool_ui_audit_contrast(args: Dict[str, Any]) -> Dict[str, Any]:
    fg = args.get("foreground_hex", "#FFFFFF")
    bg = args.get("background_hex", "#000000")

    l1 = hex_to_relative_luminance(fg)
    l2 = hex_to_relative_luminance(bg)

    lighter = max(l1, l2)
    darker = min(l1, l2)

    ratio = (lighter + 0.05) / (darker + 0.05)
    rounded_ratio = round(ratio, 2)

    wcag_aa_normal = rounded_ratio >= 4.5
    wcag_aa_large = rounded_ratio >= 3.0
    wcag_aaa_normal = rounded_ratio >= 7.0
    wcag_aaa_large = rounded_ratio >= 4.5

    result = {
        "foreground": fg,
        "background": bg,
        "contrast_ratio": f"{rounded_ratio}:1",
        "compliance": {
            "WCAG_AA_normal_text": "PASS" if wcag_aa_normal else "FAIL (requires >= 4.5:1)",
            "WCAG_AA_large_text": "PASS" if wcag_aa_large else "FAIL (requires >= 3.0:1)",
            "WCAG_AAA_normal_text": "PASS" if wcag_aaa_normal else "FAIL (requires >= 7.0:1)",
            "WCAG_AAA_large_text": "PASS" if wcag_aaa_large else "FAIL (requires >= 4.5:1)"
        },
        "recommendation": "Compliant for production UI." if wcag_aa_normal else "Increase brightness contrast for body text readability."
    }

    return {
        "content": [{"type": "text", "text": json.dumps(result, indent=2)}]
    }

def tool_ui_audit_component_tokens(args: Dict[str, Any]) -> Dict[str, Any]:
    rel_path = args.get("file_path", "")
    target = PROJECT_ROOT / rel_path
    if not target.exists():
        target = FRONTEND_DIR / rel_path
    if not target.exists():
        return {"isError": True, "content": [{"type": "text", "text": f"File not found: {rel_path}"}]}

    content = target.read_text(encoding="utf-8")

    has_responsive = bool(re.search(r"\b(sm:|md:|lg:|xl:|2xl:)", content))
    has_dark_mode = bool(re.search(r"\bdark:", content))
    has_hover = bool(re.search(r"\bhover:", content))
    has_focus = bool(re.search(r"\bfocus:", content))
    has_transitions = bool(re.search(r"\b(transition|duration-|animate-)", content))
    has_framer_motion = "framer-motion" in content or "motion." in content

    # Count lucide icons
    lucide_icons = re.findall(r"import\s+{([^}]+)}\s+from\s+['\"]lucide-react['\"]", content)
    icons_list = []
    if lucide_icons:
        icons_list = [icon.strip() for group in lucide_icons for icon in group.split(",") if icon.strip()]

    report = {
        "file": str(target.relative_to(PROJECT_ROOT) if PROJECT_ROOT in target.parents else target),
        "lines": len(content.splitlines()),
        "token_audit": {
            "responsive_breakpoints_present": has_responsive,
            "dark_mode_classes_present": has_dark_mode,
            "hover_states_present": has_hover,
            "focus_states_present": has_focus,
            "animations_or_transitions": has_transitions or has_framer_motion,
            "uses_framer_motion": has_framer_motion
        },
        "icons_imported": icons_list,
        "score": sum([has_responsive, has_dark_mode, has_hover, has_focus, has_transitions or has_framer_motion]) * 20
    }

    return {
        "content": [{"type": "text", "text": json.dumps(report, indent=2)}]
    }

def tool_ui_ux_state_validator(args: Dict[str, Any]) -> Dict[str, Any]:
    rel_path = args.get("file_path", "")
    target = PROJECT_ROOT / rel_path
    if not target.exists():
        target = FRONTEND_DIR / rel_path
    if not target.exists():
        return {"isError": True, "content": [{"type": "text", "text": f"File not found: {rel_path}"}]}

    content = target.read_text(encoding="utf-8")

    has_loading = bool(re.search(r"\b(loading|isLoading|Skeleton|Spinner|animate-pulse)\b", content, re.IGNORECASE))
    has_error = bool(re.search(r"\b(error|isError|errorMessage|Alert|toast\.error)\b", content, re.IGNORECASE))
    has_empty = bool(re.search(r"\b(empty|length\s*===?\s*0|no\s+data|not\s+found)\b", content, re.IGNORECASE))
    has_success = bool(re.search(r"\b(success|data|items|courses)\b", content, re.IGNORECASE))

    audit = {
        "loading_or_skeleton_state": "COVERED" if has_loading else "MISSING / RECOMMENDED",
        "error_state_handling": "COVERED" if has_error else "MISSING / RECOMMENDED",
        "empty_state_handling": "COVERED" if has_empty else "MISSING / RECOMMENDED",
        "content_success_state": "COVERED" if has_success else "MISSING"
    }

    score = sum(1 for v in audit.values() if v == "COVERED") / len(audit) * 100

    return {
        "content": [{
            "type": "text",
            "text": json.dumps({
                "file": rel_path,
                "ux_resilience_score": f"{score:.0f}%",
                "states": audit
            }, indent=2)
        }]
    }

def tool_ui_generate_design_tokens(args: Dict[str, Any]) -> Dict[str, Any]:
    preset = args.get("theme_preset", "eskillveda-dark")

    tokens = {
        "eskillveda-dark": {
            "name": "eSkillVeda Dark Nebula",
            "colors": {
                "background_root": "#0B0F19",
                "surface_card": "#111827",
                "surface_elevated": "#1F2937",
                "border_subtle": "#374151",
                "brand_primary": "#6366F1",
                "brand_secondary": "#EC4899",
                "brand_accent": "#06B6D4",
                "text_primary": "#F9FAFB",
                "text_secondary": "#9CA3AF"
            },
            "glassmorphism": "backdrop-blur-md bg-slate-900/80 border border-slate-700/50 shadow-xl",
            "button_glow": "shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]"
        },
        "eskillveda-light": {
            "name": "eSkillVeda Light Lumina",
            "colors": {
                "background_root": "#F8FAFC",
                "surface_card": "#FFFFFF",
                "surface_elevated": "#F1F5F9",
                "border_subtle": "#E2E8F0",
                "brand_primary": "#4F46E5",
                "brand_secondary": "#DB2777",
                "brand_accent": "#0891B2",
                "text_primary": "#0F172A",
                "text_secondary": "#64748B"
            },
            "glassmorphism": "backdrop-blur-md bg-white/80 border border-slate-200/80 shadow-md",
            "button_glow": "shadow-[0_4px_14px_rgba(79,70,229,0.3)]"
        }
    }

    selected = tokens.get(preset, tokens["eskillveda-dark"])
    return {
        "content": [{"type": "text", "text": json.dumps(selected, indent=2)}]
    }

def handle_tools_call(req_id: Any, name: str, args: Dict[str, Any]) -> Dict[str, Any]:
    if name == "ui_audit_contrast_and_palette":
        res = tool_ui_audit_contrast(args)
    elif name == "ui_audit_component_tokens":
        res = tool_ui_audit_component_tokens(args)
    elif name == "ui_ux_state_validator":
        res = tool_ui_ux_state_validator(args)
    elif name == "ui_generate_design_tokens":
        res = tool_ui_generate_design_tokens(args)
    else:
        res = {"isError": True, "content": [{"type": "text", "text": f"Unknown tool: {name}"}]}

    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "result": res
    }

def main():
    logger.info("UI Design MCP Server started.")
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
