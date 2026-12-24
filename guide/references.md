# How sources were selected

The review was a targeted search for methods, standards, software documentation and applied studies relevant to the nine study objectives and the 24 checks. The [evidence map](evidence.md) links each decision to its sources. To generate a searchable index including individual answer choices, run `node guide/reading.cjs > DAIMS-evidence-map.html` from the repository root.

## Reference audit on 24 December 2026

The audit compared source identities and topical relevance against bibliographic records, abstracts, available publications and official documentation. The evidence map covers all 24 checks, including sources for the underlying principles and notes on DAIMS design choices. Some records were verified through indexes or alternate pages. This was a targeted audit. It did not include full-text appraisal of every source or independent validation of DAIMS scoring and recommendations.

## Inclusion criteria

1. Match the article to its title, authors and publication record. Check a relevant passage in the body, table, figure or named technical section. Bibliographic metadata and abstracts alone are insufficient.
2. Prefer the published article when an earlier manuscript is also available. Withhold a citation if the available version cannot be reconciled with the publication. For a textbook, identify the relevant section.
3. Link a source to the specific decision it supports. Describe applications as examples. Keep local interface decisions, such as when to pause, distinct from published recommendations.
4. Retain the software website for navigation. A software paper documents a package, a method paper explains an approach and a published application documents use. None alone establishes comparative superiority.
5. When adding a paper, update the registry, passage index and affected tests. Run `python check_guide.py`. The automated checks cover links and routing. A reviewer must assess the scientific interpretation.

## Limits

The search was not systematic. Preprints, model cards and software documentation differ in evidential strength. A study can illustrate an application without establishing superiority over alternatives. The sources do not independently validate the score or the complete decision process.
