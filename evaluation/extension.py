"""Run from the root with python -m evaluation.extension UCI.zip FluNet.csv."""

import hashlib, json, platform, resource, subprocess, sys, tempfile, time
from pathlib import Path
import pandas as pd
from daims_review import review_dataset, export_review
from daims_profile import profile
from study_guide import render_guide, CODES
from evaluation.public_examples import read, ROOT


def diabetes(path, n, ident="patient_nbr"):
    cols = [ident, "age", "time_in_hospital", "num_medications", "readmitted"]
    d = read(
        path,
        "diabetic_data.csv",
        "0689e7ec031237dc63031b938805c48377748761a3b26acab621567afa24df97",
        usecols=cols,
        nrows=n,
    )[cols]
    age = ";".join(f"[{i}-{i+10})" for i in range(0, 100, 10))
    dd = pd.DataFrame(
        {
            "Variable Name": cols,
            "Role": ["identifier", "feature", "feature", "feature", "outcome"],
            "Variable Type": [
                "categorical",
                "categorical",
                "continuous",
                "continuous",
                "categorical",
            ],
            "Units": ["unitless", "years", "days", "medications", "unitless"],
            "Categories or range": ["", age, "1;14", "", "NO;<30;>30"],
            "Approved codes": ["", age, "", "", "NO;<30;>30"],
        }
    )
    return d, dd


def flu(path):
    d = pd.read_csv(
        path,
        dtype=str,
        keep_default_na=False,
        usecols=[
            "COUNTRY_CODE",
            "ISO_YEAR",
            "ISO_WEEKSTARTDATE",
            "ORIGIN_SOURCE",
            "INF_ALL",
        ],
    )
    d = d[(d.COUNTRY_CODE == "DNK") & d.ISO_YEAR.between("2018", "2024")]
    source = d[d.INF_ALL != ""].groupby("ORIGIN_SOURCE").size().idxmax()
    d = (
        d[d.ORIGIN_SOURCE == source][["ORIGIN_SOURCE", "ISO_WEEKSTARTDATE", "INF_ALL"]]
        .sort_values("ISO_WEEKSTARTDATE")
        .reset_index(drop=True)
    )
    dd = pd.read_csv(
        ROOT / "examples/synthetic-ward/occupancy-dictionary.csv",
        dtype=str,
        keep_default_na=False,
    ).drop(columns="Description")
    dd["Variable Name"] = d.columns
    dd["Units"] = ["unitless", "week", "detections"]
    dd["Categories or range"] = [source, "", ""]
    return d, dd


def screen(d, dd):
    r = review_dataset(d, dd, original_text=True, enhanced=True)
    z = profile(d, dd)
    code = "".join(CODES[x] for x in r.checklist["Mark if true"])
    return r, z, code


def measure(path, n):
    d, dd = diabetes(path, n)
    start = time.perf_counter()
    r, z, code = screen(d, dd)
    elapsed = time.perf_counter() - start
    rss = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return [
        round(elapsed, 3),
        round(rss / (1048576 if sys.platform == "darwin" else 1024), 1),
        code,
    ]


def run(pair, kind):
    d, dd = pair
    r, z, code = screen(d, dd)
    with tempfile.TemporaryDirectory() as tmp:
        book = Path(tmp) / "report.xlsx"
        with pd.ExcelWriter(book, engine="xlsxwriter") as w:
            export_review(w, r, profile=z)
        html = render_guide(r.checklist, z, r.screens)
        assert f'const liveCode="{code}"' in html
        assert json.dumps(z, allow_nan=False) in html
        response = json.loads(
            subprocess.check_output(
                ["node", "evaluation/transfer.cjs", str(book), kind],
                cwd=ROOT,
                input=json.dumps(dict(profile=z, code=code)).encode(),
            )
        )
    return dict(
        code=code,
        rows=len(d),
        passed=code.count("P"),
        failed=code.count("F"),
        inapplicable=code.count("N"),
        ids=z.get("uniqueIDs"),
        repeated=z.get("repeatedIDs"),
        **response,
    )


def main(path, who):
    out = {
        "platform": platform.system() + " " + platform.machine(),
        "python": platform.python_version(),
        "pandas": pd.__version__,
        "flu_sha256": hashlib.sha256(Path(who).read_bytes()).hexdigest(),
        "resources": {},
    }
    for n in [1000, 10000, 101766]:
        tests = [
            json.loads(
                subprocess.check_output(
                    [
                        sys.executable,
                        "-W",
                        "ignore",
                        "-m",
                        "evaluation.extension",
                        path,
                        str(n),
                        "worker",
                    ],
                    cwd=ROOT,
                )
            )
            for i in range(3)
        ]
        assert len({x[2] for x in tests}) == 1
        out["resources"][n] = [x[:2] for x in tests]
        print(n, tests, file=sys.stderr, flush=True)
    out["patients"] = run(diabetes(path, 101766), "diabetes")
    out["encounters"] = run(diabetes(path, 101766, "encounter_id"), "diabetes")
    d, dd = flu(who)
    out["flu"] = {
        "source": d.ORIGIN_SOURCE.iloc[0],
        "missing": int(d.INF_ALL.eq("").sum()),
        "interval_days": pd.to_datetime(d.ISO_WEEKSTARTDATE)
        .diff()
        .dt.days.value_counts()
        .to_dict(),
        "first": d.ISO_WEEKSTARTDATE.iloc[0],
        "last": d.ISO_WEEKSTARTDATE.iloc[-1],
        "projection_sha256": hashlib.sha256(
            d.to_csv(index=False, lineterminator="\n").encode()
        ).hexdigest(),
        **run((d, dd), "flu"),
    }
    out["duplicate_week"] = run(
        (pd.concat([d, d.iloc[[-1]]], ignore_index=True), dd), "flu"
    )
    check(out)
    print(json.dumps(out, indent=2))


def check(out):
    patients, encounters = out["patients"], out["encounters"]
    assert patients["rows"] == encounters["rows"] == 101766
    assert patients["repeated"] > 0 and patients["code"][1] == "F"
    assert "class" in patients["routes"]["predict"]
    assert [r["hold"] for r in patients["results"]] == [True, False]
    assert encounters["repeated"] == 0 and not encounters["results"][0]["hold"]
    assert "forecast" in out["flu"]["routes"] and not out["flu"]["results"][0]["hold"]
    assert (
        "forecast" not in out["duplicate_week"]["routes"]
        and out["duplicate_week"]["results"][0]["hold"]
    )
    for row in [patients, encounters, out["flu"], out["duplicate_week"]]:
        assert row["passed"] + row["failed"] + row["inapplicable"] == 24


if __name__ == "__main__":
    if len(sys.argv) == 4:
        print(json.dumps(measure(sys.argv[1], int(sys.argv[2]))))
    else:
        main(*sys.argv[1:])
