"""Quick analytic probe of mixcheck flags for candidate stem offsets, using the written public/<slug>/ stems."""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "studio/public/snow-buried"
SR = 44100

CUR_SFX_LU, CUR_MUSIC_LU = -6.0, -13.0


def rd(name):
    import subprocess
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(PUB / name), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


v, s, m = rd("voice.wav"), rd("sfx.wav"), rd("music.wav")
tl = json.loads((ROOT / "studio/src/episodes/snow-buried/timeline.json").read_text(encoding="utf-8"))
A = tl["audio"]
wv, ws, wm = A["voiceVol"], A["sfxVol"], A["musicVol"]
n = min(len(v), len(s), len(m))
W = int(0.4 * SR)
starts = np.arange(0, n - W, W // 2)
V = np.array([db(v[i:i + W]) + 20 * np.log10(wv) for i in starts])
S = np.array([db(s[i:i + W]) + 20 * np.log10(ws) for i in starts])
M = np.array([db(m[i:i + W]) + 20 * np.log10(wm) for i in starts])
sp = np.percentile([x for x in V if x > -60 - 20 * np.log10(wv)], 70) - 8
sp_mask = V >= sp
print("speaking threshold", round(sp, 1), "windows", len(starts), "speaking", int(sp_mask.sum()))

if len(sys.argv) > 1 and sys.argv[1] == "design":
    d_all = S - V
    for a in range(0, 640, 10):
        idx = (starts / SR >= a) & (starts / SR < a + 10) & sp_mask
        if idx.sum() == 0:
            continue
        d = d_all[idx]
        print(f"{a:3d}-{a + 10:3d}s  sfx-voice: med {np.median(d):6.1f}  p90 {np.percentile(d, 90):6.1f}  n>-3: {(d > -3).sum():2d}/{idx.sum()}")
    sys.exit()

print("\nsfx_lu sweep (music ignored):")
for slu in (-6, -8, -9, -10, -11, -12, -13, -14, -15):
    dS = S + (slu - CUR_SFX_LU)
    flag = sp_mask & (dS > V - 3)
    flag6 = sp_mask & (dS > V - 6)
    print(f"  sfx_lu {slu:5.1f}: flags@3dB {flag.sum():4d}   @6dB {flag6.sum():4d}")
print("\nmusic_lu sweep:")
for mlu in (-12, -14, -15, -16, -17, -18, -19, -20):
    dM = M + (mlu - CUR_MUSIC_LU)
    flag = sp_mask & (dM > V - 3)
    flag6 = sp_mask & (dM > V - 6)
    print(f"  music_lu {mlu:5.1f}: flags@3dB {flag.sum():4d}   @6dB {flag6.sum():4d}")
