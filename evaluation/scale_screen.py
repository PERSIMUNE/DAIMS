"""Reproduce the scale screen evaluation with python -m evaluation.scale_screen DIRECTORY.

Supply CDC NHANES BIOPRO_I.xpt and GHB_I.xpt (2015–16), plus BIOPRO_J.xpt
and GHB_J.xpt (2017–18).
No records are written. Counts refer to sampled columns, not individual patients.
"""

from pathlib import Path
import sys

import numpy as np
import pandas as pd

from daims_formats import SCALE_PAIRS, scale_signal


FIELDS = {
    "glucose": ("LBDSGLSI", "LBXSGL"),
    "creatinine": ("LBXSCR", "LBDSCRSI"),
    "albumin": ("LBXSAL", "LBDSALSI"),
}


def run(root, repeats=100):
    rng = np.random.default_rng(20261225)
    subgroup_rng = np.random.default_rng(42)
    for cycle in ("I", "J"):
        data = pd.read_sas(root / f"BIOPRO_{cycle}.xpt")
        ghb = pd.read_sas(root / f"GHB_{cycle}.xpt")
        cohort = data.merge(ghb, on="SEQN", validate="one_to_one")
        for name, fields in FIELDS.items():
            factor = SCALE_PAIRS[name][2]
            pairs = data[list(fields)].dropna().to_numpy()
            ranked = cohort[[*fields, "LBXGH"]].dropna().sort_values("LBXGH")
            tails_by_ghb = ranked[fields[0]].to_numpy()
            decile = len(ranked) // 10
            hits = np.zeros(8, dtype=int)
            for _ in range(repeats):
                rows = pairs[rng.choice(len(pairs), 500, replace=False)]
                a, b = rows.T
                # Homogeneous, tail-enriched, and synthetic single-unit controls.
                ordered = np.sort(a)
                tails = np.r_[ordered[:100], ordered[-100:]]
                distinct = np.r_[a[:250], 3 * a[250:]]
                # Deliberately indistinguishable populations, no unit change.
                mimic = np.r_[a[:250], factor * a[250:]]
                # Contrast two actual subgroups using the same measurement unit.
                groups = np.r_[subgroup_rng.choice(tails_by_ghb[:decile], 250, replace=False),
                               subgroup_rng.choice(tails_by_ghb[-decile:], 250, replace=False)]
                for i, x in enumerate([a, b, tails, distinct, mimic,
                                       np.r_[a[:450], b[450:]], np.r_[a[:250], b[250:]], groups]):
                    hits[i] += scale_signal(x, factor)
            print(cycle, name, "uniform A/B, tails, 3x, mimic, 10%, 50%, HbA1c extremes:", *hits,
                  "per", repeats)


if __name__ == "__main__":
    run(Path(sys.argv[1]))
