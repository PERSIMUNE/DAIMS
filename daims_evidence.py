"""Evidence register for assisted screening. IDs are stable across exports."""

REFERENCES = {
    1: ("Kahn MG et al. A harmonized data quality assessment terminology and framework for the secondary use of electronic health record data. eGEMs. 2016, 4(1), 1244.", "Table 1 and sections on conformance, completeness and plausibility", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5051581/"),
    2: ("Broman KW, Woo KH. Data organization in spreadsheets. The American Statistician. 2018, 72, 2–10.", "Consistency, dates, missing values, one value per cell and data dictionaries", "https://kbroman.org/Paper_DataOrg/manuscript.html"),
    3: ("W3C. Metadata Vocabulary for Tabular Data. Recommendation, 2015.", "Schemas, primaryKey, column descriptions and datatype constraints", "https://www.w3.org/TR/tabular-metadata/"),
    4: ("W3C. Model for Tabular Data and Metadata on the Web. Recommendation, 2015.", "Columns, language, parsing numbers and dates, CSV encoding and normalization", "https://www.w3.org/TR/tabular-data-model/"),
    5: ("Greenland S, Mansournia MA, Altman DG. Sparse data bias: a problem hiding in plain sight. BMJ. 2016, 352, i1981.", "Summary points and examples of sparse covariate and outcome combinations", "https://www.bmj.com/content/352/bmj.i1981"),
    6: ("Tidymodels. recipes, step_other. Collapse infrequent categorical levels.", "Usage and details. Software precedent for 0.05 only", "https://recipes.tidymodels.org/reference/step_other.html"),
    7: ("Vatcheva KP et al. Multicollinearity in regression analyses conducted in epidemiologic studies. Epidemiology (Sunnyvale). 2016, 6, 227.", "Multicollinearity diagnostic and simulation results", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4888898/"),
    8: ("NIST/SEMATECH. e-Handbook of Statistical Methods. What are outliers in the data?", "§7.1.6, outer fences and investigation of flagged points", "https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm"),
    9: ("HL7 International. HL7 Terminology 7.5.0. DataAbsentReason.", "Code definitions including unknown, asked-declined and not-performed", "https://terminology.hl7.org/en/CodeSystem-data-absent-reason.html"),
    10: ("Davis SE et al. A framework for understanding label leakage in machine learning for health care. J Am Med Inform Assoc. 2024, 31, 274–280.", "Timing, association and aggregation mechanisms", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10746313/"),
    11: ("US Department of Health and Human Services, Office for Civil Rights. Guidance regarding methods for de-identification of protected health information.", "Sections 1.4, 2 and 3, including free text. US context only", "https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html"),
    12: ('PurpleDaisy. Clinical Biomarker Encyclopedia (CC BY 4.0). Accessed 25 December 2026.', 'Selected names and units from biomarkers.csv, adapted for offline use', 'https://github.com/purpledaisy-studio/clinical-biomarkers'),
    13: ('UCSF Health. Basic metabolic panel. Accessed 25 December 2026.', 'Examples of conventional and SI reporting units', 'https://www.ucsfhealth.org/care/medical-tests/basic-metabolic-panel'),
    14: ('CDC. NHANES 2017–2018. Standard Biochemistry Profile. Accessed 25 December 2026.', 'BIOPRO_J laboratory names, paired reporting units and conversion factors', 'https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/BIOPRO_J.htm'),
    15: ('NGSP. IFCC standardisation of HbA1c. Accessed 25 December 2026.', 'NGSP percentage and IFCC mmol/mol reporting scales', 'https://ngsp.org/ifccngsp.asp'),
    16: ('CDC. NHANES 2017–2018. High-Sensitivity C-Reactive Protein. Accessed 25 December 2026.', 'HSCRP_J, LBXHSCRP in mg/L', 'https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2017/DataFiles/HSCRP_J.htm'),
    17: ('Ozarda Y et al. Distinguishing reference intervals and clinical decision limits. 2018.', 'Interpretation of clinical reference intervals', 'https://pubmed.ncbi.nlm.nih.gov/30047297/'),
    18: ('NIST. Metric (SI) Prefixes. Accessed 25 December 2026.', 'Decimal multiples and submultiples of SI units', 'https://www.nist.gov/pml/owm/metric-si-prefixes'),
    19: ('Regenstrief Institute. LOINC 24320-4. Basic metabolic panel. Accessed 25 December 2026.', 'Selected serum or plasma test codes and units', 'https://loinc.org/24320-4/'),
    20: ('Regenstrief Institute. LOINC 58410-2. Complete blood count panel. Accessed 25 December 2026.', 'Selected blood count codes and units', 'https://loinc.org/58410-2/'),
    21: ('Labcorp. C-Reactive Protein (CRP), Quantitative. Accessed 25 December 2026.', 'Serum CRP in mg/L', 'https://www.labcorp.com/tests/006627/c-reactive-protein-crp-quantitative'),
    22: ('Gloor GB et al. Microbiome Datasets Are Compositional: And This Is Not Optional. Front Microbiol. 2017;8:2224.', 'Fixed-sum constraint on microbiome proportions', 'https://doi.org/10.3389/fmicb.2017.02224'),
}

# References, rationale, limits and recommended interpretation.
RULES = {
    1: ((2,3), "A field without a definition can be misinterpreted or silently excluded.", "Check dictionary coverage against the analysis plan. A name match cannot verify meaning or the unit of observation."),
    2: ((1,3), "A declared row key should distinguish observations.", "Declare the observation key using Row key = yes. Otherwise the screen uses identifiers together with the time index, if supplied. Repeated person identifiers alone do not prove duplicate visits. Compare retained source identifiers with Match ID. Agreement cannot establish sample identity."),
    3: ((4,), "Text must survive import and export without corruption.", "Unicode is valid. Replacement and control characters are warning signs. Some decoding errors leave plausible text. Confirm against the source."),
    4: ((1,), "Repeated records or identical fields can duplicate information.", "Inspect normalized matches against event keys and source data. Coincident visits and identical constant fields can be legitimate."),
    5: ((3,), "A known key lets software link records consistently.", "W3C describes named keys without prescribing first position. Check the observation unit. Exact predictor copies are flagged. A transformed ID may be missed."),
    6: ((3,10), "An explicit target helps separate outcomes from inputs.", "Neither source requires last position. Verify roles by name, including for multiple outcomes. Position cannot prevent leakage."),
    7: ((2,4), "Simple tokens reduce ambiguous numeric imports.", "Signs and exponents are supported. Declare grouped thousands. Check 17 distinguishes separators and checks 11 and 21 verify bounds and parsing."),
    8: ((2,9), "Unmapped missing tokens can enter analyses as observed values.", "The marker list and empty-field policy are local. Map source tokens explicitly and preserve reasons for absence."),
    9: ((1,), "Empty records and fields can indicate failed extraction.", "Check extraction and eligibility first. Structural absence is possible. This test cannot quantify partial missingness or its mechanism."),
    10: ((2,3,12,13,14,15,16,19,20,21), "Measurement units are needed to compare and interpret values.", "A populated units cell does not establish correctness. Use an explicit unitless label for dimensionless fields in this template. Document normalisation or other processing in Transformation."),
    11: ((1,3,17), "Declared limits can identify incompatible measurements.", "Bounds are inclusive and supplied locally. Missing or invalid bounds prevent verification. Clinical reference intervals can exclude valid patient results."),
    12: ((1,2), "Unexpected levels can change denominators or split groups.", "Category labels ignore case. Without a category list, approved codes are matched exactly. Check the original spelling against the versioned dictionary."),
    13: ((5,6), "Sparse outcome and covariate combinations can destabilize estimation.", "The default 5% threshold is configurable. It has a software precedent. Check missing tokens and counts by outcome before pooling. Preserve clinically important rare levels."),
    14: ((7,22), "Near-linear dependence can expose redundant or derived measurements.", "The 0.999 cutoff is local. Three varying paired observations permit computation only. Inspect derivation and model diagnostics. Centred rank checks use complete cases and can miss dependencies. For complete declared compositions, account for one fixed-sum dependency per group."),
    15: ((8,), "Outer fences identify extreme values for investigation.", "NIST describes the 3 IQR fence. Two observations are a local minimum. Skew, small samples or zero IQR can mislead. Verify the source before exclusion. If varying values have zero IQR, inspect the distribution instead of applying collapsed fences."),
    16: ((2,4), "An explicit pattern reduces day and month ambiguity.", "A match verifies syntax only. Confirm time zone, precision and clinical meaning. Spreadsheet conversion can hide the source notation."),
    17: ((4,), "Decimal conventions affect numeric interpretation.", "W3C permits a declared decimal character. Commas and points can both be valid. DAIMS requires two distinct unambiguous examples to infer the decimal mark. Declare grouping and ambiguous separators in the dictionary."),
    18: ((4,), "Language metadata can guide terminology review and text processing.", "Check declared scripts and language codes. Script estimates use Unicode letter names. The 50-letter minimum is a DAIMS setting. Retain multilingual originals and assess translation needs with domain experts."),
    19: ((1,3), "Versioned value sets constrain coded observations.", "Check exact membership in the local list. Check 12 can reuse approved codes when category labels are absent. Verify the code system, release and contextual validity."),
    20: ((1,2,12,13,14,15,18), "Unit or label inconsistencies can separate equivalent values or combine incompatible ones.", "Compare label capitalisation with declared categories and units with suffixes and linked columns. Distinct groups of readings may reflect patient differences. Magnitudes alone cannot establish units. Linked transformation labels verify recorded methods only."),
    21: ((1,4), "Nonfinite measurements and reversed event sequences can invalidate calculations.", "Only declared date relationships and parseable numbers are covered. Verify legitimate exceptions, time resolution and unrecorded dependencies."),
    22: ((9,), "Unknown, declined and unperformed observations have different meanings.", "HL7 supplies examples of distinct meanings. DAIMS uses local strings and reason lists. Verify the collection process without inferring the missingness mechanism."),
    23: ((10,), "Post-index information or outcome proxies can inflate apparent performance.", "Confirm relevance, timing and split design against the study protocol. Field names and outcome mappings cannot establish relevance or rule out leakage."),
    24: ((11,), "Structured fields and free text may disclose identities.", "US guidance illustrates disclosure risks. Patterns miss combinations and indirect identifiers. Require independent disclosure review before sharing. Neither a pass nor the score establishes anonymity or legal compliance."),
}


def citations(n):
    return "[" + ", ".join(map(str, RULES[n][0])) + "]"


APP_REFERENCES = {**REFERENCES, 23: (
    "Groenwold RHH. Informative missingness in electronic health record systems: the curse of knowing. Diagn Progn Res. 2020;4:8.",
    "Changes in measurement practice and prediction",
    "https://doi.org/10.1186/s41512-020-00077-0",
), 24: (
    "Tan ALM et al. Informative missingness: What can we learn from patterns in missing laboratory data in the electronic health record? J Biomed Inform. 2023;139:104306.",
    "Missing laboratory results across sites and over time",
    "https://doi.org/10.1016/j.jbi.2023.104306",
), 25: (
    "Choi YS, Jeanselme V, Elias P, Joshi S. ICYM²I: The illusion of multimodal informativeness under missingness. ICLR. 2026.",
    "Missing modalities and estimates of predictive value",
    "https://proceedings.iclr.cc/paper_files/paper/2026/hash/883cf7782b794759b98dd604c4adb5a1-Abstract-Conference.html",
)}
APP_RULES = {**RULES, 22: (
    (9, 23, 24, 25),
    "Patterns of missing results may reflect clinical decisions or data mapping errors. Whether a test was performed may predict the outcome.",
    "Check the recorded reasons against the source. Their predictive value may change across settings.",
)}
