# -*- coding: utf-8 -*-
"""
Written by Anne Svane Frahm, annesfrahm@gmail.com, CHIP Persimune, 2025.
"""

import streamlit as st
from importlib.util import find_spec
from study_guide import render_guide
import pandas as pd
import hashlib
import io

from daims import NA_VALUES
from daims_profile import profile
from daims_review import review_dataset, export_review, STATUSES

#for downloading excel sheet
buffer = io.BytesIO()

#place holders for data and data dictionary(dd) uploads
data = None
dd = None

#flags checking if import has been succesfull
flag_data = 0
flag_dd = 0

st.set_page_config(page_title="DAIMS", layout="wide")

col1, mid, col2 = st.columns([5,1,10])
with col1:
    st.image('DAIMSlogo.svg', width=200)
with col2:
    st.title("DAIMS - Datasheets for AI and Medical Datasets")

checklist_tab, guide_tab = st.tabs(["Dataset checklist", "Clinical machine learning guide"])
summary = None
sheet_out = None

with checklist_tab:
    url_git = "https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMS_DatasetName_DDMMYYYY.md"
    st.write("For instructions of use please view [Datasheets for AI and medical datasets (DAIMS)](%s)" % url_git)

    url_paper = "https://arxiv.org/abs/2501.14094"
    st.write("[Read here on how to format your data dictionary and apply the checklist](%s)" % url_paper)

    st.markdown("[Try a sample dataset](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-clinic)")

    st.warning("Use synthetic or approved de-identified data here. Files reach the server before screening. For sensitive data, run DAIMS locally in an authorised environment.")
    with st.expander("What the automatic screens cover"):
        st.write("Use CSV to preserve original text. For dates, add a Date format column to the dictionary, e.g. %Y-%m-%d or %Y-%m-%d %H:%M%z. For an end date, optionally enter the start column name under Not before.")
        st.write("Lingua screens longer text. Local recognizers check selected identifiers. Names and places need an installed English model. No negative result certifies anonymity.")
        st.write("Approved codes accepts a semicolon-separated list per variable. Verify the terminology and version yourself. Excel cell display formats require review.")
    enable_names = st.checkbox("Screen English names and places locally", value=False, help="Requires the locally installed en_core_web_sm model.") if find_spec("en_core_web_sm") and find_spec("presidio_analyzer") else False
    #upload widgets for data and dd
    st.subheader("Upload your Data file:")
    csv_file = st.file_uploader("Choose a .csv or .xlsx data file")
    st.subheader("Upload your Data Dictionary file:")
    dict_file = st.file_uploader("Choose a .csv or .xlsx data dictionary file")

    #import data file
    if csv_file is not None:
        #check file format and import accordingly
        if csv_file.name.split(".")[-1].lower() == "csv":
            data = pd.read_csv(csv_file, keep_default_na= False, na_values = NA_VALUES, dtype=str)
            st.subheader("Here's the data:")
            st.write(data)
            flag_data = 1
        elif csv_file.name.split(".")[-1].lower() == "xlsx":
            data = pd.read_excel(csv_file, keep_default_na= False, na_values = NA_VALUES, dtype=str)
            st.subheader("Here's the data:")
            st.write(data)
            flag_data = 1
        else:
            st.subheader("Data file format not recognised")
            flag_data = 0

    #import data dictionary file and check that it follows conditions
    if dict_file is not None:
        #check file format and import accordingly
        if dict_file.name.split(".")[-1].lower() == "csv":
            dd = pd.read_csv(dict_file, dtype=str, keep_default_na=False)
            st.subheader("Here's the data dictionary:")
            st.write(dd)
            flag_dd = 2
        elif dict_file.name.split(".")[-1].lower() == "xlsx":
            dd = pd.read_excel(dict_file, dtype=str, keep_default_na=False)
            st.subheader("Here's the data dictionary:")
            st.write(dd)
            flag_dd = 2
        else:
            st.subheader("Data dictionary file format not recognised")
            flag_dd = 0

    # Run the same validation used by notebooks.
    st.subheader("Performing tests:")
    if flag_data == 1 and flag_dd == 2:
        try:
            report = review_dataset(data, dd, english_entities=enable_names, original_text=csv_file.name.lower().endswith(".csv"))
            scope = hashlib.sha256(csv_file.getbuffer()).hexdigest() + hashlib.sha256(dict_file.getbuffer()).hexdigest() + str(enable_names)
            comments = {}
        except ValueError as error:
            st.error(str(error))
            flag_dd = 0
        else:
            flag_dd = 1
            sheet_out = report.checklist
            automated = sheet_out.index <= 15

            for number, row in sheet_out.loc[automated].iterrows():
                passed = row["Mark if true"] == "Pass"
                status = ":green[Yes]" if passed else ":red[NO]"
                st.write(f'{number}) {row["Item"]}: {status}')
                notification = row["Notification"]
                if notification:
                    st.write(f":red[{notification}]")
                if number in report.notes:
                    st.caption(f"NB: {report.notes[number]}")

            st.subheader("Automatic screening · checks 16–24")
            st.caption("Flagged means a rule found a possible issue. No flag detected applies only to the rule shown. Not assessed means the required information was unavailable. Partial coverage means some inputs could not be checked.")
            st.dataframe(report.screens.join(sheet_out["Mark if true"].rename("Initial decision")), hide_index=False)
            st.caption("A flag fails the screening rule. Incomplete evidence without a flag gives Unknown. You can revise a decision below with a reason.")
            for n in range(16, 25):
                auto = sheet_out.at[n, "Automatically checked"] == "Yes"
                status = sheet_out.at[n, "Mark if true"]
                with st.expander(f"{n} · {report.screens.at[n, 'Screen result']} · Evidence and optional review"):
                    st.write(sheet_out.at[n, "Item"])
                    if auto:
                        st.write(f"Automatic decision · {status}")
                    st.text(report.notes[n])
                    key = f"{scope}-{n}"
                    options = ["Pass", "Fail", "Unknown", "Not applicable"]
                    choice = st.selectbox(f"Decision for check {n}", options, index=options.index(status), key=key)
                    comment = st.text_input(f"Reason or notes for check {n}", key=key+"-note").strip()
                    if choice != status and not comment:
                        st.warning("Add a reason to change this decision. The original result is retained.")
                    elif choice != status:
                        sheet_out.at[n, "Mark if true"] = choice
                        sheet_out.at[n, "Automatically checked"] = "No"
                        sheet_out.at[n, "Notification"] = comment
                    comments[n] = comment
    else:
        st.write("Upload data and data dictionary to begin.")

    #scoring
    st.subheader("Checklist Scoring")
    if flag_data == 1 and flag_dd == 1:
        results = sheet_out["Mark if true"]
        st.write(" · ".join(f"{status} {int((results == status).sum())}" for status in STATUSES))
        st.write(f"Checklist items passed · {int((results == 'Pass').sum())}/24")
        st.caption("Only Pass adds a point. The denominator includes unresolved and inapplicable items. Automatic decisions can change the initial count compared with earlier versions. This count does not measure model suitability.")
    else:
        st.write("Upload data and data dictionary to begin.")

    #download check sheet
    st.subheader("Download Checklist (.xlsx)")
    if flag_data == 1 and flag_dd == 1:
        st.caption("Results separates automatic screens from scored decisions. Review explains each screen. Hidden Sheet1 contains the original import codes. Check every sheet before sharing.")
        summary = profile(data, dd)
        include = st.checkbox("Include an aggregate dataset profile in the Excel file")
        if include:
            st.caption("Includes counts of observations, identifiers, missing values and outcome groups. Small counts can be sensitive.")
        options = {"strings_to_formulas": False, "strings_to_urls": False}
        with pd.ExcelWriter(buffer, engine="xlsxwriter", engine_kwargs={"options": options}) as writer:
            export_review(writer, report, comments, summary if include else None)

        buffer.seek(0)
        output_name = "check_list_" + ".".join(csv_file.name.split(".")[:-1]) + ".xlsx"
        st.download_button(
            label="Download",
            data=buffer,
            file_name=output_name,
            mime="application/vnd.ms-excel"
        )

    else:
        st.subheader("Upload data and data dictionary to begin.")

    if sheet_out is not None:
        st.info("Open Clinical machine learning guide above to use these results directly. The guide receives checklist decisions and aggregate counts. No Excel upload is needed.")

with guide_tab:
    st.caption("Save your plan before changing the checklist, as changes can reset the guide.")
    st.iframe(render_guide(sheet_out, summary, report.screens if sheet_out is not None else None), height=960, alt="Clinical machine learning guide")

citation = "@article{marandi2025daims,\n" \
+ "\t title={Datasheets for AI and medical datasets (DAIMS): a data validation and documentation framework before machine learning analysis in medical research}, \n" \
+ "\t author={Ramtin Zargari Marandi and Anne Svane Frahm and Maja Milojevic}, \n" \
+ "\t journal={arXiv preprint arXiv:2501.14094},\n" \
+ "\t year={2025}, \n" \
+ "\t url={https://arxiv.org/abs/2501.14094} \n" \
+ "}\n"

st.markdown("**Software archive** · Zargari Marandi R, Frahm AS, Gulay A, Milojevic M. [DAIMS v1.0.2 (Zenodo)](https://doi.org/10.5281/zenodo.25213113)")
st.write("Methods preprint")
st.text(citation)
