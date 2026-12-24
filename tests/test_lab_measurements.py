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


def linked_report(units, name="serum_glucose_unit", declared="mmol/L",
                  values=("5", "90"), link="", enhanced=False):
    data = pd.DataFrame({"serum_glucose": values, name: units})
    dd = pd.DataFrame([
        ["serum_glucose", "feature", "continuous", declared, link],
        [name, "feature", "categorical", "", ""],
    ], columns=["Variable Name", "Role", "Variable Type", "Units", "Unit column"])
    return review_dataset(data, dd, enhanced=enhanced, original_text=True)


class UnitEvidenceTests(unittest.TestCase):
    def test_examples(self):
        from daims_formats import lab_catalogue, lab_advisories
        self.assertEqual(len(lab_catalogue()), 438)
        for key, unit in lab_catalogue().items():
            notes = dict(lab_advisories(key, "", pd.Series(["1"])))
            self.assertIn(10, notes)
        self.assertIn("mg/dL", assess("apolipoprotein_B", "").checklist.at[10, "Notification"])
        self.assertNotIn("Advisory", assess("apolipoprotein_B_change", "").checklist.at[10, "Notification"])

    def test_mixed_companion(self):
        for name, link in [("serum_glucose_units", ""), ("lab_uom", "Lab_UOM")]:
            report = linked_report(["mmol/L", "mg/dL"], name, link=link)
            self.assertEqual(report.checklist.at[20, "Mark if true"], "Fail")
            self.assertIn(name, report.checklist.at[20, "Notification"])
        report = linked_report(["mg/L", "mg/dL"], declared="")
        self.assertEqual(report.checklist.at[20, "Mark if true"], "Fail")

    def test_unit_aliases_and_scale(self):
        for units, declared in [(["μmol/l", "umol/L"], "µmol/L"),
                                (["mg / dL", "mg/dl"], "mg/dL")]:
            report = linked_report(units, declared=declared)
            self.assertNotEqual(report.checklist.at[20, "Mark if true"], "Fail")
        self.assertNotEqual(assess(unit="ug/L", values=("1 µg/L", "2 μg/l")).checklist.at[20, "Mark if true"], "Fail")
        self.assertEqual(assess(unit="mg/L", values=("1 mg/L", "2 Mg/L")).checklist.at[20, "Mark if true"], "Fail")

    def test_only_observed_rows_and_valid_links(self):
        report = linked_report(["mmol/L", "mg/dL"], values=("5", None))
        self.assertNotEqual(report.checklist.at[20, "Mark if true"], "Fail")
        for r in [linked_report(["mmol/L", ""]), linked_report(["mg/dL"]*2, link="absent")]:
            self.assertEqual(r.screens.at[20, "Coverage"], "Partial")
            self.assertEqual(r.checklist.at[20, "Mark if true"], "")

    def test_unrelated_column_and_bare_numbers(self):
        report = linked_report(["mmol/L", "mg/dL"], name="other_unit")
        self.assertNotEqual(report.checklist.at[20, "Mark if true"], "Fail")

    def test_exact_scale_equivalence(self):
        for unit, alternative in [("ng/mL", "µg/L"), ("mg/L", "µg/mL"),
                                  ("mmol/L", "µmol/mL")]:
            result = linked_report([unit, alternative], declared=unit)
            self.assertNotEqual(result.checklist.at[20, "Mark if true"], "Fail")
        result = linked_report(["ng/mL", "mg/L"], declared="mg/L")
        self.assertEqual(result.checklist.at[20, "Mark if true"], "Fail")

    def test_aliases_are_whole_labels(self):
        for label, unit in [("hs-CRP", "mg/L"), ("HbA1c", "mmol/mol"),
                            ("ALT", "U/L"), ("AST", "U/L"), ("ALP", "IU/L"),
                            ("GGT", "IU/L"), ("BUN", "mmol/L")]:
            self.assertIn(unit, assess(label, "").checklist.at[10, "Notification"])
        for label in ["ALT_change", "Na", "Cr", "hs_CRP_baseline", "HbA1c_z"]:
            self.assertNotIn("Advisory", assess(label, "").checklist.at[10, "Notification"])

    def test_reporting_scales(self):
        for label, unit in [("HbA1c", "%"), ("HbA1c", "mmol/mol"),
                            ("serum_albumin", "g/L"), ("ALT", "IU/L")]:
            self.assertNotIn("Advisory", assess(label, unit).checklist.at[20, "Notification"])
        for label in ["HbA1c", "ALT"]:
            report = assess(label, "mg/dL")
            self.assertIn("Advisory", report.checklist.at[20, "Notification"])
            self.assertEqual(report.checklist.at[11, "Mark if true"], "Pass")
