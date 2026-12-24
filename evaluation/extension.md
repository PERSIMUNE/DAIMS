> Historical evaluation. These results predate the revised role, language, numeric and statistical checks. Recompute before using them to describe the current version.

# DAIMS evaluation on two additional public datasets

## What the tests established

The checklist detected repeated patient identifiers and the guide paused when the selected validation design conflicted with those identifiers. For weekly surveillance counts, the guide withdrew the forecasting suggestion after duplication of a week. Both behaviours depended on the supplied data dictionary. Identifier semantics and study objectives require investigator input.

These are developer-run software checks. The [plan](extension-plan.md) was recorded in commit 5a57d41 before running these cases. No participants, independent adjudication, fitted predictive models, clinical utility assessment or comparison of model accuracy were involved. The data sources extend the [three earlier examples](README.md) to five. Repeated analyses of the same records are paired contrasts.

## Checklist and guide

| Input | Rows | Pass | Fail | Not applicable | Guide response |
| --- | ---: | ---: | ---: | ---: | --- |
| Diabetes, patient identifier | 101,766 | 14 | 6 | 4 | Paused for independent rows. Allowed grouped evaluation |
| Diabetes, encounter identifier | 101,766 | 16 | 4 | 4 | No conflict detected under either choice |
| Denmark, weekly influenza detections | 365 | 14 | 3 | 7 | Highlighted forecasting of one series |
| Same series with last week duplicated | 366 | 13 | 4 | 7 | Withheld forecasting suggestion and paused the forecast plan |

**Hospital encounters.** The [UCI diabetes dataset](https://archive.ics.uci.edu/dataset/296/diabetes+130+us+hospitals+for+years+1999+2008) contributed all rows. We selected five fields for a hypothetical discharge-time analysis. We used age band, length of stay and number of medications as predictors and the three recorded readmission labels as nominal categories. A patient identifier was exchanged for an encounter identifier in the second configuration. The profile could not infer whether categories were ordered. The investigator supplied nominal coding. Multinomial logistic regression appeared as a baseline for plans that proceeded.

There were 71,518 patient identifiers, of which 16,773 occurred more than once. Unique encounter keys concealed this grouping. Equal rows after field selection do not establish duplicate source records. The repeated-ID warning is expected in longitudinal data. The example assumes availability of predictors and labels for testing the guide. It does not establish complete follow-up, eligibility for readmission or capture across hospitals.

**Influenza surveillance.** From [WHO FluNet](https://www.who.int/tools/flunet/) we selected Denmark for ISO years 2018 through 2024. The non-sentinel stream had the most nonmissing INF_ALL counts. Its 365 reports were seven days apart, from 1 January 2018 through 23 December 2024, with no missing counts. A source identifier therefore repeated by design. We requested a one-step forecast, selected later-time evaluation and did not assume a repeating calendar pattern. The guide suggested the last observation as a baseline. The endpoint counts reported detections. Inference about population incidence would require additional information about testing and surveillance. Extreme values may represent genuine peaks.

For both sources, we supplied study-specific dictionaries and left at least one upper bound unspecified. Check 11 therefore failed for insufficient evidence. A failed check is not necessarily a data error. All four configurations preserved the 24 decisions and numeric profile through the Python-to-guide handoff and Excel reader. Streamlit upload tests used synthetic data only. See [aggregate records](extension.json) for all decisions in item order (P, F, N) and the two SHA-256 digests for FluNet. No public patient rows are redistributed.

## Constructed controls

[Probe definitions](probes.py) use the first 100 complete synthetic clinic records and a declared date. The control produced 22 passes, zero failures and two inapplicable results (18 and 22). We applied one targeted perturbation per rule. All 24 targeted checks failed as expected, and 13 perturbations also triggered other checks. For example, an invalid February date triggered a spurious telephone alert under check 24. Undocumented missingness affects multiple checks. The [full matrix](probes.json) preserves secondary failures. These scenarios are not independent diagnostic tests. One challenge per rule and one control cannot establish sensitivity, specificity or clinical validity. See also the [detector-specific evaluation](screening.md).

## Resources

Three fresh Python processes per input size, using prefixes of the five-column patient-ID table. Elapsed time covers enhanced screening and profiling after reading the file. Peak resident memory covers the whole worker process, including imports and reading. Units are seconds and mebibytes (MiB). The optional English entity model was disabled.

| Rows | Median seconds (range) | Median peak MiB (range) |
| ---: | ---: | ---: |
| 1,000 | 0.427 (0.420–0.477) | 207.0 (206.8–207.3) |
| 10,000 | 0.720 (0.692–0.721) | 215.1 (215.0–215.2) |
| 101,766 | 3.816 (3.811–4.012) | 291.6 (289.5–293.5) |

The table describes the final run on macOS arm64 with Python 3.12.16, pandas 3.1.2 and Node.js 25.8.1. Decisions were identical across repetitions for each size. A preceding three-run series gave the same decisions and guide outputs. These timings do not predict performance on wide tables, unstructured text or hosted servers.

## Additional demonstration of all 24 checks

A separate [paired example](../examples/all-checks/) extends the synthetic control with a standard English note and a categorical field with a declared reason for nonresponse. All 24 checks applied and passed. We then introduced simultaneous violations to exercise all 24 failures. Removing the undocumented column alone restored check 1 and left 23 failures. These constructed cases reuse the control records and are excluded from the individual challenge counts.

## Public examples in the guide

Select **Try an example** and choose a study under **Public data**. The report supplies the aggregate characteristics and check results. The example supplies the research question and design choices. To see the difference, reset the guide and import the corresponding workbook without selecting an example.

* **Hospital readmissions.** Change the evaluation setting from repeated observations per patient to one observation per patient. The guide pauses because the report contains repeated patient identifiers.
* **Weekly influenza detections.** The example uses the latest observation as a baseline for the following week. Change the calendar pattern answer to see the seasonal baseline. The guide does not fit or evaluate either forecast.

### Published studies and scope of the comparison

**Repeated hospital encounters.** [Strack et al. (2014), Methods](https://doi.org/10.1155/2014/781670) addressed dependence by retaining the first encounter per patient. After excluding deaths and discharges to hospice, they analysed 69,984 encounters using binary logistic regression for 30-day readmission. The DAIMS example retains all 101,766 encounters and treats the three recorded readmission categories as unordered. It suggests multinomial logistic regression and grouping by patient during evaluation. This grouping prevents overlap between patients in training and evaluation sets. Dependence during model fitting requires separate consideration.

**Influenza forecasting.** [Kramer and Shaman (2019), Methods](https://doi.org/10.1371/journal.pcbi.1006742) combined weekly FluNet test positivity with FluID syndromic counts to forecast epidemic peak timing and intensity across 64 countries. The DAIMS example instead asks how many influenza detections the Danish non-sentinel system will report next week, using 365 weekly observations from 2018 to 2024.

**Background on seasonality.** [Newman et al. (2018), Table 1, p. 4](https://doi.org/10.1371/journal.pone.0193263) included Denmark among 118 countries in a global analysis of FluNet data from 2011 to 2016. They summarised weekly reports as monthly proportions to describe seasonal patterns. Their observation period does not overlap with the Danish example. They did not evaluate forecasts.

These studies provide context for the examples. None independently validated the DAIMS recommendations.

## Reproduction

From the repository root on macOS or Linux, install the checkout requirements and screening extra. Use Node.js 22 or later. Keep source files outside the repository. The live WHO file may change. Compare the selected-series digest before claiming an exact reproduction.

```sh
curl -fL 'https://archive.ics.uci.edu/static/public/296/diabetes+130-us+hospitals+for+years+1999-2008.zip' -o ../296.zip
curl -fL 'https://xmart-api-public.who.int/FLUMART/VIW_FNT?$format=csv' -o ../flu.csv
python -m evaluation.public_reports ../296.zip ../flu.csv ../reports
python -m evaluation.extension ../296.zip ../flu.csv > ../new-results.json
python -m evaluation.probes > ../new-probes.json
python check_guide.py
```

The public reports command verifies the source hospital file and the selected Danish series, exports two Excel workbooks and checks the imported profiles, decisions and screening codes against the embedded examples. A changed Danish series requires a review of the source extract before reproducing these results. The hospital report omits the example patient identifier in the notification for check 2.

[Independent review form](review-form.md) · [Proposed protocol](comparison.md#proposed-independent-evaluation-protocol)
