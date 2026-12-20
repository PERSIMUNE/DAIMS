"""Aggregate profile for the DAIMS study design guide. No names or labels in the profile."""

import math
from decimal import Decimal, InvalidOperation
import pandas as pd
from daims import NA_VALUES

MISSING = {str(x).lower() for x in NA_VALUES} | {"", "missing"}


def clean(col):
    x = col.astype("string").str.strip()
    return x.mask(x.str.lower().isin(MISSING))


def profile(data, dd, time=None, event=None):
    cols = {str(c).strip().lower(): c for c in data}
    d = dd.rename(columns=lambda c: str(c).strip().lower())
    fields = [
        (cols[key], str(role).strip().lower(), str(typ).strip().lower())
        for key, role, typ in zip(
            d["variable name"].astype(str).str.strip().str.lower(),
            d.role,
            d["variable type"],
        )
        if key in cols
    ]

    def single(role):
        names = [(c, t) for c, r, t in fields if r == role]
        return (
            names[0]
            if len(names) == 1
            and sum(d.role.astype(str).str.strip().str.lower() == role) == 1
            else (None, None)
        )

    def marked(field):
        if field not in d:
            return None
        rows = d.loc[
            d[field].astype(str).str.strip().str.lower() == "yes", "variable name"
        ]
        return cols.get(str(rows.iloc[0]).strip().lower()) if len(rows) == 1 else None

    if time is None:
        time = marked("time index")
    if event is None:
        event = marked("event indicator")
    target, kind = single("outcome")
    key, _ = single("identifier")
    features = [
        (c, t) for c, r, t in fields if r in ("feature", "predictor") and c != event
    ]
    n = len(data)
    missing = [int(clean(data[c]).isna().sum()) for c, t in features]
    out = {
        "rows": n,
        "predictors": len(features),
        "outcomes": sum(r == "outcome" for c, r, t in fields),
        "numeric": sum(t == "continuous" for c, t in features),
        "categorical": sum(t == "categorical" for c, t in features),
        "dates": sum(t == "date and time" for c, t in features),
        "missingCells": sum(missing),
        "mostMissing": max(missing, default=0),
    }
    if key is not None:
        ids = clean(data[key])
        counts = ids.value_counts()
        out.update(
            uniqueIDs=len(counts),
            missingIDs=int(ids.isna().sum()),
            repeatedIDs=int((counts > 1).sum()),
        )
        if len(counts):
            out.update(
                minRows=int(counts.min()),
                medianRows=float(counts.median()),
                maxRows=int(counts.max()),
            )
    if target is not None:
        y = clean(data[target])
        out["missingOutcomes"] = int(y.isna().sum())
        if kind == "categorical":
            sizes = sorted(map(int, y.value_counts()))
            out["classes"] = len(sizes)
            if y.str.casefold().nunique() < len(sizes):
                out["caseConflicts"] = 1
            if sizes:
                out.update(smallestClass=min(sizes), largestClass=max(sizes))
                if len(sizes) <= 30:
                    for i, size in enumerate(sizes, 1):
                        out["class" + str(i)] = size
        if kind == "continuous":
            out["numericOutcome"] = 1
            numbers = set()
            invalid = 0
            integers = True
            for value in y.dropna():
                try:
                    v = Decimal(value)
                    if not v.is_finite() or not math.isfinite(float(v)) or "_" in value:
                        raise ValueError
                except (InvalidOperation, ValueError, OverflowError):
                    invalid += 1
                    continue
                numbers.add(v)
                integers &= v >= 0 and v == v.to_integral_value()
            out.update(
                numericLevels=len(numbers),
                invalidNumeric=invalid,
                negativeLevels=sum(v < 0 for v in numbers),
                countCompatible=int(bool(numbers) and not invalid and integers),
            )
            if "outcome scale" in d:
                scale = d.loc[
                    d.role.astype(str).str.strip().str.lower() == "outcome",
                    "outcome scale",
                ]
                out["declaredCount"] = int(
                    str(scale.iloc[0]).strip().lower() == "count"
                )
    if time is not None:
        text = clean(data[time])
        ts = pd.to_datetime(text, format="ISO8601", errors="coerce", utc=True)
        out["unusableDates"] = int(ts.isna().sum())
        # A series must contain varying numeric measurements at distinct times.
        # Never combine separate people into one apparent series.
        by = clean(data[key]) if key is not None else pd.Series(0, index=data.index)
        measures = [c for c, t in features if t == "continuous" and c != time]
        if target is not None and kind == "continuous" and target not in (event, time):
            measures.append(target)
        longest = 0
        for c in measures:
            vals = pd.to_numeric(clean(data[c]), errors="coerce").astype(float)
            pairs = pd.DataFrame(
                {"id": by, "t": ts, "v": vals.where(vals.map(math.isfinite))}
            ).dropna()
            groups = pairs.groupby("id")
            distinct = groups.t.nunique()
            valid = distinct[(distinct == groups.size()) & (groups.v.nunique() > 1)]
            if len(valid):
                longest = max(longest, int(valid.max()))
        out["seriesPoints"] = longest
        if ts.notna().any():
            out["spanDays"] = round(
                float((ts.max() - ts.min()).total_seconds() / 86400), 5
            )
            if key is not None:
                z = pd.DataFrame({"id": ids, "t": ts}).dropna().sort_values("t")
                gaps = z.groupby("id").t.diff().dt.total_seconds() / 3600
                out["timeTies"] = int((gaps == 0).sum())
                gaps = gaps[gaps > 0]
                if len(gaps):
                    out.update(
                        gaps=len(gaps),
                        minHours=round(float(gaps.min()), 6),
                        medianHours=round(float(gaps.median()), 6),
                        maxHours=round(float(gaps.max()), 6),
                    )
    if event is not None:
        e = clean(data[event])
        a = int(e.isin(["1", "1.0"]).sum())
        b = int(e.isin(["0", "0.0"]).sum())
        out.update(eventRows=a, censoredRows=b, unknownEvents=n - a - b)
    return out


LABELS = dict(
    rows="Observations before filtering",
    predictors="Matched predictor columns",
    outcomes="Matched outcome columns",
    numeric="Continuous predictors",
    categorical="Categorical predictors",
    dates="Date or time predictors",
    missingCells="Missing predictor cells",
    mostMissing="Missing cells in the most incomplete predictor",
    uniqueIDs="Distinct nonmissing identifiers",
    missingIDs="Rows without an identifier",
    repeatedIDs="Identifiers with multiple rows",
    minRows="Minimum rows per ID",
    medianRows="Median rows per ID",
    maxRows="Maximum rows per ID",
    missingOutcomes="Missing outcome values",
    classes="Observed categories",
    smallestClass="Smallest category",
    largestClass="Largest category",
    numericLevels="Distinct finite outcome values",
    negativeLevels="Distinct negative numeric outcome values",
    invalidNumeric="Unparseable or nonfinite outcome entries",
    countCompatible="Nonnegative integer outcomes observed (1 = yes)",
    declaredCount="Count outcome declared (1 = yes)",
    caseConflicts="Outcome labels differ only by case (1 = yes)",
    seriesPoints="Longest varying numeric series at distinct times",
    numericOutcome="Continuous outcome declared (1 = yes)",
    unusableDates="Missing or invalid ISO timestamps",
    spanDays="Observation span in days",
    timeTies="Same-ID timestamp ties",
    gaps="Positive within-ID intervals",
    minHours="Shortest interval in hours",
    medianHours="Median interval in hours",
    maxHours="Longest interval in hours",
    eventRows="Event rows (1)",
    censoredRows="Censored rows (0)",
    unknownEvents="Missing or invalid event codes",
)


def hints(p):
    t = (
        "numeric"
        if p.get("numericOutcome")
        else (
            "two_levels"
            if p.get("classes") == 2
            else "many_levels" if p.get("classes", 0) > 2 else "unknown"
        )
    )
    i = (
        "repeated"
        if p.get("repeatedIDs")
        else "distinct" if p.get("uniqueIDs") else "unknown"
    )
    return t, i


def write_profile(writer, sheet, p):
    sheet.to_excel(writer, sheet_name="Sheet1")
    target, ids = hints(p)
    pd.DataFrame(
        [["Outcome hint", target], ["Identifier hint", ids]],
        columns=["DAIMS guide", "1"],
    ).to_excel(writer, sheet_name="Guide", index=False)
    rows = [
        [key, val, LABELS.get(key, "Observed class size (ascending)")]
        for key, val in p.items()
    ]
    rates = [
        (
            "predictorPct",
            "missingCells",
            p["rows"] * p["predictors"],
            "Missing predictor cells (%)",
        ),
        ("outcomePct", "missingOutcomes", p["rows"], "Missing outcome values (%)"),
    ]
    for name, num, den, label in rates:
        if den and num in p:
            rows.append([name, round(100 * p[num] / den, 3), label])
    pd.DataFrame(rows, columns=["DAIMS profile", "1", "Measure"]).to_excel(
        writer, sheet_name="Dataset profile", index=False
    )
    ws = writer.sheets["Sheet1"]
    wrap = writer.book.add_format({"text_wrap": True, "valign": "top"})
    ws.set_column("A:A", 6)
    ws.set_column("B:C", 24)
    ws.set_column("D:D", 66, wrap)
    ws.set_column("E:E", 55, wrap)
    ws.freeze_panes(1, 1)
    for name in ["Guide", "Dataset profile"]:
        ws = writer.sheets[name]
        ws.set_column("A:A", 25)
        ws.set_column("B:B", 19)
        ws.set_column("C:C", 54)
        ws.freeze_panes(1, 0)
