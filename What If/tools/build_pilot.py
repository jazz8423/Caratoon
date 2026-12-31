"""Build the cinematic pilot: shot list, timeline, episode JSON and a stitched audio bed.

The pilot is four real stretches of the supplied voiceover, cut together as a preview:
  A 0:00.0-0:15.4   the drive, the box, the promise
  B 4:24.8-4:45.4   buried: why nobody heard (science)
  C 9:30.6-9:48.0   the mirror signal
  D 10:16.2-10:37.3 the rescue
It exists to approve the new look and motion before the full 10:37 rebuild.

python tools/build_pilot.py
"""
import json, subprocess
from pathlib import Path

FPS = 30
ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / 'studio'
EP = STUDIO / 'src' / 'episodes' / 'snow-pilot'
PUB = STUDIO / 'public' / 'snow-pilot'
OUT = STUDIO / 'out' / 'snow-pilot'
for p in (EP, PUB, OUT):
    p.mkdir(parents=True, exist_ok=True)

# acts: (source start seconds, source end seconds) — the end is trimmed to whole frames below
ACTS = [(0.0, 15.38), (264.80, 285.40), (570.60, 589.50), (616.18, 637.30)]
# each shot that is not the first of its act opens with a quiet establishing hold (no VO) before its line begins,
# the way the reference lets a new set breathe: +1.6 s -> 11.8 cuts/min instead of 15.8
HOLD = 48

HUD_A = {'title': 'MONTANA', 'rows': [['TIME', '2:00 AM'], ['OUTSIDE', '-14°F']]}
HUD_B = {'title': 'BURIED', 'rows': [['AIR POCKET', 'LOW'], ['OUTSIDE', '-14°F']], 'danger': True}
HUD_D = {'title': 'RESCUE', 'rows': [['DEPTH', '15 FT'], ['ABOVE', 'VOICES']]}

# src = [start, end] in the source voiceover; scene + p feed the scene map
SHOTS = [
    # ---- A: the drive -------------------------------------------------------------------------
    dict(id='A1', src=(0.00, 2.16), size='wide', note='Night pass: the SUV pushes through the storm.',
         scene='pass', p=dict(cap='THE HEATER IS SET TO 72 DEGREES', hud=HUD_A, weather='night', fog=0.9,
                              card=dict(at=8, hold=44, title='2:00 AM', sub='MOUNTAIN PASS · MONTANA', size=120))),
    dict(id='A2', src=(2.16, 5.62), size='medium', note='Cab: the storm streams past the windshield.',
         scene='cab', p=dict(cap='A HEAVY WINTER SNOWSTORM HITS THE WINDSHIELD', hud=HUD_A, weather='night')),
    dict(id='A3', src=(5.62, 9.80), size='wide', note='The SUV drives north, headlights in the snow.',
         scene='road', p=dict(cap='DRIVING NORTH THROUGH A MOUNTAIN PASS', hud=HUD_A, weather='night', fog=0.8)),
    dict(id='A4', src=(9.80, 12.34), size='close', note='Passenger seat: the wrapped box.',
         scene='seat', p=dict(cap='ON THE PASSENGER SEAT SAT A WRAPPED BOX', hud=HUD_A, weather='night')),
    dict(id='A5', src=(12.34, 15.38), size='insert', note='The gift tag: FOR LEO, seven today.',
         scene='tag', p=dict(cap='A TOY TRAIN SET FOR YOUR SEVEN-YEAR-OLD SON, LEO', hud=HUD_A, weather='night')),
    # ---- B: buried, and the science ----------------------------------------------------------
    dict(id='B1', src=(264.80, 268.02), size='medium', note='Buried cab: he hammers the roof; the driver never heard.',
         scene='pocket', p=dict(cap='IT SEEMS IMPOSSIBLE THE DRIVER MISSED THAT MUCH NOISE', hud=HUD_B, weather='none', mode='bang',
                                card=dict(at=4, hold=30, title='WHY?', sub='SOUND IN SNOW', size=84, y=540, x=410))),
    dict(id='B2', src=(268.02, 271.02), size='diagram', note='Cutaway: sound leaving the buried car.',
         scene='diagram', p=dict(cap='UNTIL YOU LOOK AT HOW SNOW BLOCKS SOUND', hud=HUD_B, weather='none', mode='cutaway')),
    dict(id='B3', src=(271.02, 276.30), size='macro', note='Macro: ice crystals and trapped air pockets.',
         scene='crystals', p=dict(cap='DEEP FRESH SNOW IS FULL OF MILLIONS OF TINY AIR POCKETS', hud=HUD_B, weather='none')),
    dict(id='B4', src=(276.30, 279.78), size='diagram', note='Meter: the wave dies in packed snow.',
         scene='diagram', p=dict(cap='ONE OF THE BEST NATURAL SOUND BLOCKERS ON EARTH', hud=HUD_B, weather='none', mode='meter')),
    dict(id='B5', src=(279.78, 282.12), size='medium', note='He shouts; the sound never reaches the road.',
         scene='pocket', p=dict(cap='INSTEAD OF LETTING SOUND WAVES REACH THE ROAD', hud=HUD_B, weather='none', mode='shout')),
    dict(id='B6', src=(282.12, 285.40), size='diagram', note='The air spaces soak up the noise.',
         scene='layers', p=dict(cap='THOSE TINY AIR SPACES TRAP AND SOAK UP THE NOISE', hud=HUD_B, weather='none')),
    # ---- C: the mirror -----------------------------------------------------------------------
    dict(id='C1', src=(570.60, 573.00), size='medium', note='Shoulder braced against the bent frame.',
         scene='brace', p=dict(cap='BRACING YOUR SHOULDER AGAINST THE BENT METAL FRAME', hud=HUD_B, weather='none')),
    dict(id='C2', src=(573.00, 578.34), size='close', note='He grabs the side mirror and snaps it off.',
         scene='mirror', p=dict(cap="YOU GRAB THE CAR'S SIDE MIRROR AND SNAP IT OFF", hud=HUD_B, weather='none')),
    dict(id='C3', src=(578.34, 582.84), size='close', note='Two bruised hands tilt the glass into the beam.',
         scene='hold', p=dict(cap='HOLDING THE GLASS WITH BOTH STIFF, BRUISED HANDS', hud=HUD_B, weather='none')),
    dict(id='C4', src=(582.84, 589.50), size='wide', note='The reflection climbs the gap toward the pines.',
         scene='aim', p=dict(cap='YOU AIM THE BRIGHT REFLECTION THROUGH THE NARROW GAP', hud=HUD_B, weather='night',
                             card=dict(at=38, hold=34, title='SIGNAL', sub='THROUGH THE GAP', size=96, y=176))),
    # ---- D: the rescue -----------------------------------------------------------------------
    dict(id='D1', src=(616.18, 622.02), size='close', note='The search pole punches through beside his face.',
         scene='pole', p=dict(cap='A LONG METAL SEARCH POLE PUNCHES THROUGH THE SNOW CEILING', hud=HUD_D, weather='none')),
    dict(id='D2', src=(622.02, 626.18), size='wide', note='Shovels dig fast overhead; snow rains down.',
         scene='shovels', p=dict(cap='RIGHT AFTER THAT YOU HEAR SHOVELS DIGGING FAST', hud=HUD_D, weather='none')),
    dict(id='D3', src=(626.18, 631.46), size='medium', note='A voice through the ice: we see you.',
         scene='voice', p=dict(cap="HANG ON, BUDDY — WE SEE YOU! WE'RE COMING DOWN!", hud=HUD_D, weather='none',
                               card=dict(at=30, hold=40, title='WE SEE YOU', sub='', size=88, y=170))),
    dict(id='D4', src=(631.46, 633.52), size='pov', note='The hole breaks open to blue sky.',
         scene='hole', p=dict(cap='A HOLE BREAKS OPEN TO THE BLUE SKY', hud=HUD_D, weather='none')),
    dict(id='D5', src=(633.52, 637.30), size='wide', note='Gloved hands pull him up into the light.',
         scene='pull', p=dict(cap='TWO GLOVED HANDS PULL YOU UP OUT OF THE SNOW', hud=HUD_D, weather='day',
                              card=dict(at=62, hold=44, title='PULLED FREE', sub='', size=108, y=640))),
]

# ---- timeline -------------------------------------------------------------------------------
def frames(sec):
    return int(round(sec * FPS))

segments, shots, fx = [], [], []
offset = 0
act_offsets = []   # (global start, source start, frames incl. holds, source frames, shot count)
act_shots = []     # shots grouped per act
act_of = {}
for ai, (a, b) in enumerate(ACTS):
    grp = [s for s in SHOTS if a - 1e-6 <= s['src'][0] < b - 1e-6]
    act_shots.append(grp)
    for s in grp:
        act_of[s['id']] = ai
    n_vo = frames(b - a)
    n_total = n_vo + HOLD * (len(grp) - 1)
    act_offsets.append((offset, a, n_total, n_vo))
    offset += n_total
TOTAL = offset

for ai, grp in enumerate(act_shots):
    off, sa, n_total, n_vo = act_offsets[ai]
    cursor = off
    for j, s in enumerate(grp):
        a, b = s['src']
        vo = 0 if j == 0 else HOLD
        f0 = cursor
        f1 = off + n_total if j == len(grp) - 1 else f0 + vo + frames(b - a)
        key = int((f1 - f0) * 0.55)
        segments.append({'shot': s['id'], 'a': f0, 'b': f1, 't0': 0, 't1': f1 - f0, 'vo': vo,
                         'line': s['p'].get('cap', '').lower()})
        shots.append({'id': s['id'], 'size': s['size'], 'key': key, 'len': f1 - f0, 'first': f0,
                      'line': s['p'].get('cap', '').lower(), 'note': s['note']})
        cursor = f1
# one gold flash on each act seam (the reference's card cut), plus a soft shake when the pole lands
for off, sa, n_total, n_vo in act_offsets[1:]:
    fx.append({'kind': 'flash', 'color': '#FFF0C8', 'o': 0.6, 'f': off})
fx.append({'kind': 'shake', 'amp': 10, 'len': 8, 'f': segments[15]['a'] + segments[15]['vo'] + 16})
fx.sort(key=lambda e: e['f'])

timeline = {
    'slug': 'snow-pilot',
    'title': 'SNOW PILOT',
    'fps': FPS,
    'total': TOTAL,
    'segments': segments,
    'shots': shots,
    'fx': fx,
    'audio': {
        'voice': 'snow-pilot/voice.wav',
        'sfx': 'snow-pilot/sfx.wav',
        'music': 'snow-pilot/music.wav',
        'voiceVol': 0.8, 'sfxVol': 0.6731, 'musicVol': 0.1578,
    },
}
(EP / 'timeline.json').write_text(json.dumps(timeline, indent=1), encoding='utf-8')

seg_by_shot = {x['shot']: x for x in segments}
shotdefs = {'shots': {s['id']: {'scene': s['scene'], 'p': s['p'], 'vo': seg_by_shot[s['id']]['vo']} for s in SHOTS}}
(EP / 'shotdefs.json').write_text(json.dumps(shotdefs, indent=1), encoding='utf-8')

src_ep = json.loads((STUDIO / 'src' / 'episodes' / 'snow-buried' / 'episode.json').read_text(encoding='utf-8'))
sci = [x for x in src_ep['science'] if 'sound' in x['claim'].lower() or 'black ice' in x['claim'].lower()]
episode = {
    'id': 'SnowPilot', 'slug': 'snow-pilot', 'topic': 'buried in snow with no way out (cinematic pilot)',
    'title': ['WHAT IF YOU WERE', 'BURIED IN SNOW WITH NO WAY OUT?'], 'fps': FPS,
    'lead': 0, 'tail': 0, 'end': TOTAL,
    'script': [{'beat': 'PILOT', 'text': 'A four-scene pilot of the rebuilt snow-buried episode: the drive, the buried science, the mirror, the rescue.'}],
    'science': sci, 'cast': ['Dad', 'Leo', 'Sarah', 'Handler', 'Rescuer'],
    'shots': [], 'edit': [], 'fx': [],
}
(EP / 'episode.json').write_text(json.dumps(episode, indent=1), encoding='utf-8')

print(f'pilot: {TOTAL} frames = {TOTAL / FPS:.2f} s, {len(segments)} shots')
for s in shots:
    print(f"  {s['id']:3s} f{s['first']:5d}-{s['first'] + s['len']:5d}  {s['len'] / FPS:5.2f}s  {s['note']}")

# ---- audio: the same four windows from the real stems --------------------------------------
def stitch_voice(dst):
    """Voice: every shot's own line (source slice) with HOLD seconds of silence after it inside its act,
    so each line starts after its shot's establishing hold. Act C's last line stops before the next phrase."""
    chains, labels = [], []
    i = 0
    for ai, grp in enumerate(act_shots):
        sa, sb = ACTS[ai]
        for j, s in enumerate(grp):
            a, b = s['src']
            if j == len(grp) - 1:
                b = sb
            cut = 0.10 if (ai == 2 and j == len(grp) - 1) else 0.0
            keep = (b - a) - cut
            fo = 0.05
            pad_sec = (HOLD / FPS if j < len(grp) - 1 else 0.0) + cut
            pad = f',apad=pad_dur={pad_sec:.4f}' if pad_sec > 0 else ''
            chains.append(
                f'[{0}:a]atrim=start={a:.6f}:end={a + keep:.6f},asetpts=PTS-STARTPTS,'
                f'afade=t=in:st=0:d=0.03,afade=t=out:st={max(0, keep - fo):.3f}:d={fo:.2f}{pad}[v{i}]'
            )
            labels.append(f'[v{i}]')
            i += 1
    filt = ';'.join(chains) + ';' + ''.join(labels) + f'concat=n={len(labels)}:v=0:a=1[out]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(STUDIO / 'public' / 'snow-buried' / 'voice.wav'),
                    '-filter_complex', filt, '-map', '[out]', '-ar', '48000', '-ac', '2', str(dst)], check=True)


def source_duration(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def stitch_bed(src, dst):
    """SFX / score: one continuous stretch per act, extended by the holds so the beds never drop during a pre-roll.
    An act window that runs past the end of the stem (act D's holds) is continued with the lead-in just before it."""
    total_src = source_duration(src)
    labels, chains = [], []
    for ai, (off, sa, n_total, n_vo) in enumerate(act_offsets):
        dur = n_total / FPS
        end = sa + dur
        if end <= total_src - 0.01:
            chains.append(
                f'[{0}:a]atrim=start={sa:.6f}:end={end:.6f},asetpts=PTS-STARTPTS,'
                f'afade=t=in:st=0:d=0.10,afade=t=out:st={max(0, dur - 0.12):.3f}:d=0.12[a{ai}]'
            )
        else:
            short = end - total_src
            chains.append(f'[{0}:a]atrim=start={sa:.6f}:end={total_src:.6f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.10[p{ai}a]')
            chains.append(f'[{0}:a]atrim=start={sa - short:.6f}:end={sa:.6f},asetpts=PTS-STARTPTS,'
                          f'afade=t=in:st=0:d=0.25,afade=t=out:st={max(0, short - 0.12):.3f}:d=0.12[p{ai}b]')
            chains.append(f'[p{ai}a][p{ai}b]concat=n=2:v=0:a=1,aformat=sample_rates=48000:channel_layouts=stereo[a{ai}]')
        labels.append(f'[a{ai}]')
    filt = ';'.join(chains) + ';' + ''.join(labels) + f'concat=n={len(labels)}:v=0:a=1[out]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-filter_complex', filt, '-map', '[out]',
                    '-ar', '48000', '-ac', '2', str(dst)], check=True)


stitch_voice(PUB / 'voice.wav')
stitch_bed(STUDIO / 'public' / 'snow-buried' / 'sfx.wav', PUB / 'sfx.wav')
stitch_bed(STUDIO / 'public' / 'snow-buried' / 'music.wav', PUB / 'music.wav')
print('audio stitched:', [p.name for p in PUB.glob('*.wav')])
