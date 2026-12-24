> Historical evaluation. These results predate the revised role, language, numeric and statistical checks. Recompute before using them to describe the current version.

# Evaluation of study design support in DAIMS

The evaluation comprises three development datasets below and [two additional public datasets](extension.md). The extension includes hospital encounters, weekly influenza surveillance, 24 targeted checklist challenges and timing measurements.

## Initial three datasets

This descriptive software evaluation tested whether changes in column order, observation unit and follow-up information affected the rules as intended. Three public UCI datasets were selected to illustrate these issues. The seven scenarios reuse records and are not independent samples. We examined these examples while developing the rules. They provide regression tests, with no external adjudication of method choice. We did not fit models, compare predictive accuracy or assess clinical benefit.

## Methods

We read source values as strings and constructed data dictionaries in [public_examples.py](public_examples.py). The script checks the SHA-256 digest of each extracted file and of daims.py from tag v1.0.2. We ran that release and the revised workflow with enhanced screening on the same inputs in each scenario. The original count uses a fixed denominator of 24. The revised score divides passes by the sum of passes and failures, excluding inapplicable rules. The tables report counts so that the denominator is explicit. A failure includes missing prerequisites as well as detected violations. For example, an absent reference range fails the requirement to verify bounds. It does not establish an out-of-range measurement. We supplied no manual decisions. The dictionaries specify roles, types and selected categorical levels. We supplied days for survival time and left continuous ranges unspecified. Counts depend on the dictionary. They cannot rank datasets or measure improvement across versions.

We supplied the guide with the resulting decisions and aggregate counts. We started from the clinic prediction example, including a tabular input, a limited information setting and a planning-stage analysis. Investigator answers are illustrative assumptions, including the availability of predictors and the outcome definition. We changed the unit of evaluation, completeness of follow-up and outcome type as indicated below. A pause means the guide withheld model candidates pending clarification.

## Results

| Scenario | Rows | v1.0.2 passes | Pass | Fail | Not applicable | Guide response |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Wisconsin source | 569 | 11/24 | 14 | 7 | 3 | Logistic regression |
| Wisconsin outcome last | 569 | 12/24 | 15 | 6 | 3 | Logistic regression |
| Parkinson's, Recording ID | 195 | 10/24 | 13 | 8 | 3 | Logistic regression with no detected grouping conflict |
| Parkinson's, Subject ID, independent rows | 195 | 9/24 | 12 | 9 | 3 | Pause for repeated identifiers |
| Parkinson's, Subject ID, grouped | 195 | 9/24 | 12 | 9 | 3 | Logistic regression with grouped evaluation |
| Heart failure, incomplete 90-day labels | 299 | 10/24 | 14 | 5 | 5 | Pause for incomplete follow-up |
| Heart failure, time to death | 299 | 9/24 | 13 | 6 | 5 | Survival analysis |

Within items 1 to 15, item 11 changed in every scenario because no numeric bounds were supplied. Items 2 and 5 also changed for heart failure, where no identifier was specified. Item 7 addresses numeric syntax and item 17 decimal notation. Related checks can flag the same source error. See the [screening controls and remaining false alarms](screening.md).

### Wisconsin diagnostic data

Moving diagnosis to the final column changed item 6 only. Neither predictor values nor outcome labels changed. The same candidate baseline was proposed in both layouts. The frequency of malignancy in this sample should not be assumed to represent the intended clinical population.

### Parkinson's voice recordings

The original 195 recording names were unique. Removing the final underscore and recording suffix yielded 32 distinct prefixes, each with six or seven recordings and one consistent status. Of these, 24 had status 1 and eight had status 0. UCI describes 31 individuals, including 23 with Parkinson's disease. The 32 groups derived from the file agree with the reanalysis by Chaibub Neto and colleagues. We treated prefixes as inferred grouping keys. The guide cannot recover these groups from unique recording IDs alone. No train–test split was performed. For generalisation to new people, keep all recordings from one individual together and prespecify how predictions are aggregated [1, 2].

### Heart failure clinical records

Follow-up ranged from 4 to 285 days and 96 deaths were recorded. For the illustrative 90-day horizon, 43 individuals had no recorded death and less than 90 days of observation. Their 90-day status could not be established from these fields alone. The evaluator identified this subset and supplied the incomplete follow-up answer. DAIMS did not infer censoring from the event flag. We excluded observed follow-up duration from baseline predictors by assigning it the role other. The second scenario used time in days as the continuous outcome and DEATH_EVENT as a separate event indicator with role other. The difference in counts reflects the changed dictionary, including column position. Any fitted analysis would require confirmation of time origin, event ascertainment, censoring assumptions and predictor timing [3, 4].

## Reproduction

Use Python 3.12 with the repository requirements and Node.js 22 or later. From the repository root, place the three original ZIP archives outside the repository and pass their paths in the order shown. No download occurs in the script. Only aggregate outputs are printed.

```sh
git show v1.0.2:daims.py > ../daims-102.py
python -m evaluation.public_examples /path/to/wisconsin.zip /path/to/parkinsons.zip /path/to/heart.zip ../daims-102.py
```

The recorded run used Python 3.12.16, pandas 3.1.2, NumPy 2.4.6 and Node.js 25.8.1. See [aggregate results](results.json) and run `python check_guide.py` separately to test the Streamlit and Excel connections.

## Data sources

- [Breast Cancer Wisconsin (Diagnostic), UCI 17](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic), file wdbc.data
- [Parkinsons, UCI 174](https://archive.ics.uci.edu/dataset/174/parkinsons), file parkinsons.data, excluding the telemonitoring subdirectory
- [Heart Failure Clinical Records, UCI 519](https://doi.org/10.24432/C5Z89R), file heart_failure_clinical_records_dataset.csv

## Methodological references

1. Chaibub Neto et al. [Detecting the impact of subject characteristics on machine learning-based diagnostic applications](https://pmc.ncbi.nlm.nih.gov/articles/PMC6789029/). See the description of the voice dataset and record-wise versus subject-wise splitting.
2. Scikit-learn. [Cross-validation iterators for grouped data](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data).
3. Collins et al. [Evaluation of clinical prediction models (part 1)](https://pubmed.ncbi.nlm.nih.gov/38191193/). Development and validation strategy.
4. [Validation of prediction models in the presence of competing risks](https://www.bmj.com/content/377/bmj-2021-069249). Time-specific prediction and evaluation with competing events. The guide treats relapse before death separately from all-cause mortality.
