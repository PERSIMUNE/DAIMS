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
report = review_dataset(data, dictionary, automatic=True, original_text=True)
print(report.checklist)
with pd.ExcelWriter("clinic.xlsx", engine="xlsxwriter") as writer:
    export_review(writer, report, profile=profile(data, dictionary))
```

Run `daims-guide guide.html` to create the standalone guide, then open it in a browser and import `clinic.xlsx`.

To include names and places in Check 24, prepare the selected models once while online. This example uses English and Danish.

```python
from daims_screening import prepare_model

languages = ("en", "da")
for code in languages:
    prepare_model(code)

report = review_dataset(data, dictionary, automatic=True, original_text=True, entity_languages=languages)
```

For multilingual screening, install the [GLiNER option](installation.md#optional-language-models) and use `languages = ("gliner",)` in the example above. Use the same preparation loop before running the checklist. Only setup requires a network connection.

Supported language-specific codes are Chinese (`zh`), Danish (`da`), Dutch (`nl`), English (`en`), French (`fr`), German (`de`), Italian (`it`), Japanese (`ja`), Korean (`ko`), Norwegian Bokmål (`nb`), Polish (`pl`), Portuguese (`pt`), Spanish (`es`) and Swedish (`sv`).

The examples above use the same automatic rules as Streamlit. For compatibility with earlier scripts, omitting `automatic=True` retains the evidence review workflow. In that workflow, to document a decision for a blank result, use `daims_review.resolve(report, number, result, note)` before exporting.

The original `validate_dataset` function retains legacy results for reproducibility. Use `review_dataset` for current decisions and exports.

### Automatic score

With `automatic=True`, use `daims_review.assessment_counts(report.checklist["Mark if true"])` on the original series to exclude advisory items. For compatibility the raw column uses Fail for a triggered rule and Pass for an untriggered rule. The advisory indices are in `report.checklist.attrs["advisory_items"]`. Use `daims_review.results_table(report)` for the displayed Flag and Clear labels. N/A is excluded throughout. The older assisted workflow retains its own scoring.
