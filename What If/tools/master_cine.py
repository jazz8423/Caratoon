"""Two-pass loudnorm master for the full cinematic episode: copies video untouched, targets -14 LUFS / -1.5 dBTP.
python tools/master_cine.py
"""
import json, re, subprocess, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'studio' / 'out' / 'snow-cine'
raw = OUT / 'cine-raw.mp4'
final = OUT / 'cine-final.mp4'

I, TP, LRA = -14.0, -1.5, 11
t0 = time.time()
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(raw), '-af', f'loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True, encoding='utf-8', errors='ignore')
tail = r.stderr
m = json.loads(tail[tail.rfind('{'):tail.rfind('}') + 1])
print('measured pass 1:', {k: m[k] for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset')}, flush=True)
filt = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-c:v', 'copy', '-af', filt, '-ar', '48000', '-c:a', 'aac',
                '-b:a', '256k', '-movflags', '+faststart', str(final)], check=True)

r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(final), '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True, encoding='utf-8', errors='ignore')
t = r.stderr[-3000:]
lufs = float(re.findall(r'I:\s+(-?[\d.]+)\s+LUFS', t)[-1])
tp = float(re.findall(r'Peak:\s+(-?[\d.]+)\s+dBFS', t)[-1])
print(f'mastered in {time.time() - t0:.0f} s -> {final}  {lufs:.1f} LUFS  TP {tp:.2f} dBTP')
print('loudness OK' if abs(lufs + 14) <= 0.5 and tp <= -1.0 else '! loudness off target')
