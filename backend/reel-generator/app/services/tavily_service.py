import logging
import requests
from typing import List, Dict, Any
from app.config import settings

logger = logging.getLogger(__name__)

class TavilyService:
    @staticmethod
    def search_context(query: str, style: str = "", tone: str = "", max_results: int = 4) -> List[Dict[str, Any]]:
        """
        Queries Tavily Search API for real-time web context, architecture details,
        and industry facts to ground Gemini reel generation.
        """
        api_key = settings.TAVILY_API_KEY
        if not api_key:
            logger.warning("[Tavily] TAVILY_API_KEY not configured. Skipping web context retrieval.")
            return []

        # Enhance query based on visual style
        enhanced_query = query
        style_lower = (style or "").lower()
        if "architecture" in style_lower or "diagram" in style_lower:
            enhanced_query = f"{query} architecture diagram system design data flow components"
        elif "real" in style_lower or "photo" in style_lower:
            enhanced_query = f"{query} real world implementation practical case study workflow"
        elif "cartoon" in style_lower or "animation" in style_lower:
            enhanced_query = f"{query} key concepts explained step by step visual breakdown"
        else:
            enhanced_query = f"{query} technical architecture workflow guide 2026"

        try:
            logger.info(f"[Tavily] Searching web context for query: '{enhanced_query}'...")
            payload = {
                "api_key": api_key,
                "query": enhanced_query,
                "max_results": max_results,
                "search_depth": "basic",
                "include_answer": True
            }
            resp = requests.post("https://api.tavily.com/search", json=payload, timeout=12)
            if resp.status_code != 200:
                logger.warning(f"[Tavily] Search returned status {resp.status_code}: {resp.text[:200]}")
                return []

            data = resp.json()
            results = data.get("results", [])
            answer = data.get("answer", "")
            
            clean_results = []
            if answer:
                clean_results.append({
                    "title": "Tavily AI Summary",
                    "content": answer,
                    "url": "https://tavily.com"
                })

            for item in results:
                clean_results.append({
                    "title": item.get("title", ""),
                    "content": item.get("content", ""),
                    "url": item.get("url", "")
                })

            logger.info(f"[Tavily] Retrieved {len(clean_results)} context snippets.")
            return clean_results
        except Exception as e:
            logger.warning(f"[Tavily] Context search failed: {e}. Continuing without web grounding.")
            return []

    @staticmethod
    def format_grounding_text(context_items: List[Dict[str, Any]]) -> str:
        """
        Formats search results into a clean markdown section for Gemini's prompt.
        """
        if not context_items:
            return ""

        formatted_lines = [
            "### REAL-TIME WEB SEARCH INTELLIGENCE (POWERED BY TAVILY):",
            "Use the following factual, real-world information to ground the reel script and visual scene design:"
        ]
        for idx, item in enumerate(context_items[:4], 1):
            title = item.get("title", "Snippet")
            content = item.get("content", "")
            if len(content) > 300:
                content = content[:297] + "..."
            formatted_lines.append(f"{idx}. [{title}]: {content}")

        return "\n".join(formatted_lines)
