"""Category spelling, review thresholds and preservation of potential anomalies."""
import unittest
from io import BytesIO

import pandas as pd
from openpyxl import load_workbook

import daims_screening
from daims_review import review_dataset, export_review


class CategoryReview(unittest.TestCase):
    def setUp(self):
        self.data = pd.DataFrame({
            "group": ["routine"] * 96 + ["urgent"] * 4,
            "reading": [str(i % 9) for i in range(99)] + ["900"],
        }, index=range(1000, 1100))
        self.dd = pd.DataFrame([
            ["group", "feature", "categorical", "unitless", "routine;urgent"],
            ["reading", "feature", "continuous", "mm", "0;1000"],
        ], columns=["Variable Name", "Role", "Variable Type", "Units", "Categories or range"])

    def review(self, **kw):
        return review_dataset(self.data, self.dd, original_text=True, **kw)

    def assert_no_category_flag(self, report, enhanced):
        # The category check runs in both modes. Item 20 also requires Pint.
        self.assertEqual(report.screens.at[20, "Screen result"], "No flag detected")
        self.assertEqual(report.checklist.at[20, "Mark if true"], "Pass" if enhanced else "")
        if not enhanced:
            self.assertIn("Pint", report.checklist.at[20, "Notification"])

    def test_dictionary_case_and_location(self):
        self.data.loc[1000, "group"] = ""
        self.data.loc[1096:, "group"] = "Urgent"
        report = self.review()
        self.assertEqual(report.checklist.at[12, "Mark if true"], "Pass")
        self.assertEqual(report.checklist.at[20, "Mark if true"], "Fail")
        self.assertIn("data rows 97, 98, 99, 100", report.checklist.at[20, "Notification"])
        book = BytesIO()
        with pd.ExcelWriter(book, engine="xlsxwriter") as writer:
            export_review(writer, report)
        note = load_workbook(book).active["D24"].value
        self.assertIn("group", note)
        self.assertIn("97, 98", note)
        self.assertNotIn("Urgent", note)

    def test_unlisted_and_explicit_variants(self):
        self.data.loc[1099, "group"] = "Urgent"
        self.assertEqual(self.review().checklist.at[20, "Mark if true"], "Fail")
        self.dd.loc[0, "Categories or range"] += ";Urgent"
        self.assert_no_category_flag(self.review(), daims_screening.available())
        self.assert_no_category_flag(self.review(enhanced=False), False)
        self.data.loc[1099, "group"] = "other"
        self.assertEqual(self.review().checklist.at[12, "Mark if true"], "Fail")
        self.dd.loc[0, "Categories or range"] = ""
        self.data.loc[1099, "group"] = "Urgent"
        self.assertEqual(self.review().checklist.at[20, "Mark if true"], "Fail")

    def test_anomalies_are_not_modified(self):
        before, dictionary = self.data.copy(deep=True), self.dd.copy(deep=True)
        for limit, expected in [(0.01, "Pass"), (0.04, "Pass"), (0.05, "")]:
            result = self.review(rare_threshold=limit).checklist
            self.assertEqual(result.at[13, "Mark if true"], expected)
            self.assertEqual(result.at[15, "Mark if true"], "")
            pd.testing.assert_frame_equal(before, self.data)
            pd.testing.assert_frame_equal(dictionary, self.dd)

    def test_explicit_case_distinctions_preserve_rare_levels(self):
        self.data.loc[1099, "group"] = "Routine"
        self.dd.loc[0, "Categories or range"] += ";Routine"
        report = self.review(rare_threshold=0.02)
        self.assertEqual(report.checklist.at[13, "Mark if true"], "")
        self.assert_no_category_flag(report, daims_screening.available())

    def test_privacy_and_study_relevance_are_separate(self):
        self.data.rename(columns={"group": "address"}, inplace=True)
        self.dd.loc[0, "Variable Name"] = "address"
        result = self.review().checklist
        self.assertNotEqual(result.at[24, "Mark if true"], "Pass")
        self.assertNotIn("address", result.at[23, "Notification"])
        self.data.rename(columns={"address": "billing_group"}, inplace=True)
        self.dd.loc[0, "Variable Name"] = "billing_group"
        result = self.review().checklist
        self.assertIn("relevant", result.at[23, "Notification"])
        self.assertNotIn("billing_group", result.at[24, "Notification"])
