"""Regression cases for Streamlit's three-result checklist."""
import unittest
from unittest.mock import patch
from io import BytesIO

import pandas as pd
from openpyxl import load_workbook

import daims_screening
from daims_workbook import action_for
from daims_review import assessment_title, results_table, review_dataset, export_review, STATUSES
from evaluation.probes import change, control


@unittest.skipUnless(daims_screening.available(), "Full app dependencies required")
class StreamlitChecklist(unittest.TestCase):
    def screen(self, d, m, csv=True):
        report = review_dataset(d, m, original_text=csv, automatic=True)
        marks = report.checklist["Mark if true"]
        self.assertEqual(len(marks), 24)
        self.assertTrue(marks.isin(STATUSES).all())
        return report

    def test_advisories_excluded_from_score_and_export(self):
        data, dictionary = control()
        change(15, data, dictionary)
        report = self.screen(data, dictionary)
        visible = results_table(report)["Result"]
        self.assertEqual(visible.loc[13:15].tolist(), ["Clear", "Clear", "Flag"])
        passed = int(visible.eq("Pass").sum())
        total = passed + int(visible.eq("Fail").sum())
        self.assertEqual((passed, total), (17, 18))
        title = "DAIMS score: 94.4% (17/18 scored checks passed)"
        self.assertEqual(assessment_title(report.checklist["Mark if true"]), title)
        out = BytesIO()
        with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
            export_review(writer, report)
        sheet = load_workbook(out).active
        self.assertEqual(sheet["A1"].value, title)
        self.assertIn("17 passed · 1 failed · 3 N/A", sheet["A2"].value)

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
                         [("Clear" if i in (13, 14, 15) and v == "Pass" else
                           "Flag" if i in (13, 14, 15) and v == "Fail" else
                           "N/A" if v == "Not applicable" else v)
                          for i, v in report.checklist["Mark if true"].items()])

    def test_model_coverage(self):
        d, m = control()
        def screen(**options):
            return review_dataset(d, m, original_text=True, automatic=True, **options).checklist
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

@unittest.skipUnless(daims_screening.available(), "Full app dependencies required")
class AdvisoryTests(unittest.TestCase):
    def run_case(self, d, m, **opts):
        from daims_review import assessment_counts, results_table
        report = review_dataset(d, m, original_text=True, automatic=True, **opts)
        return results_table(report), assessment_counts(report.checklist['Mark if true'])

    def test_advisory_score_and_threshold(self):
        d, m = control()
        change(13, d, m)
        flags, score = self.run_case(d, m)
        clear, other = self.run_case(d, m, rare_threshold=.001)
        self.assertEqual(flags.at[13, 'Result'], 'Flag')
        self.assertEqual(clear.at[13, 'Result'], 'Clear')
        self.assertEqual(score, other)
        self.assertEqual(score['failed'], 0)
        self.assertEqual(score['assessed'] + score['inapplicable'], 21)

    def test_linkage_metadata(self):
        d, m = control()
        d['source_visit'] = d.collected
        m.loc[len(m)] = m[m['Variable Name'] == 'collected'].iloc[0].copy()
        m.loc[len(m)-1, ['Variable Name', 'Role']] = ['source_visit', 'other']
        m['Match column'] = ''
        m.loc[len(m)-1, 'Match column'] = 'collected'
        result, _ = self.run_case(d, m)
        self.assertEqual(result.at[4, 'Result'], 'Pass')
        self.assertEqual(result.at[2, 'Result'], 'Pass')
        d.at[0, 'source_visit'] = '2024-01-08'
        result, _ = self.run_case(d, m)
        self.assertEqual(result.at[2, 'Result'], 'Fail')
        self.assertIn('row 1', result.at[2, 'Notification'])

    def test_placeholder(self):
        d, m = control()
        d.at[0, 'pulse'] = '?'
        result, _ = self.run_case(d, m)
        self.assertEqual(result.at[22, 'Result'], 'Fail')

    def test_partial_spread(self):
        d, m = control()
        d['pulse'] = '70'
        d.at[0, 'pulse'] = '9000'
        result, _ = self.run_case(d, m)
        self.assertIn('pulse', result.at[15, 'Notification'])
        self.assertEqual(result.at[11, 'Result'], 'Fail')

    def test_documented_derivation(self):
        d, m = control()
        d['pulse'] = (2 * d.age_years.astype(float)).astype(str)
        m['Derived from'] = ''
        m.loc[m['Variable Name']=='pulse', 'Derived from'] = 'age_years'
        result, _ = self.run_case(d, m)
        self.assertEqual(result.at[14, 'Result'], 'Clear')
        self.assertIn('documented derivation', result.at[14, 'Notification'])
