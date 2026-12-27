# -*- coding: utf-8 -*-
"""
Written by Anne Svane Frahm, annesfrahm@gmail.com, CHIP Persimune, 2025.
"""

import streamlit as st
from zipfile import BadZipFile
from daims_screening import SCREEN_NAMES, screen_options, prepare_model, entity_model, available
from daims_guide import SOURCE, render_guide
import pandas as pd
from pathlib import Path
import hashlib
import io
from http.client import HTTPException


from daims_profile import profile
from daims_review import (
    review_dataset,
    export_review,
    results_table,
    assessment_title,
    assessment_summary,
    safeguards,
)
from daims_workbook import action_for
from daims_evidence import APP_REFERENCES as REFERENCES, APP_RULES as RULES


def read_upload(upload):
    upload.seek(0)
    if upload.name.lower().endswith(".csv"):
        return pd.read_csv(
            upload,
            dtype=str,
            keep_default_na=False,
            encoding="utf-8-sig",
            encoding_errors="replace",
        )
    return pd.read_excel(upload, dtype=str, keep_default_na=False)


GUIDE_TAB = "2. Data-centric ML/AI Guide"


def open_guide():
    st.session_state.workflow = GUIDE_TAB


st.set_page_config(page_title="DAIMS", layout="wide")
logo, title = st.columns([1, 10], vertical_alignment="center")
logo.image(str(SOURCE / "DAIMSlogo.svg"), width=72)
title.title("DAIMS")
title.write(
    "Start with the checklist to assess your dataset, then use the guide to explore "
    "machine learning approaches for your research question."
)
title.caption(
    "[GitHub](https://github.com/PERSIMUNE/DAIMS) · "
    "[Preprint (arXiv)](https://arxiv.org/abs/2501.14094) · "
    "[Software archive (Zenodo)](https://doi.org/10.5281/zenodo.25212335)"
)
checklist_tab, guide_tab = st.tabs(
    ["1. Dataset checklist", GUIDE_TAB], key="workflow", on_change="rerun"
)
summary = sheet_out = None

with checklist_tab:
    with st.expander("How to use the checklist"):
        st.markdown("""
Upload **two separate files** in CSV or Excel (.xlsx) format. Put column names in the first row. For Excel, DAIMS reads the first sheet. Use CSV to preserve the original date and number formats.

**1. Prepare your dataset**

Use one row per observation, such as a visit, and one column per variable. A patient can have several visits. Give each column a unique name. In the example dataset, `NA` marks a missing pulse measurement.

**2. Prepare your data dictionary**

Describe each dataset column in a separate row. Include these three required headings.

| Heading | What to enter |
| --- | --- |
| Variable Name | The matching dataset column name, such as `pulse` |
| Role | `identifier`, `feature` (or `predictor`), `outcome` or `other` |
| Variable Type | `continuous`, `categorical` or `date and time` |

For example, describe `pulse` as a `feature` of type `continuous`. Add **Units** such as `beats/min` or `unitless`. Where relevant, add **Categories or range**, **Date format** or **Available at prediction** to complete more checks. For lab tests, use permitted data limits in **Categories or range**. Results outside a clinical reference interval can still be valid.

The example dictionary also uses two optional columns. **Description** can identify a short name such as `Cr` by giving the full test name, such as `Serum creatinine`. **Approved codes** lists its allowed values, such as `no;yes` for `culture_positive`. You can leave the category list blank when the approved codes already define all categories.

For merged datasets, see [matching samples and documenting transformations](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/dictionary.md#merged-clinical-and-molecular-data).

**3. Read your results**

DAIMS runs 24 checks without changing or removing records. **Pass** means the screening rule was met. **Fail** means a rule flagged a finding or required documentation is missing. **N/A** means the check does not apply or screening was unavailable or incomplete. Findings explain why. Only passes and failures count towards the score.

**Check 22.** A missing measurement can itself help predict an outcome (informative missingness). DAIMS checks how the absence is recorded. List labels such as `not clinically indicated;patient declined;unknown` under **Missing reasons** and use the corresponding label in the dataset. A blank or `NA` alone does not explain an absence. Use only reasons supported by source records. You can download the Excel report or continue directly to the guide.

Select **Try the clinic example** to run the checklist on 3,000 simulated visits. Open **Download example files** to inspect the two CSV files.
""")
    st.caption("Upload only synthetic or approved de-identified data.")
    sample = SOURCE / "sample"
    example = st.toggle("Try the clinic example", help="Run the checklist on 3,000 simulated visits. No upload is needed.")
    files = {name: (sample / name).read_bytes() for name in ("clinic-data.csv", "clinic-dictionary.csv")}
    if example:
        scenario = st.radio("Clinic example", ["Original data", "Corrected data"], horizontal=True)
    else:
        scenario = "Original data"
    visits, definitions = [
        pd.read_csv(io.BytesIO(raw), dtype=str, keep_default_na=False) for raw in files.values()
    ]
    if scenario == "Original data":
        visits.loc[0, "age_years"] = "91"
        visits.loc[1, "culture_positive"] = "yess"
        definitions.loc[definitions["Variable Name"] == "temperature_c", "Units"] = ""
        if example:
            st.caption("An age exceeds its range, a temperature unit is missing and an outcome is misspelled. The reasons for 88 missing pulse readings are also absent.")
    else:
        missing = visits.index[visits.pulse == "NA"]
        visits.loc[missing[::2], "pulse"] = "not clinically indicated"
        visits.loc[missing[1::2], "pulse"] = "patient declined"
        definitions.loc[definitions["Variable Name"] == "pulse", "Missing reasons"] = "not clinically indicated;patient declined"
        if example:
            st.caption("This simulation distinguishes 44 pulse measurements deemed unnecessary from 44 declined by patients. Both reasons are defined in the dictionary.")
    files = {name: frame.to_csv(index=False).encode() for name, frame in zip(files, (visits, definitions))}
    if example:
        csv_file, dict_file = [io.BytesIO(raw) for raw in files.values()]
        csv_file.name, dict_file.name = files.keys()
    else:
        left, right = st.columns(2)
        csv_file = left.file_uploader("Upload dataset", type=["csv", "xlsx"])
        dict_file = right.file_uploader("Upload data dictionary", type=["csv", "xlsx"])
    selected = st.multiselect(
        "Screen names and places in free text (optional)",
        screen_options(),
        placeholder="Choose a model or languages",
        help="Without a model, check 24 reports N/A unless other identifier checks find a match. DAIMS downloads selected models once. Email and phone checks run independently."
             + (" GLiNER can screen Arabic, Hindi, Persian and other languages. The first download is 596 MB. Review possible matches."
                if SCREEN_NAMES["gliner"] in screen_options() else ""),
    )
    active = []
    for code, language in SCREEN_NAMES.items():
        if language in selected:
            try:
                if not available():
                    raise ImportError
                with st.spinner("Preparing GLiNER (596 MB on first use)…" if code == "gliner"
                                else f"Preparing {language} screening…"):
                    prepare_model(code)
                    entity_model(code)
                active.append(code)
            except (OSError, ValueError, RuntimeError, ImportError, BadZipFile, EOFError, HTTPException):
                st.warning(f"{language} screening is unavailable. Check 24 will still report any identifiers detected.")
    with st.expander("Download example files"):
        st.caption("Clinic visits for 3,000 simulated adults")
        for col, label, name in zip(
            st.columns(2),
            ["Dataset (.csv)", "Data dictionary (.csv)"],
            ["clinic-data.csv", "clinic-dictionary.csv"],
        ):
            col.download_button(
                label, files[name], name, "text/csv", on_click="ignore"
            )

    if csv_file is not None and dict_file is not None:
        try:
            data, dd = read_upload(csv_file), read_upload(dict_file)
            report = review_dataset(
                data,
                dd,
                entity_languages=active,
                missing_models=[name for code, name in SCREEN_NAMES.items() if name in selected and code not in active],
                _app_preview=True,
                original_text=csv_file.name.lower().endswith(".csv"),
            )
            scope = (
                hashlib.sha256(csv_file.getbuffer()).hexdigest()
                + hashlib.sha256(dict_file.getbuffer()).hexdigest()
                + str(selected)
                + Path(csv_file.name).suffix
                + Path(dict_file.name).suffix
            )
        except (ImportError, RuntimeError, HTTPException, ArithmeticError):
            st.error("A required screen could not run. No score was calculated. Retry or check the installation.")
        except (ValueError, BadZipFile, OSError) as exc:
            st.error(f"Check the dataset and dictionary files. {exc}")
        else:
            sheet_out = report.checklist
            comments = {}
            st.subheader("Checklist results")
            score_slot = st.empty()
            count_slot = st.empty()
            table_slot = st.empty()
            results = sheet_out["Mark if true"]
            score_slot.markdown(f"**{assessment_title(results)}**")
            count_slot.write(assessment_summary(results))
            table = results_table(report).rename(columns={"Notification": "Findings"})
            table.insert(
                3,
                "Recommended action",
                [action_for(n, results.at[n], sheet_out) for n in table.index],
            )
            st.caption("N/A means not applicable or screening incomplete. See Findings for the reason. Only Pass and Fail count towards the score.")
            table_slot.dataframe(
                table,
                hide_index=False,
                row_height=95,
                column_config={
                    "Checklist item": st.column_config.TextColumn(width="large"),
                    "Findings": st.column_config.TextColumn(width="medium"),
                    "Recommended action": st.column_config.TextColumn(width="medium"),
                },
            )
            with st.expander("Optional notes for the Excel report"):
                for n in range(1, 25):
                    comments[n] = st.text_input(f"Note for check {n}", key=f"{scope}-{n}-note").strip()
            summary = profile(data, dd)
            buffer = io.BytesIO()
            with pd.ExcelWriter(buffer, engine="xlsxwriter") as writer:
                export_review(writer, report, comments, summary)
            st.download_button(
                "Download checklist (.xlsx)",
                data=buffer.getvalue(),
                file_name=f"check_list_{Path(csv_file.name).stem}.xlsx",
                mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                type="secondary",
                on_click="ignore",
            )
            st.caption(
                "Before sharing the workbook, check your notes and the counts in hidden row 30."
            )
            with st.expander("Screening details and references"):
                st.write(safeguards(report))
                for n in range(1, 25):
                    if n >= 16:
                        st.text(f"{n} · {report.notes[n]}")
                    else:
                        st.text(f"{n} · {sheet_out.at[n, 'Item']}")
                    st.caption(RULES[n][1] + " " + RULES[n][2] + " [" + ", ".join(map(str, RULES[n][0])) + "]")
                for n, (ref, section, url) in REFERENCES.items():
                    st.markdown(f"{n}. [{ref}]({url}) {section}.")
                st.markdown(
                    "[DAIMS preprint](https://arxiv.org/abs/2501.14094) · [Software archive](https://doi.org/10.5281/zenodo.25212335)"
                )
            st.write(
                "Your checklist results are already in the guide. Continue to Step 2 "
                "to explore analysis options."
            )
            st.button("Continue to guide →", type="primary", on_click=open_guide)
with guide_tab:
    st.caption(
        "Save your plan before changing the checklist, as changes can reset the guide."
    )
    st.iframe(
        render_guide(
            sheet_out, summary, report.screens if sheet_out is not None else None, embedded=True
        ),
        height=960,
        alt="Data-centric ML/AI Guide",
    )
