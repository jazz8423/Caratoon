"""Local fallback music bed for snow-buried: a 639 s cold cinematic ambient score (pads + felt piano + tension pulses),
sectioned to the story so gaps, swells and hits follow the picture. Pure numpy, no samples, no API."""
import numpy as np

from synth_lib import SR, put, osc, midi, piano_note, bell_note, musicbox_note, white, bandpass, lowpass, highpass, reverb, fade, norm

DUR = 639.0
BUF = None


def pad(t0, t1, notes, gain=0.1, atk=1.8, rel=2.2, swell=0.12, seed=0):
    dur = (t1 - t0) + rel
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    seg = np.zeros(n, dtype=np.float32)
    for i, m in enumerate(notes):
        f = midi(m)
        a = osc(f, dur, 'softsaw', detune=0.003, harmonics=6)
        b = osc(f, dur, 'softsaw', detune=-0.004, harmonics=6)
        c = osc(f, dur, 'sine')
        seg += (a + b) * 0.5 + c * 0.55
    env = np.ones(n, dtype=np.float32)
    na, nr = min(n, int(atk * SR)), min(n, int(rel * SR))
    env[:na] = np.linspace(0, 1, na, dtype=np.float32) ** 1.5
    env[n - nr:] *= np.linspace(1, 0, nr, dtype=np.float32) ** 1.5
    env *= (1 - swell) + swell * np.sin(2 * np.pi * 0.06 * t + seed)
    put(BUF, (seg * env * 0.16).astype(np.float32), t0, gain)


def sub(t0, t1, m, gain=0.2, atk=1.0, rel=1.2):
    dur = (t1 - t0) + rel
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = midi(m)
    seg = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.4)
    env = np.ones(n, dtype=np.float32)
    na, nr = min(n, int(atk * SR)), min(n, int(rel * SR))
    env[:na] = np.linspace(0, 1, na, dtype=np.float32)
    env[n - nr:] *= np.linspace(1, 0, nr, dtype=np.float32)
    put(BUF, (seg * env).astype(np.float32), t0, gain)


def pn(t, m, dur=3.4, gain=0.2, bright=0.7, seed=0):
    put(BUF, piano_note(midi(m), dur, bright, seed), t, gain)


def mb(t, m, dur=1.6, gain=0.15, seed=0):
    put(BUF, musicbox_note(midi(m), dur, seed), t, gain)


def bell(t, m, dur=2.0, gain=0.12, seed=0):
    put(BUF, bell_note(midi(m), dur, seed), t, gain)


def pulse(t0, t1, m, gain=0.1, step=0.5, length=0.22, acc=1.25):
    """Low spiccato ostinato: short soft-saw notes every `step` seconds, every 4th accented."""
    k = 0
    t = t0
    while t < t1 - 1e-6:
        n = int(length * SR)
        tt_ = np.arange(n, dtype=np.float32) / SR
        f = midi(m)
        y = np.zeros(n, dtype=np.float32)
        for h in range(1, 6):
            y += (np.sin(2 * np.pi * f * h * tt_) / h ** 1.4).astype(np.float32)
        env = np.exp(-tt_ / (length * 0.32)) * np.minimum(1, tt_ / 0.008)
        g = gain * (acc if k % 4 == 0 else 1.0) * (0.9 + 0.1 * ((k * 7) % 3))
        put(BUF, (y * env).astype(np.float32), t, g)
        t += step
        k += 1


def trem(t0, t1, notes, gain=0.08, rate=10.0, atk=2.0, rel=2.0):
    dur = (t1 - t0) + rel
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    seg = np.zeros(n, dtype=np.float32)
    for m in notes:
        seg += osc(midi(m), dur, 'softsaw', detune=0.002, harmonics=5)
    env = np.ones(n, dtype=np.float32)
    na, nr = min(n, int(atk * SR)), min(n, int(rel * SR))
    env[:na] = np.linspace(0, 1, na, dtype=np.float32)
    env[n - nr:] *= np.linspace(1, 0, nr, dtype=np.float32)
    env *= 0.55 + 0.45 * np.sin(2 * np.pi * rate * t)
    put(BUF, (seg * env * 0.14).astype(np.float32), t0, gain)


def thump(t, gain=0.3, f0=58, f1=36, tau=0.22, seed=0):
    n = int(0.7 * SR)
    tt_ = np.arange(n, dtype=np.float32) / SR
    f = f1 + (f0 - f1) * np.exp(-tt_ / 0.08)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-tt_ / tau)
    nz = lowpass(white(n, seed), 180) * np.exp(-tt_ / 0.09) * 1.5
    put(BUF, (y + nz).astype(np.float32), t, gain)


def swish(t, dur=1.2, gain=0.1, seed=0, lo=600, hi=5000):
    n = int(dur * SR)
    x = bandpass(white(n, seed + 3), lo, hi)
    env = np.sin(np.linspace(0, np.pi, n, dtype=np.float32)) ** 2
    put(BUF, (x * env).astype(np.float32), t, gain)


def hush(t0, t1, gain=0.05):
    n = int((t1 - t0) * SR)
    t = np.arange(n, dtype=np.float32) / SR
    x = bandpass(white(n, 77), 300, 2400, 1)
    env = np.minimum(1, t / 2.0) * np.minimum(1, (t[-1] - t) / 2.0)
    put(BUF, (x * env).astype(np.float32), t0, gain)


# chord notes (A minor / C major world)
A1, C2, D2, E2, F2, G2, A2, B2, C3, D3, E3, F3, G3, A3, B3 = 33, 36, 38, 40, 41, 43, 45, 47, 48, 50, 52, 53, 55, 57, 59
C4, D4, E4, F4, G4, A4, B4, C5, D5, E5, F5, G5, A5, B5, C6, D6, E6, G6, A6, B6, C7 = 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 91, 93, 95, 96


def build():
    global BUF
    BUF = np.zeros(int(DUR * SR), dtype=np.float32)

    # ---- 0-6.4 cold open: night road, slow tension ------------------------------------------------
    sub(0.0, 6.3, A1, 0.16, 1.5, 0.5)
    pad(0.2, 6.1, [A2, E3, A3, C4], 0.075, 1.6, 0.6, 0.2)
    for i, (t, m) in enumerate([(0.6, A4), (1.9, E5), (3.1, C5), (4.2, B4), (5.2, A4)]):
        pn(t, m, 3.0, 0.17, 0.55, 10 + i)
    trem(2.0, 6.0, [E5, A5], 0.03, 9.0, 2.0, 0.6)
    swish(5.4, 1.2, 0.08, 1)  # into the title

    # ---- 9.7-15.3 gift box / warm theme (C major) -------------------------------------------------
    pad(9.9, 14.9, [C3, G3, E4], 0.08, 1.0, 1.6)
    for i, (t, m) in enumerate([(10.0, C5), (10.55, E5), (11.1, G5), (11.9, E5), (12.5, F5), (13.05, A5), (13.6, G5), (14.3, E5)]):
        mb(t, m, 1.8, 0.16, 20 + i)
    for i, (t, m) in enumerate([(10.1, C3), (11.2, F2), (12.4, A2), (13.5, C3)]):
        pn(t, m, 3.2, 0.16, 0.5, 30 + i)

    # ---- 15.3-30.4 family morning (F - C - G - Am) ------------------------------------------------
    prog = [(15.4, 19.0, [F2, C3, A3, C4, F4], F3), (19.0, 22.6, [C3, G3, C4, E4, G4], C3), (22.6, 26.4, [G2, D3, G3, B3, D4], G3), (26.4, 30.2, [A2, E3, A3, C4, E4], A3)]
    for k, (a, b, ch, root) in enumerate(prog):
        pad(a, b - 0.2, ch, 0.075, 0.9, 1.4, 0.12, k)
        for j in range(int((b - a) / 0.5)):
            tt_ = a + j * 0.5
            if tt_ < b - 0.15:
                note = [ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 12][j % 4]
                pn(tt_, note, 1.8, 0.11, 0.6, 40 + k * 10 + j)
        pn(a, root + 12, 3.0, 0.15, 0.45, 60 + k)
    for i, (t, m) in enumerate([(15.9, E5), (17.2, F5), (18.4, C5), (20.0, D5), (21.3, E5), (23.0, D5), (24.4, B4), (26.8, C5), (28.2, E5), (29.4, A4)]):
        pn(t, m, 2.8, 0.15, 0.7, 70 + i)

    # ---- 30.4-62 curve, slide, guardrail, fall (Dm -> Am tension) ---------------------------------
    sub(30.5, 46.0, D2, 0.17, 1.0, 0.8)
    pad(30.6, 45.8, [D2, A2, D3, F3, A3], 0.085, 1.0, 1.0, 0.2, 3)
    pulse(30.8, 46.0, D2, 0.13, 0.5)
    trem(32.0, 45.5, [A4, D5], 0.045, 11.0, 3.0, 1.0)
    sub(46.0, 62.0, A1, 0.2, 0.4, 0.4)
    pad(46.0, 60.5, [A1, E2, A2, C3, E3], 0.1, 0.4, 0.8, 0.25, 4)
    pulse(46.0, 60.4, A1, 0.16, 0.375, 0.2, 1.35)
    pulse(46.0, 60.4, A2, 0.07, 0.75, 0.2)
    trem(48.0, 60.2, [E5, A5, B5], 0.055, 12.0, 2.0, 0.4)
    for t in [53.9, 56.3, 60.0]:  # guardrail hit, fall, edge
        thump(t, 0.34, 64, 34, 0.32, int(t))
    swish(55.6, 2.6, 0.1, 5, 400, 3000)  # falling air

    # ---- 62-72 crash and the avalanche --------------------------------------------------------------
    thump(61.6, 0.4, 62, 30, 0.45, 3)
    swish(62.0, 3.0, 0.12, 6, 300, 2500)
    sub(62.0, 70.6, D2, 0.13, 1.0, 2.5)
    pad(62.4, 70.0, [D2, A2, E3], 0.06, 2.0, 2.4, 0.2, 5)
    for i, (t, m) in enumerate([(64.8, D5), (66.6, C5), (68.4, A4)]):
        pn(t, m, 3.4, 0.12, 0.5, 90 + i)
    thump(68.5, 0.2, 50, 30, 0.5, 9)  # snow settles

    # ---- 72-124 trapped in the cab: cold, sparse ----------------------------------------------------
    sub(72.0, 105.0, A1, 0.12, 1.5, 2.0)
    pad(72.4, 88.0, [A1, E2, A2, E3], 0.065, 2.5, 2.5, 0.15, 6)
    pad(88.0, 104.5, [F2, C3, G3, A3, C4], 0.06, 2.5, 3.0, 0.2, 7)
    pad(104.5, 125.0, [A1, E2, B2, E3, G3], 0.06, 2.5, 2.0, 0.2, 8)
    for i, (t, m) in enumerate([(73.2, A4), (76.5, E4), (80.0, C5), (84.2, B4), (88.8, A4), (93.0, F4), (97.8, E4), (101.5, C5), (106.0, B4), (110.5, A4), (116.0, E4), (120.5, D4)]):
        pn(t, m, 3.8, 0.13, 0.5, 100 + i)
    for i in range(30):  # slow muffled clock pulse
        t = 74.0 + i * 1.75
        if t < 123:
            thump(t, 0.045 + 0.015 * (i % 2), 52, 40, 0.08, 200 + i)

    # ---- 124-144 escape through the window --------------------------------------------------------------
    sub(124.3, 143.0, A1, 0.14, 0.6, 1.0)
    pad(124.4, 143.6, [A1, E2, A2, C3, E3], 0.075, 0.8, 1.4, 0.2, 9)
    pulse(124.4, 143.6, A1, 0.13, 0.5)
    for i, (t, m) in enumerate([(124.6, E5), (127.6, D5), (131.2, C5), (135.4, B4), (139.0, A4)]):
        pn(t, m, 3.0, 0.13, 0.6, 120 + i)
    trem(134.0, 143.4, [A4, E5], 0.035, 10.0, 3.0, 0.8)

    # ---- 144-155 science: snow crystals (curious, clean) ------------------------------------------------
    hush(144.2, 155.0, 0.05)
    pad(144.3, 154.6, [C3, G3, D4, E4], 0.05, 1.2, 1.6, 0.15, 11)
    for i, (t, m) in enumerate([(144.5, E6), (145.4, B5), (146.3, G5), (147.5, D6), (148.4, B5), (149.3, G5), (150.8, E6), (151.6, D6), (152.5, C6), (153.4, G5)]):
        bell(t, m, 1.8, 0.07, 130 + i)

    # ---- 155-177 chipping out / starting to climb: tension back -----------------------------------------
    sub(155.2, 177.2, A1, 0.15, 0.6, 1.0)
    pad(155.4, 177.0, [A1, E2, A2, E3, G3], 0.075, 0.8, 1.2, 0.2, 12)
    pulse(155.4, 177.0, A1, 0.125, 0.5)
    pulse(162.0, 177.0, A2, 0.05, 0.5)
    trem(164.0, 176.6, [E5, A5], 0.035, 10.0, 8.0, 0.6)
    for i, (t, m) in enumerate([(157.2, E5), (160.4, D5), (165.0, C5), (169.4, B4), (173.2, A4)]):
        pn(t, m, 3.0, 0.12, 0.55, 140 + i)

    # ---- 177-186 avalanche & buried alive: near silence ----------------------------------------------------
    pad(177.4, 183.0, [A1, E2, B2], 0.06, 1.4, 2.6, 0.3, 13)
    thump(179.3, 0.32, 52, 28, 0.5, 14)
    swish(179.6, 4.2, 0.1, 15, 200, 1800)
    sub(184.0, 187.0, A1, 0.06, 0.8, 2.0)

    # ---- 186-205 three hours later: shivering cold -----------------------------------------------------------------
    pad(186.2, 205.2, [A1, E2, A2, B2], 0.06, 2.0, 2.0, 0.25, 16)
    trem(187.0, 204.0, [E5, B5, E6], 0.024, 13.0, 3.0, 2.0)
    for i in range(11):
        thump(188.0 + i * 1.6, 0.05, 50, 38, 0.08, 300 + i)
    for i, (t, m) in enumerate([(189.5, A4), (193.6, E4), (196.4, C5), (200.0, B4)]):
        pn(t, m, 3.6, 0.11, 0.45, 150 + i)

    # ---- 205-233 the list and memories (warm theme, in pieces) ------------------------------------------------------
    pad(205.2, 221.0, [F2, C3, A3, C4, F4], 0.075, 1.2, 1.6, 0.12, 17)
    for i, (t, m) in enumerate([(205.6, C5), (206.2, F5), (206.8, A5), (207.6, G5), (208.4, F5), (209.2, C5), (210.5, D5), (211.1, F5), (211.8, A5), (212.6, G5), (213.4, E5), (214.4, C5), (216.4, F5), (217.0, A5), (217.7, C6), (218.5, A5), (219.3, G5), (220.2, F5)]):
        pn(t, m, 2.4, 0.14, 0.65, 160 + i)
        if i % 3 == 0:
            pn(t, [C3, A2, F2][(i // 3) % 3], 2.8, 0.12, 0.45, 190 + i)
    pad(221.0, 232.6, [D3, A3, E4, G4], 0.055, 1.6, 2.0, 0.15, 18)
    for i, (t, m) in enumerate([(221.8, D5), (223.2, A4), (226.0, C5), (228.6, A4), (231.0, E4)]):
        pn(t, m, 3.2, 0.11, 0.5, 205 + i)

    # ---- 233-264 the plow passes over: tension, then hollow -----------------------------------------------------------
    sub(233.0, 256.0, A1, 0.16, 0.8, 0.6)
    pad(233.0, 256.0, [A1, E2, A2, C3, E3], 0.085, 1.0, 0.8, 0.25, 19)
    pulse(233.0, 256.0, A1, 0.145, 0.5)
    pulse(238.0, 256.0, A2, 0.06, 0.25, 0.16)
    trem(238.0, 255.8, [E5, A5, B5], 0.05, 11.0, 4.0, 0.4)
    sub(256.0, 265.0, A1, 0.1, 0.5, 1.0)
    pad(256.0, 264.6, [A2, E3, B3], 0.055, 0.8, 2.0, 0.2, 20)
    for i, (t, m) in enumerate([(257.0, E5), (259.6, C5), (262.2, A4)]):
        pn(t, m, 3.2, 0.1, 0.45, 215 + i)

    # ---- 264.7-285 science: snow acoustics (quiet, airy, bell pings) -----------------------------------------------------
    hush(264.9, 285.0, 0.06)
    pad(265.0, 284.4, [C3, G3, D4, G4], 0.048, 1.6, 2.0, 0.15, 21)
    for i in range(13):
        bell(265.6 + i * 1.55, [G5, E6, D6, C6][i % 4], 1.6, 0.05 + 0.02 * (i % 2), 220 + i)

    # ---- 285-300 the plow drives away; despair ---------------------------------------------------------------------------
    sub(285.4, 299.6, A1, 0.1, 1.2, 2.0)
    pad(285.6, 299.6, [A1, E2, A2, C3], 0.06, 2.0, 2.4, 0.2, 22)
    for i, (t, m) in enumerate([(286.6, E5), (289.0, A4), (290.2, C5), (293.8, B4), (295.6, E4), (297.4, A4)]):
        pn(t, m, 3.6, 0.12, 0.5, 230 + i)

    # ---- 300-330 dawn: fragile hope ------------------------------------------------------------------------------------------
    sub(300.0, 330.0, C2, 0.1, 2.0, 2.0)
    pad(300.2, 308.0, [C3, G3, C4, E4], 0.06, 2.0, 2.0, 0.15, 23)
    pad(308.0, 317.5, [F2, C3, A3, E4], 0.065, 1.8, 2.0, 0.15, 24)
    pad(317.5, 330.0, [A2, E3, G3, C4], 0.06, 1.8, 2.4, 0.18, 25)
    for i, (t, m) in enumerate([(300.8, E5), (302.2, G5), (304.0, A5), (305.8, G5), (307.6, E5), (309.4, D5), (311.0, C5), (313.0, E5), (315.0, F5), (317.2, E5), (319.2, D5), (321.0, C5), (323.0, B4), (325.2, A4), (327.4, C5), (329.2, E5)]):
        pn(t, m, 3.0, 0.15, 0.65, 240 + i)
        if i % 2 == 0:
            pn(t, [C3, F2, A2, C3][(i // 2) % 4], 3.0, 0.1, 0.4, 270 + i)

    # ---- 330-362 climbing, the snow sagging: hope braided with fear -------------------------------------------------------------
    pad(330.0, 345.0, [A2, E3, A3, C4, E4], 0.06, 1.4, 1.6, 0.2, 26)
    pad(345.0, 353.0, [F2, C3, G3, A3, C4], 0.065, 1.4, 1.6, 0.2, 27)
    pad(353.0, 362.0, [D2, A2, E3, F3, A3], 0.075, 0.6, 0.8, 0.3, 28)
    sub(338.0, 353.0, E2, 0.1, 1.0, 1.0)
    pulse(345.0, 353.0, E2, 0.08, 0.5)
    pulse(353.0, 361.6, D2, 0.13, 0.375)
    trem(352.0, 361.6, [A4, D5, E5], 0.055, 12.0, 1.5, 0.4)
    for i, (t, m) in enumerate([(333.4, A4), (335.4, C5), (337.2, E5), (339.4, D5), (341.0, C5), (343.0, A4), (345.4, C5), (347.0, E5), (348.8, F5), (350.4, E5)]):
        pn(t, m, 2.8, 0.14, 0.62, 280 + i)

    # ---- 362-372 he drops; it is out of reach ----------------------------------------------------------------------------------
    sub(362.0, 372.0, A1, 0.12, 0.8, 1.6)
    pad(362.2, 371.6, [A1, E2, A2, C3], 0.06, 1.2, 2.4, 0.2, 29)
    for i, (t, m) in enumerate([(364.4, E4), (367.4, D4), (370.2, C4)]):
        pn(t, m, 3.8, 0.12, 0.45, 300 + i)

    # ---- 372-400 giving up: the quietest, tenderest music ---------------------------------------------------------------------------
    sub(372.0, 399.0, A1, 0.09, 2.0, 2.5)
    pad(372.2, 384.0, [A2, E3, A3, B3, C4], 0.055, 2.2, 2.6, 0.2, 30)
    pad(384.0, 399.0, [F2, C3, E3, G3, A3], 0.05, 2.2, 3.0, 0.2, 31)
    for i, (t, m) in enumerate([(374.4, A4), (377.8, C5), (381.0, B4), (385.0, A4), (388.6, E4), (392.2, G4), (395.6, A4)]):
        pn(t, m, 4.2, 0.13, 0.42, 310 + i)
    trem(390.0, 398.4, [A5, E5], 0.018, 8.0, 4.0, 2.0)

    # ---- 400-430 stopping shivering / the clinical cold -------------------------------------------------------------------------------
    sub(400.0, 429.6, A1, 0.11, 1.6, 2.0)
    pad(400.2, 414.0, [A1, E2, A2, C3, E3], 0.055, 2.0, 2.2, 0.2, 32)
    pad(414.0, 429.6, [D2, A2, D3, F3, A3], 0.055, 1.8, 2.0, 0.18, 33)
    for i in range(17):
        t = 401.2 + i * 1.7
        if t < 429:
            thump(t, 0.055 - 0.001 * i, 48, 36, 0.1, 320 + i)
    for i, (t, m) in enumerate([(403.4, C5), (407.8, B4), (411.6, A4), (415.4, D5), (419.6, C5), (423.2, A4), (426.4, F4)]):
        pn(t, m, 3.8, 0.1, 0.42, 330 + i)
    trem(415.0, 428.4, [A5, D6], 0.02, 9.0, 4.0, 1.6)

    # ---- 430-460 memories: the warm theme, full (F - C - G - Am) -----------------------------------------------------------------------------
    prog = [(430.8, 435.4, [F2, C3, A3, C4, F4], F3), (435.4, 439.8, [C3, G3, C4, E4, G4], C3), (439.8, 444.0, [G2, D3, G3, B3, D4], G3), (444.0, 448.2, [A2, E3, A3, C4, E4], A3), (448.2, 452.4, [F2, C3, A3, C4, F4], F3), (452.4, 459.4, [A2, E3, A3, B3, C4], A3)]
    for k, (a, b, ch, root) in enumerate(prog):
        pad(a, b - 0.15, ch, 0.085, 0.8, 1.6, 0.12, 34 + k)
        for j in range(int((b - a) / 0.375)):
            tt_ = a + j * 0.375
            if tt_ < b - 0.1:
                pn(tt_, ch[2 + (j % 3)] + 12, 1.6, 0.11, 0.6, 340 + k * 20 + j)
        pn(a, root, 3.0, 0.14, 0.45, 380 + k)
    for i, (t, m) in enumerate([(431.2, A5), (431.8, C6), (432.4, A5), (433.2, F5), (434.0, G5), (435.8, E5), (436.6, G5), (437.4, C6), (438.4, B5), (439.6, G5), (440.6, A5), (441.4, B5), (442.2, D6), (443.2, B5), (444.6, C6), (445.4, A5), (446.2, E5), (447.2, G5), (448.6, A5), (449.4, C6), (450.4, A5), (451.4, F5), (453.0, E5), (454.2, C5), (455.8, B4), (457.2, A4)]):
        pn(t, m, 2.6, 0.15, 0.68, 400 + i)
    trem(448.0, 459.0, [E5, A5], 0.03, 7.0, 3.0, 2.4)

    # ---- 460-512 near death, the bark, the team walking away -------------------------------------------------------------------------------------
    sub(459.8, 482.0, A1, 0.09, 1.5, 2.0)
    pad(460.2, 476.0, [A1, E2, A2, C3, E3], 0.055, 2.0, 2.4, 0.2, 40)
    pad(476.0, 494.0, [F2, C3, G3, A3, C4], 0.055, 1.8, 2.2, 0.2, 41)
    pad(494.0, 512.5, [A1, E2, B2, E3], 0.055, 2.0, 2.2, 0.2, 42)
    for i in range(27):
        t = 461.0 + i * 1.7
        if t < 511:
            amp = 0.055 if t < 495 else max(0.012, 0.055 - (t - 495) * 0.0024)
            thump(t, amp, 48, 36, 0.1, 420 + i)
    for i, (t, m) in enumerate([(462.0, A4), (465.6, E4), (470.0, C5), (476.4, C5), (480.2, A4), (484.4, C5), (488.2, E5), (491.2, D5), (495.6, C5), (499.0, A4), (502.6, G4), (506.0, E4), (509.2, A4)]):
        pn(t, m, 3.6, 0.12, 0.5, 440 + i)
    for i, (t, m) in enumerate([(474.2, E6), (475.0, A6), (477.6, C6)]):  # first spark of hope on the bark
        bell(t, m, 2.2, 0.055, 470 + i)

    # ---- 512-534 body offline -> the resolve ---------------------------------------------------------------------------------------------------------
    sub(512.5, 524.0, A1, 0.11, 0.8, 1.0)
    pad(512.6, 524.0, [A1, E2, A2, D3], 0.055, 1.2, 1.2, 0.2, 43)
    sub(523.6, 534.4, F2, 0.13, 1.0, 0.4)
    pad(523.8, 534.2, [F2, C3, A3, C4, E4], 0.08, 1.4, 0.4, 0.3, 44)
    pad(528.0, 534.2, [G2, D3, B3, D4, G4], 0.07, 1.4, 0.4, 0.3, 45)
    for i, (t, m) in enumerate([(524.2, C5), (525.6, E5), (527.0, F5), (528.6, G5), (530.0, A5), (531.4, C6), (532.8, D6)]):
        pn(t, m, 2.4, 0.15 + 0.01 * i, 0.72, 480 + i)
    pulse(528.0, 534.4, G2, 0.09, 0.5)
    trem(528.0, 534.2, [D5, A5], 0.045, 11.0, 2.5, 0.3)

    # ---- 534.4-549 adrenaline: driving pulse, hits -----------------------------------------------------------------------------------------------
    hits = [534.4, 538.2, 542.0, 545.2]
    for k, t in enumerate(hits):
        thump(t, 0.36, 62, 32, 0.36, 490 + k)
        swish(t, 1.4, 0.08, 500 + k, 500, 5000)
    chords = [(534.4, 538.2, [D2, A2, D3, F3, A3]), (538.2, 542.0, [47, F3, B2, D3, F3]), (542.0, 545.2, [48, G2, C3, E3, G3]), (545.2, 549.0, [D2, A2, D3, F3, A3, E4])]
    for k, (a, b, ch) in enumerate(chords):
        pad(a, b - 0.05, ch, 0.085, 0.25, 0.5, 0.25, 50 + k)
        pulse(a, b, ch[0], 0.15, 0.25, 0.16, 1.3)
    trem(534.4, 548.6, [A5, D6, E6], 0.055, 12.0, 1.0, 0.5)

    # ---- 549-588 push up, mirror: insistent pulse, rising shimmer ---------------------------------------------------------------------------------------
    sub(549.0, 588.0, A1, 0.13, 0.5, 0.8)
    for k, (a, b, ch) in enumerate([(549.0, 562.0, [A1, E2, A2, C3, E3]), (562.0, 576.0, [F2, C3, A3, C4, E4]), (576.0, 588.0, [A2, E3, A3, C4, E4, A4])]):
        pad(a, b - 0.1, ch, 0.075, 0.6, 0.8, 0.2, 55 + k)
    pulse(549.0, 588.0, A1, 0.125, 0.5)
    pulse(560.0, 588.0, A2, 0.05, 0.25, 0.16)
    for i, (t, m) in enumerate([(550.2, E5), (553.0, C5), (556.0, D5), (559.2, E5), (562.4, F5), (565.0, A5), (568.0, G5), (571.0, E5), (574.0, F5), (577.0, A5), (580.0, C6), (583.0, E6)]):
        pn(t, m, 2.6, 0.14 + 0.004 * i, 0.68, 510 + i)
    trem(576.0, 588.0, [E6, A6, C7], 0.03, 12.0, 4.0, 0.4)
    swish(584.0, 4.0, 0.07, 520, 1500, 8000)
    for i, (t, m) in enumerate([(576.6, A6), (578.2, E6), (580.0, C6), (581.8, A6), (583.6, E6), (585.2, C7), (586.6, A6)]):
        bell(t, m, 2.0, 0.045, 530 + i)

    # ---- 588-616 the flash: rescue, hope blooms ---------------------------------------------------------------------------------------------------------------
    sub(588.0, 616.0, C2, 0.12, 0.6, 0.8)
    for k, (a, b, ch, root) in enumerate([(588.5, 595.5, [C3, G3, C4, E4, G4], C3), (595.5, 602.5, [G2, D3, G3, B3, D4], G3), (602.5, 609.5, [F2, C3, A3, C4, E4], F3), (609.5, 616.2, [G2, D3, G3, B3, D4, A4], G3)]):
        pad(a, b - 0.1, ch, 0.085, 0.5, 0.8, 0.2, 60 + k)
        pulse(a, b, root, 0.1, 0.5)
    for i, (t, m) in enumerate([(588.8, G5), (590.4, E5), (592.0, G5), (593.6, C6), (595.8, B5), (597.4, D6), (599.0, B5), (600.6, G5), (602.8, A5), (604.4, C6), (606.0, A5), (607.6, F5), (609.8, G5), (611.4, B5), (613.0, D6), (614.6, G5)]):
        pn(t, m, 2.8, 0.15, 0.7, 540 + i)
        if i % 2 == 0:
            pn(t, [C3, G2, F2, G2][(i // 2) % 4], 2.8, 0.11, 0.45, 570 + i)
    trem(600.0, 616.0, [D5, G5, B5], 0.04, 10.0, 6.0, 0.3)
    for i in range(7):  # the flashing signal
        bell(591.2 + i * 1.4, [E6, G6, C7][i % 3], 1.6, 0.05, 580 + i)

    # ---- 616-639 rescue, digging, hands: home in C major ----------------------------------------------------------------------------------------------------------
    sub(616.0, 637.0, C2, 0.13, 0.5, 3.0)
    for k, (a, b, ch, root) in enumerate([(616.0, 622.6, [C3, G3, C4, E4, G4], C3), (622.6, 628.6, [F2, C3, A3, C4, F4], F2), (628.6, 633.6, [A2, E3, A3, C4, E4], A3), (633.6, 635.8, [G2, D3, G3, B3, D4, G4], G3), (635.4, 638.8, [C2, C3, G3, C4, E4, G4, C5], C2)]):
        pad(a, b, ch, 0.095, 0.5, 3.2 if a > 635 else 1.0, 0.15, 70 + k)
        pulse(a, b, root, 0.085, 0.5)
    mel = [(616.4, E5), (617.2, G5), (618.0, C6), (619.0, B5), (620.0, G5), (621.2, A5), (622.8, C6), (623.6, A5), (624.4, F5), (625.6, A5), (626.6, C6), (628.8, E5), (629.6, A5), (630.6, C6), (631.8, B5), (633.0, A5), (634.2, G5), (635.2, E5), (636.2, C6), (637.2, E6)]
    for i, (t, m) in enumerate(mel):
        pn(t, m, 3.4, 0.18, 0.75, 600 + i)
        if i % 2 == 0:
            pn(t, [C3, F2, A2, G2, C3][(i // 2) % 5], 3.0, 0.12, 0.45, 630 + i)
    for i, (t, m) in enumerate([(616.5, G5), (619.5, C6), (623.0, A5), (626.5, F5), (630.0, E6), (633.5, D6), (636.0, C6)]):
        bell(t, m, 2.4, 0.055, 650 + i)
    return BUF


def make_score():
    x = build()
    x = reverb(x, decay=2.4, wet=0.16, seed=7, pre=0.025, damp=4200)
    # global safety fades + tail
    n = len(x)
    a, b = int(0.6 * SR), int(3.5 * SR)
    x[:a] *= np.linspace(0, 1, a, dtype=np.float32)
    x[-b:] *= np.linspace(1, 0, b, dtype=np.float32) ** 1.5
    return norm(x, 0.9)


if __name__ == '__main__':
    import time
    t0 = time.time()
    y = make_score()
    print('score', len(y) / SR, 's in', round(time.time() - t0, 1), 's')
