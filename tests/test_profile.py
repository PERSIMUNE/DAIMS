import unittest, pandas as pd, json
from daims_profile import profile, hints


class ProfileTests(unittest.TestCase):
    def setUp(self):
        self.data = pd.DataFrame(
            dict(
                person=["private_A", "private_A", "private_A", "private_B", None],
                date=["2023-01-05", "2023-01-01", "2023-01-02", "invalid", None],
                x=[1, None, 3, 4, 5],
                label=["affected", "unaffected", "affected", None, "affected"],
                event=[1, 0, 0, 1, 7],
            )
        )
        self.dd = pd.DataFrame(
            {
                "Role": ["Identifier", "other", "Predictor", "Outcome", "other"],
                "Variable Name": self.data.columns,
                "Variable Type": [
                    "categorical",
                    "date and time",
                    "continuous",
                    "categorical",
                    "categorical",
                ],
            }
        )

    def test_sizes(self):
        p = profile(self.data, self.dd)
        self.assertEqual(
            [
                p[k]
                for k in (
                    "rows",
                    "uniqueIDs",
                    "missingIDs",
                    "repeatedIDs",
                    "medianRows",
                    "predictors",
                    "missingCells",
                    "missingOutcomes",
                    "class1",
                    "class2",
                )
            ],
            [5, 2, 1, 1, 2, 1, 1, 1, 1, 3],
        )
        self.assertEqual(hints(p), ("two_levels", "repeated"))
        self.assertNotIn("spanDays", p)
        self.assertNotIn("eventRows", p)

    def test_time_event(self):
        p = profile(self.data, self.dd, "date", "event")
        self.assertEqual(
            [
                p[k]
                for k in (
                    "spanDays",
                    "unusableDates",
                    "gaps",
                    "minHours",
                    "medianHours",
                    "maxHours",
                    "eventRows",
                    "censoredRows",
                    "unknownEvents",
                )
            ],
            [4, 2, 2, 24, 48, 72, 2, 2, 1],
        )

    def test_no_values(self):
        s = json.dumps(profile(self.data, self.dd, "date", "event"))
        for secret in ("private_A", "affected", "2023-01", "unaffected"):
            self.assertNotIn(secret, s)

    def test_no_id(self):
        p = profile(self.data.drop(columns=["person"]), self.dd, time="date")
        for key in ["uniqueIDs", "medianHours", "gaps"]:
            self.assertNotIn(key, p)

    def test_ambiguous(self):
        self.dd.loc[4, "Role"] = "outcome"
        p = profile(self.data, self.dd)
        self.assertEqual(p["outcomes"], 2)
        self.assertEqual(hints(p)[0], "unknown")
        self.assertNotIn("classes", p)

    def test_all_missing(self):
        self.data["label"] = None
        p = profile(self.data, self.dd)
        self.assertEqual(p["classes"], 0)
        self.assertEqual(hints(p)[0], "unknown")
