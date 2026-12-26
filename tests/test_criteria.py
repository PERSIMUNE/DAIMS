"""The manual and automated checklists must share the same numbered criteria."""
from pathlib import Path
import unittest
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from daims_review import ITEMS

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "DAIMS_DatasetName_DDMMYYYY"


class CriterionTests(unittest.TestCase):
    def test_templates_match_report(self):
        self.assertEqual(len(set(ITEMS)), 24)
        with ZipFile(TEMPLATE.with_suffix(".docx")) as doc:
            tree = ET.fromstring(doc.read("word/document.xml"))
        ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
        rows = tree.find(".//w:tbl", ns).findall("w:tr", ns)
        self.assertEqual(len(rows), 25)
        md = TEMPLATE.with_suffix(".md").read_text(encoding="utf-8").splitlines()
        for i, criterion in enumerate(ITEMS, 1):
            cells = ["".join(c.itertext()) for c in rows[i].findall("w:tc", ns)]
            self.assertEqual(cells[:2], [str(i), criterion])
            self.assertIn(f"| {i} | {criterion} | | |", md)
