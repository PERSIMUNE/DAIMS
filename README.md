# DAIMS: Datasheets for AI and Medical Datasets  

<p align="center">
  <img src="https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMSlogo.svg" alt="DAIMS Logo" width="300">
</p>  

[![Software DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25213113-blue)](https://doi.org/10.5281/zenodo.25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml)

![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![DAIMS template downloads over 30 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPERSIMUNE%2FDAIMS%2Fdownload-metrics%2Fdaims-downloads.json&query=%24.badge&label=template%20downloads&color=3986bc)](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.0) [![Google Scholar citations: 11](https://img.shields.io/badge/Google%20Scholar%20citations-11-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

**DAIMS (Datasheets for AI and Medical Datasets)** supports clinical machine learning research through two components in this checkout.

1. **Dataset checklist.** Screen 24 requirements using a dataset and data dictionary. Review individual findings and document the data using the supplied templates.
2. **Clinical machine learning guide.** Select a research objective and study characteristics to explore candidate approaches, validation designs and relevant software. An optional aggregate profile highlights plausible analyses. The guide can also be used independently.

The workflow builds on *Datasheets for Datasets*. The original `validate_dataset` interface automates the first 15 items. Use `review_dataset` for the revised workflow. The archived release and hosted installations may differ from this branch.

[Evaluation on five public datasets](evaluation/README.md) · [Checklist challenges and resource measurements](evaluation/extension.md)

## Choose how to start

| What you want to do | Where to start |
| --- | --- |
| Check and document a sample dataset | [3,000 simulated clinic visits](examples/synthetic-infection/) or [12-row checklist walkthrough](examples/synthetic-clinic/) |
| Run the sample checks and compare the results | [DAIMS notebook on Kaggle](https://www.kaggle.com/code/remyz5/daims-dataset-checks) |
| Check your own dataset | [Open the DAIMS app](https://daims-app.streamlit.app/) |
| Document your dataset | [DAIMS datasheet template](https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMS_DatasetName_DDMMYYYY.md) |
| Download the versioned templates | [DAIMS v1.0.0 templates ZIP](https://github.com/PERSIMUNE/DAIMS/releases/download/v1.0.0/DAIMS-templates.zip) |
| Review the full checklist and analysis flowchart | [DAIMS methods paper](https://arxiv.org/abs/2501.14094) |

## Run the checks in Python

The Python preview `0.1.0a3` includes the six validation fixes in [DAIMS v1.0.2](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.2). Install that version from PyPI:

```bash
python -m pip install daims-validation==0.1.0a3
```

From a [repository checkout](https://github.com/PERSIMUNE/DAIMS), try the clinic example with one visit per simulated adult:

```python
import pandas as pd
from daims import validate_dataset

folder = "examples/synthetic-infection"
data = pd.read_csv(f"{folder}/clinic-data.csv", dtype=str, keep_default_na=False)
dictionary = pd.read_csv(f"{folder}/clinic-dictionary.csv")
report = validate_dataset(data, dictionary)

print(report.checklist.loc[[8], ["Mark if true", "Notification"]])
report.checklist.to_csv("daims-checklist.csv")
```

The dictionary accepts `Predictor` as an alias for `feature`. Check 6 evaluates the last column independently of the identifier checks.

The report contains all 24 checklist items and any informational notes. With `validate_dataset`, checks 16–24 start as `Unknown`. Use `dtype=str` when reading the dataset to preserve formatting that the checks can inspect.

### Clinical machine learning guide

Run `python -m pip install -r requirements.txt` and `streamlit run app.py` from this checkout. Open **Clinical machine learning guide** to start with a research question, try a simulated or public example or import an Excel report. If the checklist is active, the guide receives the 24 decisions and aggregate profile directly. You can remove or reconnect the checklist. Save the plan before changing inputs.

The guide follows DAIMS release versioning. Its scope is clinical artificial intelligence and machine learning, including statistical benchmarks and selected causal designs. It does not cover general hypothesis testing, trial planning, generative model development or deployment.

The guide uses explicit rules to suggest preparation steps, candidate methods, software and validation strategies. Confirm the unit of analysis, intended use and outcome. For example, repeated identifiers can reflect separate visits or duplicated observations. The repeated clinic example contains both and deliberately places the outcome before the predictors. Check the source before deciding how to split patients. The checklist total does not determine the suggested model.

The guide receives no individual records or reviewer comments through the direct connection. Imported Excel workbooks are parsed in the browser. The Streamlit checklist itself processes uploads on its server. The guide does not train models, contact AI services or establish clinical suitability. Its recommendations require independent methodological review. The examples and automated tests evaluate software behaviour.

The guide confirms which report is connected. Scores, findings and coverage stay in the workbook. Before you select a research aim, the guide can offer prediction tasks or a descriptive analysis based on the outcome profile. Selecting a suggestion sets only the research aim and target. Confirm the outcome time, sampling, unit of analysis and validation setting. A repeated identifier can indicate visits or duplicate records. The total score never selects a model.

**Sample size.** The optional dataset profile reports rows, distinct identifiers and observed class counts when available. The 24 checks do not establish whether the sample is adequate. For binary prediction, assess independent participants, outcome frequency, candidate predictor parameters and anticipated model performance ([Riley et al.](https://doi.org/10.1136/bmj.m441)). A highlighted branch indicates a possible analysis only.

With a dataset profile, the guide and flowchart mark possible starting points. Try **Clinic visits** and open the flowchart. The matching questions and branches for outcome prediction and exploratory analysis are highlighted in light green. Selecting prediction can prefill an editable binary outcome when a single categorical outcome has two observed levels with at least two records each. This only rules out singleton classes. It does not confirm the intended outcome definition or adequate sample size. Multiple categories leave their order open. Forecast highlighting requires a varying numeric series observed at three or more distinct times within a unit, with usable timestamps and no unresolved ties. This display rule does not establish sufficient history for forecasting. Count highlighting requires declared counts with nonnegative integer values. Survival highlighting requires varying nonnegative follow-up durations and a separate event indicator with at least one observed event. The profile does not establish an intervention, anomaly definition or image annotations. All six objectives remain selectable. Without a profile the flowchart stays unmarked.

Expand **Analysis options** for preparation, model assumptions, comparisons and evaluation. Grouped validation requires a confirmed grouping unit. A category represented by one row cannot appear in both parts of a disjoint split. DAIMS pauses that classification plan for review. These rules support planning and do not assess clinical performance or fairness.

Analysis options identify baseline models where appropriate. The 16 examples cover all six aims and all six prediction outcome types. **[Clinic visits](examples/synthetic-infection)** illustrates binary prediction of blood culture positivity in 3,000 simulated adults. **[Daily ward occupancy](examples/synthetic-ward)** illustrates forecasting occupied beds for the next seven days. Both include synthetic DAIMS reports.

Under **Public data**, select **Hospital readmissions** to explore repeated encounters or **Weekly influenza detections** to plan a one-week forecast of Danish surveillance counts. Each example combines the 24 checklist results and aggregate profile from an exported report with editable study assumptions. The guide stores no individual records. [Reproduce the two reports and review the study assumptions](evaluation/extension.md#public-examples-in-the-guide).

**Repeat visits** remains available as a grouped validation example. Imported reports and these examples use the same rules. Check 8 flags missing-value coding. Imputation tools appear only for eligible tabular prediction plans with missing predictor values in the linked dataset profile. Checklist-only reports provide no counts. Expand **Relevant software tools** for tools or select a superscript to jump to the numbered entry under **Relevant references**.

Choose one primary objective and endpoint per plan. Combine input types, prediction priorities and evaluation settings where applicable. Use separate evaluations for distinct settings. Optional questions refine the guidance. Unanswered questions are omitted from the plan and its exports.

Select **Study design flowchart** and choose one of six objectives. Select a task to open the next relevant question directly. Descriptive analyses cover distributions, missing data and relationships between variables without requiring a model. Use outcome prediction for one label per image. Choose image localisation and segmentation for points, boxes or masks. For image inputs, specify the acquisition modality. Under **Genetic, protein and other molecular data**, select the representation available for analysis. Genomic sequence and variant inputs also prompt for the data source. For forecasting, record the number of target time series separately from their observation intervals. One target time series can have many predictors. You can start before splitting the data into training and evaluation sets. **Open guide** keeps existing answers. Selecting a branch starts a new plan and retains any imported report. The worked examples include blood culture positivity and chart review for possible rare disease. An unusual observation warrants investigation and does not establish a diagnosis.

The [evidence map](guide/evidence.md) links questions, checklist findings and suggested tools to the literature. Select a superscript number after any question to read its references. **Back to question** returns to the same field. Software entries link to project pages. Where verified, a separate citation identifies a method, software paper or published use. The [comparative evaluation](evaluation/comparison.md) describes the software checks, their limits and a proposed independent assessment.

Run `python study_guide.py` to build `DAIMS-guide.html` and `DAIMS-map.html`. Both files work offline and differ only in which view opens first. See the [reading guide](guide/references.md) for the search scope and source selection criteria. Run `python check_guide.py` with the app dependencies and Node.js 22 or later to compare the live guide and Excel imports against synthetic examples.

### Automatic screening and optional review

[Try all 24 checks](examples/all-checks/) with two versions of the same 100 synthetic visits. Every check applies in both versions. The unreviewed copy triggers 24 failures and the reviewed reference passes all 24 checks.

Install the screening packages with `python -m pip install ".[screening]"` from this checkout. The Streamlit requirements include these packages. The Python example below requires them explicitly. With the default `enhanced=None`, missing extras select the basic rules and report partial coverage. Use `enhanced=False` for the basic rules only.

Checks 8–15 use pandas and NumPy for missing markers, empty records, dictionary coverage, ranges, categories, rare levels, pairwise correlations and extreme values. The 5% category threshold, absolute correlation above 0.999 and three-interquartile-range fences are DAIMS conventions. Investigate flags in context before grouping categories or excluding observations. Checks 16–17 use Python date parsing and source-text decimal rules.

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
| 17 | Check continuous variables for decimal points. A decimal comma such as 1,25 fails. Ambiguous grouping such as 1,234 and nonnumeric tokens need review. Valid numbers without decimal separators make this rule inapplicable. Check 7 examines plain numeric syntax independently of which single separator is used. It can reject scientific notation. |
| 18 | Unicode script and offline Lingua estimates. The compact model considers entries with at least 50 letters and a minimum relative distance of 0.25. These local heuristics skip short labels and abstain on uncertain predictions. They cannot establish translation quality or reliably separate mixed languages. |
| 19 | Optionally provide **Approved codes** as a case-sensitive semicolon-separated list per variable. Verify the source and version separately. No terminology service is queried. |
| 20 | Review possible unit suffix changes, case variants and missing units. Pint compares simple unit symbols and ratios against the declared units. It does not convert values or verify terminology. Confirm definitions across sites and periods separately. |
| 21 | Test finite numeric parsing and chronological order. Supply **Not before** with the preceding date field name. Check 11 assesses bounds and check 15 screens for extremes independently. |
| 22 | Counts of missing markers, selected English labels and optional semicolon-separated **Missing reasons** in the dictionary prompt investigation. The mechanism cannot be inferred from those counts. |
| 23 | Review repeated identifiers and potentially administrative or post-index predictors. Set **Available at prediction** to **no** for known late features. |
| 24 | Selected field names, local Microsoft Presidio recognizers for phone numbers (Denmark, US, UK and explicit international prefixes), payment cards, international bank account numbers and network addresses, email-validator with DNS lookups disabled and python-stdnum for Danish CPR numbers. Phone detection skips standalone decimal measurements in continuous fields without identifier roles or sensitive names. A misclassified telephone number using a decimal separator could be missed. Other identifier detectors still run. A format match does not establish identity. Values verified against a declared date format are skipped by the contact pattern. Date field names are still screened. Dates and combinations of fields can identify people. False positives and omissions are possible. |

Optional English free-text screening uses a locally installed, spaCy-compatible `en_core_web_sm` model. Install it separately in the approved environment with `python -m spacy download en_core_web_sm` before using data. Enable the app checkbox or pass `english_entities=True` to flag possible people and places. DAIMS never downloads a model during screening. This general English model can miss clinical names, non-English text and indirect identifiers. Screening is not de-identification.

See the [synthetic detector evaluation](evaluation/screening.md) for observed misses and false alarms.

The app and `review_dataset` apply 24 automatic rules. **Pass** means the stated rule was satisfied. **Fail** means a violation was detected or a prerequisite for verification was missing. Read the notification to distinguish these causes. For example, an absent approved list fails the documentation requirement without implying an invalid code. **Not applicable** means that the rule does not apply. Text shorter than 50 letters is checked for script only. Missing screening dependencies can prevent verification. Use the screening extra for reproducible results.

The **DAIMS score** is the percentage of applicable checks passed, calculated as 100 × Pass / (Pass + Fail). Each applicable check has equal weight. For example, 14 passes, 6 failures and 4 inapplicable checks give 70.0% (14/20). If no checks apply, the score is unavailable. The score summarises checklist compliance. It does not establish suitability for modelling or anonymity. Compare individual findings when different checks apply. Notes do not change automatic results.

The revised workflow rejects empty input. It distinguishes absent field types from missing evidence. Item 14 compares continuous pairs only, with at least three paired observations and variation for each correlation. Item 15 needs at least two observed values per continuous variable. These are computational safeguards, not sample size criteria. The original interface retains earlier conventions except for rejecting empty input and withholding unsupported numeric range passes. For historical results use the archived release.

The optional aggregate profile accepts **Time index** and **Event indicator** (one **yes** each) and **Outcome scale** (**count** on a continuous outcome when substantively appropriate). Use ISO dates and binary event coding (1 for event, 0 for censoring). Without an identifier, a time index assumes one series. Count compatibility requires finite nonnegative integers. The profile includes counts only and does not establish study design.


Check 18 requires at least one classified passage to pass. With only numbers, parsed dates or short entries, the language criterion is inapplicable unless a script violation is found. Short text alone cannot establish language. Check 22 flags missing markers and recognised reason labels without a matching dictionary reason. Check 23 treats repeated identifiers as information for grouping, without penalising the predictor check. Check 24 covers only the enabled detectors. A pass cannot authorise release of a dataset.

Use synthetic or approved de-identified data on a hosted server. Upload occurs before screening. For sensitive data use an authorised local environment. Existing notifications can contain original values. Review all sheets, field names, notes and small counts before sharing.

The **Results** sheet contains the check number, item, automatic screening result and notification. Hidden **Review** and **Sheet1** retain technical evidence, notes and legacy import codes. The legacy format encodes inapplicable items 16–24 as Unknown. The matching guide reads their actual status from Review. Check all sheets before sharing.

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
