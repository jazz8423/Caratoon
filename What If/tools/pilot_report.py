"""Pilot QA: measure the final pilot master, build the storyboard sheet and write report/costs/credits.

python tools/pilot_report.py [path-to-final.mp4]
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-pilot'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-pilot'
FPS = 30

video = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / 'pilot-final.mp4'
tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))
total = tl['total']

# ---- measure loudness / true peak -------------------------------------------------------------
def measure(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-map', '0:a:0',
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    tail = r.stderr[-3000:]
    I = float(re.findall(r'I:\s+(-?[\d.]+)\s+LUFS', tail)[-1])
    TP = float(re.findall(r'Peak:\s+(-?[\d.]+)\s+dBFS', tail)[-1])
    return I, TP

def probe(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,width,height,r_frame_rate',
                        '-of', 'json', str(path)], capture_output=True, text=True)
    return json.loads(r.stdout)

info = probe(video)
lufs, tp = measure(video)
dur = float(info['format']['duration'])
v = [s for s in info['streams'] if s.get('width')][0]
a = [s for s in info['streams'] if s.get('codec_name') == 'aac']

report = {
    'episode': 'SnowPilot',
    'status': 'pilot preview cut (not the full episode)',
    'file': str(video),
    'seconds': round(dur, 2),
    'resolution': f"{v['width']}x{v['height']}",
    'fps': FPS,
    'video_codec': v['codec_name'],
    'audio_codec': 'aac' if a else None,
    'lufs': round(lufs, 1),
    'true_peak_dbtp': round(tp, 2),
    'shots': len(tl['shots']),
    'segments': len(tl['segments']),
    'acts': ['A: the drive + the gift (0.00-15.38 s source)', 'B: buried + snow acoustics (264.80-285.40 s source)',
             'C: mirror signal (570.60-589.50 s source; voice stem trimmed at 589.40 s so the next phrase is not clipped)',
             'D: rescue (616.18-637.30 s source)'],
    'elevenlabs_credits': 0,
    'cost_lines': [
        {'step': 'voice', 'credits': 0, 'note': 'client-supplied final voiceover (Final Edited.wav); four windows re-trimmed and stitched, no TTS generated'},
        {'step': 'sound', 'credits': 0, 'note': 'no ElevenLabs key available: SFX/score windows cut from the existing locally synthesised/reused stems; 0 API calls'},
        {'step': 'music', 'credits': 0, 'note': 're-used existing local score stem only'},
    ],
}
(OUT / 'report.json').write_text(json.dumps(report, indent=1), encoding='utf-8')
(OUT / 'costs.json').write_text(json.dumps(report['cost_lines'], indent=1), encoding='utf-8')

# ---- storyboard sheet from board stills --------------------------------------------------------
def sheet(ids, dst, cols=4, W=640, H=360):
    font = ImageFont.truetype('arial.ttf', 22)
    rows = (len(ids) + cols - 1) // cols
    im = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
    dr = ImageDraw.Draw(im)
    for i, sid in enumerate(ids):
        p = OUT / 'board' / f'{sid}.png'
        if not p.exists():
            continue
        tile = Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
        tdr = ImageDraw.Draw(tile)
        tdr.rectangle([0, 0, 120, 30], fill=(0, 0, 0))
        tdr.text((8, 4), sid, fill=(255, 220, 80), font=font)
        im.paste(tile, ((i % cols) * W, (i // cols) * H))
    im.save(dst, quality=90)

ids = [s['id'] for s in tl['shots']]
if all((OUT / 'board' / f'{i}.png').exists() for i in ids):
    sheet(ids, OUT / 'storyboard.jpg')
    for k in range(0, len(ids), 8):
        sheet(ids[k:k + 8], OUT / f'pilot-board-{k // 8 + 1}.jpg', cols=2, W=960, H=540)

# ---- shotlist ---------------------------------------------------------------------------------
shots_by_id = {s['id']: s for s in tl['shots']}
notes = json.loads((EP / 'shotdefs.json').read_text(encoding='utf-8'))['shots']
lines = ['# Snow Pilot — shot list (4 acts, 20 shots)', '',
         f'Master: `{video.name}` · {dur:.2f} s · {v["width"]}x{v["height"]} {FPS} fps · {lufs:.1f} LUFS · TP {tp:.2f} dBTP', '']
for seg in tl['segments']:
    s = shots_by_id[seg['shot']]
    d = notes[seg['shot']]
    lines.append(f"- **{seg['shot']}** f{seg['a']}–f{seg['b']} ({(seg['b'] - seg['a']) / FPS:.2f} s) · `{d['scene']}` · {s['note']}")
    if d['p'].get('cap'):
        lines.append(f"  - caption: *{d['p']['cap']}*")
(OUT / 'shotlist.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps(report, indent=1))
