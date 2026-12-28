# Clinic visits and blood culture positivity

The question is whether information recorded just before blood collection can predict a positive blood culture from that encounter. Each of 3,000 fictional adults contributes one visit. All results are known after collection. A positive culture is the simulated laboratory endpoint. Clinical infection is not inferred.

Run `python examples/synthetic-infection/generate.py` from the repository root to reproduce the CSV. Ages, temperatures and pulses are independent uniform draws. An arbitrary logistic function generates 389 positive results. The coefficients and frequency are teaching choices with no clinical calibration. The file uses NA for 88 pulse readings without documenting why they are missing.

Use clinic-data.csv with clinic-dictionary.csv. In automatic mode, check 8 passes because the marker is consistent. Check 22 fails because the reasons are missing.

The app uses these files to create two examples. **Original data** introduces a range error, a misspelled outcome and an omitted unit. **Corrected data** restores the original values and supplies two simulated reasons for the missing pulse readings. These examples illustrate software behaviour only.
