"""Offline regression tests without installing model weights."""
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
import daims_gliner as g


class MultilingualChecks(unittest.TestCase):
    def test_words(self):
        for phrase in ("राहुल शर्मा", "محمد رضایی", "محمد علي"):
            self.assertEqual(list(g._words(phrase)), phrase.split())
        self.assertEqual(list(g._words("東京上海")), list("東京上海"))

    def test_no_truncation(self):
        class Tokenizer:
            def encode(self, data, **kwargs):
                return SimpleNamespace(ids=[1] * (4 * len(data)), words=data[len(g.PROMPT):])

        words = list(range(470))
        windows = list(g._windows(words, Tokenizer()))
        self.assertEqual(set(i for enc, _ in windows for i in enc.words), set(words))
        for (prev, _), (current, _) in zip(windows, windows[1:]):
            self.assertEqual(prev.words[1-g.WIDTH:], current.words[:g.WIDTH-1])

    def test_invalid_span_and_threshold(self):
        with patch.object(g, "load") as load:
            tok, session = load.return_value = (unittest.mock.Mock(), unittest.mock.Mock())
            tok.encode.return_value = SimpleNamespace(
                ids=list(range(8)), attention_mask=[1]*8, word_ids=[None,0,1,2,3,4,5,None])
            logits = np.ones((1,1,g.WIDTH,2))
            logits[0,0,0] = [0,1]
            session.run.return_value = [logits]
            self.assertEqual(g.categories("Example"), {"place"})
            self.assertEqual(session.run.call_args.args[1]["words_mask"].tolist(),
                             [[0,0,0,0,0,0,1,0]])

    def test_setup_is_separate_from_inference(self):
        with patch.object(g, "load", side_effect=ValueError("model missing")), \
                patch.object(g, "prepare") as prepare:
            with self.assertRaises(ValueError):
                g.categories("Example")
            prepare.assert_not_called()
