"""Optional assistance for DAIMS items 16–24. Never edit observations."""

from datetime import datetime
import re
import unicodedata
import pandas as pd

from daims import NA_VALUES, validate_dataset

MISSING = {x.lower() for x in NA_VALUES} | {"", "missing"}
STATUSES = ("Pass", "Fail", "Review required", "Unknown", "Not applicable")
GUIDANCE = {
    16: "Confirm the expected date format and time zone before ordering observations.",
    17: "Confirm decimal and grouping conventions before converting values. See also check 7.",
    18: "Review the language required for the analysis. Script alone cannot establish language or translation quality.",
    19: "Confirm the code system, version and completeness of the approved code list.",
    20: "Check units, coding and definitions across sites and periods, including undocumented changes.",
    21: "Verify suspicious records against the source. Retain genuine extreme observations.",
    22: "Distinguish unmeasured, unavailable and inapplicable values before planning imputation.",
    23: "Confirm relevance and availability at prediction time. Keep grouping identifiers outside model inputs.",
    24: "Review free text and direct and indirect identifiers. This screen cannot certify de-identification.",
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


def review_dataset(data, dictionary, *, original_text=False):
    """Return a ValidationReport with evidence in notes and statuses in checklist.

    Only opt into format decisions when source strings have been preserved.
    """
    report = validate_dataset(data, dictionary)
    sheet = report.checklist
    d = (
        dictionary.rename(columns=lambda c: str(c).strip().lower())
        .fillna("")
        .astype(str)
    )
    fields = {row["variable name"].strip().lower(): row for _, row in d.iterrows()}
    names = {str(c).strip().lower(): c for c in data}
    evidence = {n: [] for n in GUIDANCE}
    complete = {16: True, 17: True}
    decimal_seen = False
    failed = set()
    dates = {}

    def flag(n, field, reason):
        evidence[n].append(f"{field} — {reason}")

    for n, kind in [(16, "date and time"), (17, "continuous")]:
        expected = {
            k for k, r in fields.items() if r["variable type"].strip().lower() == kind
        }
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
        name = re.sub(r"[^a-z0-9]+", " ", key)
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
                if len(bad):
                    flag(21, col, f"{len(bad)} entries require numeric verification.")
        count = sum(_non_latin(v) for v in values)
        if count:
            flag(18, col, f"{count} entries contain non-Latin letters.")
        codes = row.get("approved codes", "").strip()
        if codes:
            allowed = {c.strip() for c in codes.split(";") if c.strip()}
            flag(
                19,
                col,
                f"{int((~values.isin(allowed)).sum())} entries outside the supplied list. Verify its source.",
            )
        elif kind == "categorical" and role != "identifier":
            flag(
                19,
                col,
                "No approved code list supplied. Confirm whether a standard applies.",
            )
        units = values.str.extract(UNIT, expand=False).dropna().unique()
        declared = row.get("units", "").strip()
        if len(units) > 1 or (
            len(units) and declared and any(u != declared for u in units)
        ):
            flag(20, col, "Mixed or unexpected unit suffixes.")
        if kind == "continuous" and not declared:
            flag(20, col, "Units unspecified.")
        if kind == "categorical" and values.nunique() > values.str.casefold().nunique():
            flag(20, col, "Labels differ only by case.")
        missing = len(data) - len(values)
        labels = int(values.str.lower().str.fullmatch(LABEL).sum())
        if missing or labels:
            flag(
                22,
                col,
                f"{missing} missing markers and {labels} possible reason labels in {len(data)} rows.",
            )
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
            flag(
                23,
                col,
                "Possible identifier, administrative field or post-index measurement.",
            )
        if SENSITIVE.search(name):
            flag(24, col, "Potential identifying field name.")
        hits = int(values.str.contains(CONTACT).sum())
        if hits:
            flag(
                24, col, f"{hits} possible email, telephone or identity number matches."
            )
    if complete[17] and not decimal_seen and 17 not in failed:
        complete[17] = False
        flag(17, "Coverage", "No decimal separator observed. Confirm applicability.")
    for key, row in fields.items():
        prior = row.get("not before", "").strip().lower()
        if not prior:
            continue
        if key not in dates or prior not in dates:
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
        flag(
            21,
            key,
            f"{reversals} reversed dates among {compared} comparable pairs out of {len(data)} rows.",
        )
    for other, n in [(10, 20), (11, 21), (12, 19), (15, 21)]:
        if sheet.at[other, "Mark if true"] == "Fail":
            flag(n, "Checklist", f"Review check {other}.")
    for n, help_text in GUIDANCE.items():
        status = "Review required"
        if n in failed:
            status = "Fail"
        elif complete.get(n):
            status = "Pass"
        automatic = status in ("Pass", "Fail")
        sheet.at[n, "Mark if true"] = status
        sheet.at[n, "Automatically checked"] = "Yes" if automatic else "No"
        report.notes[n] = "\n".join(evidence[n] + [help_text])
        sheet.at[n, "Notification"] = report.notes[n]
    return report


def export_review(writer, report, comments=None, profile=None):
    """Keep the original worksheet readable by existing DAIMS importers."""
    writer.book.strings_to_formulas = False
    writer.book.strings_to_urls = False
    sheet = report.checklist.copy()
    detail = sheet.loc[16:].copy()
    detail["Evidence"] = [report.notes[n] for n in detail.index]
    detail["Reviewer comment"] = [(comments or {}).get(n, "") for n in detail.index]
    detail = detail.drop(columns=["Notification", "Item"])
    for n in (16, 17):
        if sheet.at[n, "Automatically checked"] == "Yes":
            sheet.at[n, "Notification"] = (
                "Automatic format decision (see Review). " + report.notes[n]
            )
    sheet.loc[16:, "Automatically checked"] = "No"
    sheet["Mark if true"] = sheet["Mark if true"].replace(
        {"Review required": "Unknown", "Not applicable": "Unknown"}
    )
    if profile is not None:
        from daims_profile import write_profile

        write_profile(writer, sheet, profile)
    else:
        sheet.to_excel(writer, sheet_name="Sheet1")
    detail.to_excel(writer, sheet_name="Review")
    for name in ("Sheet1", "Review"):
        ws = writer.sheets[name]
        ws.freeze_panes(1, 1)
        ws.set_column("B:C", 24)
        ws.set_column(
            "D:E", 65, writer.book.add_format({"text_wrap": True, "valign": "top"})
        )
