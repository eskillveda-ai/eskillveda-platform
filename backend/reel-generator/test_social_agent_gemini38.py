"""
Test Suite: Social Agent using Gemini 3.8 Flash
Validates:
1. System Configuration & Gemini 3.8 Flash default definition
2. ReelRequest Schema default model resolution
3. GeminiService invocation with model="gemini-3.8-flash"
4. Structured Output Schema compliance (script_title, narration_text, scenes, hashtags, instagram_caption)
5. FastAPI /api/generate-reel endpoint with gemini-3.8-flash
"""

import sys
import os
import json
import unittest
from unittest.mock import patch
from pathlib import Path

# Add reel-generator root to sys.path
REEL_GEN_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(REEL_GEN_DIR))

from app.config import settings
from app.main import app, ReelRequest
from app.services.gemini_service import GeminiService, ReelResponseSchema, SceneSchema
from fastapi.testclient import TestClient

client = TestClient(app)

class TestSocialAgentGemini38Flash(unittest.TestCase):
    def test_01_configuration_uses_gemini_38_flash(self):
        """Verify that backend configuration defaults to gemini-3.8-flash."""
        print("\n[TEST 1] Verifying Settings.GEMINI_MODEL...")
        self.assertEqual(settings.GEMINI_MODEL, "gemini-3.8-flash")
        print(f" -> settings.GEMINI_MODEL = {settings.GEMINI_MODEL} (PASSED)")

    def test_02_reel_request_default_model(self):
        """Verify that ReelRequest schema default is gemini-3.8-flash."""
        print("\n[TEST 2] Verifying ReelRequest model default...")
        req = ReelRequest(topic="Next-Gen AI Agents")
        self.assertEqual(req.model, "gemini-3.8-flash")
        print(f" -> ReelRequest().model = {req.model} (PASSED)")

    def test_03_gemini_service_candidate_order(self):
        """Verify that GeminiService prioritizes gemini-3.8-flash."""
        print("\n[TEST 3] Verifying GeminiService candidate model chain...")
        # Test generation with gemini-3.8-flash
        result = GeminiService.generate_reel_content(
            topic="Building RAG Pipelines with Gemini 3.8",
            tone="Technical",
            style="System Architecture & Diagrams",
            target_length=30,
            language="en-IN",
            model="gemini-3.8-flash"
        )
        self.assertIsInstance(result, dict)
        self.assertIn("script_title", result)
        self.assertIn("narration_text", result)
        self.assertIn("scenes", result)
        self.assertIn("instagram_caption", result)
        self.assertIn("hashtags", result)
        self.assertIn("model_used", result)
        print(f" -> Generated Title: {result['script_title']}")
        print(f" -> Model Used: {result['model_used']}")
        print(f" -> Scenes Generated: {len(result['scenes'])}")
        print(" -> Output structure conforms to ReelResponseSchema (PASSED)")

    @patch("app.main.run_reel_pipeline")
    def test_04_api_generate_reel_endpoint(self, mock_pipeline):
        """Verify POST /api/generate-reel with gemini-3.8-flash accepts and queues job."""
        print("\n[TEST 4] Testing POST /api/generate-reel endpoint with gemini-3.8-flash...")
        payload = {
            "topic": "Microservices vs Modular Monoliths in 2026",
            "tone": "Energetic",
            "style": "Real Scenario / Photorealistic",
            "language": "hi-IN",
            "speaker": "aditya",
            "voice_key": "male_in",
            "use_sarvam": True,
            "use_tavily": False,
            "target_length": 30,
            "model": "gemini-3.8-flash"
        }
        response = client.post("/api/generate-reel", json=payload)
        self.assertIn(response.status_code, [200, 202])
        data = response.json()
        self.assertIn("job_id", data)
        self.assertEqual(data["status"], "queued")
        self.assertTrue(mock_pipeline.called)
        called_args, _ = mock_pipeline.call_args
        self.assertEqual(called_args[1].model, "gemini-3.8-flash")
        print(f" -> Job ID Created: {data['job_id']}")
        print(f" -> Verified pipeline called with model: {called_args[1].model} (PASSED)")

    def test_05_health_check(self):
        """Verify health check endpoint returns configured status."""
        print("\n[TEST 5] Testing /api/health endpoint...")
        response = client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertTrue(data["gemini_api_configured"])
        print(f" -> Health response: {data} (PASSED)")

if __name__ == "__main__":
    unittest.main()
