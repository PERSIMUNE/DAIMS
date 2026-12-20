# Clinic visits and blood culture positivity

The question is whether information recorded just before blood collection can predict a positive blood culture from that encounter. Each of 3,000 fictional adults contributes one visit. All results are known after collection. A positive culture is the simulated laboratory endpoint. Clinical infection is not inferred.

Run `python examples/synthetic-infection/generate.py` from the repository root to reproduce the CSV. Ages, temperatures and pulses are independent uniform draws. An arbitrary logistic function generates 389 positive results. The coefficients and frequency are teaching choices with no clinical calibration. The file deliberately substitutes NA for 88 pulse readings without documenting reasons, exercising checks 8 and 22. These failures have one shared cause.

Use clinic-data.csv with clinic-dictionary.csv. Select the aggregate profile for the guide. The example uses a logistic regression baseline without requesting additional models. No sample size calculation, clinical model development or validation is implied. The 12-row clinic fixture is retained for hand inspection and software tests.
