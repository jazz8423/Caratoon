# Reference video breakdown — "What If It Never Stopped Raining for 10 Years?" (Your Other Life)

Source: https://www.youtube.com/watch?v=JzFisAkHx1k — downloaded to `references/video/ref-rain.mp4`
(1920x1080, 24 fps, 30:03, AV1 + Opus, 74 MB). Sampled frames: `references/video/sheets/sheet01..10.jpg`,
motion grids: `references/video/motion/grid-*.jpg`.

## Hard numbers (measured from the file)

- **Picture is letterboxed 2.00:1** inside 1920x1080: 60 px black bar top and bottom, picture area 1920x960.
- **Mean luma of the picture ~96/255** (dark, night-heavy grade). Palette leans navy/teal + amber/gold
  highlights; interiors warm brown; text accent gold (#e8b24a-ish) and red for danger words.
- **Cut rate ~8.9 cuts/min** (267 cuts in 30:03). Shot length: median 6.0 s, p10 2.5 s, p90 12.5 s, longest 24.5 s.
  Histogram (s): 0–1:0, 1–2:15, 2–3:25, 3–4:35, 4–5:28, 5–6:29, 6–8:43, 8–10:36, 10–15:43, 15–30:12.
- **Every frame moves** (0% held/identical frame pairs in the opening 11.5 s at 24 fps; median frame diff ~1.0 at
  320x180, p90 ~3.5, spikes 15–40 at hard transitions). Constant ambient layer: rain streaks, drifting camera,
  light flicker, soft grain; bursts at cuts/cards.
- Motion bursts in the opening: hard card changes at 4.6 s, 8.6 s, 10.6 s, 12.6 s (cards held ~2 s).
- Energy is steady across the 30 min (median diff 0.6–2.2 per 2-min bin) — no dead stretches, no frantic stretches.

## Visual language

- **Characters:** minimalist vector puppet — round black head with white ring eyes, simple brows, expressive mouths;
  stick/tube limbs with visible joints; colored sweater torso; small mitten/round hands; thin warm rim light.
  Acting is pose-to-pose: a few key poses per shot (reach, hold, shrug, point, lean), held with subtle breathing/sway.
- **Sets:** flat layered vector shapes with gradient light pools, soft shadows and atmospheric fog; slow push-ins /
  drifts / parallax make still-like compositions feel alive. Interiors have warm pools of light; exteriors are cold
  rain-night blue.
- **Transitions:** hard cuts, quick white flash-frames into "DAY N" / "MONTH N" / "YEAR N" title cards
  (gold bold display type with glow, letters stamp/settle), fade-through-black for time jumps.
- **Persistent HUD (top-left):** small tracker — `YEAR 1` over `DAY 4` (big gold numeral), `WATER ∞`, `PEOPLE 14`,
  `FOOD 8 MO` with tiny icons and tally marks; updates diegetically as the story advances.
- **Captions:** every narration line as white all-caps small caps on a black box at the bottom center, synced to VO.
- **Typography as a layer:** gold display cards ("DAY 4 · SUPERMARKET", "THE RULES", "NO SUN: 2.5 YEARS",
  "YEAR 10"), white/gold label words with lines, red emphasis words ("THIS ONE STOPS", "BLOOD CARRIES", "NO WAY OUT").
- **Infographic beats:** icon rows (WATER / FLOOD / COLD / HUNGER / THE SEA / THE BUILDING), map/skyline diagrams,
  equations ("6,000 SQ FT × 1,000 SQ FT 1 INCH = 600 GALLONS"), rules cards, cross-section diagrams (rust, ratchet,
  buoyancy), bar timers — each held 3–6 s with animated reveals (labels popping in, arrows drawing, slow zoom).
- **Diegetic inserts:** handwritten paper notes (slightly rotated, drop shadow, quill-hand writing), phone screens,
  ration labels, cereal boxes.
- **Set pieces:** frequent wide establishing shots of the flooded city / towers / rooftops with rain, lightning
  flashes, fog banks, light reflections — interleaved with close-ups of characters acting.
- **Sound (by ear from the mix):** rain ambience bed continuous, soft low pad score, restrained SFX, calm VO.

## Gap vs. our current snow-buried episode

| Aspect | Reference | Current snow-buried |
|---|---|---|
| Cut rate | ~8.9/min, median 6.0 s | 22.7/min, median 2.57 s, max 4.0 s |
| Motion | every frame has drift/ambient; acting in held poses | fast cuts between short beats, stiffer rigs |
| Frame | 2.00:1 letterbox, dark cinematic grade | full 16:9, flatter brighter cartoon look |
| HUD | persistent YEAR/DAY + resource tracker | none |
| Captions | all-caps black-box captions synced | mixed inline labels/boxes |
| Typography | gold display cards + red emphasis + kinetic reveals | functional labels, fewer hero cards |
| Inserts | handwritten notes, infographics with animated diagrams | science cards exist but static-ish, no diegetic notes |
| Lighting | strong pools of light, bloom, fog, rain | flat fills, mild vignette |

## Adaptation plan for snow-buried (original art, reference-quality motion)

1. **Engine/rig upgrade:** new character rig (round head, brows/eyes/blink/gaze/mouth shapes, 2-bone limbs with
   elbows/knees, hands, torso with parka/hood/scarf, secondary motion), pose library + keyframe system with
   anticipation/overshoot/settle, acting beats driven by VO timing.
2. **Art direction:** 2.00:1 letterbox; cold-night blue exteriors, warm amber memory/kitchen, gold display type, red
   danger accents; light pools, glow/bloom, volumetric headlight/dawn beam, snow particles at 3 depths, ground fog,
   frost, breath vapor; soft grain + vignette; speed-drift camera on every shot.
3. **Structure:** re-cut 242 micro-shots into ~100–130 longer shots (target 4–10 s holds, ~9–11 cuts/min), with
   within-shot motion, hard cut + flash-frame into hero cards ("2:07 AM · −14°F", "HOUR 3", "−40°F", "YEAR 1").
4. **Story layer:** persistent top-left HUD (time buried / outside temp / air pocket), bottom all-caps caption box
   synced to words.json, handwritten-note inserts (Leo's birthday note, the list), gold day/time cards, red emphasis.
5. **Infographics:** rebuild the 8 science cards as animated reference-style diagrams (icon rows, gauges, cutaways,
   arrows drawing on, labels popping).
6. **Set pieces:** big establishing plates (snow pass at night, car on guardrail, buried car cross-section, plow
   overhead, sunrise beam, rescue shovels) with parallax camera moves and weather.
7. **Sound:** keep the VO; rebalance stems toward a sparser ambient-first mix (rain→wind bed, fewer hits, softer
   score, clear VO) once picture is locked.
8. **QA:** per-batch motion grids + contact sheets before any full render; pilot first, then remaining batches.

Pilot scenes to approve look+feel: (a) opening storm/drive/crash, (b) buried-in-car + one science card,
(c) mirror-signal + rescue climax. Rebuild, render short, review, then continue the full 10:37 episode.
