"""Small synthetic challenge set for DAIMS detectors. Run from a checkout
with python -m evaluation.screening_examples after installing .[screening].
Counts are descriptive. No clinical data or performance estimates.
"""

from importlib.metadata import version
from importlib.util import find_spec
import pandas as pd
from daims_screening import identifiers, languages, english_screen_available

# Invented examples, reserved example domains, documentation IP and test card.
structured = [
    ("email", "Follow up via study.coordinator+lab@example.com tomorrow."),
    ("email", "Contact: research@example.org"),
    ("email", "Use <team@example.net> for the study."),
    ("phone", "Please call +1 202 555 0143 in the morning."),
    ("phone", "Contact the office on +44 20 7946 0958."),
    ("network address", "Source 198.51.100.35"),
    ("network address", "Server 2001:db8::1"),
    ("payment card", "Test payment 4242 4242 4242 4242"),
]
entities = [
    ("person", "Patient Jane Doe arrived at the outpatient department."),
    ("person", "The appointment was booked by Michael Anderson yesterday."),
    ("person", "Reviewed by Dr Sarah Johnson."),
    ("place", "The study visit took place in Copenhagen."),
    ("place", "The sample was transferred from Manchester."),
]
controls = [
    "Glucose 6.4 mmol/L",
    "Pulse 80/min",
    "Systolic pressure 128 mmHg",
    "All cultures remained negative.",
    "Visit 003",
    "HbA1c 42 mmol/mol",
    "Result 0.00042",
    "Fever resolved on day three.",
    "2024-06-15",
    "Laboratory reference 12345678",
    "Sample 1234567890",
    "Stage II",
]
texts = [
    (
        "English",
        "The blood sample was taken before antibiotics were administered to the patient.",
    ),
    (
        "English",
        "All participants were invited to return for another assessment after four weeks.",
    ),
    (
        "English",
        "The chest radiograph showed no evidence of a new pulmonary infiltrate.",
    ),
    ("English", "There were no additional admissions after the initial hospital stay."),
    (
        "other",
        "Patienten blev undersøgt på hospitalet og fik taget blodprøver samme morgen.",
    ),
    ("other", "Der var ingen tegn på infektion ved den efterfølgende undersøgelse."),
    (
        "other",
        "Die Untersuchung ergab keine Hinweise auf eine akute Infektion der Atemwege.",
    ),
    (
        "other",
        "La patiente a quitté le service après une nouvelle prise de sang le matin.",
    ),
    (
        "other",
        "Los resultados del laboratorio se recibieron al día siguiente de la consulta.",
    ),
    (
        "other",
        "Patienten hade inga tecken på infektion vid nästa besök på mottagningen.",
    ),
]
if __name__ == "__main__":
    for pkg in (
        "presidio-analyzer",
        "lingua-language-detector",
        "python-stdnum",
        "email-validator",
        "Pint",
        "phonenumbers",
    ):
        print(pkg, version(pkg))
    for enabled in (False, True):
        if enabled and not english_screen_available():
            continue

        def scan(text):
            return identifiers(pd.Series([text]), names=enabled)

        print("English model", (version("en-core-web-sm") if find_spec("en_core_web_sm") else "3.8.0") if enabled else "off")
        for group, cases in [
            ("structured", structured),
            ("names and places", entities),
        ]:
            missed = [
                i for i, (label, text) in enumerate(cases, 1) if not scan(text)[label]
            ]
            print(
                group,
                "detected",
                len(cases) - len(missed),
                "of",
                len(cases),
                "missed indices",
                missed,
            )
        print(
            "Flagged control indices (raw cells without dictionary)",
            [i for i, x in enumerate(controls, 1) if scan(x)],
        )
    results = [languages(pd.Series([text])) for label, text in texts]
    print(
        "Language",
        sum(result[label] for result, (label, _) in zip(results, texts)),
        "of",
        len(texts),
        "uncertain",
        sum(r["uncertain"] for r in results),
    )
