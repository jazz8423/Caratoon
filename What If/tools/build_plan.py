"""Builds the full shot list for snow-buried: writes episode.json + shotdefs.json.

Run from the studio folder:  python ..\\tools\\build_plan.py
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'studio' / 'src' / 'episodes' / 'snow-buried'
OUT = ROOT / 'out' / 'snow-buried'
FPS, LEAD = 30, 2

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pb_common import beats  # noqa: E402
import pb_1, pb_2, pb_3, pb_4  # noqa: F401,E402  (each adds its beats)

words = json.loads((EP / 'words.json').read_text(encoding='utf-8'))
aligned = json.loads((OUT / 'script_aligned.json').read_text(encoding='utf-8'))

# ---------------------------------------------------------------- frames
prev = -1
shots, edit, defs = [], [], {}
for k, b in enumerate(beats):
    cue = b['cue']
    f = 0 if k == 0 else max(prev + 1, round(words[cue]['s'] * FPS) - LEAD)
    sid = f'S{k + 1}'
    b['f'] = f
    prev = f

total = round((words[-1]['e'] + 1.2) * FPS)
if total <= prev + 30:
    total = prev + 60

for k, b in enumerate(beats):
    sid = f'S{k + 1}'
    nxt = beats[k + 1]['f'] if k + 1 < len(beats) else total
    length = nxt - b['f']
    key = max(1, min(length - 1, int(length * (0.62 if k == 0 else 0.55))))
    shots.append({'id': sid, 'size': b['size'], 'set': b['scene'], 'key': key, 'note': b['note']})
    e = {'shot': sid, 'at': f"f:{b['f']}"}
    if b['look']:
        e['look'] = b['look']
    edit.append(e)
    defs[sid] = {'scene': b['scene'], 'p': b['p']}

by_cue = {k: max(0, round(w['s'] * FPS) - LEAD) for k, w in enumerate(words)}

# ---------------------------------------------------------------- fx (global frames)
fx = [
    {'at': f"f:{by_cue[187] + 2}", 'kind': 'flash', 'color': '#FFE9C0', 'o': 0.55},
    {'at': f"f:{by_cue[193] + 4}", 'kind': 'shake', 'amp': 16, 'len': 12},
    {'at': f"f:{by_cue[211] + 3}", 'kind': 'shake', 'amp': 20, 'len': 14},
    {'at': f"f:{by_cue[220] + 2}", 'kind': 'flash', 'color': '#DCEBF9', 'o': 0.5},
    {'at': f"f:{by_cue[431] + 3}", 'kind': 'flash', 'color': '#E6F4FF', 'o': 0.45},
    {'at': f"f:{by_cue[598] + 2}", 'kind': 'shake', 'amp': 10, 'len': 12},
    {'at': f"f:{by_cue[614] + 0}", 'kind': 'shake', 'amp': 16, 'len': 16},
    {'at': f"f:{by_cue[1608] + 26}", 'kind': 'shake', 'amp': 5, 'len': 8},
    {'at': f"f:{by_cue[1967] + 0}", 'kind': 'flash', 'color': '#FFF3C8', 'o': 0.4},
    {'at': f"f:{by_cue[1976] + 4}", 'kind': 'flash', 'color': '#FFF3C8', 'o': 0.45},
    {'at': f"f:{by_cue[1980] + 6}", 'kind': 'flash', 'color': '#FFF3C8', 'o': 0.5},
    {'at': f"f:{by_cue[2048] + 4}", 'kind': 'shake', 'amp': 12, 'len': 10},
    {'at': f"f:{by_cue[2061] + 2}", 'kind': 'flash', 'color': '#EAF6FF', 'o': 0.6},
    {'at': f"f:{by_cue[2107] + 6}", 'kind': 'flash', 'color': '#EAF6FF', 'o': 0.55},
]

# ---------------------------------------------------------------- copy (card + science)
ep_path = EP / 'episode.json'
old = json.loads(ep_path.read_text(encoding='utf-8')) if ep_path.exists() else {}

script = [{'beat': f'P{p["i"]}', 'text': p['text']} for p in aligned['paras']] + [
    {'beat': 'end', 'text': 'Hang on, buddy. We see you. We are coming down.'},
]

science = [
    {'claim': 'Black ice is a thin layer of water on top of ice that removes almost all grip between tyres and the road.',
     'working': 'Studded-free rubber on wet ice has a coefficient of friction around 0.05 to 0.1, versus about 0.7 on dry asphalt. Tyre pressure and friction melt a microscopic water film (ice near 0 C), which lubricates the contact patch, so the wheel can turn freely with no tyre screech and no steering response.',
     'source': 'National Weather Service, winter driving / black ice guidance; tyre-ice friction measurements (e.g. SAE winter-tyre studies).'},
    {'claim': 'Packed snow freezes together into a hard, cement-like crust under weight and body heat.',
     'working': 'Fresh snow is 90 to 95 percent air by volume. Pressure and warmth (near 0 C / body heat) drive sintering: ice grains round off, necks grow and bonds form between crystals, so loose powder turns into a strong, dense mass — the same process that makes a snowball or a snow cave roof hold.',
     'source': 'Fierz et al., The International Classification for Seasonal Snow on the Ground (IHP-VII, 2009); snow sintering literature.'},
    {'claim': 'Deep fresh snow is one of the best natural sound blockers on Earth: tiny air pockets trap and soak up sound.',
     'working': 'Fresh snow is porous (90 to 95 percent air). Sound enters the pore network and is scattered and dissipated as heat by viscous friction and by flexing ice grains, so the sound energy is absorbed within the top layers; deep dry snow can absorb well over 90 percent of incident sound energy (normal-incidence measurements depend on frequency, from about 50 to over 90 percent).',
     'source': 'American Geophysical Union / Journal of the Acoustical Society of America studies on sound absorption in snow (e.g. "Sound absorption in snow", JASA).'},
    {'claim': 'Water pulls heat away from human skin roughly 25 times faster than cold air at the same temperature.',
     'working': 'Thermal conductivity: water about 0.6 W/m/K, still air about 0.026 W/m/K, so water conducts about 23 times faster (commonly rounded to 25x). Add the heat capacity of water and the fact that wet clothing loses its insulating trapped air, and immersion or soaked clothes drain body heat far faster than air at the same temperature.',
     'source': 'Engineering ToolBox / CRC Handbook thermal conductivity of water and air; cold-water immersion survival literature (e.g. USCG / NOAA cold-water safety).'},
    {'claim': 'Early hypothermia starts below 95 degrees F (35 C); shivering stops below about 90 degrees F (32 C) as the brain runs out of energy to make muscles shake.',
     'working': 'Normal core temperature is about 98.6 F. Mild hypothermia is defined as a core below 95 F, where shivering is the main heat source and can raise heat production several-fold. As core falls below about 90 F (moderate to severe hypothermia) shivering usually stops, consciousness is depressed and the body can no longer generate enough heat; the thermometer card marks 95, 90 and 84 F.',
     'source': 'CDC / NIH StatPearls, Hypothermia (core below 95 F; shivering stops in moderate/severe hypothermia).'},
    {'claim': 'Low oxygen in the brain makes nerves misfire; skin blood vessels open and warm blood rushes to hands and feet, tricking the brain into thinking the body is overheating.',
     'working': 'As the brain cools and oxygen delivery falls, hypothalamic thermoregulation fails. Peripheral blood vessels that were tightly constricted dilate (vasodilation), sending warm core blood to the skin and extremities. This produces a sudden feeling of warmth and the paradoxical-undressing behaviour seen in severe hypothermia, even though it accelerates core heat loss.',
     'source': 'StatPearls, Hypothermia / Paradoxical Undressing; Wilderness Medical Society practice guidelines for accidental hypothermia.'},
    {'claim': 'A sudden massive rush of adrenaline (epinephrine) can override exhaustion for a short burst of strength.',
     'working': 'Acute stress triggers the sympatho-adrenal medullary axis: the adrenal medulla releases epinephrine and norepinephrine. Heart rate and contractility rise, airways dilate, blood is shunted from skin and gut to skeletal muscle, and glycogen breaks down for fuel. This fight-or-flight response can briefly restore power and mask pain and fatigue, though it is short-lived and cannot restore lost body heat (the episode treats it as a last burst, not a rescue from hypothermia).',
     'source': 'StatPearls, Physiology of the Fight-or-Flight Response; Cannon, Bodily Changes in Pain, Hunger, Fear and Rage.'},
]

ep = {
    'id': 'SnowBuried',
    'slug': 'snow-buried',
    'topic': 'What if you were buried in snow with no way out?',
    'title': ['WHAT IF YOU WERE', 'BURIED IN SNOW WITH NO WAY OUT?'],
    'fps': FPS,
    'lead': LEAD,
    'tail': 1.2,
    'end': f'f:{total}',
    'script': script,
    'science': science,
    'cast': ['dad', 'leo', 'sarah', 'rescuer'],
    'shots': shots,
    'edit': edit,
    'fx': fx,
}
if 'sound' in old:
    ep['sound'] = old['sound']
ep_path.write_text(json.dumps(ep, indent=1, ensure_ascii=False), encoding='utf-8')

meta = {'title': [by_cue[17], by_cue[32]], 'end': total, 'fps': FPS}
(EP / 'shotdefs.json').write_text(json.dumps({'meta': meta, 'shots': defs}, ensure_ascii=False), encoding='utf-8')

lens = []
for k, b in enumerate(beats):
    nxt = beats[k + 1]['f'] if k + 1 < len(beats) else total
    lens.append((nxt - b['f']) / FPS)
print(f'{len(beats)} shots, total {total} frames = {total / FPS:.1f} s')
print(f'median {sorted(lens)[len(lens)//2]:.2f} s, max {max(lens):.2f} s, over 4 s: {sum(1 for l in lens if l > 4)}')
for k, b in enumerate(beats):
    if lens[k] > 4:
        print(f"  long: S{k+1} at {b['f'] / FPS:.2f}s len {lens[k]:.2f}s  {b['note'][:60]}")
