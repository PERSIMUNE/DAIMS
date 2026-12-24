# DAIMS: Datasheets for AI and Medical Datasets  

<p align="center">
  <img src="https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMSlogo.svg" alt="DAIMS Logo" width="300">
</p>  

[![Software DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25213113-blue)](https://doi.org/10.5281/zenodo.25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml)

![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![DAIMS template downloads over 30 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPERSIMUNE%2FDAIMS%2Fdownload-metrics%2Fdaims-downloads.json&query=%24.badge&label=template%20downloads&color=3986bc)](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.0) [![Google Scholar citations: 11](https://img.shields.io/badge/Google%20Scholar%20citations-11-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

DAIMS checks 24 dataset requirements using your dataset and data dictionary. Use the local application for automatic screening and Excel export.

## Start DAIMS on your computer

Download the source ZIP for this version and **extract the entire folder** to a writable location. Open the file for your system.

| Computer | Start file |
| --- | --- |
| Windows 10 or 11 (x64) | Double-click **Start DAIMS.bat** |
| macOS (Intel or Apple silicon) | Double-click **Start DAIMS.command** |
| Linux (x64 or ARM64, glibc) | Run `sh "Start DAIMS.sh"` in the extracted folder |

The first start needs internet access and may take several minutes. DAIMS downloads a verified copy of uv, locates or downloads Python 3.11, and installs the screening packages and English name and place model in a private folder called `.daims-local`. No hosting account is needed. The launchers check the detectors before opening a local browser page. Keep the terminal open during use. Press Ctrl+C in that window to stop. Use the same start file next time.

If double-clicking is unavailable on macOS, run `sh "Start DAIMS.command"` in the extracted folder. If organisational policy blocks installation, ask your IT team to review the setup. The Unix launchers require curl, tar and a SHA-256 utility. Windows uses PowerShell. Use a fresh extracted folder for a new release.

Try **Download example files** first. Upload both CSVs, review the results and download the Excel checklist. Blank results indicate missing evidence. A negative identifier screen cannot guarantee anonymity.

## Python API

Install with `python -m pip install ".[screening]"` in the extracted folder.

Run the clinic example from the extracted folder.

```python
import pandas as pd
from daims import review_dataset
from daims_profile import profile
from daims_review import export_review

folder = "examples/synthetic-infection"
data, dictionary = [pd.read_csv(f"{folder}/clinic-{k}.csv", dtype=str, keep_default_na=False)
                    for k in ("data", "dictionary")]
report = review_dataset(data, dictionary, original_text=True)
print(report.checklist)
with pd.ExcelWriter("clinic.xlsx", engine="xlsxwriter") as writer:
    export_review(writer, report, profile=profile(data, dictionary))
```

The original `validate_dataset` API retains legacy results for reproducibility. Use `review_dataset` for current decisions and exports.

### Automatic screening and optional review

[Try all 24 checks](examples/all-checks/) on two versions of the same 100 synthetic visits. With enhanced screening the unreviewed example has 18 failures and six blank results. The reviewed example passes all 24 checks.

Install the screening packages with `python -m pip install ".[screening]"` from this checkout. The Streamlit requirements include these packages. The Python example below requires them explicitly. With the default `enhanced=None`, missing extras select the basic rules and report partial coverage. Use `enhanced=False` for the basic rules only.

The following revisions apply to the dashboard and review_dataset. They keep all 24 IDs and equal weights. For reproducible comparisons, record the software revision, detector coverage, supplied metadata and frequency setting. Rerun historical data before comparing scores.

* **3, 5 and 6.** The app reads UTF-8 data CSVs and flags replacement characters and unexpected controls. Confirm decoding against the source. Declare identifiers and outcomes by Role in any column order. Multiple keys and targets are accepted. Empty, absent or exactly copied predictor fields can trigger a flag. Transformed copies may escape detection. Check 2 uses the declared observation key or infers one from identifiers and the time index.
* **13.** The dashboard uses 5% of observed values within each categorical field. This is a screening heuristic. The Python API accepts a fraction (rare_threshold=0.05). Frequencies strictly below the threshold trigger a review flag. Counts exclude recognized missing tokens and declared missing reasons, ignoring case. The notification lists up to five flagged levels by count per field, without labels. When there is one categorical outcome with 2–10 levels, it also shows sorted outcome counts for each of those predictor levels. Review small counts before sharing. Investigate training-fold frequencies before pooling.
* **14.** Inspect up to ten continuous pairs with absolute Pearson correlation above 0.999 and any reported centred rank deficiency. The extra rank test uses 3–256 continuous predictors with more complete rows than predictors. It excludes outcomes and uses NumPy numerical rank. A diagnostic alone cannot determine whether to remove a variable.
* **15.** Three-IQR outer fences flag extreme observations, with counts, percentages and limits. Compare with declared bounds and check source records. Retain genuine extremes when appropriate. DAIMS never pools, drops or translates values automatically.

For checks 13–15, sparse levels, correlated predictors and extreme values are prompts to examine the data. A flag alone cannot establish an error. Verify how the observations were obtained and whether retention or adjustment is appropriate for the study. A documented decision can complete a blank result.

The Streamlit app uses the following optional Python workflow. Install from this checkout for these features. The published v1.0.2 software and Python preview predate assisted review.

```python
from daims_review import review_dataset
report = review_dataset(data, dictionary, original_text=True, enhanced=True)
print(report.screens)
print(report.checklist.loc[16:24, "Mark if true"])
print(report.notes[22])
```

Set `original_text=True` only for preserved source strings, as in the CSV example above. Excel imports and typed data require format review. These rules screen for possible issues. They never alter or exclude observations.

| Item | Evidence and limitations |
| --- | --- |
| 16 | Add **Date format** to the dictionary for each date column. Use fixed-width numeric dates such as `%Y-%m-%d` or `%d-%m-%Y %H:%M%z` (offset such as +0100). Values must round-trip exactly after trimming. Named zones and ambiguous formats need review. |
| 17 | Set **Decimal separator** to point or comma. Optionally add **Thousands separator** (point, comma or space) with a different explicit decimal mark. With no declaration, consistent unambiguous decimals such as 38,5 or 38.5 are accepted per field. For values like 1.234, DAIMS infers the decimal mark only when at least two distinct unambiguous fractional strings support the same convention in that field and all values fit it. This heuristic cannot detect every mixture of conventions. Declare separators when known. Use quotes around comma-containing values in comma-delimited CSV. Grouping uses blocks of three. Signs and exponents are supported. Dictionary bounds retain point notation. Unresolved conversions may prevent dependent checks from passing. |
| 18 | Use **Expected languages** for prose, e.g. en;da, and optionally **Expected scripts**, e.g. Latin;Greek. Language estimates use offline Lingua with a 50-letter minimum and relative distance 0.25. Script indicators use Unicode letter name prefixes, mapping CJK to Han. These indicators are approximate and cannot verify language, translation quality or coverage of every writing system. |
| 19 | Optionally provide **Approved codes** as a case-sensitive semicolon-separated list per variable. Check 12 reuses these codes exactly when the category list is blank. Check 19 still requires approved codes. Verify the source and version separately. No terminology service is queried. |
| 20 | Review possible unit suffix changes, case variants and missing units. Pint compares simple unit symbols and ratios against the declared units. It does not convert values or verify terminology. Confirm definitions across sites and periods separately. |
| 21 | Test finite numeric parsing and chronological order. Supply **Not before** with the preceding date field name. Check 11 assesses bounds and check 15 screens for extremes independently. |
| 22 | Counts of missing markers, selected English labels and optional semicolon-separated **Missing reasons** in the dictionary prompt investigation. The mechanism cannot be inferred from those counts. |
| 23 | Review repeated identifiers and potentially administrative or post-index predictors. Set **Available at prediction** to **no** for known late features. |
| 24 | Selected field names, local Microsoft Presidio recognizers for phone numbers (Denmark, US, UK and explicit international prefixes), payment cards, international bank account numbers and network addresses, email-validator with DNS lookups disabled and python-stdnum for Danish CPR numbers. Phone detection skips standalone decimal measurements in continuous fields without identifier roles or sensitive names. A misclassified telephone number using a decimal separator could be missed. Other identifier detectors still run. A format match does not establish identity. Values verified against a declared date format are skipped by the contact pattern. Date field names are still screened. Dates and combinations of fields can identify people. False positives and omissions are possible. |

Numeric IDs can resemble telephone numbers. DAIMS reports this overlap separately and requires confirmation of the source of the IDs.

Optional English free-text screening uses a locally installed, spaCy-compatible `en_core_web_sm` model. The local launchers install this model automatically. For a manual installation, install it in the approved environment with `python -m spacy download en_core_web_sm` before using data. The app uses the model automatically when it and the screening dependencies are available. In Python pass `english_entities=True`. The English name and place detector skips compact codes consisting of a single ASCII letter followed by digits. Structured identifier checks still run on these values. DAIMS never downloads a model during screening. This general English model can miss clinical names, non-English text and indirect identifiers. Screening is not de-identification.

See the [synthetic detector evaluation](evaluation/screening.md) for observed misses and false alarms.

The revised checklist has three results. **Pass** means the requirement is met for the assessed scope. **Fail** means evidence shows a violation. **Not applicable** means the requirement does not apply and is excluded from scoring. A blank cell indicates that a decision still needs evidence. See Findings for the reason. Missing software and insufficient observations are never grounds for a failure on their own.

Set **Row key** to **yes** for each field that identifies one observation. Without this declaration the app checks identifier fields together with the time index if supplied. Repeated person identifiers alone require confirmation of the observation unit. Declare predictor availability with **Available at prediction**. A one-to-one mapping between a predictor and a repeated outcome warrants investigation of their origin and timing. A negative screen cannot rule out leakage.

An entirely blank, unlisted field still triggers structural and missingness checks. It does not block checks of the declared variables. Unlisted fields containing data or missing-value tokens still require mapping.

Preserve original missing markers by using `pd.read_csv(path, dtype=str, keep_default_na=False)`. List field-specific reasons such as refused under **Missing reasons**. Retain the source file for verification. The analysis copy excludes those reasons from measurements. Check 8 tests consistency within each field. Check 22 asks whether missingness has been documented. Do not invent a reason to complete the checklist.

For a blank result, provide missing inputs and rerun the checklist or open **Supporting evidence and decisions**. Choose Pass or Fail and supply a note documenting the evidence. In Python use `daims_review.resolve(report, number, result, note)`. Notes alone cannot change a result. Export again after making a decision. Findings retain the original screening information. Use the same version of the guide to import the workbook.

The app reports coverage as decided checks out of applicable checks. Any blank result keeps the final percentage pending. Once all applicable checks have decisions, the score is 100 × Pass / (Pass + Fail). An empty denominator gives no score. The percentage summarises checklist compliance. It does not measure modelling performance, guarantee anonymity or establish clinical utility.

The revised workflow rejects empty input. It distinguishes absent field types from missing evidence. Item 14 compares continuous predictor pairs, with at least three paired observations and variation for each correlation. Item 15 needs at least two observed values per continuous variable. These are computational safeguards, not sample size criteria. The original interface retains earlier conventions except for rejecting empty input and withholding unsupported numeric range passes. For historical results use the archived release.

The data dictionary accepts **Time index** and **Event indicator** (one **yes** each) and **Outcome scale** (**count** on a continuous outcome when substantively appropriate). Use ISO dates and binary event coding (1 for event, 0 for censoring). Without an identifier, a time index assumes one series. Count compatibility requires finite nonnegative integers. The profile includes counts only and does not establish study design.


Check 18 is inapplicable without declared expectations or long passages. A script-only declaration for short text can be verified without a language model. Missing language declarations for prose, uncertain estimates or missing detector coverage require review. Short text alone cannot establish language. Check 22 flags missing markers and recognised reason labels without a matching dictionary reason. Check 23 treats repeated identifiers as information for grouping, without penalising the predictor check. Check 24 covers only the enabled detectors. A pass cannot authorise release of a dataset.

Use synthetic or approved de-identified data on a hosted server. Upload occurs before screening. For sensitive data use an authorised local environment. Existing notifications can contain original values. Review all sheets, field names, notes and small counts before sharing.

The **DAIMS Checklist** sheet combines all 24 results, findings, recommended actions, rationale, linked citations and reviewer comments. Column G groups each item’s references and links to the first source. Column H holds reviewer comments. Collapse columns E–F for a compact view. Excel notes on rationale cells give limitations. Notes on findings for checks 16–24 retain technical evidence. The score is a snapshot of the automatic results. Reviewer comments do not change it. A failure may indicate missing evidence, so read Findings before interpreting it.

The Excel download contains **DAIMS Checklist** and **References**. Hidden row 30 of the checklist contains the numeric aggregates used by the guide. Unhide the row to review the counts before sharing. Small counts can be sensitive. Keep the row intact for import. Re-export older reports with the current app. Use column H for reviewer comments.


Column order, non-ASCII text and non-English content alone do not trigger failures. Check local requirements before changing a valid dataset. The 5% frequency and absolute correlation above 0.999 are screening settings. The three-IQR outer fence has a published definition, but a flag alone does not justify deletion. Independently review leakage and disclosure risk regardless of the total. Check all sheets before sharing.

## Citation  

### Software

Zargari Marandi, R., Frahm, A. S., Gulay, A., & Milojevic, M. (2026). *DAIMS: Datasheets for AI and Medical Datasets* (v1.0.2) [Computer software]. Zenodo. [https://doi.org/10.5281/zenodo.25213113](https://doi.org/10.5281/zenodo.25213113)

The DOI identifies the [archived source release](https://zenodo.org/records/25213113). The Python package uses separate version numbers. To reproduce the archived checks, extract the ZIP, open its root directory, run `python -m pip install .` and then `python -m unittest discover -s tests -v`.

### Methods paper

```
@article{marandi2025daims,
  title={Datasheets for AI and medical datasets (DAIMS): a data validation and documentation framework before machine learning analysis in medical research},
  author={Ramtin Zargari Marandi and Anne Svane Frahm and Maja Milojevic},
  journal={arXiv preprint arXiv:2501.14094},
  year={2025},
  url={https://arxiv.org/abs/2501.14094}
}
```

You can find the preprint of our work on [arXiv](https://arxiv.org/abs/2501.14094).  

## Contributing  

We welcome contributions to improve DAIMS! Feel free to open issues, submit pull requests, or provide feedback on the GitHub repository.  

## License  

This project is licensed under the [MIT License](https://github.com/PERSIMUNE/DAIMS/blob/main/LICENSE).
