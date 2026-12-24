import json
from pathlib import Path
import unittest
from daims_evidence import RULES, REFERENCES

class ReferenceAlignment(unittest.TestCase):
    def test_checklist_guide_alignment(self):
        guide = Path(__file__).resolve().parents[1] / 'guide'
        literature = json.loads((guide / 'literature.json').read_text(encoding='utf-8'))
        passages = (guide / 'evidence.md').read_text(encoding='utf-8')
        for key in literature['papers']:
            self.assertEqual(passages.count('| `' + key + '` |'), 1, key)
        self.assertEqual(set(RULES), set(range(1, 25)))
        for number, (sources, reason, limits) in RULES.items():
            _, note, keys = literature['rules'][f'check.{number}']
            self.assertEqual(note, reason + ' ' + limits)
            for source in sources:
                key = {1:'kahn', 10:'leakage'}.get(source, f'checkSource{source}')
                self.assertIn(key, keys)
                if source not in (1, 10):
                    self.assertEqual(literature['papers'][key][1], REFERENCES[source][2])
