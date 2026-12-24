"""Offline regression check using public 2017–18 CDC NHANES XPT files.

Download BIOPRO_J.xpt, GHB_J.xpt and HSCRP_J.xpt from
https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/
and run python -m evaluation.nhanes_units DIRECTORY from the project root.
Only aggregate counts are printed. The source files are never modified.
"""

from pathlib import Path
import sys

import pandas as pd

from daims_review import review_dataset


def run(root):
    chemistry, a1c, crp = [
        pd.read_sas(root / f"{name}_J.xpt") for name in ("BIOPRO", "GHB", "HSCRP")
    ]
    for data, field, label, expected in [
        (chemistry, "LBXSATSI", "ALT", "U/L"),
        (chemistry, "LBXSASSI", "AST", "U/L"),
        (chemistry, "LBXSAPSI", "ALP", "IU/L"),
        (chemistry, "LBXSGTSI", "GGT", "IU/L"),
        (chemistry, "LBXSBU", "BUN", "mg/dL"),
        (a1c, "LBXGH", "HbA1c", "mmol/mol"),
        (crp, "LBXHSCRP", "hs-CRP", "mg/L"),
    ]:
        values = data[field].dropna()
        dd = pd.DataFrame([[label, "feature", "continuous", ""]],
                          columns=["Variable Name", "Role", "Variable Type", "Units"])
        report = review_dataset(values.to_frame(label), dd)
        if expected not in report.checklist.at[10, "Notification"]:
            raise AssertionError(label)
        print(label, len(values), "unit suggestion verified")

    for label, field, other, unit, alternative in [
        ("serum_glucose", "LBXSGL", "LBDSGLSI", "mg/dL", "mmol/L"),
        ("serum_creatinine", "LBXSCR", "LBDSCRSI", "mg/dL", "µmol/L"),
        ("serum_albumin", "LBXSAL", "LBDSALSI", "g/dL", "g/L"),
    ]:
        paired = chemistry[[field, other]].dropna().reset_index(drop=True)
        if len(paired) < 2:
            raise ValueError(f"No paired readings for {label}")
        col = label + "_unit"
        dd = pd.DataFrame([[label, "feature", "continuous", unit],
                           [col, "other", "categorical", "unitless"]],
                          columns=["Variable Name", "Role", "Variable Type", "Units"])
        data = pd.DataFrame({label: paired[field], col: unit})
        for mixed, result in [(False, "Pass"), (True, "Fail")]:
            if mixed:
                data.loc[::2, label] = paired.loc[::2, other]
                data.loc[::2, col] = alternative
            report = review_dataset(data, dd, enhanced=True)
            if report.checklist.at[20, "Mark if true"] != result:
                raise AssertionError((label, result, report.checklist.at[20, "Notification"]))
        print(label, len(paired), "uniform passed and mixed flagged")


if __name__ == "__main__":
    run(Path(sys.argv[1]))
