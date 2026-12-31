# AUTOMATION_PLAN.md

**Goal:** Turn a nine-chapter Caratoon story package into a mastered 12-15 minute, 1920x1080 / 30 fps stylized 2.5D Western episode that follows `STYLE_GUIDE.md`, with repeatable local scripts, explicit approval gates, and no changes to existing assets.

**Status:** This document is a plan only. Implementing it means adding new files under a new `caratoon` slug and new tooling; existing episodes, renders, references, and asset folders stay untouched.

---

## 1. What the repository actually contains

| Area | Observed state | How to use it |
| :--- | :--- | :--- |
| `STYLE_GUIDE.md` | Canonical look and pacing spec: 9 chapters, 12-15 min, warm/cool palettes, hard graphic shadows, 2D-in-3D characters, capped shot lengths and action bursts. | Treat as the design contract and QA source. |
| `What If\studio` | Working Remotion 4.0.530 + React 19 + TypeScript 5.8.2 studio. 1920x1080 at 30 fps. Engine supports `Episode` and `Board` compositions, word-timed captions, `flash`/`shake` FX, and three audio stems. | Primary production renderer. |
| `What If\studio\src\episodes\snow-cine` | Proven long-form precedent: 638.23 s, 19,147 frames, 103 shots, 40 scenes, 418 caption phrases, 1.77 GB final, -14.0 LUFS / -1.50 dBTP, 9.7 cuts/min, 0.0% held frames, 0 ElevenLabs credits. | Reference implementation for Caratoon structure and QA. |
| `What If\scripts` | Generic steps: `voice.py`, `plan.py`, `stills.mjs`, `board.py`, `sfx.py`, `mixcheck.py`, `motiongrid.py`, `master.py`. | Reuse where a Caratoon episode conforms to their conventions. |
| `What If\tools` | Long-form helpers: `transcribe.py`, `align_script.py`, `build_cine.py`, `cine_boards.py`, `cine_motion.py`, `cine_stats.py`, `cine_report.py`, `master_cine.py`, local sound/music synthesis (`synth_lib.py`, `make_sound.py`, `make_score.py`). Paths and IDs are largely hardcoded to `snow-buried` / `snow-cine`. | Use as templates; put Caratoon generalizations in new files. Do not edit snow outputs. |
| Root asset folders | `Images`, `Items`, `Items Upscaled`, `Main Characters`, `Main Characters 2`, `Characters`, `Voice`, `Thumbnail` are mostly Snow Survival character/scene/model sheets and narration. `Samples\Reference Frames.png`, `Reference Frames.ai`, and `brave_*.png` are Western style references only. | Read-only references. They are not a shot-ready Western production pack. |
| `test_blender.py` | Three lines: add a cube and print object count/version. Requires Blender's Python (`bpy`), not plain CPython. | Optional smoke check inside Blender only. Not part of production. |
| `threejs-check` | `three` 0.188 and Puppeteer smoke test only; no Caratoon scene or renderer. | Optional preflight / future R&D spike only. |
| `Snow Survival Animation` | Canvas 2D prototype; `render.js` begins with prose and is not runnable JavaScript; `scenes.js` has one scene. | Do not use as a production base. |
| `What If\Assets`, `Audio`, `Frames`, `Output` | Empty legacy folders. | Ignore; keep new outputs in the studio slug folders. |

### Architectural decisions

1. **Use the existing Remotion/SVG studio as the production engine.** It already renders 19k-frame episodes, handles audio stems, FX, captions, boards, and QA. Translate `STYLE_GUIDE.md` into engine-level tokens and components (gradients, layered fog, toon fills, ink outlines, billboard props, camera drift, shadow shape layers). Do not rewrite the pipeline in Blender or Three.js for this project.
2. **Keep Blender and Three.js off the critical path.** `test_blender.py`, `threejs-check`, and MCP generation/cloud-render tools are not required for Caratoon. If a future shot cannot be expressed as 2.5D layers, run a one-shot Three.js spike for that shot, compare approved stills, and only then consider a renderer change.
3. **Create a new episode namespace.** A new `caratoon` slug under `What If\studio` plus new tools under `What If\tools\caratoon`; do not modify `snow-buried`, `snow-pilot`, `snow-cine`, or their assets.
4. **New Western content is required.** Existing Snow Survival narration/art is not Caratoon Western content. New story, narration, character designs, and sets must be created as new files in the Caratoon namespace.
5. **Local-first and approval-gated.** No paid TTS, SFX, image, video, 3D, or cloud-render call runs by default. Paid steps require explicit approval and must log credits/costs.

---

## 2. Target deliverable

- **Format:** 1920x1080, 30 fps, H.264 video + AAC 48 kHz stereo audio, `+faststart`, MP4.
- **Length:** 9 chapters, 720-900 s total (21,600-27,000 frames), average 80-100 s per chapter. Plan for roughly 2-2.5 GB for the final file and 10-15 GB of free working space.
- **Loudness:** -14.0 LUFS integrated, true peak <= -1.5 dBTP target (acceptance: within +/-0.5 LU and <= -1.0 dBTP).
- **Look:** `STYLE_GUIDE.md` palettes, lighting angles/intensities, ink width, head-body ratios, prop pop-in, camera drift, impact shake, and word-timed caption accents.
- **Letterbox:** existing `snow-cine` uses 2.00:1 inside 1080p with 60 px bars. Decide at the Chapter 1 gate whether Caratoon inherits this or stays full 16:9; encode the decision once in `style.ts`.

### Nine-chapter blueprint (from `STYLE_GUIDE.md`)

| Ch | Window | Title | Palette / light state | Arc and pacing emphasis |
| :--- | :--- | :--- | :--- | :--- |
| 1 | 00:00-01:35 | The Raid & The Oath | Golden sunset `#F29966` to indigo night `#1E2B48` | Slow wide dread into tight close-up vow |
| 2 | 01:35-03:10 | The Weight of Iron | Warm prairie dusk `#E59A6C` | Rhythmic training montage, escalating tempo |
| 3 | 03:10-04:45 | The Fort & The Name | Daylight blue `#568BC2` | Low-angle skepticism flipping to hero status |
| 4 | 04:45-06:25 | Cabin in the Pines | Forest indigo `#1E2B48` + amber `#FFA74F` | Top-down approach plus short shootout burst |
| 5 | 06:25-08:05 | The Cold Trail & Poker Ghost | Smoky emerald `#2D3D5E` to graveyard `#6D8252` | Tension release through dark irony |
| 6 | 08:05-09:40 | High Noon Twins | Dusty street `#C28353` | ~6 s standoff hold broken by ~1 s dual draw |
| 7 | 09:40-11:10 | Out West | Desert haze `#FAD09E` | Breathing-room chapter, 7-8 s holds |
| 8 | 11:10-13:00 | The Last Saloon | Dark hall `#FFB454` spotlight | Shot-reverse-shot dialogue into five-shot climax |
| 9 | 13:00-14:30 | The Legend Today | Stadium `#264B82` + floodlight `#FFF3C4` | Pullback from cheering crowd to quiet reveal |

---

## 3. Proposed file layout (all new)

```text
E:\Caratoon\What If\studio\src\episodes\caratoon\
  index.tsx                  # defineEpisode('Caratoon', ...), scene map
  story.json                 # canonical script/beats/chapter metadata/sources
  chapters\ch01.json ... ch09.json   # per-chapter beats, shots, look, sound cues
  style.ts                   # palettes, lighting, rig ratios, motion curves from STYLE_GUIDE
  cast\  sets\  fx\          # reusable SVG/React components
  episode.json               # GENERATED from story/chapters
  timeline.json              # GENERATED by build.py
  shotdefs.json              # GENERATED by build.py

E:\Caratoon\What If\studio\public\caratoon\
  voice.wav  sfx.wav  music.wav   # stems, exact program length
  voice_source.wav                # optional recorded narration copy
  art\ refs\                      # new approved art, read-only reference copies

E:\Caratoon\What If\studio\out\caratoon\
  board\<shot>.png  boards\board-XX.jpg  storyboard.jpg
  motion\<shot>.jpg
  frames\  draft\  caratoon-raw.mp4  caratoon-final.mp4
  shotlist.md  stats.json  report.json  costs.json
  SELF_AUDIT.md  RUN_LOG.md  asset_guard.json  thumbnail.jpg

E:\Caratoon\What If\tools\caratoon\   # NEW, isolated from existing snow tools
  run.py  guard.py  story_check.py  voice_align.py  build.py
  board.py  motion.py  sound.py  qa.py
```

Register `caratoon` once in `What If\studio\src\episodes\index.ts`. Do not change existing episode entries.

**Source of truth:** `story.json` + `chapters\*.json` are authored. `episode.json`, `timeline.json`, and `shotdefs.json` are generated and never hand-edited. This prevents timing/script drift.

---

## 4. End-to-end workflow

Run every command with `E:\Caratoon\What If\studio` as the studio working directory unless noted. The proposed orchestrator is:

```bash
python "E:\Caratoon\What If\tools\caratoon\run.py" caratoon --stage all
```

It supports `--stage`, `--chapter ch01`, `--dry-run`, `--allow-paid`, and stopping at any gate. Re-runs are idempotent by input hash; cached voice/sound/render work is reused.

### Stage 0 - Guard and preflight

- Snapshot hashes and timestamps of protected paths before any work:
  `Characters`, `Images`, `Items`, `Items Upscaled`, `Main Characters`, `Main Characters 2`, `Samples`, `Snow Survival Animation`, `Thumbnail`, `Voice`, and existing `snow-*` episode/public/output trees.
- Verify tools: Node 18+, `ffmpeg`/`ffprobe`, Python 3.9+ with `numpy` and `Pillow`; `faster-whisper` only if aligning recorded voice; `npm run typecheck` in the studio; optional `node E:\Caratoon\threejs-check\test_three.mjs`; `test_blender.py` only inside Blender if a 3D question arises.
- Confirm no paid integration is enabled. Confirm `ELEVENLABS_API_KEY` is read from the environment/.env if TTS/SFX is approved; never write a key into a file.
- **Gate:** clean guard snapshot and green typecheck/preflight.

### Stage 1 - Story, script, and narration

- Author original Caratoon Western episodes across the nine chapter windows. Keep the reference formula's clarity and escalating turns, but do not copy reference characters, titles, or dialogue.
- For each chapter, author `beats`: `{id, text, cue, visual, framing, source?}`. Every line must be a picture; cuts are planned on narrative pivots, not every word. Aim for roughly 1,500-2,200 spoken words for 12-15 min, then verify against the actual voice duration.
- Put any factual/lore claim with a number or historical assertion in a `science`/`sources` entry (claim, working, source) and verify it before recording, as the existing studio workflow requires.
- **Voice route A (new TTS, paid, approval required):** add `script`, audience-appropriate `voice` settings, and `gaps` to the generated episode, then run:
  `python "E:\Caratoon\What If\scripts\voice.py" caratoon`
  It caches by text + settings, writes `public\caratoon\voice.wav`, `src\episodes\caratoon\words.json`, and logs credits to `out\caratoon\costs.json`.
- **Voice route B (recorded narration, zero TTS credits):** copy the approved recording to `public\caratoon\voice_source.wav`; never overwrite `Voice\edited\Final Edited.wav`. Run `tools\transcribe.py` for word timestamps, `tools\align_script.py` for paragraph mapping, then new `tools\caratoon\voice_align.py` to tighten pauses, produce engine `words.json`, and write `voice.wav`.
- **Gate:** 720-900 s total, every chapter present, monotonic word timings, no clipped words/tails, narration understood and approved by a human before planning.

### Stage 2 - Shot planning and timeline build

Implement `tools\caratoon\build.py`, modeled on `tools\build_cine.py` and `scripts\plan.py`, generalized to all nine chapters.

- Read `story.json`, `chapters\*.json`, and `words.json`; convert word/beat cues to global frames at 30 fps with a small lead (`lead` 2 frames for word cuts) and chapter boundaries.
- Apply `STYLE_GUIDE.md` pacing rules:
  - narrative/exposition shots 4.5-8.0 s (target average ~6 s);
  - dialogue/confrontation 2.5-4.0 s shot-reverse-shot;
  - action/climax bursts of 0.7-1.5 s shots, only 10-15 s per chapter;
  - rotate `WIDE -> MEDIUM -> CLOSE_UP -> LOW_ANGLE/POV`; never repeat identical framing back-to-back; use `TOP_DOWN/HIGH_ANGLE` roughly once per chapter.
- Record per shot: id (`C1-S01`), chapter, scene, mode, cast/props, framing, camera move (`push`/`pull`, lateral drift, punch-in, shake), light preset, caption/HUD data, and sound cues. Use existing curves: push/pull ~2-3.5% over 6 s, lateral drift 0.06-0.10 units/s, punch-in ~12% over 0.18 s, shake decaying ~0.22 s.
- Generate word-timed caption phrases clipped per shot, and `flash`/`shake` FX keyed to audio transients (gunshots, hammer cock, card slap, hat pop, impacts).
- Writes `episode.json`, `timeline.json`, `shotdefs.json`, `out\caratoon\shotlist.md`, plus a pacing report: cuts/min, shot-length percentiles, action-burst seconds/chapter, angle sequence violations, uncovered frames, orphan shots.
- **Gate:** timeline covers 100% of frames, all cut cues resolve, pacing report meets targets or documented exceptions, human reviews shot list.

### Stage 3 - Look system and reusable art

- Put every style value in `style.ts` as named tokens, not scattered constants:
  - **Sky/fog/ground:** day `#F29966 -> #FAD09E`, night `#1E2B48 -> #2D3D5E`; open daylight `#4A7BB7`; fog `#E59A6C` day / `#283754` night, density 0.014-0.022 wide day and 0.024-0.032 night cabin; ground `#C28353` dirt, `#6D8252` prairie, `#3A4659` night, `#6E4228` saloon wood.
  - **Lights:** outdoor low key 22-32 degrees elevation / 35-50 degrees azimuth, intensity 2.2-2.8, hemisphere fill 0.45-0.65, rim 1.1-1.4 near 150 degrees behind subject; interior spot 72-85 degrees, cone 0.42-0.55, penumbra 0.18, intensity 3.2-4.0, fill 0.25-0.35; key `#FFB454`/`#FFA74F`, cool fill `#6E8EC2`/`#4A6699`; rim in a two-band stepped/two-tone shadow instead of soft blur.
  - **Ink and cast:** stroke `#141218`; 4-5 px primary/outer silhouette, 1.5-2 px detail at 1080p; head:body ratios 1:4.5 default, 1:3.5 child/mascot, 1:6.0 adult hero, 1:5.0 heavy villain with 1.6x shoulders; character accents `#EE828A`/`#F28B82` with `#3C84C6`/`#C98A4B` wardrobe.
  - **Accents:** caption/kicker gold `#F6D33B` day and `#FFF3C4` night; `#FFFFFF`-`#FFF3C4` reserved for muzzle flashes, floodlights, and specular peaks.
  - **Motion:** snappy gesture 0.12-0.24 s (3-6 frames, `cubicOut`/`backOut(1.4)`) then 1.0-2.5 s breathing hold; emotional turns 0.55-0.90 s `power2InOut`; prop billboard pop `0 -> 1.15 -> 1` over 0.15 s; smoke rises ~0.4 units/s and fades 0.6-1.1 s.
- Build a small reusable kit rather than one-off drawings: cast rigs/archetypes, sets (saloon, fort, cabin/pines, street, graveyard, desert, stadium), props (revolver, cards, knife, hat, badge, lantern), FX (muzzle flash, dust ring, smoke, impact chalk lines), captions/chapter cards, and camera wrapper.
- Keep components deterministic and pure functions of shot-local time `t`; seed any noise so drafts match final renders.
- For new raster art, save only approved outputs under `public\caratoon\art\` and record prompt/source/cost. Do not draw directly over reference images as final art. Read-only style references remain in the root `Samples` folder.
- **Gate:** Chapter 1 reusable kit renders test stills consistent with the style tokens; no protected asset path changed.

### Stage 4 - Storyboard stills and visual review

- Build 6-10 Chapter 1 shots first (vertical slice), then all nine chapters.
- Render boards (existing script reads the generated episode/timeline):
  `node "E:\Caratoon\What If\scripts\stills.mjs" caratoon --scale 0.5`
  then build contact sheets with new `tools\caratoon\board.py`.
- Review every board at full size against this checklist: story beat readable without narration; framing matches shot plan; character proportions/expressions consistent; captions and cards do not overlap faces/props; palette and light direction match the chapter preset; foreground/midground/background depth reads; FX not covering key action; no empty/placeholder frames.
- Fix only failing shots, re-render those stills, and repeat until clean. Record findings in `out\caratoon\review\board-notes.md` (or `SELF_AUDIT.md`).
- **Gate:** board approval. Do not animate or render video before this passes.

### Stage 5 - Animation and draft motion review

- Bring each approved key pose to life with expression keys, gesture snaps, holds, prop pops, breathing, parallax drift, push-ins, shake, dust/smoke, and caption emphasis synced to the voice.
- Render a half-resolution draft (audio included) locally with Remotion, using chapter frame ranges for fast iteration:
  `npx remotion render src/index.ts Caratoon out/caratoon/draft/caratoon-draft.mp4 --scale 0.5 --concurrency 6 --log error`
  and render full-quality ranges for problem chapters as needed.
- Run new `tools\caratoon\motion.py` (accurate ffmpeg seeks like `cine_motion.py`) to create one contact sheet per shot; sample every ~8 frames and inspect key shots individually.
- Automated motion flags: long dead holds, static shots with near-zero frame difference (snow-cine used <0.45 mean inner diff as a quiet-shot flag), accidental jumps at cuts, caption flicker, FX on wrong frame.
- **Gate:** every shot reads in motion; all flagged shots fixed and rechecked; typecheck clean.

### Stage 6 - Sound design and mix

- Write a sound manifest per chapter: ambience beds, foley, gun/impact hits, crowd/herd/horse/wind textures, chapter music motifs, and transitions. Prefer local synthesis (pattern from `tools\synth_lib.py`, `make_sound.py`, `make_score.py`) to avoid credits.
- If ElevenLabs SFX is approved, use the `sfx.py` clip/event format; clips are content-hash cached, event cues are shot-relative or global frames, and credits go to `costs.json`. Never generate without approval.
- Hard-lock gunfire, hammer, card and hat transients to within +/-0 frames of the matching visual FX. Keep a consistent ±0 frame convention from cue resolution through stem generation.
- Build full-length `voice.wav`, `sfx.wav`, `music.wav` (exactly the timeline duration, tails faded). Set `voiceVol`/`sfxVol`/`musicVol` or per-stem loudness targets so speech stays intelligible.
- Run existing `python "E:\Caratoon\What If\scripts\mixcheck.py" caratoon`; lower SFX/music under speech until flags are only deliberate overlaps (title boom, hits in pauses).
- **Gate:** mixcheck clean, no clipping, stems aligned to frame 0, sound design approved by a human listen.

### Stage 7 - Master render and loudness

- Run `npm run typecheck` in the studio, then full local render via existing `scripts\master.py` if the episode conforms, or new `tools\caratoon\master.py` modeled on `master.py`/`master_cine.py`:
  `python "E:\Caratoon\What If\tools\caratoon\master.py" caratoon --concurrency 6`
- Render `out\caratoon\caratoon-raw.mp4`; two-pass `loudnorm` to I=-14.0, TP=-1.5, LRA=11; copy video untouched; encode AAC 48 kHz stereo 256k with `+faststart` to `caratoon-final.mp4`.
- Re-measure with `ebur128=peak=true` and `ffprobe`; confirm frame count equals timeline total and duration is 720-900 s.
- **Gate:** technical spec and loudness pass; otherwise iterate audio mix or render settings.

### Stage 8 - QA, reports, and handoff

- Generate boards/contact sheets from the final master, frame-difference/luma/pacing stats, shot list, `report.json`, `costs.json`, `stats.json`, `SELF_AUDIT.md`, and `RUN_LOG.md`. Re-run the asset guard and write the diff result to `asset_guard.json`.
- Automated QA checks (adapt `cine_stats.py` / `cine_report.py` / `pilot_stats.py`):

| Category | Acceptance target |
| :--- | :--- |
| Technical | 1920x1080, 30 fps CFR, H.264/AAC, faststart, duration 720-900 s, expected frame count, audio present for full duration |
| Loudness | -14.0 +/-0.5 LUFS; true peak <= -1.0 dBTP (target -1.5); no clipping; mixcheck clean |
| Pacing | median shot 4.5-8 s, p90 <= ~9-10 s, max >10 s only as a planned exception; overall ~8-14 cuts/min; action bursts <=15 s/chapter; no identical framing back-to-back |
| Motion | no unintentional static shots or held frames; quiet-shot audit flags resolved; FX/shake/caption timing frame-accurate |
| Visual | chapter palette/lighting matches `style.ts`; text/captions legible; no overflow/overlap; no black/placeholder frames; if letterboxing is used, bars are ~0 luma and chosen aspect is consistent |
| Audio sync | speech/captions align within 1 frame; hard-locked SFX within 0 frames; no dropped tails |
| Cost/safety | credits reported accurately (or 0 for recorded/local-only), no unapproved paid calls, protected asset hashes unchanged |

- Human final review: watch the entire final file with sound once. Check story clarity, episode arc, chapter transitions, audio fatigue, and thumbnail/legibility.
- Deliver `caratoon-final.mp4`, `storyboard.jpg`, per-chapter contact sheets, `shotlist.md`, `report.json`, `costs.json`, `SELF_AUDIT.md`, and a new `out\caratoon\thumbnail.jpg` (never overwrite `Thumbnail\b_remove_the_flash_lig.webp`). State length, credits used, and known remaining issues in the handoff.

---

## 5. Cost, safety, and guardrails

- **Default to free/local:** SVG drawing, local Remotion render, ffmpeg, local numpy SFX/music synthesis, recorded VO. Paid TTS, SFX, image generation, video generation, 3D generation, and cloud rendering are opt-in per run (`--allow-paid`) and never triggered by a generic "all" stage.
- **Secrets:** keys only from `ELEVENLABS_API_KEY` in environment/.env; never print, log, or commit them. `.gitignore` already ignores `.env*`.
- **Credits:** reuse caches; log every paid call to `costs.json`; report exact usage from account history where available; if a key is missing, stop or use the local fallback — never fake a zero-credit entry for a paid call.
- **Protected assets:** never delete, rename, or overwrite anything in the root asset folders or existing `snow-*` outputs. All generated/derived files go under the new `caratoon` paths. Guard hashes before and after.
- **Idempotence:** stage outputs are deterministic from story/chapter JSON + voice timings + style tokens; reruns skip unchanged hashes and version changed artifacts instead of replacing approved masters silently.
- **No unrelated tools:** do not call `render_cloud`, Blender cloud rendering, generative video, or 3D asset generation for Caratoon unless the user explicitly requests it and approves cost.

---

## 6. Recommended build order

1. **Chapter 1 vertical slice (do first):** write the ch01 script/beats, produce or align one voice track, build the style tokens + 3-5 reusable sets/cast components, plan 12-18 shots, pass the storyboard gate, render a short draft, build and check the sound mix, and review against `STYLE_GUIDE.md` and the reference frames. This calibrates pacing, palette, and component cost before scaling.
2. **Generalize the tooling:** move any hardcoded snow logic into `tools\caratoon\*.py`, prove that a ch01-only run and a clean rerun are deterministic, and confirm the asset guard.
3. **Produce Ch2-Ch9 in batches:** each chapter passes its own stills, motion, mix, and pacing checks before moving on; reuse sets/cast aggressively while varying palette and camera grammar.
4. **Assemble and master:** full timeline build, full local render, loudnorm, QA, final human watch.
5. **Only if needed:** evaluate a Three.js/Blender spike for a specific unsolved shot; do not switch the whole pipeline without an approved comparison.

---

## 7. Known gaps and risks

| Risk / gap | Mitigation |
| :--- | :--- |
| No Caratoon Western script, narration, character pack, or shot-ready sets exist yet | Content creation is Stage 1 plus Stage 3-4; treat Snow Survival assets as unrelated and do not silently reuse them. |
| Existing long-form tools hardcode `snow-buried` / `snow-cine` names and output paths | Make generalized copies under `tools\caratoon\`; keep snow scripts untouched and validate against the new slug. |
| `Snow Survival Animation\render.js` is not runnable JS | Ignore it as a production base; use Remotion/SVG. |
| Blender/Three.js checks can be mistaken for the render engine | They are smoke checks only; required pipeline is Node + Remotion + Python + ffmpeg. |
| Full 27k-frame 1080p render is long and disk-heavy | Validate per chapter at half scale, render full only after gates, keep drafts/renders under `out\caratoon\`, ensure 10-15 GB free, archive rather than delete. |
| Remote Google Fonts can make renders nondeterministic/offline-broken | Supply local fonts under `public\fonts\` or verify network availability; if touching shared `studio.config.ts` is required, regression-test existing episodes too. |
| Tone/pacing drift across 12-15 min | Central `style.ts` tokens, per-chapter cut budgets, automated angle/length checks, and Ch1 look lock before batch production. |
| Factual/lore claims wrong | Source every number/historical claim in `sources` during script stage; do not animate unsourced claims. |
| Paid API credits spent accidentally | Dry-run/default local paths, explicit `--allow-paid`, cache reuse, cost logging, and approval gate before Stage 1 TTS / Stage 6 SFX. |

**Definition of done:** all 9 chapters in `caratoon-final.mp4`, 720-900 s, 1920x1080/30 fps, loudness and technical gates passing, board/motion/mix/QA artifacts present, credits reported, and protected-asset hashes unchanged.
