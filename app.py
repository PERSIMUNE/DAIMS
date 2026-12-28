"""Run the same application from checkout and installed wheel."""
from pathlib import Path
import runpy
import sys
from importlib import reload
from inspect import signature

# Streamlit can retain imported modules when run_path picks up a new script.
# Refresh the dependent modules once when upgrading a live pre-preview worker.
evidence = sys.modules.get("daims_evidence")
workbook = sys.modules.get("daims_workbook")
review = sys.modules.get("daims_review")
if evidence is not None and (
    25 not in getattr(evidence, "APP_REFERENCES", {})
    or (workbook and not hasattr(workbook, "screening_details"))
    or (review and "automatic" not in signature(review.review_dataset).parameters)
):
    reload(evidence)
    for name in ("daims_workbook", "daims_review"):
        if name in sys.modules:
            reload(sys.modules[name])

runpy.run_path(str(Path(__file__).with_name("daims_app.py")), run_name="__main__")
