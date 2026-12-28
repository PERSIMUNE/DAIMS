# Data dictionary fields

Each row describes one dataset column. The [clinic dictionary](../examples/synthetic-infection/clinic-dictionary.csv) shows how the fields correspond to the [clinic dataset](../examples/synthetic-infection/clinic-data.csv).

## Required fields

| Field | Example | Meaning |
| --- | --- | --- |
| Variable Name | `pulse` | Matching dataset column name |
| Role | `feature` | Identifier, feature, outcome or other |
| Variable Type | `continuous` | Continuous, categorical or date and time |

Item 12 checks category membership. Item 20 compares capitalisation within each variable and against its declared labels. If both forms are explicitly allowed, they remain distinct for this check.

Item 13 flags categories below 5% of observed values for review. Adjust this proportion in Category frequency settings or with the Python argument `rare_threshold`. Checks 13–15 are advisory and excluded from the automatic score. Screening never groups categories or deletes records. For anomaly detection, rare categories and extreme values may be the observations of interest.

## Optional fields

Include the fields relevant to each variable.

| Field | What to enter |
| --- | --- |
| Description | What the variable measures, such as `Serum creatinine` for `Cr` |
| LOINC | Optional laboratory code, such as `2160-0` for creatinine by mass in serum or plasma |
| Row key | `yes` for each column that jointly identifies an observation |
| Units | A measurement unit such as `beats/min` or `unitless` |
| Unit column | Optional name of a column containing the unit for each reading |
| Categories or range | Allowed labels with their intended capitalisation (e.g., `yes;no`) or numeric bounds, using points for decimal bounds |
| Approved codes | Exact codes separated by semicolons, such as `no;yes` |
| Date format | A date pattern such as `%Y-%m-%d` or `%d-%m-%Y %H:%M%z` |
| Not before | The name of the earlier date column |
| Decimal separator | `point` or `comma` |
| Thousands separator | `point`, `comma` or `space`, with a different decimal separator specified |
| Expected languages | Language codes such as `en;da` |
| Expected scripts | Script names such as `Latin;Greek` |
| Missing reasons | Documented reasons separated by semicolons, such as `refused;unknown` |
| Available at prediction | `yes` or `no` according to when the predictor becomes available |

[How DAIMS uses these fields in the 24 checks](../guide/evidence.md)

## Laboratory measurements

Use **Units** for the source unit. For continuous variables, **Categories or range** sets the permitted minimum and maximum, such as `0;100` for a percentage. Leave this field blank if the limits are unknown. A [clinical reference interval](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/) can exclude valid results and should not serve as a data validity rule.

### Mixed units

Use one measurement per column. Check 20 compares units in values (such as `5 mmol/L`), the dictionary and companion columns such as `glucose_unit` or `glucose_units`. For another column name, enter it under **Unit column** in the measurement’s dictionary row. In the dictionary, specify the expected unit for the measurement and mark the companion column as categorical and `unitless`. DAIMS compares units only for rows with a measurement.

Findings show up to five data row numbers per group. Row 1 is the first imported record after the header.

Equivalent spellings such as `µmol/L` and `umol/l` match, as do equivalent scales such as `ng/mL` and `µg/L`. Different scales such as `mg/L` and `mg/dL` trigger a finding. DAIMS leaves the values unchanged. Numbers alone cannot establish which units were used.

For unlabelled readings, Check 20 looks for a 1,000-fold difference between groups across 281 concentration entries, including serum ferritin and high-sensitivity C-reactive protein. It also checks specific unit pairs for serum or plasma glucose, creatinine, albumin, globulin, total protein, total cholesterol, uric acid and total calcium. Use the full measurement name, for example `total_serum_cholesterol`.

Each group needs at least 50 readings. Patient differences can produce the same pattern. The note is unscored and no units are inferred. See the [evaluation](../evaluation/reproducibility.md#laboratory-scale-advisory) for thresholds and limitations.

### Laboratory unit examples

For continuous features and outcomes, Check 10 suggests units when missing. Check 11 highlights negative concentrations and Check 20 highlights selected mismatches such as `mg` alone for a concentration. These laboratory examples are advisory and do not set limits or affect scoring.

- [UCSF Health](https://www.ucsfhealth.org/care/medical-tests/basic-metabolic-panel) supplies examples for serum and plasma glucose, creatinine, calcium, sodium, potassium and chloride. Either order works, for example `serum_glucose` or `glucose_plasma`.
- The offline [catalogue](../guide/lab_units.json) includes 438 full measurement names adapted from [PurpleDaisy’s Clinical Biomarker Encyclopedia](https://github.com/purpledaisy-studio/clinical-biomarkers) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

**Short names.** The data dictionary must still match each column header. Keep the original name and add a full test name in **Description** for ambiguous labels such as `Cr`, `Glu`, `K` or `Na`. A supported **LOINC** or **LOINC code** can also identify the test. DAIMS checks whole labels and accepts case, space, underscore and hyphen variants. Examples include `ALT_baseline`, `hs-CRP_followup`, `WBC_visit_2` and `RBC_1`. It skips conflicting matches, unsupported codes and derived fields such as `ALT_change`.

<details>
<summary>Recognised abbreviations and laboratory codes</summary>

- Blood counts include WBC, RBC, Hb, Hgb, Hct, MCV, MCH, MCHC, PLT, MPV, ANC and ALC. Hb and Hgb mean blood haemoglobin. HbA1c is a separate measurement.
- Other examples include CRP, hs-CRP, ESR, eGFR, BUN, SCr, CysC, FBG, ALT, AST, ALP, GGT, HDL, LDL, ApoB, TSH, FT3 and FT4. HDL and LDL refer to cholesterol concentration. See the [complete alias and code mappings](../daims_formats.py).
- The supported LOINC subset includes [basic metabolic panel components](https://loinc.org/24320-4/), [blood count components](https://loinc.org/58410-2/), [molar glucose](https://loinc.org/14749-6/), [molar creatinine](https://loinc.org/14682-9/), [CRP](https://loinc.org/1988-5/), [high-sensitivity CRP](https://loinc.org/30522-7/) and [HbA1c](https://loinc.org/4548-4/). Use individual test codes, not panel codes.

</details>

The [catalogue builder](../evaluation/build_lab_units.py) normalises names and micro symbols and retains units found in the source’s standard range text. This checks internal consistency only. Confirm the unit with the reporting laboratory.

[CDC biochemistry data](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BIOPRO_J.htm) and [NGSP guidance](https://ngsp.org/ifccngsp.asp) document alternative reporting units. For example, HbA1c can be reported as a percentage or in mmol/mol. Combining the two scales in one column requires harmonisation. The [NHANES test](../evaluation/nhanes_units.py) checks selected examples using public data. It does not validate the entire catalogue.

## Merged clinical and molecular data

Keep one row per observation. Mark the full row key, for example patient and visit. The following fields are optional.

| Field | Example | What DAIMS checks |
| --- | --- | --- |
| Match column | On the row for `assay_visit` (role `other`), enter `clinical_visit` | Optional exact comparison of independently retained linkage fields after trimming. Missing or different values trigger check 2. Matching keys alone cannot verify the measurements. |
| Derived from | On the row for `weight_g`, enter `weight_kg` | Identify the source of a derived predictor. Separate several names with semicolons. Check 14 identifies declared relationships separately. |
| Match ID | On the row for `assay_patient`, enter `clinical_patient` | Declare both columns as identifiers. DAIMS compares their values row by row after trimming spaces. Pair visit or specimen identifiers separately when available. |
| Transformation | `log2` | Document the transformation or normalisation applied to a measurement. Use `raw` for untransformed values. |
| Transformation column | `protein_method` | Name a column with the recorded method for each observation. Give this column the role `other`. DAIMS compares its labels with the declared transformation. |
| Composition group | `gut_species` | Use the same group name for every component of one complete set of nonnegative proportions or percentages. Use separate groups for different assays. |

Retain independently recorded IDs from each source. Matching labels cannot verify the underlying calculations or detect values moved without their IDs. If source IDs differ by design, reconcile them using a verified mapping before comparison.

For a declared group that sums to 1 or 100 in every row (absolute tolerance 0.000001), item 14 accounts for one expected dependency in the rank calculation. Use this field only for complete compositions, excluding selected subsets and log ratios. Pairwise checks still apply except for the expected relationship between two complementary components. Rank assessment requires more complete observations than remaining predictors and at most 256 remaining predictors.

If a variable varies but its interquartile range is zero, item 15 requests review of its distribution. This can occur when most microbial abundances are zero. Item 11 still checks declared bounds. DAIMS leaves every value unchanged.

### Interpreting screening findings

Check 15 uses the same three-interquartile-range rule across eligible measurements. It names skipped fields, highlights absolute sample skewness above 1 as a descriptive heuristic and summarises the month with the most flags for a single declared date index spanning several years. Monthly counts are descriptive and do not adjust for exposure or seasonality.

Check 22 recognises additional placeholders such as `?`, `not recorded` and `not collected` in structured fields unless listed as legitimate categories. Document actual reasons under **Missing reasons**. Coding alone cannot determine whether absence predicts an outcome.
