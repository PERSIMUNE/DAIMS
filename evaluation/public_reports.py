"""Reproduce the two public guide examples from the evaluation inputs."""

import hashlib
import json
from pathlib import Path
import subprocess
import sys

import pandas as pd

from daims_review import export_review
from evaluation.extension import ROOT, diabetes, flu, screen


# SHA-256 of the selected Danish weekly series, independent of the full WHO export.
FLUNET_PROJECTION_SHA256 = "a2b134c71cbab7b2d06799ce3a140ca614e77081f249602f22cf30e8f9e66d68"


def main(uci, who, output):
    series = flu(who)
    selected = series[0].to_csv(index=False, lineterminator="\n").encode()
    if hashlib.sha256(selected).hexdigest() != FLUNET_PROJECTION_SHA256:
        raise ValueError("FluNet snapshot differs from the evaluated extract")
    folder = Path(output).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    for name, pair in [
        ("UCI-readmissions", diabetes(uci, None)),
        ("FluNet-Denmark", series),
    ]:
        report, summary, code = screen(*pair)
        if name == "UCI-readmissions":
            # Suppress the example patient identifier in both worksheet views.
            report.checklist.at[2, "Notification"] = (
                "Some patient identifiers occur in multiple encounters."
            )
        path = folder / f"DAIMS-{name}.xlsx"
        with pd.ExcelWriter(path, engine="xlsxwriter") as writer:
            export_review(writer, report, profile=summary)
        subprocess.run(
            ["node", "evaluation/transfer.cjs", str(path),
             "flu" if name == "FluNet-Denmark" else "diabetes"],
            cwd=ROOT, check=True, text=True,
            input=json.dumps(dict(profile=summary, code=code)),
        )
    subprocess.run(["node", "evaluation/report_snapshots.cjs", str(folder)],
                   cwd=ROOT, check=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
