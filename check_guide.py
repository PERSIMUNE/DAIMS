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
        assert not app.exception and app.selectbox[0].value == "Not applicable"
        app.selectbox[1].select("Unknown").run()
        assert any("reason" in x.value for x in app.warning)
        app.text_input[1].input("Private review note 918237").run()
        assert not app.exception
        revised = review_dataset(data, dd, original_text=True)
        revised.checklist.at[17, "Mark if true"] = "Unknown"
        assert app.get("iframe")[0].proto.srcdoc == render_guide(revised.checklist, summary, revised.screens)
        app.selectbox[1].select("Not applicable").run()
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
    subprocess.run(["node", "test.js", str(folder)], cwd=ROOT / "guide", check=True)


if __name__ == "__main__":
    for script in ("audit.cjs", "scenarios.cjs"):
        subprocess.run(["node", str(ROOT / "evaluation" / script)], check=True)
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
