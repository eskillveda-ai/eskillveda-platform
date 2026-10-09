import os
import json
import logging
try:
    import numpy as np
except ImportError:
    np = None

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    Image, ImageDraw, ImageFont = None, None, None

from typing import Any, Tuple, List, Dict
from app.config import settings

logger = logging.getLogger(__name__)

class VideoService:
    @staticmethod
    def generate_gradient_frame(t, width=540, height=960) -> Any:
        """
        Generates a stunning, slow-flowing fluid plasma gradient frame programmatically.
        Rendered at half resolution (540x960) for extreme performance, then scaled up.
        """
        # Grid of coords
        x_coords = np.linspace(0, 1, width)
        y_coords = np.linspace(0, 1, height)
        xv, yv = np.meshgrid(x_coords, y_coords)
        
        # Oscillating wave centers
        cx1 = 0.5 + 0.3 * np.sin(t * 0.5)
        cy1 = 0.5 + 0.3 * np.cos(t * 0.7)
        
        cx2 = 0.5 + 0.3 * np.cos(t * 0.6 + 1.0)
        cy2 = 0.5 + 0.3 * np.sin(t * 0.4 + 2.0)
        
        d1 = np.sqrt((xv - cx1)**2 + (yv - cy1)**2)
        d2 = np.sqrt((xv - cx2)**2 + (yv - cy2)**2)
        
        # Color channels math (Cyberpunk Indigo/Pink/Cyan)
        # Indigo Base
        r = 15 + 65 * np.sin(d1 * 2.5 - t * 0.3)
        # Deep Violet/Pink
        g = 10 + 45 * np.cos(d2 * 3.0 + t * 0.4)
        # Cyber Cyan Glow
        b = 40 + 75 * np.sin((xv + yv) * 1.5 + t * 0.2)
        
        # Map values to 0-255 range
        frame = np.stack([r, g, b], axis=-1)
        frame = np.clip(frame * 2.0, 0, 255).astype(np.uint8)
        return frame

    @staticmethod
    def get_system_font(font_size=64):
        """
        Retrieves a robust bold sans font from the system, falling back safely.
        """
        font_paths = [
            "C:\\Windows\\Fonts\\Impact.ttf",       # Ultra high retention
            "C:\\Windows\\Fonts\\arialbd.ttf",     # Arial Bold
            "C:\\Windows\\Fonts\\segoeuib.ttf",     # Segoe UI Bold
            "C:\\Windows\\Fonts\\Helvetica.ttf",
            "arial.ttf"
        ]
        
        for path in font_paths:
            if os.path.exists(path):
                try:
                    return ImageFont.truetype(path, font_size)
                except Exception as e:
                    logger.warning(f"Could not load font from {path}: {e}")
                    
        return ImageFont.load_default()

    @staticmethod
    def assemble_reel(scenes: list, audio_path: str, words_json_path: str, output_filename: str = "reel_output") -> str:
        """
        Main video orchestrator. Loads media clips, aligns scenes, stitches them together,
        mixes the TTS voiceover audio, burns styled word-by-word subtitles, and renders the vertical video.
        """
        try:
            from moviepy import VideoFileClip, AudioFileClip, VideoClip, concatenate_videoclips
        except ImportError:
            from moviepy.editor import VideoFileClip, AudioFileClip, VideoClip, concatenate_videoclips
        
        # Load audio and determine boundaries
        logger.info(f"Loading voiceover audio: {audio_path}")
        audio_clip = AudioFileClip(audio_path)
        total_audio_duration = audio_clip.duration
        logger.info(f"Voiceover duration: {total_audio_duration} seconds")
        
        # Load word boundaries
        with open(words_json_path, "r", encoding="utf-8") as f:
            all_words = json.load(f)
            
        logger.info(f"Loaded {len(all_words)} word timestamps for subtitles.")
        
        # Process individual scene video segments
        scene_clips = []
        cumulative_duration = 0.0
        
        for idx, scene in enumerate(scenes):
            scene_num = scene.get("scene_number") or (idx + 1)
            # Clip duration matching the narration segment or specified scene length
            # Let's allocate scene duration proportionally to complete the exact audio length,
            # or use the gemini scene duration.
            # Best practice: scale scene durations slightly so they match total audio duration exactly!
            raw_duration = scene.get("duration_seconds", 5.0)
            scene_duration = raw_duration
            
            # Look for Pexels downloaded file
            pexels_file = os.path.join(settings.TEMP_DIR, f"scene_{scene_num}.mp4")
            
            clip = None
            if os.path.exists(pexels_file):
                try:
                    logger.info(f"Loading stock video for Scene {scene_num}: {pexels_file}")
                    raw_clip = VideoFileClip(pexels_file)
                    
                    # 9:16 Crop & Resize matching 1080x1920
                    # Let's do crop to fill
                    w, h = raw_clip.size
                    target_ratio = 1080 / 1920
                    current_ratio = w / h
                    
                    if current_ratio > target_ratio:
                        # Horizontal video: crop sides
                        new_w = int(h * target_ratio)
                        crop_x1 = (w - new_w) // 2
                        cropped = raw_clip.crop(x1=crop_x1, y1=0, x2=crop_x1 + new_w, y2=h)
                    else:
                        # Too vertical (unlikely): crop top/bottom
                        new_h = int(w / target_ratio)
                        crop_y1 = (h - new_h) // 2
                        cropped = raw_clip.crop(x1=0, y1=crop_y1, x2=w, y2=crop_y1 + new_h)
                        
                    resized = cropped.resize(new=(1080, 1920))
                    
                    # Trim or loop to fit scene duration
                    if resized.duration < scene_duration:
                        # If video is shorter than scene, loop it
                        from moviepy.video.fx.all import loop
                        clip = loop(resized, duration=scene_duration)
                    else:
                        clip = resized.subclip(0, scene_duration)
                        
                    logger.info(f"Scene {scene_num} loaded and cropped to 1080x1920.")
                except Exception as e:
                    logger.error(f"Error loading Scene {scene_num} video, falling back to gradient: {e}")
                    clip = None
                    
            if clip is None:
                # Procedural ambient gradient fallback
                logger.info(f"Generating procedural gradient background for Scene {scene_num} (duration: {scene_duration}s)...")
                # Scale up half-res gradient output to full HD 1080x1920 inside the frame generator
                def make_gradient_clip_frame(t):
                    half_res = VideoService.generate_gradient_frame(t, 540, 960)
                    # Simple resize using PIL for high quality
                    img = Image.fromarray(half_res)
                    full_res = img.resize((1080, 1920), Image.Resampling.BILINEAR)
                    return np.array(full_res)
                    
                clip = VideoClip(make_gradient_clip_frame, duration=scene_duration)
                
            scene_clips.append(clip)
            cumulative_duration += scene_duration
            
        # Stitch video clips together
        logger.info("Concatenating scenes...")
        bg_video = concatenate_videoclips(scene_clips, method="compose")
        
        # Sync video duration exactly to audio duration to avoid cutoffs or frozen frames
        if bg_video.duration != total_audio_duration:
            logger.info(f"Adjusting video duration ({bg_video.duration}s) to match audio duration ({total_audio_duration}s)...")
            if hasattr(bg_video, "with_duration"):
                bg_video = bg_video.with_duration(total_audio_duration)
            else:
                bg_video = bg_video.set_duration(total_audio_duration)
            
        # Merge TTS audio track
        if hasattr(bg_video, "with_audio"):
            bg_video = bg_video.with_audio(audio_clip)
        else:
            bg_video = bg_video.set_audio(audio_clip)
        
        # Load subtitle font
        font = VideoService.get_system_font(font_size=68)
        
        # Apply the frame-by-frame subtitle overlays
        def add_subtitles_to_frame(t):
            # Version-agnostic frame extraction!
            frame = bg_video.get_frame(t)
            
            # Find active word
            active_word_idx = -1
            for idx, word_item in enumerate(all_words):
                if word_item["start"] <= t <= word_item["end"]:
                    active_word_idx = idx
                    break
                    
            # If no active word at this microsecond, find the closest upcoming or past word
            if active_word_idx == -1 and all_words:
                if t < all_words[0]["start"]:
                    active_word_idx = 0
                elif t > all_words[-1]["end"]:
                    active_word_idx = len(all_words) - 1
                else:
                    # Find nearest
                    distances = [abs(w["start"] - t) for w in all_words]
                    active_word_idx = distances.index(min(distances))
                    
            if active_word_idx != -1 and all_words:
                # Group words in chunks of 4 for stable displays
                group_size = 4
                group_idx = active_word_idx // group_size
                start_group_idx = group_idx * group_size
                end_group_idx = min(start_group_idx + group_size, len(all_words))
                
                words_in_group = all_words[start_group_idx:end_group_idx]
                active_word_in_group = active_word_idx - start_group_idx
                
                # Render subtitle text on top of frame using Pillow
                img = Image.fromarray(frame)
                draw = ImageDraw.Draw(img)
                
                # Layout calculations for centering
                space_width = font.getbbox(" ")[2] - font.getbbox(" ")[0]
                word_widths = []
                for w in words_in_group:
                    bbox = font.getbbox(w["word"])
                    word_widths.append(bbox[2] - bbox[0])
                    
                total_width = sum(word_widths) + space_width * (len(words_in_group) - 1)
                
                # Center-x position at y=1200 (lower third of the vertical reel)
                current_x = (1080 - total_width) // 2
                y_pos = 1200
                
                for idx, w in enumerate(words_in_group):
                    word_str = w["word"]
                    # Highlight active word in bright yellow, others in white
                    if idx == active_word_in_group:
                        color = (255, 222, 77)  # Electric Yellow
                    else:
                        color = (255, 255, 255) # Pure White
                        
                    # Outer black stroke for perfect visibility on all background styles
                    draw.text(
                        (current_x, y_pos),
                        word_str,
                        fill=color,
                        font=font,
                        stroke_fill=(0, 0, 0),
                        stroke_width=5
                    )
                    current_x += word_widths[idx] + space_width
                    
                frame = np.array(img)
                
            return frame

        # Create final video clip directly using the frame transformer
        logger.info("Applying subtitle burning to final video stream...")
        final_video = VideoClip(add_subtitles_to_frame)
        if hasattr(final_video, "with_duration"):
            final_video = final_video.with_duration(total_audio_duration)
        else:
            final_video = final_video.set_duration(total_audio_duration)
            
        if hasattr(final_video, "with_audio"):
            final_video = final_video.with_audio(audio_clip)
        else:
            final_video = final_video.set_audio(audio_clip)
        
        # Export video file
        output_path = os.path.join(settings.OUTPUT_DIR, f"{output_filename}.mp4")
        logger.info(f"Rendering and exporting vertical video to: {output_path}...")
        
        # Write MP4. Optimize presets for ultra-fast compilation
        final_video.write_videofile(
            output_path,
            fps=24,
            codec="libx264",
            audio_codec="aac",
            temp_audiofile=os.path.join(settings.TEMP_DIR, "temp_render_audio.m4a"),
            remove_temp=True,
            threads=4,
            preset="ultrafast"  # Extremely fast assembly
        )
        
        logger.info(f"Rendering complete! MP4 saved: {output_path}")
        
        # Clean up temporary resources
        audio_clip.close()
        bg_video.close()
        final_video.close()
        
        return output_path
