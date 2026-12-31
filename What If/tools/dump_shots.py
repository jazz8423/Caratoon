import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
tl = json.loads((root / "studio/src/episodes/snow-buried/timeline.json").read_text(encoding="utf-8"))
d = json.loads((root / "studio/src/episodes/snow-buried/shotdefs.json").read_text(encoding="utf-8"))["shots"]
rows = []
for s in tl["shots"]:
    df = d[s["id"]]
    p = df["p"]
    k = p.get("mode", p.get("variant", p.get("view", p.get("dad", p.get("kind", "")))))
    extra = " ".join(f"{a}={b}" for a, b in p.items() if a in ("open", "hands", "grab", "pull", "swipe", "bang", "tears", "sag", "collapse", "avalanche", "crack", "burst", "beacon", "flash", "z", "hole", "sky") and isinstance(b, (int, float, str, bool)))
    rows.append(f"{s['id']}|{s['first']/30:.1f}|{s['len']/30:.1f}|{df['scene']}:{k} {extra}|{s['note']}")
out = root / "out/snow-buried/shots_full.txt"
out.write_text("\n".join(rows), encoding="utf-8")
print(len(rows), "rows ->", out)
