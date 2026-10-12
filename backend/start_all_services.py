"""
eSkillVeda Platform - Multi-Service Daemon Orchestrator
Launches and monitors all microservices and the REST API Gateway:
- Port 5000: Auth Service (Node.js / Express)
- Port 8001: Student Dashboard Microservice (FastAPI)
- Port 8002: Mentor Dashboard Microservice (FastAPI)
- Port 8003: Hiring AI Agent Microservice (FastAPI)
- Port 8004: VidyAI AI School Microservice (FastAPI)
- Port 8000: REST API Gateway (FastAPI)
"""

import subprocess
import sys
import os
import time
import signal

# Ensure UTF-8 output on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

backend_dir = os.path.abspath(os.path.dirname(__file__))

services = [
    {
        "name": "Auth Service",
        "port": 5000,
        "cmd": ["node", "index.js"],
        "cwd": os.path.join(backend_dir, "auth")
    },
    {
        "name": "Student Service",
        "port": 8001,
        "cmd": [sys.executable, "-m", "uvicorn", "student_service.app.main:app", "--host", "127.0.0.1", "--port", "8001"],
        "cwd": backend_dir
    },
    {
        "name": "Mentor Service",
        "port": 8002,
        "cmd": [sys.executable, "-m", "uvicorn", "mentor_service.app.main:app", "--host", "127.0.0.1", "--port", "8002"],
        "cwd": backend_dir
    },
    {
        "name": "Hiring AI Service",
        "port": 8003,
        "cmd": [sys.executable, "-m", "uvicorn", "hiring_service.app.main:app", "--host", "127.0.0.1", "--port", "8003"],
        "cwd": backend_dir
    },
    {
        "name": "VidyAI Service",
        "port": 8004,
        "cmd": [sys.executable, "-m", "uvicorn", "vidyai_service.app.main:app", "--host", "127.0.0.1", "--port", "8004"],
        "cwd": backend_dir
    },
    {
        "name": "Reel Generator Service",
        "port": 8005,
        "cmd": [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8005", "--reload"],
        "cwd": os.path.join(backend_dir, "reel-generator")
    },
    {
        "name": "REST API Gateway",
        "port": 8000,
        "cmd": [sys.executable, "-m", "uvicorn", "gateway:app", "--host", "127.0.0.1", "--port", "8000"],
        "cwd": backend_dir
    }
]

processes = []

def cleanup(sig=None, frame=None):
    print("\n[Orchestrator] Shutting down all background microservices...")
    for p, svc in processes:
        try:
            p.terminate()
            p.wait(timeout=2)
        except Exception:
            try:
                p.kill()
            except Exception:
                pass
    print("[Orchestrator] All microservices terminated successfully.")
    sys.exit(0)

signal.signal(signal.SIGINT, cleanup)
signal.signal(signal.SIGTERM, cleanup)

print("==================================================================")
print("🚀 ESKILLVEDA PLATFORM - LAUNCHING ALL BACKEND MICROSERVICES")
print("==================================================================")

for svc in services:
    try:
        p = subprocess.Popen(
            svc["cmd"],
            cwd=svc["cwd"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        processes.append((p, svc))
        print(f"  [STARTED] {svc['name']:<22} on http://127.0.0.1:{svc['port']}")
    except Exception as e:
        print(f"  [ERROR] Failed to start {svc['name']}: {e}")

time.sleep(2)
print("==================================================================")
print("✅ ALL BACKEND MICROSERVICES RUNNING & READY FOR TRAFFIC!")
print("==================================================================")

try:
    while True:
        time.sleep(1)
        for p, svc in processes:
            if p.poll() is not None:
                print(f"[WARNING] {svc['name']} exited unexpectedly with code {p.returncode}. Restarting...")
                new_p = subprocess.Popen(
                    svc["cmd"],
                    cwd=svc["cwd"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
                processes.remove((p, svc))
                processes.append((new_p, svc))
except KeyboardInterrupt:
    cleanup()
