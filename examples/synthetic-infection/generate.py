"""Generate fictional observations for software demonstration only."""

import csv
from math import exp
from pathlib import Path
from random import Random


def generate():
    rng = Random(2319)
    with Path(__file__).with_name("clinic-data.csv").open("w", newline="") as file:
        out = csv.writer(file, lineterminator="\n")
        out.writerow(
            ["case_id", "age_years", "temperature_c", "pulse", "culture_positive"]
        )
        for i in range(3000):
            age = rng.randint(18, 90)
            temp = round(rng.uniform(36, 40), 1)
            pulse = rng.randint(60, 130)
            # Arbitrary teaching parameters with no clinical interpretation.
            logit = -2 + 0.012 * (age - 55) + 0.5 * (temp - 38) + 0.013 * (pulse - 95)
            label = "yes" if rng.random() < 1 / (1 + exp(-logit)) else "no"
            out.writerow(
                [
                    f"C{i+1:04d}",
                    age,
                    temp,
                    "NA" if rng.random() < 0.03 else pulse,
                    label,
                ]
            )


if __name__ == "__main__":
    generate()
