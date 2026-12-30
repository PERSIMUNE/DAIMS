# Reproducing DAIMS results

[Install the app using pip](../docs/installation.md#installation-using-pip) and run the commands from the repository folder.

## Reproduce the checks

Use the [paired fictional datasets](../examples/all-checks/) to examine how the 24 checks respond to known changes. For the automated tests, use Node.js 22 or later.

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

## Optional multilingual screening

Install the [GLiNER option](../docs/installation.md#optional-language-models) and run these commands from the repository folder. Only the first command downloads model files.

```sh
python -c "from daims_screening import prepare_model; prepare_model('gliner')"
python -m evaluation.gliner_examples
```

The [synthetic examples](gliner_examples.py) include two notes with a fictional name and place and two controls per language in Arabic, Danish, English, Hindi and Persian. The local run used the [FP16 export of GLiNER Multi v2.1](https://huggingface.co/onnx-community/gliner_multi-v2.1/tree/6ddaeb9413b0e71ad8457da1aab378a165b24058), ONNX Runtime 1.24.4 and tokenizers 0.22.2 on a CPU. DAIMS counts a cell once per category when any valid span scores above 0.5.

Both categories were flagged in 10 of 10 positive notes. Four of 10 controls also triggered a flag. This small software test checks category presence at the cell level. It does not measure exact span accuracy or establish clinical performance. Check 24 leaves flagged results open for review.

## Laboratory scale advisory

Check 20 can identify a distributional pattern when individual readings have no unit labels. The screen checks for 1,000-fold differences in 281 catalogue entries expressed as mass or amount per volume. This corresponds to a [metric prefix change](https://www.nist.gov/pml/owm/metric-si-prefixes) such as mg/L to µg/L. It also checks [CDC conversion factors](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BIOPRO_J.htm) for serum or plasma glucose, creatinine, albumin, globulin, total protein, total cholesterol, uric acid and total calcium. The note does not determine the units, convert readings or change the score. It can appear alongside a pass for consistent labels.

The screen requires a recognised full name, no companion unit column, and either no dictionary unit or a recognised concentration unit. Specific pairs require one of the two scales if a unit is declared. All nonmissing observations must parse as positive finite numbers. The largest eligible gap on the log scale must be at least log(2). Each side must contain at least 50 observations, 10% of the sample and eight distinct values. The absolute log difference between the observed and expected ratios must be at most log(1.10) for the medians and log(1.15) for both corresponding quartiles. These are exploratory DAIMS settings. They can miss small subgroups, overlapping distributions and changes in patient mix.

Download the [2015–16 chemistry](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2015/DataFiles/BIOPRO_I.xpt), [2015–16 HbA1c](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2015/DataFiles/GHB_I.xpt), [2017–18 chemistry](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BIOPRO_J.xpt) and [2017–18 HbA1c](https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/GHB_J.xpt) files into one directory. Run `python -m evaluation.scale_screen DIRECTORY` from the repository root.

The [reproduction script](scale_screen.py) samples 100 columns per analyte and survey cycle for each condition. Samples can overlap. The counts measure flags per column, not patient-level accuracy.

Of 13 chemistry measurements tested, we retained eight for specific unit pairs. Each flagged at least 86 of 100 mixed columns in each tested condition and survey cycle. Total bilirubin and triglycerides gave inconsistent results. Iron, phosphorus and blood urea nitrogen showed no separation under this rule. Selection and evaluation used the same data, so these results are exploratory.

| Condition for the eight retained pairs | Columns flagged |
|---|---:|
| 10% of 500 readings replaced with paired values in the other unit | 1,550/1,600 |
| 50% replaced | 1,585/1,600 |
| One unit throughout, both scales tested separately | 0/3,200 |
| One unit, lowest and highest 100 of 500 readings | 0/1,600 |
| One unit, equal samples from the bottom and top HbA1c deciles | 0/1,600 |
| One unit, simulated threefold difference between groups | 0/1,600 |
| One unit, simulated difference equal to the conversion factor | 1,585/1,600 |

The last condition deliberately reproduces the mathematical signature of a unit change without changing units. The screen cannot distinguish those mechanisms.

In a separate test of the 1,000-fold rule across all 13 measurements, multiplying half the readings by 1,000 triggered 2,467 of 2,600 columns. None of the 7,800 uniform or HbA1c subgroup controls triggered the rule. The other catalogue entries were tested for software routing only. These simulations do not establish clinical accuracy or the probability that a flagged column contains errors.

## Manuscript comparison

Run `python -m evaluation.manuscript` for the simulated clinic, nine changes and timing comparison. The [script](manuscript.py) lists the versions used. For the Wisconsin sensitivity analyses, supply the path to the original Kaggle version 2 ZIP archive as the final argument. The script checks the CSV digest before analysis. Processing times vary by hardware and workload.

## Manuscript evaluation for DAIMS v1.4.0

Run [the combined analysis](manuscript_v14.py) from the repository root with Python 3.11 and Node.js. The module lists the comparison package versions. To reproduce the original software environment, copy the module into the evaluation directory of a v1.4.0 checkout and install the project there.

Use the hospital and influenza files described above, [Kaggle version 2](https://www.kaggle.com/datasets/uciml/breast-cancer-wisconsin-data/versions/2) and the [original UCI Wisconsin archive](https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic). Keep the ZIP files compressed.

```sh
python -m evaluation.manuscript_v14 ../Kaggle-v2.zip ../296.zip ../flu.csv ../UCI-Wisconsin.zip
```

With no file arguments the module runs the simulated examples and seasonal tests. With all four files it also compares the two Wisconsin distributions, checks report transfer and evaluates 490 paired comparisons across 20 rules. Each pair tests one deliberately introduced discrepancy against its control. The same records can contribute to different rules. Timing results vary by computer. Revised FluNet counts can cause a checksum mismatch. The laboratory scale analysis runs separately as described above.

### Matched software comparison

The clinic output lists Pydantic per record, Pandera, DAIMS changes relative to the control, and Pydantic with a batch uniqueness check. Two column reorders are negative controls. The other seven changes are discrepancies.

The public comparison reuses 160 of the 490 pairs. All three sources test undeclared columns, duplicate keys, nonnumeric entries and nonfinite numbers. Additional tests cover length of stay (hospital), calendar dates (influenza) and category membership (hospital and Wisconsin). Each applicable rule uses ten groups. The same group can serve as a control for several rules. The output groups results by source and by rule. DAIMS reports the targeted item. Pydantic and Pandera validate the same tables with the shared constraints enabled. Counts describe these configurations and changes only.

### Item-level results and comparison

For Table 3, use the full command above. Read the numbered results for Original example, Corrected example, Hospital as supplied (50 columns), Denmark and original (Kaggle Wisconsin). The percentage is 100 × passes / (passes + failures). Items 13–15 are advisory. Their internal Fail and Pass marks appear as Flag and Clear in the displayed results.

For the experimental part of Table 4, run `python -m evaluation.manuscript_v14` without data files. [The probes](probes.py) define a simulated control and one change per item. Each trial starts from the same control. The DAIMS assertions check the targeted item. The next 24 lines show acceptance of the control and modified input for Pydantic and Pandera respectively (True False True False). These are examples of rule implementation, not independent samples for estimating accuracy.

- B denotes a packaged assessment using the data and relevant metadata. DAIMS applies its checklist to the table and dictionary.
- C denotes a supplied constraint, including schema, type, pattern, bounds, uniqueness or allowed values. For items 10 and 23 the validators operate on selected dictionary fields. Item 18 uses an ASCII pattern and item 22 requires a nonempty field. These constraints address only the specific changes tested.
- X denotes a custom function used in this implementation. See `validate_example` for Pydantic (2, 4, 5, 6, 9, 13–15, 24) and Pandera (5, 6, 9, 13–15, 21, 24). Other implementations are possible.

The remaining columns are a manual documentation review. P denotes a related procedure with a different criterion. A dash means no match was identified in the sources reviewed. We considered documented constraints applied to the relevant field, including dictionary fields, without assuming arbitrary custom code.

- [Profiling alerts](https://docs.profiling.ydata.ai/latest/getting-started/concepts/) include duplicates, correlations and infinite values. A uniqueness summary differs from enforcing a key.
- [Great Expectations](https://greatexpectations.io/expectations/) includes schema, uniqueness, set, pattern, date and range expectations. Comparing pairs of values differs from testing whether entire columns are copies.
- [AIDRIN](https://aidrin.readthedocs.io/en/latest/web_usage.html) describes duplicate detection, unit metadata audits, configurable constraints and correlations. Its 1.5 IQR threshold differs from the 3 IQR example.
- [dataquieR](https://cran.r-project.org/web/packages/dataquieR/dataquieR.pdf) documents structural checks, duplicate IDs and content, unit missingness (missing observations), limits, inadmissible categories and outlier assessments.

The tasks were selected from DAIMS. The comparison does not measure total functionality, ease of use or setup time.
