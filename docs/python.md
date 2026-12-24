# Using DAIMS in Python

Follow the [pip installation instructions](installation.md#installation-using-pip). Run this example from the DAIMS repository folder. It preserves the original missing-value codes and exports the [simulated clinic visits](../examples/synthetic-infection/) checklist to Excel.

```python
import pandas as pd
from daims import review_dataset
from daims_profile import profile
from daims_review import export_review

folder = "examples/synthetic-infection"
data, dictionary = [pd.read_csv(f"{folder}/clinic-{k}.csv", dtype=str, keep_default_na=False)
                    for k in ("data", "dictionary")]
report = review_dataset(data, dictionary, original_text=True)
print(report.checklist)
with pd.ExcelWriter("clinic.xlsx", engine="xlsxwriter") as writer:
    export_review(writer, report, profile=profile(data, dictionary))
```

Run `daims-guide guide.html` to create the standalone guide, then open it in a browser and import `clinic.xlsx`.

With the English model installed, pass `english_entities=True` to `review_dataset` to screen for names and places. To record a supported decision for a blank result, use `daims_review.resolve(report, number, result, note)` before exporting.

The original `validate_dataset` function retains legacy results for reproducibility. Use `review_dataset` for current decisions and exports.
