# DAIMS · Datasheets for AI and Medical Datasets

[![Zenodo DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25213113.svg)](https://zenodo.org/records/25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml) ![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![Google Scholar citations](https://img.shields.io/badge/Google%20Scholar-citations-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

<img align="right" src="DAIMSlogo.svg" alt="DAIMS" width="104">

DAIMS helps researchers check medical datasets and choose machine learning methods for a study.

## How to use DAIMS

**[Open DAIMS online](https://daims-app.streamlit.app/)** and select **Try the clinic example**. You can explore [3,000 simulated clinic visits](examples/synthetic-infection/) without installing software or uploading files.

1. **Dataset checklist** runs [24 data quality checks](guide/evidence.md), including checks for duplicate records, missing values and measurements outside expected ranges. You can download the findings as an Excel report.
2. **Data-centric ML/AI Guide** suggests methods, software and references for your research question. Select **Continue to guide** to use your checklist results, or open the guide directly.

### Using your own data

The checklist accepts two files in CSV or Excel (`.xlsx`) format.

- **[Dataset](examples/synthetic-infection/clinic-data.csv)** — one row per observation and one column per variable.
- **[Data dictionary](examples/synthetic-infection/clinic-dictionary.csv)** — one row per variable, with the headings `Variable Name`, `Role` and `Variable Type`. For example, `pulse` is a `feature` of type `continuous`.

For confidential data, run DAIMS in an approved local environment.

## Install DAIMS on your computer

### Easy installation

[Download the DAIMS ZIP](https://github.com/PERSIMUNE/DAIMS/archive/refs/heads/main.zip), extract it and open the start file for your system. The first launch automatically downloads and installs the required software. After setup, you can use the checklist and guide **offline** in your browser.

| System | Start DAIMS |
| --- | --- |
| Windows 10 or 11 (x64) | Double-click **Start DAIMS.bat** |
| macOS | Double-click **Start DAIMS.command** |
| Linux (x64 or ARM64, glibc) | Run `sh "Start DAIMS.sh"` in the extracted folder |

### Advanced installation with pip

To install the Python package in your own environment, run these commands from the extracted folder using Python 3.11.

```sh
python -m pip install ".[app]"
daims-app
```

[Local setup and Python API](evaluation/README.md#technical-reference)

## Examples and documentation

- [Clinic visits](examples/synthetic-infection/) and [ward occupancy](examples/synthetic-ward/) illustrate prediction and forecasting.
- [Datasheet template](DAIMS_DatasetName_DDMMYYYY.md) helps you document how your dataset was collected and prepared.
- [How the score works](evaluation/README.md) · [Scientific rationale and sources](guide/evidence.md)
- [Run the clinic example on Kaggle](https://www.kaggle.com/code/remyz5/daims-dataset-checks) · [Explore DAIMS on Hugging Face](https://huggingface.co/spaces/ramtinzm/DAIMS)

## DAIMS in research

See the [comparison with related tools](evaluation/comparison.md) and [publications citing DAIMS](evaluation/README.md#published-work-citing-daims).

Please cite the [methods preprint](https://arxiv.org/abs/2501.14094) and record the software version or commit you used. [Citation details](CITATION.cff) · [Archived release v1.0.2](https://doi.org/10.5281/zenodo.25213113)

## Contributors and licence

Ramtin Zargari Marandi, Arda Gulay, Anne Svane Frahm and Maja Milojevic. Contributions are welcome through [GitHub issues](https://github.com/PERSIMUNE/DAIMS/issues) and pull requests. [MIT licence](LICENSE)
