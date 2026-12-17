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
        pd.testing.assert_frame_equal(base.loc[:15], got.loc[:15])
        self.assertEqual(list(base.loc[16:, "Mark if true"]), ["Unknown"] * 9)
        self.assertEqual(list(got.loc[18:, "Mark if true"]), ["Review required"] * 7)
        self.assertEqual(got.at[17, "Mark if true"], "Pass")
        self.assertEqual(got.at[16, "Mark if true"], "Review required")

    def test_original_required(self):
        for text in [True, False]:
            self.data["systolic_bp"] = self.data.systolic_bp.astype(float)
            self.assertEqual(
                review_dataset(self.data, self.dd, original_text=text).checklist.at[
                    17, "Mark if true"
                ],
                "Review required",
            )

    def test_decimal(self):
        for v, result in [
            ("1,2", "Fail"),
            ("1,234", "Review required"),
            ("118", "Review required"),
            ("3.4e-5", "Pass"),
            ("123 kg", "Review required"),
        ]:
            with self.subTest(v=v):
                self.data.loc[0, "systolic_bp"] = v
                self.assertEqual(self.status(17), result)

    def test_dates(self):
        self.add("start", "2024-02-29", "date and time")
        self.assertEqual(self.status(16), "Review required")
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
            (22, "1 possible reason"),
            (23, "billing_id"),
            (24, "12 possible email"),
        ]:
            self.assertIn(t, notes[n])
        self.assertNotIn("test@example.org", notes[24])

    def test_no_coverage(self):
        self.data["systolic_bp"] = ""
        self.assertEqual(self.status(17), "Review required")
        self.data["systolic_bp"] = "1.2"
        self.data["unmapped"] = "1.2"
        self.assertEqual(self.status(17), "Review required")

    def test_export(self):
        from io import BytesIO
        from daims_review import export_review
        from daims_profile import profile
        from openpyxl import load_workbook

        report = self.run_checks()
        report.checklist.at[16, "Mark if true"] = "Not applicable"
        for summary in [None, profile(self.data, self.dd)]:
            out = BytesIO()
            with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
                export_review(writer, report, {16: "No dates"}, summary)
            book = load_workbook(out)
            self.assertEqual(book["Sheet1"]["B17"].value, "Unknown")
            self.assertEqual(book["Sheet1"]["C18"].value, "No")
            self.assertEqual(book["Review"]["B2"].value, "Not applicable")
            self.assertEqual(book["Review"]["E2"].value, "No dates")
            self.assertEqual(book["Review"]["C3"].value, "Yes")
            self.assertEqual(book["Review"]["B4"].value, "Review required")
            self.assertEqual("Dataset profile" in book.sheetnames, summary is not None)
            self.assertEqual(report.checklist.at[17, "Automatically checked"], "Yes")
