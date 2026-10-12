import time
import requests

def test_reel_pipeline():
    url = "http://127.0.0.1:8005/api/generate-reel"
    payload = {
        "topic": "Mastering Vector DBs & RAG in 2026",
        "tone": "Professional Indian Mentor",
        "style": "Real Scenario / Photorealistic",
        "voice_key": "male_in",
        "language": "en-IN",
        "speaker": "aditya",
        "use_sarvam": True,
        "use_tavily": False,
        "target_length": 30,
        "model": "gemini-3.8-flash"
    }

    print(f"Triggering reel generation on {url} with Gemini 3.8 Flash...")
    res = requests.post(url, json=payload, timeout=10)
    print("Response status:", res.status_code)
    data = res.json()
    job_id = data.get("job_id")
    print(f"Job started: {job_id}")
    assert job_id, "No job_id returned"

    # Poll status
    status_url = f"http://127.0.0.1:8005/api/generate-reel/status/{job_id}"
    for i in range(40):
        time.sleep(2)
        s_res = requests.get(status_url, timeout=5)
        s_data = s_res.json()
        status = s_data.get("status")
        msg = s_data.get("message")
        step = s_data.get("current_step")
        print(f"[{i*2}s] Step {step}/5 - Status: {status} - {msg}")
        if status == "completed":
            print("\nSUCCESS! Reel Generation Completed!")
            result = s_data.get("result", {})
            print("Video URL:", result.get("video_url"))
            print("Title:", result.get("title"))
            print("Narration:", result.get("narration_text")[:80] + "...")
            print("Scenes:", len(result.get("scenes", [])))
            # Check video URL accessibility
            video_url = result.get("video_url")
            v_res = requests.head(video_url, timeout=5)
            print("Video download HTTP status:", v_res.status_code, "Content-Type:", v_res.headers.get("content-type"), "Content-Length:", v_res.headers.get("content-length"))
            return True
        elif status == "failed":
            print("FAILED:", s_data.get("error"))
            return False

    print("Timed out waiting for completion")
    return False

if __name__ == "__main__":
    test_reel_pipeline()
