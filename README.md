# DAIMS · Datasheets for AI and Medical Datasets

<img align="right" src="DAIMSlogo.svg" alt="DAIMS" width="104">

DAIMS helps researchers check medical datasets and plan machine learning studies. Use the **Dataset checklist** to find potential data problems, then open the **Data-centric ML/AI Guide** to explore methods and software for your research question. You can also use the guide on its own.

**[Download DAIMS (.zip)](https://github.com/PERSIMUNE/DAIMS/archive/refs/heads/main.zip)** · [Read the preprint](https://arxiv.org/abs/2501.14094)

## Start DAIMS

Extract the entire ZIP into a folder where you can save files. Open the start file for your computer.

| System | How to start |
| --- | --- |
| Windows 10 or 11 (x64) | Double-click **Start DAIMS.bat** |
| macOS (Intel or Apple silicon) | Double-click **Start DAIMS.command** |
| Linux (x64 or ARM64, glibc) | Open a terminal in the folder and run `sh "Start DAIMS.sh"` |

The first start needs internet access and may take several minutes. DAIMS sets up Python, installs the screening tools and opens in your browser. The app runs on your computer. No hosting account or subscription is required.

Keep the terminal window open while you work. Press **Ctrl+C** there to stop DAIMS. Next time, open the same start file to reuse the installation.

## 1. Check your dataset

**Trying DAIMS for the first time?** Open **Download example files** in the app. Download both files, then upload each to its matching field. The 24 checks start automatically.

For your own study, prepare two CSV or Excel (.xlsx) files.

- **Dataset** — use one row per observation and one column per variable. Give each column a unique name.
- **Data dictionary** — describe each column in a separate row using the headings `Variable Name`, `Role` and `Variable Type`. See the [example dictionary](examples/synthetic-infection/clinic-dictionary.csv).

Review the findings and recommended actions. A blank result means more evidence is needed. For example, the clinic dataset marks 88 pulse readings as missing but gives no reason. Check 22 stays blank until you document why those readings are missing.

Choose **Download checklist (.xlsx)** to save your report. Review the workbook before sharing it. Automated screening cannot guarantee anonymity.

## 2. Explore analysis options

Select **Continue to guide** to carry your results into the guide. Choose your study objective and answer the follow-up questions. The guide suggests approaches, software and supporting references. These are examples, and other methods may also suit your study.

## Examples and documentation

- [Clinic visits](examples/synthetic-infection/) and [ward occupancy](examples/synthetic-ward/) illustrate prediction and forecasting.
- [Datasheet template](DAIMS_DatasetName_DDMMYYYY.md) helps you document how your dataset was collected and prepared.
- [Technical reference](evaluation/README.md) covers the Python API, screening rules, scoring and reproducibility.
- [Evidence map](guide/evidence.md) links study decisions and checklist items to their sources.

## DAIMS in research

See the [comparison with related tools](evaluation/comparison.md) and [publications citing DAIMS](evaluation/README.md#published-work-citing-daims).

Please cite the [methods preprint](https://arxiv.org/abs/2501.14094) and record the software version or commit you used. [Citation details](CITATION.cff) · [Archived release v1.0.2](https://doi.org/10.5281/zenodo.25213113)

## Contributors and licence

Ramtin Zargari Marandi, Anne Svane Frahm, Arda Gulay and Maja Milojevic. Contributions are welcome through [GitHub issues](https://github.com/PERSIMUNE/DAIMS/issues) and pull requests. [MIT licence](LICENSE)
