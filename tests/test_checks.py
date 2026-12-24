"""Exercise each automated DAIMS check on the public synthetic clinic example."""

import unittest
from pathlib import Path

import pandas as pd

from daims import validate_dataset


EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "synthetic-clinic"


class ChecklistTests(unittest.TestCase):
    def setUp(self):
        self.data = pd.read_csv(EXAMPLE / "reviewed-data.csv", dtype=str, keep_default_na=False)
        self.dictionary = pd.read_csv(EXAMPLE / "reviewed-dictionary.csv")

    def check_result(self, number, expected="Fail", detail=None):
        row = validate_dataset(self.data, self.dictionary).checklist.loc[number]
        self.assertEqual(row["Automatically checked"], "Yes")
        self.assertEqual(row["Mark if true"], expected, row["Notification"])
        if detail is not None:
            self.assertIn(detail, row["Notification"])
        elif expected == "Fail":
            self.assertTrue(row["Notification"].strip())
        else:
            self.assertEqual(row["Notification"], "")

    def test_reviewed_example_passes_all_automated_checks(self):
        result = validate_dataset(self.data, self.dictionary).checklist
        for number in range(1, 16):
            with self.subTest(check=number):
                self.assertEqual(result.loc[number, "Mark if true"], "Pass")
                self.assertEqual(result.loc[number, "Automatically checked"], "Yes")
                self.assertEqual(result.loc[number, "Notification"], "")

    def test_manual_items_remain_unknown(self):
        result = validate_dataset(self.data, self.dictionary).checklist
        self.assertEqual(result.loc[16:24, "Automatically checked"].tolist(), ["No"] * 9)
        self.assertEqual(result.loc[16:24, "Mark if true"].tolist(), ["Unknown"] * 9)

    def test_01_undocumented_column(self):
        self.data["extra"] = "value"
        self.check_result(1, detail="extra")

    def test_02_duplicate_identifier(self):
        self.data.loc[1, "visit_id"] = self.data.loc[0, "visit_id"]
        self.check_result(2, detail="1 additional occurrences")

    def test_03_non_ascii_value(self):
        self.data.loc[0, "visit_type"] = "routiné"
        self.check_result(3, detail="routiné")

    def test_04_duplicate_row(self):
        self.data = pd.concat([self.data, self.data.iloc[[0]]], ignore_index=True)
        self.check_result(4, detail="duplicated rows")

    def test_05_identifier_not_first(self):
        self.data = self.data[["visit_type", "visit_id", "systolic_bp", "follow_up"]]
        self.check_result(5, detail="visit_type")

    def test_06_outcome_not_last(self):
        self.data = self.data[["visit_id", "systolic_bp", "follow_up", "visit_type"]]
        self.check_result(6, detail="visit_type")

    def test_07_number_format(self):
        for value in ("1,234", "11.8.2", "11-8"):
            with self.subTest(value=value):
                self.data.loc[0, "systolic_bp"] = value
                self.check_result(7, detail=value)
        self.data.loc[0, "systolic_bp"] = "-11.8"
        self.check_result(7, "Pass")

    def test_08_mixed_missing_markers(self):
        self.data.loc[0, "visit_type"] = ""
        self.check_result(8, "Pass")
        self.data.loc[1, "visit_type"] = "missing"
        self.check_result(8, detail="missing")

    def test_09_all_missing_column(self):
        self.data["systolic_bp"] = "NA"
        self.check_result(9, detail="systolic_bp")

    def test_10_missing_units(self):
        self.dictionary = self.dictionary.drop(columns="Units")
        self.check_result(10, detail="units")

    def test_11_inclusive_range(self):
        self.data.loc[[0, 1], "systolic_bp"] = ["80", "200"]
        self.check_result(11, "Pass")
        for value in ("79", "201"):
            with self.subTest(value=value):
                self.data.loc[0, "systolic_bp"] = value
                self.check_result(11, detail="range")

    def test_12_undeclared_category(self):
        self.data.loc[0, "visit_type"] = "unscheduled"
        self.check_result(12, detail="unscheduled")

    def test_13_rare_category_below_five_percent(self):
        self.data = pd.concat([self.data] * 2, ignore_index=True).iloc[:21].copy()
        self.data["visit_id"] = [f"id{i}" for i in self.data.index]
        self.data["visit_type"] = "routine"
        self.data.loc[0, "visit_type"] = "urgent"
        self.check_result(13, detail="urgent")
        self.data = self.data.iloc[:20]
        self.check_result(13, "Pass")

    def test_14_perfect_positive_correlation(self):
        self.data["scaled_bp"] = (self.data["systolic_bp"].astype(int) * 2).astype(str)
        extra = self.dictionary.loc[self.dictionary["Variable Name"] == "systolic_bp"].copy()
        extra["Variable Name"] = "scaled_bp"
        extra["Categories or range"] = "160;400"
        self.dictionary = pd.concat([self.dictionary, extra], ignore_index=True)
        self.check_result(14, detail="scaled_bp")

    def test_15_outlier(self):
        self.data.loc[0, "systolic_bp"] = "199"
        self.check_result(11, "Pass")
        self.check_result(15, detail="systolic_bp")
