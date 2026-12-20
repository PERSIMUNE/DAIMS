"""Generate temporary Excel fixtures and compare browser and Streamlit inputs."""

from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import pandas as pd
from streamlit.testing.v1 import AppTest
from daims import validate_dataset
from daims_profile import profile, write_profile
from daims_review import review_dataset, export_review
from study_guide import render_guide
from evaluation.all_checks import main as generate_all_checks

ROOT = Path(__file__).resolve().parent
SAMPLE = ROOT / "examples" / "synthetic-clinic"


def check(folder):
    app = AppTest.from_file(str(ROOT / "app.py"), default_timeout=30).run()
    assert not app.exception
    assert [t.label for t in app.tabs] == [
        "Dataset checklist",
        "Clinical machine learning guide",
    ]
    assert app.get("iframe")[0].proto.srcdoc == render_guide()
    (folder / "DAIMS-guide.html").write_text(render_guide(), encoding="utf-8")
    for endpoint in ("survival", "count"):
        data, dd = [pd.read_csv(SAMPLE / f"starter-{k}.csv", dtype=str, keep_default_na=False)
                    for k in ("data", "dictionary")]
        data["follow_up"] = [str(i + 1) for i in range(len(data))]
        dd.loc[3, ["Variable Type", "Units", "Categories or range"]] = ["continuous", "days" if endpoint == "survival" else "visits", ""]
        if endpoint == "survival":
            data["event"] = ["0", "1"] * 6
            dd.loc[4] = ["event", "other", "categorical", "unitless", "0;1", "Event indicator"]
            dd.loc[4, "Event indicator"] = "yes"
        else:
            dd.loc[3, "Outcome scale"] = "count"
        with pd.ExcelWriter(folder / f"{endpoint}.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, review_dataset(data, dd, original_text=True), profile=profile(data, dd))
    for directory,stem,key in [("synthetic-ward","occupancy","ward"),("synthetic-infection","clinic","infection")]:
        folder_source = SAMPLE.parent / directory
        paths = [folder_source / f"{stem}-{kind}.csv" for kind in ("data", "dictionary")]
        data, dd = [pd.read_csv(path, dtype=str, keep_default_na=False) for path in paths]
        if key=="ward":
            assert len(data) == 364 and not data.duplicated(["ward_id", "day"]).any()
            assert data.occupied_beds.astype(int).between(0, 40).all()
        else:
            assert data.case_id.nunique()==len(data)==3000
            assert data.culture_positive.eq("yes").sum()==389
            assert data.pulse.eq("NA").sum()==88
        summary = profile(data, dd)
        report = review_dataset(data, dd, original_text=True)
        for upload, path in zip(app.get("file_uploader"), paths):
            upload.clear().upload(path.name, path.read_bytes(), "text/csv")
        app.run()
        assert not app.exception
        marks = report.checklist["Mark if true"]
        passed = int(marks.eq("Pass").sum())
        applicable = int(marks.isin(["Pass", "Fail"]).sum())
        score = f"DAIMS score: {passed / applicable:.1%} ({passed}/{applicable} applicable checks passed)"
        assert any(score in item.value for item in app.markdown)
        assert app.get("iframe")[0].proto.srcdoc == render_guide(report.checklist, summary, report.screens)
        with pd.ExcelWriter(folder / f"{key}-report.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, report, profile=summary)
    for stage in ("starter", "reviewed", "repeated"):
        paths = [SAMPLE / f"{stage}-{kind}.csv" for kind in ("data", "dictionary")]
        data = pd.read_csv(paths[0], dtype=str, keep_default_na=False)
        dd = pd.read_csv(paths[1])
        summary = profile(data, dd)
        legacy = validate_dataset(data, dd).checklist
        with pd.ExcelWriter(
            folder / f"{stage}-report.xlsx", engine="xlsxwriter"
        ) as writer:
            write_profile(writer, legacy, summary)
        if stage == "starter":
            legacy.to_excel(folder / "legacy-report.xlsx", engine="openpyxl")
        for upload, path in zip(app.get("file_uploader"), paths):
            upload.clear().upload(path.name, path.read_bytes(), "text/csv")
        app.run()
        assert not app.exception
        table = app.dataframe[-1].value
        assert list(table.columns) == ["Checklist item", "Automatic screening result", "Notification"]
        assert set(table.iloc[:,1]) <= {"Pass","Fail","Not applicable"}
        app.text_input[1].input("Private review note 918237").run()
        assert not app.exception
        html = app.get("iframe")[0].proto.srcdoc
        assert "Private review note 918237" not in html and "systolic_bp" not in html
        (folder / f"{stage}-live.html").write_text(html, encoding="utf-8")
        report = review_dataset(data, dd, original_text=True)
        report.checklist.at[16, "Mark if true"] = "Not applicable"
        assert html == render_guide(report.checklist, summary, report.screens)
        with pd.ExcelWriter(
            folder / f"{stage}-assisted.xlsx", engine="xlsxwriter"
        ) as writer:
            export_review(writer, report, {16: "No dates"}, summary)
        with pd.ExcelWriter(
            folder / f"{stage}-minimal.xlsx", engine="xlsxwriter"
        ) as writer:
            export_review(writer, report, {16: "No dates"})
    paired = folder / "all-checks"
    generate_all_checks(paired)
    for name, result, score in [("reviewed", "Pass", "100.0%"), ("unreviewed", "Fail", "0.0%")]:
        for upload, kind in zip(app.get("file_uploader"), ("data", "dictionary")):
            path = paired / f"{name}-{kind}.csv"
            assert path.read_bytes() == (SAMPLE.parent / "all-checks" / path.name).read_bytes()
            upload.clear().upload(path.name, path.read_bytes(), "text/csv")
        app.run()
        assert not app.exception
        assert app.dataframe[-1].value.iloc[:, 1].tolist() == [result] * 24
        assert any(f"DAIMS score: {score} (" in el.value for el in app.markdown)
    subprocess.run(["node", "test.js", str(folder)], cwd=ROOT / "guide", check=True)


if __name__ == "__main__":
    for script in ("audit.cjs", "scenarios.cjs"):
        subprocess.run(["node", str(ROOT / "evaluation" / script)], check=True)
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
