"""Generate temporary Excel fixtures and compare browser and Streamlit inputs."""

from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import streamlit as st
import subprocess
import pandas as pd
from streamlit.testing.v1 import AppTest
from daims import validate_dataset
from daims_profile import profile
from daims_review import review_dataset, export_review, assessment_title
from study_guide import render_guide
from evaluation.all_checks import main as generate_all_checks

ROOT = Path(__file__).resolve().parent
SAMPLE = ROOT / "examples" / "synthetic-clinic"


def check(folder):
    app = AppTest.from_file(str(ROOT / "app.py"), default_timeout=30).run()
    for original in (ROOT / 'examples' / 'synthetic-infection').glob('clinic-*.csv'):
        assert original.read_bytes() == (ROOT / 'guide' / 'sample' / original.name).read_bytes()
    assert (ROOT/'DAIMSlogo.svg').read_bytes() == (ROOT/'guide'/'DAIMSlogo.svg').read_bytes()
    assert not app.exception
    assert not app.checkbox and [x.value for x in app.number_input] == [5.0]
    assert [u.label for u in app.get("file_uploader")] == ["Upload dataset", "Upload data dictionary"]
    assert [e.label for e in app.expander] == ["How to use the checklist", "Category frequency settings", "Download example files"]
    help_text = app.expander[0].markdown[0].value
    for term in ("one row per observation", "Variable Name", "Role", "Variable Type", "Download example files", "first sheet", "`NA`", "Description", "Approved codes", "`no;yes`"):
        assert term in help_text
    assert not any("Files reach the server" in c.value for c in app.caption)
    for url in ("https://github.com/PERSIMUNE/DAIMS", "https://arxiv.org/abs/2501.14094", "https://doi.org/10.5281/zenodo.25212335"):
        assert any(url in c.value for c in app.caption)
    assert not app.dataframe
    assert app.toggle[0].label == "Try the clinic example"
    app.toggle[0].set_value(True).run()
    assert not app.exception and not app.get("file_uploader")
    assert len(app.dataframe[0].value) == 24
    for scenario, failures in [("Original data", [10, 11, 12, 19, 20, 22]),
                               ("Corrected data", [])]:
        with patch.object(st, "download_button", wraps=st.download_button) as downloads:
            app.radio[0].set_value(scenario).run()
        assert any(m.value == "#### References" for m in app.markdown)
        assert not app.text_input
        if scenario == "Corrected data":
            book, = [c.kwargs["data"] for c in downloads.call_args_list
                     if c.kwargs.get("file_name", "").endswith(".xlsx")]
            (folder / "clinic-corrected.xlsx").write_bytes(book)
        assert not app.exception
        table = app.dataframe[0].value
        assert list(table.index[table.Result == "Fail"]) == failures
        assert table.loc[table.Result == "Pass", "Findings"].eq("—").all()
        assert all(x and x != "—" for x in table.loc[table.Result != "Pass", "Findings"])
        flags = [13] if scenario == "Original data" else []
        assert list(table.index[table.Result == "Flag"]) == flags
        assert list(table.index[table["Recommended action"] != "—"]) == sorted(failures + flags + [24])
        assert list(table.index[table.Result == "N/A"]) == [16, 18, 24]
        assert set(table.Result) <= {"Pass", "Fail", "N/A", "Flag", "Clear"}
        assert any(f"{18-len(failures)}/18 scored" in x.value for x in app.markdown)
        assert not app.selectbox
    app.radio[0].set_value("Original data").run()
    app.button[0].click().run()
    assert app.session_state["workflow"] == app.tabs[1].label and not app.exception
    app.session_state["workflow"] = app.tabs[0].label
    app.run()
    app.toggle[0].set_value(False).run()
    assert not app.dataframe and len(app.get("file_uploader")) == 2
    assert app.get("iframe")[0].proto.srcdoc == render_guide(embedded=True)
    assert [t.label for t in app.tabs] == [
        "1. Dataset checklist",
        "2. Data-centric ML/AI Guide",
    ]
    assert app.session_state["workflow"] == app.tabs[0].label and not app.button
    assert any("Start with the checklist" in item.value for item in app.markdown)
    app.session_state["workflow"] = app.tabs[1].label
    app.run()
    assert app.session_state["workflow"] == app.tabs[1].label and not app.exception
    embedded = app.get("iframe")[0].proto.srcdoc
    assert embedded == render_guide(embedded=True)
    standalone = render_guide()
    assert "<header>" in standalone and "<header>" not in embedded
    assert "Data-centric ML/AI Guide" in embedded
    assert embedded == standalone[:standalone.index("<header>")] + standalone.split("</header>", 1)[1]
    app.session_state["workflow"] = app.tabs[0].label
    app.run()
    (folder / "DAIMS-guide.html").write_text(render_guide(), encoding="utf-8")
    for test, unit, labels in [
        ("advisory", "kg", ["kg", "kg"]),
        ("mixed", "mmol/L", ["mmol/L", "mg/dL"]),
    ]:
        data = pd.DataFrame({"serum_glucose": ["5", "90"], "serum_glucose_unit": labels})
        dd = pd.DataFrame([
            ["serum_glucose", "feature", "continuous", unit],
            ["serum_glucose_unit", "other", "categorical", "unitless"],
        ], columns=["Variable Name", "Role", "Variable Type", "Units"])
        report = review_dataset(data, dd, original_text=True, enhanced=True)
        if test == "advisory":
            assert "Advisory" in report.checklist.at[20, "Notification"]
        with pd.ExcelWriter(folder / f"lab-{test}.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, report, profile=profile(data, dd))
    base = [4 + i / 20 for i in range(50)]
    data = pd.DataFrame({"serum_glucose": base + [18 * v for v in base]})
    for key, unit in [("scale", "mg/dL"), ("missing", "")]:
        dd = pd.DataFrame([["serum_glucose", "feature", "continuous", unit]],
                          columns=["Variable Name", "Role", "Variable Type", "Units"])
        report = review_dataset(data, dd, enhanced=True)
        assert "patient groups" in report.checklist.at[20, "Notification"]
        with pd.ExcelWriter(folder / f"lab-{key}.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, report, profile=profile(data, dd))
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
        assert not any("aggregate dataset profile" in c.label for c in app.checkbox)
        live = review_dataset(data, dd, original_text=True, automatic=True)
        marks = live.checklist["Mark if true"]
        score = assessment_title(marks)
        assert any(score in item.value for item in app.markdown)
        assert app.get("iframe")[0].proto.srcdoc == render_guide(live.checklist, summary, live.screens, embedded=True)
        assert app.button[0].label == "Continue to guide →"
        app.button[0].click().run()
        assert app.session_state["workflow"] == app.tabs[1].label and not app.exception
        assert app.get("iframe")[0].proto.srcdoc == render_guide(live.checklist, summary, live.screens, embedded=True)
        app.session_state["workflow"] = app.tabs[0].label
        app.run()
        assert app.session_state["workflow"] == app.tabs[0].label and app.dataframe
        with pd.ExcelWriter(folder / f"{key}-report.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, report, profile=summary)
    for stage in ("starter", "reviewed", "repeated"):
        paths = [SAMPLE / f"{stage}-{kind}.csv" for kind in ("data", "dictionary")]
        data = pd.read_csv(paths[0], dtype=str, keep_default_na=False)
        dd = pd.read_csv(paths[1])
        summary = profile(data, dd)
        report = review_dataset(data, dd, original_text=True)
        with pd.ExcelWriter(
            folder / f"{stage}-report.xlsx", engine="xlsxwriter"
        ) as writer:
            export_review(writer, report, profile=summary)
        if stage == "starter":
            validate_dataset(data, dd).checklist.to_excel(folder / "legacy-report.xlsx", engine="openpyxl")
        for upload, path in zip(app.get("file_uploader"), paths):
            upload.clear().upload(path.name, path.read_bytes(), "text/csv")
        app.run()
        assert not app.exception
        table = app.dataframe[-1].value
        assert list(table.columns) == ["Checklist item", "Result", "Findings", "Recommended action", "Sources"]
        assert set(table.iloc[:,1]) <= {"Pass","Fail","N/A","Flag","Clear"}
        assert not app.text_input
        assert not app.exception
        html = app.get("iframe")[0].proto.srcdoc
        assert "Private review note 918237" not in html and "systolic_bp" not in html
        (folder / f"{stage}-live.html").write_text(html, encoding="utf-8")
        report = review_dataset(data, dd, original_text=True)
        report.checklist.at[16, "Mark if true"] = "Not applicable"
        live = review_dataset(data, dd, original_text=True, automatic=True)
        assert html == render_guide(live.checklist, summary, live.screens, embedded=True)
        with pd.ExcelWriter(folder / f"{stage}-preview.xlsx", engine="xlsxwriter") as writer:
            export_review(writer, live, profile=summary)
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
        table = app.dataframe[-1].value
        expected = [result] * 24
        expected[12:15] = ["Flag" if result == "Fail" else "Clear"] * 3
        if name == "unreviewed":
            # Mixed numeric separators leave only one readable temperature.
            # Item 11 catches the invalid range. No IQR can be estimated for
            # that field, and the remaining eligible measurements are inliers.
            expected[14] = "Clear"
            assert "data row 8" in table.at[11, "Findings"]
            assert "temperature_c" in table.at[15, "Findings"]
            assert any("temperature_c" in t.value for t in app.text if t.value.startswith("15 ·"))
        else:
            expected[23] = "N/A"
        assert table.Result.tolist() == expected
        assert any(f"DAIMS score: {score} (" in el.value for el in app.markdown)
    subprocess.run(["node", "test.js", str(folder)], cwd=ROOT / "guide", check=True)


if __name__ == "__main__":
    for script in ("audit.cjs", "scenarios.cjs"):
        subprocess.run(["node", str(ROOT / "evaluation" / script)], check=True)
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
