# DAIMS: Datasheets for AI and Medical Datasets  

<p align="center">
  <img src="https://github.com/PERSIMUNE/DAIMS/blob/main/DAIMSlogo.svg" alt="DAIMS Logo" width="300">
</p>  

[![Software DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25213113-blue)](https://doi.org/10.5281/zenodo.25213113) [![Validation tests](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/PERSIMUNE/DAIMS/actions/workflows/tests.yml)

![README views](https://komarev.com/ghpvc/?username=PERSIMUNE-DAIMS&label=Views&color=3986bc&style=flat) [![DAIMS template downloads over 30 days](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPERSIMUNE%2FDAIMS%2Fdownload-metrics%2Fdaims-downloads.json&query=%24.badge&label=template%20downloads&color=3986bc)](https://github.com/PERSIMUNE/DAIMS/releases/tag/v1.0.0) [![Google Scholar citations: 11](https://img.shields.io/badge/Google%20Scholar%20citations-11-3986bc)](https://scholar.google.com/scholar?cites=8674731473406692984&hl=en) [![Streamlit App](https://img.shields.io/badge/Streamlit-App-brightgreen)](https://daims-app.streamlit.app/) [![Hugging Face Space](https://img.shields.io/badge/Hugging%20Face-DAIMS-ffd21e)](https://huggingface.co/spaces/ramtinzm/DAIMS) [![Kaggle Notebook](https://img.shields.io/badge/Kaggle-Run%20notebook-20BEFF?logo=kaggle&logoColor=white)](https://www.kaggle.com/code/remyz5/daims-dataset-checks)

**DAIMS (Datasheets for AI and Medical Datasets)** helps researchers check and document datasets before machine learning analysis. It combines a 24-item checklist, automated data checks, a dataset documentation form, a data dictionary template, and a flowchart for choosing analysis methods.

Use the [online app](https://daims-app.streamlit.app/) to run the automated checks, and the templates in this repository to document your dataset. DAIMS builds on the *Datasheets for Datasets* framework with guidance tailored to medical data and AI research.

## Key Features  

1. **Comprehensive Checklist**  
   A 24-item checklist that covers common data standardization requirements. The app and `review_dataset` screen all 24 items. The original `validate_dataset` interface scores the first 15.

2. **Data Documentation Form**  
   An extended documentation form designed to capture essential metadata, pose relevant research questions, and ensure datasets are well-prepared for ML analysis.  

3. **Data Dictionary Table**  
   A tabular format to document variable descriptions, data types, units, and any relevant details about the dataset.  

4. **Flowchart for ML Analyses**  
   A guided flowchart that maps research questions to suggested ML methods, providing researchers with a clear pathway to address their objectives.  

5. **Software Tool**  
   A publicly available tool to assist in dataset preparation by automating key aspects of the checklist validation process.  

6. **Online App**  
   DAIMS is available as an easy-to-use online app hosted at [https://daims-app.streamlit.app/](https://daims-app.streamlit.app/), enabling efficient dataset evaluation and preparation.  

## Benefits of DAIMS  

- **Standardization**: Promotes consistent practices for preparing datasets in medical research.  
- **Guidance**: Offers actionable insights through the flowchart and checklist, helping researchers align datasets with their ML objectives.  
- **Automation**: Saves time by automating key validation processes.  
- **Documentation**: Enhances transparency and reproducibility through detailed data documentation.  

## Choose how to start

| What you want to do | Where to start |
| --- | --- |
| Check and document a sample dataset | [Try the worked example](https://github.com/PERSIMUNE/DAIMS/tree/main/examples/synthetic-clinic/) |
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

From a [repository checkout](https://github.com/PERSIMUNE/DAIMS), try the same synthetic inputs used in the app walkthrough:

```python
import pandas as pd
from daims import validate_dataset

folder = "examples/synthetic-clinic"
data = pd.read_csv(f"{folder}/starter-data.csv", dtype=str, keep_default_na=False)
dictionary = pd.read_csv(f"{folder}/starter-dictionary.csv")
report = validate_dataset(data, dictionary)

print(report.checklist.loc[[8, 10, 12], ["Mark if true", "Notification"]])
report.checklist.to_csv("daims-checklist.csv")
```

The dictionary accepts `Predictor` as an alias for `feature`. Check 6 evaluates the last column independently of the identifier checks.

The report contains all 24 checklist items and any informational notes. With `validate_dataset`, checks 16–24 start as `Unknown`. Use `dtype=str` when reading the dataset to preserve formatting that the checks can inspect.

### Clinical machine learning guide

Run `python -m pip install -r requirements.txt` and `streamlit run app.py` from this checkout. Open **Clinical machine learning guide** to start with a research question, try a synthetic example or import an Excel report. If the checklist is active, the guide receives the 24 decisions and aggregate profile directly. You can remove or reconnect the checklist. Save the plan before changing inputs.

The guide follows DAIMS release versioning. Its scope is clinical artificial intelligence and machine learning, including statistical benchmarks and selected causal designs. It does not cover general hypothesis testing, trial planning, generative model development or deployment.

The guide uses explicit rules to suggest preparation steps, candidate methods, software and validation strategies. Confirm the unit of analysis, intended use and outcome. For example, repeated identifiers can reflect separate visits or duplicated observations. The repeated clinic example contains both and deliberately places the outcome before the predictors. Check the source before deciding how to split patients. The checklist total does not determine the suggested model.

The guide receives no individual records or reviewer comments through the direct connection. Imported Excel workbooks are parsed in the browser. The Streamlit checklist itself processes uploads on its server. The guide does not train models, contact AI services or establish clinical suitability. Its recommendations require independent methodological review. The examples and automated tests evaluate software behaviour.

The guide confirms which report is connected. Scores, findings and coverage stay in the workbook. Before you select a research aim, the guide can offer prediction tasks or a descriptive analysis based on the outcome profile. Selecting a suggestion sets only the research aim and target. Confirm the outcome time, sampling, unit of analysis and validation setting. A repeated identifier can indicate visits or duplicate records. The total score never selects a model.

With a dataset profile, the guide and flowchart mark possible starting points. Try **Clinic visits** and open the flowchart. Outcome prediction and exploratory analysis are highlighted. Selecting prediction can prefill an editable binary outcome when a single categorical outcome has two observed levels with at least two records each. This only rules out singleton classes. It does not confirm the intended outcome definition or adequate sample size. Multiple categories leave their order open. Forecast highlighting requires a varying numeric series observed at three or more distinct times within a unit, with usable timestamps and no unresolved ties. This display rule does not establish sufficient history for forecasting. Count highlighting requires declared counts with nonnegative integer values. Survival highlighting requires varying nonnegative follow-up durations and a separate event indicator with at least one observed event. The profile does not establish an intervention, anomaly definition or image annotations. All six objectives remain selectable. Without a profile the flowchart stays unmarked.

Expand **Analysis and validation options** for preparation, model assumptions, comparisons and evaluation. Grouped validation requires a confirmed grouping unit. A category represented by one row cannot appear in both parts of a disjoint split. DAIMS pauses that classification plan for review. These rules support planning and do not assess clinical performance or fairness.

Results show candidate methods and software. The 14 examples cover all six aims and all six prediction outcome types. **Clinic visits** and **Repeat visits** include synthetic DAIMS reports. Imported reports and these examples use the same rules. Check 8 flags missing-value coding. Imputation tools appear only for eligible tabular prediction plans with missing predictor values in the linked dataset profile. Checklist-only reports provide no counts. Expand **Models and software** for tools or select a superscript to jump to the numbered entry under **Relevant references**.

Choose one primary objective and endpoint per plan. Combine input types, prediction priorities and evaluation settings where applicable. Use separate evaluations for distinct settings. Optional questions refine the guidance. Unanswered questions are omitted from the plan and its exports.

Select **Study design flowchart** and choose one of six objectives. Select a task to open the next relevant question directly. Descriptive analyses cover distributions, missing data and relationships between variables without requiring a model. Use outcome prediction for one label per image. Choose image localisation and segmentation for points, boxes or masks. For image inputs, specify the acquisition modality. Under **Genetic, protein and other molecular data**, select the representation available for analysis. Genomic sequence and variant inputs also prompt for the data source. For forecasting, record the number of target time series separately from their observation intervals. One target time series can have many predictors. You can start before splitting the data into training and evaluation sets. **Open guide** keeps existing answers. Selecting a branch starts a new plan and retains any imported report. The worked examples include blood culture positivity and chart review for possible rare disease. An unusual observation warrants investigation and does not establish a diagnosis.

The [evidence map](guide/evidence.md) links questions, checklist findings and suggested tools to the literature. Select a superscript number after any question to read its references. **Back to question** returns to the same field. Software entries link to project pages. Where verified, a separate citation identifies a method, software paper or published use. The [comparative evaluation](evaluation/comparison.md) describes the software checks, their limits and a proposed independent assessment.

Run `python study_guide.py` to build `DAIMS-guide.html` and `DAIMS-map.html`. Both files work offline and differ only in which view opens first. See the [reading guide](guide/references.md) for the search scope and source selection criteria. Run `python check_guide.py` with the app dependencies and Node.js 22 or later to compare the live guide and Excel imports against synthetic examples.

### Automatic screening and optional review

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

All nine screens run without manual input. **Flagged** identifies a possible issue. **No flag detected** applies only to the stated rule. **Not assessed** means the required data or specification was unavailable. **Not applicable** means the rule did not apply. Coverage refers to the rule. **Partial** indicates gaps in its inputs. Rule application cannot establish clinical correctness, relevance or anonymity.

The app and `review_dataset` report passes among assessed items (pass or fail) alongside coverage (assessed divided by 24 minus the number inapplicable). Unknown items reduce coverage. A reviewer's change to items 16–24 requires a reason. No aggregate is a validated quality score. Do not rank datasets or infer privacy from pass counts. Examine individual failures separately, especially item 24.

The revised workflow rejects empty input. It distinguishes absent field types from missing evidence. Item 14 compares continuous pairs only, with at least three paired observations and variation for each correlation. Item 15 needs at least two observed values per continuous variable. These are computational safeguards, not sample size criteria. The original interface retains earlier conventions except for rejecting empty input and withholding unsupported numeric range passes. For historical results use the archived release.

The optional aggregate profile accepts **Time index** and **Event indicator** (one **yes** each) and **Outcome scale** (**count** on a continuous outcome when substantively appropriate). Use ISO dates and binary event coding (1 for event, 0 for censoring). Without an identifier, a time index assumes one series. Count compatibility requires finite nonnegative integers. The profile includes counts only and does not establish study design.


Check 18 requires at least one classified passage to pass. With only numbers, parsed dates, short identifiers or listed category labels, the language criterion is inapplicable unless a script violation is found. Unrecognised short text remains unresolved. Check 22 flags missing markers and recognised reason labels without a matching dictionary reason. Check 23 treats repeated identifiers as information for grouping, without penalising the predictor check. Check 24 covers only the enabled detectors. A pass cannot authorise release of a dataset.

Use synthetic or approved de-identified data on a hosted server. Upload occurs before screening. For sensitive data use an authorised local environment. Existing notifications can contain original values. Review all sheets, field names, notes and small counts before sharing.

The **Results** sheet opens first and separates screen findings from scored decisions. The **Review** worksheet records decisions, evidence and comments. Columns F–I give the automatic result, coverage, rule and limitations even if a reviewer changes a decision. The hidden **Sheet1** retains legacy wording and maps unresolved and inapplicable decisions for items 16–24 to **Unknown**. Use the matching guide to import the revised workbook. The optional profile adds aggregate counts and hints for study design review. No overall score selects a model.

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
