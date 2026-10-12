import imageio_ffmpeg
import subprocess
import os
import time
from PIL import Image, ImageDraw, ImageFont

ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
scenes = [
    {'title': '1: The Hook', 'text': 'Master Vector DBs & RAG with eSkillVeda', 'duration': 6.0},
    {'title': '2: Chunking', 'text': '512 Token Chunks & Neural Embeddings', 'duration': 8.0},
    {'title': '3: Hybrid Retrieval', 'text': 'BM25 + Cosine Similarity', 'duration': 8.0},
    {'title': '4: Call to Action', 'text': 'Subscribe to @Eskillveda Official Channel', 'duration': 8.0}
]

os.makedirs('backend/reel-generator/temp', exist_ok=True)
os.makedirs('backend/reel-generator/outputs', exist_ok=True)

# Generate temporary scene images
temp_imgs = []
font = ImageFont.load_default()
for idx, sc in enumerate(scenes):
    img = Image.new('RGB', (1080, 1920), color=(15 + idx*15, 23 + idx*10, 42 + idx*10))
    d = ImageDraw.Draw(img)
    d.text((100, 400), f"SCENE: {sc['title']}", fill=(255, 222, 77))
    d.text((100, 1200), sc['text'], fill=(255, 255, 255))
    path = f"backend/reel-generator/temp/scene_{idx}.png"
    img.save(path)
    temp_imgs.append((path, sc['duration']))

concat_txt = 'backend/reel-generator/temp/concat.txt'
with open(concat_txt, 'w', encoding='utf-8') as f:
    for p, dur in temp_imgs:
        abs_p = os.path.abspath(p).replace('\\', '/')
        f.write(f"file '{abs_p}'\nduration {dur}\n")
    last_p = os.path.abspath(temp_imgs[-1][0]).replace('\\', '/')
    f.write(f"file '{last_p}'\n")

out_mp4 = 'backend/reel-generator/outputs/test_scenes_fast.mp4'
t0 = time.time()
cmd = [
    ffmpeg, '-y',
    '-f', 'concat', '-safe', '0', '-i', concat_txt,
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-t', '30',
    out_mp4
]
res = subprocess.run(cmd, capture_output=True, text=True)
t1 = time.time()
print('Time taken:', round(t1 - t0, 2), 's. Returncode:', res.returncode, 'Size:', os.path.getsize(out_mp4))
