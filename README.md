# DAIMS · Datasheets for AI and Medical Datasets

[![Software DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25213113-blue)](https://doi.org/10.5281/zenodo.25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml) ![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![DAIMS template downloads over 30 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPERSIMUNE%2FDAIMS%2Fdownload-metrics%2Fdaims-downloads.json&query=%24.badge&label=template%20downloads&color=3986bc)](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.0) [![Google Scholar citations](https://img.shields.io/badge/Google%20Scholar-citations-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

<img align="right" src="DAIMSlogo.svg" alt="DAIMS" width="104">

DAIMS helps researchers check medical datasets and plan machine learning studies. Use the **Dataset checklist** to find potential data problems, then open the **Data-centric ML/AI Guide** to explore methods and software for your research question. You can also use the guide on its own.

**[Open DAIMS online](https://daims-app.streamlit.app/)** · [Download for local use](https://github.com/PERSIMUNE/DAIMS/archive/refs/heads/main.zip) · [Read the preprint](https://arxiv.org/abs/2501.14094)

## Start DAIMS

Open the online app and select **Try the clinic example**. No installation or upload is needed. The example uses 3,000 simulated visits. For confidential data, use an approved local environment.

<details>
<summary>Run DAIMS on your computer</summary>

Extract the entire ZIP into a folder where you can save files. Open the start file for your computer.

| System | How to start |
| --- | --- |
| Windows 10 or 11 (x64) | Double-click **Start DAIMS.bat** |
| macOS (Intel or Apple silicon) | Double-click **Start DAIMS.command** |
| Linux (x64 or ARM64, glibc) | Open a terminal in the folder and run `sh "Start DAIMS.sh"` |

The first start needs internet access and may take several minutes. DAIMS sets up Python, installs the screening tools and opens in your browser. The app runs on your computer. No hosting account or subscription is required.

Keep the terminal window open while you work. Press **Ctrl+C** there to stop DAIMS. Next time, open the same start file to reuse the installation.

</details>

## 1. Check your dataset

DAIMS runs 24 checks. In the example, 21 pass and two are not applicable. Check 22 awaits evidence because the reasons for 88 missing pulse readings were deliberately omitted.

Use only synthetic or approved de-identified data online. To use your own files, switch off the example and upload two CSV or Excel (.xlsx) files.

- **Dataset** — use one row per observation and one column per variable. Give each column a unique name.
- **Data dictionary** — describe each column in a separate row using the headings `Variable Name`, `Role` and `Variable Type`. See the [example dictionary](examples/synthetic-infection/clinic-dictionary.csv).

Review the findings and recommended actions. A blank result means more evidence is needed.

Choose **Download checklist (.xlsx)** to save your report. Review the workbook before sharing it. Automated screening cannot guarantee anonymity.

## 2. Explore analysis options

Select **Continue to guide** to carry your results into the guide. Choose your study objective and answer the follow-up questions. The guide suggests approaches, software and supporting references. These are examples, and other methods may also suit your study.

## Examples and documentation

- [Clinic visits](examples/synthetic-infection/) and [ward occupancy](examples/synthetic-ward/) illustrate prediction and forecasting.
- [Datasheet template](DAIMS_DatasetName_DDMMYYYY.md) helps you document how your dataset was collected and prepared.
- [How the score works](evaluation/README.md) · [Scientific rationale and sources](guide/evidence.md)
- [Kaggle notebook](community/kaggle/daims-dataset-checks.ipynb) · [Hugging Face example](community/huggingface/)

## DAIMS in research

See the [comparison with related tools](evaluation/comparison.md) and [publications citing DAIMS](evaluation/README.md#published-work-citing-daims).

Please cite the [methods preprint](https://arxiv.org/abs/2501.14094) and record the software version or commit you used. [Citation details](CITATION.cff) · [Archived release v1.0.2](https://doi.org/10.5281/zenodo.25213113)

## Contributors and licence

Ramtin Zargari Marandi, Arda Gulay, Anne Svane Frahm and Maja Milojevic. Contributions are welcome through [GitHub issues](https://github.com/PERSIMUNE/DAIMS/issues) and pull requests. [MIT licence](LICENSE)
