"""Public examples and synthetic controls, not clinical sensitivity estimates."""

import unittest
from unittest.mock import patch
from importlib.util import find_spec

import pandas as pd
import daims_screening as screens


@unittest.skipUnless(
    screens.available(), "Install .[screening] to test package detectors"
)
class LocalScreens(unittest.TestCase):
    def test_structured_identifiers_offline(self):
        cases = {
            "test@example.org": "email",
            "Call +45 32 12 34 56": "phone",
            "211062-5629": "Danish CPR",
            "192.0.2.1": "network address",
            "4111 1111 1111 1111": "payment card",
            "GB82 WEST 1234 5698 7654 32": "bank account",
        }
        with (
            patch("socket.getaddrinfo", side_effect=AssertionError("network lookup")),
            patch("socket.socket.connect", side_effect=AssertionError("connection")),
        ):
            for text, kind in cases.items():
                with self.subTest(kind=kind):
                    result = screens.identifiers(pd.Series([text, text]))
                    self.assertEqual(result[kind], 2)
                    self.assertNotIn(text, str(result))
        for text in [
            "120.5",
            "120/80",
            "negative",
            "p01",
            "1.2e-05",
            "12345678",
            "511062-5629",
        ]:
            with self.subTest(text=text):
                self.assertFalse(screens.identifiers(pd.Series([text])))

    def test_language(self):
        data = pd.Series(
            [
                "The patient was admitted with fever and chills and was discharged home on Monday.",
                "Patienten blev indlagt med feber og kulderystelser og blev udskrevet igen dagen efter.",
                "HbA1c",
                "ECG",
                "42",
            ]
        )
        self.assertEqual(
            screens.languages(data), {"English": 1, "other": 1, "short": 2}
        )

    def test_units(self):
        self.assertEqual(screens.unit_difference("mg", "mg"), "same")
        self.assertEqual(screens.unit_difference("mg", "mL"), "incompatible dimensions")
        self.assertEqual(
            screens.unit_difference("g", "mg"),
            "different units with compatible dimensions",
        )
        self.assertEqual(screens.unit_difference("abcXYZ", "g"), "unresolved")

    @unittest.skipUnless(find_spec("en_core_web_sm"), "Optional English entity model")
    def test_local_english(self):
        found = screens.identifiers(
            pd.Series(["Dr Jane Smith was examined in London on Tuesday."]), names=True
        )
        self.assertEqual(found, {"person": 1, "place": 1})


class AutomaticNames(unittest.TestCase):
    def test_unavailable_model(self):
        with (
            patch.object(screens, "available", return_value=True),
            patch.object(screens, "find_spec", return_value=None),
        ):
            self.assertFalse(screens.english_screen_available())

    def test_installed_model(self):
        with (
            patch.object(screens, "available", return_value=True),
            patch.object(screens, "find_spec", return_value=object()),
            patch.object(screens, "_english_model") as model,
        ):
            self.assertTrue(screens.english_screen_available())
            model.side_effect = OSError("Unavailable")
            self.assertFalse(screens.english_screen_available())

    @unittest.skipUnless(screens.available(), "Requires enhanced screening")
    def test_code_exclusion_only_for_names(self):
        with patch.object(screens, "_english_model") as model:
            model.return_value.return_value.ents = []
            result = screens.identifiers(
                pd.Series(["C0001", "A Morris", "test@example.org"]), names=True
            )
            self.assertEqual(result["email"], 1)
            model.return_value.assert_any_call("A Morris")
            self.assertNotIn(
                ("C0001",), [c.args for c in model.return_value.call_args_list]
            )
