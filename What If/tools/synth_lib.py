"""Tiny numpy-only sound synthesis toolkit for the local (no-API) sound fallback of snow-buried."""
import subprocess
import numpy as np

SR = 44100


def tt(dur):
    return np.arange(int(round(dur * SR)), dtype=np.float32) / SR


def rng(seed=0):
    return np.random.default_rng(seed)


def white(n, seed=0):
    return rng(seed).standard_normal(n).astype(np.float32)


def fft_filter(x, gain_fn):
    """Shape a signal's spectrum with gain_fn(freqs_hz) -> linear gain."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * gain_fn(f), n).astype(np.float32)


def lowpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1.0 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1.0 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def bandpass(x, lo, hi, order=2):
    return fft_filter(x, lambda f: (1.0 / np.sqrt(1 + (f / hi) ** (2 * order))) * (1.0 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))))


def noise_band(dur, lo, hi, seed=0, order=2):
    n = int(round(dur * SR))
    return bandpass(white(n, seed), lo, hi, order)


def pink(n, seed=0):
    return fft_filter(white(n, seed), lambda f: 1.0 / np.sqrt(np.maximum(f, 20.0)))[:n] * 30.0


def env_adsr(n, a, d, s, r, sr=SR):
    """a, d, r in seconds, s sustain level 0..1; total length n samples."""
    e = np.ones(n, dtype=np.float32) * s
    na, nd, nr = int(a * sr), int(d * sr), int(r * sr)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, max(1, na), dtype=np.float32)
    nd2 = min(nd, n - na)
    if nd2 > 0:
        e[na:na + nd2] = np.linspace(1, s, nd2, dtype=np.float32)
    nr = min(nr, n)
    e[n - nr:] *= np.linspace(1, 0, max(1, nr), dtype=np.float32)
    return e


def expdecay(n, tau, atk=0.004, sr=SR):
    t = np.arange(n, dtype=np.float32) / sr
    e = np.exp(-t / tau)
    na = max(1, int(atk * sr))
    e[:na] *= np.linspace(0, 1, na, dtype=np.float32)
    return e.astype(np.float32)


def fade(x, fin=0.01, fout=0.05, sr=SR):
    y = x.copy()
    a, b = int(fin * sr), int(fout * sr)
    if a > 0 and len(y) > a:
        y[:a] *= np.linspace(0, 1, a, dtype=np.float32)
    if b > 0 and len(y) > b:
        y[-b:] *= np.linspace(1, 0, b, dtype=np.float32)
    return y


def norm(x, peak=0.95):
    m = float(np.abs(x).max())
    return x if m < 1e-9 else (x * (peak / m)).astype(np.float32)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


# ------------------------------------------------------------------ oscillators
def osc(freq, dur, kind='sine', detune=0.0, vib=0.0, vib_rate=5.0, harmonics=8, seed=0, phase=0.0):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = freq * (1 + detune)
    if vib:
        f = f * (1 + vib * np.sin(2 * np.pi * vib_rate * t + phase))
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    if kind == 'sine':
        return np.sin(ph).astype(np.float32)
    if kind == 'saw':  # band-limited additive saw
        y = np.zeros(n, dtype=np.float32)
        for h in range(1, harmonics + 1):
            if freq * h > 18000:
                break
            y += (np.sin(ph * h) / h).astype(np.float32)
        return (y * (2 / np.pi)).astype(np.float32)
    if kind == 'softsaw':  # saw with rolloff (warm string)
        y = np.zeros(n, dtype=np.float32)
        for h in range(1, harmonics + 1):
            if freq * h > 12000:
                break
            y += (np.sin(ph * h + 0.3 * h) / (h ** 1.35)).astype(np.float32)
        return y
    if kind == 'organ':  # drawbar-ish
        y = np.zeros(n, dtype=np.float32)
        for h, g in ((1, 1.0), (2, 0.5), (3, 0.25), (4, 0.18), (6, 0.08)):
            if freq * h > 16000:
                break
            y += (np.sin(ph * h) * g).astype(np.float32)
        return y
    if kind == 'pluck':  # Karplus-Strong-like decay using filtered saw
        return None  # handled by note()
    raise ValueError(kind)


def piano_note(freq, dur, bright=1.0, seed=0):
    """Soft felt-piano-like tone: inharmonic partials + quick hammer thump."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    r = rng(seed)
    y = np.zeros(n, dtype=np.float32)
    B = 0.0004
    for k in range(1, 9):
        fk = freq * k * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        amp = (1.0 / k ** (1.6 - 0.45 * bright)) * (0.85 + 0.3 * r.random())
        decay = 1.8 / (1 + 0.35 * k) * (220.0 / max(110.0, freq)) ** 0.25
        y += (amp * np.sin(2 * np.pi * fk * t + r.random() * 0.4) * np.exp(-t / decay)).astype(np.float32)
    # soft hammer noise
    nh = int(0.02 * SR)
    ham = bandpass(white(nh, seed + 7), 800, 3500) * np.linspace(1, 0, nh, dtype=np.float32) ** 3
    y[:nh] += ham * 0.12 * bright
    y *= np.minimum(1.0, t / 0.004) * np.minimum(1.0, (dur - t) / 0.05)
    return y.astype(np.float32)


def bell_note(freq, dur, seed=0):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    y = np.zeros(n, dtype=np.float32)
    for k, (ratio, amp, dec) in enumerate(((1.0, 1.0, 1.0), (2.0, 0.42, 0.7), (2.76, 0.3, 0.5), (5.4, 0.16, 0.32), (8.93, 0.08, 0.2))):
        fk = freq * ratio
        if fk > 15000:
            break
        y += (amp * np.sin(2 * np.pi * fk * t + k) * np.exp(-t / (dec * max(0.25, dur * 0.45)))).astype(np.float32)
    y *= np.minimum(1.0, t / 0.002)
    return fade(y, 0.001, 0.04)


def musicbox_note(freq, dur, seed=0):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    y = np.zeros(n, dtype=np.float32)
    for k, (ratio, amp, dec) in enumerate(((1.0, 1.0, 0.9), (3.0, 0.22, 0.35), (5.0, 0.09, 0.22), (7.02, 0.04, 0.12))):
        fk = freq * ratio
        if fk > 15000:
            break
        y += (amp * np.sin(2 * np.pi * fk * t + k * 1.3) * np.exp(-t / (dec * max(0.2, dur * 0.35)))).astype(np.float32)
    y *= np.minimum(1.0, t / 0.0015)
    return fade(y, 0.0005, 0.03)


def pluck_note(freq, dur, seed=0, damp=0.996):
    n = int(round(dur * SR))
    N = max(2, int(round(SR / freq)))
    buf = rng(seed).uniform(-1, 1, N).astype(np.float32)
    buf = lowpass(buf, 5000, 1)
    out = np.zeros(n, dtype=np.float32)
    prev = 0.0
    idx = 0
    for i in range(n):
        cur = buf[idx]
        out[i] = cur
        buf[idx] = damp * 0.5 * (cur + prev)
        prev = cur
        idx += 1
        if idx >= N:
            idx = 0
    return fade(out, 0.001, 0.03)


def put(buf, sig, t_sec, gain=1.0):
    """Add sig into buf at t_sec (seconds), clipped at the ends."""
    i = int(round(t_sec * SR))
    if i >= len(buf):
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    n = min(len(sig), len(buf) - i)
    if n > 0:
        buf[i:i + n] += sig[:n] * gain


def reverb(x, decay=1.6, wet=0.25, seed=1, pre=0.02, damp=4500):
    """Cheap but smooth convolution reverb: exponentially decaying band-limited noise IR."""
    nir = int(decay * 1.6 * SR)
    t = np.arange(nir, dtype=np.float32) / SR
    ir = white(nir, seed) * np.exp(-t * (6.9 / decay)).astype(np.float32)
    ir = lowpass(ir, damp, 1)
    ir[: int(pre * SR)] *= 0.2
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    n = len(x) + nir
    N = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)].astype(np.float32)
    return x * (1 - wet) + y * wet


def write_mp3(path, x, peak=0.92, bitrate='160k'):
    x = np.nan_to_num(np.asarray(x, dtype=np.float32), nan=0.0, posinf=0.0, neginf=0.0)
    x = norm(x, peak) if peak else x
    pcm = np.clip(x, -1, 1).astype('<f4').tobytes()
    subprocess.run(
        ['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', bitrate, str(path)],
        input=pcm, check=True,
    )
