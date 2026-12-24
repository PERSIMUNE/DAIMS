# How DAIMS scores the checklist

DAIMS assesses 24 items. Each applicable item has the same weight.

| Result | Meaning | Contribution to the score |
| --- | --- | --- |
| Pass | The available evidence meets the requirement within the scope of the check. | Numerator and denominator |
| Fail | The available evidence shows a violation. | Denominator only |
| Not applicable | The requirement does not apply to these data. | Excluded |

**Score = 100 × passed checks / (passed + failed checks).** A blank means the evidence is insufficient to decide. DAIMS reports completion and withholds the score until every applicable check is resolved. There is no score if none apply.

In the [simulated clinic visits example](../examples/synthetic-infection/), 21 checks pass and two are inapplicable. The remaining check (22) asks whether the reasons for missing values are documented. The example records 88 missing pulse readings without explaining why they are missing, so DAIMS leaves that result blank and withholds the score. Correct the source files or record a decision and its supporting evidence in the app. A high score cannot establish anonymity, clinical validity or suitability for a particular model.

[Scientific rationale and sources](../guide/evidence.md) · [Comparison and reproducibility example](comparison.md)

## Technical reference

Run commands from the repository root.

<details>
<summary>Local setup and Python API</summary>

## Local setup

If macOS cannot open the start file by double-clicking, open Terminal in the extracted folder and run `sh "Start DAIMS.command"`. The macOS and Linux launchers use curl, tar and a SHA-256 utility. The Windows launcher uses PowerShell. If your organisation restricts software installation, consult your IT team.

The launchers download uv, locate or install Python 3.11 and set up a private environment in `.daims-local`. Each launch checks that the language, identifier and unit detectors load. For a new release, extract a fresh folder.

## Run the checks in Python

This source preview (0.2.0a3) uses the revised 24 checks. From the extracted source folder, use Python 3.11 and run the following commands.

```sh
python -m pip install ".[app]"
daims-app
```

For Python and standalone HTML only, omit `[app]`. Install `[screening]` for enhanced detectors without Streamlit. The English name and place model is optional and separate. To generate a standalone guide, run `daims-guide guide.html`. Use a new filename.

Run the clinic example from the extracted folder.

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

Import the resulting workbook into the standalone guide. The original `validate_dataset` API retains legacy results for reproducibility. Use `review_dataset` for current decisions and exports.

</details>

<details>
<summary>Screening settings, data dictionary fields and limitations</summary>

The configurable 5% rare-category threshold and absolute correlation cutoff of 0.999 are screening choices. Investigate flagged values before excluding or changing them.

| Item | Evidence and limitations |
| --- | --- |
| 16 | Add **Date format** to the dictionary for each date column. Use fixed-width numeric dates such as `%Y-%m-%d` or `%d-%m-%Y %H:%M%z` (offset such as +0100). Values must round-trip exactly after trimming. Named zones and ambiguous formats need review. |
| 17 | Set **Decimal separator** to point or comma. Optionally add **Thousands separator** (point, comma or space) with a different explicit decimal mark. With no declaration, consistent unambiguous decimals such as 38,5 or 38.5 are accepted per field. For values like 1.234, DAIMS infers the decimal mark only when at least two distinct unambiguous fractional strings support the same convention in that field and all values fit it. This heuristic cannot detect every mixture of conventions. Declare separators when known. Use quotes around comma-containing values in comma-delimited CSV. Grouping uses blocks of three. Signs and exponents are supported. Dictionary bounds retain point notation. Unresolved conversions may prevent dependent checks from passing. |
| 18 | Use **Expected languages** for prose, e.g. en;da, and optionally **Expected scripts**, e.g. Latin;Greek. Language estimates use offline Lingua with a 50-letter minimum and relative distance 0.25. Script indicators use Unicode letter name prefixes, mapping CJK to Han. These indicators are approximate and cannot verify language, translation quality or coverage of every writing system. |
| 19 | Optionally provide **Approved codes** as a case-sensitive semicolon-separated list per variable. Check 12 reuses these codes exactly when the category list is blank. Check 19 still requires approved codes. Verify the source and version separately. No terminology service is queried. |
| 20 | Review possible unit suffix changes, case variants and missing units. Pint compares simple unit symbols and ratios against the declared units. It does not convert values or verify terminology. Confirm definitions across sites and periods separately. |
| 21 | Test finite numeric parsing and chronological order. Supply **Not before** with the preceding date field name. Check 11 assesses bounds and check 15 screens for extremes independently. |
| 22 | Counts of missing markers, selected English labels and optional semicolon-separated **Missing reasons** in the dictionary prompt investigation. The mechanism cannot be inferred from those counts. |
| 23 | Review repeated identifiers and potentially administrative or post-index predictors. Set **Available at prediction** to **no** for known late features. |
| 24 | Selected field names, local Microsoft Presidio recognizers for phone numbers (Denmark, US, UK and explicit international prefixes), payment cards, international bank account numbers and network addresses, email-validator with DNS lookups disabled and python-stdnum for Danish CPR numbers. Phone detection skips standalone decimal measurements in continuous fields without identifier roles or sensitive names. A misclassified telephone number using a decimal separator could be missed. Other identifier detectors still run. A format match does not establish identity. Values verified against a declared date format are skipped by the contact pattern. Date field names are still screened. Dates and combinations of fields can identify people. False positives and omissions are possible. |

Numeric IDs can resemble telephone numbers. DAIMS reports this overlap separately and requires confirmation of the source of the IDs.

Optional English free-text screening uses a locally installed, spaCy-compatible `en_core_web_sm` model. The local launchers install this model automatically. For a manual installation, install it in the approved environment with `python -m spacy download en_core_web_sm` before using data. The app uses the model automatically when it and the screening dependencies are available. In Python pass `english_entities=True`. The English name and place detector skips compact codes consisting of a single ASCII letter followed by digits. Structured identifier checks still run on these values. DAIMS never downloads a model during screening. This general English model can miss clinical names, non-English text and indirect identifiers. Screening is not de-identification.

Set **Row key** to **yes** for each field that identifies one observation. Without this declaration the app checks identifier fields together with the time index if supplied. Repeated person identifiers alone require confirmation of the observation unit. Declare predictor availability with **Available at prediction**. A one-to-one mapping between a predictor and a repeated outcome warrants investigation of their origin and timing. A negative screen cannot rule out leakage.

Preserve original missing markers by using `pd.read_csv(path, dtype=str, keep_default_na=False)`. List field-specific reasons such as refused under **Missing reasons**. Retain the source file for verification. The analysis copy excludes those reasons from measurements. Check 8 tests consistency within each field. Check 22 asks whether missingness has been documented. Do not invent a reason to complete the checklist.

For a blank result, provide missing inputs and rerun the checklist or open **Supporting evidence and decisions**. Choose Pass or Fail and supply a note documenting the evidence. In Python use `daims_review.resolve(report, number, result, note)`. Notes alone cannot change a result. Export again after making a decision. Findings retain the original screening information. Use the same version of the guide to import the workbook.

</details>

<details>
<summary>Reproduce the software tests and public examples</summary>

## Reproduce the checks

Use the [paired fictional datasets](../examples/all-checks/) to examine how the 24 checks respond to known changes. For the automated tests, install the app dependencies above and use Node.js 22 or later.

```sh
python -m unittest discover -s tests
python check_guide.py
python -m evaluation.probes > ../new-probes.json
```

The Python suite checks individual rules. The integration test compares the Streamlit and Excel workflows. The probes introduce one targeted problem per check. These tests assess software behaviour. They cannot establish clinical validity.

## Rebuild the public guide examples

The examples use the UCI hospital readmissions dataset and a weekly Danish influenza series from WHO FluNet. The WHO export changes over time. The reproduction script checks the selected series against its recorded SHA-256 digest and stops if the series has changed.

```sh
curl -fL 'https://archive.ics.uci.edu/static/public/296/diabetes+130-us+hospitals+for+years+1999-2008.zip' -o ../296.zip
curl -fL 'https://xmart-api-public.who.int/FLUMART/VIW_FNT?$format=csv' -o ../flu.csv
python -m evaluation.public_reports ../296.zip ../flu.csv ../reports
```

</details>

## Published work citing DAIMS

| Research area | Citing publication |
| --- | --- |
| Cancer research | [Machine learning and deep learning in glioblastoma: systematic review and meta-analysis](https://doi.org/10.1007/s12672-025-03303-7) |
| Cancer research | [Testicular cancer relapse prediction](https://doi.org/10.1111/andr.70195) |
| Gynecologic diagnostics | [Optical coherence tomography and AI in gynecologic diagnostics](https://www.authorea.com/doi/full/10.22541/au.176790712.29291970) |
| Clinical data preparation | [From medical records to AI-ready datasets: a practical guide](https://www.mdpi.com/2077-0383/15/16/6297) |
| Healthcare AI | [Responsible foundation models for healthcare](https://doi.org/10.1201/9781003737810-7) |
| Pharmaceutical data quality | [Evaluating data fitness for AI: the PAIR framework](https://sarcouncil.com/2025/07/evaluating-data-fitness-for-ai-in-pharmaceutical-applications-the-pair-framework) |
| Dataset documentation | [From reflection to repair: a scoping review of dataset documentation tools](https://doi.org/10.1145/3772318.3791344) |
| Scientific software and physics | [Scientific software development in the AI era: reproducibility, MLOps, and soft matter physics](https://doi.org/10.3389/fphy.2025.1711356) |
| Responsible AI and risk management | [Open problems in frontier AI risk management](https://arxiv.org/abs/2604.25982) |
| Responsible AI and risk management | [Engineering trustworthy AI: the VERITAS framework](https://ieeexplore.ieee.org/abstract/document/11662190/) |
| Document processing and automation | [Automated data extraction from documents using AI](https://run.unl.pt/server/api/core/bitstreams/d44147b1-0557-4deb-bba3-065cee392bed/content) |
