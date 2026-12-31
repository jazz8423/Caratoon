"""Add the dark footer scrim (shown only when a science card is zoomed) + fix Warmth layout."""
import re
from pathlib import Path

p = Path(__file__).resolve().parent.parent / "studio" / "src" / "episodes" / "snow-buried" / "science.tsx"
src = p.read_text(encoding="utf-8")
if "const Scrim" in src:
    raise SystemExit("already patched")

anchor = "    <g transform={`translate(${cam.cx} ${cam.cy}) scale(${1 / cam.z}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>\n  );\n"
assert src.count(anchor) == 1
scrim_def = '''
// Dark band behind a card's caption while its diagram is zoomed, so scaled art never collides with the footer text.
const Scrim: React.FC<{ cam?: Cam; y: number }> = ({ cam, y }) =>
  !cam || cam.z === 1 ? null : (
    <g>
      <defs>
        <linearGradient id="sciScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#061224" stopOpacity="0" />
          <stop offset="45%" stopColor="#061224" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#061224" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect x={0} y={y} width={1920} height={1080 - y} fill="url(#sciScrim)" />
    </g>
  );
'''
src = src.replace(anchor, anchor + scrim_def)

lines = src.split("\n")
SCRIM_Y = {
    "BlackIce": 915,
    "Crystals": 885,
    "SnowSound": 890,
    "Water25": 990,
    "Warmth": 935,
    "Vessels": 992,
    "Adrenaline": 990,
    "BodyOffline": 862,
}
for name, y in SCRIM_Y.items():
    s = next(i for i, l in enumerate(lines) if l.startswith(f"const {name}: React.FC"))
    e = next(i for i in range(s + 1, len(lines)) if lines[i] == "};")
    hits = [i for i in range(s, e) if lines[i].strip() == "<Fixed cam={cam}>"]
    assert len(hits) == 2, (name, hits)
    i = hits[1]
    ind = "  " + re.match(r"\s*", lines[i]).group(0)
    lines.insert(i + 1, ind + f"<Scrim cam={{cam}} y={{{y}}} />")

src = "\n".join(lines)

# Warmth: headline fits inside the frame; shivering figure moved clear of the energy meter
old = "fontSize={64} fill={INK}>SHIVERING IS HEAT THE BODY MAKES BY BURNING FUEL</text>"
assert src.count(old) == 1
src = src.replace(old, "fontSize={54} fill={INK}>SHIVERING IS HEAT THE BODY MAKES BY BURNING FUEL</text>")
old = "<g transform={`translate(1520 520)`}>"
assert src.count(old) == 1
src = src.replace(old, "<g transform={`translate(1700 520) scale(0.8)`}>")
p.write_text(src, encoding="utf-8")

# Water25 zoom cues: keep the comparison bars above the footer caption
pb2 = p.parent.parent.parent / "tools" / "pb_2.py"
t = pb2.read_text(encoding="utf-8")
old = "SC('water25', z=1.1, cx=1000, cy=540)"
assert t.count(old) == 1
t = t.replace(old, "SC('water25', z=1.08, cx=1000, cy=560)")
old = "SC('water25', z=1.18, cx=960, cy=640)"
assert t.count(old) == 1
t = t.replace(old, "SC('water25', z=1.1, cx=960, cy=620)")
pb2.write_text(t, encoding="utf-8")
print("ok")
