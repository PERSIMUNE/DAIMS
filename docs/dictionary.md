# Data dictionary fields

Each row describes one dataset column. The [clinic dictionary](../examples/synthetic-infection/clinic-dictionary.csv) shows how the fields correspond to the [clinic dataset](../examples/synthetic-infection/clinic-data.csv).

## Required fields

| Field | Example | Meaning |
| --- | --- | --- |
| Variable Name | `pulse` | Matching dataset column name |
| Role | `feature` | Identifier, feature, outcome or other |
| Variable Type | `continuous` | Continuous, categorical or date and time |

## Optional fields

Include the fields relevant to each variable.

| Field | What to enter |
| --- | --- |
| Description | What the variable measures |
| Row key | `yes` for each column that jointly identifies an observation |
| Units | A measurement unit such as `beats/min` or `unitless` |
| Unit column | Optional name of a column containing the unit for each reading |
| Categories or range | Allowed categories or numeric bounds, using points for decimal bounds |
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
- The offline [catalogue](../guide/lab_units.json) includes 438 full measurement names adapted from [PurpleDaisy’s Clinical Biomarker Encyclopedia](https://github.com/purpledaisy-studio/clinical-biomarkers) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use the full name, for example `fasting_blood_glucose`. Spaces, underscores and hyphens are interchangeable. DAIMS also recognises the exact labels `ALT`, `AST`, `ALP`, `GGT`, `BUN`, `HbA1c` and `hs-CRP`. It skips ambiguous abbreviations and derived names such as `ALT_change`.

The [catalogue builder](../evaluation/build_lab_units.py) normalises names and micro symbols and retains units found in the source’s standard range text. This checks internal consistency only. Confirm the unit with the reporting laboratory.

[CDC biochemistry data](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BIOPRO_J.htm) and [NGSP guidance](https://ngsp.org/ifccngsp.asp) document alternative reporting units. For example, HbA1c can be reported as a percentage or in mmol/mol. Combining the two scales in one column requires harmonisation. The [NHANES test](../evaluation/nhanes_units.py) checks selected examples using public data. It does not validate the entire catalogue.
