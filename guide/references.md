# Selecting and checking sources

The review on 19 December 2026 covered question footnotes, answer explanations, checklist notes, software cards and exported plans. See the [passage index](evidence.md) for what each source supports. Run `node guide/reading.cjs > DAIMS-evidence-map.html` to browse the answers and citations offline.

## Reference audit on 24 December 2026

The audit compared source identities and topical relevance against bibliographic records, abstracts, available publications and official documentation. The evidence map covers all 24 checks, including sources for the underlying principles and notes on DAIMS design choices. Some records were verified through indexes or alternate pages. This was a targeted audit. It did not include full-text appraisal of every source or independent validation of DAIMS scoring and recommendations.

## Inclusion criteria

1. Match the article to its title, authors and publication record. Check a relevant passage in the body, table, figure or named technical section. Bibliographic metadata and abstracts alone are insufficient.
2. Prefer the published article when an earlier manuscript is also available. Withhold a citation if the available version cannot be reconciled with the publication. For a textbook, identify the relevant section.
3. Link a source to the specific decision it supports. Describe applications as examples. Keep local interface decisions, such as when to pause, distinct from published recommendations.
4. Retain the software website for navigation. A software paper documents a package, a method paper explains an approach and a published application documents use. None alone establishes comparative superiority.
5. When adding a paper, update the registry, passage index and affected tests. Run `python check_guide.py`. The automated checks cover links and routing. A reviewer must assess the scientific interpretation.

## Search coverage and limits

This was a targeted search. It did not use a registered protocol, exhaustive database exports, duplicate screening or formal risk-of-bias grading. The search combined publication identifiers, title variants, authors and terms for the decision being investigated. Searches included PubMed and PubMed Central records, journal sites, conference proceedings and institutional repositories.

| Area | Terms and distinctions investigated |
| --- | --- |
| Prediction | Binary and ordinal outcomes, censoring, cumulative incidence, partial verification, outcome sampling, label leakage, model calibration, sepsis onset and evaluation windows |
| Forecasting | Rolling origins, ex-ante predictors, forecast horizons, local and global models, seasonal benchmarks and interval scores |
| Anomaly detection | Novelty detection, normal reference data, unsupervised outlier detection, range overlap, temporal shift and outbreak surveillance |
| Exploration | Initial data analysis, principal components, clustering stability, density reachability and neighbourhood size |
| Images and molecular data | Acquisition, patient-level partitions, object detection, segmentation, panel and exome coverage, relative abundance and donor dependence |
| Causal inference | Target trial emulation, treatment assignment, positivity, conditional average effects, causal forests, calibration for benefit, time-dependent confounding and staggered adoption |

For eight candidate publications, the update compared OpenAlex reference lists, sampled 54 citing records across the eight searches and checked retraction flags. Crossref metadata and publisher records assisted identification. Citation counts vary by index and publication age. They were not used as a quality threshold. The four applied studies have overlapping authorship and illustrate specific questions. They do not constitute independent evaluation of DAIMS.

### Examples of citation decisions

- The Nature Medicine publication on causal machine learning supplies the assumptions for observational estimation. Its arXiv copy is not counted separately.
- The American Journal of Epidemiology article concerns evaluating variation in benefit. A subsequent letter was identified but its arguments could not be verified. No claim about the superiority of a particular evaluation metric is made.
- The BMC article documents use of the R package grf in a trial analysis. It supports the conditional effect branch and the software card.
- The multimodal time-series tutorial was available in an author version. The conference text could not be independently checked, so it remains outside the guide.

## Interpretation

The six study aims can overlap. Method selection, software availability and clinical utility are separate questions. The evidence supports particular distinctions within the guide. It does not validate the overall routing algorithm or the DAIMS score.
