"""Non-destructive parsing of declared formats for assisted DAIMS checks."""

import json
from functools import lru_cache
from pathlib import Path
import re
import unicodedata

import pandas as pd

from daims import NA_VALUES

MISSING = {v.casefold() for v in NA_VALUES} | {"", "missing"}
BAD_TEXT = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\ud800-\udfff\ufffd]")
NUMBER = re.compile(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?")
AMBIGUOUS = re.compile(r"[+-]?[1-9][0-9]{0,2}[.,][0-9]{3}")


def parse_column(series, row):
    """Return canonical strings, invalid count, notation present, and policy.

    Never convert ambiguous tokens by guessing from magnitude or bounds.
    Thousands grouping always requires a declaration.
    """
    raw = series.astype("string[python]").str.strip()
    observed = raw.mask(raw.str.casefold().isin(MISSING))
    if pd.api.types.is_numeric_dtype(series.dtype):
        return observed, 0, False, "typed numbers"
    decimal = str(row.get("decimal separator", "")).strip().lower()
    group = str(row.get("thousands separator", "")).strip().lower()
    decimal = {"comma": ",", "point": "."}.get(decimal, decimal)
    group = {"comma": ",", "point": ".", "space": " "}.get(group, group)
    if decimal not in ("", ".", ",") or group not in ("", ".", ",", " "):
        raise ValueError(
            "Use point or comma for decimals and point, comma or space for grouping."
        )
    if group and (not decimal or group == decimal):
        raise ValueError(
            "Declare a distinct decimal separator when specifying thousands grouping."
        )
    values = observed.dropna().unique()
    candidates = set()
    auto = not decimal
    if auto:
        for v in values:
            if not AMBIGUOUS.fullmatch(v) and NUMBER.fullmatch(v.replace(",", ".")):
                candidates.update(set(v) & {".", ","})
        decimal = next(iter(candidates)) if len(candidates) == 1 else ""
    mixed = auto and len(candidates) > 1
    # Require two different, unambiguous fractional tokens in this field.
    # Never infer a grouping convention, or borrow evidence across fields.
    contextual = False
    if auto and decimal and any(AMBIGUOUS.fullmatch(v) for v in values):
        witnesses = set()
        for v in values:
            if not NUMBER.fullmatch(v.replace(decimal, ".")) or (
                (set(v) & {".", ","}) - {decimal}
            ):
                break
            if re.search(re.escape(decimal) + r"[0-9]", v) and not AMBIGUOUS.fullmatch(
                v
            ):
                witnesses.add(v)
        else:
            contextual = len(witnesses) >= 2
    mark = re.escape(decimal or ".")
    whole = r"[0-9]+"
    if group:
        whole = rf"(?:[0-9]+|[0-9]{{1,3}}(?:{re.escape(group)}[0-9]{{3}})+)"
    pattern = re.compile(
        rf"[+-]?(?:{whole}(?:{mark}[0-9]*)?|{mark}[0-9]+)(?:[eE][+-]?[0-9]+)?"
    )
    converted = {}
    seen = False
    for v in values:
        punctuation = "." in v or "," in v or bool(group and group in v)
        seen |= punctuation
        if not pattern.fullmatch(v) or (
            auto
            and ((AMBIGUOUS.fullmatch(v) and not contextual) or (mixed and punctuation))
        ):
            converted[v] = None
        else:
            token = v.replace(group, "") if group else v
            converted[v] = token.replace(",", ".")
    normalized = observed.map(converted).astype("string[python]")
    invalid = int((observed.notna() & normalized.isna()).sum())
    label = (
        "mixed separators"
        if mixed
        else ("comma" if decimal == "," else "point" if decimal else "unspecified")
    )
    if contextual:
        label += " (inferred from consistent decimals in this field)"
    return normalized, invalid, seen, label


def script_names(values):
    """Approximate script indicators from Unicode letter names, without guessing language."""
    scripts = set()
    for value in values:
        for ch in value:
            if ch.isalpha():
                prefix = unicodedata.name(ch, "UNKNOWN").split()[0]
                scripts.add({"CJK": "HAN"}.get(prefix, prefix))
    return scripts


def declarations(row, field):
    return {s.strip().upper() for s in row.get(field, "").split(";") if s.strip()}


def without_reasons(data, dictionary):
    """Use a separate analysis copy. Preserve the supplied tokens for item 22."""
    dd = (
        dictionary.rename(columns=lambda c: str(c).strip().lower())
        .fillna("")
        .astype(str)
    )
    if "missing reasons" not in dd or "variable name" not in dd:
        return data
    cols = {str(c).strip().lower(): c for c in data}
    out = data.copy()
    for _, r in dd.iterrows():
        c = cols.get(r["variable name"].strip().lower())
        reasons = {v.casefold() for v in declarations(r, "missing reasons")}
        if c is not None and reasons:
            out[c] = data[c].mask(
                data[c]
                .astype("string[python]")
                .str.strip()
                .str.casefold()
                .isin(reasons)
            )
    return out


# Examples from UCSF Health, Basic metabolic panel (see docs/dictionary.md).
# These are neither exhaustive unit lists nor clinical reference intervals.
LAB_UNITS = {
    "glucose": "mg/dL or mmol/L",
    "creatinine": "mg/dL or µmol/L",
    "calcium": "mg/dL or mmol/L",
    "sodium": "mmol/L or mEq/L",
    "potassium": "mmol/L or mEq/L",
    "chloride": "mmol/L",
}


# Only whole labels. Avoid ambiguous short forms such as Na, Ca, K and Cr.
LAB_ALIASES = {
    "hba1c": "hemoglobin a1c", "hb a1c": "hemoglobin a1c",
    "haemoglobin a1c": "hemoglobin a1c",
    "hscrp": "high sensitivity c reactive protein",
    "hs crp": "high sensitivity c reactive protein",
    "alt": "alanine aminotransferase", "ast": "aspartate aminotransferase",
    "alp": "alkaline phosphatase", "ggt": "gamma glutamyl transferase",
    "bun": "blood urea nitrogen",
    "crp": "c reactive protein", "egfr": "estimated glomerular filtration rate",
    "wbc": "white blood cell count", "wbc count": "white blood cell count",
    "rbc": "red blood cell count", "rbc count": "red blood cell count",
    "hgb": "blood hemoglobin", "hb": "blood hemoglobin",
    "hemoglobin": "blood hemoglobin", "haemoglobin": "blood hemoglobin",
    "hct": "hematocrit", "haematocrit": "hematocrit",
    "mcv": "mean corpuscular volume", "mch": "mean corpuscular hemoglobin",
    "mchc": "mean corpuscular hemoglobin concentration",
    "plt": "platelet count (thrombocytes)", "platelets": "platelet count (thrombocytes)",
    "platelet count": "platelet count (thrombocytes)", "mpv": "mean platelet volume",
    "anc": "absolute neutrophil count", "alc": "absolute lymphocyte count",
    "esr": "erythrocyte sedimentation rate",
    "ldl": "low density lipoprotein cholesterol", "ldl c": "low density lipoprotein cholesterol",
    "ldlc": "low density lipoprotein cholesterol", "hdl": "high density lipoprotein cholesterol",
    "hdl c": "high density lipoprotein cholesterol", "hdlc": "high density lipoprotein cholesterol",
    "non hdl c": "non hdl cholesterol", "apob": "apolipoprotein b",
    "apoa1": "apolipoprotein a1", "lp(a)": "lipoprotein(a)",
    "nt probnp": "n terminal pro b type natriuretic peptide",
    "ntprobnp": "n terminal pro b type natriuretic peptide",
    "hs ctnt": "high sensitivity cardiac troponin t",
    "tsh": "thyroid stimulating hormone", "tibc": "total iron binding capacity",
    "uibc": "unsaturated iron binding capacity", "cysc": "cystatin c",
    "fbg": "fasting blood glucose", "ferritin": "serum ferritin",
    "scr": "serum creatinine", "serum cr": "serum creatinine",
    "serum glu": "serum glucose", "plasma glu": "plasma glucose",
    "plasma cr": "plasma creatinine",
    "ft3": "free triiodothyronine", "ft4": "free thyroxine",
    "free t3": "free triiodothyronine", "free t4": "free thyroxine",
    "igf 1": "insulin like growth factor 1", "igf1": "insulin like growth factor 1",
    "igfbp 3": "insulin like growth factor binding protein 3",
    "tsat": "transferrin saturation percentage", "stfr": "soluble transferrin receptor",
    "b12": "serum vitamin b12 (cobalamin)", "vitamin b12": "serum vitamin b12 (cobalamin)",
    "25(oh)d": "25 hydroxyvitamin d", "uacr": "spot urine albumin to creatinine ratio",
}

# Reporting examples from CDC NHANES BIOPRO_J and NGSP, not conversion rules.
REPORTING_UNITS = {
    "blood hemoglobin": "g/dL",
    "c reactive protein": "mg/L",
    "hemoglobin a1c": "% (NGSP) or mmol/mol (IFCC)",
    "serum albumin": "g/dL or g/L",
    "serum globulin": "g/dL or g/L",
    "total serum protein": "g/dL or g/L",
    "total serum bilirubin": "mg/dL or µmol/L",
    "serum iron": "µg/dL or µmol/L",
    "total serum cholesterol": "mg/dL or mmol/L",
    "total serum calcium": "mg/dL or mmol/L",
    "serum triglycerides": "mg/dL or mmol/L",
    "blood urea nitrogen": "mg/dL or mmol/L",
    "serum phosphorus (inorganic phosphate)": "mg/dL or mmol/L",
    "alkaline phosphatase": "U/L or IU/L",
    "gamma glutamyl transferase": "U/L or IU/L",
}


@lru_cache(maxsize=1)
def lab_catalogue():
    root = Path(__file__).parent
    path = root / "daims_resources" / "lab_units.json"
    if not path.is_file():
        path = root / "guide" / "lab_units.json"
    return json.loads(path.read_text(encoding="utf-8"))["examples"]


# LOINC panel members and individual terms. Use the code-specific example
# rather than mixing mass and molar reporting scales under a single code.
LOINC_LABS = {
    "2345-7": ("serum glucose", "mg/dL"), "14749-6": ("serum glucose", "mmol/L"),
    "2160-0": ("serum creatinine", "mg/dL"), "14682-9": ("serum creatinine", "µmol/L"),
    "2951-2": ("serum sodium", "mmol/L"), "2823-3": ("serum potassium", "mmol/L"),
    "2075-0": ("serum chloride", "mmol/L"), "3094-0": ("blood urea nitrogen", "mg/dL"),
    "6690-2": ("white blood cell count", "× 10³/µL"),
    "789-8": ("red blood cell count", "× 10⁶/µL"),
    "718-7": ("blood hemoglobin", "g/dL"), "4544-3": ("hematocrit", "%"),
    "787-2": ("mean corpuscular volume", "fL"), "785-6": ("mean corpuscular hemoglobin", "pg"),
    "786-4": ("mean corpuscular hemoglobin concentration", "g/dL"),
    "777-3": ("platelet count (thrombocytes)", "× 10³/µL"),
    "32623-1": ("mean platelet volume", "fL"),
    "1988-5": ("c reactive protein", "mg/L"),
    "30522-7": ("high sensitivity c reactive protein", "mg/L"),
    "4548-4": ("hemoglobin a1c", "%"),
}
_CONTEXT_NAMES = {
    "na": "sodium", "k": "potassium", "cl": "chloride", "ca": "calcium",
    "cr": "creatinine", "glu": "glucose",
}
_VISIT = re.compile(r" (?:at )?(?:baseline|follow up|followup|visit ?\d+|t\d+|\d+)$")
_DERIVED = re.compile(r"\b(?:delta|changes?|diff|difference|ratio|log\d*|z|score|flag|code|id|normalized|normalised|percentile|transformed)\b")


def _lab_name(text):
    label = re.sub(r"[ _-]+", " ", str(text).strip().casefold()).rstrip(".")
    label = re.sub(r", (serum|plasma)$", r" \1", label)
    # Keep digits that belong to a real name before considering visit suffixes.
    if label not in lab_catalogue() and label not in LAB_ALIASES:
        label = _VISIT.sub("", label)
    label = LAB_ALIASES.get(label, label)
    parts = label.split()
    if len(parts) == 2 and parts[1] in ("serum", "plasma"):
        label = " ".join(reversed(parts))
    terms = label.split()
    if len(terms) == 2 and terms[0] in ("serum", "plasma") and terms[1] in _CONTEXT_NAMES:
        return terms[0] + " " + _CONTEXT_NAMES[terms[1]]
    return LAB_ALIASES.get(label, label)


def _known_lab(label):
    return (label in lab_catalogue() or label in REPORTING_UNITS
            or _scale_pair(label) is not None
            or any(label == f"{specimen} {test}" for specimen in ("serum", "plasma")
                   for test in LAB_UNITS))


def resolve_lab(column, row):
    """Match whole fields. Withhold lab-specific advice on contradictory evidence."""
    name = _lab_name(column)
    description = row.get("description", "").strip()
    description = re.sub(r"\s*\((?:%|[munpµμ]?(?:g|mol|IU|U)/(?:[dmµμu]?[Ll]|mol))\)$", "", description)
    desc = _lab_name(description)
    codes = {row.get(k, "").strip() for k in ("loinc", "loinc code")} - {""}
    if len(codes) > 1 or (codes and not codes.issubset(LOINC_LABS)):
        return None
    code_label, example = LOINC_LABS.get(next(iter(codes), ""), ("", ""))
    labels = [v for v in (name, desc) if _known_lab(v)]
    if not labels and not code_label:
        return None
    label = labels[0] if labels else code_label
    if len(set(labels)) > 1:
        return None
    if code_label and label != code_label and label != code_label.replace("serum ", "plasma "):
        return None
    for v in (name, desc):
        if not v or v == label:
            continue
        if _DERIVED.search(v) or re.search(r"\b(?:urine|urinary|csf|saliva|stool)\b", v):
            return None
        if (v.startswith("serum ") and label.startswith("plasma ")) or (
            v.startswith("plasma ") and label.startswith("serum ")
        ):
            return None
        test = _CONTEXT_NAMES.get(v, v)
        if test in LAB_UNITS and label not in {"serum " + test, "plasma " + test}:
            return None
    return label, example


def unit_key(symbol):
    """Normalise typography without changing scale or prefix case."""
    symbol = symbol.strip().replace("µ", "u").replace("μ", "u")
    symbol = re.sub(r"\s*/\s*", "/", symbol)
    symbol = re.sub(r"(^|/)([dcmu]?)l$", r"\1\2L", symbol)
    return {"mcg": "ug", "mcg/L": "ug/L", "mcg/dL": "ug/dL",
            "mcg/mL": "ug/mL"}.get(symbol, symbol)


def comparison_unit(symbol):
    """Collapse exact scale identities only. Never convert measured values."""
    key = unit_key(symbol)
    # A millilitre and the next smaller numerator prefix both scale by 10^-3.
    match = re.fullmatch(r"([munpf])(g|mol)/mL", key)
    if match:
        prefix, quantity = match.groups()
        return dict(zip("munpf", ("", "m", "u", "n", "p")))[prefix] + quantity + "/L"
    return key


def companion_units(key, row, names):
    """An explicit dictionary link takes precedence over conventional names."""
    link = row.get("unit column", "").strip().lower()
    if link:
        return [link] if link in names and link != key else []
    return [key + sep + suffix for sep in ("_", " ", "-")
            for suffix in ("unit", "units") if key + sep + suffix in names]


def lab_advisories(column, declared, canonical, example=""):
    """Yield unscored notes only for explicitly named measurements."""
    label = _lab_name(column)
    parts = label.split()
    examples = example
    if not examples and len(parts) == 2 and {"serum", "plasma"} & set(parts):
        examples = next((LAB_UNITS[p] for p in parts if p in LAB_UNITS), None)
    if not examples:
        examples = REPORTING_UNITS.get(label) or lab_catalogue().get(label)
    if not examples:
        return
    unit = unit_key(declared)
    if not unit:
        yield 10, f"Confirm the source unit (examples include {examples})."
    # Only flag clear conflicts. An unfamiliar unit may still be legitimate.
    concentration = r"[munpf]?(?:g|mol)/(?:[dmu]?L)"
    first = unit_key(examples.split()[0])
    is_concentration = bool(re.fullmatch(concentration, first))
    enzyme = first in {"U/L", "IU/L"}
    a1c = label == "hemoglobin a1c"
    incompatible = {"kg", "g", "mg", "ug", "mol", "mmol", "L", "mL",
                    "cm", "mm", "s", "min", "mmHg"}
    if is_concentration or enzyme:
        incompatible.update({"%", "unitless", "mmol/mol"})
    if a1c or enzyme:
        if re.fullmatch(concentration, unit):
            incompatible.add(unit)
    if a1c:
        incompatible.update({"U/L", "IU/L"})
    if (is_concentration or enzyme or a1c) and unit in incompatible:
        yield 20, f"Verify '{unit}' against the source. Examples include {examples}."
    if not is_concentration:
        return
    values = pd.to_numeric(canonical, errors="coerce")
    negative = int(((values < 0) & (values > -float("inf"))).sum())
    if negative:
        yield 11, (
            f"Negative readings ({negative}). Check the source result, assay reporting "
            "convention and missing-value codes."
        )


# CDC BIOPRO_J conversion factors, ordered by increasing numeric scale.
# These apply only to raw concentrations. No unit assignment or conversion.
SCALE_PAIRS = {
    "glucose": ("mmol/L", "mg/dL", 1 / 0.0555),
    "creatinine": ("mg/dL", "µmol/L", 88.4),
    "albumin": ("g/dL", "g/L", 10.0),
    "globulin": ("g/dL", "g/L", 10.0),
    "total protein": ("g/dL", "g/L", 10.0),
    "total cholesterol": ("mmol/L", "mg/dL", 1 / 0.0259),
    "uric acid": ("mg/dL", "µmol/L", 59.48),
    "total calcium": ("mmol/L", "mg/dL", 4.0),
}


def _scale_pattern(values):
    """Return log ratios of corresponding quartiles for a supported split."""
    import numpy as np

    if len(values) < 100:
        return None
    x = np.asarray(values, dtype=float)
    if not np.isfinite(x).all() or (x <= 0).any():
        return None
    log_values = np.sort(np.log(x))
    gaps = np.diff(log_values)
    minimum = max(50, (len(x) + 9) // 10)
    # Search only splits with enough evidence on both sides.
    eligible = gaps[minimum - 1:len(x) - minimum]
    if eligible.max() < np.log(2):
        return None
    cut = minimum + int(eligible.argmax())
    low, high = log_values[:cut], log_values[cut:]
    if min(np.unique(low).size, np.unique(high).size) < 8:
        return None
    q = [0.25, 0.5, 0.75]
    return np.quantile(high, q) - np.quantile(low, q)


def _matches(pattern, factor):
    import numpy as np

    return pattern is not None and bool(
        np.all(np.abs(pattern - np.log(factor)) <= np.log([1.15, 1.10, 1.15]))
    )


def scale_signal(values, factor):
    """Test one conversion factor, also used by the reproduction script."""
    return _matches(_scale_pattern(values), factor)


def _scale_pair(label):
    parts = label.split()
    specimens = [p for p in parts if p in ("serum", "plasma")]
    if len(specimens) == 1:
        parts.remove(specimens[0])
        return SCALE_PAIRS.get(" ".join(parts))


def scale_advisory(column, declared, canonical):
    """Check selected pairs and SI prefix shifts without assigning units."""
    if len(canonical) < 100:
        return None
    label = _lab_name(column)
    pair = _scale_pair(label)
    concentration = r"[munpf]?(g|mol)/(?:[dmu]?L)"
    if not pair and not re.fullmatch(concentration, lab_catalogue().get(label, "")):
        return None
    unit = comparison_unit(declared)
    if unit and not re.fullmatch(concentration, unit):
        return None
    values = pd.to_numeric(canonical.dropna(), errors="coerce")
    pattern = _scale_pattern(values.to_numpy(dtype=float, na_value=float("nan")))
    if pattern is None:
        return None
    if pair:
        small, large, factor = pair
        if (not unit or unit in {comparison_unit(small), comparison_unit(large)}) and _matches(pattern, factor):
            return (
                f"Two groups of readings differ roughly {factor:.3g}-fold. "
                f"This could reflect different patient groups or reporting in {small} and {large}. "
                "Verify the original units before combining readings."
            )
    if _matches(pattern, 1000):
        return (
            "Two groups of readings differ roughly 1,000-fold. Check the original "
            "unit prefixes and decimal notation. Patient groups can also differ."
        )
    return None
