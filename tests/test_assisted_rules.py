"""Regression cases for the role, numeric and language checks."""
from pathlib import Path
import unittest
from unittest.mock import patch

import pandas as pd
from daims_formats import parse_column
from daims_profile import profile
from daims_review import review_dataset
from daims_screening import language_codes


class RevisedChecks(unittest.TestCase):
    def setUp(self):
        path = Path(__file__).resolve().parents[1] / "examples" / "all-checks"
        self.data, self.dd = [pd.read_csv(path / f"reviewed-{kind}.csv", dtype=str, keep_default_na=False)
                              for kind in ("data", "dictionary")]

    def evaluate(self, **kw):
        snapshot = self.data.copy()
        self.result = review_dataset(self.data, self.dd, original_text=True, enhanced=False, **kw)
        pd.testing.assert_frame_equal(self.data, snapshot)
        return self.result.checklist["Mark if true"]

    def set_field(self, name, key, value):
        self.dd.loc[self.dd["Variable Name"] == name, key] = value

    def test_format_invariance(self):
        baseline = self.evaluate()
        self.data = self.data.iloc[:, ::-1].copy()
        pd.testing.assert_series_equal(self.evaluate(), baseline)
        self.data.at[0, "case_id"] = "Ø001"
        pd.testing.assert_series_equal(self.evaluate(), baseline)
        self.data["temperature_c"] = self.data.temperature_c.str.replace(".", ",", regex=False)
        pd.testing.assert_series_equal(self.evaluate(), baseline)
        self.data.at[0, "case_id"] = "bad�text"
        self.assertEqual(self.evaluate().at[3], "Fail")

    def test_explicit_numeric_conventions(self):
        for text, dec, group in [("1.234,56", "comma", "point"), ("1,234.56", ".", ","),
                                 ("1 234,56", ",", "space")]:
            parsed, count, *_ = parse_column(pd.Series([text]), {"decimal separator": dec, "thousands separator": group})
            self.assertEqual((parsed.iloc[0], count), ("1234.56", 0))
        for text in ("1,234", "1.234"):
            self.assertEqual(parse_column(pd.Series([text]), {})[1], 1)
        self.assertEqual(parse_column(pd.Series(["1,2", "1.3"]), {})[1], 2)
        with self.assertRaises(ValueError):
            parse_column(pd.Series(["1,2"]), {"decimal separator": ",", "thousands separator": ","})

    def test_outcome_conventions_reach_profile(self):
        self.set_field("culture_positive", "Variable Type", "continuous")
        self.data["culture_positive"] = ["1,23", "3,14"] * 50
        out = profile(self.data, self.dd)
        self.assertEqual((out["numericLevels"], out["invalidNumeric"]), (2, 0))

    def test_roles(self):
        self.data["pulse"] = self.data.case_id
        self.assertEqual(self.evaluate().at[5], "Fail")
        self.data["pulse"] = self.data.culture_positive
        self.assertEqual(self.evaluate().at[6], "Fail")
        self.set_field("pulse", "Role", "outcome")
        self.assertEqual(self.evaluate().at[6], "Pass")
        for field in ("pulse", "culture_positive"):
            self.set_field(field, "Role", "other")
        self.assertEqual(self.evaluate().at[6], "Not applicable")

    def test_frequency_boundary(self):
        self.data["culture_positive"] = ["yes"] * 5 + ["no"] * 95
        self.assertEqual(self.evaluate().at[13], "Pass")
        self.assertEqual(self.evaluate(rare_threshold=.06).at[13], "")
        self.assertIn("5/100", self.result.checklist.at[13, "Notification"])
        self.data["culture_positive"] = ["", "refused"] + ["no"] * 98
        self.set_field("culture_positive", "Missing reasons", "refused")
        self.assertEqual(self.evaluate().at[13], "Pass")

    def test_joint_dependency(self):
        self.data["pulse"] = (self.data.age_years.astype(float) + self.data.temperature_c.astype(float)).map(lambda v: f"{v:.1f}")
        self.assertEqual(self.evaluate().at[14], "")
        self.assertIn("rank 2/3", self.result.checklist.at[14, "Notification"])

    def test_extreme_counts(self):
        self.data.at[0, "pulse"] = "9999"
        s = self.evaluate()
        self.assertEqual((s.at[11], s.at[15]), ("Fail", ""))
        self.assertIn("1/100", self.result.checklist.at[15, "Notification"])

    def test_declared_scripts(self):
        self.dd["Expected languages"] = ""
        self.data["collection_note"] = "β-blocker"
        self.set_field("collection_note", "Expected scripts", "Latin;Greek")
        self.assertEqual(self.evaluate().at[18], "Pass")
        self.set_field("collection_note", "Expected scripts", "Latin")
        self.assertEqual(self.evaluate().at[18], "Fail")

    @patch("daims_screening._language")
    def test_detector_code_handling(self, detector):
        detector.return_value.detect_language_of.return_value.iso_code_639_1.name = "DA"
        self.assertEqual(language_codes(pd.Series(["æ" * 51, "abc"])), {"DA": 1, "short": 1})
