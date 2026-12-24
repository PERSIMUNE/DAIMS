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

    @unittest.skipUnless(find_spec("en_core_web_sm") or screens.model_path("en_core_web_sm").is_dir(), "Optional English entity model")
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


@unittest.skipUnless(screens.available(), "Requires enhanced screening")
class LanguageSelection(unittest.TestCase):
    def test_multiple_models_count_each_cell_once(self):
        from types import SimpleNamespace
        def model(code):
            labels = {"da": ["PER", "LOC"], "sv": ["PRS"], "nb": ["GPE_LOC"],
                      "ko": ["PS", "LC"], "ja": ["PERSON", "GPE"], "zh": ["PERSON", "LOC"],
                      "pl": ["persName", "placeName"], "en": ["PERSON", "GPE"]}
            return lambda text: SimpleNamespace(
                ents=[SimpleNamespace(label_=label) for label in labels[code]]
            )
        with patch.object(screens, "entity_model", side_effect=model) as load:
            values = pd.Series(["Jane Smith in London"] * 2)
            self.assertFalse(screens.identifiers(values))
            load.assert_not_called()
            for lang in ["ko", "ja", "zh", ("ko", "ja", "zh"), "da", "pl", "en", ("da", "en"), ("sv", "nb")]:
                codes = (lang,) if isinstance(lang, str) else lang
                self.assertEqual(screens.identifiers(values, names=codes),
                                 {"person": 2, "place": 2})

    def test_bad_model_is_never_installed(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        with TemporaryDirectory() as tmp, patch.object(screens, "find_spec", return_value=None), \
                patch.object(Path, "home", return_value=Path(tmp)), patch("requests.get") as get:
            get.return_value.__enter__.return_value.iter_content.return_value = [b"incomplete"]
            with self.assertRaisesRegex(ValueError, "checksum"):
                screens.prepare_model("da")
            self.assertFalse(screens.model_path("da_core_news_sm").exists())

    def test_report_records_only_selected_languages(self):
        from daims_review import review_dataset
        df = pd.DataFrame({"note": ["Jane Smith lives in London."]})
        dd = pd.DataFrame({"Variable Name": ["note"], "Role": ["feature"],
                           "Variable Type": ["categorical"]})
        with patch.object(screens, "entity_model") as model:
            model.return_value.return_value.ents = []
            result = review_dataset(df, dd, entity_languages=["da", "fr"])
            self.assertIn("Danish, French", result.notes[24])
            self.assertNotIn("Jane Smith", result.notes[24])
            self.assertNotIn("English", result.notes[24])

    def test_japanese_dictionary_only_for_japanese(self):
        with patch.object(screens, "_install_data") as install, patch.object(
            screens, "find_spec", return_value=None
        ):
            for code in ("zh", "ko"):
                screens.prepare_model(code)
                self.assertEqual(install.call_count, 1)
                self.assertIn(screens.ENTITY_MODELS[code][1], install.call_args.args[0])
                install.reset_mock()
            screens.prepare_model("ja")
            self.assertEqual(install.call_count, 2)
            self.assertEqual(install.call_args.args[-1], screens._dictionary_dir())

    def test_cached_resources_work_without_downloads(self):
        with patch.object(screens, "find_spec", return_value=None), patch.object(
            screens.Path, "is_dir", return_value=True
        ), patch("requests.get") as get:
            for code in screens.ENTITY_MODELS:
                screens.prepare_model(code)
            get.assert_not_called()
