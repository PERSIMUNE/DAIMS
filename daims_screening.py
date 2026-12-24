"""Offline detectors for review_dataset. Never cache or return input text."""

from collections import Counter
from functools import lru_cache
from importlib.util import find_spec
import re
from pathlib import Path

EMAIL = re.compile(r"[\w.!#$%&'*+/=?^_'{|}~-]{1,64}@[\w.-]{1,253}")
CPR = re.compile(r"(?<!\d)\d{6}[- ]?\d{4}(?!\d)")
# Only parse unit symbols, never arbitrary expressions from the dictionary.
SYMBOL = re.compile(r"[a-zA-Zµμ%]{1,20}(?:/[a-zA-Zµμ]{1,20})?")


@lru_cache(maxsize=1)
def _language():
    from lingua import LanguageDetectorBuilder

    return (
        LanguageDetectorBuilder.from_all_languages()
        .with_low_accuracy_mode()
        .with_minimum_relative_distance(0.25)
        .build()
    )


def languages(values):
    """Count eligible entries. Short clinical labels are not reliable prose."""
    counts = Counter()
    for text, n in values.value_counts().items():
        letters = sum(c.isalpha() for c in text)
        if not letters:
            continue
        if letters < 50:
            counts["short"] += int(n)
            continue
        guess = _language().detect_language_of(text)
        key = (
            "uncertain"
            if guess is None
            else "English"
            if guess.name == "ENGLISH"
            else "other"
        )
        counts[key] += int(n)
    return counts


@lru_cache(maxsize=1)
def _recognizers():
    from presidio_analyzer.predefined_recognizers import (
        PhoneRecognizer,
        CreditCardRecognizer,
        IbanRecognizer,
        IpRecognizer,
    )

    # Avoid AnalyzerEngine defaults which can initiate model downloads.
    return {
        "phone": PhoneRecognizer(supported_regions=("DK", "US", "GB")),
        "payment card": CreditCardRecognizer(),
        "bank account": IbanRecognizer(),
        "network address": IpRecognizer(),
    }


# Only these pinned, checksum-verified spaCy model data are eligible for download.
ENTITY_MODELS = {
    "zh": ("Chinese", "zh_core_web_sm", "7de3bd267176b9b2a8defb6997c1cd296da16c57b5e712f72ea44a51755421c8"),
    "ko": ("Korean", "ko_core_news_sm", "15486b93a22ec8ee43f787390afdb4e2086851573eb12b69dd2c4f2a95b3e0a4"),
    "ja": ("Japanese", "ja_core_news_sm", "65693016b7cf33ffa845af3523a9c9b8d9aabae85dfc2e46731513a5e03def04"),
    "da": ("Danish", "da_core_news_sm", "8caeb4dc26f56de8abcf70399b202a0b2223d38664b1a59f1cb8db0000808bc9"),
    "de": ("German", "de_core_news_sm", "fec69fec52b1780f2d269d5af7582a5e28028738bd3190532459aeb473bfa3e7"),
    "en": ("English", "en_core_web_sm", "1932429db727d4bff3deed6b34cfc05df17794f4a52eeb26cf8928f7c1a0fb85"),
    "es": ("Spanish", "es_core_news_sm", "e451a83d6df79b87e9eed0cb553f03e99e36a3bab18a7b79f0dcfd1fdf875e12"),
    "fr": ("French", "fr_core_news_sm", "7d6ad14cd5078e53147bfbf70fb9d433c6a3865b695fda2657140bbc59a27e29"),
    "it": ("Italian", "it_core_news_sm", "3f617bf9a8ae0418953cf1fbf014e10272684c4229e882a7fd748b637d0100bf"),
    "nb": ("Norwegian Bokmål", "nb_core_news_sm", "086f2cfcc1568b2ee49a2ab297f7910f2645ae6892f2d5d15d8b077f5d0bd773"),
    "nl": ("Dutch", "nl_core_news_sm", "a76978477821f213ca76a46c686df1b1d41462905d4868bc53eac086adca8b7e"),
    "pl": ("Polish", "pl_core_news_sm", "9b536db854b0cdb9132a74f68b392b8112ab6030f971bb03282462362a940dbb"),
    "pt": ("Portuguese", "pt_core_news_sm", "c304fa04db3af73cd08a250feacf560506e15a2ec2469bd1b09f06847f6b455c"),
    "sv": ("Swedish", "sv_core_news_sm", "be4929fb30523dca0b6672f999cdbf4d64f165419f1eed0014ca3a36599b8b4d"),
}


SCREEN_NAMES = {k: v[0] for k, v in ENTITY_MODELS.items()}
SCREEN_NAMES["gliner"] = "Multilingual (GLiNER)"


def screen_options():
    options = sorted(v[0] for v in ENTITY_MODELS.values())
    if find_spec("onnxruntime") and find_spec("tokenizers"):
        options.insert(0, SCREEN_NAMES["gliner"])
    return options


def model_path(package):
    return Path.home() / ".daims" / "models" / (package + "-3.8.0")


def _install_data(url, digest, prefix, target):
    """Stream a pinned archive and keep only its verified model data."""
    import hashlib
    import tempfile
    import zipfile
    import requests

    if target.is_dir():
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        wheel = Path(tmp) / "model.whl"
        checksum = hashlib.sha256()
        with requests.get(url, timeout=60, stream=True) as response, wheel.open("wb") as out:
            response.raise_for_status()
            for chunk in response.iter_content(1024 * 1024):
                if out.tell() + len(chunk) > 96 * 1024 * 1024:
                    raise ValueError("Unexpected model size")
                checksum.update(chunk)
                out.write(chunk)
        if checksum.hexdigest() != digest:
            raise ValueError("Model checksum mismatch")
        with zipfile.ZipFile(wheel) as archive:
            archive.extractall(tmp, [p for p in archive.namelist() if p.startswith(prefix)])
            for entry in archive.namelist():
                if ".dist-info/licenses/" in entry and not entry.endswith("/"):
                    (Path(tmp) / prefix / Path(entry).name).write_bytes(archive.read(entry))
        try:
            (Path(tmp) / prefix).rename(target)
        except OSError:
            if not target.is_dir():
                raise


def _dictionary_dir():
    return Path.home() / ".daims" / "models" / "sudachidict_core-20261015"


def prepare_model(code):
    """Download only the selected resources, without sending any input text."""
    if code == "gliner":
        import daims_gliner
        if not daims_gliner.load.cache_info().currsize:
            daims_gliner.prepare()
        return
    if code not in ENTITY_MODELS:
        raise ValueError("Unsupported language model")
    _, package, digest = ENTITY_MODELS[code]
    target = model_path(package)
    if find_spec(package) is None:
        url = ("https://github.com/explosion/spacy-models/releases/download/"
               f"{target.name}/{target.name}-py3-none-any.whl")
        _install_data(url, digest, f"{package}/{target.name}/", target)
    if code == "ja" and find_spec("sudachidict_core") is None:
        _install_data(
            "https://files.pythonhosted.org/packages/3d/6a/"
            "9dddc36e33ff7f86e394315a77b90d0f41bfd161e011d77a8397662d53e0/"
            "sudachidict_core-20261015-py3-none-any.whl",
            "6d7774b518e64c88a0578975d569590b3dae3b3c834f166486aa611879ee9d98",
            "sudachidict_core/", _dictionary_dir(),
        )


def _japanese_config():
    """Use the pinned pipeline's default split mode with an on-demand dictionary."""
    import spacy
    from spacy.lang.ja import JapaneseTokenizer
    from sudachipy import Dictionary, SplitMode

    dictionary = _dictionary_dir() / "resources" / "system.dic"
    if not dictionary.is_file():
        raise ValueError("Run prepare_model('ja') to download the Japanese dictionary.")

    class LocalTokenizer(JapaneseTokenizer):
        def __init__(self, vocab):
            self.vocab = vocab
            self.split_mode = None
            self.need_subtokens = False
            self.tokenizer = Dictionary(dict=str(dictionary)).tokenizer(mode=SplitMode.A)

        def from_disk(self, path, **kwargs):
            # The stock loader reopens the system dictionary instead of the local copy.
            return self

    @spacy.registry.tokenizers("daims.ja.v1")
    def build(split_mode=None):
        if split_mode not in (None, "A"):
            raise ValueError("Unsupported Japanese split mode")
        return lambda nlp: LocalTokenizer(nlp.vocab)

    return {"nlp.tokenizer.@tokenizers": "daims.ja.v1"}


@lru_cache(maxsize=len(ENTITY_MODELS))
def entity_model(code):
    if code == "gliner":
        import daims_gliner
        return daims_gliner.load()
    import spacy
    _, package, _ = ENTITY_MODELS[code]
    path = model_path(package)
    if not path.is_dir() and find_spec(package) is None:
        raise ValueError(f"Prepare the model first with prepare_model('{code}').")
    config = _japanese_config() if code == "ja" and find_spec("sudachidict_core") is None else {}
    return spacy.load(
        path if path.is_dir() else package, config=config,
        exclude=["parser", "tagger", "morphologizer", "lemmatizer", "attribute_ruler", "senter"],
    )


def _english_model():
    return entity_model("en")


def identifiers(values, *, names=False, measurement=False, numeric_key=False):
    """Count cells per entity type. Do not retain matched spans."""
    from stdnum.dk import cpr
    from email_validator import validate_email, EmailNotValidError

    codes = ("en",) if names is True else (names or ())
    if isinstance(codes, str):
        codes = (codes,)
    models = [_english_model() if code == "en" else entity_model(code)
              for code in codes if code != "gliner"]
    counts = Counter()
    for text, n in values.value_counts().items():
        found = set()
        if "@" in text:
            for candidate in EMAIL.finditer(text):
                try:
                    validate_email(
                        candidate.group().rstrip("."), check_deliverability=False
                    )
                    found.add("email")
                    break
                except EmailNotValidError:
                    continue
        if any(c.isdigit() for c in text) or "::" in text:
            if any(cpr.is_valid(m.group()) for m in CPR.finditer(text)):
                found.add("Danish CPR")
            digits = sum(c.isdigit() for c in text)
            for label, detector in _recognizers().items():
                if (
                    label == "phone"
                    and measurement
                    and re.fullmatch(r"-?[0-9]+[.,][0-9]+(?:[eE][+-]?[0-9]+)?", text)
                ):
                    continue
                if label == "network address":
                    if text.count(".") < 3 and text.count(":") < 2:
                        continue
                elif (
                    digits < {"phone": 7, "payment card": 12, "bank account": 2}[label]
                ):
                    continue
                if label == "bank account" and not re.search(r"[A-Za-z]{2}\d{2}", text):
                    continue
                if detector.analyze(text=text, entities=detector.supported_entities):
                    if (
                        label == "phone"
                        and numeric_key
                        and re.fullmatch(r"[0-9]+", text)
                    ):
                        found.add("numeric key overlap")
                    else:
                        found.add(label)
        # Compact single-letter numeric codes are not prose.
        # All structured identifier recognizers above still inspect them.
        if (
            names
            and any(c.isalpha() for c in text)
            and not re.fullmatch(r"[a-zA-Z][0-9]+", text.strip())
        ):
            if "gliner" in codes:
                from daims_gliner import categories
                found.update(categories(text))
            for model in models:
                for ent in model(text).ents:
                    if ent.label_ in {"PERSON", "PER", "PRS", "PS", "persName"}:
                        found.add("person")
                    elif ent.label_ in {"GPE", "LOC", "LC", "GPE_LOC", "placeName", "geogName"}:
                        found.add("place")
        for label in found:
            counts[label] += int(n)
    return counts


@lru_cache(maxsize=1)
def _registry():
    from pint import UnitRegistry

    return UnitRegistry()


def unit_difference(observed, declared):
    """Compare recognised units. No automatic conversion."""
    from pint.errors import UndefinedUnitError

    if not all(SYMBOL.fullmatch(u) for u in (observed, declared)):
        return "unresolved"
    reg = _registry()
    try:
        a, b = reg.Unit(observed), reg.Unit(declared)
        if a == b:
            return "same"
        if a.dimensionality != b.dimensionality:
            return "incompatible dimensions"
        return "different units with compatible dimensions"
    except (UndefinedUnitError, ValueError, TypeError):
        return "unresolved"


def available():
    return all(
        find_spec(name) is not None
        for name in ("presidio_analyzer", "lingua", "stdnum", "pint", "email_validator")
    )


def language_codes(values):
    """Report aggregate ISO 639-1 codes without returning source passages."""
    counts = Counter()
    for text, n in values.value_counts().items():
        letters = sum(ch.isalpha() for ch in text)
        if not letters:
            continue
        if letters < 50:
            counts["short"] += int(n)
        else:
            guess = _language().detect_language_of(text)
            counts[guess.iso_code_639_1.name if guess is not None else "uncertain"] += (
                int(n)
            )
    return counts


def english_screen_available():
    """Enable optional local recognition only when the installed model loads."""
    if not available() or find_spec("spacy") is None:
        return False
    try:
        _english_model()
    except (ImportError, OSError, ValueError, RuntimeError):
        return False
    return True
