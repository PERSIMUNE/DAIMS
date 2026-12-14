"""Regression cases for previously unreported checklist failures."""

from pathlib import Path
import unittest

import pandas as pd

from daims import validate_dataset


EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "synthetic-clinic"


class EdgeCases(unittest.TestCase):
    def setUp(self):
        self.data = pd.read_csv(EXAMPLE / "reviewed-data.csv", dtype=str, keep_default_na=False)
        self.dd = pd.read_csv(EXAMPLE / "reviewed-dictionary.csv")

    def check(self, number, expected="Fail", detail=None):
        row = validate_dataset(self.data, self.dd).checklist.loc[number]
        self.assertEqual(row["Mark if true"], expected, row["Notification"])
        if detail:
            self.assertIn(detail, row["Notification"])

    def test_02_single_missing_identifier(self):
        for value in ("", "  ", None, "NA", "missing"):
            with self.subTest(value=value):
                self.data.loc[0, "visit_id"] = value
                self.check(2, detail="missing")

    def test_04_identical_columns_with_different_names(self):
        self.data["copy"] = self.data["visit_type"].str.upper()
        self.data.loc[0, ["visit_type", "copy"]] = None
        self.check(4, detail="copy")
        self.data.loc[1, "copy"] = "different"
        self.check(4, "Pass")

    def test_07_decimal_requires_a_digit(self):
        for value in (".", "-.", "1-0", "1.2.3", "1,000"):
            with self.subTest(value=value):
                self.data.loc[0, "systolic_bp"] = value
                self.check(7, detail=value)

    def test_07_valid_decimals_and_missing_markers(self):
        for value in ("-.5", "0.", "-10", "0.5", "", "missing", None):
            with self.subTest(value=value):
                self.data.loc[0, "systolic_bp"] = value
                self.check(7, "Pass")

    def test_09_empty_observation_even_with_id(self):
        self.data.loc[0, ["systolic_bp", "visit_type", "follow_up"]] = ["", "missing", "NA"]
        self.check(9, detail="row")
        self.data.loc[0, "visit_id"] = None
        self.check(9, detail="row")
        self.data.loc[0, "follow_up"] = "no"
        self.check(9, "Pass")

    def test_09_empty_column(self):
        self.data["systolic_bp"] = " "
        self.check(9, detail="systolic_bp")

    def test_10_blank_units(self):
        self.dd.loc[1, "Units"] = "  "
        self.check(10, detail="systolic_bp")
        self.dd.loc[1, "Units"] = "mmHg"
        self.check(10, "Pass")

    def test_14_inverse_linear_relationship(self):
        self.data["inverse"] = (300 - self.data["systolic_bp"].astype(int)).astype(str)
        extra = self.dd[self.dd["Variable Name"] == "systolic_bp"].copy()
        extra["Variable Name"] = "inverse"
        self.dd = pd.concat([self.dd, extra], ignore_index=True)
        self.check(14, detail="inverse")
        self.data.loc[0, "inverse"] = "100"
        self.check(14, "Pass")
