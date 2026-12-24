"""Rebuild the unit examples with python evaluation/build_lab_units.py biomarkers.csv."""

import csv
import hashlib
import json
from pathlib import Path
import re
import sys


def build(path):
    examples = {}
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            name = row["name"].strip()
            unit = row["unit"].strip().replace("μ", "u").replace("µ", "u")
            interval = row["standard_range"].replace("μ", "u").replace("µ", "u")
            # Require a full, case-sensitive unit in the source interval.
            if not name or not unit or not re.search(
                r"(?<![A-Za-z/])" + re.escape(unit) + r"(?![A-Za-z/])", interval
            ):
                continue
            key = re.sub(r"[ _-]+", " ", name.casefold())
            if key in examples:
                raise ValueError(f"Ambiguous measurement name: {name}")
            examples[key] = unit
    return {
        "source": "PurpleDaisy, Clinical Biomarker Encyclopedia, https://github.com/purpledaisy-studio/clinical-biomarkers",
        "license": "CC BY 4.0 https://creativecommons.org/licenses/by/4.0/",
        "changes": "Selected name and unit pairs only. Normalised names and micro symbols.",
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "examples": dict(sorted(examples.items())),
    }


if __name__ == "__main__":
    output = Path(__file__).resolve().parents[1] / "guide" / "lab_units.json"
    catalogue = build(Path(sys.argv[1]))
    output.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(len(catalogue["examples"]))
