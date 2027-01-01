"""Automatic screening for DAIMS items 16–24. Never edit observations."""

from datetime import datetime
import json
from pathlib import Path
import math
import re
import numpy as np
from daims_formats import (
    BAD_TEXT,
    lab_advisories,
    resolve_lab,
    scale_advisory,
    companion_units,
    comparison_unit,
    NUMBER,
    parse_column,
    script_names,
    declarations,
    without_reasons,
)
import pandas as pd
import daims_screening as detectors
from daims_evidence import RULES, REFERENCES, citations

from daims import NA_VALUES, validate_dataset

MISSING = {x.lower() for x in NA_VALUES} | {"", "missing"}
STATUSES = ("Pass", "Fail", "Not applicable")
# One source for the package, Streamlit, workbook and guide.
_resources = Path(__file__).with_name("daims_resources")
if not (_resources / "items.json").is_file():
    _resources = Path(__file__).with_name("guide")
ITEMS = json.loads((_resources / "items.json").read_text(encoding="utf-8"))
# Streamlit preview only. Preserve the published Python workflow.
APP_CRITERIA = {
    1: "Each dataset column is listed in the data dictionary and each listed column is present",
    2: "The declared observation key is complete and unique. Linked identifiers agree across sources",
    10: "The dictionary records variable types and units, including unitless measurements",
    11: "Continuous measurements have declared bounds and fall within those bounds",
    12: "Categorical measurements use labels listed in the data dictionary",
    13: "Each observed category accounts for at least 5% of the recorded values in its variable",
    14: "No unexpected linear dependency or absolute correlation above 0.999 is detected among eligible numerical predictors",
    15: "No values fall more than three interquartile ranges below the first or above the third quartile in eligible variables",
    16: "Dates recorded as text follow the format specified in the dictionary",
    17: "Numeric text uses consistent decimal and thousands separators",
    18: "Eligible text matches the specified language or writing system",
    19: "Observed codes match the supplied lists of approved codes",
    20: "Measurements have units and the recorded units, transformation labels and capitalisation agree with the dictionary",
    21: "Numerical measurements are finite and dates follow the specified order",
    22: "Reasons for missing values are coded to preserve potentially informative missingness",
    23: "No predictor is flagged as potentially irrelevant or as a source of outcome information. Prediction timing is documented when an outcome is present",
    24: "The enabled checks detect no potential personal identifiers",
}
GUIDANCE = {
    16: "Confirm the expected date format and time zone before ordering observations.",
    17: "Grouping and decimal separators can be ambiguous. Check the source convention. See also check 7.",
    18: "Declare Expected languages (ISO 639-1) for prose. Use Expected scripts for script checks. Preserve multilingual originals.",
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
    18: "Declared scripts and language of eligible passages",
    19: "Membership in supplied approved code lists",
    20: "Transformation labels, unit suffixes, linked unit columns, declared units and label capitalisation within fields and against the dictionary",
    21: "Finite numeric values and declared date order",
    22: "Missing markers and selected English reason labels",
    23: "Predictor names, declared availability, repeated identifiers and one-to-one outcome mappings",
    24: "Selected field names, email, phone and identity number patterns",
}
SENSITIVE = re.compile(
    r"\b(?:name|first ?name|last ?name|full ?name|address|phone|mobile|e ?mail|cpr|ssn|passport|dob|date of birth|postcode|mrn|national id)\b"
)
CONTACT = r"[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]+|(?<!\d)\d{6}[- ]?\d{4}(?!\d)|(?<!\d)(?:\+45[ -]?)?(?:\d{2}[ -]?){3}\d{2}(?!\d)|\+\d[\d ()-]{7,16}\d"
LABEL = r"not (?:tested|ordered|requested|measured|applicable|done)|refused|unknown|unavailable"
UNIT = r"^[+-]?[0-9.,]+\s*([a-zA-Zµμ%]+(?:\s*/\s*[a-zA-Zµμ]+)?)$"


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


ADVISORY_ITEMS = (13, 14, 15)


def scored_results(status):
    if status.attrs.get("automatic_preview"):
        return status.drop(index=list(ADVISORY_ITEMS), errors="ignore")
    return status


def assessment_counts(status):
    """Descriptive counts. No weighting or imputation of unresolved checks."""
    status = scored_results(status)
    passed = int(status.eq("Pass").sum())
    failed = int(status.eq("Fail").sum())
    na = int(status.eq("Not applicable").sum())
    return dict(
        passed=passed,
        failed=failed,
        assessed=passed + failed,
        applicable=len(status) - na,
        unknown=len(status) - na - passed - failed,
        incomplete=int(status.eq("").sum()),
        inapplicable=na,
    )


def assessment_title(status):
    c = assessment_counts(status)
    if status.attrs.get("automatic_preview") and c["assessed"]:
        return f"DAIMS score: {c['passed']/c['assessed']:.1%} ({c['passed']}/{c['assessed']} scored checks passed)"
    if c["unknown"] != c["incomplete"]:
        raise ValueError("Expected automatic results for every item.")
    if c["incomplete"]:
        return f"DAIMS score pending  ·  {c['assessed']} of {c['applicable']} applicable checks completed"
    if not c["assessed"]:
        return "DAIMS score: unavailable (no applicable checks)"
    passed, total = c["passed"], c["assessed"]
    return (
        f"DAIMS score: {passed / total:.1%} ({passed}/{total} applicable checks passed)"
    )


def assessment_summary(status):
    c = assessment_counts(status)
    if status.attrs.get("automatic_preview"):
        extra = status[status.index.isin(ADVISORY_ITEMS)]
        return (f"{c['passed']} passed · {c['failed']} failed · {c['inapplicable']} N/A"
                f"   |   Advisory checks: {extra.eq('Fail').sum()} flagged · "
                f"{extra.eq('Pass').sum()} clear · {extra.eq('Not applicable').sum()} N/A")
    if c["incomplete"]:
        return f"{c['passed']} passed · {c['failed']} failed · {c['incomplete']} awaiting evidence · {c['inapplicable']} not applicable"
    return f"{len(status)} checks · {c['passed']} passed · {c['failed']} failed · {c['inapplicable']} not applicable"


def safeguards(report):
    def finding(n):
        if report.screens is not None:
            if n == 24 and report.checklist.attrs.get("automatic_preview") and report.checklist.at[n, "Mark if true"] == "Not applicable":
                return "N/A"
            row = report.screens.loc[n]
            if (
                row["Screen result"] == "No flag detected"
                and row["Coverage"] == "Partial"
            ):
                return "Limited coverage"
            return row["Screen result"]
        return report.checklist.at[n, "Mark if true"]

    return f"Predictor relevance and timing (23): {finding(23)}   •   Privacy (24): {finding(24)}   •   Review both independently."


def results_table(report):
    result = report.checklist[["Item", "Mark if true", "Notification"]].copy()
    result.columns = ["Checklist item", "Result", "Notification"]
    result["Sources"] = [citations(n) for n in result.index]
    if report.checklist.attrs.get("automatic_preview"):
        result.loc[result["Result"] == "Pass", "Notification"] = "—"
        result["Result"] = result["Result"].replace("Not applicable", "N/A")
        from daims_workbook import display_result, finding
        for n in result.index:
            raw = report.checklist.at[n, "Mark if true"]
            result.at[n, "Result"] = display_result(n, raw, report.checklist)
            if raw == "Pass":
                result.at[n, "Notification"] = finding(report, n, raw)
        from daims_evidence import APP_RULES
        result.at[22, "Sources"] = "[" + ", ".join(map(str, APP_RULES[22][0])) + "]"
    result.index.name = "#"
    return result


def _row_hint(rows):
    """One-based positions in the imported data, independent of dataframe labels."""
    sample = ", ".join(map(str, rows[:5]))
    label = "row" if len(rows) == 1 else "rows"
    return f"data {label} {sample}" + (f" (+{len(rows)-5} more)" if len(rows) > 5 else "")


# Never copy arbitrary cell contents from a linked column into a report.
_DISPLAY_UNIT = re.compile(
    r"(?:[fpnuµμmcdkM]?(?:g|L|l|mol|Eq|U|IU|m|Pa|J|s)|%|lb[s]?|oz|mmHg|"
    r"beats|bpm|min|h|hr|d|ft|in|°[CF]|cells|unitless)(?:/(?:[dcmuµμ]?[Ll]|kg|min|h|s|mol|m2))?"
)


def _unit_summary(suffixes, companion, reference, differences, expected):
    groups = {}
    labels = {}
    affected = set()
    for series in (suffixes, companion):
        if series is None:
            continue
        for position, symbol in series.items():
            key = comparison_unit(symbol)
            if key not in differences:
                key = reference
            if key not in groups:
                clean = re.sub(r"\s*/\s*", "/", symbol.strip())
                labels[key] = clean if _DISPLAY_UNIT.fullmatch(clean) else "unrecognised unit"
                groups[key] = set()
            groups[key].add(position + 1)
            if key in differences:
                affected.add(position + 1)
    parts = []
    if expected:
        parts.append(f"Expected {expected}.")
    for key in list(groups)[:4]:
        rows = groups[key]
        hint = "" if expected else f", {_row_hint(sorted(rows))}"
        parts.append(f"{labels[key]} ({len(rows)}{hint}).")
    if len(groups) > 4:
        parts.append(f"{len(groups)-4} more unit labels.")
    if expected:
        parts.append(f"Verify {_row_hint(sorted(affected))}.")
    return " ".join(parts)


def assess_fields(report, data, fields, names, parsed_numbers, rare_threshold, aligned, *, automatic=False):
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

    matched = [k for k in names if k in fields]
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
    # Missing mappings fail item 1. Assess other items on matched fields.
    if automatic:
        aligned = True
    absent = "Not applicable" if aligned else "Unknown"
    if not active:
        raise ValueError(
            "The dataset must include at least one matched analysis column."
        )
    damaged = sum(bool(BAD_TEXT.search(str(c))) for c in data)
    damaged += sum(
        int(data[c].dropna().astype("string[python]").str.contains(BAD_TEXT).sum())
        for c in data
    )
    mark(
        3,
        "Fail" if damaged else "Pass",
        f"{damaged} suspect headers or cells. Verify the source encoding."
        if damaged
        else "",
    )

    def observed_role(series):
        v = series.astype("string[python]").str.strip()
        return v.mask(v.str.lower().isin(MISSING))

    for n, label in ((5, "identifier"), (6, "outcome")):
        keys = [k for k in fields if role(k) == label]
        if not keys:
            mark(n, absent, f"No {label} declared.")
            if n == 5:
                mark(2, absent, "No identifier declared.")
        elif any(k not in names for k in keys):
            mark(n, "Fail", f"Declared {label} missing from data.")
        else:
            copies = []
            for k in keys:
                v = observed_role(data[names[k]])
                if not v.notna().any():
                    copies.append(f"{k} is empty")
                for f in active:
                    if (
                        role(f) in ("feature", "predictor")
                        and v.notna().any()
                        and v.equals(observed_role(data[names[f]]))
                    ):
                        copies.append(f"{f} duplicates {k}")
            mark(
                n,
                "Fail" if copies else "Pass",
                ". ".join(copies)
                or f"{len(keys)} declared {label} field(s). Column order is unrestricted.",
            )
    keys = [k for k in fields if fields[k].get("row key", "").strip().lower() == "yes"]
    explicit = bool(keys)
    if not keys:
        keys = [k for k in fields if role(k) == "identifier" and not fields[k].get("match id", "").strip()]
        if keys:
            keys += [
                k
                for k in fields
                if k not in keys
                and fields[k].get("time index", "").strip().lower() == "yes"
            ]
    if keys:
        if not all(k in names for k in keys):
            mark(2, "Fail", "A key column is missing.")
        else:
            keyframe = pd.DataFrame({k: observed_role(data[names[k]]) for k in keys})
            missing = int(keyframe.isna().any(axis=1).sum())
            repeated = int(keyframe.dropna().duplicated(keep=False).sum())
            if missing:
                mark(2, "Fail", f"{missing} rows lack part of the key.")
            elif repeated:
                mark(
                    2,
                    "Fail" if explicit or len(keys) > 1 else "Unknown",
                    f"{repeated} rows share keys. For repeated visits, mark all observation key fields in the dictionary (Row key = yes).",
                )
            else:
                mark(2, "Pass", f"Unique key across {len(keys)} field(s).")
    # Compare independently retained identifiers, without emitting their values.
    for k, row in fields.items():
        ref = row.get("match id", "").strip().lower()
        if not ref:
            continue
        if (ref == k or k not in names or ref not in names or ref not in fields
                or role(k) != "identifier" or role(ref) != "identifier"
                or fields[ref].get("match id", "").strip()):
            mark(1, "Fail", f"{k}: Match ID must point to a distinct primary identifier.")
            if sheet.at[2, "Mark if true"] != "Fail":
                mark(2, "Unknown", "Correct the identifier mapping before comparison.")
            continue
        left, right = (observed_role(data[names[j]]) for j in (k, ref))
        missing_id = left.isna() | right.isna()
        mismatch = np.flatnonzero((~missing_id & left.ne(right)).fillna(False)) + 1
        gaps = np.flatnonzero(missing_id) + 1
        status = sheet.at[2, "Mark if true"]
        notes = [sheet.at[2, "Notification"]]
        if len(mismatch):
            status = "Fail"
            notes.append(f"{k} and {ref} differ in {_row_hint(mismatch)}.")
        if len(gaps):
            if status != "Fail":
                status = "Unknown"
            notes.append(f"Missing linked IDs for {k} or {ref} in {_row_hint(gaps)}.")
        if not len(mismatch) and not len(gaps):
            notes.append(f"{k} agrees with {ref}.")
        mark(2, status, " ".join(filter(None, notes)))
    if automatic:
        # Optional independently retained linkage fields, e.g. specimen or visit dates.
        for k, row in fields.items():
            ref = row.get("match column", "").strip().lower()
            if not ref:
                continue
            if (ref == k or k not in names or ref not in names or ref not in fields
                    or role(k) != "other" or fields[ref].get("match column", "").strip()):
                mark(1, "Fail", f"{k}: Match column requires role other and a distinct reference field.")
                mark(2, "Fail", f"{k}: invalid linkage declaration.")
                continue
            a, b = [observed_role(data[names[j]]) for j in (k, ref)]
            bad = np.flatnonzero(a.isna() | b.isna() | a.ne(b).fillna(True)) + 1
            if len(bad):
                mark(2, "Fail", f"{sheet.at[2, 'Notification']} {k} and {ref} differ or are missing in {_row_hint(bad)}.")
    groups = {}
    for k, row in fields.items():
        group = row.get("composition group", "").strip()
        if group:
            groups.setdefault(group, []).append(k)
    eligible = {k for k in cont if role(k) in ("feature", "predictor")}
    for group, members in groups.items():
        if len(members) < 2 or not eligible.issuperset(members):
            mark(10, "Fail", f"{group}: declare at least two continuous predictors as components.")
            break
    if not aligned:
        for n in (7, 11, 12, 13, 14, 15):
            if sheet.at[n, "Mark if true"] == "Pass":
                mark(n, "Unknown", "Incomplete column mapping.")

    def observed(k):
        v = data[names[k]].astype("string[python]").str.strip()
        return v.mask(v.str.lower().isin(MISSING))

    def category_counts_input(k):
        # Preserve levels distinguished by case in the approved vocabulary.
        labels = fields[k].get("categories or range", "").strip() or fields[k].get("approved codes", "")
        allowed = {x.strip() for x in labels.split(";") if x.strip()}
        values = observed(k)
        if len(allowed) != len({x.casefold() for x in allowed}):
            return values
        return values.str.casefold()

    if automatic:
        cat = [k for k in cat if observed(k).notna().any()]
    if not cat:
        for n in (12, 13):
            mark(n, absent, "No categorical measurements.")
    else:
        rare, empty = [], False
        outcomes = [k for k in cat if role(k) == "outcome"]
        for k in cat:
            v = category_counts_input(k)
            reasons = {s.casefold() for s in declarations(fields[k], "missing reasons")}
            counts = v[~v.str.casefold().isin(reasons)].value_counts()
            total = int(counts.sum())
            if not total:
                empty = True
                continue
            small = counts[counts / total < rare_threshold]
            if len(small):
                sizes = ", ".join(
                    f"{n}/{total} ({n / total:.2%})" for n in small.head(5)
                )
                rare.append(f"{k}: {len(small)} flagged, counts {sizes}")
                if role(k) in ("feature", "predictor") and len(outcomes) == 1:
                    target = outcomes[0]
                    y = category_counts_input(target)
                    omit = {
                        v.casefold()
                        for v in declarations(fields[target], "missing reasons")
                    }
                    y = y.mask(y.str.casefold().isin(omit))
                    levels = y.dropna().unique()
                    if 1 < len(levels) <= 10:
                        splits = [
                            sorted(
                                y[v.eq(level).fillna(False)]
                                .value_counts()
                                .reindex(levels, fill_value=0)
                                .tolist()
                            )
                            for level in small.head(5).index
                        ]
                        rare.append(
                            f"Observed {target} counts per flagged level (sorted without labels): {splits}"
                        )
        if rare:
            mark(
                13,
                "Unknown",
                f"Below {100 * rare_threshold:g}%: "
                + ". ".join(rare)
                + ". Review counts in context. Keep meaningful rare categories, including potential anomalies.",
            )
        elif empty or not aligned:
            mark(13, "Unknown", "Missing observations or incomplete column mapping.")
        else:
            mark(
                13,
                "Pass",
                f"Screened at {100 * rare_threshold:g}% of observed entries per field.",
            )
        unlisted = False
        incomplete = not aligned
        for k in cat:
            listed = fields[k].get("categories or range", "").strip()
            codes = fields[k].get("approved codes", "").strip()
            levels = {x.strip() for x in (listed or codes).split(";") if x.strip()}
            v = observed(k).dropna()
            if listed:
                levels = {x.lower() for x in levels}
                v = v.str.lower()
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
    if automatic:
        cont = [k for k in cont if observed(k).notna().any()]
    if len(cont) < 2:
        mark(14, absent, "Fewer than two continuous measurements.")
    if not cont:
        for n in (7, 11, 15):
            mark(n, absent, "No continuous measurements.")
        return
    numbers = {}
    incomplete = not aligned
    missing_bounds = not aligned
    outside = []
    bad_format = False
    outliers = []
    zero_iqr = []
    omitted = []
    eligible_fences = 0
    insufficient = False
    unparsed_fields = []
    for k in cont:
        raw = observed(k)
        v = raw.dropna()
        canonical, _, _, _ = parsed_numbers[k]
        bad_format |= any(
            not NUMBER.fullmatch(x.replace(",", ".")) and pd.isna(y)
            for x, y in zip(v, canonical[raw.notna()])
        )
        num = pd.to_numeric(canonical, errors="coerce").astype(float)
        num = num.where(num.map(math.isfinite))
        numbers[k] = num
        if num.count() != len(v):
            unparsed_fields.append(k)
        incomplete |= num.count() != len(v) or v.empty
        try:
            lo, hi = map(float, fields[k].get("categories or range", "").split(";"))
            if not (math.isfinite(lo) and math.isfinite(hi) and lo <= hi):
                raise ValueError
        except ValueError:
            missing_bounds = True
        else:
            positions = np.flatnonzero(num.notna() & ~num.between(lo, hi)) + 1
            if len(positions):
                outside.append(f"{names[k]} · {len(positions)} outside the declared range, {_row_hint(positions)}.")
        # In the app, report fences for the readable observations only and
        # disclose any excluded entries alongside the separate syntax check.
        if num.count() < 2 or (not automatic and num.count() != len(v)):
            omitted.append(k)
            insufficient = True
        else:
            low, high = num.quantile([0.25, 0.75])
            margin = 3 * (high - low)
            if margin == 0:
                omitted.append(k)
            if margin == 0 and num.nunique() > 1:
                zero_iqr.append(str(names[k]))
                continue
            if automatic and margin == 0:
                continue
            eligible_fences += 1
            extreme = num.notna() & ~num.between(low - margin, high + margin)
            hits = int(extreme.sum())
            if hits:
                location = ", " + _row_hint(np.flatnonzero(extreme) + 1) if automatic else ""
                context = ""
                if automatic:
                    if abs(num.skew()) > 1:
                        context += ". The distribution is skewed. Check the tail against source values"
                    time_keys = [j for j in matched if fields[j].get("time index", "").strip().lower() == "yes"
                                 and fields[j]["variable type"].strip().lower() == "date and time"]
                    if len(time_keys) == 1:
                        j = time_keys[0]
                        fmt = fields[j].get("date format", "").strip()
                        if fmt:
                            dates = pd.to_datetime(data[names[j]], format=fmt, errors="coerce", utc=True)
                            if dates.notna().all() and dates.dt.year.nunique() >= 2:
                                months = dates[extreme].dt.month
                                peak = int(months.value_counts().idxmax())
                                context += (f". {datetime(2000, peak, 1):%B} contains {int(months.eq(peak).sum())} of {hits} flags"
                                            f" across {dates[extreme & dates.dt.month.eq(peak)].dt.year.nunique()} year(s). "
                                            "Review recurring peaks before treating them as errors")
                outliers.append(
                    f"{k}: {hits}/{num.count()} ({hits / num.count():.1%}) outside [{low - margin:.5g}, {high + margin:.5g}]" + location + context
                )

    predictors = [k for k in cont if role(k) in ("feature", "predictor")]

    def decide(n, violation, uncertain, issue):
        if violation:
            mark(n, "Unknown" if n in (14, 15) else "Fail", issue)
        elif uncertain:
            affected = [k for k in unparsed_fields if n != 14 or k in predictors]
            if n in (11, 14, 15) and affected:
                mark(
                    n,
                    "Unknown",
                    "Check numeric syntax and separators (checks 7 and 17) for "
                    + ", ".join(affected)
                    + " before reassessment.",
                )
            else:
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
        11, bool(outside), incomplete or missing_bounds, " ".join(outside)
    )
    if zero_iqr and not automatic:
        outliers.append(
            f"Zero interquartile range in {len(zero_iqr)} variable(s) including "
            + ", ".join(zero_iqr[:5])
            + ". The extreme-value rule cannot distinguish rare observations from errors. "
              "Check the distribution and declared bounds"
        )
    decide(15, bool(outliers), incomplete or insufficient,
           ". ".join(outliers) + ". Verify against source records.")
    if automatic:
        skipped = len(cont) - eligible_fences
        if not eligible_fences:
            mark(15, "Not applicable", "No variable has enough numeric values and a positive interquartile range. Omitted: " + ", ".join(omitted[:10]))
        else:
            notes = list(outliers)
            if skipped:
                notes.append(f"{skipped} omitted (zero interquartile range or too few values): " + ", ".join(omitted[:10]))
            if unparsed_fields:
                notes.append("Unreadable entries in " + ", ".join(unparsed_fields) + ". Check items 7 and 17")
            mark(15, "Fail" if outliers else "Pass", ". ".join(notes))
    if len(cont) >= 2:
        frame = pd.DataFrame(numbers)
        if len(predictors) < 2:
            mark(14, absent, "Fewer than two continuous predictors.")
            return
        cont = predictors
        frame = frame[predictors]
        affected = [k for k in predictors if k in unparsed_fields]
        if affected and automatic:
            cont = predictors = [k for k in predictors if k not in affected]
            frame = frame[predictors]
            if len(predictors) < 2:
                mark(14, absent, "Fewer than two fully numeric predictors. Check items 7 and 17.")
                return
        elif affected:
            decide(14, False, True, "")
            return
        incomplete = not aligned
        # A complete composition has one expected linear constraint. Remove one
        # component only from rank diagnostics, never from the input or pair tests.
        omit, notes, issues = [], [], []
        if affected:
            notes.append("Omitted from this screen due to unreadable values: " + ", ".join(affected) + ".")
        for group, members in groups.items():
            if len(members) < 2 or not set(members).issubset(predictors):
                incomplete = True
                notes.append(f"{group}: verify the complete set of continuous predictors.")
                continue
            block = frame[members]
            total = block.sum(axis=1, min_count=len(members))
            if total.isna().any() or (block < 0).any().any() or not any(
                np.allclose(total, target, atol=1e-6, rtol=0) for target in (1, 100)
            ):
                incomplete = True
                notes.append(f"{group}: check missing components, negative values or totals other than 1 or 100.")
                continue
            omit.append(members[-1])
            notes.append(f"{group}: fixed sum explains one dependency. Consider compositional methods.")
        corr = frame.corr(min_periods=3).to_numpy()
        if automatic and not np.isfinite(corr[np.triu_indices(len(cont), 1)]).any() and not incomplete:
            mark(14, "Not applicable", "No varying predictor pair has three complete observations.")
            return
        for i, k in enumerate(cont):
            pairs = corr[i, :i]
            if np.isnan(pairs).any():
                if not automatic:
                    incomplete = True
                if "Some correlations could not be estimated." not in notes:
                    notes.append("Some correlations could not be estimated.")
            if len(issues) >= 10:
                continue
            for j in np.flatnonzero(np.abs(pairs) > 0.999):
                group = fields[k].get("composition group", "").strip()
                if (group and len(groups[group]) == 2
                        and cont[j] in groups[group] and groups[group][-1] in omit):
                    continue
                derived = [
                    child for child, parent in ((k, cont[j]), (cont[j], k))
                    if parent in {x.strip().lower() for x in fields[child].get("derived from", "").split(";")}
                ] if automatic else []
                if len(derived) == 1:
                    notes.append(f"{k} and {cont[j]}: documented derivation (r={pairs[j]:.6g}).")
                    if abs(pairs[j]) >= 1 - 1e-12 and derived[0] not in omit:
                        omit.append(derived[0])
                    continue
                issues.append(f"{k} and {cont[j]}: r={pairs[j]:.6g}")
                if len(issues) >= 10:
                    break
        if len(predictors) >= 3:
            complete_rows = frame.dropna().drop(columns=omit)
            width = len(complete_rows.columns)
            if width == 0:
                issues.append("Check circular derivation declarations")
            elif len(complete_rows) > width and width <= 256:
                x = complete_rows.to_numpy(dtype=float)
                x = x / np.maximum(np.abs(x).max(axis=0), np.finfo(float).tiny)
                rank = np.linalg.matrix_rank(x - x.mean(axis=0))
                notes.append(f"Centred predictor rank {rank}/{width} on {len(x)} complete rows.")
                if rank < width:
                    issues.append("Additional linear dependence detected")
            else:
                if not automatic:
                    incomplete = True
                notes.append(f"Pairwise screening only. {len(complete_rows)} complete rows and "
                             f"{width} predictors. Rank assessment requires more complete rows "
                             "than predictors and at most 256 predictors.")
        decide(14, bool(issues), incomplete,
               ". ".join(issues[:10]) + ". Review redundancy and leakage.")
        if notes:
            previous = sheet.at[14, "Notification"]
            if previous == "Incomplete measurements or missing rule inputs." and (omit or groups or "Pairwise screening only" in notes[-1]):
                previous = ""
            sheet.at[14, "Notification"] = " ".join(filter(None, [previous, *notes]))


def review_dataset(
    data,
    dictionary,
    *,
    original_text=False,
    enhanced=None,
    english_entities=False,
    entity_languages=(),
    missing_models=(),
    rare_threshold=0.05,
    automatic=False,
):
    """Return a ValidationReport with evidence in notes and statuses in checklist.

    Set automatic=True for the Streamlit three-result checklist. The default
    preserves the earlier evidence review workflow for existing scripts.
    The screens table records automatic findings separately from scored decisions.
    Only opt into format decisions when source strings have been preserved.
    """
    basic_requested = enhanced is False
    if enhanced is None:
        enhanced = detectors.available()
    if automatic and not enhanced:
        raise RuntimeError("The required screening packages are unavailable. No score was calculated.")
    if enhanced and not detectors.available():
        raise ImportError(
            "Install the DAIMS screening extra to run package-based screens."
        )
    if isinstance(entity_languages, str):
        entity_languages = (entity_languages,)
    entity_codes = tuple(dict.fromkeys((("en",) if english_entities else ()) + tuple(entity_languages)))
    if entity_codes and not enhanced:
        raise ValueError("Name and place recognition requires enhanced screening.")
    for code in entity_codes:
        if code not in detectors.SCREEN_NAMES:
            raise ValueError("Supported language codes: " + ", ".join(sorted(detectors.SCREEN_NAMES)))
        detectors.entity_model(code)
    scope = SCOPE.copy()
    if enhanced:
        scope[18] = (
            "Declared scripts and Lingua estimates for passages with at least 50 letters"
        )
        scope[20] += ". Pint compares supported unit symbols with declared units"
        scope[24] = (
            "Selected field names, Presidio phone, payment card, bank account and network address recognizers, email syntax and Danish CPR format"
            + (
                ". Name and place screening enabled for " + ", ".join(detectors.SCREEN_NAMES[c] for c in entity_codes)
                if entity_codes
                else ". Person and place recognition off"
            )
        )
    source = data
    data = without_reasons(source, dictionary)
    report = validate_dataset(data, dictionary)
    sheet = report.checklist
    sheet["Item"] = ITEMS
    if automatic:
        for n, title in APP_CRITERIA.items():
            sheet.at[n, "Item"] = title
    d = (
        dictionary.rename(columns=lambda c: str(c).strip().lower())
        .fillna("")
        .astype(str)
    )
    fields = {row["variable name"].strip().lower(): row for _, row in d.iterrows()}
    names = {str(c).strip().lower(): c for c in data}
    if automatic:
        sheet.at[13, "Item"] = "Category frequencies below the selected threshold"
    if not 0 < rare_threshold <= 1:
        raise ValueError("The rare level threshold must be above 0 and at most 1.")
    parsed_numbers = {
        k: parse_column(data[names[k]], row)
        for k, row in fields.items()
        if k in names and row["variable type"].strip().lower() == "continuous"
    }
    # An unlisted, entirely blank field is still a structural and missingness
    # issue. It supplies no values for domain or format checks. Do not ignore
    # a placeholder token, a missing declared field or a populated extra field.
    extras = names.keys() - fields.keys()
    aligned = (
        not (fields.keys() - names.keys())
        and len(fields) == len(d)
        and len(names) == len(data.columns)
        and all(
            source[names[k]].dropna().astype(str).str.strip().eq("").all()
            for k in extras
        )
    )
    if extras and ("units" not in d or d["units"].str.strip().eq("").any()):
        sheet.at[10, "Notification"] += " Units are also missing in the dictionary."
    assess_fields(report, data, fields, names, parsed_numbers, rare_threshold, aligned,
                  automatic=automatic)
    if automatic:
        aligned = True
    mixed = []
    for k, col in names.items():
        raw = source[col].astype("string[python]").str.strip().str.casefold().fillna("")
        reasons = {
            v.casefold() for v in declarations(fields.get(k, {}), "missing reasons")
        }
        if raw[raw.isin(MISSING - reasons)].nunique() > 1:
            mixed.append(k)
    sheet.at[8, "Mark if true"] = "Fail" if mixed else "Pass"
    sheet.at[8, "Notification"] = (
        "Mixed missing markers in " + ", ".join(mixed) if mixed else ""
    )
    # Each applicable rule requires the inputs needed to verify it.
    requirements = {
        11: "Supply valid numeric values and lower and upper bounds.",
        14: "Provide at least three paired observations with variation in both fields.",
        15: "Provide at least two finite measurements per field.",
    }
    for n in sheet.index[:15]:
        if sheet.at[n, "Mark if true"] == "Unknown":
            reason = sheet.at[n, "Notification"] or "Check the column mapping."
            sheet.at[n, "Notification"] = (
                reason
                if reason != "Incomplete measurements or missing rule inputs."
                else requirements.get(n, reason)
            )
            if automatic:
                if n not in (2, 7, 11, 12, 13, 14, 15):
                    raise RuntimeError(f"Check {n} could not run. No score was calculated.")
                # Missing key components, unusable inputs and flags breach the
                # corresponding screening criteria, not a clinical judgement.
                no_assessment = n in ADVISORY_ITEMS and reason in (
                    "Incomplete measurements or missing rule inputs.", "Incomplete column mapping.",
                    "Missing observations or incomplete column mapping.")
                sheet.at[n, "Mark if true"] = "Not applicable" if no_assessment else "Fail"
                sheet.at[n, "Automatically checked"] = "Yes"
            else:
                sheet.at[n, "Mark if true"] = ""
                sheet.at[n, "Automatically checked"] = "No"
    evidence = {n: [] for n in GUIDANCE}
    complete = {16: True, 17: True}
    decimal_seen = False
    failed = set()
    dates = {}
    screened = set()
    partial = set()
    alerts = set()
    language_required = False
    blocked = set()
    reason = (
        "Basic mode was selected."
        if basic_requested
        else "The enhanced screening packages were not all available."
    )
    if not enhanced:
        for n, component in [
            (20, "Unit comparison with Pint"),
            (24, "Enhanced identifier detection"),
        ]:
            blocked.add(n)
            evidence[n].append(f"{component} did not run. {reason}")
    if not aligned:
        partial.update([16, 17, 19, 20, 21, 23])
        for item in partial:
            evidence[item].append("Column mapping is incomplete or ambiguous.")
        complete = {16: False, 17: False}

    def flag(n, field, reason):
        evidence[n].append(f"{field} · {reason}")

    for k, row in fields.items():
        linked = row.get("transformation column", "").strip().lower()
        if not linked:
            continue
        expected = row.get("transformation", "").strip()
        if not expected or linked == k or linked not in names or k not in names:
            mark10 = "Specify Transformation and a separate, existing Transformation column for " + k
            sheet.at[10, "Mark if true"] = "Fail"
            sheet.at[10, "Notification"] = (sheet.at[10, "Notification"] + " " + mark10).strip()
            partial.add(20)
            flag(20, k, "Incomplete transformation mapping.")
            continue
        screened.add(20)
        labels = data[names[linked]].astype("string[python]").str.strip()
        observed = ~data[names[k]].astype("string[python]").str.strip().str.lower().fillna("").isin(MISSING | {""})
        gaps = labels.isna() | labels.eq("")
        if (observed & gaps).any():
            partial.add(20)
            flag(20, k, "Missing transformation labels for observed measurements.")
        bad = np.flatnonzero((observed & ~gaps & labels.ne(expected)).fillna(False)) + 1
        if len(bad):
            failed.add(20)
            flag(20, k, f"Transformation differs from the dictionary in {_row_hint(bad)}.")

    for n, kind in [(16, "date and time"), (17, "continuous")]:
        expected = {
            k for k, r in fields.items() if r["variable type"].strip().lower() == kind
        }
        if not expected and aligned:
            continue
        if not expected or not aligned:
            complete[n] = False
            flag(n, "Coverage", "No applicable columns or incomplete column mapping.")
    targets = [
        k
        for k in fields
        if k in names and fields[k]["role"].strip().lower() == "outcome"
    ]
    links = {
        key: companion_units(key, fields[key], names)
        for key in parsed_numbers
        if fields[key]["role"].strip().lower() in {"feature", "predictor", "outcome"}
    }
    unit_fields = {cols[0] for cols in links.values() if len(cols) == 1}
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
        fmt = row.get("date format", "").strip()
        if kind in ("date and time", "continuous") and (not automatic or (original_text and len(values))):
            n = 16 if kind == "date and time" else 17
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
                canonical, invalid, seen, label = parsed_numbers[key]
                decimal_seen |= seen
                if invalid:
                    complete[17] = False
                    if (
                        label == "mixed separators"
                        or row.get("decimal separator", "").strip()
                    ):
                        failed.add(17)
                if not seen and not invalid:
                    label = "no separators"
                flag(
                    17,
                    col,
                    f"{label}: {invalid} ambiguous or unparsed among {len(values)} values.",
                )
        if kind == "continuous" and len(values):
            screened.add(21)
            canonical, _, _, _ = parsed_numbers[key]
            numeric = pd.to_numeric(canonical, errors="coerce").astype(float)
            bad_count = len(values) - int(np.isfinite(numeric).sum())
            if bad_count:
                if (
                    canonical.notna() & ~np.isfinite(numeric)
                ).any() or values.str.fullmatch(r"(?i)[+-]?inf(?:inity)?").any():
                    alerts.add(21)
                else:
                    partial.add(21)
                flag(
                    21,
                    col,
                    f"{bad_count} entries require numeric verification. Check syntax and separators (checks 7 and 17).",
                )
        if kind == "continuous" and values.empty and not automatic:
            partial.add(21)
        if len(values):
            screened.add(24)
        scripts = declarations(row, "expected scripts")
        languages = declarations(row, "expected languages")
        actual = script_names(values.unique())
        if actual and (scripts or languages or actual - {"LATIN"}):
            flag(18, col, "Letter groups: " + ", ".join(sorted(actual)))
        if scripts and (not automatic or actual):
            language_required = True
            if actual:
                screened.add(18)
                if actual - scripts:
                    alerts.add(18)
                    flag(18, col, "Unexpected script. Verify the declared script list.")
            else:
                partial.add(18)
        long_text = any(sum(ch.isalpha() for ch in v) >= 50 for v in values.unique())
        if long_text or (languages and not automatic):
            language_required = True
            if not languages:
                partial.add(18)
                flag(18, col, "Declare Expected languages for prose.")
            elif not long_text:
                partial.add(18)
                flag(18, col, "No passage reached 50 letters.")
            elif not enhanced:
                blocked.add(18)
                flag(18, col, f"Lingua language detection did not run. {reason}")
            else:
                screened.add(18)
                counts = detectors.language_codes(values)
                if counts.get("uncertain"):
                    partial.add(18)
                if set(counts) - {"short", "uncertain"} - languages:
                    alerts.add(18)
                flag(
                    18,
                    col,
                    "Language estimates: "
                    + ", ".join(
                        f"{lang}={count}" for lang, count in sorted(counts.items())
                    ),
                )
        codes = row.get("approved codes", "").strip()
        check_codes = (bool(codes) and not values.empty) if automatic else (
            bool(codes) or (kind == "categorical" and role != "identifier")
        )
        if check_codes:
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
        if not automatic and values.empty and kind in ("categorical", "continuous"):
            partial.add(20)
        if (
            len(values)
            and kind in ("categorical", "continuous")
            and role != "identifier"
        ):
            screened.add(20)
        observed = data[col].reset_index(drop=True).astype("string[python]").str.strip()
        measured = observed.notna() & ~observed.str.lower().isin(MISSING)
        suffixes = observed[measured].str.extract(UNIT, expand=False).dropna()
        present = None
        units = {comparison_unit(u) for u in suffixes.unique()}
        declared = comparison_unit(row.get("units", ""))
        linked = links.get(key, [])
        if key in links and (
            len(linked) > 1 or (not linked and row.get("unit column", "").strip())
        ):
            partial.add(20)
            flag(20, col, "Check the missing or ambiguous unit column link.")
        if len(linked) == 1:
            companion = data[names[linked[0]]].reset_index(drop=True)[measured].astype("string[python]").str.strip()
            present = companion.dropna()
            present = present[~present.str.lower().isin(MISSING)]
            units.update(comparison_unit(u) for u in present.unique())
            if len(present) < len(values):
                partial.add(20)
                missing_units = companion.index.difference(present.index) + 1
                flag(20, col, f"Missing units in {names[linked[0]]}, {_row_hint(missing_units)}.")
        elif key in links and not declared and 0 < len(suffixes) < len(values):
            flag(20, col, "Only some readings have unit suffixes. Verify the scale of unlabelled readings.")
        if units:
            screened.add(20)
        reference = declared or min(units, default="")
        differences = units - {reference}
        comparisons = {}
        if enhanced:
            for symbol in sorted(differences)[:10]:
                comparisons[symbol] = detectors.unit_difference(symbol, reference)
                if comparisons[symbol] == "same":
                    differences.discard(symbol)
        if differences:
            alerts.add(20)
            issue = "Mixed units" if len(units) > 1 else "Unit differs from the dictionary"
            location = f" (unit column {names[linked[0]]})" if len(linked) == 1 else ""
            summary = _unit_summary(suffixes, present, reference, differences, row.get("units", "").strip())
            flag(20, col, f"{issue}{location}. {summary}")
            if "unresolved" in comparisons.values():
                partial.add(20)
        if kind == "continuous" and not declared:
            partial.add(20)
            flag(20, col, "Units unspecified.")
        if kind == "categorical" and role != "identifier" and key not in unit_fields:
            # Use original case. Codes are already checked exactly by item 19.
            listed = row.get("categories or range", "") or row.get("approved codes", "")
            allowed = {v.strip() for v in listed.split(";") if v.strip()}
            folded = {v.casefold() for v in allowed}
            labels = observed[measured]
            wrong_case = labels.str.casefold().isin(folded) & ~labels.isin(allowed)
            if wrong_case.any():
                rows = (labels.index[wrong_case] + 1).tolist()
                alerts.add(20)
                flag(20, col, f"Capitalisation differs from the dictionary, {_row_hint(rows)}.")
            # Two explicitly permitted codes can intentionally differ only in case.
            unknown = labels[~labels.str.casefold().isin(folded)]
            if unknown.nunique() > unknown.str.casefold().nunique():
                alerts.add(20)
                flag(20, col, "Labels differ only by case.")
        text = source[col].dropna().astype("string[python]").str.strip()
        missing = len(data) - len(values)
        labels = int(values.str.lower().str.fullmatch(LABEL).sum())
        reasons = {
            x.strip().casefold()
            for x in row.get("missing reasons", "").split(";")
            if x.strip()
        }
        if automatic:
            # NA in a list of reasons still supplies no reason. A declared
            # "unknown" is distinct from an unspecified missing marker.
            raw_labels = source[col].astype("string[python]").fillna("").str.strip().str.casefold()
            meaningful = reasons - MISSING
            allowed_labels = {v.casefold() for field in ("categories or range", "approved codes")
                              for v in declarations(row, field)}
            markers = raw_labels.isin(MISSING | reasons) | (
                raw_labels.str.fullmatch(LABEL + r"|not clinically indicated|patient declined") & ~raw_labels.isin(allowed_labels))
            if kind in {"continuous", "date and time", "categorical"}:
                markers |= raw_labels.isin({"?", "??", "not recorded", "not collected", "not available", "not performed"} - allowed_labels)
            if markers.any():
                screened.add(22)
                unexplained = markers & ~raw_labels.isin(meaningful)
                if unexplained.any():
                    alerts.add(22)
                    count = int(unexplained.sum())
                    label = "missing entry" if count == 1 else "missing entries"
                    flag(22, col, f"{count} {label} without a documented reason. "
                         + _row_hint(np.flatnonzero(unexplained) + 1).capitalize() + ".")
                else:
                    flag(22, col, f"All {int(markers.sum())} missing entries use declared reasons.")
        reason_count = 0
        if reasons and not automatic:
            reason_count = int(text.str.casefold().isin(reasons).sum())
            flag(
                22, col, f"{reason_count} entries match declared missing-reason labels."
            )
        if not automatic and (missing or labels or reason_count):
            screened.add(22)
            declared_reason = text.str.casefold().isin(reasons)
            candidates = text.str.lower().isin(
                MISSING
            ) | text.str.lower().str.fullmatch(LABEL)
            unresolved = (
                len(data) - len(text) + int((candidates & ~declared_reason).sum())
            )
            if unresolved:
                if labels:
                    alerts.add(22)
                else:
                    partial.add(22)
                flag(22, col, f"Entries without a declared reason: {unresolved}.")
            flag(
                22,
                col,
                f"Missing markers: {missing}. Possible reason labels: {labels}.",
            )
        if role in ("feature", "predictor"):
            screened.add(23)
            if targets and row.get(
                "available at prediction", ""
            ).strip().casefold() not in ("yes", "no"):
                partial.add(23)
                flag(23, col, "Confirm availability at prediction time.")
            for target in targets:
                pair = (
                    data[[col, names[target]]]
                    .astype("string[python]")
                    .apply(lambda v: v.str.strip().str.casefold())
                    .replace(list(MISSING), pd.NA)
                    .dropna()
                )
                if (
                    len(pair)
                    and 1 < pair.iloc[:, 1].nunique() <= len(pair) // 2
                    and pair.drop_duplicates().shape[0]
                    == pair.iloc[:, 1].nunique()
                    == pair.iloc[:, 0].nunique()
                ):
                    partial.add(23)
                    flag(
                        23,
                        col,
                        "One-to-one mapping to the outcome. Verify provenance and timing.",
                    )
        if role == "identifier" and values.duplicated().any():
            flag(
                23,
                col,
                "Repeated identifier. Confirm the grouping unit before splitting.",
            )
        # Privacy is assessed independently in item 24.
        if role in ("feature", "predictor") and re.search(
            r"\b(id|identifier|billing|invoice|post|discharge|death|outcome)\b", name
        ):
            partial.add(23)
            flag(
                23,
                col,
                "Check whether this predictor is relevant to the study and available at prediction time.",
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
        if automatic and kind == "date and time":
            # ISO date-shaped text is checked by rule 16. An invalid calendar
            # day alone is not evidence that a phone number is present.
            contact_values = values[~values.str.fullmatch(r"\d{4}-\d{2}-\d{2}")]
        if kind == "date and time" and key not in dates and _supported(fmt):
            valid_dates = {v for v in values.unique() if _date(v, fmt) is not None}
            contact_values = contact_values[~contact_values.isin(valid_dates)]
        if key in dates:
            contact_values = contact_values[
                ~contact_values.isin({v for v, dt in parsed.items() if dt is not None})
            ]
        # Suppress decimal measurement matches only for phone recognition.
        # Keep other detectors and contact-like field names active.
        measurement = (
            kind == "continuous" and role != "identifier" and not SENSITIVE.search(name)
        )
        # A numeric key can overlap a national phone pattern by chance.
        # Preserve the signal for verification without labelling IDs as phones.
        numeric_key = role == "identifier" and not SENSITIVE.search(name)
        if enhanced:
            categories = detectors.identifiers(
                contact_values,
                names=entity_codes,
                measurement=measurement,
                numeric_key=numeric_key,
            )
            overlaps = categories.pop("numeric key overlap", 0)
            if overlaps:
                alerts.add(24)
                flag(
                    24,
                    col,
                    f"{overlaps} numeric IDs also fit a phone number pattern. "
                    "Confirm how these IDs were generated before sharing.",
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
        if numeric_key:
            overlap = contact_values.str.fullmatch(r"[0-9]{8}")
            if overlap.any():
                alerts.add(24)
                flag(
                    24,
                    col,
                    f"{int(overlap.sum())} numeric IDs also fit a phone number pattern. "
                    "Confirm how these IDs were generated before sharing.",
                )
                contact_values = contact_values[~overlap]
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
    # Missing metadata cannot establish that a rule is inapplicable.
    inapplicable = set()
    if aligned and len(data):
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
        if not language_required:
            inapplicable.add(18)
            flag(
                18,
                "Language",
                "No declared text expectations or long passages.",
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
    if automatic:
        if not original_text:
            inapplicable.update({16, 17})
        elif 16 not in screened and complete[16]:
            inapplicable.add(16)
        if 21 not in screened and 21 not in partial:
            inapplicable.add(21)
        if (24 not in screened or not entity_codes or missing_models) and 24 not in alerts:
            inapplicable.add(24)
        if blocked:
            raise RuntimeError("A required detector did not run. No score was calculated.")
        # Items 16–23 require usable declarations for applicable fields.
        # Missing required metadata is a specific documentation failure.
        for n in (partial | {i for i, ok in complete.items() if not ok}) - inapplicable:
            alerts.add(n)
            if not evidence[n]:
                flag(n, "Dictionary", "Required information is missing or inconsistent.")
    if not len(data):
        partial.update(GUIDANCE)
    # Possible identifiers need confirmation. Missing evidence cannot decide a check.
    automatic_rows = {}
    alerts.update(failed)
    screened.update(alerts)
    partial.update(n for n, ok in complete.items() if not ok)
    screening_actions = {}
    for n, help_text in GUIDANCE.items():
        if automatic and n == 22:
            help_text = "The check verifies coding only. Whether missingness predicts an outcome can vary across settings."
        if n in alerts:
            status = "" if n == 24 and not automatic else "Fail"
        elif n in inapplicable:
            status = "Not applicable"
            if n not in screened:
                flag(n, "Applicability", "No applicable fields or markers found.")
        elif n in blocked:
            status = ""
        elif n in screened and n not in partial:
            status = "Pass"
        else:
            status = ""
        sheet.at[n, "Mark if true"] = status
        sheet.at[n, "Automatically checked"] = "Yes" if status else "No"
        result = (
            "Flagged"
            if n in alerts
            else (
                "Not applicable"
                if n in inapplicable
                else "Not assessed"
                if n not in screened
                else "No flag detected"
            )
        )
        coverage = (
            "None"
            if n not in screened or n in inapplicable
            else "Partial"
            if n in partial or n in blocked
            else "Rule applied"
        )
        automatic_rows[n] = [result, coverage, scope[n], help_text]
        report.notes[n] = "\n".join([scope[n], *evidence[n], help_text])
        details = " ".join(evidence[n])
        if not status and not details:
            details = "Missing or insufficient evidence. " + (details or scope[n])
        elif status == "Pass":
            details = {
                17: " ".join(evidence[n]),
                18: "Declared expectations checked. Language estimates require at least 50 letters.",
                24: "Only enabled identifier patterns were checked. This does not establish anonymity.",
            }.get(n, "")
        elif status == "Not applicable":
            details = {
                16: "No date fields.",
                17: "No decimal separators to assess.",
                18: "No declared text expectations or long passages.",
                19: "No coded fields.",
                20: "No units or labels to compare.",
                21: "No numeric fields or date sequences.",
                22: "No missing entries detected.",
                23: "No predictors.",
            }.get(n, "")
        if automatic:
            if status == "Not applicable":
                if n in (16, 17) and not original_text:
                    details = "Original text format is unavailable in Excel."
                    screening_actions[n] = "Use the original CSV to check source notation."
                elif n == 24:
                    if n not in screened:
                        details = "No populated fields to screen."
                    elif missing_models:
                        screening_actions[n] = "Retry the unavailable language models to complete screening."
                        details = "No matches in completed checks. Unavailable models: " + ", ".join(missing_models) + "."
                    else:
                        screening_actions[n] = "Select a suitable language model to screen names and places in text."
                        details = "No identifier patterns matched. Name and place screening was not selected."
                elif n == 18:
                    details = "No eligible passages or declared scripts to screen."
                elif n == 19:
                    details = "No observed codes with a supplied approved code list."
            elif n == 24:
                summary = "Names and places: " + (", ".join(detectors.SCREEN_NAMES[x] for x in entity_codes) or "not selected")
                if missing_models:
                    summary += ". Unavailable: " + ", ".join(missing_models)
                details = (("No identifier patterns detected." if status == "Pass" else details)
                           + " " + summary + ".")
            elif n == 22 and status == "Pass":
                details = " ".join(evidence[n])
        sheet.at[n, "Notification"] = details
    if language_required:
        sheet.at[18, "Notification"] = (
            " ".join(evidence[18]) or sheet.at[18, "Notification"]
        )
    report.screens = pd.DataFrame.from_dict(
        automatic_rows,
        orient="index",
        columns=["Screen result", "Coverage", "Rule", "Limitations"],
    )
    report.screens.index.name = "Check"
    # Preserve the scored rules and add context only after their findings are final.
    for key, (canonical, invalid, _, _) in parsed_numbers.items():
        row = fields[key]
        if row["role"].strip().lower() not in {"feature", "predictor", "outcome"}:
            continue
        declared = row.get("units", "")
        resolved = resolve_lab(names[key], row)
        if not resolved:
            continue
        label, example = resolved
        notes = list(lab_advisories(label, declared, canonical, example))
        if not invalid and not links.get(key) and not row.get("unit column", "").strip():
            signal = scale_advisory(label, declared, canonical)
            if signal:
                notes.append((20, signal))
                report.notes[20] += f"\n{names[key]} · {signal}"
        for n, note in notes:
            previous = sheet.at[n, "Notification"]
            sheet.at[n, "Notification"] = (
                f"{previous} Advisory ({names[key]}). {note}"
            ).strip()
    if automatic:
        if not sheet["Mark if true"].isin(STATUSES).all():
            raise RuntimeError("A required check did not run. No score was calculated.")
        sheet.attrs["advisory_items"] = ADVISORY_ITEMS
        sheet.attrs["automatic_preview"] = True
        sheet.attrs["screening_actions"] = screening_actions
        # pandas 2 can cache the status column before the scoring metadata
        # is set. Return a fresh frame so column reads inherit the final attrs.
        report.checklist = sheet.copy()
    return report


def resolve(report, n, result, note):
    """Record a supported human decision separately from the automatic findings."""
    if (
        result not in ("Pass", "Fail")
        or not note.strip()
        or report.checklist.at[n, "Mark if true"] != ""
    ):
        raise ValueError("A blank item, decision and supporting evidence are required.")
    report.checklist.at[n, "Mark if true"] = result
    report.checklist.at[n, "Automatically checked"] = "No"
    report.checklist.at[n, "Notification"] = (
        "Documented decision. " + report.checklist.at[n, "Notification"]
    )
    report.decisions[n] = note.strip()


def export_review(writer, report, comments=None, profile=None):
    """Export a single checklist, optional profile and linked bibliography."""
    from daims_workbook import export

    status = report.checklist["Mark if true"]
    export(
        writer,
        report,
        {**(comments or {}), **getattr(report, "decisions", {})},
        profile,
        assessment_title(status),
        assessment_summary(status),
    )
