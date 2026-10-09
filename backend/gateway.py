import httpx
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI(
    title="AI LearnBridge API Gateway",
    description="API Gateway routing REST requests to Student Microservice (8001) and Mentor Microservice (8002).",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STUDENT_SERVICE_URL = "http://127.0.0.1:8001"
MENTOR_SERVICE_URL = "http://127.0.0.1:8002"
HIRING_SERVICE_URL = "http://127.0.0.1:8003"
VIDYAI_SERVICE_URL = "http://127.0.0.1:8004"
REEL_SERVICE_URL = "http://127.0.0.1:8005"

client = httpx.AsyncClient(timeout=30.0)

@app.get("/")
def gateway_health():
    return {
        "gateway": "AI LearnBridge REST API Gateway",
        "status": "online",
        "routes": {
            "/api/v1/student/*": STUDENT_SERVICE_URL,
            "/api/v1/mentor/*": MENTOR_SERVICE_URL,
            "/api/v1/hiring_ai_agent/*": HIRING_SERVICE_URL,
            "/api/v1/vidyai/*": VIDYAI_SERVICE_URL,
            "/api/generate-reel/*": REEL_SERVICE_URL
        }
    }

@app.api_route("/api/v1/student/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def route_student_service(path: str, request: Request):
    target_url = f"{STUDENT_SERVICE_URL}/api/v1/student/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Student service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/v1/mentor/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def route_mentor_service(path: str, request: Request):
    target_url = f"{MENTOR_SERVICE_URL}/api/v1/mentor/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Mentor service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/v1/hiring_ai_agent/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
@app.api_route("/hiring_ai_agent/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def route_hiring_service(path: str, request: Request):
    target_url = f"{HIRING_SERVICE_URL}/api/v1/hiring_ai_agent/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Hiring AI Agent service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/interview/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def route_mock_interview_service(path: str, request: Request):
    target_url = f"{HIRING_SERVICE_URL}/api/interview/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Interview service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/v1/vidyai/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])

async def route_vidyai_service(path: str, request: Request):
    target_url = f"{VIDYAI_SERVICE_URL}/api/v1/vidyai/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "VidyAI AI School service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/generate-reel", methods=["GET", "POST", "OPTIONS"])
@app.api_route("/api/generate-reel/{path:path}", methods=["GET", "POST", "OPTIONS"])
async def route_reel_service(request: Request, path: str = ""):
    target_url = f"{REEL_SERVICE_URL}/api/generate-reel/{path}" if path else f"{REEL_SERVICE_URL}/api/generate-reel"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Reel generator service unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/download/{path:path}", methods=["GET", "OPTIONS"])
async def route_reel_download(request: Request, path: str = ""):
    target_url = f"{REEL_SERVICE_URL}/api/download/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "Reel download unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

@app.api_route("/api/youtube/{path:path}", methods=["GET", "POST", "OPTIONS"])
async def route_youtube_service(request: Request, path: str = ""):
    target_url = f"{REEL_SERVICE_URL}/api/youtube/{path}"
    headers = dict(request.headers)
    headers.pop("host", None)
    content = await request.body()
    try:
        req = client.build_request(
            method=request.method,
            url=target_url,
            headers=headers,
            content=content,
            params=request.query_params
        )
        resp = await client.send(req)
        return Response(content=resp.content, status_code=resp.status_code, headers=dict(resp.headers))
    except Exception as e:
        return Response(content=f'{{"error": "YouTube publishing unreachable: {str(e)}"}}', status_code=503, media_type="application/json")

if __name__ == "__main__":
    uvicorn.run("gateway:app", host="0.0.0.0", port=8000, reload=True)
