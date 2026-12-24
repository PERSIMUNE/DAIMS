from pathlib import Path
from daims_guide import CODES, render_guide

if __name__ == "__main__":
    html = render_guide()
    Path("DAIMS-guide.html").write_text(html, encoding="utf-8")
    Path("DAIMS-map.html").write_text(
        html.replace("/*OPEN_MAP*/false", "true"), encoding="utf-8"
    )
