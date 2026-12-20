# Clinical study guide evaluation

**Evidence review and comparative evaluation · 18 December 2026**

Across 22 distinct inputs, the earlier guide matched 17 expected responses and the revision matched all 22. In the complete set of 24 test runs the corresponding counts were 19 and 24. Pairs 1 and 12 share a positive control, as do pairs 4 and 10. Five additional pauses account for the difference. These cases were used during development and cannot establish clinical validity, generalisability or superiority.

## Study design and analysis are distinct decisions

The [Oxford design tree](https://www.cebm.ox.ac.uk/resources/ebm-tools/study-designs) relates research aims, assignment and timing to study designs. The [National Collaborating Centre for Methods and Tools](https://www.nccmt.ca/tools/study-design-algorithm) helps readers classify quantitative primary studies. [Andrews and Likis](https://pubmed.ncbi.nlm.nih.gov/26247261/) provide a related peer-reviewed algorithm. Both tools belong in a comparison of decision guides. Neither resource by itself justifies a prediction algorithm.

**Worked example.** Suppose investigators select 100 positive and 100 negative blood cultures. The 50% case fraction in this selected sample does not estimate infection prevalence among all eligible patients. A researcher planning individual risk prediction needs the source population, selection scheme, matching information and suitable data for calibration. A representative series of tested patients may still differ from all patients with suspected infection. [Staus and colleagues](https://pubmed.ncbi.nlm.nih.gov/36134385/) address sampling in hospital-acquired infections. [Rutjes and colleagues](https://pubmed.ncbi.nlm.nih.gov/15961549/) address diagnostic case-control designs.

The proposed guide asks how records were selected for binary prediction. Outcome-based sampling triggers a warning about uncorrected absolute risks and predictive values. Uncertain selection prompts protocol review. Selection without regard to outcome prompts a check on eligibility and referral. A checklist cannot infer the sampling frame.

## Comparative evaluation

This targeted comparison used indexed literature, documentation, a published flowchart and one independently run recommendation module. The resources answer different questions. Their output counts are not comparable performance measures.

| Resource | What was examined | How it relates to DAIMS |
|---|---|---|
| [AIDRIN](https://aidrin.readthedocs.io/en/latest/web_usage.html) | Ran the intent module from the [2026.11.1 wheel](https://pypi.org/project/aidrin/2026.11.1/). | Prioritises checks by intended use. DAIMS can act on actual findings after assessment. |
| [scikit-learn](https://scikit-learn.org/stable/machine_learning_map.html) | Inspected the embedded diagram in version 1.10.0. | The initial sample-count branch treats 195 recordings and 32 people differently. The analyst must decide which count represents independent units. |
| [Metrics Reloaded](https://pmc.ncbi.nlm.nih.gov/articles/PMC11182665/) | Methods paper and structured problem fingerprint. | Closest methodological precedent for linking problem attributes to metric choice. Relevant for expert consensus and image analysis. |
| [Oxford](https://www.cebm.ox.ac.uk/resources/ebm-tools/study-designs) and [Canadian classifier](https://www.nccmt.ca/tools/study-design-algorithm) | Published descriptions. The Canadian interaction was not tested end to end. | Help distinguish design identification from choosing a method. |
| [Azure algorithm selection](https://learn.microsoft.com/en-us/azure/machine-learning/how-to-select-algorithms?view=azureml-api-1) | Documentation. | General algorithm trade-offs. Record the documentation version before a formal comparison. |
| [METRIC framework](https://pubmed.ncbi.nlm.nih.gov/39097662/) and [Bridge2AI readiness criteria](https://pubmed.ncbi.nlm.nih.gov/39484409/) | Framework publications. | Data quality and readiness dimensions to consider beyond the 24 checks. |
| [OHDSI DataQualityDashboard](https://ohdsi.github.io/DataQualityDashboard/) and [PatientLevelPrediction](https://ohdsi.github.io/PatientLevelPrediction/) | Package documentation. | Standardised observational data checks and prediction workflows. |
| [AutoPrognosis](https://pubmed.ncbi.nlm.nih.gov/37347752/), [Aliro](https://pubmed.ncbi.nlm.nih.gov/37796839/) and [ML-MEDIC](https://pubmed.ncbi.nlm.nih.gov/33664984/) | Software publications. | Compare model building, automated selection and visual analysis separately from protocol planning. |
| [ydata-profiling](https://docs.profiling.ydata.ai/4.5/getting-started/concepts/) and [Great Expectations](https://docs.greatexpectations.io/docs/reference/learn/glossary/) | Documentation. | Keep profiling and rule validation in the checklist comparison. Their scope differs from the decision tree. |
| [DAGitty](https://dagitty.net/) | Causal diagram resource. | Useful for formalising assumptions about adjustment. A diagram does not establish that assumptions hold. |

### AIDRIN comparison

The selected module was aidrin/intent.py. The wheel matched the published SHA-256 digest 6398f35ce884d7fca45eb59e0b1d2c3b243957ee02a5299361d9ddce43380c83. The local call used recommend_metrics with one goal at a time and four columns, one numerical and three categorical. The inputs represented a clinic table with an identifier, blood pressure, visit type and follow-up. No rows were uploaded and no AIDRIN data quality metrics were computed.

| Intended use | Critical checks | Recommended checks | Total |
|---|---:|---:|---:|
| Training | 6 | 7 | 13 |
| Benchmarking | 5 | 5 | 10 |
| Exploration | 4 | 5 | 9 |

The training list included class imbalance, completeness and duplicate checks. Changing the goal changed priorities. The selected function receives a structural profile, so it cannot distinguish a duplicate visit from a genuine second visit using these inputs. The DAIMS examples use actual checklist findings and aggregate counts. This comparison is restricted to that AIDRIN function.

### Paired software checks

The starting point was commit [0e9d8b7](https://github.com/PERSIMUNE/DAIMS/commit/0e9d8b7807dfbae4af84eb1b72523fd222823f02). The developer selected the expected starting method or review status, then compared the returned title or pause. Several cases share fixtures. Some use the same structure with different clinical labels. No data-generating process, patient outcomes or trained models were evaluated. The second run followed repairs on the same cases.

| Pair | Conditions compared | Expected responses in order | Baseline discrepancy |
|---|---|---|---|
| 1 | Culture ascertainment complete or incomplete | Logistic regression / review | None |
| 2 | Repeated visits treated as independent or grouped by patient | Review / logistic regression | None |
| 3 | Continuous temperature values observed or all missing | Linear regression / review | Recommended linear regression with no observed outcomes |
| 4 | Relapse events present or all censored | Competing-risk assessment / review | Recommended assessment with no observed events |
| 5 | One series evaluated in future periods or unseen series | Seasonal naïve forecast / review | None |
| 6 | Unlabelled charts or verified cases and controls | Outlier screening / supervised detection | None |
| 7 | Subgroups across sites or repeated identifiers treated as independent | Cluster analysis / review | Did not pause on inconsistent independence assumption |
| 8 | Lesion masks or only scan-level labels | Segmentation / review | None |
| 9 | Treatment comparison with plausible or poor overlap | Heterogeneous treatment effects / review | None |
| 10 | Valid event coding or all statuses unknown | Competing-risk assessment / review | Did not distinguish unknown status from a usable event profile |
| 11 | Unique or repeated identifiers under one-row assumption | Segmentation / review | Did not pause for repeated identifiers |
| 12 | Unresolved or verified timing | Review / logistic regression | None |

The repeated-identifier check is conservative. Repeated keys could represent duplicated records, patients, devices or another unit. The researcher must establish which interpretation applies. In the survival checks, unknown codes and observed censoring are distinct reasons to review the records.

### Public dataset context

The [public dataset evaluation](README.md) contains seven configurations from three public datasets. In the Wisconsin example, reordering the outcome changed the original checklist count from 11 to 12 of 24 while logistic regression remained the reference. In the voice dataset, 195 recordings came from 32 people. Patient identifiers exposed a conflict with independent-row evaluation that recording identifiers could not reveal. In the heart failure example, 43 individuals without a recorded death had less than 90 days of follow-up. These observations motivated design checks. The updated seven-scenario comparison uses the archived v1.0.2 implementation as its baseline. The time-to-death scenario now specifies duration and event separately.

[Additional developer evaluation](extension.md) covers two further datasets, checklist controls and resource measurements.

## Proposed independent evaluation protocol

1. Freeze a tagged candidate and the evaluation plan. Commission new vignettes separately from the development examples. Include incomplete evidence, valid alternatives and situations where the guide should abstain. Stratify by aim, site, repeated observations, outcome selection and missingness.

2. Obtain independent judgements from clinical, statistical and machine learning reviewers before showing them the guide output. Record acceptable alternatives, required warnings, unacceptable actions, uncertainty and reasons. Retain initial ratings and adjudicate disagreements.

3. Use a prespecified primary endpoint, such as the proportion of cases with an acceptable recommendation and no critical omission. Report the numerator, denominator and uncertainty. Separate missed safeguards, unnecessary pauses and unsupported tool recommendations. Treat related cases as clusters. Plan sample size from the desired precision.

4. Compare equivalent decisions only. Match inputs and time limits. Record tool versions and unavailable functions. For the guide versus tree comparison, counterbalance order and assign parallel tasks to reduce recall. Collect independent task completion, critical errors, time, assistance and usability ratings.

5. Check local review requirements before involving participants. Do not rank tools by the number of suggestions. Preserve dissent, failed cases and software versions in the supplement.

**Reviewer form** · Case identifier • study aim • study design and sampling • independent unit • index time • admissible methods • essential warnings • unacceptable actions • pause warranted and why • initial rating • post-output rating • adjudication.


## Reproduction

Run these commands from the repository root with Node.js 22 or later. The first command checks source linkage only. The scenario script reports counts by default. Add `--json` for individual inputs and results. The historical comparison requires the baseline commit in local history.

```sh
node evaluation/audit.cjs
node evaluation/scenarios.cjs
tmp=$(mktemp -d)
mkdir "$tmp/guide" "$tmp/evaluation"
git show 0e9d8b7:guide/rules.js > "$tmp/guide/rules.js"
git show 0e9d8b7:guide/profiles.json > "$tmp/guide/profiles.json"
cp evaluation/scenarios.cjs "$tmp/evaluation/"
node "$tmp/evaluation/scenarios.cjs" --baseline
```

For the optional comparator, download the [AIDRIN wheel](https://pypi.org/project/aidrin/2026.11.1/#files) separately and run the following command using Python 3.11. The script verifies the digest before loading the standalone intent module. Compare the output with [the recorded response](intent_results.json). The comparator is outside DAIMS runtime dependencies.

```sh
python -I evaluation/compare_intent.py aidrin-2026.11.1-py3-none-any.whl
```
