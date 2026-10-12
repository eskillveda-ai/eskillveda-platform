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
    def _crop_clip(clip, x1, y1, x2, y2):
        """Version-agnostic video crop supporting both MoviePy 1.x and 2.x."""
        if hasattr(clip, "cropped"):
            return clip.cropped(x1=x1, y1=y1, x2=x2, y2=y2)
        elif hasattr(clip, "crop"):
            return clip.crop(x1=x1, y1=y1, x2=x2, y2=y2)
        else:
            try:
                from moviepy.video.fx.Crop import Crop
                return clip.with_effects([Crop(x1=x1, y1=y1, x2=x2, y2=y2)])
            except Exception as e:
                logger.error(f"Error cropping clip: {e}")
                return clip

    @staticmethod
    def _resize_clip(clip, width, height):
        """Version-agnostic video resize supporting both MoviePy 1.x and 2.x."""
        if hasattr(clip, "resized"):
            return clip.resized(new_size=(width, height))
        elif hasattr(clip, "resize"):
            return clip.resize(new=(width, height))
        else:
            try:
                from moviepy.video.fx.Resize import Resize
                return clip.with_effects([Resize(new_size=(width, height))])
            except Exception as e:
                logger.error(f"Error resizing clip: {e}")
                return clip

    @staticmethod
    def _subclip(clip, start, end):
        """Version-agnostic video subclip supporting both MoviePy 1.x and 2.x."""
        if hasattr(clip, "subclipped"):
            return clip.subclipped(start, end)
        elif hasattr(clip, "subclip"):
            return clip.subclip(start, end)
        return clip

    @staticmethod
    def _loop_clip(clip, duration):
        """Version-agnostic video loop supporting both MoviePy 1.x and 2.x."""
        if hasattr(clip, "with_effects"):
            try:
                from moviepy.video.fx.Loop import Loop
                return clip.with_effects([Loop(duration=duration)])
            except ImportError:
                try:
                    import moviepy.video.fx as vfx
                    return clip.with_effects([vfx.Loop(duration=duration)])
                except Exception as e:
                    logger.warning(f"Failed applying Loop effect: {e}")
        try:
            from moviepy.video.fx.all import loop
            return loop(clip, duration=duration)
        except (ImportError, ModuleNotFoundError):
            try:
                from moviepy.video.fx import loop
                return loop(clip, duration=duration)
            except Exception as e:
                logger.warning(f"Failed looping clip: {e}")
        return clip

    @staticmethod
    def _set_clip_duration(clip, duration):
        """Version-agnostic clip duration setter."""
        if hasattr(clip, "with_duration"):
            return clip.with_duration(duration)
        elif hasattr(clip, "set_duration"):
            return clip.set_duration(duration)
        clip.duration = duration
        return clip

    @staticmethod
    def _set_clip_audio(clip, audio_clip):
        """Version-agnostic clip audio setter."""
        if hasattr(clip, "with_audio"):
            return clip.with_audio(audio_clip)
        elif hasattr(clip, "set_audio"):
            return clip.set_audio(audio_clip)
        clip.audio = audio_clip
        return clip

    @staticmethod
    def assemble_reel(scenes: list, audio_path: str, words_json_path: str, output_filename: str = "reel_output") -> str:
        """
        Main video orchestrator. Loads media clips, aligns scenes, stitches them together,
        mixes the TTS voiceover audio, burns styled word-by-word subtitles, and renders the vertical video.
        """
        try:
            from moviepy import VideoFileClip, AudioFileClip, VideoClip, concatenate_videoclips
        except (ImportError, ModuleNotFoundError):
            try:
                from moviepy.editor import VideoFileClip, AudioFileClip, VideoClip, concatenate_videoclips
            except (ImportError, ModuleNotFoundError) as err:
                raise RuntimeError("MoviePy is not installed or available in this environment.") from err
        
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
                    w, h = raw_clip.size
                    target_ratio = 1080 / 1920
                    current_ratio = w / h
                    
                    if current_ratio > target_ratio:
                        # Horizontal video: crop sides
                        new_w = int(h * target_ratio)
                        crop_x1 = (w - new_w) // 2
                        cropped = VideoService._crop_clip(raw_clip, x1=crop_x1, y1=0, x2=crop_x1 + new_w, y2=h)
                    else:
                        # Too vertical: crop top/bottom
                        new_h = int(w / target_ratio)
                        crop_y1 = (h - new_h) // 2
                        cropped = VideoService._crop_clip(raw_clip, x1=0, y1=crop_y1, x2=w, y2=crop_y1 + new_h)
                        
                    resized = VideoService._resize_clip(cropped, 1080, 1920)
                    
                    # Trim or loop to fit scene duration
                    if resized.duration < scene_duration:
                        clip = VideoService._loop_clip(resized, duration=scene_duration)
                    else:
                        clip = VideoService._subclip(resized, 0, scene_duration)
                        
                    logger.info(f"Scene {scene_num} loaded and cropped to 1080x1920.")
                except Exception as e:
                    logger.error(f"Error loading Scene {scene_num} video, falling back to gradient: {e}")
                    clip = None
                    
            if clip is None:
                # Procedural ambient gradient fallback
                logger.info(f"Generating procedural gradient background for Scene {scene_num} (duration: {scene_duration}s)...")
                def make_gradient_clip_frame(t):
                    half_res = VideoService.generate_gradient_frame(t, 540, 960)
                    img = Image.fromarray(half_res)
                    full_res = img.resize((1080, 1920), Image.Resampling.BILINEAR)
                    return np.array(full_res)
                    
                clip = VideoClip(make_gradient_clip_frame)
                clip = VideoService._set_clip_duration(clip, scene_duration)
                
            scene_clips.append(clip)
            cumulative_duration += scene_duration
            
        # Stitch video clips together
        logger.info("Concatenating scenes...")
        bg_video = concatenate_videoclips(scene_clips, method="compose")
        
        # Sync video duration exactly to audio duration to avoid cutoffs or frozen frames
        if bg_video.duration != total_audio_duration:
            logger.info(f"Adjusting video duration ({bg_video.duration}s) to match audio duration ({total_audio_duration}s)...")
            bg_video = VideoService._set_clip_duration(bg_video, total_audio_duration)
            
        # Merge TTS audio track
        bg_video = VideoService._set_clip_audio(bg_video, audio_clip)
        
        # Load subtitle font
        # Fast, high-fidelity compilation using imageio_ffmpeg and high-res scene visuals
        output_path = os.path.join(settings.OUTPUT_DIR, f"{output_filename}.mp4")
        logger.info(f"Rendering and exporting vertical video directly to: {output_path}...")

        try:
            import imageio_ffmpeg
            ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

            # Render styled high-contrast 9:16 vertical cards for each scene (1080x1920)
            font_title = VideoService.get_system_font(font_size=60)
            font_sub = VideoService.get_system_font(font_size=42)
            font_badge = VideoService.get_system_font(font_size=32)

            palette = [
                ((15, 23, 42), (59, 130, 246)),   # Slate to Electric Blue
                ((17, 24, 39), (239, 68, 68)),   # Dark to Crimson
                ((10, 25, 47), (16, 185, 129)),  # Navy to Emerald
                ((24, 15, 36), (168, 85, 247)),  # Violet to Purple
                ((30, 27, 24), (245, 158, 11))   # Dark to Amber
            ]

            temp_scene_assets = []
            for idx, sc in enumerate(scenes):
                bg_color, accent_color = palette[idx % len(palette)]
                scene_num = sc.get("scene_number") or (idx + 1)
                duration = float(sc.get("duration_seconds", 5.0))
                title = sc.get("title", f"Scene {scene_num}")
                narration = sc.get("narration") or sc.get("visual") or ""

                img = Image.new("RGB", (1080, 1920), color=bg_color)
                draw = ImageDraw.Draw(img)

                # Draw top branding banner
                draw.rectangle([(60, 120), (1020, 220)], fill=(0, 0, 0, 160), outline=accent_color, width=3)
                draw.text((100, 145), f"eSkillVeda AI Reel Studio • Scene {scene_num}", fill=accent_color, font=font_badge)

                # Draw center focal card
                draw.rectangle([(60, 480), (1020, 1500)], fill=(20, 30, 50), outline=(255, 255, 255, 40), width=2)

                # Scene Title
                draw.text((100, 560), title[:45], fill=(255, 222, 77), font=font_title)

                # Narration Subtitles (word-wrapped)
                import textwrap
                wrapped = textwrap.wrap(narration, width=32)
                y_offset = 720
                for line in wrapped[:10]:
                    draw.text((100, y_offset), line, fill=(255, 255, 255), font=font_sub)
                    y_offset += 65

                # Bottom CTA Banner
                draw.rectangle([(60, 1650), (1020, 1780)], fill=accent_color)
                draw.text((160, 1690), "Follow @Eskillveda & @WISH_Academy369", fill=(255, 255, 255), font=font_sub)

                scene_img_path = os.path.join(settings.TEMP_DIR, f"{output_filename}_scene_{idx}.png")
                img.save(scene_img_path)
                temp_scene_assets.append((scene_img_path, duration))

            # Write ffmpeg concat file
            concat_path = os.path.join(settings.TEMP_DIR, f"{output_filename}_concat.txt")
            with open(concat_path, "w", encoding="utf-8") as f:
                for img_p, dur in temp_scene_assets:
                    clean_p = os.path.abspath(img_p).replace('\\', '/')
                    f.write(f"file '{clean_p}'\nduration {dur}\n")
                # Repeat last entry for ffmpeg concat requirement
                last_clean_p = os.path.abspath(temp_scene_assets[-1][0]).replace('\\', '/')
                f.write(f"file '{last_clean_p}'\n")

            # Execute ultrafast ffmpeg encode with exact audio muxing
            cmd = [
                ffmpeg_exe, "-y",
                "-f", "concat", "-safe", "0", "-i", concat_path,
                "-i", audio_path,
                "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k",
                "-t", str(total_audio_duration),
                output_path
            ]

            import subprocess
            logger.info("Executing ultra-fast ffmpeg audio-video mux...")
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode != 0:
                logger.warning(f"FFmpeg returned code {res.returncode}: {res.stderr[-300:]}")
                raise RuntimeError(f"FFmpeg encode error: {res.stderr[-200:]}")

            logger.info(f"Rendering complete! MP4 saved: {output_path} (size: {os.path.getsize(output_path)} bytes)")
            return output_path

        except Exception as fast_err:
            logger.warning(f"Fast ffmpeg pipeline encountered error ({fast_err}), falling back to direct background video mux...")
            bg_video.write_videofile(
                output_path,
                fps=24,
                codec="libx264",
                audio_codec="aac",
                preset="ultrafast"
            )
            return output_path
