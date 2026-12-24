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

DAIMS recognises continuous features and outcomes named with a specimen (serum or plasma) and one of six tests (glucose, creatinine, calcium, sodium, potassium or chloride). Either order works, for example `serum_glucose` or `glucose_plasma`. Bare names and derived measures such as `glucose_change` are skipped.

Check 10 suggests [common units from UCSF Health](https://www.ucsfhealth.org/care/medical-tests/basic-metabolic-panel) when units are missing. Check 11 highlights negative readings. Check 20 highlights selected unit mismatches, such as `mg` alone for a concentration. These notes do not change scores or convert values. Other units and magnitudes may still need verification against the source laboratory.
