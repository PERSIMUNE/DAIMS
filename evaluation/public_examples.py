"""Descriptive software checks. Supply the original UCI ZIPs, in order 17, 174, 519."""

import hashlib
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys
import zipfile

import pandas as pd
import types
import re
from daims_profile import profile
from daims_review import review_dataset, assessment_counts
from study_guide import CODES

ROOT = Path(__file__).resolve().parents[1]


def read(path, member, digest, **kwargs):
    with zipfile.ZipFile(path) as archive:
        raw = archive.read(member)
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Different source file for {member}")
    return pd.read_csv(BytesIO(raw), dtype=str, keep_default_na=False, **kwargs)


def dictionary(data, target, identifier=None, binary=()):
    rows = []
    for col in data:
        role = (
            "identifier"
            if col == identifier
            else "outcome" if col == target else "other" if col == "time" else "feature"
        )
        kind = (
            "categorical"
            if col in binary or col == identifier or col == target
            else "continuous"
        )
        categories = (
            "B;M"
            if target == "diagnosis" and col == target
            else "0;1" if col in binary or col == target else ""
        )
        rows.append(
            [col, role, kind, "unitless" if kind == "categorical" else "", categories]
        )
    return pd.DataFrame(
        rows,
        columns=[
            "Variable Name",
            "Role",
            "Variable Type",
            "Units",
            "Categories or range",
        ],
    )


def run(data, dd, **answers):
    original = validate_dataset(data, dd).checklist
    review = review_dataset(data, dd, original_text=True, enhanced=True)
    report = review.checklist
    changed = [
        i
        for i in range(1, 16)
        if original.at[i, "Mark if true"] != report.at[i, "Mark if true"]
    ]
    note = report.at[24, "Notification"]
    phones = sum(map(int, re.findall(r"(\d+) possible phone", note)))
    if "name" in data or "platelets" in data:
        assert phones == 0
    if "name" in data:
        assert "Potential identifying field name" in note
    z = profile(data, dd)
    code = "".join(CODES[x] for x in report["Mark if true"])
    script = """const r=require('./guide/rules'), x=JSON.parse(require('fs').readFileSync(0,'utf8'));
    const p=r.report({...r.examples.clinic[1],...x.answers},x.code,x.z);
    console.log(JSON.stringify({hold:p.hold,title:p.title,tools:p.tools.length}));"""
    result = json.loads(
        subprocess.check_output(
            ["node", "-e", script],
            input=json.dumps(dict(answers=answers, code=code, z=z)).encode(),
            cwd=ROOT,
        )
    )
    if result["hold"]:
        assert result["tools"] == 0
    return dict(
        rows=len(data),
        original_passes=int((original["Mark if true"] == "Pass").sum()),
        **assessment_counts(report["Mark if true"]),
        decisions=code,
        phone_matches=phones,
        changed_first_15=changed,
        ids=z.get("uniqueIDs"),
        repeated=z.get("repeatedIDs"),
        **result,
    )


def main(wisconsin, voice, heart, archive):
    global validate_dataset
    src = Path(archive).read_bytes()
    if (
        hashlib.sha256(src).hexdigest()
        != "f69c9cda945f74516b257f0052d79c0461accfc81a097ff51af03c4d89a8c9c4"
    ):
        raise ValueError("Expected the unmodified daims.py from tag v1.0.2")
    baseline = types.ModuleType("daims_102")
    sys.modules[baseline.__name__] = baseline
    exec(compile(src, str(archive), "exec"), baseline.__dict__)
    validate_dataset = baseline.validate_dataset
    w = read(
        wisconsin,
        "wdbc.data",
        "d606af411f3e5be8a317a5a8b652b425aaf0ff38ca683d5327ffff94c3695f4a",
        header=None,
    )
    features = [
        f"{t}_{s}"
        for s in ["mean", "se", "worst"]
        for t in "radius texture perimeter area smoothness compactness concavity concave_points symmetry fractal_dimension".split()
    ]
    w.columns = ["id", "diagnosis"] + features
    dd = dictionary(w, "diagnosis", "id")
    cases = {
        "Wisconsin source": run(w, dd),
        "Wisconsin outcome last": run(w[["id"] + features + ["diagnosis"]], dd),
    }
    assert (
        cases["Wisconsin source"]["title"]
        == cases["Wisconsin outcome last"]["title"]
        == "Logistic regression"
    )
    p = read(
        voice,
        "parkinsons.data",
        "a36116c2deac07895b79ce97a2f99a1b3720ac4892995ff5c3b9ccb397ed2bc5",
    )
    dd = dictionary(p, "status", "name")
    cases["Recording ID"] = run(p, dd)
    assert p.name.nunique() == 195
    p["name"] = p.name.str.rsplit("_", n=1).str[0]
    groups = p.groupby("name").status
    assert groups.nunique().max() == 1 and groups.first().value_counts().to_dict() == {
        "1": 24,
        "0": 8,
    }
    cases["Subject ID, independent rows"] = run(p, dd)
    cases["Subject ID, grouped"] = run(p, dd, unitSplit="repeat")
    assert (
        cases["Subject ID, independent rows"]["hold"]
        and not cases["Subject ID, grouped"]["hold"]
    )
    h = read(
        heart,
        "heart_failure_clinical_records_dataset.csv",
        "9c73cea7468ff5d517801ec050fe9993da5912fce4b56f296f8df3b38dd75912",
    )
    dd = dictionary(
        h,
        "DEATH_EVENT",
        binary=["anaemia", "diabetes", "high_blood_pressure", "sex", "smoking"],
    )
    assert int(((h.time.astype(int) < 90) & (h.DEATH_EVENT == "0")).sum()) == 43
    cases["Heart failure, incomplete 90-day labels"] = run(h, dd, follow="no")
    dd["Event indicator"] = ""
    dd.loc[dd["Variable Name"] == "DEATH_EVENT", ["Role", "Event indicator"]] = [
        "other",
        "yes",
    ]
    dd.loc[dd["Variable Name"] == "time", ["Role", "Units"]] = ["outcome", "days"]
    cases["Heart failure, time to death"] = run(h, dd, target="survival", compete="no")
    assert (
        cases["Heart failure, incomplete 90-day labels"]["hold"]
        and cases["Heart failure, time to death"]["title"] == "Survival analysis"
    )
    print(json.dumps(cases, indent=2))


if __name__ == "__main__":
    main(*sys.argv[1:])
