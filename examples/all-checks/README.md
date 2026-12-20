# DAIMS checklist demonstration

These paired files exercise all 24 rules on 100 fictional visits. Use them to test the checklist and score. The records were constructed for software testing and have no clinical interpretation.

| File prefix | Passed | Failed | Not applicable | Score |
| --- | ---: | ---: | ---: | ---: |
| unreviewed | 0 | 24 | 0 | 0.0% |
| reviewed | 24 | 0 | 0 | 100.0% |

## Try the pair

1. Open the DAIMS dataset checklist with the screening dependencies installed. Leave optional English name and place recognition off.
2. Upload unreviewed-data.csv and unreviewed-dictionary.csv. Inspect the Results sheet of the exported workbook.
3. Repeat with reviewed-data.csv and reviewed-dictionary.csv. Compare the notifications for the same check numbers.
4. To try the study guide, include the aggregate profile when exporting. Import one workbook at a time. The score does not select a model.

## How the pair was made

The reviewed reference uses the first 100 complete visits from the synthetic clinic example. The visit date exercises date formatting. A standard English collection note exercises language detection. The smoking status field records 25 refusals using the declared reason label "refused". This tests whether the label is documented, without treating a refusal as an observed smoking status.

The unreviewed copy contains deliberate changes. The reference supplies the original values, which could not generally be recovered from the damaged file alone.

| Checks | Changes in the unreviewed copy |
| --- | --- |
| 1–6 | Undocumented column, duplicate visit, non-ASCII identifier and misplaced identifier and outcome |
| 7–11 | Text in a temperature value, missing marker, row with only an identifier, omitted age unit and extreme temperature |
| 12–15 | Invalid and rare outcome labels, pulse derived directly from age and extreme temperature |
| 16–20 | Impossible date, decimal comma, Greek letter in an identifier, invalid outcome code and inconsistent label case |
| 21–24 | Non-numeric temperature, unexplained missing entries, predictor marked unavailable at prediction and a fictional email address |

A single change can trigger several checks. Removing only the undocumented column restores check 1 and leaves 23 failures. The two scores illustrate the limits of the scale. They do not measure error detection accuracy, anonymisation or readiness for modelling.

## Reproduce

From the repository root with the checkout requirements installed, run the following command.

```sh
python -m evaluation.all_checks ../all-checks-output
```

The command exports both CSV pairs and both Excel reports and verifies the expected decisions. Run python check_guide.py to test the dashboard and workbook imports.
