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
        for label, unit in [("hs-CRP", "mg/L"), ("hs_CRP_baseline", "mg/L"), ("HbA1c", "mmol/mol"),
                            ("ALT", "U/L"), ("AST", "U/L"), ("ALP", "IU/L"),
                            ("GGT", "IU/L"), ("BUN", "mmol/L")]:
            self.assertIn(unit, assess(label, "").checklist.at[10, "Notification"])
        for label in ["ALT_change", "Na", "Cr", "hs_CRP_change", "HbA1c_z"]:
            self.assertNotIn("Advisory", assess(label, "").checklist.at[10, "Notification"])

    def test_reporting_scales(self):
        for label, unit in [("HbA1c", "%"), ("HbA1c", "mmol/mol"),
                            ("serum_albumin", "g/L"), ("ALT", "IU/L")]:
            self.assertNotIn("Advisory", assess(label, unit).checklist.at[20, "Notification"])
        for label in ["HbA1c", "ALT"]:
            report = assess(label, "mg/dL")
            self.assertIn("Advisory", report.checklist.at[20, "Notification"])
            self.assertEqual(report.checklist.at[11, "Mark if true"], "Pass")


class ScalePatternTests(unittest.TestCase):
    def setUp(self):
        self.low = [round(4.0 + i / 20, 2) for i in range(50)]
        self.mixed = self.low + [round(v * 18, 2) for v in self.low]

    def test_suggests_verification_without_changing_score(self):
        for unit in ["", "mg/dL", "mmol/L"]:
            data = list(map(str, self.mixed))
            result = assess(unit=unit, values=data, bounds="0;200")
            baseline = assess(name="other_lab", unit=unit, values=data, bounds="0;200")
            pd.testing.assert_series_equal(result.checklist["Mark if true"],
                                           baseline.checklist["Mark if true"])
            self.assertIn("patient groups", result.checklist.at[20, "Notification"])
            self.assertIn("mg/dL", result.notes[20])

    def test_skip_inadequate_or_conflicting_evidence(self):
        for values in [self.mixed[:-1], self.low * 2, ["5"]*50 + ["90"]*50,
                       self.mixed + ["invalid"], self.mixed + [0], self.mixed + [-1],
                       self.low + [v * 3 for v in self.low]]:
            result = assess(values=list(map(str, values)))
            self.assertNotIn("patient groups", result.checklist.at[20, "Notification"])
        for name, unit in [("glucose_change", "mg/dL"), ("serum_glucose", "mg/L")]:
            result = assess(name, unit, list(map(str, self.mixed)))
            self.assertNotIn("patient groups", result.checklist.at[20, "Notification"])
        result = linked_report(["mmol/L"] * 100, values=self.mixed)
        self.assertNotIn("patient groups", result.checklist.at[20, "Notification"])

    def test_other_conversion_factors(self):
        for name, factor, unit in [("plasma_creatinine", 88.4, "µmol/L"),
                                   ("albumin_serum", 10, "g/L")]:
            data = self.low + [round(v * factor, 2) for v in self.low]
            result = assess(name, unit, data)
            self.assertIn("patient groups", result.checklist.at[20, "Notification"])

    def test_prefix_screen_coverage(self):
        from daims_formats import lab_catalogue, scale_advisory
        sample = pd.Series(self.low + [1000 * v for v in self.low])
        matched = {k for k in lab_catalogue() if scale_advisory(k, "", sample)}
        self.assertEqual(len(matched), 281)
        self.assertIn("serum ferritin", matched)
        self.assertNotIn("hemoglobin a1c", matched)
        for label in ["ALT", "hs_CRP_change", "unknown", "HbA1c"]:
            self.assertIsNone(scale_advisory(label, "", sample))
        self.assertIsNone(scale_advisory("serum_ferritin", "%", sample))
        for label in ["hs_CRP", "serum_ferritin"]:
            report = assess(label, "mg/L", list(sample))
            self.assertIn("1,000-fold", report.checklist.at[20, "Notification"])

    def test_expanded_pairs_and_weaker_candidates(self):
        from daims_formats import SCALE_PAIRS, scale_advisory
        self.assertEqual(len(SCALE_PAIRS), 8)
        for name, (first, second, factor) in SCALE_PAIRS.items():
            sample = pd.Series(self.low + [factor*v for v in self.low])
            label = "serum_" + name.replace(" ", "_")
            self.assertIn(second, scale_advisory(label, first, sample))
        sample = pd.Series(self.low + [17.1*v for v in self.low])
        self.assertIsNone(scale_advisory("total_serum_bilirubin", "", sample))


class FindingLocations(unittest.TestCase):
    def test_positions_exclude_header_and_keep_missing_rows(self):
        result = linked_report(["mg/dL", "mmol/L", "mg/dL"], values=[None, "5", "90"])
        note = result.checklist.at[20, "Notification"]
        for text in ["serum_glucose_unit", "Expected mmol/L", "mg/dL (1)", "Verify data row 3."]:
            self.assertIn(text, note)
        report = assess(values=["1", None, "99"])
        self.assertIn("serum_glucose · 1 outside the declared range, data row 3.", report.checklist.at[11, "Notification"])

    def test_limit_and_no_assumed_reference(self):
        result = assess("weight", "kg", ["55 kg"] + ["135 lb"] * 8)
        note = result.checklist.at[20, "Notification"]
        self.assertIn("lb (8)", note)
        self.assertIn("data rows 2, 3, 4, 5, 6 (+3 more)", note)
        note = linked_report(["mg/dL", "mmol/L"], declared="").checklist.at[20, "Notification"]
        self.assertIn("mg/dL (1, data row 1)", note)
        self.assertIn("mmol/L (1, data row 2)", note)
        self.assertNotIn("Verify data", note)

    def test_no_double_count_or_free_text(self):
        result = linked_report(["mg/dL", "mmol/L"], values=["90 mg/dL", "5 mmol/L"])
        self.assertIn("mg/dL (1)", result.checklist.at[20, "Notification"])
        note = linked_report(["private text", "mmol/L"]).checklist.at[20, "Notification"]
        self.assertNotIn("private text", note)


class LabIdentityTests(unittest.TestCase):
    def test_aliases_and_codes_reach_unit_examples(self):
        from daims_formats import LAB_ALIASES, LOINC_LABS, resolve_lab, lab_advisories
        for alias, full in LAB_ALIASES.items():
            self.assertEqual(resolve_lab(alias, {}), (full, ""), alias)
            self.assertIn(10, dict(lab_advisories(full, "", pd.Series(["1"]))), alias)
        for code, (full, unit) in LOINC_LABS.items():
            self.assertEqual(resolve_lab("v1", {"loinc": code}), (full, unit))
            note = assess("v1", "", LOINC=code).checklist.at[10, "Notification"]
            self.assertIn(f"include {unit})", note)

    def test_short_names_and_followup(self):
        for name, example in [("Hb", "g/dL"), ("WBC", "10³"), ("rbc_1", "10⁶"),
                              ("Hgb_visit_2", "g/dL"), ("eGFR", "mL/min"),
                              ("LDL-C", "mg/dL"), ("HDL", "mg/dL"),
                              ("CrP", "mg/L"), ("ALT_baseline", "U/L"),
                              ("Na_serum", "mmol/L"), ("GlU_plasma", "mg/dL")]:
            note = assess(name, "", role="predictor").checklist.at[10, "Notification"]
            self.assertIn(example, note, name)

    def test_metadata_and_conflicts(self):
        for name, metadata, example in [
            ("Cr", {"Description": "Serum creatinine (mg/dL)"}, "µmol/L"),
            ("glucose_followup", {"Description": "Glucose, serum"}, "mg/dL"),
            ("Na", {"LOINC code": "2951-2"}, "mmol/L"),
            ("K", {"Description": "Plasma potassium"}, "mmol/L"),
            ("lab_1", {"Description": "C-reactive protein"}, "mg/L"),
        ]:
            self.assertIn(example, assess(name, "", **metadata).checklist.at[10, "Notification"])
        for name, metadata in [
            ("Na", {}), ("K", {}), ("Cr", {}), ("WBC", {"Description": "Urine leukocytes"}),
            ("ALT_change", {"Description": "Alanine aminotransferase"}),
            ("ALT", {"Description": "Serum creatinine"}), ("Cr", {"LOINC": "2951-2"}),
            ("CRP", {"LOINC": "30522-7"}), ("CRP", {"LOINC": "unsupported"}),
            ("Hgb", {"LOINC": "718-7", "LOINC code": "4548-4"}),
            ("glucose_z", {"LOINC": "2345-7"}), ("ALT", {"Description": "Change from baseline"}),
        ]:
            self.assertNotIn("Advisory", assess(name, "", **metadata).checklist.at[10, "Notification"], name)

    def test_scale_uses_same_identity(self):
        low = [4 + i / 20 for i in range(50)]
        data = low + [v * 18 for v in low]
        result = assess("Glu_1", "", data, LOINC="14749-6")
        self.assertIn("18-fold", result.checklist.at[20, "Notification"])
        self.assertNotIn("18-fold", assess("Glu_1", "", data).checklist.at[20, "Notification"])
