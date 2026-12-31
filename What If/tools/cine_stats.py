"""Full-episode QA numbers vs the reference grammar: luma, frame-to-frame motion, cut rate.
python tools/cine_stats.py [path-to-video]

Samples the video at 160x90 and reports:
  - mean luma of the picture area
  - cut list from timeline.json (cuts/min, shot-length percentiles)
  - frame-difference stats on a 160x90 luma stream: % held frames, median diff, per-shot inner motion
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-cine'
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-cine'
video = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT / 'cine-final.mp4'
tl = json.loads((EP / 'timeline.json').read_text(encoding='utf-8'))

# luma stream at 160x90 gray
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(video), '-vf', 'scale=160:90,format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 90, 160).astype(np.float32)
n = len(a)
# picture area excludes the 60px letterbox bars (top/bottom 5/90 of height)
pic = a[:, 6:84, :]
luma = pic.mean()
diff = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
held = float((diff < 0.02).mean() * 100)

segs = tl['segments']
lens = [(s['b'] - s['a']) / tl['fps'] for s in segs]
p = lambda q: float(np.percentile(lens, q))
# motion inside shots only (frame diffs that are not cuts)
cuts = {s['a'] for s in segs if s['a'] > 0}
inner = np.array([d for i, d in enumerate(diff) if (i + 1) not in cuts])
# ambient motion per shot: mean inner diff
per_shot = []
for s in segs:
    d = diff[s['a']:max(s['a'] + 1, s['b'] - 1)]
    per_shot.append(float(d.mean()))
# letterbox check: mean luma of the bars should be ~0
bars = float(a[:, :4, :].mean())
out = {
    'video': video.name, 'frames': int(n), 'seconds': round(n / tl['fps'], 2),
    'picture_mean_luma_0_255': round(float(luma), 1),
    'letterbox_bar_mean_luma': round(bars, 2),
    'held_frame_pct': round(held, 2),
    'median_frame_diff_160x90': round(float(np.median(inner)), 3),
    'p90_frame_diff_160x90': round(float(np.percentile(inner, 90)), 3),
    'shots': len(segs),
    'cuts_per_min': round(len(segs) / (n / tl['fps']) * 60, 1),
    'shot_len_s': {'min': round(min(lens), 2), 'p10': round(p(10), 2), 'p50': round(p(50), 2), 'p90': round(p(90), 2), 'max': round(max(lens), 2)},
    'inner_diff_by_shot': {s['shot']: round(v, 2) for s, v in zip(segs, per_shot)},
}
(OUT / 'stats.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
print(json.dumps({k: v for k, v in out.items() if k != 'inner_diff_by_shot'}, indent=1))
# flag quiet shots (mean inner diff < 0.45) for the audit
quiet = [f"{s['shot']}:{v:.2f}" for s, v in zip(segs, per_shot) if v < 0.45]
print('quiet shots (<0.45):', ' '.join(quiet) if quiet else 'none')
print('per-shot inner diff:', ' '.join(f"{s['shot']}:{v:.2f}" for s, v in zip(segs, per_shot)))
