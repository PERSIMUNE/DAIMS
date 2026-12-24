"""One pre-specified targeted failure per checklist item, plus controls."""

import json
import pandas as pd
from daims_review import review_dataset
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
CODES = {"Pass": "P", "Fail": "F", "": "U", "Not applicable": "N"}


def control():
    data, dd = [
        pd.read_csv(
            ROOT / f"examples/synthetic-infection/clinic-{k}.csv",
            dtype=str,
            keep_default_na=False,
        )
        for k in ("data", "dictionary")
    ]
    data = data[data.pulse != "NA"].head(100).reset_index(drop=True)
    data.insert(4, "collected", "2025-02-20")
    dd.loc[5] = [
        "collected",
        "feature",
        "date and time",
        "day",
        "",
        "Visit date",
        "",
        "yes",
    ]
    dd.loc[5, "Date format"] = "%Y-%m-%d"
    return data, dd.fillna("")


def change(n, d, m):
    if n == 1:
        d["extra"] = "x"
    if n == 2:
        d.at[1, "case_id"] = d.at[0, "case_id"]
    if n == 3:
        d.at[0, "case_id"] = "ca�"
    if n == 4:
        d.loc[1] = d.loc[0]
    if n == 5:
        d["pulse"] = d["case_id"]
    if n == 6:
        d["pulse"] = d["culture_positive"]
    if n == 7:
        d.at[0, "pulse"] = "90 bpm"
    if n == 8:
        d.at[0, "pulse"] = "NA"
        d.at[1, "pulse"] = "-"
    if n == 9:
        d.iloc[0, 1:] = ""
    if n == 10:
        m.at[1, "Units"] = ""
    if n == 11:
        d.at[0, "age_years"] = "91"
    if n == 12:
        m.at[4, "Categories or range"] = "yes"
    if n == 13:
        d["culture_positive"] = ["no"] * 99 + ["yes"]
    if n == 14:
        d["pulse"] = (d.age_years.astype(int) + 40).astype(str)
    if n == 15:
        d.at[0, "pulse"] = "1000"
    if n == 16:
        d.at[0, "collected"] = "2025-02-30"
    if n == 17:
        d.at[0, "temperature_c"] = "38,5"
    if n == 18:
        d.at[0, "case_id"] = "δ"
        m.loc[m["Variable Name"]=="case_id", "Expected scripts"] = "Latin"
    if n == 19:
        m.at[4, "Approved codes"] = "no"
    if n == 20:
        d.at[0, "culture_positive"] = "YES"
    if n == 21:
        d.at[0, "pulse"] = "1e999"
    if n == 22:
        d.at[0, "pulse"] = ""
    if n == 23:
        m.at[1, "Available at prediction"] = "no"
    if n == 24:
        d.at[0, "case_id"] = "synthetic@example.org"


def main():
    out = []
    for n in range(25):
        d, m = control()
        change(n, d, m)
        status = review_dataset(d, m, original_text=True, enhanced=True).checklist[
            "Mark if true"
        ]
        out.append(
            dict(
                target=n,
                code="".join(CODES[x] for x in status),
                fails=list(status.index[status == "Fail"]),
            )
        )
    assert not out[0]["fails"]
    for row in out[1:]:
        n=row["target"]
        assert row["code"][n-1] == ("U" if n in (2,13,14,15,22,24) else "F"), row
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
