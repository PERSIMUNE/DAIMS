from io import BytesIO
from pathlib import Path
import unittest
import pandas as pd
from openpyxl import load_workbook
from daims_evidence import RULES, REFERENCES, citations
from daims_review import assessment_title, review_dataset, export_review, results_table


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        path = Path(__file__).resolve().parents[1] / "examples" / "all-checks"
        data, dd = [pd.read_csv(path / f"reviewed-{kind}.csv", dtype=str, keep_default_na=False)
                    for kind in ("data", "dictionary")]
        self.data, self.dd = data, dd
        self.report = review_dataset(data, dd, original_text=True, enhanced=False)

    def test_equal_weight_for_every_id(self):
        for n in range(1, 25):
            self.report.checklist["Mark if true"] = "Pass"
            self.report.checklist.at[n, "Mark if true"] = "Fail"
            status = results_table(self.report)["Result"]
            self.assertEqual(assessment_title(status), "DAIMS score: 95.8% (23/24 applicable checks passed)")
            self.report.checklist.at[n, "Mark if true"] = "Not applicable"
            status = results_table(self.report)["Result"]
            self.assertIn("100.0% (23/23", assessment_title(status))

    def test_sources_and_total(self):
        out = BytesIO()
        with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
            export_review(writer, self.report)
        book = load_workbook(out)
        self.assertIn("pending  ·  21 of 24", book.active["A1"].value)
        self.assertEqual(list(RULES), list(range(1, 25)))
        self.assertEqual({i for rule in RULES.values() for i in rule[0]}, set(REFERENCES))
        for n in RULES:
            self.assertEqual(book.active[f"F{n+4}"].value, RULES[n][1])
            refs = RULES[n][0]
            cell = book.active.cell(n+4, 7)
            self.assertEqual(cell.value, citations(n))
            self.assertEqual(cell.hyperlink.location, f"'References'!A{refs[0]+2}")
            for ref in refs:
                self.assertIn(f"[{ref}]", cell.comment.text)
        marks = [book.active[f"C{i}"].value for i in range(5, 29)]
        self.assertEqual(marks.count("Pass"), 21)
        self.assertEqual([i for i, m in enumerate(marks, 1) if m is None], [18,20,24])
        self.assertIn("Lingua", book.active["D22"].value)
        for n, (_, _, url) in REFERENCES.items():
            self.assertEqual(book["References"][f"D{n+2}"].hyperlink.target, url)

    def test_snapshot_and_comments(self):
        out = BytesIO()
        with pd.ExcelWriter(out, engine="xlsxwriter") as writer:
            export_review(writer, self.report, {1: "=1+2", 18: "Check at source"})
        b = load_workbook(out)
        self.assertEqual(b.sheetnames, ["DAIMS Checklist", "References"])
        self.assertEqual(b.active["H5"].data_type, "s")
        self.assertEqual(b.active["H22"].value, "Check at source")
        self.assertIn("Not assessed", b.active["D22"].value)
        for n in (20, 24):
            self.assertIn("Partial coverage", b.active[f"D{n+4}"].value)

    def test_missing_packages(self):
        from unittest.mock import patch
        with patch("daims_screening.available", return_value=False):
            report = review_dataset(self.data, self.dd, original_text=True)
        self.assertIn("packages were not all available", report.notes[18])
        marks = report.checklist["Mark if true"]
        self.assertEqual(list(marks[marks == ""].index), [18, 20, 24])
        self.assertIn("pending", assessment_title(marks))
