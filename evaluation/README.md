# How DAIMS scores the checklist

The app and the Python option `automatic=True` run 24 checks. Checks 13–15 describe category frequencies, predictor dependencies and extreme values. They are advisory. The other 21 checks contribute equally when assessed.

| Result | Meaning | Scoring |
| --- | --- | --- |
| Pass | The screening rule was met. | Counts as a pass |
| Fail | A finding needs review or required documentation is missing. | Counts as a failure |
| Flag or Clear | An advisory check found a pattern or found none in the assessed fields. | Excluded |
| N/A | The check does not apply or screening was incomplete. Findings explain why. | Excluded |

**Score = 100 × passed checks / (passed + failed checks).** Report the number of scored checks alongside the percentage. DAIMS leaves the data unchanged.

With name and place screening off, the original clinic example has 12 passes, six failures and three N/A results (12/18). It also has one advisory flag and two clear advisory checks. The corrected example has 18 passes, three N/A results and three clear advisory checks (18/18). Both use 3,000 simulated visits. The guide uses the corrected version.

The [Python API](../docs/python.md) also retains the earlier review workflow for existing scripts. Its blank results require supporting evidence before scoring.

A high score cannot establish anonymity, clinical validity or suitability for a particular model.

[How the 24 checks work](../guide/evidence.md) · [Data dictionary fields](../docs/dictionary.md)

Use the v1.4.0 or newer guide to import updated workbooks. It also reads v1.3.0 reports. Compare scores only when the scoring rules and assessed items agree.
