import os
import json
import asyncio
import logging
from app.config import settings

try:
    import edge_tts
except ImportError:
    edge_tts = None

logger = logging.getLogger(__name__)

# List of highly engaging and realistic voice choices
VOICE_MAPPING = {
    "male_us": "en-US-GuyNeural",
    "female_us": "en-US-AriaNeural",
    "male_gb": "en-GB-RyanNeural",
    "female_gb": "en-GB-SoniaNeural",
    "male_deep": "en-US-ChristopherNeural",
    "female_expressive": "en-US-JennyNeural",
    "male_in": "en-IN-PrabhatNeural",
    "female_in": "en-IN-NeerjaNeural",
    "hindi_male_in": "hi-IN-MadhurNeural",
    "hindi_female_in": "hi-IN-SwararaNeural"
}

class TTSService:
    @staticmethod
    def generate_voiceover(text: str, voice_key: str = "male_us", output_filename: str = "voiceover") -> tuple:
        """
        Synthesizes the text into an MP3 voiceover file and records word-by-word timestamps.
        Runs asynchronously under the hood but wraps in a synchronous method.
        Returns:
            (audio_path, words_json_path)
        """
        voice = VOICE_MAPPING.get(voice_key, "en-US-GuyNeural")
        
        audio_path = os.path.join(settings.TEMP_DIR, f"{output_filename}.mp3")
        words_path = os.path.join(settings.TEMP_DIR, f"{output_filename}_words.json")
        
        # Run async function safely whether an event loop is running or not
        try:
            loop = asyncio.get_running_loop()
        except RuntimeError:
            loop = None

        if loop and loop.is_running():
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
                pool.submit(asyncio.run, TTSService._async_generate_speech(text, voice, audio_path, words_path)).result()
        else:
            asyncio.run(TTSService._async_generate_speech(text, voice, audio_path, words_path))
        
        return audio_path, words_path

    @staticmethod
    async def _async_generate_speech(text: str, voice: str, audio_path: str, words_path: str):
        if not edge_tts:
            raise ImportError("edge_tts package is not installed. Please run: pip install edge-tts")
        
        logger.info(f"Generating TTS using voice '{voice}'...")
        communicate = edge_tts.Communicate(text, voice, boundary="WordBoundary")
        words = []
        
        with open(audio_path, "wb") as f:
            async for chunk in communicate.stream():
                chunk_type = chunk.get("type")
                if chunk_type == "audio":
                    f.write(chunk["data"])
                elif chunk_type == "WordBoundary" or chunk_type == "metadata":
                    # Parse WordBoundary metadata
                    is_word_boundary = False
                    word_text = ""
                    offset = 0
                    duration = 0
                    
                    if chunk_type == "WordBoundary":
                        is_word_boundary = True
                        word_text = chunk.get("text") or ""
                        offset = chunk.get("offset") or 0
                        duration = chunk.get("duration") or 0
                    else:
                        data = chunk.get("data")
                        if not data:
                            continue
                            
                        # Dictionary structure
                        if isinstance(data, dict):
                            data_type = data.get("type") or data.get("Type")
                            if data_type == "WordBoundary":
                                is_word_boundary = True
                                word_text = data.get("text") or data.get("Text") or ""
                                offset = data.get("offset") or data.get("AudioOffset") or 0
                                duration = data.get("duration") or data.get("Duration") or 0
                        # Object structure (reflection)
                        else:
                            data_type = getattr(data, "type", None) or type(data).__name__
                            if "WordBoundary" in data_type or getattr(data, "text", None) is not None:
                                is_word_boundary = True
                                word_text = getattr(data, "text", "")
                                offset = getattr(data, "offset", 0)
                                duration = getattr(data, "duration", 0)
                            
                    if is_word_boundary and word_text:
                        # edge-tts offset and duration are typically in 100-nanosecond units (ticks)
                        # 1 tick = 10^-7 seconds
                        start_sec = offset / 10000000.0
                        dur_sec = duration / 10000000.0
                        end_sec = start_sec + dur_sec
                        
                        # Clean up punctuation from word text for subtitling matches
                        clean_word = word_text.strip(".,!?;:\"()[]{}")
                        
                        words.append({
                            "word": word_text,
                            "clean_word": clean_word,
                            "start": round(start_sec, 3),
                            "end": round(end_sec, 3),
                            "duration": round(dur_sec, 3)
                        })
                        
        # Save words mapping to JSON
        logger.info(f"TTS generated successfully. Saved {len(words)} word boundaries.")
        with open(words_path, "w", encoding="utf-8") as f:
            json.dump(words, f, indent=2, ensure_ascii=False)
            
        return audio_path, words_path
