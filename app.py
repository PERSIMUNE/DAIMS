"""Run the same application from checkout and installed wheel."""
from pathlib import Path
import runpy

runpy.run_path(str(Path(__file__).with_name("daims_app.py")), run_name="__main__")
