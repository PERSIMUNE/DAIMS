"""Run from the installed preview. Supply the original Kaggle v2 ZIP and an empty output folder."""

from pathlib import Path
import hashlib, json, io, sys, zipfile, subprocess
import pandas as pd
from daims import review_dataset
from daims_formats import parse_column
from daims_guide import CODES
from daims_profile import profile
from daims_review import export_review
from daims_screening import available


def run(archive, target):
    target.mkdir(parents=True, exist_ok=False)
    with zipfile.ZipFile(archive) as z:
        raw = z.read("data.csv")
    digest = hashlib.sha256(raw).hexdigest()
    assert digest == "1425d9affa78ba8e53afc81d0ef8a19069ee10c4b21fe89b3cf514071b12ee33"
    data = pd.read_csv(io.BytesIO(raw), dtype=str, keep_default_na=False)
    assert (
        data.shape == (569, 33)
        and data.columns[-1] == "Unnamed: 32"
        and data.iloc[:, -1].eq("").all()
    )
    assert data.diagnosis.value_counts().to_dict() == {"B": 357, "M": 212}
    assert data.id.nunique() == 569
    # Analyst-created dictionary. Leave units and predictor timing unspecified.
    dd = pd.DataFrame(
        {
            "Variable Name": list(data.columns[:-1]),
            "Role": ["identifier", "outcome"] + ["feature"] * 30,
            "Variable Type": ["categorical"] * 2 + ["continuous"] * 30,
            "Approved codes": ["", "B;M"] + [""] * 30,
        }
    )
    dd.to_csv(target / "dictionary.csv", index=False)
    results = {"file_sha256": digest, "enhanced": available()}
    inferred = []
    for field in data.columns[2:-1]:
        auto, invalid, _, label = parse_column(data[field], {})
        explicit = parse_column(data[field], {"decimal separator": "point"})[0]
        assert invalid == 0 and auto.equals(explicit) and auto.notna().all()
        if "inferred" in label:
            inferred.append(field)
    results["contextual_columns"] = inferred
    results["verified_measurements"] = len(data) * len(data.columns[2:-1])
    for label, frame in [("original", data), ("trimmed", data.iloc[:, :-1])]:
        report = review_dataset(frame, dd, original_text=True)
        summary = profile(frame, dd)
        marks = report.checklist["Mark if true"]
        codes = "".join(CODES[x] for x in marks)
        if results["enhanced"]:
            expected = {
                "original": "FPPPPPPPFFUPPPUNPNPUPUUU",
                "trimmed": "PPPPPPPPPFUPPPUNPNPUPNUU",
            }
            assert codes == expected[label], (label, codes)
        path = target / (label + ".xlsx")
        with pd.ExcelWriter(path, engine="xlsxwriter") as writer:
            export_review(writer, report, profile=summary)
        record = {
            "shape": list(frame.shape),
            "checks": codes,
            "counts": marks.replace("", "Pending").value_counts().to_dict(),
        }
        reader = Path(__file__).with_name("transfer.cjs")
        if reader.exists():
            result = subprocess.check_output(
                ["node", str(reader), str(path), "wisconsin"],
                text=True,
                input=json.dumps({"profile": summary, "code": codes}),
            )
            record["guide"] = json.loads(result)
        results[label] = record
    print(json.dumps(results, indent=2))
    (target / "results.json").write_text(json.dumps(results, indent=2) + "\n")


if __name__ == "__main__":
    run(Path(sys.argv[1]), Path(sys.argv[2]))
