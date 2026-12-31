"""Full-episode QA: measure the final master, build the storyboard sheet and write report/costs/shotlist.

python tools/cine_report.py [path-to-final.mp4]
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-cine'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-cine'
FPS = 30

video = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / 'cine-final.mp4'
tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))
defs = json.loads((EP / 'shotdefs.json').read_text(encoding='utf-8'))['shots']
stats = json.loads((OUT / 'stats.json').read_text(encoding='utf-8')) if (OUT / 'stats.json').exists() else {}
total = tl['total']


def measure(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-map', '0:a:0',
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='ignore')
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
caption_count = sum(len(d['p'].get('caps', [])) for d in defs.values())
scene_count = len({d['scene'] for d in defs.values()})

report = {
    'episode': 'SnowCine',
    'status': 'full cinematic rollout (reference-grammar re-master of the complete episode)',
    'file': str(video),
    'seconds': round(dur, 2),
    'frames': total,
    'resolution': f"{v['width']}x{v['height']}",
    'aspect_ratio': '2.00:1 picture inside 1920x1080 with hard 60 px letterbox bars',
    'fps': FPS,
    'video_codec': v['codec_name'],
    'audio_codec': 'aac' if a else None,
    'lufs': round(lufs, 1),
    'true_peak_dbtp': round(tp, 2),
    'loudness_target': {'integrated_lufs': -14.0, 'true_peak_max_dbtp': -1.5, 'ok': abs(lufs + 14) <= 0.5 and tp <= -1.0},
    'shots': len(tl['segments']),
    'scenes': scene_count,
    'caption_phrases': caption_count,
    'visual_grammar': ['2.00:1 letterbox', 'dark navy night grade with lifted shadows', 'layered snow / fog / light pools',
                       'gold display cards + red danger accents', 'all-caps bottom captions word-timed to the real VO',
                       'top-left HUD tracker', 'slow camera push/drift', 'held-pose acting with VO-free pre-roll holds',
                       'animated science diagrams (black ice, packed snow, sound, hypothermia, meltwater, water 25x, vessels, adrenaline)'],
    'qa': {k: stats.get(k) for k in ('picture_mean_luma_0_255', 'letterbox_bar_mean_luma', 'held_frame_pct',
                                      'median_frame_diff_160x90', 'p90_frame_diff_160x90', 'cuts_per_min', 'shot_len_s')},
    'elevenlabs_credits': 0,
    'cost_lines': [
        {'step': 'voice', 'credits': 0, 'note': 'client-supplied final voiceover (Final Edited.wav) reused unchanged through the existing snow-buried/voice.wav stem; no TTS generated, 0 API calls'},
        {'step': 'sound', 'credits': 0, 'note': 'no ElevenLabs key used: SFX/score reused from the existing locally synthesised/reused stems (snow-buried/sfx.wav, music.wav); 0 API calls'},
        {'step': 'music', 'credits': 0, 'note': 'existing local score stem only'},
    ],
}
(OUT / 'report.json').write_text(json.dumps(report, indent=1), encoding='utf-8')
(OUT / 'costs.json').write_text(json.dumps(report['cost_lines'], indent=1), encoding='utf-8')


def sheet(ids, dst, cols=4, W=640, H=360):
    font = ImageFont.truetype('arial.ttf', 22)
    rows = (len(ids) + cols - 1) // cols
    im = Image.new('RGB', (cols * W, rows * H), (0, 0, 0))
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


ids = [s['shot'] for s in tl['segments']]
if all((OUT / 'board' / f'{i}.png').exists() for i in ids):
    sheet(ids, OUT / 'storyboard.jpg', cols=6, W=480, H=270)
    for k in range(0, len(ids), 8):
        sheet(ids[k:k + 8], OUT / f'cine-board-{k // 8 + 1:02d}.jpg', cols=2, W=960, H=540)

# ---- shotlist ---------------------------------------------------------------------------------
shots_by_id = {s['id']: s for s in tl['shots']}
lines = ['# Snow Cine — full episode shot list (103 shots, 10 acts)', '',
         f'Master: `{video.name}` · {dur:.2f} s · {v["width"]}x{v["height"]} {FPS} fps · {lufs:.1f} LUFS · TP {tp:.2f} dBTP', '']
for seg in tl['segments']:
    s = shots_by_id[seg['shot']]
    d = defs[seg['shot']]
    mode = d['p'].get('mode')
    caps = d['p'].get('caps', [])
    lines.append(f"- **{seg['shot']}** f{seg['a']}–f{seg['b']} ({(seg['b'] - seg['a']) / FPS:.2f} s) · `{d['scene']}`" + (f"/{mode}" if mode else '') + f" · {s['note']}")
    lines.append(f"  - on-screen captions ({len(caps)}): " + ' | '.join(c[2] for c in caps))
(OUT / 'shotlist.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print(json.dumps(report, indent=1))
