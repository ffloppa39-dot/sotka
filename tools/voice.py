"""Render a line with local Piper and FFmpeg. The host also uses praat-parselmouth."""
import argparse
import io
import json
from pathlib import Path
import subprocess
import wave
from piper_tts import PiperVoice, SynthesisConfig

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("models", type=Path, help="Folder containing denis.onnx and dmitri.onnx with their .onnx.json files")
parser.add_argument("index", type=int)
parser.add_argument("--toast", action="store_true", help="Use Nektar's post-shift speech")
parser.add_argument("--out", type=Path, default=root / "assets/audio")
args = parser.parse_args()
script = "toast" if args.toast else "lines"
lines = json.loads((root / f"src/{script}.json").read_text(encoding="utf8"))
if args.index not in range(len(lines)):
    parser.error(f"Expected a line from 0 to {len(lines)-1}")
clip = f"toast{args.index}" if args.toast else str(args.index)
roles = {
    "Ты": ("dmitri", 1.0),
    "Грек": ("denis", .86), "Нектар": ("dmitri", .87), "Все": ("denis", 1.07),
}
i = args.index
start, speaker, text = lines[i]
name, pitch = roles[speaker]
voice = PiperVoice.load(str(args.models / (name + ".onnx")))
for old, new in [
    ("«", ""), ("»", ""), ("ТикТоке", "тик то́ке"), ("Нектар", "Некта́р"),
    ("?..", "?"), ("отстой.", "отсто́й!"),
    ("за бронь", "за бро́нь"), ("органика", "орга́ника")
]:
    text = text.replace(old, new)
wav = io.BytesIO()
# Compensate for the pitch shift during synthesis to keep the delivery on cue.
tempo = ({2: 1.09, 4: .93} if args.toast else {0: .94, 8: .95, 16: .89}).get(i, .97)
config = SynthesisConfig(length_scale=tempo * pitch, noise_scale=.46, noise_w_scale=.31)
with wave.open(wav, "wb") as output:
    voice.synthesize_wav(text, output, syn_config=config)
    duration = output.getnframes() / (22050 * pitch)
if speaker == "Нектар":
    # Shift only the voiced segments here. This leaves consonants and timing intact.
    import numpy as np
    import parselmouth as pm
    from parselmouth.praat import call

    wav.seek(0)
    with wave.open(wav, "rb") as source:
        rate = source.getframerate()
        samples = np.frombuffer(source.readframes(source.getnframes()), dtype="<i2") / 32768.0
    sound = pm.Sound(samples, sampling_frequency=rate)
    speech = call(sound, "To Manipulation", .01, 85, 380)
    contour = call(speech, "Extract pitch tier")
    call(contour, "Multiply frequencies", 0, sound.duration, .84 if i == 16 else .79)
    call([contour, speech], "Replace pitch tier")
    voiced = call(speech, "Get resynthesis (overlap-add)").values[0]
    voiced *= min(1, .97 / max(np.max(np.abs(voiced)), .001))
    wav = io.BytesIO()
    with wave.open(wav, "wb") as output:
        output.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        output.writeframes((voiced * 32767).astype("<i2").tobytes())

available = (lines[i+1][0] if i+1 < len(lines) else (41.6 if args.toast else 90)) - start
print(f"{speaker} · {duration:.2f} s / {available:.2f} s")
fx = [
    f"asetrate={round(22050*pitch)}", "aresample=24000",
    "highpass=f=70" if speaker == "Нектар" else "highpass=f=105",
    "lowpass=f=7900",
]
if speaker == "Нектар":
    fx.extend(["equalizer=f=128:t=q:w=0.95:g=2.3", "equalizer=f=2800:t=q:w=1.2:g=1.6"])
fx.extend(["acompressor=threshold=0.14:ratio=3", "volume=1.6"])
if i == 16:
    fx.extend(["treble=g=4", "volume=2.5dB", "aecho=0.9:0.85:61|124:0.26|0.14"])
elif speaker == "Грек":
    fx.extend(["aecho=0.85:0.88:44|101:0.24|0.13", "treble=g=3"])
elif speaker == "Все":
    fx.append("aecho=0.8:0.8:50|100|195:0.45|0.33|0.18")
fx.append("alimiter=limit=0.91:level=0")
args.out.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "pipe:0", "-af", ",".join(fx),
                "-b:a", "80k", str(args.out / f"{clip}.mp3")], input=wav.getvalue(), check=True)
