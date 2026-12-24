"""Generate paired, deliberately constructed software checks from fictional visits."""

from pathlib import Path
import sys

import pandas as pd

from daims_profile import profile
from daims_review import assessment_title, export_review, review_dataset
from evaluation.probes import control


def reviewed():
    data, dd = control()
    note = "The specimen was collected during the visit and sent to the laboratory for testing."
    for name, description, values, codes in [
        (
            "smoking_status",
            "Self-reported smoking status",
            ["current", "never", "refused", "former"],
            "current;never;refused;former",
        ),
        ("collection_note", "Standard specimen handling note", [note], note),
    ]:
        data.insert(
            len(data.columns) - 1,
            name,
            [values[i % len(values)] for i in range(len(data))],
        )
        dd.loc[len(dd)] = {
            "Variable Name": name,
            "Role": "other",
            "Variable Type": "categorical",
            "Units": "unitless",
            "Categories or range": codes,
            "Description": description,
            "Approved codes": codes,
        }
    dd.loc[dd["Variable Name"] == "smoking_status", "Missing reasons"] = "refused"
    dd.loc[dd["Variable Name"] == "collection_note", "Expected languages"] = "en"
    return data, dd.fillna("")


def unreviewed():
    d, m = reviewed()
    d["extra"] = "undocumented"
    d.insert(1, "case_id", d.pop("case_id"))
    d.insert(4, "culture_positive", d.pop("culture_positive"))
    d.at[0, "case_id"] = "synthetic@example.org"
    d.at[1, "case_id"] = "δ�"
    m.loc[m["Variable Name"]=="case_id", "Expected scripts"] = "Latin"
    d.loc[3] = d.loc[2]
    d.at[4, "temperature_c"] = "38,5"
    d.at[5, "temperature_c"] = "NA"
    d.at[6, "temperature_c"] = "900 bpm"
    d.at[7, "temperature_c"] = "1000"
    d.at[8, "collected"] = "2025-02-30"
    d.at[9, "culture_positive"] = "YES"
    d.at[11, "culture_positive"] = "invalid"
    d.loc[10, :] = ""
    d.loc[d.index != 10, "pulse"] = (
        d.loc[d.index != 10, "age_years"].astype(int) + 40
    ).astype(str)
    m.loc[m["Variable Name"] == "age_years", ["Units", "Available at prediction"]] = [
        "",
        "no",
    ]
    for key in ["case_id", "culture_positive"]:
        d[key + "_copy"] = d[key]
        m.loc[len(m)] = {"Variable Name": key + "_copy", "Role": "feature",
                         "Variable Type": "categorical", "Units": "unitless"}
    return d, m.fillna("")


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for name, make in [("reviewed", reviewed), ("unreviewed", unreviewed)]:
        paths = [folder / f"{name}-{kind}.csv" for kind in ("data", "dictionary")]
        for table, path in zip(make(), paths):
            table.to_csv(path, index=False)
        data = pd.read_csv(
            paths[0], dtype=str, keep_default_na=False
        )
        dd = pd.read_csv(paths[1], dtype=str, keep_default_na=False)
        report = review_dataset(data, dd, original_text=True, enhanced=True)
        marks = report.checklist["Mark if true"]
        print(name, assessment_title(marks))
        expected = "Pass" if name == "reviewed" else "Fail"
        assert marks.tolist() == [("" if name=="unreviewed" and i in (13,14,15,21,22,24) else expected) for i in range(1,25)], marks
        if name == "unreviewed":
            # An incomplete dictionary can itself block several checks.
            aligned = review_dataset(
                data.drop(columns="extra"), dd, original_text=True, enhanced=True
            )
            after = aligned.checklist["Mark if true"]
            assert after.tolist() == ["Pass"] + marks.tolist()[1:], after
        with pd.ExcelWriter(
            folder / f"{name}-report.xlsx", engine="xlsxwriter"
        ) as writer:
            export_review(writer, report, profile=profile(data, dd))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
