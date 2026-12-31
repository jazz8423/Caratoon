# STYLE_GUIDE.md — Three.js Stylized 2.5D Western / Lore Pipeline
*Derived from frame-by-frame & audio-synced analysis of the reference short ("Pistol Pete", 01:46) and adapted for 12–15 minute, 9-chapter long-form retention.*

---

## 1. Colors & Contrast

The reference maintains strong **warm-vs-cool complementary contrast** (blazing amber/terracotta lights against deep indigo/slate shadows) with flat cel-shaded fills and bold ink outlines.

| Element | Day / Golden-Hour Preset | Night / Interior Preset | Three.js Usage Notes |
| :--- | :--- | :--- | :--- |
| **Background (`scene.background`)** | `#F29966` (upper sky) → `#FAD09E` (horizon) | `#1E2B48` (upper sky) → `#2D3D5E` (horizon) | Render as a vertical gradient sky dome / shader backdrop; shift to `#4A7BB7` for open daylight / stadium chapters. |
| **Atmospheric Fog (`scene.fog`)** | `#E59A6C` (warm dust haze) | `#283754` (cool midnight haze) | Match horizon stop of sky shader so distant 2D planes dissolve seamlessly. |
| **Floor / Ground Plane** | `#C28353` (dirt) / `#6D8252` (prairie grass) | `#3A4659` (moonlit dirt/porch) / `#6E4228` (saloon wood) | Use matte `MeshToonMaterial` or flat-lit `MeshStandardMaterial` (`roughness: 0.95`, `metalness: 0.0`). |
| **Key Spotlight (`SpotLight` / `DirectionalLight`)** | `#FFB454` (low golden sun) | `#FFA74F` (doorway/lamp cone) | High-saturation warm amber creates instant focal pools (e.g., poker table `00:58`, saloon `01:20`). |
| **Rim / Fill Light (`HemisphereLight` / Rim)** | `#6E8EC2` (cool sky fill) | `#4A6699` (moonlight edge rim) | Separates dark silhouettes (`#141218` coats/hats) from dark night backgrounds (`#1E2B48`). |
| **Stickman / 2D Character Stroke** | `#141218` (near-black warm ink) | `#141218` (near-black warm ink) | Avoid pure `#000000` on lit scenes so linework blends organically; keep high contrast against `#EE828A` / `#F28B82` character accents and `#3C84C6` / `#C98A4B` wardrobe tones. |
| **Accent / Caption Pop** | `#F6D33B` (kinetic subtitle gold) | `#FFF3C4` (muzzle flash / lantern core) | Reserve `#FFFFFF`–`#FFF3C4` strictly for gunshot flashes, floodlights (`01:44`), and specular peaks. |

---

## 2. Lighting & Shadows

The visual language relies on **theatrical chiaroscuro** indoors and **elongated low-sun silhouettes** outdoors.

* **Key Light Angle:**
  * **Outdoor Shots (`00:03`, `00:43`, `01:10`):** Low-angle grazing key at **22°–32° elevation**, **35°–50° azimuth** off-camera-axis to cast dramatic, readable ground shadows across the dirt plane.
  * **Interior / Table Shots (`00:58`, `01:20`):** Steep overhead cone (`SpotLight`) at **72°–85° elevation**, narrow `angle: 0.42–0.55 rad`, `penumbra: 0.18` to isolate characters in a glowing pool while walls fall into `#1E2B48` shadow.
* **Intensity:**
  * Key `DirectionalLight` / `SpotLight`: **2.2 – 2.8** (outdoor) / **3.2 – 4.0** (interior focal pool, `decay: 1.5`).
  * Ambient / `HemisphereLight` fill: **0.45 – 0.65** (low enough outdoors and **0.25 – 0.35** indoors to preserve deep shadow contrast).
  * Rim light: **1.1 – 1.4** positioned ~150° behind the subject.
* **Shadow Softness / Hardness:**
  * **Hard-edged graphic shadows.** In the reference (`00:03`, `00:43`, `01:10`), ground shadows are crisp, solid silhouettes without muddy penumbras.
  * Three.js setup: `renderer.shadowMap.type = THREE.BasicShadowMap` or `THREE.PCFShadowMap` with tight `shadow.camera` bounds (`±12` world units) and `shadow.mapSize: 2048x2048`, or a 2-band stepped `gradientMap` on `MeshToonMaterial`.
* **Fog Density:**
  * Use `THREE.FogExp2(color, density)` at **`0.014` – `0.022`** (day/wide town shots like `00:18`, `01:07`) and **`0.024` – `0.032`** (night/cabin exteriors like `00:41`). This washes distant background buildings and ridges into flat silhouettes while keeping foreground characters 100% crisp.

---

## 3. 2D Character & Props (Three.js 2D-in-3D Translation)

While the reference uses full-body comic illustrations, its bold silhouette readability translates directly to a Three.js **billboarded 2D cutout / articulated stickman rig** moving in 3D space:

* **Stickman Stroke Width:**
  * **Primary limbs & outer silhouette:** **4px – 5px** at 1080p (`~0.045` world units at standard medium-shot distance; scale inversely with camera FOV/distance via shader or screen-space outline pass).
  * **Facial details, fingers, & creases:** **1.5px – 2px** (`~0.018` world units) so expressions remain sharp in close-ups (`00:15`, `00:38`) without cluttering wide shots (`00:43`).
* **Head-to-Body Ratio:**
  * Standardize the articulated stickman/cutout rig at **`1 : 4.5`** (large, expressive head for instant emotional reads across wide and medium shots), with archetype overrides matching the reference:
    * **Child / Mascot (`00:04`, `01:35`):** `1 : 3.5` (oversized head/hat, compact limbs).
    * **Adult Hero (`00:28`, `01:28`):** `1 : 6.0` (tall, lean vertical stature).
    * **Heavy Villain / Enforcer (`00:00`, `00:45`):** `1 : 5.0` with **1.6× shoulder width** and minimal neck gap.
* **Gesture Transition Speed:**
  * **Snappy pose-to-pose motion (`0.12s – 0.24s`):** Gun draws (`00:51`, `01:09`), pointing (`00:13`, `00:31`), and recoil snaps (`00:25`, `01:25`) execute in **3–6 frames** using a punchy `cubicOut` or `backOut(1.4)` curve, followed by a crisp **1.0s – 2.5s static/micro-breathing hold**.
  * **Emotional / dramatic turns (`0.55s – 0.90s`):** Head tilts, squinting (`00:15`), and slow raising of weapons (`00:14`) use `power2InOut` for weight.
* **2D Floating Props & FX Pop-In:**
  * Props (revolvers, playing cards, knives, hats, badges) and 2D FX (muzzle flashes, dust rings, smoke plumes) live on **camera-facing `PlaneGeometry` billboards** slightly offset along Z (`+0.02` to `+0.15` units) to prevent z-fighting.
  * **Entry Curve:** Scale from `0.0 → 1.15 → 1.0` over **`0.15s`** (`backOut` overshoot) synced to an audio transient (gunshot, card slap, hat pop at `00:49` & `01:10`).
  * **Exit / Decay:** Smoke puffs (`00:35`, `00:53`, `01:26`) drift upward `+0.4` units/sec and dissolve via stepped alpha fade (`opacity: 1 → 0` over `0.6s–1.1s`).

---

## 4. Cinematography & Pacing (Adapted for 12–15 Minutes)

### Reference Baseline vs. Long-Form Adaptation
In the 01:46 reference, cuts occur every **1.5s – 2.5s** (~50 cuts total) with rapid gunshot montages (`00:25`, `01:25`). Sustaining 2-second cuts for 15 minutes (~450 cuts) causes severe viewer fatigue. Below is the calibrated **9-chapter long-form system** (inspired by *Born in Lore* pacing) that preserves the reference's dramatic punch while creating breathing room.

* **Camera Cut Interval:**
  * **Narrative / Lore Exposition Beats:** **`4.5s – 8.0s`** per shot (average ~6.0s), sustained by parallax 3D depth and gentle camera motion.
  * **Dialogue / Confrontation Tension:** **`2.5s – 4.0s`** shot-reverse-shot cadence (`00:10–00:16`, `01:22–01:24`).
  * **Action / Climax Bursts (10–15 sec per chapter):** Compress briefly down to **`0.7s – 1.5s`** rapid cuts (`00:25`, `00:48`, `01:25`) so fast cutting feels earned and thrilling.
* **Camera Angle Rotation Pattern:**
  Cycle angles purposefully across each scene beat—never repeat the exact same framing back-to-back:
  1. **`WIDE` (Establishing):** High-horizon or distant landscape (`00:18`, `00:55`, `01:16`) — sets geography & fog depth (`6s–8s`).
  2. **`MEDIUM` (Action / Blocking):** Waist-up or full-body standoff (`00:29`, `01:07`, `01:19`) — shows character spatial relationship (`4s–6s`).
  3. **`CLOSE_UP` (Emotion / Detail):** Tight face, eyes narrowing, hand hovering over holster (`00:15`, `00:38`, `01:08`) — anchors empathy (`2.5s–4s`).
  4. **`LOW_ANGLE` / `POV` (Power / Impact):** Looking up at looming riders (`00:00`), down the gun barrel (`00:16`, `00:22`), or over-the-shoulder (`00:48`, `01:25`) — reserved for threats, reveals, and climax shots (`1.5s–3.5s`).
  * *Bonus Accent:* Insert **`TOP_DOWN` / `HIGH_ANGLE`** (`00:43` cabin approach, `01:01` grave) once per chapter as a visual palate cleanser.
* **Zoom / Drift Speed:**
  * Eliminate dead static frames via continuous micro-motion:
    * **Standard Narrative Push/Pull:** **`0.025 – 0.045` units/sec** (or ~2%–3.5% FOV/scale drift over a 6s shot).
    * **Lateral Parallax Drift (Wide Landscapes):** **`0.06 – 0.10` units/sec** horizontal truck to showcase foreground/midground/background 2D plane separation.
    * **Impact Punch-In (Climax/Reveal):** Instant `12%` FOV snap (`35mm → 45mm` equivalent over `0.18s`, e.g., `00:04`, `00:57`) or subtle `±0.05` unit camera shake decaying over `0.22s` on gunshots.
* **Vocal-Emphasis Sync Triggers:**
  * **Clause & Beat Cuts:** Cut on major vocal downbeats / narrative pivots (e.g., *"Six men ride up..."*, *"Two down, four to go"*, *"All six are dead"*) rather than every single word.
  * **Prosody & Keyword Pop:** When the narrator hits an emphasized noun, number, or verb (*"curse"*, *"slavery"*, *"Pistol Pete"*, *"five shots"*), trigger a **0.15s prop pop**, **eyebrow/pose snap**, or **warm spotlight intensity pulse (`+25%`)** without forcing a hard camera cut—keeping long shots alive.
  * **SFX Hard-Lock:** Frame-accurate (`±0 frames`) sync between audio transients (gunfire, hammer cock, crowd cheer) and muzzle flash / screen-shake / smoke emitters.

### 9-Chapter Structure (12–15 Min Blueprint)
Give each chapter (~80–100 seconds) a distinct color/lighting state and emotional arc:
1. **Ch. 1 — The Raid & The Oath (`00:00–01:35`):** Golden-hour sunset → sudden indigo night; slow wide dread into tight close-up vow (`#F29966` → `#1E2B48`).
2. **Ch. 2 — The Weight of Iron (`01:35–03:10`):** Warm prairie dusk; rhythmic training montage with escalating tempo (`#E59A6C`).
3. **Ch. 3 — The Fort & The Name (`03:10–04:45`):** Crisp daylight blue; low-angle skepticism flipping to hero status (`#568BC2`).
4. **Ch. 4 — Cabin in the Pines (`04:45–06:25`):** Deep forest indigo + glowing amber doorway; top-down approach & quick burst shootout (`#1E2B48` + `#FFA74F`).
5. **Ch. 5 — The Cold Trail & Poker Ghost (`06:25–08:05`):** Smoky emerald-lit saloon (`#2D3D5E`) → sunlit graveyard (`#6D8252`); tension release via dark irony.
6. **Ch. 6 — High Noon Twins (`08:05–09:40`):** High-contrast dusty street (`#C28353`); long medium-shot standoff hold (6s) broken by 1s dual draw.
7. **Ch. 7 — Out West (`09:40–11:10`):** Quiet wide desert drift (`#FAD09E` haze); deliberate **breathing-room chapter** with slower 7s–8s holds to reset viewer fatigue before the finale.
8. **Ch. 8 — The Last Saloon (`11:10–13:00`):** Steep warm spotlight (`#FFB454`) in dark hall; intense shot-reverse-shot dialogue leading to the 5-shot climax.
9. **Ch. 9 — The Legend Today (`13:00–14:30`):** Bright stadium floodlights (`#264B82` + `#FFF3C4`); pullback from cheering crowd to quiet reveal of the mascot's dark origin.