"""Full-episode storyboard + contact sheets, extracted from the rendered master.

python tools/cine_boards.py [path-to-video]
Writes studio/out/snow-cine/board/<shot>.png, storyboard.jpg, cine-board-<n>.jpg.
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-cine'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-cine'
FPS = 30

video = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / 'cine-final.mp4'
tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))
segs = tl['segments']
defs = json.loads((EP / 'shotdefs.json').read_text(encoding='utf-8'))['shots']

board = OUT / 'board'
board.mkdir(exist_ok=True)
font = ImageFont.truetype('arial.ttf', 26)
small = ImageFont.truetype('arial.ttf', 18)


# one representative frame per shot (62% through the shot, where cards/poses have settled), accurate per-frame seek
frames = [seg['a'] + int((seg['b'] - seg['a']) * 0.62) for seg in segs]
print('extracting', len(frames), 'frames...', flush=True)
for i, (seg, f) in enumerate(zip(segs, frames)):
    # seek a quarter-frame early so accurate seek lands exactly on frame f
    t = (f - 0.25) / FPS
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.4f}', '-i', str(video), '-frames:v', '1',
                    '-update', '1', str(board / f"{seg['shot']}.png")], check=True)
    if (i + 1) % 20 == 0:
        print(i + 1, end=' ', flush=True)
print('frames written')


def sheet(ids, dst, cols=4, W=640, H=360, labels=None, fs=font):
    rows = (len(ids) + cols - 1) // cols
    im = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
    for i, sid in enumerate(ids):
        p = board / f'{sid}.png'
        if not p.exists():
            continue
        tile = Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
        tdr = ImageDraw.Draw(tile)
        lab = labels[i] if labels else sid
        tw = int(tdr.textlength(lab, font=fs)) + 18
        tdr.rectangle([0, 0, tw, 32], fill=(0, 0, 0))
        tdr.text((8, 3), lab, fill=(255, 220, 80), font=fs)
        im.paste(tile, ((i % cols) * W, (i // cols) * H))
    im.save(dst, quality=90)


shot_ids, labels = [], []
for seg in segs:
    d = defs[seg['shot']]
    shot_ids.append(seg['shot'])
    mode = d['p'].get('mode')
    labels.append(f"{seg['shot']} {seg['a'] / FPS:.1f}-{seg['b'] / FPS:.1f}s {d['scene']}" + (f"/{mode}" if mode else ''))

# the storyboard sheet is large: 103 tiles, 6 columns
sheet(shot_ids, OUT / 'storyboard.jpg', cols=6, W=480, H=270, labels=labels, fs=small)
# contact sheets of 12 tiles for easy inspection
for k in range(0, len(shot_ids), 12):
    sheet(shot_ids[k:k + 12], OUT / f'cine-board-{k // 12 + 1:02d}.jpg', cols=3, W=640, H=360, labels=labels[k:k + 12], fs=small)
print('boards written')
