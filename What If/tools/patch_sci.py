"""Wrap science card headers/footers in <Fixed cam={cam}> so zoom shots keep the chrome on screen."""
import re
from pathlib import Path

p = Path(__file__).resolve().parent.parent / "studio" / "src" / "episodes" / "snow-buried" / "science.tsx"
src = p.read_text(encoding="utf-8")
if "type Cam =" in src:
    raise SystemExit("already patched")
lines = src.split("\n")

# ---------------------------------------------------------------- helpers after the Arrow component
ai = next(i for i, l in enumerate(lines) if l.startswith("const Arrow:"))
ae = next(i for i in range(ai, len(lines)) if lines[i] == "};")
helpers = [
    "",
    "type Cam = { z: number; cx: number; cy: number };",
    "const camT = (cam?: Cam) =>",
    "  cam && cam.z !== 1 ? `translate(${cam.cx} ${cam.cy}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})` : undefined;",
    "// Keeps the card chrome (eyebrow, headline, captions) fixed on screen while the diagram zooms underneath.",
    "const Fixed: React.FC<{ cam?: Cam; children: React.ReactNode }> = ({ cam, children }) =>",
    "  !cam || cam.z === 1 ? (",
    "    <>{children}</>",
    "  ) : (",
    "    <g transform={`translate(${cam.cx} ${cam.cy}) scale(${1 / cam.z}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>",
    "  );",
]
lines[ae + 1:ae + 1] = helpers

CARDS = ["BlackIce", "Crystals", "SnowSound", "Water25", "Warmth", "Vessels", "Adrenaline", "BodyOffline"]


def region(name):
    """(start, end) line indices of the card component source."""
    s = next(i for i, l in enumerate(lines) if l.startswith(f"const {name}: React.FC"))
    e = next(i for i in range(s + 1, len(lines)) if lines[i] == "};")
    return s, e


def wrap_range(a, b):
    """Wrap lines[a..b] inclusive in <Fixed cam={cam}> with 2-space deeper indent."""
    ind = re.match(r"\s*", lines[a]).group(0)
    body = ["  " + l for l in lines[a:b + 1]]
    lines[a:b + 1] = [f"{ind}<Fixed cam={{cam}}>", *body, f"{ind}</Fixed>"]


def find_line(s, e, needle, start=0):
    for i in range(max(s, start), e + 1):
        if needle in lines[i]:
            return i
    raise SystemExit(f"needle not found: {needle}")


def wrap_from(s, e, start_needle, end_needle, from_=0):
    a = find_line(s, e, start_needle, s + from_)
    b = find_line(s, e, end_needle, a)
    wrap_range(a, b)
    return a, b


# ---------------------------------------------------------------- header + footer ranges (bottom-up per card so indices stay valid)
specs = {
    "BlackIce": [("<Tag text=\"BLACK ICE\"", "THE ROAD LOOKS CLEAR"), ("WATER FILM = ALMOST ZERO FRICTION", "ICE NEAR 0")],
    "Crystals": [("<Tag text=\"SNOW PHYSICS\"", "PACKED SNOW SETS LIKE CEMENT"), ("SNOW CRYSTALS FREEZE TOGETHER", "PACKED SNOW UNDER BODY HEAT")],
    "SnowSound": [("<Tag text=\"SNOW ACOUSTICS\"", "BEST SOUND BLOCKERS"), ("TINY AIR POCKETS BETWEEN", "FRESH SNOW CAN ABSORB")],
    "Water25": [("<Tag text=\"WINTER SURVIVAL", "WATER STEALS HEAT"), ("SAME TEMPERATURE, SAME SKIN", "SAME TEMPERATURE, SAME SKIN")],
    "Warmth": [("<Tag text=\"HYPOTHERMIA\"", "SHIVERING IS HEAT"), ("BELOW 95", "BELOW 95")],
    "Vessels": [("<Tag text={falseHeat ?", "CORE BLOOD RUSHES OUT"), ("LOW OXYGEN MAKES NERVES", "LOW OXYGEN MAKES NERVES")],
    "Adrenaline": [("<Tag text=\"EMERGENCY RESPONSE\"", "ONE MASSIVE RUSH OF ADRENALINE"), ("ADRENALINE: HEART POUNDS", "ADRENALINE: HEART POUNDS")],
    "BodyOffline": [("<Tag text=\"BODY STATUS\"", "ON PAPER, THE BODY IS DONE"), ("<g transform={`translate(960", "</g>")],
}

for name in ["BodyOffline", "Adrenaline", "Vessels", "Warmth", "Water25", "SnowSound", "Crystals", "BlackIce"]:
    s, e = region(name)
    # signature: add cam to props type + destructure
    d = lines[s]
    d = re.sub(r"React\.FC<\{\s*", "React.FC<{ cam?: Cam; ", d, count=1)
    d = re.sub(r"= \(\{ ([^}]*) \}\) => \{", lambda m: "= ({ " + m.group(1) + ", cam }) => {", d, count=1)
    lines[s] = d
    # root group
    for k in range(s, e):
        if lines[k] == "    <g>":
            lines[k] = "    <g transform={camT(cam)}>"
            break
    else:
        raise SystemExit(f"no root <g> in {name}")
    # footer first (later lines), then header
    (fs, fe), (hs, he) = specs[name]
    if name == "BodyOffline":
        a = find_line(s, e, fs)
        b = next(i for i in range(a, e) if lines[i].strip() == "</g>")
        wrap_range(a, b)
    elif fs == fe:
        a = find_line(s, e, fs)
        wrap_range(a, a)
    else:
        wrap_from(s, e, fs, fe)
    wrap_from(s, e, hs, he, 0)

# ---------------------------------------------------------------- ScienceScene now delegates zoom to each card
sci = "\n".join(lines)
i = sci.index("export const ScienceScene")
sci = sci[:i] + '''export const ScienceScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'blackice';
  const cam: Cam = { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 540 };
  return (
    <g>
      {mode === 'blackice' ? <BlackIce t={t} len={len} cam={cam} /> : null}
      {mode === 'crystals' ? <Crystals t={t} len={len} cam={cam} /> : null}
      {mode === 'snowpack' || mode === 'soundwaves' ? <SnowSound t={t} len={len} sound={mode === 'soundwaves'} cam={cam} /> : null}
      {mode === 'water25' ? <Water25 t={t} len={len} cam={cam} /> : null}
      {mode === 'warmth' ? <Warmth t={t} len={len} cam={cam} /> : null}
      {mode === 'vessels' ? <Vessels t={t} len={len} cam={cam} /> : null}
      {mode === 'falseHeat' ? <Vessels t={t} len={len} falseHeat cam={cam} /> : null}
      {mode === 'adrenaline' ? <Adrenaline t={t} len={len} cam={cam} /> : null}
      {mode === 'bodyOffline' ? <BodyOffline t={t} len={len} cam={cam} /> : null}
    </g>
  );
};
'''
p.write_text(sci, encoding="utf-8")
print("patched ok")
