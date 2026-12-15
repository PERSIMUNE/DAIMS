# -*- coding: utf-8 -*-
"""
Written by Anne Svane Frahm, annesfrahm@gmail.com, CHIP Persimune, 2025.
"""

import streamlit as st
import pandas as pd
import numpy as np
import io

from daims import NA_VALUES, validate_dataset

#for downloading excel sheet
buffer = io.BytesIO()

#place holders for data and data dictionary(dd) uploads
data = None
dd = None

#flags checking if import has been succesfull
flag_data = 0
flag_dd = 0

def man_check(n, txt):
    #function for setting up each manual check in the app
    #input:
    #n = (int) check number
    #text = (str) check text
    #Output:
    #sheet_row = (np.array) Line formatted for output dataframe

    #set up line for output sheet
    sheet_row = np.full(4, "", dtype= 'object')
    sheet_row[2] = txt
    st.write(f"{n}) {sheet_row[2]}")

    col1, col2 = st.columns(2)
    with col1:
        check = st.radio(label = "Mark if true", options = ["Pass", "Fail", "Unknown"], index = 2, key = "radio"+str(n))
    with col2:
        comment = st.text_area(label = "Comment (if not done):", key = "text"+str(n))

    #add row to output sheet
    sheet_row[0] = check
    sheet_row[1] = "No"
    sheet_row[3] = comment
    return(sheet_row)


#start of app interface

col1, mid, col2 = st.columns([5,1,10])
with col1:
    st.image('DAIMSlogo.svg', width=200)
with col2:
    st.title("DAIMS - Datasheets for AI and Medical Datasets") 

url_git = "https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMS_DatasetName_DDMMYYYY.md"
st.write("For instructions of use please view [Datasheets for AI and medical datasets (DAIMS)](%s)" % url_git) 

url_paper = "https://arxiv.org/abs/2501.14094"
st.write("[Read here on how to format your data dictionary and apply the checklist](%s)" % url_paper) 

st.markdown("[Try a sample dataset](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-clinic)")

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
        dd = pd.read_csv(dict_file)
        st.subheader("Here's the data dictionary:")
        st.write(dd)
        flag_dd = 2
    elif dict_file.name.split(".")[-1].lower() == "xlsx":
        dd = pd.read_excel(dict_file)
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
        report = validate_dataset(data, dd)
    except ValueError as error:
        st.error(str(error))
        flag_dd = 0
    else:
        flag_dd = 1
        sheet_out = report.checklist
        automated = sheet_out["Automatically checked"] == "Yes"

        for number, row in sheet_out.loc[automated].iterrows():
            passed = row["Mark if true"] == "Pass"
            status = ":green[Yes]" if passed else ":red[NO]"
            st.write(f'{number}) {row["Item"]}: {status}')
            notification = row["Notification"]
            if notification:
                st.write(f":red[{notification}]")
            if number in report.notes:
                st.caption(f"NB: {report.notes[number]}")

        st.subheader("Manual checks:")
        for number, row in sheet_out.loc[~automated].iterrows():
            sheet_out.loc[number] = man_check(number, row["Item"])
else:
    st.write("Upload data and data dictionary to begin.")

#scoring
st.subheader("Checklist Scoring")
if flag_data == 1 and flag_dd == 1:
    score_butt = st.button("Calculate score")
    if score_butt:
        score = (sheet_out["Mark if true"] == "Pass").sum()
        score_per = round(score*100/len(sheet_out), 2)
        st.write(f"Your Completeness Score is {score}/{len(sheet_out)} or {score_per}%")
else:
    st.write("Upload data and data dictionary to begin.")

#download check sheet
st.subheader("Download Checklist (.xlsx)")
if flag_data == 1 and flag_dd == 1:
    with pd.ExcelWriter(buffer, engine='xlsxwriter') as writer:
        sheet_out.to_excel(writer)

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
