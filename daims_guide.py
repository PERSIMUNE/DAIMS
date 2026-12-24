"""Build the standalone guide or attach a checklist in the Streamlit app."""

import base64
import json
from pathlib import Path

from daims_profile import hints, LABELS

SOURCE = Path(__file__).parent / "daims_resources"
if not (SOURCE / "screen.html").is_file():
    SOURCE = Path(__file__).parent / "guide"
CODES = {
    "Pass": "P",
    "Fail": "F",
    "Unknown": "U",
    "Review required": "R",
    "": "U",
    "Not applicable": "N",
}


def render_guide(checklist=None, summary=None, screens=None, *, embedded=False):
    def read(name):
        return (SOURCE / name).read_text(encoding="utf-8")

    reader = read("import.js").replace("DAIMS_EXPECTED_ITEMS", read("items.json"))
    template = read("screen.html")
    if embedded:
        # Streamlit already displays the DAIMS masthead above both tabs.
        start = template.index("<header>")
        end = template.index("</header>", start) + len("</header>")
        template = template[:start] + template[end:]
    else:
        logo = (SOURCE / "DAIMSlogo.svg").read_bytes()
        template = template.replace("__LOGO__", base64.b64encode(logo).decode("ascii"))
    html = (
        template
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


def main():
    import argparse
    parser = argparse.ArgumentParser(description="Write the DAIMS Data-centric ML/AI Guide")
    parser.add_argument("output", type=Path)
    target = parser.parse_args().output
    html = render_guide()
    with target.open("x", encoding="utf-8") as file:
        file.write(html)


def launch():
    import sys
    if sys.version_info < (3, 11):
        sys.exit("The DAIMS app requires Python 3.11 or later.")
    from streamlit.web import cli
    sys.argv = ["streamlit", "run", str(Path(__file__).with_name("daims_app.py")),
                "--server.address=127.0.0.1", *sys.argv[1:]]
    return cli.main()
