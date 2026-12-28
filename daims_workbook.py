"""Public Excel report. No hidden worksheets or duplicated checklist."""

import textwrap
import json

from daims_evidence import REFERENCES, RULES, APP_REFERENCES, APP_RULES
from daims_profile import LABELS

HEADERS = [
    "No.",
    "Checklist item",
    "Result",
    "Findings",
    "Recommended action",
    "Rationale",
    "References",
    "Reviewer comments",
]
COVERAGE = {
    ("Flagged", "Rule applied"): "Issue detected",
    ("Flagged", "Partial"): "Issue detected during partial screening",
    ("No flag detected", "Rule applied"): "No issue detected",
    ("No flag detected", "Partial"): "Partial coverage",
    ("Not assessed", "None"): "Not assessed",
    ("Not applicable", "None"): "Not applicable",
}
ACTIONS = [
    "Match columns to the dictionary and confirm what each row represents.",
    "Mark the fields that together identify an observation with Row key = yes.",
    "Compare suspect characters with the source and verify the encoding.",
    "Verify repeated rows and fields against the original records before removing copies.",
    "Confirm identifier roles and remove unintended predictor copies.",
    "Confirm all outcome roles and inspect predictors for outcome copies.",
    "Verify numeric tokens, grouping and units before conversion.",
    "Map missing-value markers and preserve reasons for absence.",
    "Check whether empty fields or records reflect extraction errors.",
    "Confirm variable definitions and types. Specify units or mark unitless fields.",
    "Verify units, bounds and source measurements.",
    "Reconcile values with the versioned category list.",
    "Retain meaningful rare categories. Group only when justified by the study objective.",
    "Check how correlated or dependent fields were derived before excluding any.",
    "Compare flagged values with the source and check 11. Retain genuine extremes.",
    "Verify the declared date format, time zone and source precision.",
    "Specify decimal and grouping separators and repeat dependent numeric checks.",
    "Confirm the declared language and script. Review source text or run the language detector.",
    "Supply the approved code list and confirm the terminology version.",
    "Check units and label capitalisation against the dictionary and across sources.",
    "Check numbers and dates against source records. Resolve other suspected errors.",
    "Verify missing reasons against the collection process.",
    "Exclude variables unrelated to the research question. Verify predictor availability and check for outcome leakage.",
    "Review identifiers and free text before sharing. A negative screen cannot establish anonymity.",
]


def display_result(n, status, checklist):
    if checklist.attrs.get("automatic_preview"):
        if status == "Not applicable":
            return "N/A"
        if n in checklist.attrs.get("advisory_items", ()):
            return {"Fail": "Flag", "Pass": "Clear"}[status]
    return status


def action_for(n, status, checklist=None):
    if status in ("Fail", ""):
        return ACTIONS[n - 1]
    if status == "Not applicable" and checklist is not None:
        return checklist.attrs.get("screening_actions", {}).get(n, "—")
    return "—"


def screening_details(report, n):
    """Keep passing measurements and advisories accessible outside the result table."""
    sheet = report.checklist
    notes = report.notes[n] if n >= 16 else sheet.at[n, "Item"]
    if sheet.attrs.get("automatic_preview") and sheet.at[n, "Mark if true"] == "Pass":
        detail = str(sheet.at[n, "Notification"] or "").strip()
        if detail and detail not in notes:
            notes += "\n" + detail
    return notes


def finding(report, n, status):
    if status == "Pass" and report.checklist.attrs.get("automatic_preview"):
        detail = str(report.checklist.at[n, "Notification"] or "")
        if n in report.checklist.attrs.get("advisory_items", ()):
            return detail or "No flag in the fields assessed."
        if "Advisory (" in detail:
            return "Advisory (" + detail.split("Advisory (", 1)[1]
        return "—"
    detail = str(report.checklist.at[n, "Notification"] or "").strip()
    manual = detail.startswith("Documented decision. ")
    if manual:
        detail = detail.removeprefix("Documented decision. ")
    if n < 16:
        if n in (5, 6) and status == "Pass":
            detail = (
                detail.split(". Column order")[0].replace(
                    "field(s)", "field" if detail.startswith("1 ") else "fields"
                )
                + "."
            )
        return detail or "—"
    screen = report.screens.loc[n]
    pair = (screen["Screen result"], screen["Coverage"])
    label = COVERAGE[pair]
    if n == 20 and pair == ("No flag detected", "Rule applied") and detail and not manual:
        return "No conflicting unit labels detected\n" + detail
    if pair[0] == "Not applicable":
        return ("N/A" if report.checklist.attrs.get("automatic_preview") else label) + "\n" + detail
    if manual:
        return label + ("\n" + detail if detail else "")
    if n == 17 and status == "Pass":
        detail = (
            "Decimal marks inferred from consistent values within fields. Confirm the source convention."
            if "inferred from consistent decimals" in detail
            else "Numeric separators were consistent within each field."
        )
    elif status == "Pass" and n not in (17, 18) and not report.checklist.attrs.get("automatic_preview"):
        detail = ""
    if status == "Fail" and pair == ("No flag detected", "Rule applied"):
        detail = "Required evidence is incomplete. " + detail
    return label + ("\n" + detail if detail else "")


def export(writer, report, comments, profile, title, summary):
    book = writer.book
    book.strings_to_formulas = False
    book.strings_to_urls = False
    navy, teal, ink = "#163650", "#12645C", "#19364A"
    styles = {}

    def fmt(
        bg="white", fg=ink, size=10, bold=False, align="left", link=False, number=None
    ):
        key = (bg, fg, size, bold, align, link, number)
        if key not in styles:
            opts = dict(
                bg_color=bg,
                font_color=fg,
                font_size=size,
                bold=bold,
                valign="vcenter",
                align=align,
                text_wrap=True,
                underline=link,
            )
            if align == "left":
                opts["indent"] = 1
            if number:
                opts["num_format"] = number
            styles[key] = book.add_format(opts)
        return styles[key]

    def page(name, widths, freeze):
        ws = book.add_worksheet(name)
        ws.hide_gridlines(2)
        ws.set_tab_color(teal)
        ws.set_landscape()
        ws.set_paper(8)
        ws.fit_to_pages(1, 0)
        ws.set_margins(0.3, 0.3, 0.5, 0.5)
        ws.set_footer("&LDAIMS  /  &A&R&P of &N")
        ws.freeze_panes(*freeze)
        ws.repeat_rows(0, freeze[0] - 1)
        for i, width in enumerate(widths):
            ws.set_column(i, i, width)
        return ws

    head = fmt(teal, "white", 10, True, "center")
    banner = fmt(navy, "white", 15, True)
    note = fmt("#E6F3F1", ink, 10)
    bands = ["#FFFFFF", "#F2F6F9"]
    ws = page("DAIMS Checklist", [7, 42, 18, 47, 42, 42, 18, 32], (4, 2))
    ws.activate()
    ws.set_zoom(80)
    ws.set_column("E:F", 42, None, {"level": 1})
    ws.merge_range("A1:D1", title, banner)
    ws.merge_range("E1:H1", "DAIMS   /   Dataset checklist", banner)
    ws.merge_range("A2:D2", summary, fmt("#D8ECEA", teal, 11, True))
    ws.merge_range(
        "E2:H2",
        "A pass covers the checks performed. Confirm the study context and review flagged values against source records.",
        note,
    )
    ws.merge_range(
        "A3:D3",
        "Only Pass and Fail are scored. Checks 13–15 are advisory. N/A means inapplicable or incomplete."
        if report.checklist.attrs.get("automatic_preview") else "Blank results await evidence. Only Pass and Fail count towards the final score.",
        note,
    )
    ws.merge_range(
        "E3:H3",
        "Review comments and embedded counts in hidden row 30 before sharing."
        if profile is not None
        else "Review comments before sharing.",
        note,
    )
    for i, h in enumerate((38, 29, 29, 32)):
        ws.set_row(i, h)
    ws.write_row(3, 0, HEADERS, head)
    ws.autofilter("A4:H28")
    colors = {
        "": ("#FFF0C2", "#734900"),
        "Pass": ("#DFF3E9", "#135943"),
        "Fail": ("#FFE9DE", "#963615"),
        "Not applicable": ("#E7ECF2", "#405466"),
    }
    preview = report.checklist.attrs.get("automatic_preview")
    references = APP_REFERENCES if preview else REFERENCES
    for n in range(1, 25):
        row = n + 3
        bg = bands[(n - 1) % 2]
        status = report.checklist.at[n, "Mark if true"]
        item = report.checklist.at[n, "Item"]
        refs, rationale, limits = (APP_RULES if preview else RULES)[n]
        message = finding(report, n, status)
        if not status:
            message = "Evidence needed\n" + message
        elif (
            status in ("Pass", "Fail")
            and report.checklist.at[n, "Automatically checked"] == "No"
        ):
            message = "Documented decision\n" + message
        action = action_for(n, status, report.checklist)
        comment = str((comments or {}).get(n, ""))
        ws.write_number(row, 0, n, fmt(bg, teal, 10, True, "center"))
        ws.write_string(row, 1, item, fmt(bg, ink, 10, True))
        if status:
            shown = display_result(n, status, report.checklist)
            palette = ("#FFF3D1", "#634900") if shown == "Flag" else colors[status]
            ws.write_string(row, 2, shown, fmt(*palette, 10, True, "center"))
        else:
            ws.write_blank(row, 2, None, fmt(*colors[status], 10, True, "center"))
        fields = [
            (3, message, 39),
            (4, action, 34),
            (5, rationale, 34),
            (7, comment, 25),
        ]
        lines = len(textwrap.wrap(item, 34))
        for col, value, width in fields:
            ws.write_string(row, col, value, fmt(bg))
            lines = max(
                lines,
                sum(max(1, len(textwrap.wrap(t, width))) for t in value.splitlines()),
            )
        ws.set_row(row, min(400, max(63, 16 * lines + 14)))
        ws.write_comment(
            row, 5, limits, {"author": "DAIMS", "width": 320, "height": 105}
        )
        if n >= 16 or (preview and status == "Pass" and report.checklist.at[n, "Notification"]):
            ws.write_comment(
                row,
                3,
                screening_details(report, n)[:32000],
                {"author": "DAIMS", "width": 390, "height": 190},
            )
        ws.write_url(
            row,
            6,
            f"internal:'References'!A{refs[0] + 2}",
            fmt(bg, "#095E91", 11, True, "center", True),
            "[" + ", ".join(map(str, refs)) + "]",
        )
        ws.write_comment(
            row,
            6,
            "\n\n".join(f"[{i}] {references[i][0]}" for i in refs),
            {"author": "DAIMS", "width": 360, "height": 150},
        )

    # Keep the versioned payload outside the filter and printed checklist.
    if profile is not None:
        allowed = set(LABELS) | {f"class{i}" for i in range(1, 31)}
        if set(profile) - allowed or any(
            type(v) not in (int, float) for v in profile.values()
        ):
            raise ValueError("Only numeric guide aggregates are permitted")
    ws.write_string("A30", "DAIMS-guide-v1")
    ws.write_string("B30", json.dumps(profile, allow_nan=False, separators=(",", ":")))
    ws.set_row(29, None, None, {"hidden": True})
    ws.print_area("A1:H28")

    rs = page("References", [9, 69, 48, 18], (2, 1))
    rs.merge_range("A1:C1", "References   /   Evidence for checklist items", banner)
    rs.write_url(
        "D1",
        "internal:'DAIMS Checklist'!A1",
        fmt(navy, "white", 10, True, "center", True),
        "Checklist",
    )
    rs.set_row(0, 38)
    rs.write_row(1, 0, ["No.", "Reference", "Relevant section", "Link"], head)
    rs.set_row(1, 30)
    for n, (ref, section, url) in references.items():
        bg = bands[(n - 1) % 2]
        rs.write_number(n + 1, 0, n, fmt(bg, teal, 11, True, "center"))
        rs.write_string(n + 1, 1, ref, fmt(bg))
        rs.write_string(n + 1, 2, section, fmt(bg))
        rs.write_url(
            n + 1, 3, url, fmt(bg, "#095E91", 10, True, "center", True), "Open source"
        )
        rs.set_row(n + 1, 85)
