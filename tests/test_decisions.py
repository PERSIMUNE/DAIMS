import unittest
from io import BytesIO

import pandas as pd
from openpyxl import load_workbook
from daims_review import assessment_title, export_review, resolve, review_dataset
from daims_profile import profile
from evaluation.all_checks import reviewed


class EvidenceAndDecisions(unittest.TestCase):
    def setUp(self):
        self.data, self.dd = reviewed()

    def run_report(self, original=True):
        return review_dataset(self.data, self.dd, original_text=original)

    def test_composite_key_and_redaction(self):
        self.data.loc[:1, "case_id"] = "mock-unique-secret"
        self.data.loc[0, "collected"] = "2025-02-19"
        r = self.run_report()
        self.assertEqual(r.checklist.at[2, "Mark if true"], "")
        self.assertNotIn("mock-unique-secret", r.checklist.at[2, "Notification"])
        self.dd.loc[
            self.dd["Variable Name"].isin(["case_id", "collected"]), "Row key"
        ] = "yes"
        self.assertEqual(self.run_report().checklist.at[2, "Mark if true"], "Pass")
        self.data.loc[0, "collected"] = self.data.loc[1, "collected"]
        self.assertEqual(self.run_report().checklist.at[2, "Mark if true"], "Fail")

    def test_marker_and_reason(self):
        self.data.loc[:1, "pulse"] = "refused"
        self.dd.loc[self.dd["Variable Name"] == "pulse", "Missing reasons"] = "refused"
        marks = self.run_report().checklist["Mark if true"]
        self.assertTrue(marks.loc[[7, 8, 11, 14, 15, 21, 22]].eq("Pass").all())
        self.assertEqual(profile(self.data, self.dd)["missingCells"], 2)
        self.assertEqual(self.data.loc[0, "pulse"], "refused")

    def test_proxy_and_timing(self):
        self.data["culture_positive"] = ["no", "yes"] * 50
        self.data["pulse"] = ["75", "100"] * 50
        report = self.run_report()
        self.assertIn("One-to-one", report.checklist.at[23, "Notification"])
        self.assertEqual(report.checklist.at[23, "Mark if true"], "")
        self.setUp()
        del self.dd["Available at prediction"]
        self.assertEqual(self.run_report().checklist.at[23, "Mark if true"], "")

    def test_no_cascading_failures(self):
        self.data.at[0, "pulse"] = "90 bpm"
        marks = self.run_report().checklist["Mark if true"]
        self.assertEqual(marks[7], "Fail")
        self.assertTrue(marks.loc[[11, 14, 15, 17, 21]].eq("").all())

    def test_format_coverage(self):
        r = self.run_report(False)
        self.assertEqual(list(r.checklist.loc[[16, 17], "Mark if true"]), ["", ""])
        self.assertNotIn("phone", r.checklist.at[24, "Notification"])
        self.assertIn("pending", assessment_title(r.checklist["Mark if true"]))

    def test_rare_outcome_and_recorded_decision(self):
        self.data["culture_positive"] = ["yes"] + ["no"] * 99
        r = self.run_report()
        self.assertEqual(r.checklist.at[13, "Mark if true"], "")
        with self.assertRaises(ValueError):
            resolve(r, 13, "Pass", " ")
        resolve(r, 13, "Pass", "Verified rare event retained.")
        with self.assertRaises(ValueError):
            resolve(r, 13, "Fail", "Cannot overwrite an existing decision.")
        output = BytesIO()
        with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
            export_review(writer, r)
        sheet = load_workbook(output).active
        self.assertEqual(sheet["C17"].value, "Pass")
        self.assertIn("1/100", sheet["D17"].value)
        self.assertEqual(sheet["H17"].value, "Verified rare event retained.")
