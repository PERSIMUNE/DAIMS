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
