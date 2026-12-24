# DAIMS: Datasheets for AI and Medical Datasets  

<p align="center">
  <img src="https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMSlogo.svg" alt="DAIMS Logo" width="300">
</p>  

[![Software DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25213113-blue)](https://doi.org/10.5281/zenodo.25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml)

![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![DAIMS template downloads over 30 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPERSIMUNE%2FDAIMS%2Fdownload-metrics%2Fdaims-downloads.json&query=%24.badge&label=template%20downloads&color=3986bc)](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.0) [![Google Scholar citations: 11](https://img.shields.io/badge/Google%20Scholar%20citations-11-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

**DAIMS (Datasheets for AI and Medical Datasets)** supports clinical machine learning research through two components in this checkout.

1. **Dataset checklist.** Screen 24 requirements using a dataset and data dictionary. Review individual findings and document the data using the supplied templates.
2. **Data-centric ML/AI Guide.** Select a research objective and study characteristics to explore candidate approaches, validation designs and relevant software. The embedded aggregate data highlight plausible analyses. The guide can also be used independently.

The workflow builds on *Datasheets for Datasets*. The original `validate_dataset` interface automates the first 15 items. Use `review_dataset` for the revised workflow. The archived release and hosted installations may differ from this branch.

[Current comparison and Kaggle test](evaluation/comparison.md) · [Historical evaluation on five public datasets](evaluation/README.md) · [Checklist challenges and resource measurements](evaluation/extension.md)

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

Select **Continue to guide** to use the results without uploading the workbook again.

## Choose how to start

| What you want to do | Where to start |
| --- | --- |
| Check and document a sample dataset | [3,000 simulated clinic visits](examples/synthetic-infection/) or [12-row checklist walkthrough](examples/synthetic-clinic/) |
| See the earlier demonstration | [DAIMS notebook on Kaggle](https://www.kaggle.com/code/remyz5/daims-dataset-checks) |
| View the hosted release | [Open the DAIMS app](https://daims-app.streamlit.app/) |
| Document your dataset | [DAIMS datasheet template](https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMS_DatasetName_DDMMYYYY.md) |
| Download the versioned templates | [DAIMS v1.0.0 templates ZIP](https://github.com/PERSIMUNE/DAIMS/releases/download/v1.0.0/DAIMS-templates.zip) |
| Read the original checklist and flowchart | [DAIMS methods paper](https://arxiv.org/abs/2501.14094) |

## Run the checks in Python

This source preview (0.2.0a3) uses the revised 24 checks. From the extracted source folder, use Python 3.11 and run the following commands.

```sh
python -m pip install ".[app]"
daims-app
```

For Python and standalone HTML only, omit `[app]`. Install `[screening]` for enhanced detectors without Streamlit. The English name and place model is optional and separate. To generate a standalone guide, run `daims-guide guide.html`. Use a new filename.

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

Import the resulting workbook into the standalone guide. The original `validate_dataset` API retains legacy results for reproducibility. Use `review_dataset` for current decisions and exports.

### Data-centric ML/AI Guide

Run `python -m pip install -r requirements.txt` and `streamlit run app.py` from this checkout. Open **Data-centric ML/AI Guide** to start with a research question, try a simulated or public example or import an Excel report. If the checklist is active, the guide receives the 24 decisions and aggregate profile directly. You can remove or reconnect the checklist. Save the plan before changing inputs.

The guide is bundled with this Python preview. Its scope is clinical artificial intelligence and machine learning, including statistical benchmarks and selected causal designs. It does not cover general hypothesis testing, trial planning, generative model development or deployment.

The nine objectives organise common clinical research tasks. Their boundaries can overlap. Use a separate plan for each primary output.

The guide uses explicit rules to suggest preparation steps, candidate methods, software and validation strategies. Confirm the unit of analysis, intended use and outcome. For example, repeated identifiers can reflect separate visits or duplicated observations. The repeated clinic example contains both and deliberately places the outcome before the predictors. Check the source before deciding how to split patients. The checklist total does not determine the suggested model.

The guide receives no individual records or reviewer comments through the direct connection. Imported Excel workbooks are parsed in the browser. The Streamlit checklist itself processes uploads on its server. The guide does not train models, contact AI services or establish clinical suitability. Its recommendations require independent methodological review. The examples and automated tests evaluate software behaviour.

The guide confirms which report is connected. The workbook holds the score and detailed results. Relevant item numbers appear in validation and preparation advice. Confirm the outcome timing, sampling, unit of analysis and validation setting.

**Sample size.** The workbook records rows, distinct identifiers and observed class counts when available. The 24 checks do not establish whether the sample is adequate. For binary prediction, assess independent participants, outcome frequency, candidate predictor parameters and anticipated model performance ([Riley et al.](https://doi.org/10.1136/bmj.m441)). A highlighted branch indicates a possible analysis only.

With a dataset profile, the guide and flowchart mark possible starting points. Try **Clinic visits** and open the flowchart. The matching questions and branches for outcome prediction and exploratory analysis are highlighted in light green. Selecting prediction can prefill an editable binary outcome when a single categorical outcome has two observed levels with at least two records each. This only rules out singleton classes. It does not confirm the intended outcome definition or adequate sample size. Multiple categories leave their order open. Forecast highlighting requires a varying numeric series observed at three or more distinct times within a unit, with usable timestamps and no unresolved ties. This display rule does not establish sufficient history for forecasting. Count highlighting requires declared counts with nonnegative integer values. Survival highlighting requires varying nonnegative follow-up durations and a separate event indicator with at least one observed event. The profile does not establish an intervention, anomaly definition or image annotations. All nine objectives remain selectable. Without a profile the flowchart stays unmarked.

**Analysis options** summarises candidate models or methods and the essential design considerations for the chosen task. The same recommendations appear in both exports. Grouped validation requires a confirmed grouping unit. A category represented by one row cannot appear in both parts of a disjoint split. DAIMS pauses that classification plan for review. These rules support planning and do not assess clinical performance or fairness.

Analysis options identify baseline models where appropriate. The eleven examples cover all nine objectives. Under **Examples with DAIMS Checklist**, select **[Clinic visits](examples/synthetic-infection)** for binary prediction in 3,000 simulated adults, **Hospital readmissions** for repeated encounters or **Weekly influenza detections** for forecasting Danish surveillance counts. Each example combines the 24 checklist results and aggregate profile from an exported report with editable study assumptions. The guide stores no individual records. [Reproduce the two reports and review the study assumptions](evaluation/extension.md#public-examples-in-the-guide).

Under **Other study examples**, **Mortality risk in different hospitals** demonstrates external validation at hospitals excluded from model development. Imported reports and these examples use the same rules. Check 8 flags missing-value coding. Imputation tools appear only for eligible tabular prediction plans with missing predictor values in the linked dataset profile. Checklist-only reports provide no counts. Expand **Relevant software tools** for tools or select a superscript to jump to the numbered entry under **Relevant references**.

Choose one primary objective and endpoint per plan. When prompted, choose one primary validation setting and assess other intended settings separately. The guide lists selected packages for each task. Filters show the available implementations in Python and R.

Select **Study design flowchart** and choose one of nine objectives. Select a task to open the next relevant question directly. Descriptive analyses cover distributions, missing data and relationships between variables without requiring a model. Use outcome prediction for a label per image or document. Choose image localisation for masks, bounding boxes or landmarks. Choose text extraction for entities, their relationships or their attributes. Choose model interpretation to explain a prediction, assess feature importance, inspect prediction curves or examine an image attribution map. Choose model evaluation for a fixed prediction rule and distinguish internal holdout testing from external validation. Prediction plans are ready before a data type is selected. Expand **Tailor the plan to your data** to add preparation guidance and software for seven predictor types. Single-omics covers one layer, including metagenomics. Multi-omics combines molecular layers. Choose multimodal for clinical predictors combined with omics or other distinct data types. Select the same type again to return to the core plan. Causal ML guidance covers baseline treatment comparisons in observational studies and randomised trials. The plan includes guidance on outcome verification, annotation requirements and handling missing data sources when relevant. For forecasting, record the number of target time series separately from their observation intervals. One target time series can have many predictors. You can start before splitting the data into training and evaluation sets. **Open guide** keeps existing answers. Selecting a branch starts a new plan and retains any imported report. The worked examples include blood culture positivity and chart review for possible rare disease. An unusual observation warrants investigation and does not establish a diagnosis.

The [evidence map](guide/evidence.md) links questions, checklist findings and suggested tools to the literature. Select a superscript number after any question to read its references. **Back to question** returns to the same field. Software entries link to project pages. Where verified, a separate citation identifies a method, software paper or published use. The [comparative evaluation](evaluation/comparison.md) describes the software checks, their limits and a proposed independent assessment.

Run `python study_guide.py` to build `DAIMS-guide.html` and `DAIMS-map.html`. Both files work offline and differ only in which view opens first. See the [reading guide](guide/references.md) for the search scope and source selection criteria. Run `python check_guide.py` with the app dependencies and Node.js 22 or later to compare the live guide and Excel imports against synthetic examples.

### Automatic screening and optional review

[Try all 24 checks](examples/all-checks/) on two versions of the same 100 synthetic visits. With enhanced screening the unreviewed example has 18 failures and six blank results. The reviewed example passes all 24 checks.

Install the screening packages with `python -m pip install ".[screening]"` from this checkout. The Streamlit requirements include these packages. The Python example below requires them explicitly. With the default `enhanced=None`, missing extras select the basic rules and report partial coverage. Use `enhanced=False` for the basic rules only.

The following revisions apply to the dashboard and review_dataset. They keep all 24 IDs and equal weights. For reproducible comparisons, record the software revision, detector coverage, supplied metadata and frequency setting. Rerun historical data before comparing scores.

* **3, 5 and 6.** The app reads UTF-8 data CSVs and flags replacement characters and unexpected controls. Confirm decoding against the source. Declare identifiers and outcomes by Role in any column order. Multiple keys and targets are accepted. Empty, absent or exactly copied predictor fields can trigger a flag. Transformed copies may escape detection. Check 2 uses the declared observation key or infers one from identifiers and the time index. The guide only infers a target or grouping key when it is unique.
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

## DAIMS in research

**[Cited by 11 works on Google Scholar](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en)** · As of 3 November 2026.

DAIMS is cited across medical research, dataset documentation, pharmaceutical data quality, scientific software, and responsible AI. All 11 citing works are listed below, grouped by research area.

| Research area | Citing publication |
| --- | --- |
| Cancer research | [Machine learning and deep learning in glioblastoma: systematic review and meta-analysis](https://doi.org/10.1007/s12672-025-03303-7) |
| Cancer research | [Testicular cancer relapse prediction](https://doi.org/10.1111/andr.70195) |
| Gynecologic diagnostics | [Optical coherence tomography and AI in gynecologic diagnostics](https://www.authorea.com/doi/full/10.22541/au.176790712.29291970) |
| Clinical data preparation | [From medical records to AI-ready datasets: a practical guide](https://www.mdpi.com/2077-0383/15/16/6297) |
| Healthcare AI | [Responsible foundation models for healthcare](https://doi.org/10.1201/9781003737810-7) |
| Pharmaceutical data quality | [Evaluating data fitness for AI: the PAIR framework](https://sarcouncil.com/2025/07/evaluating-data-fitness-for-ai-in-pharmaceutical-applications-the-pair-framework) |
| Dataset documentation | [From reflection to repair: a scoping review of dataset documentation tools](https://doi.org/10.1145/3772318.3791344) |
| Scientific software and physics | [Scientific software development in the AI era: reproducibility, MLOps, and soft matter physics](https://doi.org/10.3389/fphy.2025.1711356) |
| Responsible AI and risk management | [Open problems in frontier AI risk management](https://arxiv.org/abs/2604.25982) |
| Responsible AI and risk management | [Engineering trustworthy AI: the VERITAS framework](https://ieeexplore.ieee.org/abstract/document/11662190/) |
| Document processing and automation | [Automated data extraction from documents using AI](https://run.unl.pt/server/api/core/bitstreams/d44147b1-0557-4deb-bba3-065cee392bed/content) |

The [testicular cancer study](https://doi.org/10.1111/andr.70195) applied the DAIMS checklist to guide data curation and preprocessing.

Used DAIMS in your research? [Share your work](https://github.com/PERSIMUNE/DAIMS/issues/new) to be featured here.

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
