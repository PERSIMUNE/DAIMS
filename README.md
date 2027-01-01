<img align="right" src="https://raw.githubusercontent.com/PERSIMUNE/DAIMS/main/DAIMSlogo.svg" alt="DAIMS" width="128">

# DAIMS · Datasheets for AI and Medical Datasets

[![Zenodo DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25732981.svg)](https://zenodo.org/records/25732981) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml) ![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![Google Scholar citations](https://img.shields.io/badge/Google%20Scholar-citations-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

DAIMS helps researchers document health datasets, check data quality and explore machine learning methods for their research question.

## Quick start

**[Open DAIMS online](https://daims-app.streamlit.app/)** and select **Try the clinic example**. No installation or upload is needed.

Compare **Original data** and **Corrected data** for [3,000 simulated clinic visits](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-infection/). Correcting four issues raises the [checklist score](https://github.com/PERSIMUNE/DAIMS/blob/main/evaluation/README.md) from 66.7% (12/18) to 100% (18/18).

### Use the components together or separately

- **Datasheet** — document how you collected and prepared the data in [Word](DAIMS_DatasetName_DDMMYYYY.docx) or [Markdown](DAIMS_DatasetName_DDMMYYYY.md).
- **Checklist** — run [24 automated checks](https://github.com/PERSIMUNE/DAIMS/blob/main/guide/evidence.md) and download the Excel report.
- **Data-centric ML/AI Guide** — explore relevant methods, software and references. Select **Continue to guide** to include your checklist results.

### Using your own data

For the checklist, upload two CSV or Excel (`.xlsx`) files.

- **[Dataset](https://github.com/PERSIMUNE/DAIMS/blob/main/examples/synthetic-infection/clinic-data.csv)** — one row per observation and one column per variable.
- **[Data dictionary](https://github.com/PERSIMUNE/DAIMS/blob/main/examples/synthetic-infection/clinic-dictionary.csv)** — one row per variable, with the headings `Variable Name`, `Role` and `Variable Type`. For example, `pulse` is a `feature` of type `continuous`.

For confidential data, use an approved local installation.

## Installation

- **[Easy installation](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/installation.md#easy-installation)** — [download the ZIP](https://github.com/PERSIMUNE/DAIMS/archive/refs/heads/main.zip), extract it and open the start file for your system. After setup, DAIMS works offline.
- **[Installation using pip](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/installation.md#installation-using-pip)** — with Python 3.11 or later, install [daims-validation](https://pypi.org/project/daims-validation/) and launch the app locally.

```sh
python -m pip install --upgrade "daims-validation==0.2.0a7"
daims-app
```

## Examples and documentation

- [Clinic visits](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-infection/) and [ward occupancy](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-ward/) illustrate prediction and forecasting.
- [Data dictionary fields](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/dictionary.md) · [Python API](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/python.md) · [Reproduce the results](https://github.com/PERSIMUNE/DAIMS/blob/main/evaluation/reproducibility.md)
- [How the score works](https://github.com/PERSIMUNE/DAIMS/blob/main/evaluation/README.md) · [Scientific rationale and sources](https://github.com/PERSIMUNE/DAIMS/blob/main/guide/evidence.md)

## DAIMS in research

See the [comparison with related tools](https://github.com/PERSIMUNE/DAIMS/blob/main/evaluation/comparison.md) and [publications citing DAIMS](https://github.com/PERSIMUNE/DAIMS/blob/main/docs/publications.md).

Please cite the [methods preprint](https://arxiv.org/abs/2501.14094) and record the software version or commit you used. [Citation details](https://github.com/PERSIMUNE/DAIMS/blob/main/CITATION.cff) · [DAIMS v1.4.0](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.4.0)

## Contributors and licence

Ramtin Zargari Marandi, Arda Gulay, Anne Svane Frahm and Maja Milojevic. Contributions are welcome through [GitHub issues](https://github.com/PERSIMUNE/DAIMS/issues) and pull requests. [MIT licence](LICENSE)
