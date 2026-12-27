"""Merged clinical and molecular measurements, with synthetic provenance."""
import unittest
from io import BytesIO

import numpy as np
import pandas as pd

from daims_review import review_dataset, export_review


class MergedData(unittest.TestCase):
    def setUp(self):
        rng = np.random.default_rng(42)
        ids = [f"P{i//2}" for i in range(100)]
        self.data = pd.DataFrame(dict(
            patient=ids, source_patient=ids, visit=["a", "b"] * 50,
            pulse=rng.integers(61, 93, 100), protein=rng.random(100),
            method="log2", taxon_a=[0]*90 + [0.1]*10, taxon_b=rng.random(100)*0.7,
        ))
        self.data["taxon_c"] = 1 - self.data.taxon_a - self.data.taxon_b
        self.data = self.data.astype(str)
        self.dd = pd.DataFrame([
            [k, "identifier" if i < 3 else "other" if k == "method" else "feature",
             "categorical" if i < 3 or k == "method" else "continuous",
             "unitless", "0;100", "yes" if k in ("patient", "visit") else "",
             "patient" if k == "source_patient" else "",
             "microbes" if k.startswith("taxon") else "",
             "log2" if k == "protein" else "", "method" if k == "protein" else ""]
            for i, k in enumerate(self.data)
        ], columns=["Variable Name", "Role", "Variable Type", "Units",
                    "Categories or range", "Row key", "Match ID", "Composition group",
                    "Transformation", "Transformation column"])

    def run_checks(self):
        before = self.data.copy()
        result = review_dataset(self.data, self.dd, original_text=True)
        pd.testing.assert_frame_equal(before, self.data)
        self.status = result.checklist["Mark if true"]
        self.note = result.checklist["Notification"]
        return result

    def test_matched(self):
        report = self.run_checks()
        for item in (1, 2, 4, 10, 14):
            self.assertEqual(self.status[item], "Pass", self.note[item])
        self.assertIn("fixed sum", self.note[14])
        self.assertIn("Zero interquartile", self.note[15])
        self.assertNotIn("10/100", self.note[15])
        self.assertEqual(self.status[15], "")
        with pd.ExcelWriter(BytesIO(), engine="xlsxwriter") as writer:
            export_review(writer, report)

    def test_mismatch_and_transformation(self):
        self.data.loc[0, "source_patient"] = "PRIVATE"
        self.data.loc[1, "method"] = "raw"
        self.run_checks()
        for n in (2, 20):
            self.assertEqual(self.status[n], "Fail", self.note[n])
            self.assertIn("data row", self.note[n])
            self.assertNotIn("PRIVATE", self.note[n])

    def test_missing(self):
        self.data.loc[0, "source_patient"] = ""
        self.data.loc[1, "method"] = ""
        self.run_checks()
        self.assertEqual(self.status[2], "")
        self.assertEqual(self.status[20], "")

    def test_unexplained_dependencies(self):
        self.data["protein"] = self.data.pulse
        self.run_checks()
        self.assertEqual(self.status[4], "Fail")
        self.assertEqual(self.status[14], "")
        self.assertIn("pulse", self.note[14])

    def test_bad_total(self):
        self.data.loc[0, "taxon_c"] = "0.94"
        self.run_checks()
        self.assertEqual(self.status[14], "")
        self.assertIn("totals", self.note[14])

    def test_wide(self):
        self.data = self.data.iloc[:4].copy()
        self.run_checks()
        self.assertIn("Pairwise screening only", self.note[14])
        self.assertEqual(self.status[14], "")

    def test_mapping(self):
        self.dd.loc[1, "Match ID"] = "unknown"
        self.dd.loc[4, "Transformation"] = ""
        self.run_checks()
        self.assertEqual(self.status[1], "Fail")
        self.assertEqual(self.status[10], "Fail")

    def test_complementary_percentages(self):
        self.dd.loc[8, "Composition group"] = ""
        self.data["taxon_a"] = [str(x) for x in range(100)]
        self.data["taxon_b"] = [str(100-x) for x in range(100)]
        self.run_checks()
        self.assertEqual(self.status[14], "Pass", self.note[14])

    def test_visit_swap_requires_independent_visit_id(self):
        self.data["source_visit"] = self.data.visit
        self.dd.loc[len(self.dd)] = ["source_visit", "identifier", "categorical",
                                    "unitless", "", "", "visit", "", "", ""]
        self.data.loc[0, "source_visit"] = "b"
        self.run_checks()
        self.assertEqual(self.status[2], "Fail")
        self.assertIn("source_visit", self.note[2])
