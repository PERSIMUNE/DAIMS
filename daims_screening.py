"""Offline detectors for review_dataset. Never cache or return input text."""

from collections import Counter
from functools import lru_cache
from importlib.util import find_spec
import re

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


@lru_cache(maxsize=1)
def _english_model():
    import en_core_web_sm

    return en_core_web_sm.load(enable=["tok2vec", "ner"])


def identifiers(values, *, names=False, measurement=False, numeric_key=False):
    """Count cells per entity type. Do not retain matched spans."""
    from stdnum.dk import cpr
    from email_validator import validate_email, EmailNotValidError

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
        # Compact single-letter numeric codes are not English prose.
        # All structured identifier recognizers above still inspect them.
        if (
            names
            and any(c.isalpha() for c in text)
            and not re.fullmatch(r"[a-zA-Z][0-9]+", text.strip())
        ):
            for ent in _english_model()(text).ents:
                if ent.label_ in {"PERSON", "GPE", "LOC"}:
                    found.add("person" if ent.label_ == "PERSON" else "place")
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
    if not available() or find_spec("en_core_web_sm") is None:
        return False
    try:
        _english_model()
    except (ImportError, OSError, ValueError, RuntimeError):
        return False
    return True
