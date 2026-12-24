"""
Builds public/audio/<id>.mp3 and src/data/study/timings.json from the listening scripts.

Voices: Kokoro-82M (Apache 2.0), run locally. Setup:
  pip install kokoro-onnx soundfile numpy ; get kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx releases
  node --experimental-strip-types scripts/export-scripts.mjs > /tmp/scripts.json
  python scripts/make-audio.py /tmp/scripts.json MODEL.onnx VOICES.bin [id ...]
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

SR = 24000
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_dir = os.path.join(root, 'public', 'audio')
timings_path = os.path.join(root, 'src', 'data', 'study', 'timings.json')


def pieces(text, least=70):
    """Sentences, with short ones joined to the next, as (offset, text): the unit that is highlighted while playing."""
    res, start = [], 0
    for m in re.finditer(r'[.!?]\s+(?=[A-Z])', text):
        if m.end() - start >= least:
            res.append((start, text[start:m.end()].strip()))
            start = m.end()
    res.append((start, text[start:].strip()))
    return [r for r in res if r[1]]


def main():
    tests = json.load(open(sys.argv[1]))
    k = Kokoro(sys.argv[2], sys.argv[3])
    only = set(sys.argv[4:])
    timings = json.load(open(timings_path)) if os.path.exists(timings_path) else {}
    os.makedirs(out_dir, exist_ok=True)
    for t in tests:
        if only and t['id'] not in only:
            continue
        audio, at, marks, prev = [np.zeros(int(SR * .5), np.float32)], .5, [], None
        for i, (who, line) in enumerate(t['lines']):
            voice = t['voices'][who]
            lang = 'en-gb' if voice[0] == 'b' else 'en-us'
            for j, (off, text) in enumerate(pieces(line)):
                gap = 0 if prev is None else .32 if j else (.9 if prev == who else .45)
                audio.append(np.zeros(int(SR * gap), np.float32))
                at += gap
                a, _ = k.create(text, voice=voice, speed=1.0, lang=lang)
                a = a.astype(np.float32)
                a *= .1 / max(1e-4, float(np.sqrt(np.mean(a[np.abs(a) > .01] ** 2))))  # same loudness for every voice
                marks.append([i, off, round(at, 2)])
                audio.append(np.clip(a, -.98, .98))
                at += len(a) / SR
                prev = who
        wav = f'/tmp/{t["id"]}.wav'
        sf.write(wav, np.concatenate(audio), SR)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-b:a', '48k', os.path.join(out_dir, t['id'] + '.mp3')], check=True)
        os.remove(wav)
        timings[t['id']] = {'dur': round(at, 1), 'marks': marks}
        json.dump(timings, open(timings_path, 'w'), separators=(',', ':'))
        print(t['id'], round(at), flush=True)


main()
