"""Pilot storyboard + per-act contact sheets, extracted from the rendered pilot.

python tools/pilot_boards.py [path-to-video]
Writes studio/out/snow-pilot/board/<shot>.png, storyboard.jpg, pilot-board-<n>.jpg.
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-pilot'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-pilot'
FPS = 30

video = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / 'pilot-final.mp4'
tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))
segs = tl['segments']

board = OUT / 'board'
board.mkdir(exist_ok=True)
font = ImageFont.truetype('arial.ttf', 26)
small = ImageFont.truetype('arial.ttf', 20)


def grab(frame, dst):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', f'select=eq(n\\,{frame})', '-vframes', '1',
                          '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    dst.write_bytes(raw)


# one representative frame per shot (62% through the held beat, where cards/poses have settled)
for seg in segs:
    f = seg['a'] + int((seg['b'] - seg['a']) * 0.62)
    dst = board / f"{seg['shot']}.png"
    grab(f, dst)
    print(seg['shot'], f, end='  ')
print()


def sheet(ids, dst, cols=4, W=640, H=360, labels=None):
    rows = (len(ids) + cols - 1) // cols
    im = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
    dr = ImageDraw.Draw(im)
    for i, sid in enumerate(ids):
        p = board / f'{sid}.png'
        if not p.exists():
            continue
        tile = Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
        tdr = ImageDraw.Draw(tile)
        lab = labels[i] if labels else sid
        tw = int(tdr.textlength(lab, font=font)) + 18
        tdr.rectangle([0, 0, tw, 34], fill=(0, 0, 0))
        tdr.text((8, 4), lab, fill=(255, 220, 80), font=font)
        im.paste(tile, ((i % cols) * W, (i // cols) * H))
    im.save(dst, quality=90)


shot_ids = []
labels = []
for seg in segs:
    d = seg['b'] - seg['a']
    shot_ids.append(seg['shot'])
    labels.append(f"{seg['shot']} {seg['a']/FPS:.1f}-{seg['b']/FPS:.1f}s")

sheet(shot_ids, OUT / 'storyboard.jpg', cols=4, W=640, H=360, labels=labels)
for k in range(0, len(shot_ids), 8):
    sheet(shot_ids[k:k + 8], OUT / f'pilot-board-{k // 8 + 1}.jpg', cols=2, W=960, H=540, labels=labels[k:k + 8])
print('boards written')
