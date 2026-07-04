import os
import logging
import requests
from app.config import settings

logger = logging.getLogger(__name__)

class PexelsService:
    @staticmethod
    def search_and_download_video(query: str, scene_number: int) -> str:
        """
        Searches Pexels for a vertical (portrait) video matching the query and downloads it.
        Returns:
            The local file path of the downloaded video, or None if download failed or key is missing.
        """
        api_key = settings.PEXELS_API_KEY
        if not api_key:
            logger.info("PEXELS_API_KEY not set. Will fall back to programmatically generated gradient background.")
            return None
            
        url = "https://api.pexels.com/videos/search"
        headers = {
            "Authorization": api_key
        }
        params = {
            "query": query,
            "per_page": 5,
            "orientation": "portrait"  # Native portrait video search!
        }
        
        try:
            logger.info(f"Searching Pexels for '{query}' (orientation=portrait)...")
            response = requests.get(url, headers=headers, params=params, timeout=15)
            
            if response.status_code == 401:
                logger.error("Pexels API key is invalid or unauthorized.")
                return None
            elif response.status_code != 200:
                logger.error(f"Pexels API returned status code {response.status_code}: {response.text}")
                return None
                
            data = response.json()
            videos = data.get("videos", [])
            if not videos:
                logger.warning(f"No vertical videos found on Pexels for query '{query}'")
                return None
                
            # Pick a suitable video file
            download_url = None
            for video in videos:
                # Find MP4 video files
                video_files = video.get("video_files", [])
                for vfile in video_files:
                    # Look for HD/SD vertical MP4 file
                    file_type = vfile.get("file_type", "")
                    width = vfile.get("width", 0)
                    height = vfile.get("height", 0)
                    
                    if "mp4" in file_type.lower() and height > width:
                        # Prefer HD/SD files, avoid ultra-large 4K files for fast processing
                        quality = vfile.get("quality", "")
                        download_url = vfile.get("link")
                        logger.info(f"Selected video ID {video.get('id')} with resolution {width}x{height} (quality: {quality})")
                        break
                if download_url:
                    break
            
            # If no portrait file found, try the first video's first mp4 file
            if not download_url and videos:
                vfiles = videos[0].get("video_files", [])
                for vfile in vfiles:
                    if "mp4" in vfile.get("file_type", "").lower():
                        download_url = vfile.get("link")
                        break
                        
            if not download_url:
                logger.warning("No downloadable MP4 video files found.")
                return None
                
            # Download the video file
            local_path = os.path.join(settings.TEMP_DIR, f"scene_{scene_number}.mp4")
            logger.info(f"Downloading video from: {download_url} to {local_path}...")
            
            with requests.get(download_url, stream=True, timeout=30) as r:
                r.raise_for_status()
                with open(local_path, "wb") as f:
                    for chunk in r.iter_content(chunk_size=8192):
                        if chunk:
                            f.write(chunk)
                            
            logger.info(f"Successfully downloaded scene_{scene_number}.mp4 ({os.path.getsize(local_path)} bytes)")
            return local_path
            
        except Exception as e:
            logger.error(f"Error downloading video from Pexels for query '{query}': {e}", exc_info=True)
            return None
            
    @staticmethod
    def cleanup_file(filepath: str):
        """Helper to delete a temporary file if it exists."""
        if filepath and os.path.exists(filepath):
            try:
                os.remove(filepath)
                logger.info(f"Deleted temp file: {filepath}")
            except Exception as e:
                logger.warning(f"Failed to delete temp file {filepath}: {e}")
