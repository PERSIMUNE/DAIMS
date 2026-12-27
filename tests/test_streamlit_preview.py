"""Regression cases for Streamlit's three-result checklist."""
import unittest
from unittest.mock import patch
from io import BytesIO

import pandas as pd
from openpyxl import load_workbook

import daims_screening
from daims_workbook import action_for
from daims_review import review_dataset, export_review, STATUSES
from evaluation.probes import change, control


@unittest.skipUnless(daims_screening.available(), "Full app dependencies required")
class StreamlitChecklist(unittest.TestCase):
    def screen(self, d, m, csv=True):
        report = review_dataset(d, m, original_text=csv, _app_preview=True)
        marks = report.checklist["Mark if true"]
        self.assertEqual(len(marks), 24)
        self.assertTrue(marks.isin(STATUSES).all())
        return report

    def test_all_rules(self):
        for i in range(1, 25):
            with self.subTest(item=i):
                d, m = control()
                change(i, d, m)
                before = d.copy()
                report = self.screen(d, m)
                self.assertEqual(report.checklist.at[i, "Mark if true"], "Fail")
                pd.testing.assert_frame_equal(before, d)

    def test_missing_reasons(self):
        d, m = control()
        self.assertEqual(self.screen(d, m).checklist.at[22, "Mark if true"], "Not applicable")
        for value, reasons, expected in [
            ("patient declined", "", "Fail"), ("not clinically indicated", "not clinically indicated", "Pass"),
            ("NA", "", "Fail"), ("NA", "NA", "Fail"), ("", "unknown", "Fail"),
            ("unknown", "unknown", "Pass"), ("refused", "not measured", "Fail"),
            ("not measured", "not measured;refused", "Pass")
        ]:
            d.loc[0, "pulse"] = value
            m.loc[m["Variable Name"] == "pulse", "Missing reasons"] = reasons
            self.assertEqual(self.screen(d, m).checklist.at[22, "Mark if true"], expected)

    def test_actions(self):
        for n in range(1, 25):
            self.assertEqual(action_for(n, "Pass"), "—")
            self.assertNotEqual(action_for(n, "Fail"), "—")
            self.assertEqual(action_for(n, "Not applicable"), "—")

    def test_workbook_privacy_scope(self):
        d, m = control()
        report = self.screen(d, m)
        buf = BytesIO()
        with pd.ExcelWriter(buf, engine="xlsxwriter") as writer:
            export_review(writer, report)
        w = load_workbook(buf).active
        self.assertEqual(w["C28"].value, "N/A")
        self.assertIn("not selected", w["D28"].value)
        self.assertIn("language model", w["E28"].value)
        for row in range(5, 29):
            if w[f"C{row}"].value == "Pass":
                self.assertEqual(w[f"D{row}"].value, "—")
                self.assertEqual(w[f"E{row}"].value, "—")
        self.assertNotIn("Blank", w["A3"].value)
        self.assertEqual([w[f"C{i}"].value for i in range(5, 29)],
                         report.checklist["Mark if true"].replace("Not applicable", "N/A").tolist())

    def test_model_coverage(self):
        d, m = control()
        def screen(**options):
            return review_dataset(d, m, original_text=True, _app_preview=True, **options).checklist
        unavailable = screen(missing_models=["English"])
        self.assertEqual(unavailable.at[24, "Mark if true"], "Not applicable")
        self.assertIn("Unavailable models", unavailable.at[24, "Notification"])
        with patch.object(daims_screening, "entity_model"), patch.object(daims_screening, "identifiers", return_value={}):
            self.assertEqual(screen(entity_languages=["en"]).at[24, "Mark if true"], "Pass")
        change(24, d, m)
        self.assertEqual(screen(missing_models=["English"]).at[24, "Mark if true"], "Fail")

    def test_unavailable_screen(self):
        d, m = control()
        with patch.object(daims_screening, "available", return_value=False):
            with self.assertRaises(RuntimeError):
                self.screen(d, m)

    def test_sparse_and_format_scope(self):
        d, m = control()
        for k in ("age_years", "temperature_c", "pulse"):
            d[k] = ["0"] * 90 + ["1"] * 10
        result = self.screen(d, m, csv=False).checklist["Mark if true"]
        for i in (15, 16, 17):
            self.assertEqual(result[i], "Not applicable")
