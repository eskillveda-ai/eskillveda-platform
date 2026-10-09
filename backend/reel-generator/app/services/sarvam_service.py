import os
import re
import json
import base64
import logging
import requests
from typing import Tuple, List, Dict, Any
from app.config import settings

logger = logging.getLogger(__name__)

# Sarvam supported Indian languages mapping
SARVAM_LANGUAGES = {
    "hi-IN": {"name": "Hindi", "default_speaker": "aditya", "script": "Devanagari"},
    "en-IN": {"name": "Indian English", "default_speaker": "aditya", "script": "Latin"},
    "ta-IN": {"name": "Tamil", "default_speaker": "aditya", "script": "Tamil"},
    "te-IN": {"name": "Telugu", "default_speaker": "aditya", "script": "Telugu"},
    "kn-IN": {"name": "Kannada", "default_speaker": "aditya", "script": "Kannada"},
    "ml-IN": {"name": "Malayalam", "default_speaker": "aditya", "script": "Malayalam"},
    "mr-IN": {"name": "Marathi", "default_speaker": "aditya", "script": "Devanagari"},
    "bn-IN": {"name": "Bengali", "default_speaker": "aditya", "script": "Bengali"},
    "gu-IN": {"name": "Gujarati", "default_speaker": "aditya", "script": "Gujarati"},
    "pa-IN": {"name": "Punjabi", "default_speaker": "aditya", "script": "Gurmukhi"},
    "od-IN": {"name": "Odia", "default_speaker": "aditya", "script": "Odia"}
}

# Available Sarvam Bulbul v3 speakers (verified with bulbul:v3 API)
SARVAM_SPEAKERS = {
    "aditya": {"gender": "male", "tone": "authoritative, professional mentor"},
    "priya": {"gender": "female", "tone": "warm, dynamic presenter"},
    "rahul": {"gender": "male", "tone": "energetic, tech presenter"},
    "ritu": {"gender": "female", "tone": "clear, academic instructor"},
    "neha": {"gender": "female", "tone": "expressive presenter"},
    "amit": {"gender": "male", "tone": "deep, narrative tone"},
    "kavya": {"gender": "female", "tone": "clear articulate presenter"},
    "dev": {"gender": "male", "tone": "calm, analytical instructor"}
}

# Speaker aliases for backward compatibility
SPEAKER_ALIASES = {
    "anushka": "priya",
    "abhilash": "rahul",
    "vidya": "ritu",
    "karun": "dev"
}

class SarvamService:
    @staticmethod
    def generate_voiceover(
        text: str,
        language_code: str = "hi-IN",
        speaker: str = "aditya",
        output_filename: str = "voiceover_sarvam"
    ) -> Tuple[str, str, str]:
        """
        Synthesizes text into high-fidelity Indian speech using Sarvam AI Bulbul v3.
        Generates word boundaries for video subtitle synchronization.
        Returns:
            (audio_path, words_json_path, audio_base64)
        """
        api_key = settings.SARVAM_API_KEY
        if not api_key:
            raise ValueError("[Sarvam] SARVAM_API_KEY is not set.")

        # Map speaker aliases if needed
        clean_speaker = speaker.lower().strip() if speaker else "aditya"
        if clean_speaker in SPEAKER_ALIASES:
            clean_speaker = SPEAKER_ALIASES[clean_speaker]

        # Validate language and speaker
        target_lang = language_code if language_code in SARVAM_LANGUAGES else "hi-IN"
        target_speaker = clean_speaker if clean_speaker in SARVAM_SPEAKERS else "aditya"

        # Save to OUTPUT_DIR so it is immediately accessible via /api/download/{filename}.wav
        os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
        audio_path = os.path.join(settings.OUTPUT_DIR, f"{output_filename}.wav")
        words_path = os.path.join(settings.OUTPUT_DIR, f"{output_filename}_words.json")

        logger.info(f"[Sarvam] Requesting Indian TTS (Language: {target_lang}, Speaker: {target_speaker}, Model: bulbul:v3)...")

        payload = {
            "inputs": [text[:990]],  # Sarvam character input limit
            "target_language_code": target_lang,
            "speaker": target_speaker,
            "pitch": 0,
            "pace": 1.05,
            "loudness": 1.5,
            "speech_sample_rate": 22050,
            "enable_preprocessing": True,
            "model": "bulbul:v3"
        }

        headers = {
            "api-subscription-key": api_key,
            "Content-Type": "application/json"
        }

        resp = requests.post("https://api.sarvam.ai/text-to-speech", json=payload, headers=headers, timeout=25)
        if resp.status_code != 200:
            raise Exception(f"[Sarvam] API returned {resp.status_code}: {resp.text}")

        data = resp.json()
        audios = data.get("audios", [])
        if not audios:
            raise Exception("[Sarvam] API returned empty audio data.")

        audio_b64 = audios[0]
        # Decode base64 audio and save
        audio_bytes = base64.b64decode(audio_b64)
        with open(audio_path, "wb") as f:
            f.write(audio_bytes)

        logger.info(f"[Sarvam] Audio generated successfully ({len(audio_bytes)} bytes) at {audio_path}")

        # Compute audio duration and distribute word timestamps for subtitles
        words_data = SarvamService._compute_word_boundaries(text, audio_path)
        with open(words_path, "w", encoding="utf-8") as f:
            json.dump(words_data, f, indent=2, ensure_ascii=False)

        return audio_path, words_path, audio_b64

    @staticmethod
    def _compute_word_boundaries(text: str, audio_path: str) -> List[Dict[str, Any]]:
        """
        Calculates proportional word-by-word boundaries based on audio duration,
        handling punctuation pauses for subtitle synchronization.
        """
        # Determine actual audio duration
        duration = 10.0  # fallback
        try:
            import wave
            with wave.open(audio_path, 'r') as wf:
                frames = wf.getnframes()
                rate = wf.getframerate()
                duration = frames / float(rate)
        except Exception as e:
            try:
                from moviepy.editor import AudioFileClip
                clip = AudioFileClip(audio_path)
                duration = clip.duration
                clip.close()
            except Exception:
                # Default estimate based on word count
                pass

        # Split words while preserving token identity
        raw_words = text.split()
        if not raw_words:
            return []

        # Weigh words by character count and punctuation
        weights = []
        for w in raw_words:
            weight = max(1.0, float(len(w)))
            if w.endswith((".", "!", "?", "।")):
                weight += 2.5  # Sentence pause
            elif w.endswith((",", ";", ":")):
                weight += 1.2  # Clause pause
            weights.append(weight)

        total_weight = sum(weights) or 1.0
        current_time = 0.0
        words_list = []

        for idx, word in enumerate(raw_words):
            word_dur = (weights[idx] / total_weight) * duration
            start_sec = current_time
            end_sec = current_time + word_dur
            clean_word = re.sub(r'[^\w\s]', '', word)

            words_list.append({
                "word": word,
                "clean_word": clean_word or word,
                "start": round(start_sec, 3),
                "end": round(end_sec, 3),
                "duration": round(word_dur, 3)
            })
            current_time = end_sec

        return words_list
