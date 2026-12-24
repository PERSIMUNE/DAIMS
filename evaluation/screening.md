> Historical evaluation. These results predate the revised role, language, numeric and statistical checks. Recompute before using them to describe the current version.

# Local screening checks

Run `python -m evaluation.screening_examples` in the repository after installing the screening extra. This small, constructed regression set exercises selected detectors on single cells. It is not representative of a clinical population. No personal records are included.

| Probe | Observed result |
| --- | --- |
| Email, phone, network address, test payment card | Expected type detected in 8 of 8 cells |
| Three people and two places in sentences, default structured detectors | No person or place labels by design |
| Same five sentences with the optional English entity model | 4 of 5 detected. Copenhagen was missed. |
| Twelve control cells without field metadata | One phone alert on an ISO date. The end-to-end date test verifies suppression only after format validation. |
| Four English and six other-language sentences | Nine matched expected English or non-English status. The detector abstained on one English radiology sentence. |

These observations used Presidio Analyzer 2.2.366, phonenumbers 9.0.45, email-validator 2.4.0, python-stdnum 2.2, Lingua 2.2.0 and optional en_core_web_sm 3.8.0. Unit comparison tests used Pint 0.25.3. See tests/test_screening.py for additional controls. Different models, versions or input conventions can change results.

Before estimating detection performance, evaluate independently annotated local data covering expected languages, identifiers and document types. Report false positives, missed cases and abstentions by entity and language, along with coverage. Keep the final evaluation separate from examples used to develop the rules. Screening results cannot authorise data release.

## Public data controls

Before the decimal measurement correction, voice measurements generated 116 phone matches and platelet counts generated 25. These development examples informed the correction. The [public rerun](public_examples.py) checks for zero phone matches in both datasets and retains the separate warning about the field named name. The Wisconsin identifier column still produced 56 phone-pattern matches per layout. These are study identifiers. A match does not establish that a telephone number is present.

The enhanced detector skips phone matching for plain decimal measurements in continuous fields without a sensitive name. Incorrect metadata could conceal a decimal-formatted phone number. The regression tests include a formatted telephone number, email, network address and Danish identity number in a measurement field. The examples cannot estimate sensitivity or specificity.
