"""Optional local GLiNER Multi v2.1 inference for Check 24. Return categories only."""
from functools import lru_cache
import hashlib
from pathlib import Path
import re
import tempfile

import numpy as np

REVISION = "6ddaeb9413b0e71ad8457da1aab378a165b24058"
BASE = f"https://huggingface.co/onnx-community/gliner_multi-v2.1/resolve/{REVISION}/"
FILES = {
    "tokenizer.json": (16331948, "914bd3c8fb7b525af9e23b60d0ec7b1248ddb2b99014efd9c02ebeb022f8cab7"),
    "onnx/model_fp16.onnx": (579717643, "9cec3c771bfa7e886e029cd013326b13ad7d18f58fac33824f43c106fbdfe920"),
}
PROMPT = ["<<ENT>>", "person name", "<<ENT>>", "location", "<<SEP>>"]
WIDTH = 12  # Maximum span width of the pinned GLiNER checkpoint.


def directory():
    return Path.home() / ".daims" / "models" / ("gliner-" + REVISION)


def _valid(file, size, digest):
    if not file.is_file() or file.stat().st_size != size:
        return False
    checksum = hashlib.sha256()
    with file.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            checksum.update(chunk)
    return checksum.hexdigest() == digest


def prepare():
    """Only explicit setup may use the network. Downloads contain no user data."""
    import requests

    root = directory()
    root.mkdir(parents=True, exist_ok=True)
    for name, (size, digest) in FILES.items():
        dest = root / Path(name).name
        if _valid(dest, size, digest):
            continue
        with tempfile.TemporaryDirectory(dir=root) as tmp:
            file = Path(tmp) / dest.name
            with requests.get(BASE + name, stream=True, timeout=120) as res, file.open("wb") as out:
                res.raise_for_status()
                for chunk in res.iter_content(1024 * 1024):
                    if out.tell() + len(chunk) > size:
                        raise ValueError("Unexpected GLiNER download size")
                    out.write(chunk)
            if not _valid(file, size, digest):
                raise ValueError("GLiNER file verification failed")
            file.replace(dest)


@lru_cache(maxsize=1)
def load():
    import onnxruntime as rt
    from tokenizers import Tokenizer

    root = directory()
    if not all(_valid(root / Path(k).name, *v) for k, v in FILES.items()):
        raise ValueError("Prepare GLiNER before screening.")
    rt.disable_telemetry_events()
    options = rt.SessionOptions()
    options.intra_op_num_threads = 2
    options.log_severity_level = 3
    options.graph_optimization_level = rt.GraphOptimizationLevel.ORT_ENABLE_BASIC
    try:
        tokenizer = Tokenizer.from_file(str(root / "tokenizer.json"))
        session = rt.InferenceSession(str(root / "model_fp16.onnx"), options,
                                      providers=["CPUExecutionProvider"])
    except Exception as exc:
        raise RuntimeError("GLiNER could not start on this computer.") from exc
    return tokenizer, session


def _words(text):
    # Preserve combining marks in Hindi and Arabic script. Separate Han and kana
    # characters so one sentence without spaces can contain multiple entities.
    text = re.sub(r"([\u3040-\u30ff\u3400-\u9fff])", r" \1 ", text)
    for word in re.findall(r"[\w\u0900-\u0963\u200c\u064b-\u065f]+|\S", text):
        for i in range(0, len(word), 64):
            yield word[i:i+64]


def _windows(words, tokenizer):
    start = 0
    while start < len(words):
        n = min(192, len(words) - start)
        while True:
            enc = tokenizer.encode(PROMPT + words[start:start+n], is_pretokenized=True)
            if len(enc.ids) <= 512:
                break
            if n == 1:
                raise ValueError("GLiNER token limit exceeded")
            n //= 2
        yield enc, n
        if start + n >= len(words):
            return
        start += max(1, n - WIDTH + 1)


def categories(text):
    tokenizer, session = load()
    found = set()
    for enc, n in _windows(list(_words(text)), tokenizer):
        # The model expects one-based word indices on first subtokens only.
        ids = enc.word_ids
        mask = [i - len(PROMPT) + 1 if i is not None and i >= len(PROMPT)
                and (j == 0 or i != ids[j-1]) else 0 for j, i in enumerate(ids)]
        spans = np.array([[[i, i + k] for i in range(n) for k in range(WIDTH)]], dtype=np.int64)
        valid = spans[:, :, 1] < n
        inputs = {k: np.array([v], dtype=np.int64) for k, v in (
            ("input_ids", enc.ids), ("attention_mask", enc.attention_mask),
            ("words_mask", mask), ("text_lengths", [n]))}
        inputs.update(span_idx=spans, span_mask=valid)
        try:
            logits = session.run(["logits"], inputs)[0].reshape(-1, 2)
        except Exception as exc:
            raise ValueError("GLiNER screening could not finish. Retry without GLiNER.") from exc
        # A logit above zero corresponds to a sigmoid score above 0.5.
        hits = (logits[valid.ravel()] > 0).any(axis=0)
        found.update(label for label, hit in zip(("person", "place"), hits) if hit)
        if len(found) == 2:
            break
    return found
