# DAIMS and related tools for medical ML/AI research

**Comparison updated 24 December 2026 · DAIMS Python preview 0.2.0a3**

## Suggested manuscript text

### Methods

We compared the revised DAIMS Checklist and Data-centric ML/AI Guide with selected resources for dataset documentation, quality assessment, study planning and modelling. We examined the inputs each resource requires, the decisions it supports and the outputs it produces. We treated individual components of software suites separately. We used published descriptions and project documentation for the comparison and tested the revised DAIMS implementation locally. This was a targeted functional comparison. We did not perform a systematic search or benchmark competing implementations on the same data.

### Results

The revised DAIMS workflow links 24 dataset checks to a guide covering nine study objectives. The checklist records Pass, Fail or Not applicable for each resolved item. An item remains blank when the available evidence is insufficient. The final percentage remains pending until all applicable items have decisions. The guide receives item-level results and aggregate dataset characteristics through the application or an exported workbook. Investigators select the study objective and confirm design assumptions. The guide then suggests candidate approaches, validation strategies and software. Investigators can also use the guide independently.

Several resources address overlapping decisions. For example, AIDRIN uses intended analyses to prioritise data checks, while DAIMS can carry findings from completed or partially completed checks into study planning. The OHDSI ecosystem supports both data quality assessment and predictive modelling in a common data model. DAIMS accepts a tabular dataset and a data dictionary and provides planning guidance without fitting models. These differences describe workflow and scope. They do not establish greater accuracy, clinical utility or methodological validity.

### Functional comparison

| Resource and source | Starting point | Main output or decision | Relation to the revised DAIMS workflow |
|---|---|---|---|
| DAIMS Checklist and Data-centric ML/AI Guide, local preview | Table and dictionary for the checklist. Research objective for the guide | Item-level findings, supporting evidence, Excel report and an editable study plan | The guide uses selected findings and aggregates. The total score does not select a model. |
| [Original DAIMS preprint](https://arxiv.org/abs/2501.14094) | Dataset, documentation and research question | Checklist, datasheet and analysis flowchart | The revision makes the flowchart interactive and transfers checklist results into the guide. The original paper already included a flowchart. |
| [Datasheets for Datasets](https://arxiv.org/abs/1803.09010) | Dataset history and intended use | Structured documentation of collection, composition, uses and maintenance | Provides the documentation rationale. Automated checks cannot reconstruct provenance or consent. |
| [METRIC](https://www.nature.com/articles/s41746-024-01196-4) and [Bridge2AI readiness criteria](https://pubmed.ncbi.nlm.nih.gov/39484409/) | Medical or biomedical data and context | Quality dimensions and readiness criteria | Broader assessment frameworks. The 24 checks operationalise a subset of relevant concerns and cannot certify readiness. |
| [YData Profiling](https://docs.profiling.ydata.ai/latest/getting-started/concepts/) | Dataset | Distributions, missingness and relationships | Overlaps with descriptive checks. DAIMS additionally compares observations with declared roles, types and units. |
| [Great Expectations](https://docs.greatexpectations.io/docs/core/introduction/gx_overview/) | Data batch and an expectation suite | Validation results against configured requirements | Both support explicit rules. DAIMS supplies a predefined medical research checklist with evidence decisions and a study guide. |
| [AIDRIN](https://aidrin.readthedocs.io/en/latest/web_usage.html) | Dataset and optional analytical intent | Recommendations about which quality checks to prioritise | Closely related intent-based guidance. DAIMS also supports the reverse direction, from findings to planning. |
| [OHDSI DataQualityDashboard](https://github.com/OHDSI/DataQualityDashboard) and [PatientLevelPrediction](https://ohdsi.github.io/PatientLevelPrediction/) | OMOP common data model | Quality diagnostics and, in a separate package, predictive model development and validation | A related multi-tool workflow. DAIMS does not require OMOP or run a prediction pipeline. |
| [Oxford study designs](https://www.cebm.ox.ac.uk/resources/ebm-tools/study-designs) and [NCCMT design algorithm](https://www.nccmt.ca/tools/study-design-algorithm) | Study characteristics | Identification of research designs | Compare with the design questions in the guide. Design classification alone does not determine an ML method. |
| [scikit-learn estimator map](https://scikit-learn.org/stable/machine_learning_map.html) and [Azure algorithm selection](https://learn.microsoft.com/en-us/azure/machine-learning/how-to-select-algorithms?view=azureml-api-1) | Task and data characteristics | Candidate estimators and trade-offs | Overlap with method selection. DAIMS also asks about the intended validation setting where relevant. |
| [Metrics Reloaded](https://metrics-reloaded.dkfz.de/) | Biomedical image analysis problem and constraints | Guidance on evaluation metrics | Provides more specialised metric selection than the broad study planning guidance in DAIMS. |
| [DAGitty](https://dagitty.net/) | Assumed causal relationships | Causal diagrams and adjustment sets | Complements causal ML planning. The DAIMS checklist cannot establish causal identification. |
| [AutoPrognosis](https://pubmed.ncbi.nlm.nih.gov/37347752/), [Aliro](https://pubmed.ncbi.nlm.nih.gov/37796839/) and [ML-MEDIC](https://pubmed.ncbi.nlm.nih.gov/33664984/) | Research data and a modelling task | Model development or interactive analysis | Overlap in the choice of methods. DAIMS ends at preparation and planning. |
| [Medical Artificial Intelligence Toolbox (MAIT)](https://github.com/PERSIMUNE/MAIT) | Predictors and outcomes | Model fitting, evaluation and explanation for supported tasks | A downstream analysis option. DAIMS does not implement the MAIT metrics or benchmark models. |

The table describes selected features of the cited resources. Omission of a feature is not evidence that a resource lacks it. The comparison does not imply a verified software integration between DAIMS and any third-party tool.

## Reproducibility example

### Methods

We used version 2 of the [Kaggle copy](https://www.kaggle.com/datasets/uciml/breast-cancer-wisconsin-data) of the [Wisconsin Diagnostic Breast Cancer dataset](https://archive.ics.uci.edu/dataset/17/breast%2Bcancer%2Bwisconsin%2Bdiagnostic). This is a redistribution of UCI data and should be counted once. We assigned the identifier, binary diagnosis and 30 continuous features using the source description. We supplied the two diagnosis codes and left units and predictor availability unspecified. The analyst-created dictionary is part of the test input. The original CSV contained a trailing delimiter and an entirely empty, unnamed field. We repeated the checks after removing this field alone, keeping the dictionary and all 569 records unchanged.

### Results

| Input | Pass | Fail | Not applicable | Awaiting evidence | Decided / applicable |
|---|---:|---:|---:|---:|---:|
| Original CSV with 33 fields | 13 | 3 | 2 | 6 | 16 / 22 |
| Same CSV without the empty field | 15 | 1 | 3 | 5 | 16 / 21 |

The original file failed checks 1, 9 and 10. The extra field had no dictionary entry and no observed values. After removal, checks 1 and 9 passed. Check 10 still failed because the test dictionary lacked a units column. The empty field also left the reason for missing values unresolved in check 22. No other field contained missing values, so this check became inapplicable after removal. This finding reflects the supplied metadata. It does not establish a measurement error in the original dataset.

The two runs used the same analyst-created dictionary. The revised parser inferred the decimal convention within eight fields that included otherwise ambiguous strings. All 17,070 measurements across the 30 predictors matched a second parse with the decimal point explicitly specified. Check 12 used the supplied diagnosis codes in the absence of a separate category list. The ability to infer a decimal convention in this example does not establish that the rule will generalise to mixed-format columns.

Five items required evidence in both runs. These concerned plausible ranges (11), verification of extreme measurements (15), units (20), predictor availability (23) and the origin of record identifiers (24). The screening software found 56 numeric IDs that also matched a telephone pattern. These matches establish neither the presence nor the absence of telephone numbers.

Both Excel reports preserved the 24 decisions and aggregate profile when read by the guide. With binary prediction, tabular inputs and a new-case validation scenario selected, both generated analysis options and software suggestions. The scenario was specified for testing. Distinct record identifiers alone do not prove independent sampling. Neither run yielded a final compliance percentage. The paired inputs test sensitivity to one file-format change and are not independent validation cohorts. No predictive model was trained.

### Reproduction

Use the supplied wheel with its screening extra and Node.js 22 or later. Download the original ZIP from the Kaggle link and run the following from the extracted DAIMS folder. Choose a new output directory.

```sh
python -m pip install "./daims_validation-0.2.0a3-py3-none-any.whl[screening]"
python evaluation/kaggle_wisconsin.py /path/to/archive.zip fresh-results
```

The script verifies the CSV digest, constructs the dictionary, writes both workbooks and checks the guide import. The example uses enhanced detectors with English entity recognition disabled. The reference run used Python 3.11.7 and Node.js 25.8.1. The package includes the dictionary, results and aggregate reports without the underlying observations. The Kaggle listing specifies CC BY-NC-SA 4.0 for that distribution. Consult the source before redistributing data.

CSV SHA-256 `1425d9affa78ba8e53afc81d0ef8a19069ee10c4b21fe89b3cf514071b12ee33`
