# How DAIMS scores the checklist

The app and the Python option `automatic=True` apply 24 equally weighted screening rules.

| Result | Meaning | Scoring |
| --- | --- | --- |
| Pass | The screening rule was met. | Counts as a pass |
| Fail | A finding needs review or required documentation is missing. | Counts as a failure |
| N/A | The check does not apply or screening was incomplete. Findings explain why. | Excluded |

**Score = 100 × passed checks / (passed + failed checks).** Report the number of scored checks alongside the percentage. DAIMS leaves the data unchanged.

With name and place screening off, the original clinic example has 14 passes, seven failures and three N/A results. The corrected example has 21 passes and three N/A results. Both use 3,000 simulated visits. The guide uses the corrected version.

The [Python API](../docs/python.md) also retains the earlier review workflow for existing scripts. Its blank results require supporting evidence before scoring.

A high score cannot establish anonymity, clinical validity or suitability for a particular model.

[How the 24 checks work](../guide/evidence.md) · [Data dictionary fields](../docs/dictionary.md)
