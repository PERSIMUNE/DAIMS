# Evaluation of study design support in DAIMS

## Purpose and scope

This descriptive software evaluation tested whether changes in column order, observation unit and follow-up information affected the rules as intended. Three public UCI datasets were selected to illustrate these issues. The seven scenarios reuse records and are not independent samples. We examined these examples while developing the rules. They provide regression tests, with no external adjudication of method choice. We did not fit models, compare predictive accuracy or assess clinical benefit.

## Methods

We read source values as strings and constructed data dictionaries in [public_examples.py](public_examples.py). The script checks a SHA-256 digest for each extracted file and compares the first 15 checklist results between the original and assisted workflows. Only passed items count toward the fixed denominator of 24. We supplied no manual decisions. The dictionaries specify variable roles, types and selected categorical levels. Continuous units and ranges were left unspecified. The resulting counts depend on these choices and cannot rank dataset quality.

We supplied the guide with the resulting decisions and aggregate counts. We started from the clinic prediction example, including a tabular input, a limited information setting and a planning-stage analysis. Investigator answers are illustrative assumptions, including the availability of predictors and the outcome definition. We changed the unit of evaluation, completeness of follow-up and outcome type as indicated below. A pause means the guide withheld model candidates pending clarification.

## Results

| Scenario | Rows | Original passes | Assisted passes | Guide response |
| --- | ---: | ---: | ---: | --- |
| Wisconsin, source order | 569 | 11 | 12 | Logistic regression as a baseline |
| Wisconsin, outcome last | 569 | 12 | 13 | Same baseline |
| Parkinson's, recording ID | 195 | 10 | 11 | Baseline with no detected identifier conflict |
| Parkinson's, subject prefix, independent rows selected | 195 | 9 | 10 | Pause to reconcile repeated identifiers |
| Parkinson's, subject prefix, grouped evaluation selected | 195 | 9 | 10 | Baseline with patient-level resampling |
| Heart failure, incomplete 90-day outcome | 299 | 10 | 11 | Pause to resolve incomplete follow-up |
| Heart failure, time to death | 299 | 10 | 11 | Survival analysis |

In every scenario the first 15 results matched between workflows. Automated recognition of decimal notation (item 17) added one pass, leaving eight items for review. The extra pass reflects a change in assessment, without a change in measurements. Items 7 and 17 overlap. A pass for decimal notation does not guarantee conformance to the stricter formatting rule in item 7.

### Wisconsin diagnostic data

Moving diagnosis to the final column changed item 6 only. Neither predictor values nor outcome labels changed. The same candidate baseline was proposed in both layouts. The frequency of malignancy in this sample should not be assumed to represent the intended clinical population.

### Parkinson's voice recordings

The original 195 recording names were unique. Removing the final underscore and recording suffix yielded 32 distinct prefixes, each with six or seven recordings and one consistent status. Of these, 24 had status 1 and eight had status 0. UCI describes 31 individuals, including 23 with Parkinson's disease. The 32 groups derived from the file agree with the reanalysis by Chaibub Neto and colleagues. We treated prefixes as inferred grouping keys. The guide cannot recover these groups from unique recording IDs alone. No train–test split was performed. For generalisation to new people, keep all recordings from one individual together and prespecify how predictions are aggregated [1, 2].

### Heart failure clinical records

Follow-up ranged from 4 to 285 days and 96 deaths were recorded. For the illustrative 90-day horizon, 43 individuals had no recorded death and less than 90 days of observation. Their 90-day status could not be established from these fields alone. The evaluator identified this subset and supplied the incomplete follow-up answer. DAIMS did not infer censoring from the event flag. We excluded observed follow-up duration from baseline predictors by assigning it the role other. The second scenario assumed a time-to-death endpoint, with observed follow-up and event indicators available. Any fitted analysis would require confirmation of time origin, event ascertainment, censoring assumptions and predictor timing [3, 4].

## Reproduction

Use Python 3.12 with the repository requirements and Node.js 22 or later. From the repository root, place the three original ZIP archives outside the repository and pass their paths in the order shown. No download occurs in the script. Only aggregate outputs are printed.

```sh
python -m evaluation.public_examples /path/to/wisconsin.zip /path/to/parkinsons.zip /path/to/heart.zip
```

The recorded run used Python 3.12.16, pandas 2.2.3, NumPy 2.3.5 and Node.js 25.8.1. See [aggregate results](results.json) and run `python check_guide.py` separately to test the Streamlit and Excel connections.

## Data sources

- [Breast Cancer Wisconsin (Diagnostic), UCI 17](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic), file wdbc.data
- [Parkinsons, UCI 174](https://archive.ics.uci.edu/dataset/174/parkinsons), file parkinsons.data, excluding the telemonitoring subdirectory
- [Heart Failure Clinical Records, UCI 519](https://doi.org/10.24432/C5Z89R), file heart_failure_clinical_records_dataset.csv

## Methodological references

1. Chaibub Neto et al. [Detecting the impact of subject characteristics on machine learning-based diagnostic applications](https://pmc.ncbi.nlm.nih.gov/articles/PMC6789029/). See the description of the voice dataset and record-wise versus subject-wise splitting.
2. Scikit-learn. [Cross-validation iterators for grouped data](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data).
3. Collins et al. [Evaluation of clinical prediction models (part 1)](https://pubmed.ncbi.nlm.nih.gov/38191193/). Development and validation strategy.
4. [Validation of prediction models in the presence of competing risks](https://www.bmj.com/content/377/bmj-2021-069249). Time-specific prediction and evaluation with competing events. The guide treats relapse before death separately from all-cause mortality.
