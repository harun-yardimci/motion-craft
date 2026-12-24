"""Writes down what a recording says (faster-whisper; runs on this machine, the audio is not uploaded).

Setup, once, in a virtual environment (Python 3.9+):
    pip install faster-whisper==1.2.1
    python listen.py --download      the model, about 1.6 GB; it is only ever downloaded by this command
Input (stdin, one JSON per line):   {"id": "s1", "file": "/path/scene-1.mp3", "lang": "en"}
Output (stdout, one JSON per line): {"id", "text"}  or  {"id", "error"}
MK_ASR_MODEL selects another model (default large-v3-turbo).
"""
import json
import os
import sys

from faster_whisper import WhisperModel

MODEL = os.environ.get("MK_ASR_MODEL", "large-v3-turbo")


def main():
    download = "--download" in sys.argv
    model = WhisperModel(MODEL, device="cpu", compute_type="int8", local_files_only=not download)
    if download:
        print("model ready:", MODEL)
        return
    for line in sys.stdin:
        if not line.strip():
            continue
        job = json.loads(line)
        try:
            # The expected text is not given to the model: it could then "hear" a misread word as the right one.
            segments, _ = model.transcribe(job["file"], language=job.get("lang"), beam_size=5, condition_on_previous_text=False)
            out = {"id": job["id"], "text": " ".join(s.text.strip() for s in segments)}
        except Exception as e:
            out = {"id": job.get("id"), "error": str(e)[:300]}
        print(json.dumps(out, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
