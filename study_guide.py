"""Build the standalone guide or attach a checklist in the Streamlit app."""

import base64
import json
from pathlib import Path

from daims_profile import hints, LABELS

SOURCE = Path(__file__).parent / "guide"
CODES = {
    "Pass": "P",
    "Fail": "F",
    "Unknown": "U",
    "Review required": "R",
    "Not applicable": "N",
}


def render_guide(checklist=None, summary=None, screens=None):
    def read(name):
        return (SOURCE / name).read_text(encoding="utf-8")

    reader = read("import.js").replace("DAIMS_EXPECTED_ITEMS", read("items.json"))
    logo = base64.b64encode((SOURCE.parent / "DAIMSlogo.svg").read_bytes()).decode(
        "ascii"
    )
    html = (
        read("screen.html")
        .replace("__LOGO__", logo)
        .replace("/*MAP_CSS*/", read("map.css"))
        .replace("/*MAP_JS*/", read("map.js"))
        .replace("/*RULES*/", read("rules.js"))
        .replace("/*PAPER_DATA*/ null", read("literature.json"))
        .replace("/*IMPORT*/", reader)
        .replace("/*DEMOS*/", read("profiles.json"))
        .replace("/*PUBLIC_REPORTS*/", read("public-reports.json"))
    )
    if checklist is None:
        return html
    # The iframe receives only fixed codes and numeric aggregates. Never include
    # variable names, notifications, individual values or investigator notes.
    code = "".join(CODES[checklist.at[n, "Mark if true"]] for n in range(1, 25))
    screen_code = ""
    if screens is not None:
        statuses = {"Flagged": "F", "No flag detected": "C", "Not assessed": "U", "Not applicable": "N"}
        coverage = {"Rule applied": "A", "Partial": "P", "None": "N"}
        screen_code = "".join(
            statuses[screens.at[n, "Screen result"]] + coverage[screens.at[n, "Coverage"]]
            for n in range(16, 25)
        )
    summary = {} if summary is None else summary
    allowed = set(LABELS) | {f"class{i}" for i in range(1, 31)}
    if set(summary) - allowed:
        raise ValueError("Unexpected profile field")
    if any(type(x) not in (int, float) for x in summary.values()):
        raise ValueError("Expected numeric profile aggregates")
    payload = (
        json.dumps(summary, allow_nan=False)
        .replace("<", r"\u003c")
        .replace("'", r"\u0027")
    )
    return (
        html.replace("__STATUS_ONLY__", code)
        .replace("__SCREENS__",screen_code)
        .replace("__REPORT_HINTS__", ",".join(hints(summary)))
        .replace("__PROFILE_DATA__", payload)
    )


if __name__ == "__main__":
    html = render_guide()
    Path("DAIMS-guide.html").write_text(html, encoding="utf-8")
    Path("DAIMS-map.html").write_text(
        html.replace("/*OPEN_MAP*/false", "true"), encoding="utf-8"
    )
