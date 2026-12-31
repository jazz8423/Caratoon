"""Local fallback for the snow-buried sound mix: copies the reused library clips to this episode's cache keys and
synthesises the rest (numpy only, no ElevenLabs key needed). Writes studio/library/sfx/<name>-<sha1(prompt|secs)[:8]>.mp3
exactly where scripts/sfx.py's clip_path() looks. Run from anywhere:  python tools/make_sound.py [name ...]"""
import hashlib
import shutil
import sys
import time
from pathlib import Path

import numpy as np

from sfx_defs import CLIPS, MUSIC
from synth_lib import (SR, bandpass, expdecay, fade, highpass, lowpass, midi, norm, noise_band, osc, pink, put, rng, tt, white, write_mp3)

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "studio" / "library" / "sfx"


def clip_path(name, prompt, secs):
    h = hashlib.sha1(f"{prompt}|{secs}".encode()).hexdigest()[:8]
    return LIB / f"{name}-{h}.mp3"


def n_(d):
    return int(round(d * SR))


# =============================================================================================== ambiences
def s_wind_storm(d=48):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    g = 0.55 + 0.22 * np.sin(2 * np.pi * 0.09 * t + 0.3) + 0.14 * np.sin(2 * np.pi * 0.23 * t + 1.7) + 0.1 * np.sin(2 * np.pi * 0.41 * t + 4.0) + 0.06 * np.sin(2 * np.pi * 0.73 * t + 2.1)
    g = np.clip(g, 0.18, 1.1).astype(np.float32)
    rumble = lowpass(white(n, 2), 140, 2) * 2.6
    mid = pink(n, 1) * 0.5
    hiss = bandpass(white(n, 3), 500, 2600, 2) * 0.4
    howl = bandpass(white(n, 4), 280, 720, 4) * 2.4 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t + 2.2)) ** 2
    howl2 = bandpass(white(n, 5), 800, 1500, 5) * 1.8 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * t + 5.0)) ** 3
    y = rumble * 0.6 + mid * 0.4 + hiss * (0.55 + 0.45 * g) + howl * 0.5 + howl2 * 0.25
    return fade(norm(y * g), 0.4, 0.4)


def s_cab_heater(d=48):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    fan = bandpass(white(n, 11), 110, 650, 1) * 1.7 * (1 + 0.05 * np.sin(2 * np.pi * 3.1 * t))
    eng = sum(np.sin(2 * np.pi * 42 * k * t + k) / k ** 1.4 for k in range(1, 7)).astype(np.float32) * 0.22 * (1 + 0.12 * np.sin(2 * np.pi * 12.5 * t))
    road = lowpass(white(n, 12), 200) * 1.3
    whine = np.sin(2 * np.pi * 295 * t) * 0.04 * (1 + 0.2 * np.sin(2 * np.pi * 0.5 * t))
    y = fan * 0.5 + eng * 0.8 + road * 0.45 + whine
    return fade(norm(y), 0.5, 0.4)


def s_kitchen_warm(d=22):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    room = pink(n, 21) * 0.35
    fridge = (np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 100 * t) + 0.25 * np.sin(2 * np.pi * 150 * t)) * 0.03
    sizzle = bandpass(white(n, 22), 2800, 6500, 2) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t + 1))
    # random crackles in the pan
    r = rng(23)
    cr = np.zeros(n, dtype=np.float32)
    for _ in range(90):
        i = r.integers(0, n - 600)
        L = r.integers(120, 600)
        cr[i:i + L] += white(L, int(r.integers(0, 9999))) * np.linspace(1, 0, L, dtype=np.float32) ** 2 * r.uniform(0.3, 1.0)
    y = room + fridge + sizzle + bandpass(cr, 2200, 7000) * 0.25
    return fade(norm(y), 0.5, 0.4)


def s_cold_pocket(d=48):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    low = lowpass(white(n, 31), 120, 2) * 2.2
    hollow = lowpass(white(n, 32), 420, 2) * 0.35 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * t))
    tone = (np.sin(2 * np.pi * 46 * t) + 0.6 * np.sin(2 * np.pi * 46.7 * t + 1.2) + 0.3 * np.sin(2 * np.pi * 92 * t)) * 0.05
    airy = highpass(white(n, 33), 3500, 2) * 0.03 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.08 * t + 0.5))
    y = low * 0.6 + hollow * 0.5 + tone + airy
    # rare ice creaks
    r = rng(34)
    for _ in range(6):
        i = int(r.uniform(2.0, d - 3.0) * SR)
        L = int(r.uniform(0.25, 0.6) * SR)
        tt_ = np.arange(L, dtype=np.float32) / SR
        f0 = r.uniform(130, 240)
        f = f0 * (1 - 0.25 * tt_ / tt_[-1])
        cr = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / tt_[-1]) ** 2 * 0.12
        y[i:i + L] += cr.astype(np.float32)
    return fade(norm(y), 0.6, 0.5)


def s_morning_air(d=48):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    g = 0.5 + 0.25 * np.sin(2 * np.pi * 0.07 * t + 0.4) + 0.18 * np.sin(2 * np.pi * 0.19 * t + 2.0) + 0.08 * np.sin(2 * np.pi * 0.43 * t)
    g = (0.45 + 0.5 * g).astype(np.float32)
    air = bandpass(white(n, 41), 250, 1700, 1) * 1.3 + bandpass(white(n, 42), 1500, 4500, 1) * 0.28 * (0.6 + 0.4 * g)
    low = lowpass(white(n, 43), 140, 2) * 0.9
    y = (air * g + low * 0.5).astype(np.float32)
    return fade(norm(y), 0.6, 0.5)


def s_forest_air(d=48):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    g = 0.5 + 0.22 * np.sin(2 * np.pi * 0.06 * t + 1.1) + 0.16 * np.sin(2 * np.pi * 0.16 * t + 0.2) + 0.09 * np.sin(2 * np.pi * 0.37 * t + 3.0)
    g = (0.45 + 0.5 * g).astype(np.float32)
    pine = bandpass(white(n, 51), 700, 3200, 1) * 1.1 * (0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t + 0.8) ** 2)
    low = lowpass(white(n, 52), 180, 2) * 1.2
    high = highpass(white(n, 53), 3000, 2) * 0.12
    y = (pine * g + low * 0.55 + high * g).astype(np.float32)
    return fade(norm(y), 0.6, 0.5)


def s_plow_engine(d=14):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    # diesel chug: 30 Hz pulse train with noise
    ph = (t * 30.0) % 1.0
    chug = (np.exp(-ph * 9) * 2.0 - 1.0) * 0.5
    rum = lowpass(chug.astype(np.float32) + white(n, 61) * 0.4, 220, 2) * 2.5
    eng = sum(np.sin(2 * np.pi * 30 * k * t + 0.3 * k) / k ** 1.2 for k in range(1, 9)).astype(np.float32) * 0.25
    scrape = bandpass(white(n, 62), 500, 2600, 2) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * t + 0.3))
    blade = bandpass(white(n, 63), 1800, 5500, 2) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * t) ** 2)
    y = rum * 0.8 + eng * 0.6 + scrape * 0.5 + blade * 0.4
    env = np.minimum(1, t / 1.2) * np.minimum(1, np.maximum(0, (d - t) / 2.2)) * (0.75 + 0.25 * np.exp(-((t - d * 0.55) / (d * 0.3)) ** 2))
    return norm(fade((y * env).astype(np.float32), 0.3, 0.5))


def s_radio_static(d=3):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    hiss = bandpass(white(n, 71), 700, 3600, 2) * 1.0
    crackles = np.zeros(n, dtype=np.float32)
    r = rng(72)
    for _ in range(60):
        i = int(r.integers(0, n - 200))
        L = int(r.integers(20, 220))
        crackles[i:i + L] += white(L, int(r.integers(0, 9999))) * r.uniform(0.4, 1.0)
    hum = np.sin(2 * np.pi * 120 * t) * 0.08 + np.sin(2 * np.pi * 240 * t) * 0.04
    env = 0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 1.7 * t))
    y = hiss * env + highpass(crackles, 900) * 0.9 + hum
    return norm(fade(y.astype(np.float32), 0.02, 0.08))


# =============================================================================================== one-shots
def s_wind_gust(d=2):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    x = white(n, 81)
    y = np.zeros(n, dtype=np.float32)
    # two band sweeps crossfaded
    rise = np.clip(t / (d * 0.45), 0, 1)
    fall = np.clip((d - t) / (d * 0.55), 0, 1)
    a = bandpass(x, 250, 700, 2) * rise
    b = bandpass(x, 500, 1600, 2) * np.sin(np.pi * rise) * 1.0
    c = bandpass(x, 900, 2600, 2) * fall
    env = np.clip(np.sin(np.pi * np.clip(t / d, 0, 1)), 0, 1) ** 1.3
    y = (a * 0.8 + b * 0.9 + c * 0.5) * (0.4 + 0.6 * env)
    y *= env
    y += np.sin(2 * np.pi * np.cumsum(180 + 60 * np.sin(np.pi * t / d)) / SR) * 0.05 * env
    return norm(fade(y, 0.02, 0.1))


def s_snow_slide(d=4):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1, t / 0.35) ** 1.5 * np.minimum(1, np.maximum(0, (d - t) / 0.9)) ** 1.2
    rum = lowpass(white(n, 91), 170, 2) * 3.0
    mid = bandpass(white(n, 92), 200, 1200, 1) * 1.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 1.1 * t + 0.5))
    hiss = bandpass(white(n, 93), 1200, 4500, 1) * 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * t + 1.0))
    gran = bandpass(white(n, 94), 900, 3000, 1) * (0.4 + 0.6 * np.abs(lowpass(white(n, 95), 25)) * 14).clip(0, 2)
    y = (rum * 0.9 + mid * 0.7 + hiss * 0.4 + gran * 0.35) * env
    # slow thuds of snow blocks
    for tt0 in (0.5, 1.3, 2.2, 3.0):
        put(y, np.sin(2 * np.pi * 46 * tt(0.4)) * expdecay(n_(0.4), 0.12) * 0.5, tt0, 0.6)
    y = lowpass(y.astype(np.float32), 5200, 1)
    return norm(fade(y, 0.03, 0.2))


def s_snow_burst(d=2):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    thump = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.16)
    burst = lowpass(white(n, 101), 1400, 2) * np.exp(-t / 0.11) * 2.2
    tail = bandpass(white(n, 102), 1500, 5000, 1) * np.exp(-t / 0.45) * (1 - np.exp(-t / 0.04)) * 0.35
    y = thump * 0.9 + burst + tail
    return norm(fade(y.astype(np.float32), 0.004, 0.3))


def s_snow_pour(d=3):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    r = rng(111)
    grains = np.zeros(n, dtype=np.float32)
    # random grain envelopes
    g = lowpass(white(n, 112), 90) * 16
    g = np.clip(np.abs(g), 0, 3)
    x = white(n, 113)
    body = bandpass(x, 1400, 5500, 1) * (0.4 + 0.6 * g)
    env = np.minimum(1, t / 0.12) * np.minimum(1, np.maximum(0, (d - t) / 0.8)) ** 1.3
    low = bandpass(white(n, 114), 250, 900, 1) * 0.5
    y = (body * 0.8 + low) * env
    return norm(fade(y.astype(np.float32), 0.01, 0.2))


def s_thud_soft(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    f = 42 + 34 * np.exp(-t / 0.05)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    nz = lowpass(white(n, 121), 500, 2) * np.exp(-t / 0.045) * 1.6
    out = y + nz
    return norm(fade(out.astype(np.float32), 0.002, 0.2))


def s_metal_creak(d=2):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    # stick-slip: series of pulses whose rate slides
    rate = 38 + 30 * np.sin(np.pi * t / d) ** 2 + 10 * np.sin(2 * np.pi * 1.4 * t)
    ph = np.cumsum(rate) / SR
    saw = (ph % 1.0) * 2 - 1
    y = np.zeros(n, dtype=np.float32)
    for f, q, g in ((210, 14, 1.0), (430, 18, 0.7), (760, 20, 0.45), (1250, 16, 0.25)):
        y += bandpass(saw.astype(np.float32), f * 0.82, f * 1.18, 2) * g
        y += np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 3 * t)) * 0.05 * g
    env = np.clip(np.sin(np.pi * np.clip(t / d, 0, 1)), 0, 1) ** 0.8 * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * t) ** 2)
    y = y * env + bandpass(white(n, 131), 300, 2500) * env * 0.15
    return norm(fade(y.astype(np.float32), 0.02, 0.15))


def s_metal_bang(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    y = np.zeros(n, dtype=np.float32)
    for f, a, tau in ((470, 1.0, 0.16), (790, 0.8, 0.12), (1310, 0.7, 0.09), (1970, 0.55, 0.07), (2780, 0.4, 0.05), (3650, 0.3, 0.04), (4900, 0.2, 0.025)):
        y += a * np.sin(2 * np.pi * f * t * (1 + 0.004 * np.exp(-t / 0.03)) + a * 2) * np.exp(-t / tau)
    click = bandpass(white(n, 141), 1200, 7000) * np.exp(-t / 0.012) * 2.0
    body = np.sin(2 * np.pi * np.cumsum(62 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09) * 0.8
    rattle = np.zeros(n, dtype=np.float32)
    r = rng(142)
    for tt0 in (0.09, 0.17, 0.22, 0.3):
        i = int(tt0 * SR)
        L = int(0.04 * SR)
        rattle[i:i + L] += white(L, int(r.integers(0, 999))) * np.exp(-np.arange(L) / (0.01 * SR)) * r.uniform(0.2, 0.4)
    y = y * 0.3 + click + body + rattle * 0.6
    return norm(fade(y.astype(np.float32), 0.001, 0.12))


def s_plastic_snap(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    snap = bandpass(white(n, 151), 1800, 6500, 2) * np.exp(-t / 0.008) * 2.5
    tone = np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.015) * 0.6 + np.sin(2 * np.pi * 3400 * t) * np.exp(-t / 0.01) * 0.4
    thunk = np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.04) * 0.5
    y = snap + tone + thunk
    put(y, bandpass(white(n_(0.15), 152), 2500, 7000) * expdecay(n_(0.15), 0.03) * 0.5, 0.11, 0.7)
    put(y, bandpass(white(n_(0.1), 153), 3000, 7000) * expdecay(n_(0.1), 0.02) * 0.5, 0.21, 0.45)
    return norm(fade(y.astype(np.float32), 0.001, 0.1))


def s_ice_chip(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    tink = sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / tau) for i, (f, a, tau) in enumerate(((3100, 1.0, 0.035), (4250, 0.7, 0.03), (5900, 0.45, 0.02), (7600, 0.3, 0.015))))
    click = bandpass(white(n, 161), 2500, 9000) * np.exp(-t / 0.006) * 1.8
    body = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.03) * 0.5
    y = tink * 0.35 + click + body
    r = rng(162)
    for tt0 in (0.13, 0.24, 0.31, 0.45, 0.52):  # crumble bits
        L = int(r.uniform(0.05, 0.12) * SR)
        i = int(tt0 * SR)
        if i + L < n:
            y[i:i + L] += bandpass(white(L, int(r.integers(0, 999))), 1500, 6000) * np.exp(-np.arange(L) / (0.03 * SR)) * r.uniform(0.15, 0.4)
    return norm(fade(y.astype(np.float32), 0.001, 0.15))


def s_ice_crunch(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    r = rng(171)
    g = np.zeros(n, dtype=np.float32)
    for _ in range(14):  # crackle grains
        i = int(r.uniform(0, 0.45) * SR)
        L = int(r.uniform(0.008, 0.03) * SR)
        g[i:i + L] += white(L, int(r.integers(0, 999))) * np.linspace(1, 0.2, L) * r.uniform(0.5, 1.0)
    clicky = bandpass(g, 800, 5000, 1) * 3.0
    body = bandpass(white(n, 172), 500, 2600, 1) * np.minimum(1, t / 0.008) * np.exp(-t / 0.13)
    low = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.05) * 0.7
    env = np.minimum(1, t / 0.004) * np.exp(-t / 0.2)
    y = clicky + body * 0.8 + low
    return norm(fade((y * (0.5 + 0.5 * env)).astype(np.float32), 0.001, 0.15))


def s_snow_step(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    r = rng(181)
    g = np.zeros(n, dtype=np.float32)
    for _ in range(22):
        i = int(r.uniform(0, 0.3) * SR)
        L = int(r.uniform(0.006, 0.025) * SR)
        g[i:i + L] += white(L, int(r.integers(0, 999))) * np.linspace(1, 0.1, L) * r.uniform(0.4, 1.0)
    grain = bandpass(g, 600, 3800, 1) * 3.2
    body = bandpass(white(n, 182), 300, 2000, 1) * np.minimum(1, t / 0.01) * np.exp(-t / 0.085)
    low = np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.045) * 0.55
    y = grain + body * 0.85 + low
    return norm(fade(y.astype(np.float32), 0.001, 0.12))


def s_shovel_dig(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    scrape = bandpass(white(n, 191), 700, 3200, 1) * np.minimum(1, t / 0.03) * np.exp(-t / 0.14)
    # scrape pitch moves down: mix with low band delayed
    low_scrape = bandpass(white(n, 192), 250, 1100, 1) * np.minimum(1, np.maximum(0, t - 0.05) / 0.03) * np.exp(-np.maximum(0, t - 0.05) / 0.16) * 0.9
    plunge = np.sin(2 * np.pi * np.cumsum(55 + 50 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.07)
    spray = bandpass(white(n, 193), 1500, 6000, 1) * np.exp(-np.maximum(0, t - 0.12) / 0.2) * np.minimum(1, np.maximum(0, t - 0.1) / 0.05) * 0.45
    y = scrape * 0.8 + low_scrape * 0.7 + plunge * 0.7 + spray
    return norm(fade(y.astype(np.float32), 0.002, 0.2))


def s_pole_punch(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    hit = np.sin(2 * np.pi * np.cumsum(48 + 90 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.075) * 1.0
    click = bandpass(white(n, 201), 900, 8000) * np.exp(-t / 0.01) * 2.6
    ring = (np.sin(2 * np.pi * 610 * t) + 0.6 * np.sin(2 * np.pi * 1180 * t + 1) + 0.4 * np.sin(2 * np.pi * 1810 * t + 2)) * np.exp(-t / 0.09) * 0.22
    burst = bandpass(white(n, 202), 1200, 5000, 1) * np.exp(-np.maximum(0, t - 0.03) / 0.16) * np.minimum(1, np.maximum(0, t - 0.02) / 0.02) * 0.5
    y = hit + click + ring + burst
    put(y, bandpass(white(n_(0.1), 203), 2000, 6000) * expdecay(n_(0.1), 0.02) * 0.6, 0.2, 0.6)
    return norm(fade(y.astype(np.float32), 0.001, 0.25))


def s_glove_rustle(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    x = bandpass(white(n, 211), 900, 4200, 1)
    flut = 0.45 + 0.55 * np.abs(lowpass(white(n, 212), 30) * 9).clip(0, 1.4)
    env = np.minimum(1, t / 0.03) * np.minimum(1, np.maximum(0, (0.45 - t) / 0.14)) ** 1.2
    y = x * flut * env
    return norm(fade(y.astype(np.float32), 0.005, 0.1))


def s_door_thump(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    boom = np.sin(2 * np.pi * np.cumsum(40 + 46 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.13) * 1.0
    nz = lowpass(white(n, 221), 420, 2) * np.exp(-t / 0.055) * 1.7
    hollow = bandpass(white(n, 222), 140, 320, 3) * np.exp(-t / 0.1) * 1.2
    y = boom + nz + hollow
    r = rng(223)
    for tt0 in (0.08, 0.14, 0.19):  # door rattle
        i = int(tt0 * SR)
        L = int(0.035 * SR)
        y[i:i + L] += bandpass(white(L, int(r.integers(0, 999))), 1500, 5000) * np.exp(-np.arange(L) / (0.008 * SR)) * r.uniform(0.15, 0.3)
    return norm(fade(y.astype(np.float32), 0.002, 0.2))


def s_phone_tap(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    y = np.sin(2 * np.pi * 2700 * t) * np.exp(-t / 0.006) * 0.8 + bandpass(white(n, 231), 1500, 6500) * np.exp(-t / 0.004) * 1.2
    y += np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.012) * 0.5
    return norm(fade(y.astype(np.float32), 0.0005, 0.1))


def s_phone_dial(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)
    for k, (lo, hi) in enumerate(((697, 1209), (770, 1336), (852, 1477))):
        L = n_(0.085)
        tt_ = np.arange(L, dtype=np.float32) / SR
        tone = (np.sin(2 * np.pi * lo * tt_) + np.sin(2 * np.pi * hi * tt_)) * 0.5
        tone *= np.minimum(1, tt_ / 0.004) * np.minimum(1, (tt_[-1] - tt_) / 0.008)
        put(y, (tone + bandpass(white(L, 240 + k), 1500, 5000) * 0.08).astype(np.float32), 0.03 + k * 0.15, 0.85)
    return norm(fade(y, 0.002, 0.1))


def s_battery_beep(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)
    for k in range(2):
        L = n_(0.075)
        tt_ = np.arange(L, dtype=np.float32) / SR
        tone = np.sign(np.sin(2 * np.pi * 1760 * tt_)) * 0.5 + np.sin(2 * np.pi * 1760 * tt_) * 0.6 + 0.3 * np.sin(2 * np.pi * 3520 * tt_)
        tone = lowpass(tone.astype(np.float32), 5200, 1) * np.minimum(1, tt_ / 0.003) * np.minimum(1, (tt_[-1] - tt_) / 0.008)
        put(y, tone.astype(np.float32), 0.02 + k * 0.13, 0.8)
    return norm(fade(y, 0.002, 0.05))


def s_dog_bark(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)
    r = rng(261)
    for k, (t0, f_hi, f_lo, dur, g) in enumerate(((0.02, 330, 170, 0.16, 1.0), (0.27, 300, 150, 0.19, 0.92))):
        L = n_(dur)
        tt_ = np.arange(L, dtype=np.float32) / SR
        f = f_lo + (f_hi - f_lo) * np.exp(-tt_ / (dur * 0.35))
        f *= 1 + 0.025 * np.sin(2 * np.pi * 45 * tt_)
        ph = 2 * np.pi * np.cumsum(f) / SR
        # glottal pulse-ish source: rich harmonics
        src = sum(np.sin(ph * h + r.uniform(0, 6)) / h ** 0.75 for h in range(1, 14)).astype(np.float32)
        src += white(L, 262 + k) * 0.9
        env = np.minimum(1, tt_ / 0.008) * np.exp(-tt_ / (dur * 0.5)) * np.minimum(1, (dur - tt_) / 0.02).clip(0, 1)
        # formants: 700-1400 and 1800-2600
        y1 = bandpass(src, 620, 1350, 2) * 1.4 + bandpass(src, 1400, 2700, 2) * 0.8 + bandpass(src, 2800, 4200, 2) * 0.3 + lowpass(src, 400) * 0.5
        seg = (y1 * env).astype(np.float32)
        put(y, seg, t0, g)
    y = y + lowpass(white(n, 265), 300) * 0.08 * np.exp(-((np.arange(n) / SR - 0.12) / 0.1) ** 2)
    return norm(fade(y.astype(np.float32), 0.002, 0.08))


def s_radio_on(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    click = bandpass(white(n, 271), 1200, 6000) * np.exp(-t / 0.004) * 2.0
    static = bandpass(white(n, 272), 600, 3600, 2) * np.minimum(1, t / 0.01) * np.exp(-np.maximum(0, t - 0.05) / 0.22) * 1.0
    squeal = np.sin(2 * np.pi * np.cumsum(1900 - 900 * np.minimum(1, np.maximum(0, t - 0.15) / 0.25)) / SR) * np.exp(-np.maximum(0, t - 0.15) / 0.12) * (t > 0.15) * 0.25
    y = click + static + squeal
    return norm(fade(y.astype(np.float32), 0.001, 0.1))


def s_wheeze(d=2):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1, t / 0.28) * np.exp(-np.maximum(0, t - 0.5) / 0.55)
    env *= 0.75 + 0.25 * np.sin(2 * np.pi * 3.5 * t + 0.5)
    breath = bandpass(white(n, 281), 500, 2400, 2) * 1.0
    # narrow wheeze tone sliding down
    fw = 980 - 260 * np.clip(t / d, 0, 1) + 20 * np.sin(2 * np.pi * 6 * t)
    tone = np.sin(2 * np.pi * np.cumsum(fw) / SR) * 0.28 + 0.1 * np.sin(2 * np.pi * np.cumsum(fw * 2) / SR)
    tone *= 0.6 + 0.4 * np.sin(2 * np.pi * 3.5 * t + 1.2)
    y = (breath * 0.7 + tone) * env
    return norm(fade(y.astype(np.float32), 0.02, 0.3))


def s_bike_bell(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)

    def ding(t0, f0, g):
        L = n_(0.6)
        tt_ = np.arange(L, dtype=np.float32) / SR
        seg = np.zeros(L, dtype=np.float32)
        for ratio, a, tau in ((1.0, 1.0, 0.28), (1.51, 0.55, 0.2), (2.02, 0.4, 0.16), (3.02, 0.25, 0.09), (4.1, 0.14, 0.06)):
            seg += a * np.sin(2 * np.pi * f0 * ratio * tt_ + ratio) * np.exp(-tt_ / tau)
            seg += 0.25 * a * np.sin(2 * np.pi * f0 * ratio * 1.007 * tt_) * np.exp(-tt_ / (tau * 1.3))
        seg *= np.minimum(1, tt_ / 0.001)
        put(y, (seg + bandpass(white(L, 291), 3000, 8000) * np.exp(-tt_ / 0.004) * 0.8).astype(np.float32), t0, g)

    ding(0.01, 1980, 0.9)
    ding(0.2, 1980, 0.85)
    return norm(fade(y, 0.001, 0.08))


def s_flash_chime(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    y = np.zeros(n, dtype=np.float32)
    for i, (f, a, tau) in enumerate(((2349, 1.0, 0.28), (3520, 0.8, 0.24), (4699, 0.55, 0.18), (5920, 0.4, 0.12), (7040, 0.25, 0.08))):
        y += a * np.sin(2 * np.pi * f * (1 + 0.001 * i) * t + i) * np.exp(-t / tau) * np.minimum(1, t / 0.002)
    y += highpass(white(n, 301), 5000) * np.exp(-t / 0.05) * np.minimum(1, t / 0.003) * 0.9
    return norm(fade(y.astype(np.float32), 0.001, 0.2))


def s_mirror_shine(d=2):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.clip(np.sin(np.pi * np.clip(t / d, 0, 1)), 0, 1) ** 1.2
    y = np.zeros(n, dtype=np.float32)
    for k, base in enumerate((1568, 2349, 3136, 3951, 4699)):
        st = 0.18 + k * 0.16
        f = base * (1 + 0.01 * np.sin(2 * np.pi * 5.5 * t + k))
        e = np.clip((t - st) / 0.25, 0, 1) * np.exp(-np.maximum(0, t - st - 0.25) / (0.6 + 0.2 * k))
        y += np.sin(2 * np.pi * np.cumsum(f) / SR + k) * e * (0.5 - 0.05 * k)
    sh = bandpass(white(n, 311), 3500, 9000, 1) * env * 0.12 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    y = y * 0.5 + sh
    return norm(fade(y.astype(np.float32), 0.03, 0.25))


def s_drip(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)

    def plink(t0, f0, f1, g, tau=0.045):
        L = n_(0.3)
        tt_ = np.arange(L, dtype=np.float32) / SR
        f = f0 + (f1 - f0) * np.minimum(1, tt_ / 0.025)
        seg = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ / tau) * np.minimum(1, tt_ / 0.001)
        seg += bandpass(white(L, 321), 2500, 7000) * np.exp(-tt_ / 0.004) * 0.4
        put(y, seg.astype(np.float32), t0, g)

    plink(0.01, 950, 1750, 1.0)
    plink(0.31, 1150, 1600, 0.35, 0.035)
    return norm(fade(y, 0.001, 0.1))


def s_whoosh_cut(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    x = white(n, 331)
    env = np.clip(np.sin(np.pi * np.clip(t / (d * 0.7), 0, 1)), 0, 1) ** 1.6
    a = bandpass(x, 300, 900, 2) * np.clip(1 - t / 0.4, 0, 1)
    b = bandpass(x, 900, 2600, 1) * np.sin(np.pi * np.clip(t / 0.45, 0, 1))
    c = bandpass(x, 400, 1300, 2) * np.clip((t - 0.25) / 0.3, 0, 1) * np.exp(-np.maximum(0, t - 0.45) / 0.12)
    y = (a * 0.9 + b * 1.0 + c * 0.8) * env
    return norm(fade(y.astype(np.float32), 0.01, 0.1))


def s_heartbeat(d=1):
    n = n_(d)
    y = np.zeros(n, dtype=np.float32)

    def th(t0, f0, f1, tau, g):
        L = n_(0.35)
        tt_ = np.arange(L, dtype=np.float32) / SR
        f = f1 + (f0 - f1) * np.exp(-tt_ / 0.03)
        seg = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ / tau) * np.minimum(1, tt_ / 0.004)
        seg += lowpass(white(L, 341), 160) * np.exp(-tt_ / 0.03) * 0.8
        put(y, seg.astype(np.float32), t0, g)

    th(0.015, 62, 42, 0.075, 1.0)
    th(0.29, 74, 50, 0.06, 0.72)
    return norm(fade(lowpass(y, 400, 1).astype(np.float32), 0.002, 0.08))


def s_zipper(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    # accelerating click train through a bright resonator
    rate = 70 + 260 * np.clip(t / 0.42, 0, 1) ** 1.4
    ph = np.cumsum(rate) / SR
    clicks = (np.diff(np.floor(ph), prepend=0) > 0).astype(np.float32)
    pul = lowpass(clicks, 3000) * 6.0
    tone = bandpass(white(n, 351) * 0.4 + pul, 2200, 6500, 2)
    env = np.minimum(1, t / 0.01) * np.minimum(1, np.maximum(0, (0.46 - t) / 0.03))
    body = bandpass(white(n, 352), 700, 2200, 1) * 0.4 * env
    y = (tone * 1.0 + body) * env
    return norm(fade(y.astype(np.float32), 0.002, 0.12))


def s_car_horn(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1, t / 0.02) * np.minimum(1, np.maximum(0, (0.42 - t) / 0.04))
    y = np.zeros(n, dtype=np.float32)
    for f in (415, 523):
        ph = 2 * np.pi * f * t * (1 + 0.002 * np.sin(2 * np.pi * 6 * t))
        y += sum(np.sin(ph * h + 0.3 * h) / h ** 0.9 for h in range(1, 7)).astype(np.float32)
    y = lowpass(y * env, 3200, 1) * 0.35
    return norm(fade(y.astype(np.float32), 0.005, 0.1))


def s_scarf_pull(d=1):
    n = n_(d)
    t = np.arange(n, dtype=np.float32) / SR
    x = bandpass(white(n, 361), 450, 2600, 1)
    flut = 0.4 + 0.6 * np.abs(lowpass(white(n, 362), 22) * 10).clip(0, 1.3)
    env = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.1) / 0.09)
    swish = bandpass(white(n, 363), 900, 4000, 1) * np.sin(np.pi * np.clip(t / 0.28, 0, 1)) ** 2 * 0.7
    y = (x * flut * env * 0.8 + swish) * np.minimum(1, np.maximum(0, (0.4 - t) / 0.08))
    return norm(fade(y.astype(np.float32), 0.005, 0.08))


SYNTH = {
    'wind_storm': s_wind_storm, 'cab_heater': s_cab_heater, 'kitchen_warm': s_kitchen_warm, 'cold_pocket': s_cold_pocket,
    'morning_air': s_morning_air, 'forest_air': s_forest_air, 'plow_engine': s_plow_engine, 'radio_static': s_radio_static,
    'wind_gust': s_wind_gust, 'snow_slide': s_snow_slide, 'snow_burst': s_snow_burst, 'snow_pour': s_snow_pour, 'thud_soft': s_thud_soft,
    'metal_creak': s_metal_creak, 'metal_bang': s_metal_bang, 'plastic_snap': s_plastic_snap, 'ice_chip': s_ice_chip, 'ice_crunch': s_ice_crunch,
    'snow_step': s_snow_step, 'shovel_dig': s_shovel_dig, 'pole_punch': s_pole_punch, 'glove_rustle': s_glove_rustle, 'door_thump': s_door_thump,
    'phone_tap': s_phone_tap, 'phone_dial': s_phone_dial, 'battery_beep': s_battery_beep, 'dog_bark': s_dog_bark, 'radio_on': s_radio_on,
    'wheeze': s_wheeze, 'bike_bell': s_bike_bell, 'flash_chime': s_flash_chime, 'mirror_shine': s_mirror_shine, 'drip': s_drip,
    'whoosh_cut': s_whoosh_cut, 'heartbeat': s_heartbeat, 'zipper': s_zipper, 'car_horn': s_car_horn, 'scarf_pull': s_scarf_pull,
}


def lib_file(prefix):
    hits = sorted(LIB.glob(f'{prefix}-*.mp3'))
    if not hits:
        raise SystemExit(f'library clip {prefix} missing')
    return hits[0]


def main():
    want = set(sys.argv[1:])
    LIB.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    for name, spec in CLIPS.items():
        if want and name not in want:
            continue
        prompt, secs = spec['prompt'], spec['secs']
        out = clip_path(name, prompt, secs)
        if 'lib' in spec:
            src = lib_file(spec['lib'])
            if src.resolve() != out.resolve():
                shutil.copyfile(src, out)
            print(f'  copied   {name:>14}  <- {src.name}')
            continue
        secs_arg = secs if name in ('wind_storm', 'cab_heater', 'kitchen_warm', 'cold_pocket', 'morning_air', 'forest_air', 'plow_engine', 'radio_static') else None
        x = SYNTH[name](secs_arg) if secs_arg else SYNTH[name]()
        write_mp3(out, x, 0.92)
        print(f'  synth    {name:>14}  {len(x) / SR:5.2f}s  {out.name}')
    if not want or 'score' in want:
        from make_score import make_score
        x = make_score()
        out = clip_path(MUSIC['name'], MUSIC['prompt'], MUSIC['secs'])
        write_mp3(out, x, 0.9, '192k')
        print(f'  synth    {"score":>14}  {len(x) / SR:5.2f}s  {out.name}')
    # stale files for this episode's names with other hashes
    keep = {clip_path(n, s['prompt'], s['secs']).name for n, s in CLIPS.items()} | {clip_path(MUSIC['name'], MUSIC['prompt'], MUSIC['secs']).name}
    print(f'done in {time.time() - t0:.1f}s, {len(keep)} clips for snow-buried')


if __name__ == '__main__':
    main()
