# How DAIMS scores the checklist

DAIMS assesses 24 items. Each applicable item has the same weight.

| Result | Meaning | Contribution to the score |
| --- | --- | --- |
| Pass | The available evidence meets the requirement within the scope of the check. | Numerator and denominator |
| Fail | The available evidence shows a violation. | Denominator only |
| Not applicable | The requirement does not apply to these data. | Excluded |

**Score = 100 × passed checks / (passed + failed checks).** A blank means the evidence is insufficient to decide. DAIMS reports completion and withholds the score until every applicable check is resolved. There is no score if none apply.

In the [simulated clinic visits example](../examples/synthetic-infection/), 21 checks pass and two are inapplicable. The remaining check (22) asks whether the reasons for missing values are documented. The example records 88 missing pulse readings without explaining why they are missing, so DAIMS leaves that result blank and withholds the score.

For a blank result, update the source files or record a Pass or Fail under **Supporting evidence and decisions** with a note explaining the evidence. Export the workbook again to include the decision.

A high score cannot establish anonymity, clinical validity or suitability for a particular model.

[How the 24 checks work](../guide/evidence.md) · [Data dictionary fields](../docs/dictionary.md)
