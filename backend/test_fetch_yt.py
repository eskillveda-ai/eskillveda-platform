import requests
import re
import json

def fetch_channel_real_data(handle):
    headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
    # Channel home
    r = requests.get(f"https://www.youtube.com/{handle}", headers=headers)
    subs_match = re.search(r'(\d+(?:\.\d+)?[KM]?\s+subscribers)', r.text, re.I)
    vids_match = re.search(r'(\d+(?:\.\d+)?[KM]?\s+videos)', r.text, re.I)
    subs = subs_match.group(1) if subs_match else "N/A"
    vids_count = vids_match.group(1) if vids_match else "N/A"

    # Videos tab
    r_vids = requests.get(f"https://www.youtube.com/{handle}/videos", headers=headers)
    yt_init = re.search(r'var ytInitialData = ({.*?});</script>', r_vids.text)
    video_list = []
    if yt_init:
        raw_text = yt_init.group(1)
        matches = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', raw_text)
        seen = set()
        for vid in matches:
            if vid not in seen:
                seen.add(vid)
                video_list.append(vid)

    # Shorts tab
    r_shorts = requests.get(f"https://www.youtube.com/{handle}/shorts", headers=headers)
    yt_shorts_init = re.search(r'var ytInitialData = ({.*?});</script>', r_shorts.text)
    shorts_list = []
    if yt_shorts_init:
        raw_text = yt_shorts_init.group(1)
        matches = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', raw_text)
        seen = set()
        for vid in matches:
            if vid not in seen:
                seen.add(vid)
                shorts_list.append(vid)

    return {
        "handle": handle,
        "subscribers": subs,
        "videosCount": vids_count,
        "video_ids": video_list[:10],
        "shorts_ids": shorts_list[:10]
    }

if __name__ == "__main__":
    e_data = fetch_channel_real_data("@Eskillveda")
    print("ESKILLVEDA:", json.dumps(e_data, indent=2))
    w_data = fetch_channel_real_data("@WISH_Academy369")
    print("WISH ACADEMY:", json.dumps(w_data, indent=2))
