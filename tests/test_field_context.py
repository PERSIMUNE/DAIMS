import unittest
from pathlib import Path
import pandas as pd
from daims_formats import parse_column
from daims_review import review_dataset
from daims_screening import available


class FieldContext(unittest.TestCase):
    def setUp(self):
        base = Path(__file__).resolve().parents[1] / "examples" / "all-checks"
        self.data, self.dd = [
            pd.read_csv(base / f"reviewed-{part}.csv", dtype=str, keep_default_na=False)
            for part in ("data", "dictionary")
        ]

    def assess(self, enhanced=False):
        return review_dataset(
            self.data, self.dd, original_text=True, enhanced=enhanced
        ).checklist

    def test_inference_preserves_input(self):
        for sep in (".", ","):
            source = pd.Series(
                [v.replace(".", sep) for v in ["1.234", "2.3", "0.456", "NA"]]
            )
            before = source.copy()
            parsed, count, _, label = parse_column(source, {})
            self.assertEqual(count, 0)
            self.assertEqual(parsed.iloc[0], "1.234")
            self.assertIn("inferred", label)
            pd.testing.assert_series_equal(source, before)

    def test_unreliable_context_stays_open(self):
        for values in [
            ["1.234", "2.345"],
            ["1.234", "2.3", "2.3"],
            ["1.234", "2.3", "3.4", "1,234"],
            ["1.234", "2.3", "3.4", "bad"],
        ]:
            self.assertTrue(pd.isna(parse_column(pd.Series(values), {})[0].iloc[0]))

    def test_grouping_is_explicit(self):
        p = parse_column(
            pd.Series(["1.234", "2.345"]),
            {"decimal separator": "comma", "thousands separator": "point"},
        )
        self.assertEqual(p[0].tolist(), ["1234", "2345"])

    def test_code_fallback_exact(self):
        self.dd.loc[
            self.dd["Variable Name"] == "culture_positive", "Categories or range"
        ] = ""
        self.assertEqual(self.assess().at[12, "Mark if true"], "Pass")
        self.data.at[0, "culture_positive"] = "YES"
        self.assertEqual(self.assess().at[12, "Mark if true"], "Fail")

    def test_distinct_lists(self):
        self.dd.loc[
            self.dd["Variable Name"] == "culture_positive", "Categories or range"
        ] = "yes"
        self.assertEqual(self.assess().at[12, "Mark if true"], "Fail")
        self.assertEqual(self.assess().at[19, "Mark if true"], "Pass")

    def test_empty_unmapped_field(self):
        self.data["unmapped"] = ""
        r = self.assess()
        self.assertEqual(r.at[1, "Mark if true"], "Fail")
        self.assertEqual(r.at[9, "Mark if true"], "Fail")
        self.assertEqual(r.at[22, "Mark if true"], "")
        for n in (12, 14, 17, 21):
            self.assertEqual(r.at[n, "Mark if true"], "Pass")
        for text in ["NA", "1.2"]:
            self.data.at[0, "unmapped"] = text
            self.assertEqual(self.assess().at[17, "Mark if true"], "")

    def test_blocked_rank(self):
        self.data["pulse"] = "1.234"
        r = self.assess()
        self.assertEqual(r.at[14, "Mark if true"], "")
        self.assertIn("checks 7 and 17", r.at[14, "Notification"])
        self.assertNotIn("Insufficient complete rows", r.at[14, "Notification"])

    def test_id_overlap_is_not_clearance(self):
        self.data.at[0, "case_id"] = "32123456"
        for enhanced in [False, True] if available() else [False]:
            r = self.assess(enhanced)
            self.assertEqual(r.at[24, "Mark if true"], "")
            self.assertIn("numeric IDs", r.at[24, "Notification"])
            self.assertNotIn("32123456", r.at[24, "Notification"])

    @unittest.skipUnless(available(), "Enhanced detectors required")
    def test_explicit_contact_in_id(self):
        for text, kind in [
            ("+45 32 12 34 56", "phone"),
            ("test@example.org", "email"),
            ("211062-5629", "CPR"),
        ]:
            self.data.at[0, "case_id"] = text
            r = self.assess(True)
            self.assertEqual(r.at[24, "Mark if true"], "")
            self.assertIn(kind, r.at[24, "Notification"])
