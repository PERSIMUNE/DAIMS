"""Reproduce the two demonstration workbooks without optional detectors."""
import sys
from pathlib import Path
import pandas as pd
from daims import NA_VALUES
from daims_profile import profile
from daims_review import export_review, review_dataset


def main(folder):
    folder.mkdir(exist_ok=True, parents=True)
    source = Path(__file__).resolve().parents[1] / "examples" / "all-checks"
    for name in ("reviewed", "unreviewed"):
        data = pd.read_csv(source / f"{name}-data.csv", dtype=str,
                           keep_default_na=False, na_values=NA_VALUES)
        dd = pd.read_csv(source / f"{name}-dictionary.csv", dtype=str,
                         keep_default_na=False)
        report = review_dataset(data, dd, original_text=True, enhanced=False)
        failed = set(report.checklist.index[report.checklist["Mark if true"] == "Fail"])
        assert failed == (set() if name == "reviewed" else set(range(1, 25)))
        pending = set(report.checklist.index[report.checklist["Mark if true"] == "Incomplete"])
        assert pending == ({18, 20, 24} if name == "reviewed" else set())
        with pd.ExcelWriter(folder / f"DAIMS-{name}.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, report, profile=profile(data, dd))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
