"""Automatic screening for DAIMS items 16–24. Never edit observations."""

from datetime import datetime
import math
import re
import unicodedata
import pandas as pd
import daims_screening as detectors

from daims import NA_VALUES, validate_dataset

MISSING = {x.lower() for x in NA_VALUES} | {"", "missing"}
STATUSES = ("Pass", "Fail", "Not applicable")
ITEMS = """Each analysed column has an entry in the data dictionary
The first declared identifier is present, complete and unique across rows
Analysed column names and values use characters in Python's string.printable set
No duplicate rows or columns after normalisation
The sole declared identifier is the first column
The last column is a declared outcome
Continuous values use plain numeric syntax with at most one separator
No disallowed missing markers or mixture of empty fields and the label “missing” detected
Each row has a non-identifier value and each analysed column has data
Analysed columns are listed and dictionary entries specify units
Continuous values meet the declared numeric ranges
Observed non-identifier categories occur in the dictionary lists
No observed non-identifier category has a relative frequency below 5%
No continuous pair has absolute Pearson correlation above 0.999
No continuous value lies more than three interquartile ranges beyond either quartile
Observed dates match the declared formats
Observed decimal separators are points
Latin script check for text and English language check for passages with at least 50 letters
Observed codes match the supplied approved lists
No conflicting unit suffixes or case variants of categorical labels detected
Continuous entries parse as finite numbers and declared date sequences are chronological
Detected missing entries use declared reason labels
No predictor flagged by identifier, timing or administrative field rules
No potential identifiers detected by the enabled screening rules""".splitlines()
GUIDANCE = {
    16: "Confirm the expected date format and time zone before ordering observations.",
    17: "Grouping and decimal separators can be ambiguous. Check the source convention. See also check 7.",
    18: "Short labels, mixed languages and ambiguous text need review. No automatic check establishes translation quality.",
    19: "List membership cannot verify a terminology standard. Confirm the system, version and completeness.",
    20: "Check units, coding and definitions across sites and periods, including undocumented changes.",
    21: "Only numeric parsing and declared date order are checked. Verify flags at source before editing records.",
    22: "Markers do not establish why data are missing. Check whether reasons were recorded correctly.",
    23: "Names cannot establish relevance or timing. Check the study protocol and intended use.",
    24: "Phone detection skips plain decimals in continuous measurement fields. Patterns can miss identifiers, free text and identifying combinations. A negative screen cannot certify de-identification.",
}
SCOPE = {
    16: "Preserved date strings against supported dictionary formats",
    17: "Decimal notation in preserved continuous values",
    18: "Unicode script of nonmissing text values",
    19: "Membership in supplied approved code lists",
    20: "Mixed unit suffixes, declared units and label case variants",
    21: "Finite numeric values and declared date order",
    22: "Missing markers and selected English reason labels",
    23: "Predictor names and declared availability at prediction",
    24: "Selected field names, email, phone and identity number patterns",
}
SENSITIVE = re.compile(
    r"\b(?:name|first ?name|last ?name|full ?name|address|phone|mobile|e ?mail|cpr|ssn|passport|dob|date of birth|postcode|mrn|national id)\b"
)
CONTACT = r"[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]+|(?<!\d)\d{6}[- ]?\d{4}(?!\d)|(?<!\d)(?:\+45[ -]?)?(?:\d{2}[ -]?){3}\d{2}(?!\d)|\+\d[\d ()-]{7,16}\d"
LABEL = r"not (?:tested|ordered|requested|measured|applicable|done)|refused|unknown|unavailable"
UNIT = r"^[+-]?[0-9.,]+\s*([a-zA-Zµμ%]+(?:/[a-zA-Z]+)?)$"


def _non_latin(value):
    return any(c.isalpha() and "LATIN" not in unicodedata.name(c, "") for c in value)


def _date(value, fmt):
    try:
        dt = datetime.strptime(value, fmt)
        return dt if dt.strftime(fmt) == value else None
    except (ValueError, OverflowError):
        return None


def _supported(fmt):
    # Fixed-width numeric dates, optional time and numeric UTC offset.
    directives = re.findall("%.", fmt)
    return (
        all(directives.count(t) == 1 for t in ("%Y", "%m", "%d"))
        and len(directives) == len(set(directives))
        and re.fullmatch(r"(?:%[YmdHMSz]|[T .:/-])+", fmt)
        and ("%M" not in fmt or "%H" in fmt)
        and ("%S" not in fmt or "%M" in fmt)
    )


def assessment_counts(status):
    """Descriptive counts. No weighting or imputation of unresolved checks."""
    passed = int(status.eq("Pass").sum())
    failed = int(status.eq("Fail").sum())
    na = int(status.eq("Not applicable").sum())
    return dict(
        passed=passed,
        failed=failed,
        assessed=passed + failed,
        applicable=len(status) - na,
        unknown=len(status) - na - passed - failed,
        inapplicable=na,
    )


def assessment_title(status):
    c = assessment_counts(status)
    if c["unknown"]:
        raise ValueError("Expected automatic results for every item.")
    if not c["assessed"]:
        return "DAIMS score: unavailable (no applicable checks)"
    passed, total = c["passed"], c["assessed"]
    return f"DAIMS score: {passed / total:.1%} ({passed}/{total} applicable checks passed)"


def assessment_summary(status):
    c = assessment_counts(status)
    return f"{len(status)} checks · {c['passed']} passed · {c['failed']} failed · {c['inapplicable']} not applicable"


def results_table(report):
    result = report.checklist[["Item", "Mark if true", "Notification"]].copy()
    result.columns = ["Checklist item", "Automatic screening result", "Notification"]
    result.index.name = "#"
    return result


def assess_fields(report, data, fields, names):
    """Reassess availability and separate notation, bounds and finite values."""
    sheet = report.checklist

    def mark(n, status, reason=""):
        sheet.loc[n, ["Mark if true", "Automatically checked", "Notification"]] = [
            status,
            "No" if status == "Unknown" else "Yes",
            reason,
        ]
        report.notes.pop(n, None)

    def role(k):
        return fields[k]["role"].strip().lower()

    matched = names.keys() & fields.keys()
    active = [k for k in matched if role(k) != "other"]

    def columns(kind):
        return [
            k
            for k in active
            if fields[k]["variable type"].strip().lower() == kind
            and role(k) != "identifier"
        ]

    cont = columns("continuous")
    cat = columns("categorical")
    aligned = names.keys() == fields.keys()
    absent = "Not applicable" if aligned else "Unknown"
    if not active:
        raise ValueError(
            "The dataset must include at least one matched analysis column."
        )
    if not any(role(k) == "outcome" for k in fields):
        mark(6, absent, "No outcome declared.")
    if not any(role(k) == "identifier" for k in fields):
        mark(2, absent, "No identifier declared.")
        mark(5, absent, "No identifier declared.")
    if not aligned:
        for n in (7, 11, 12, 13, 14, 15):
            if sheet.at[n, "Mark if true"] == "Pass":
                mark(n, "Unknown", "Incomplete column mapping.")

    def observed(k):
        v = data[names[k]].astype("string[python]").str.strip()
        return v.mask(v.str.lower().isin(MISSING))

    if not cat:
        for n in (12, 13):
            mark(n, absent, "No categorical measurements.")
    else:
        missing_cat = any(observed(k).count() == 0 for k in cat)
        if missing_cat and sheet.at[13, "Mark if true"] == "Pass":
            mark(13, "Unknown", "No observations for a categorical variable.")
        unlisted = False
        incomplete = not aligned
        for k in cat:
            levels = {
                v.strip().lower()
                for v in fields[k].get("categories or range", "").split(";")
                if v.strip()
            }
            v = observed(k).dropna().str.lower()
            if v.empty or not levels:
                incomplete = True
            elif not v.isin(levels).all():
                unlisted = True
        if unlisted:
            mark(12, "Fail", "Observed category outside the supplied list.")
        elif incomplete:
            mark(12, "Unknown", "Missing categories or reference list.")
        else:
            mark(12, "Pass")
    if len(cont) < 2:
        mark(14, absent, "Fewer than two continuous measurements.")
    if not cont:
        for n in (7, 11, 15):
            mark(n, absent, "No continuous measurements.")
        return
    numbers = {}
    incomplete = not aligned
    missing_bounds = not aligned
    outside = False
    bad_format = False
    outlier = False
    insufficient = False
    for k in cont:
        raw = observed(k)
        v = raw.dropna()
        # A single comma is left to check 17. Check 7 tests the syntax.
        bad_format |= not v.str.fullmatch(
            r"-?(?:[0-9]+(?:[.,][0-9]*)?|[.,][0-9]+)"
        ).all()
        num = pd.to_numeric(raw, errors="coerce").astype(float)
        num = num.where(num.map(math.isfinite))
        numbers[k] = num
        incomplete |= num.count() != len(v) or v.empty
        try:
            lo, hi = map(float, fields[k].get("categories or range", "").split(";"))
            if not (math.isfinite(lo) and math.isfinite(hi) and lo <= hi):
                raise ValueError
        except ValueError:
            missing_bounds = True
        else:
            outside |= not num.dropna().between(lo, hi).all()
        if num.count() < 2:
            insufficient = True
        else:
            low, high = num.quantile([0.25, 0.75])
            margin = 3 * (high - low)
            outlier |= not num.dropna().between(low - margin, high + margin).all()

    def decide(n, violation, uncertain, issue):
        if violation:
            mark(n, "Fail", issue)
        elif uncertain:
            mark(n, "Unknown", "Incomplete measurements or missing rule inputs.")
        else:
            mark(n, "Pass")

    decide(
        7,
        bad_format,
        not aligned or any(observed(k).count() == 0 for k in cont),
        "Invalid numeric syntax.",
    )
    decide(
        11, outside, incomplete or missing_bounds, "Value outside the declared range."
    )
    decide(
        15,
        outlier,
        incomplete or insufficient,
        "Value beyond the three-interquartile-range fences.",
    )
    if len(cont) >= 2:
        corr = pd.DataFrame(numbers).corr(min_periods=3)
        pairs = [abs(corr.iloc[i, j]) for i in range(len(cont)) for j in range(i)]
        decide(
            14,
            any(x > 0.999 for x in pairs),
            incomplete or any(pd.isna(x) for x in pairs),
            "Absolute correlation exceeds 0.999.",
        )


def review_dataset(
    data, dictionary, *, original_text=False, enhanced=None, english_entities=False
):
    """Return a ValidationReport with evidence in notes and statuses in checklist.

    The screens table records automatic findings separately from scored decisions.
    Only opt into format decisions when source strings have been preserved.
    """
    if enhanced is None:
        enhanced = detectors.available()
    if enhanced and not detectors.available():
        raise ImportError(
            "Install the DAIMS screening extra to run package-based screens."
        )
    if english_entities and not enhanced:
        raise ValueError("English entity recognition requires enhanced screening.")
    if english_entities:
        detectors._english_model()
    scope = SCOPE.copy()
    if enhanced:
        scope[18] = (
            "Unicode script and Lingua language estimates for entries with at least 50 letters"
        )
        scope[20] += ". Pint compares supported suffixes with declared units"
        scope[24] = (
            "Selected field names, Presidio phone, payment card, bank account and network address recognizers, email syntax and Danish CPR format"
            + (
                ". English person and place recognition enabled"
                if english_entities
                else ". Person and place recognition off"
            )
        )
    report = validate_dataset(data, dictionary)
    sheet = report.checklist
    report.legacy_items = sheet["Item"].copy()
    sheet["Item"] = ITEMS
    d = (
        dictionary.rename(columns=lambda c: str(c).strip().lower())
        .fillna("")
        .astype(str)
    )
    fields = {row["variable name"].strip().lower(): row for _, row in d.iterrows()}
    names = {str(c).strip().lower(): c for c in data}
    assess_fields(report, data, fields, names)
    # Each applicable rule requires the inputs needed to verify it.
    requirements = {
        11: "Supply valid numeric values and lower and upper bounds.",
        14: "Provide at least three paired observations with variation in both fields.",
        15: "Provide at least two finite measurements per field.",
    }
    for n in sheet.index[:15]:
        if sheet.at[n, "Mark if true"] == "Unknown":
            reason = sheet.at[n, "Notification"] or "Check the column mapping."
            sheet.at[n, "Notification"] = "Missing prerequisite. " + requirements.get(
                n, reason
            )
            sheet.at[n, "Mark if true"] = "Fail"
            sheet.at[n, "Automatically checked"] = "Yes"
    evidence = {n: [] for n in GUIDANCE}
    complete = {16: True, 17: True}
    decimal_seen = False
    failed = set()
    dates = {}
    screened = set()
    partial = set()
    alerts = set()
    language_evaluated = False
    prose_present = False
    if not enhanced:
        for n in (18, 20, 24):
            partial.add(n)
            evidence[n].append(
                "Basic rules only. Package-based checks disabled or unavailable."
            )
    if (
        names.keys() != fields.keys()
        or len(fields) != len(d)
        or len(names) != len(data.columns)
    ):
        partial.update([16, 17, 19, 20, 21, 23])
        for item in partial:
            evidence[item].append("Column mapping is incomplete or ambiguous.")
        complete = {16: False, 17: False}

    def flag(n, field, reason):
        evidence[n].append(f"{field} · {reason}")

    for n, kind in [(16, "date and time"), (17, "continuous")]:
        expected = {
            k for k, r in fields.items() if r["variable type"].strip().lower() == kind
        }
        if not expected and names.keys() == fields.keys():
            continue
        if not expected or expected - names.keys() or names.keys() - fields.keys():
            complete[n] = False
            flag(n, "Coverage", "No applicable columns or incomplete column mapping.")
    for key, col in names.items():
        row = fields.get(key, {})
        kind = row.get("variable type", "").strip().lower()
        role = row.get("role", "").strip().lower()
        raw = data[col].dropna()
        text = raw.astype("string[python]").str.strip()
        values = text[~text.str.lower().isin(MISSING)]
        name = re.sub(
            r"[^a-z0-9]+", " ", re.sub(r"([a-z])([A-Z])", r"\1 \2", str(col)).lower()
        )
        if kind in ("date and time", "continuous"):
            n = 16 if kind == "date and time" else 17
            fmt = row.get("date format", "").strip()
            if (
                not original_text
                or not all(isinstance(x, str) for x in raw)
                or values.empty
            ):
                complete[n] = False
                flag(n, col, "Original nonmissing text required.")
            elif n == 16:
                if not _supported(fmt):
                    complete[n] = False
                    flag(
                        n, col, "Supply Date format, e.g. %Y-%m-%d or %Y-%m-%d %H:%M%z."
                    )
                else:
                    screened.add(n)
                    parsed = {v: _date(v, fmt) for v in values.unique()}
                    invalid = sum(parsed[v] is None for v in values)
                    dates[key] = {
                        i: parsed.get(v)
                        for i, v in enumerate(
                            data[col].astype("string[python]").str.strip()
                        )
                        if pd.notna(v)
                    }
                    flag(
                        n,
                        col,
                        f"{invalid} of {len(values)} dates invalid or inconsistent with {fmt}.",
                    )
                    if invalid:
                        failed.add(n)
            else:
                screened.add(n)
                number = r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?"
                decimal_seen |= bool(values.str.contains(".", regex=False).any())
                bad = values[~values.str.fullmatch(number)]
                commas = bad.str.fullmatch(r"[+-]?[0-9]+,[0-9]+")
                ambiguous = bad.str.fullmatch(r"[+-]?[0-9]{1,3},[0-9]{3}")
                errors = int((commas & ~ambiguous).sum())
                if errors:
                    failed.add(n)
                if len(bad) > errors:
                    complete[n] = False
                flag(
                    n,
                    col,
                    f"{errors} decimal commas, {len(bad)-errors} ambiguous or unparsed among {len(values)} values.",
                )
        if kind == "continuous" and len(values):
            screened.add(21)
            numeric = pd.to_numeric(values, errors="coerce")
            valid = numeric.map(lambda x: pd.notna(x) and math.isfinite(x))
            if not valid.all():
                alerts.add(21)
                flag(
                    21,
                    col,
                    f"{int((~valid).sum())} entries require numeric verification.",
                )
        if kind == "continuous" and values.empty:
            partial.add(21)
        if len(values):
            screened.add(18)
        if len(values):
            screened.add(24)
        count = sum(_non_latin(v) for v in values)
        if count:
            alerts.add(18)
            flag(18, col, f"{count} entries contain non-Latin letters.")
        # Short dictionary codes and identifiers are not prose. Still screen
        # their script and send every long passage to the language detector.
        if any(sum(ch.isalpha() for ch in v) >= 50 for v in values.unique()):
            prose_present = True
        if enhanced:
            language = detectors.languages(values)
            if language["other"]:
                alerts.add(18)
            language_evaluated |= bool(language["English"] or language["other"])
            if language["uncertain"]:
                partial.add(18)
            if language:
                flag(
                    18,
                    col,
                    f"Lingua estimates: {language['English']} English, {language['other']} other, {language['uncertain']} uncertain, {language['short']} too short.",
                )
        codes = row.get("approved codes", "").strip()
        if codes or (kind == "categorical" and role != "identifier"):
            allowed = {c.strip() for c in codes.split(";") if c.strip()}
            if not allowed or values.empty:
                partial.add(19)
                flag(
                    19,
                    col,
                    (
                        "Approved code list missing."
                        if not allowed
                        else "No observed codes."
                    ),
                )
            else:
                screened.add(19)
                outside = int((~values.isin(allowed)).sum())
                if outside:
                    alerts.add(19)
                flag(
                    19,
                    col,
                    f"{outside} entries outside the supplied list. Verify its source.",
                )
        if values.empty and kind in ("categorical", "continuous"):
            partial.add(20)
        if (
            len(values)
            and kind in ("categorical", "continuous")
            and role != "identifier"
        ):
            screened.add(20)
        units = values.str.extract(UNIT, expand=False).dropna().unique()
        declared = row.get("units", "").strip()
        if len(units):
            screened.add(20)
        if len(units) > 1 or (
            len(units) and declared and any(u != declared for u in units)
        ):
            alerts.add(20)
            flag(20, col, "Mixed or unexpected unit suffixes.")
        if enhanced and declared:
            for symbol in units:
                comparison = detectors.unit_difference(symbol, declared)
                if comparison == "unresolved":
                    partial.add(20)
                if comparison != "same":
                    flag(
                        20,
                        col,
                        "Pint · "
                        + comparison
                        + ". Confirm measurement scale and units.",
                    )
        if kind == "continuous" and not declared:
            partial.add(20)
            flag(20, col, "Units unspecified.")
        if kind == "categorical" and values.nunique() > values.str.casefold().nunique():
            alerts.add(20)
            flag(20, col, "Labels differ only by case.")
        missing = len(data) - len(values)
        labels = int(values.str.lower().str.fullmatch(LABEL).sum())
        reasons = {
            x.strip().casefold()
            for x in row.get("missing reasons", "").split(";")
            if x.strip()
        }
        reason_count = 0
        if reasons:
            reason_count = int(text.str.casefold().isin(reasons).sum())
            flag(
                22, col, f"{reason_count} entries match declared missing-reason labels."
            )
        if missing or labels or reason_count:
            screened.add(22)
            declared_reason = text.str.casefold().isin(reasons)
            candidates = text.str.lower().isin(
                MISSING
            ) | text.str.lower().str.fullmatch(LABEL)
            unresolved = (
                len(data) - len(text) + int((candidates & ~declared_reason).sum())
            )
            if unresolved:
                alerts.add(22)
                flag(22, col, f"Entries without a declared reason: {unresolved}.")
            flag(
                22,
                col,
                f"Missing markers: {missing}. Possible reason labels: {labels}.",
            )
        if role in ("feature", "predictor"):
            screened.add(23)
        if role == "identifier" and values.duplicated().any():
            flag(
                23,
                col,
                "Repeated identifier. Confirm the grouping unit before splitting.",
            )
        if role in ("feature", "predictor") and (
            SENSITIVE.search(name)
            or re.search(
                r"\b(id|identifier|billing|invoice|post|discharge|death|outcome)\b",
                name,
            )
        ):
            alerts.add(23)
            flag(
                23,
                col,
                "Possible identifier, administrative field or post-index measurement.",
            )
        if (
            role in ("feature", "predictor")
            and row.get("available at prediction", "").strip().casefold() == "no"
        ):
            alerts.add(23)
            flag(
                23,
                col,
                "Dictionary declares this predictor unavailable at prediction time.",
            )
        if SENSITIVE.search(name):
            alerts.add(24)
            flag(24, col, "Potential identifying field name.")
        # A verified date such as 2025-02-20 also matches an eight-digit
        # phone pattern. Still screen the field name and any unparsed values.
        contact_values = values
        if key in dates:
            contact_values = values[
                ~values.isin({v for v, dt in parsed.items() if dt is not None})
            ]
        # Suppress decimal measurement matches only for phone recognition.
        # Keep other detectors and contact-like field names active.
        measurement = (
            kind == "continuous" and role != "identifier" and not SENSITIVE.search(name)
        )
        if enhanced:
            categories = detectors.identifiers(
                contact_values, names=english_entities, measurement=measurement
            )
            if categories:
                alerts.add(24)
                flag(
                    24,
                    col,
                    "Possible identifiers (cells per type): "
                    + ", ".join(
                        f"{count} possible {key}"
                        for key, count in sorted(categories.items())
                    )
                    + ".",
                )
            continue
        hits = int(contact_values.str.contains(CONTACT).sum())
        if hits:
            alerts.add(24)
            flag(
                24, col, f"{hits} possible email, telephone or identity number matches."
            )
    for key, row in fields.items():
        prior = row.get("not before", "").strip().lower()
        if not prior:
            continue
        if key not in dates or prior not in dates:
            partial.add(21)
            flag(21, key, "Date order cannot be checked without both declared formats.")
            continue
        reversals = compared = 0
        for i, end in dates[key].items():
            start = dates[prior].get(i)
            if start is None or end is None:
                continue
            try:
                reversals += int(end < start)
            except TypeError:
                continue
            compared += 1
        if compared:
            screened.add(21)
        if compared < len(data):
            partial.add(21)
        if reversals:
            alerts.add(21)
        flag(
            21,
            key,
            f"{reversals} reversed dates among {compared} comparable pairs out of {len(data)} rows.",
        )
    if prose_present and not language_evaluated:
        partial.add(18)
        flag(
            18,
            "Language",
            "Some text could not be classified. Short entries receive only the script check.",
        )
    # Missing metadata cannot establish that a rule is inapplicable.
    inapplicable = set()
    if names.keys() == fields.keys() and len(data):
        kinds = {r["variable type"].strip().lower() for r in fields.values()}
        if "date and time" not in kinds:
            inapplicable.add(16)
        if "continuous" not in kinds or (
            complete[17] and 17 in screened and not decimal_seen and 17 not in failed
        ):
            inapplicable.add(17)
            if 17 in screened:
                flag(
                    17,
                    "Notation",
                    "All observed numbers parse without decimal separators.",
                )
        if 18 in screened and not (prose_present or 18 in alerts):
            inapplicable.add(18)
            flag(
                18,
                "Language",
                "No prose to classify. Script checked for non-Latin letters.",
            )
        if "continuous" not in kinds and not any(
            r.get("not before", "").strip() for r in fields.values()
        ):
            inapplicable.add(21)
        if 20 not in screened and 20 not in partial:
            inapplicable.add(20)
        if 22 not in screened:
            inapplicable.add(22)
        if 23 not in screened:
            inapplicable.add(23)
        if 19 not in screened and 19 not in partial:
            inapplicable.add(19)
    if not len(data):
        partial.update(GUIDANCE)
    # A violation is sufficient to fail. Passing requires observed evidence.
    automatic_rows = {}
    alerts.update(failed)
    screened.update(alerts)
    partial.update(n for n, ok in complete.items() if not ok)
    for n, help_text in GUIDANCE.items():
        if n in alerts:
            status = "Fail"
        elif n in inapplicable:
            status = "Not applicable"
            if n not in screened:
                flag(n, "Applicability", "No applicable fields or markers found.")
        elif n in screened and n not in partial:
            status = "Pass"
        else:
            status = "Fail"
        sheet.at[n, "Mark if true"] = status
        sheet.at[n, "Automatically checked"] = "Yes"
        result = (
            "Flagged"
            if n in alerts
            else (
                "Not applicable"
                if n in inapplicable
                else "Not assessed" if n not in screened else "No flag detected"
            )
        )
        coverage = (
            "None"
            if n not in screened or n in inapplicable
            else "Partial" if n in partial else "Rule applied"
        )
        automatic_rows[n] = [result, coverage, scope[n], help_text]
        report.notes[n] = "\n".join([scope[n], *evidence[n], help_text])
        details = " ".join(evidence[n])
        if status == "Fail" and n not in alerts:
            details = "Missing or insufficient evidence. " + (details or scope[n])
        elif status == "Pass":
            details = {
                18: "Language assessed for passages with at least 50 letters only.",
                24: "Only enabled identifier patterns were checked. This does not establish anonymity.",
            }.get(n, "")
        elif status == "Not applicable":
            details = {
                16: "No date fields.",
                17: "No decimal separators to assess.",
                18: "No passage with at least 50 letters. Script only was checked.",
                19: "No coded fields.",
                20: "No units or labels to compare.",
                21: "No numeric fields or date sequences.",
                22: "No missing entries detected.",
                23: "No predictors.",
            }.get(n, "")
        sheet.at[n, "Notification"] = details
    report.screens = pd.DataFrame.from_dict(
        automatic_rows,
        orient="index",
        columns=["Screen result", "Coverage", "Rule", "Limitations"],
    )
    report.screens.index.name = "Check"
    return report


def export_review(writer, report, comments=None, profile=None):
    """Keep the original worksheet readable by existing DAIMS importers."""
    writer.book.strings_to_formulas = False
    writer.book.strings_to_urls = False
    sheet = report.checklist.copy()
    detail = sheet.loc[16:].copy()
    detail["Evidence"] = [report.notes[n] for n in detail.index]
    detail["Reviewer comment"] = [(comments or {}).get(n, "") for n in detail.index]
    if report.screens is not None:
        detail = detail.join(report.screens)
    detail = detail.drop(columns=["Notification", "Item"])
    if report.legacy_items is not None:
        sheet["Item"] = report.legacy_items
    for n in range(16, 25):
        if sheet.at[n, "Automatically checked"] == "Yes":
            sheet.at[n, "Notification"] = (
                "Automatic screening decision (see Review). " + report.notes[n]
            )
    sheet.loc[16:, "Automatically checked"] = "No"
    sheet.loc[16:, "Mark if true"] = sheet.loc[16:, "Mark if true"].replace(
        {"Review required": "Unknown", "Not applicable": "Unknown"}
    )
    if profile is not None:
        from daims_profile import write_profile

        write_profile(writer, sheet, profile)
    else:
        sheet.to_excel(writer, sheet_name="Sheet1")
    detail.to_excel(writer, sheet_name="Review")
    # Preserve the ordinal positions and schema consumed by older importers.
    # Open on a human-readable report instead of the legacy interchange tab.
    results = results_table(report)
    writer.sheets["Review"].hide()
    results.to_excel(writer, sheet_name="Results", startrow=4)
    front = writer.sheets["Results"]
    front.activate()
    writer.sheets["Sheet1"].hide()
    if "Guide" in writer.sheets:
        writer.sheets["Guide"].hide()
    title = writer.book.add_format(
        {
            "bold": True,
            "font_size": 15,
            "bg_color": "#193952",
            "font_color": "white",
            "valign": "vcenter",
        }
    )
    subtitle = writer.book.add_format(
        {
            "text_wrap": True,
            "bg_color": "#E8F4F2",
            "font_color": "#173C43",
            "valign": "vcenter",
        }
    )
    status = results["Automatic screening result"]
    front.merge_range("A1:D1", assessment_title(status), title)
    front.merge_range("A2:D2", assessment_summary(status), subtitle)
    front.merge_range(
        "A3:D3",
        "Pass applies only to the stated rule. Fail indicates an issue or missing evidence. "
        "Not applicable checks are excluded from the score.",
        subtitle,
    )
    front.set_row(0, 32)
    front.set_row(1, 30)
    front.set_row(2, 30)
    front.freeze_panes(5, 1)
    front.set_column("A:A", 6)
    front.set_column(
        "B:B", 56, writer.book.add_format({"text_wrap": True, "valign": "vcenter"})
    )
    front.set_column("C:C", 32)
    front.set_column(
        "D:D", 72, writer.book.add_format({"text_wrap": True, "valign": "vcenter"})
    )
    front.autofilter("A5:D29")
    front.set_tab_color("#226A63")
    front.set_landscape()
    front.fit_to_pages(1, 0)
    front.repeat_rows(0, 4)
    for idx, item in enumerate(results["Checklist item"], 5):
        note = str(results.iloc[idx - 5]["Notification"])
        front.set_row(
            idx,
            min(
                400,
                20
                * max(
                    2 + len(item) // 45,
                    1 + sum(1 + len(line) // 58 for line in note.splitlines()),
                ),
            ),
        )
    for label, colour in [
        ("Fail", "#FFDFDA"),
        ("Pass", "#CEF0E4"),
        ("Not applicable", "#E4EBF3"),
    ]:
        front.conditional_format(
            "C6:C29",
            {
                "type": "cell",
                "criteria": "==",
                "value": f'"{label}"',
                "format": writer.book.add_format({"bg_color": colour}),
            },
        )
    for name in ("Sheet1", "Review"):
        ws = writer.sheets[name]
        ws.freeze_panes(1, 1)
        ws.set_column("B:C", 24)
        if name == "Review":
            ws.write("C1", "Automatically checked")
            ws.set_column("F:G", 22)
            ws.set_column(
                "H:I", 50, writer.book.add_format({"text_wrap": True, "valign": "top"})
            )
            for idx in range(1, 10):
                ws.set_row(idx, 105)
        ws.set_column(
            "D:E", 65, writer.book.add_format({"text_wrap": True, "valign": "top"})
        )
