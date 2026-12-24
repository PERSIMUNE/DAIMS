"""Set up the local app once and check detectors before accepting data."""
from pathlib import Path
import hashlib
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / ".daims-local"
UV = LOCAL / ("uv.exe" if os.name == "nt" else "uv")
MODEL = ("https://github.com/explosion/spacy-models/releases/download/"
         "en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
         "#sha256=1932429db727d4bff3deed6b34cfc05df17794f4a52eeb26cf8928f7c1a0fb85")


def preflight():
    import streamlit, openpyxl, xlsxwriter
    import pandas as pd
    import daims_screening as s
    import daims_review
    if not s.available() or not s.english_screen_available():
        raise RuntimeError("English name and place screening could not start.")
    sentence = "The participant attended the clinic for an examination and returned the next morning."
    if s.language_codes(pd.Series([sentence])).get("EN") != 1:
        raise RuntimeError("Language screening could not start.")
    if not s.identifiers(pd.Series(["test@example.org"])).get("email") or not s._recognizers():
        raise RuntimeError("Identifier screening could not start.")
    if s.unit_difference("kg", "g") != "different units with compatible dimensions":
        raise RuntimeError("Unit screening could not start.")


def main():
    os.chdir(ROOT)
    stamp = LOCAL / "env" / ".ready"
    key = hashlib.sha256(Path("requirements.txt").read_bytes() + MODEL.encode()
                         + Path(__file__).read_bytes()).hexdigest()
    if not stamp.exists() or stamp.read_text() != key:
        print("Installing DAIMS screening packages and the English model. Please wait.", flush=True)
        subprocess.run([UV, "pip", "install", "--python", sys.executable,
                        "-r", "requirements.txt", "spacy>=3.8,<3.9", MODEL], check=True)
        subprocess.run([UV, "pip", "check", "--python", sys.executable], check=True)
    print("Checking screening tools before opening DAIMS...", flush=True)
    try:
        preflight()
    except Exception:
        stamp.unlink(missing_ok=True)
        print("Screening tools failed to load. Reopen DAIMS with internet access to retry.")
        raise
    stamp.write_text(key)
    if "--check" in sys.argv:
        print("DAIMS is ready.")
        return
    print("Keep this window open while using DAIMS. Press Ctrl+C here to stop.", flush=True)
    subprocess.run([sys.executable, "-m", "streamlit", "run", "app.py",
                    "--server.address=127.0.0.1", "--server.headless=false",
                    "--browser.gatherUsageStats=false"], check=True)


if __name__ == "__main__":
    main()
