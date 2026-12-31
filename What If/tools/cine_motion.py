"""Motion check for the full cinematic episode: one contact sheet per shot, frames sampled every N frames.

python tools/cine_motion.py [S8 S14 ...] [--video out/snow-cine/cine-final.mp4] [--step 8]

Uses accurate per-frame seeks (the built-in motiongrid.py decodes from frame 0 for every grab, which is far too
slow for a 638 s film). Writes studio/out/snow-cine/motion/<shot>.jpg
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-cine'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-cine'
FPS = 30

args = sys.argv[1:]
def opt(name, default=None):
    return args[args.index(name) + 1] if name in args else default
video = Path(opt('--video', str(OUT / 'cine-final.mp4')))
step = int(opt('--step', 8))
skip = {opt('--video'), opt('--step')}
want = [a for a in args if not a.startswith('--') and a not in skip]

tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))
motion = OUT / 'motion'
motion.mkdir(exist_ok=True)
try:
    font = ImageFont.truetype('arial.ttf', 22)
except OSError:
    font = ImageFont.load_default()

W, H, cols = 480, 270, 6
for s in tl['shots']:
    if want and s['id'] not in want:
        continue
    frames = []
    for g in tl['segments']:
        if g['shot'] == s['id']:
            frames += list(range(g['a'] + 2, g['b'], step))
    if not frames:
        continue
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
    for i, f in enumerate(frames):
        t = (f - 0.25) / FPS
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.4f}', '-i', str(video), '-frames:v', '1',
                              '-vf', f'scale={W}:{H}', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                             capture_output=True, check=True).stdout
        tmp = motion / '_f.png'
        tmp.write_bytes(raw)
        im = Image.open(tmp).convert('RGB')
        dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, 84, 28], fill=(0, 0, 0))
        dr.text((5, 2), f'{f} {(f - frames[0]) / FPS:.1f}s', fill=(255, 255, 0), font=font)
        sheet.paste(im, ((i % cols) * W, (i // cols) * H))
    p = motion / f"{s['id']}.jpg"
    sheet.save(p, quality=85)
    print(p)
(motion / '_f.png').unlink(missing_ok=True)
