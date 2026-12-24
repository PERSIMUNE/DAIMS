# DAIMS checklist demonstration

These paired files exercise all 24 rules on 100 fictional visits. Use them to test the checklist and score. The records were constructed for software testing and have no clinical interpretation.

| File prefix | Passed | Failed | Awaiting evidence | Not applicable | Score |
| --- | ---: | ---: | ---: | ---: | ---: |
| unreviewed | 0 | 18 | 6 | 0 | Pending |
| reviewed | 24 | 0 | 0 | 0 | 100.0% |

These counts assume enhanced screening. In basic mode the reviewed example has 21 passes, zero failures and three blank results (18, 20 and 24). The score stays pending until screening is complete.

## Try the pair

1. Open the DAIMS dataset checklist with the screening dependencies installed.
2. Upload unreviewed-data.csv and unreviewed-dictionary.csv. Inspect the DAIMS Checklist sheet of the exported workbook.
3. Repeat with reviewed-data.csv and reviewed-dictionary.csv. Compare the notifications for the same check numbers.
4. To try the study guide, include the aggregate profile when exporting. Import one workbook at a time. The score does not select a model.

## How the pair was made

The reviewed reference uses the first 100 complete visits from the synthetic clinic example. The visit date exercises date formatting. An English collection note with a declared language exercises language detection. The smoking status field records 25 refusals using the declared reason label "refused". This tests whether the label is documented, without treating a refusal as an observed smoking status.

The unreviewed copy contains deliberate changes. The reference supplies the original values, which could not generally be recovered from the damaged file alone.

| Checks | Changes in the unreviewed copy |
| --- | --- |
| 1–6 | Undocumented column, duplicate visit, replacement character and predictor copies of the identifier and outcome |
| 7–11 | Text in a temperature value, missing marker, row with only an identifier, omitted age unit and extreme temperature |
| 12–15 | Invalid and rare outcome labels, pulse derived directly from age and extreme temperature |
| 16–20 | Impossible date, mixed decimal notation, Greek letter outside the declared Latin script, invalid outcome code and inconsistent label case |
| 21–24 | Non-numeric temperature, unexplained missing entries, predictor marked unavailable at prediction and a fictional email address |

A single change can trigger several checks. Items 13–15, 21, 22 and 24 need additional evidence in the unreviewed example. The counts describe checks, not independent data errors. They do not measure error detection accuracy, anonymisation or readiness for modelling.

## Reproduce

From the repository root with the checkout requirements installed, run the following command.

```sh
python -m evaluation.all_checks ../all-checks-output
```

The command exports both CSV pairs and both Excel reports and verifies the expected decisions. Run python check_guide.py to test the dashboard and workbook imports.
