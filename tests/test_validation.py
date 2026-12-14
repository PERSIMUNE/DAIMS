from pathlib import Path
import unittest

import pandas as pd

from daims import validate_dataset


EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "synthetic-clinic"


class ValidationTests(unittest.TestCase):
    def load_example(self, stage):
        data = pd.read_csv(EXAMPLE / f"{stage}-data.csv", dtype=str, keep_default_na=False)
        dictionary = pd.read_csv(EXAMPLE / f"{stage}-dictionary.csv")
        return data, dictionary

    def test_synthetic_checklist(self):
        for stage, expected in (("starter", "Fail"), ("reviewed", "Pass")):
            with self.subTest(stage=stage):
                data, dictionary = self.load_example(stage)
                report = validate_dataset(data, dictionary)
                self.assertEqual(list(report.checklist.index), list(range(1, 25)))
                self.assertEqual(report.checklist.loc[[8, 10, 12], "Mark if true"].tolist(), [expected] * 3)
                self.assertEqual(report.checklist.loc[16:24, "Mark if true"].tolist(), ["Unknown"] * 9)

    def test_outcome_last_without_identifier(self):
        data, dictionary = self.load_example("reviewed")
        data = data.drop(columns="visit_id")
        dictionary = dictionary[dictionary["Role"] != "identifier"]
        checklist = validate_dataset(data, dictionary).checklist
        self.assertEqual(checklist.loc[5, "Mark if true"], "Fail")
        self.assertEqual(checklist.loc[6, "Mark if true"], "Pass")

    def test_missing_outcome_with_identifier(self):
        data, dictionary = self.load_example("reviewed")
        dictionary["Role"] = dictionary["Role"].replace("outcome", "feature")
        checklist = validate_dataset(data, dictionary).checklist
        self.assertEqual(checklist.loc[6, "Mark if true"], "Fail")
        self.assertIn("No column has Role as outcome", checklist.loc[6, "Notification"])

    def test_typed_input_and_non_default_dictionary_index(self):
        data, dictionary = self.load_example("reviewed")
        data["systolic_bp"] = pd.to_numeric(data["systolic_bp"])
        dictionary.index += 10
        original_data, original_dictionary = data.copy(), dictionary.copy()

        report = validate_dataset(data, dictionary)

        self.assertEqual(report.checklist.loc[[5, 7, 11], "Mark if true"].tolist(), ["Pass"] * 3)
        pd.testing.assert_frame_equal(data, original_data)
        pd.testing.assert_frame_equal(dictionary, original_dictionary)

    def test_reports_missing_dictionary_column(self):
        data, dictionary = self.load_example("starter")
        with self.assertRaisesRegex(ValueError, "Missing data dictionary columns: variable name"):
            validate_dataset(data, dictionary.drop(columns="Variable Name"))

    def test_predictor_role_is_accepted_as_feature(self):
        data, dictionary = self.load_example("reviewed")
        expected = validate_dataset(data, dictionary).checklist

        dictionary["Role"] = dictionary["Role"].replace("feature", "Predictor")
        self.assertIn("Predictor", dictionary["Role"].tolist())
        report = validate_dataset(data, dictionary)

        pd.testing.assert_frame_equal(report.checklist, expected)

    def test_reports_invalid_role(self):
        data, dictionary = self.load_example("reviewed")
        dictionary.loc[dictionary.index[1], "Role"] = "input"
        with self.assertRaisesRegex(ValueError, "Invalid role: 'input'.*'predictor' is also accepted"):
            validate_dataset(data, dictionary)
