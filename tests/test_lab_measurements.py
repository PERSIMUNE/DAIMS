import io
import unittest

import pandas as pd

from daims_review import export_review, results_table, review_dataset


def assess(name="serum_glucose", unit="mmol/L", values=("4.2", "8.0"),
           bounds="0;50", role="feature", **extra):
    dictionary = pd.DataFrame([{
        "Variable Name": name, "Role": role, "Variable Type": "continuous",
        "Units": unit, "Categories or range": bounds, **extra,
    }])
    return review_dataset(pd.DataFrame({name: values}), dictionary,
                          enhanced=False, original_text=True)


class LaboratoryTests(unittest.TestCase):
    def test_declared_bounds_only(self):
        for bounds, status in [("0;50", "Pass"), ("3.9;6.1", "Fail"), ("", "")]:
            sheet = assess(bounds=bounds).checklist
            self.assertEqual(len(sheet), 24)
            self.assertEqual(sheet.at[11, "Mark if true"], status)
            self.assertNotIn("Advisory", sheet.at[11, "Notification"])

    def test_missing_and_unusual_units(self):
        self.assertIn("µmol/L", assess("Creatinine Plasma", "").checklist.at[10, "Notification"])
        for unit in ["µmol/L", "μmol/L", "umol/L", "mg/L"]:
            self.assertNotIn("Advisory", assess("serum_creatinine", unit).checklist.at[20, "Notification"])

    def test_exclusions(self):
        for name in ["glucose", "urine_glucose", "serum_glucose_change", "Na"]:
            self.assertNotIn("Advisory", assess(name, "kg").checklist.at[20, "Notification"])
        self.assertNotIn("Advisory", assess(unit="kg", role="identifier").checklist.at[20, "Notification"])

    def test_negative_and_unit_advisories_are_unscored_and_exported(self):
        opts = {"unit": "kg", "values": ("-1,2", "4,5"), "bounds": "-2;50",
                "Decimal separator": "comma"}
        report = assess(**opts)
        baseline = assess("other_measure", **opts)
        pd.testing.assert_series_equal(report.checklist["Mark if true"],
                                       baseline.checklist["Mark if true"])
        table = results_table(report)
        self.assertIn("Negative readings (1)", table.at[11, "Notification"])
        self.assertIn("mg/dL or mmol/L", table.at[20, "Notification"])
        buf = io.BytesIO()
        with pd.ExcelWriter(buf, engine="xlsxwriter") as writer:
            export_review(writer, report)
        cells = pd.read_excel(buf, header=None).astype(str).to_string(max_colwidth=None)
        self.assertIn("Negative readings (1)", cells)
        self.assertIn("mg/dL or mmol/L", cells)

    def test_missing_code_excluded(self):
        report = assess(values=("-99", "4.5"), **{"Missing reasons": "-99"})
        self.assertNotIn("Negative readings", report.checklist.at[11, "Notification"])
