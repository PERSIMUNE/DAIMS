import unittest
from pathlib import Path
import pandas as pd
from daims import validate_dataset
from daims_review import review_dataset


class AssistedChecks(unittest.TestCase):
    def setUp(self):
        path = Path(__file__).resolve().parents[1] / "examples" / "synthetic-clinic"
        self.data = pd.read_csv(path / "reviewed-data.csv", dtype=str)
        self.dd = pd.read_csv(path / "reviewed-dictionary.csv")
        self.data.loc[0, "systolic_bp"] = "118.4"

    def add(self, col, value, kind="categorical", **extra):
        self.data[col] = value
        row = {"Variable Name": col, "Variable Type": kind, "Role": "other", **extra}
        self.dd = pd.concat([self.dd, pd.DataFrame([row])], ignore_index=True)

    def run_checks(self):
        return review_dataset(self.data, self.dd, original_text=True)

    def status(self, n):
        return self.run_checks().checklist.at[n, "Mark if true"]

    def test_baseline(self):
        before = self.data.copy()
        base = validate_dataset(self.data, self.dd).checklist
        got = self.run_checks().checklist
        pd.testing.assert_frame_equal(before, self.data)
        self.assertEqual(got.at[14, "Mark if true"], "Not applicable")
        self.assertTrue(got.loc[:13, "Mark if true"].eq("Pass").all())
        self.assertEqual(got.at[15, "Mark if true"], "Pass")
        self.assertEqual(list(base.loc[16:, "Mark if true"]), ["Unknown"] * 9)
        self.assertEqual(got.at[19, "Mark if true"], "Fail")
        self.assertEqual(got.at[19, "Automatically checked"], "Yes")
        self.assertEqual(got.at[17, "Mark if true"], "Pass")
        self.assertEqual(got.at[16, "Mark if true"], "Not applicable")

    def test_original_required(self):
        for text in [True, False]:
            self.data["systolic_bp"] = self.data.systolic_bp.astype(float)
            self.assertEqual(
                review_dataset(self.data, self.dd, original_text=text).checklist.at[
                    17, "Mark if true"
                ],
                "Fail",
            )

    def test_decimal(self):
        for v, result in [
            ("1,2", "Fail"),
            ("1,234", "Fail"),
            ("118", "Not applicable"),
            ("3.4e-5", "Pass"),
            ("123 kg", "Fail"),
        ]:
            with self.subTest(v=v):
                self.data.loc[0, "systolic_bp"] = v
                self.assertEqual(self.status(17), result)

    def test_dates(self):
        self.add("start", "2024-02-29", "date and time")
        self.assertEqual(self.status(16), "Fail")
        self.dd.loc[self.dd.index[-1], "Date format"] = "%Y-%m-%d"
        self.assertEqual(self.status(16), "Pass")
        for date in ["2023-02-29", "2024-2-29"]:
            self.data.loc[0, "start"] = date
            self.assertEqual(self.status(16), "Fail")

    def test_offset(self):
        self.add(
            "when",
            "2024-02-29 12:00+0100",
            "date and time",
            **{"Date format": "%Y-%m-%d %H:%M%z"},
        )
        self.assertEqual(self.status(16), "Pass")
        self.data.loc[0, "when"] = "2024-02-29 12:00"
        self.assertEqual(self.status(16), "Fail")

    def test_order(self):
        self.add("start", "2024-02-29", "date and time", **{"Date format": "%Y-%m-%d"})
        self.add(
            "end",
            "2024-02-28",
            "date and time",
            **{"Date format": "%Y-%m-%d", "Not before": "start"},
        )
        self.assertIn("12 reversed", self.run_checks().notes[21])

    def test_assistance(self):
        self.add("code", "δ", **{"Approved codes": "A;B"})
        self.add("weight", "3 kg")
        self.data.loc[1, "weight"] = "4 lb"
        self.data.loc[1, "visit_type"] = "not tested"
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Variable Name"] = (
            "billing_id"
        )
        self.data.rename(columns={"visit_type": "billing_id"}, inplace=True)
        self.add("comment", "test@example.org")
        notes = self.run_checks().notes
        for n, t in [
            (18, "non-Latin"),
            (19, "12 entries outside"),
            (20, "Mixed"),
            (22, "Possible reason labels: 1"),
            (23, "billing_id"),
            (24, "12 possible email"),
        ]:
            self.assertIn(t, notes[n])
        self.assertNotIn("test@example.org", notes[24])

    def test_no_coverage(self):
        self.data["systolic_bp"] = ""
        self.assertEqual(self.status(17), "Fail")
        self.data["systolic_bp"] = "1.2"
        self.data["unmapped"] = "1.2"
        self.assertEqual(self.status(17), "Fail")

    def test_export(self):
        from io import BytesIO
        from daims_review import export_review
        from daims_profile import profile
        from openpyxl import load_workbook

        report = self.run_checks()
        report.checklist.at[16, "Mark if true"] = "Not applicable"
        report.checklist.at[24, "Mark if true"] = "Pass"
        for summary in [None, profile(self.data, self.dd)]:
            out = BytesIO()
            with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
                export_review(writer, report, {16: "No dates"}, summary)
            book = load_workbook(out)
            self.assertEqual(book.active.title, "Results")
            marks = [book.active[f"C{i}"].value for i in range(6, 30)]
            n = marks.count("Pass")
            total = n + marks.count("Fail")
            self.assertEqual(
                book.active["A1"].value,
                f"DAIMS score: {n / total:.1%} ({n}/{total} applicable checks passed)",
            )
            self.assertIn(f"{24 - total} not applicable", book.active["A2"].value)
            self.assertEqual(book["Sheet1"].sheet_state, "hidden")
            self.assertEqual(book.active["C29"].value, "Pass")
            self.assertEqual(book.active.max_column, 4)
            self.assertEqual(book["Review"].sheet_state, "hidden")
            self.assertEqual(book.active["D5"].value, "Notification")
            self.assertEqual(book.active["C24"].value, "Fail")
            self.assertIn("Approved code list missing", book.active["D24"].value)
            self.assertEqual(book["Sheet1"]["B17"].value, "Unknown")
            self.assertEqual(book["Sheet1"]["C18"].value, "No")
            self.assertEqual(book["Review"]["B2"].value, "Not applicable")
            self.assertEqual(book["Review"]["E2"].value, "No dates")
            self.assertEqual(book["Review"]["C3"].value, "Yes")
            self.assertEqual(book["Review"]["B10"].value, "Pass")
            self.assertEqual(book["Review"]["F10"].value, "No flag detected")
            self.assertEqual(book["Review"]["F2"].value, "Not applicable")
            self.assertIn("cannot certify", book["Review"]["I10"].value)
            self.assertEqual(book["Review"]["B4"].value, "Not applicable")
            self.assertEqual("Dataset profile" in book.sheetnames, summary is not None)
            self.assertEqual(report.checklist.at[17, "Automatically checked"], "Yes")

    def test_partial_coverage_cannot_earn_a_pass(self):
        report = self.run_checks()
        self.assertEqual(list(report.screens.index), list(range(16, 25)))
        self.assertFalse(report.screens.isna().any().any())
        self.assertEqual(report.screens.at[16, "Screen result"], "Not applicable")
        self.assertEqual(report.screens.at[19, "Coverage"], "None")
        self.assertEqual(report.screens.at[24, "Screen result"], "No flag detected")
        self.assertEqual(
            report.checklist.at[24, "Mark if true"],
            ("Pass" if report.screens.at[24, "Coverage"] == "Rule applied" else "Fail"),
        )
        self.assertIn("cannot certify", report.screens.at[24, "Limitations"])
        self.assertEqual(self.run_checks().screens.at[17, "Coverage"], "Rule applied")

    def test_all_nine_flags_detected_in_one_run(self):
        self.add("start", "2024-02-31", "date and time", **{"Date format": "%Y-%m-%d"})
        self.add("diagnosis", "δ", **{"Approved codes": "A;B"})
        self.data.loc[0, "systolic_bp"] = "125,4"
        self.data.loc[1, "systolic_bp"] = "234.5"
        self.data.loc[2, "visit_type"] = "Routine"
        self.data.loc[3, "visit_type"] = "not tested"
        self.add("emailAddress", "test@example.org", Role="predictor")
        report = self.run_checks()
        self.assertEqual(report.screens["Screen result"].tolist(), ["Flagged"] * 9)
        self.assertEqual(report.screens.at[19, "Coverage"], "Partial")
        self.assertEqual(
            report.checklist.loc[16:, "Mark if true"].tolist(), ["Fail"] * 9
        )
        self.assertNotIn("test@example.org", report.notes[24])

    def test_codes_and_ranges(self):
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Approved codes"] = (
            "routine;urgent"
        )
        self.dd.loc[self.dd["Variable Name"] == "follow_up", "Approved codes"] = (
            "yes;no"
        )
        report = self.run_checks()
        self.assertEqual(report.screens.at[19, "Screen result"], "No flag detected")
        self.assertEqual(report.screens.at[19, "Coverage"], "Rule applied")
        self.data.loc[0, "systolic_bp"] = "250.0"
        self.assertEqual(self.status(11), "Fail")
        self.assertEqual(self.status(21), "Pass")

    def test_ambiguous_format_has_no_automatic_pass(self):
        self.data["systolic_bp"] = "1,234"
        report = self.run_checks()
        self.assertEqual(report.screens.at[17, "Coverage"], "Partial")
        self.assertEqual(report.checklist.at[17, "Mark if true"], "Fail")

    def test_date_separators_are_not_phone_numbers(self):
        self.add(
            "visit_date", "2025-02-20", "date and time", **{"Date format": "%Y-%m-%d"}
        )
        self.assertEqual(
            self.run_checks().screens.at[24, "Screen result"], "No flag detected"
        )
        self.data.loc[0, "visit_date"] = "test@example.org"
        self.assertEqual(self.run_checks().screens.at[24, "Screen result"], "Flagged")
        self.data.loc[0, "visit_date"] = "2025-02-20"
        self.add(
            "dateOfBirth", "2000-01-02", "date and time", **{"Date format": "%Y-%m-%d"}
        )
        self.assertEqual(self.run_checks().screens.at[24, "Screen result"], "Flagged")

    def test_dictionary_rules(self):
        self.data.loc[0, "visit_type"] = "not collected"
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Missing reasons"] = (
            "not collected;patient declined"
        )
        self.dd.loc[
            self.dd["Variable Name"] == "systolic_bp", "Available at prediction"
        ] = "no"
        report = self.run_checks()
        self.assertIn("1 entries match declared", report.notes[22])
        self.assertIn("unavailable at prediction", report.notes[23])

    def test_basic_screening_identified(self):
        report = review_dataset(self.data, self.dd, enhanced=False)
        self.assertIn("Basic rules only", report.notes[24])
        self.assertEqual(report.screens.at[24, "Coverage"], "Partial")

    def test_explicit_reasons_and_grouping(self):
        self.data.loc[1, "visit_id"] = self.data.loc[0, "visit_id"]
        self.data.loc[0, "visit_type"] = "not tested"
        self.assertEqual(self.status(22), "Fail")
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Missing reasons"] = (
            "not tested"
        )
        self.assertEqual(self.status(22), "Pass")
        self.assertEqual(self.status(23), "Pass")
        self.assertEqual(self.status(2), "Fail")
        self.dd.loc[
            self.dd["Variable Name"] == "visit_type", "Available at prediction"
        ] = "no"
        self.assertEqual(self.status(23), "Fail")

    def test_all_automatic_decisions_export(self):
        from io import BytesIO
        from openpyxl import load_workbook
        from daims_review import export_review
        import daims_screening

        if not daims_screening.available():
            self.skipTest("Enhanced screening extra required")
        self.add(
            "start",
            "2024-02-29",
            "date and time",
            **{"Date format": "%Y-%m-%d", "Units": "unitless"},
        )
        self.add(
            "text",
            "The patient was admitted with fever and chills and was discharged home on Monday.",
            **{"Units": "unitless"},
        )
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Approved codes"] = (
            "routine;urgent;not tested"
        )
        self.dd.loc[self.dd["Variable Name"] == "visit_type", "Missing reasons"] = (
            "not tested"
        )
        self.dd.loc[self.dd["Variable Name"] == "follow_up", "Approved codes"] = (
            "yes;no"
        )
        self.dd.loc[self.dd["Variable Name"] == "text", "Approved codes"] = (
            self.data.at[0, "text"]
        )
        self.data.at[0, "visit_type"] = "not tested"
        report = self.run_checks()
        self.assertEqual(
            report.checklist.loc[16:, "Mark if true"].tolist(), ["Pass"] * 9
        )
        self.assertTrue(report.checklist["Automatically checked"].eq("Yes").all())
        out = BytesIO()
        with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
            export_review(writer, report)
        book = load_workbook(out)
        self.assertEqual(
            [book.active[f"C{i}"].value for i in range(6, 30)],
            report.checklist["Mark if true"].tolist(),
        )
        self.assertEqual(
            [book["Review"][f"C{i}"].value for i in range(2, 11)], ["Yes"] * 9
        )

    def test_fallback(self):
        report = review_dataset(self.data, self.dd, enhanced=False)
        self.assertEqual(report.checklist.at[24, "Mark if true"], "Fail")
        self.data.at[0, "visit_type"] = "test@example.org"
        report = review_dataset(self.data, self.dd, enhanced=False)
        self.assertEqual(report.checklist.at[24, "Mark if true"], "Fail")
        self.assertEqual(report.checklist.at[24, "Automatically checked"], "Yes")

    def test_inapplicable_is_distinct_from_insufficient_input(self):
        self.data.at[0, "systolic_bp"] = "118"
        report = self.run_checks()
        for n in (16, 17, 18, 22):
            self.assertEqual(report.screens.at[n, "Screen result"], "Not applicable")
            self.assertEqual(report.checklist.at[n, "Mark if true"], "Not applicable")
        self.assertEqual(report.screens.at[19, "Screen result"], "Not assessed")
        self.add("comment", "kort tekst")
        self.assertEqual(self.status(18), "Not applicable")
        self.data.at[0, "comment"] = "δ"
        self.assertEqual(self.status(18), "Fail")

    def test_empty_and_unusable(self):
        for fn in (review_dataset, validate_dataset):
            with self.assertRaisesRegex(ValueError, "observation"):
                fn(self.data.iloc[:0], self.dd)
        self.data["systolic_bp"] = "abc"
        for fn in (review_dataset, validate_dataset):
            self.assertEqual(
                fn(self.data, self.dd).checklist.at[11, "Mark if true"],
                "Unknown" if fn is validate_dataset else "Fail",
            )
        self.assertEqual(self.status(15), "Fail")
        self.assertEqual(self.status(21), "Fail")
        self.data["systolic_bp"] = ""
        for n in (7, 11, 15, 17, 21):
            self.assertEqual(self.status(n), "Fail")

    def test_applicability_and_counts(self):
        from daims_review import assessment_counts

        self.data.drop(columns="systolic_bp", inplace=True)
        self.dd = self.dd[self.dd["Variable Name"] != "systolic_bp"]
        result = self.run_checks().checklist["Mark if true"]
        for n in (7, 11, 14, 15, 17, 21):
            self.assertEqual(result[n], "Not applicable")
        counts = assessment_counts(result)
        self.assertEqual(counts["applicable"], 24 - counts["inapplicable"])
        self.assertEqual(counts["assessed"], counts["passed"] + counts["failed"])
        self.assertEqual(counts["unknown"], counts["applicable"] - counts["assessed"])

    def test_score_excludes_inapplicable_checks(self):
        from daims_review import assessment_title

        for passed, failed, expected in [
            (14, 6, "70.0% (14/20 applicable checks passed)"),
            (14, 3, "82.4% (14/17 applicable checks passed)"),
            (0, 24, "0.0% (0/24 applicable checks passed)"),
            (20, 0, "100.0% (20/20 applicable checks passed)"),
            (0, 0, "unavailable (no applicable checks)"),
        ]:
            status = pd.Series(["Pass"] * passed + ["Fail"] * failed
                               + ["Not applicable"] * (24 - passed - failed))
            self.assertEqual(assessment_title(status), "DAIMS score: " + expected)
        with self.assertRaises(ValueError):
            assessment_title(pd.Series(["Pass", "Unknown"]))

    def test_three_outcomes(self):
        for enhanced in (False, None):
            df = review_dataset(self.data, self.dd, enhanced=enhanced).checklist
            self.assertEqual(len(df), 24)
            self.assertTrue(
                df["Mark if true"].isin(["Pass", "Fail", "Not applicable"]).all()
            )
            self.assertIn("Missing or insufficient evidence", df.at[19, "Notification"])
            self.assertTrue(df["Automatically checked"].eq("Yes").all())

    def test_numeric_rule_separation(self):
        self.data.at[0, "systolic_bp"] = "118,4"
        self.assertEqual(self.status(7), "Pass")
        self.assertEqual(self.status(17), "Fail")
        self.data.at[0, "systolic_bp"] = "120.5"
        self.add("copy", self.data.systolic_bp, "continuous", Role="feature")
        self.assertEqual(self.status(14), "Fail")
        self.data["copy"] = "100"
        self.assertEqual(self.status(14), "Fail")

    def test_measurement_phone_context(self):
        import daims_screening as detector

        if not detector.available():
            self.skipTest("Enhanced screening extra required")
        self.data.at[0, "systolic_bp"] = "263358.03"
        self.assertEqual(self.status(24), "Pass")
        for value in (
            "+45 32 12 34 56",
            "211062-5629",
            "test@example.org",
            "192.0.2.1",
        ):
            self.data.at[0, "systolic_bp"] = value
            self.assertEqual(self.status(24), "Fail")
