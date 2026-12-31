import json, sys, time, pathlib

audio = sys.argv[1]
out = sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "base.en"

from faster_whisper import WhisperModel

t0 = time.time()
print("loading", model_name)
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=8)
print("loaded in", round(time.time() - t0, 1), "s")

segments, info = model.transcribe(
    audio,
    language="en",
    beam_size=5,
    word_timestamps=True,
    vad_filter=True,
    vad_parameters={"min_silence_duration_ms": 300},
    condition_on_previous_text=False,
)
segments = list(segments)
print("transcribed in", round(time.time() - t0, 1), "s; duration", info.duration, "segments", len(segments))

seg_out = []
word_out = []
for s in segments:
    wl = []
    for w in s.words or []:
        item = {"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": w.word[len(w.word.strip()):] if w.word.strip() else ""}
        wl.append(item)
        word_out.append(item)
    seg_out.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(), "words": wl})

pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
pathlib.Path(out).write_text(json.dumps({"duration": info.duration, "segments": seg_out, "words": word_out}, indent=1, ensure_ascii=False), encoding="utf-8")
print("words", len(word_out), "->", out)
print(" ".join(w["w"] for w in word_out[:80]))
