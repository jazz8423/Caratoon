"""Shared helpers for the snow-buried shot list builders (pb_1..pb_4)."""
beats = []

def R(mode, **k): return ('road', dict(mode=mode, **k))
def C(view, **k): return ('cab', dict(view=view, **k))
def S(**k): return ('side', k)
def PH(mode, **k): return ('phone', dict(mode=mode, **k))
def U(dad, **k): return ('under', dict(dad=dad, **k))
def CL(dad, **k): return ('close', dict(dad=dad, **k))
VARIANTS = {'family', 'dadleo', 'sarah', 'sarahPhone', 'empty'}
def H(m, **k):
    d = {'variant': m} if m in VARIANTS else {'mode': m}
    d.update(k)
    return ('home', d)
def SC(mode, **k): return ('sci', dict(mode=mode, **k))
def RS(mode, **k): return ('res', dict(mode=mode, **k))

def B(cue, sp, size, note, look=None):
    beats.append({'cue': cue, 'scene': sp[0], 'p': sp[1], 'size': size, 'note': note, 'look': look})
