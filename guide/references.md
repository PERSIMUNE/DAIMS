# DAIMS study design guide · Reading by research question

18 December 2026

See the [full evidence map](evidence.md) for all question fields and checklist items, including participant selection, model appraisal and reporting.

This is a targeted selection of methodological papers, clinical examples and technical documentation. The guide displays a subset according to the chosen path. The source labels describe their relevance. They are not verbatim article titles. No systematic ranking was undertaken.

## Outcome prediction

**Development and evaluation** — Choose the development and validation strategy to match the intended population.

- [Collins et al. · Evaluating clinical prediction models](https://pubmed.ncbi.nlm.nih.gov/38191193/)
- [Riley et al. · External validation of clinical prediction models](https://pubmed.ncbi.nlm.nih.gov/38224968/)

**Sample size** — Plan using the outcome type and candidate parameters. Row count alone is insufficient.

- [Riley et al. · Planning sample size](https://pubmed.ncbi.nlm.nih.gov/32188600/)
- [Riley et al. · Sample size for a continuous outcome](https://pubmed.ncbi.nlm.nih.gov/30347470/)

**Blood cultures** — An applied example using laboratory data. Confirm collection time, test availability and treatment of contaminants in a new protocol.

- [Clinical example · Blood culture positivity using routine laboratory data](https://pubmed.ncbi.nlm.nih.gov/43155007/)

**Imbalanced binary outcome** — Compare precision and recall at a plausible prevalence and reporting threshold.

- [Saito & Rehmsmeier · Precision and recall with imbalanced classes](https://pubmed.ncbi.nlm.nih.gov/25738806/)

**Multiclass and ordinal outcomes** — Use distinct methods for unordered classes and ordered grades. Check calibration and any proportional odds assumption.

- [Multinomial clinical prediction models · Development and validation](https://pubmed.ncbi.nlm.nih.gov/39067542/)
- [Ordinal outcomes · Calibration and proportional odds](https://pubmed.ncbi.nlm.nih.gov/34897756/)

**Counts** — Check exposure, dispersion and model fit before comparing count models.

- [UCLA · Negative binomial regression for overdispersed counts](https://stats.oarc.ucla.edu/r/dae/negative-binomial-regression/)

**Time to event** — Distinguish right censoring from competing events and choose horizon-specific performance measures.

- [Brier scores with right-censored event times](https://pubmed.ncbi.nlm.nih.gov/17240660/)
- [Predictive accuracy with competing risks](https://pubmed.ncbi.nlm.nih.gov/21259311/)
- [Validation with competing risks](https://www.bmj.com/content/377/bmj-2021-069249)

**Repeated observations** — Define the relevant independent unit before resampling.

- [Chaibub Neto et al. · Identity confounding in repeated measurements](https://pmc.ncbi.nlm.nih.gov/articles/PMC6789029/)
- [scikit-learn · Grouped cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data)

**Interpretation** — Explanations of a prediction alone do not identify a treatment effect.

- [SHAP · Limits of causal interpretation](https://shap.readthedocs.io/en/latest/example_notebooks/overviews/Be%20careful%20when%20interpreting%20predictive%20models%20in%20search%20of%20causal%20insights.html)

## Forecasting

- [Pullenayegum and Lim · Irregular observation times in longitudinal studies](https://pubmed.ncbi.nlm.nih.gov/24855119/)

**Forecast origin** — Build features using past observations and evaluate on later periods.

- [Hyndman & Athanasopoulos · Time series cross-validation](https://otexts.com/fpptr/tscv.html)
- [scikit-learn · Lagged features for forecasting](https://scikit-learn.org/1.8/auto_examples/applications/plot_time_series_lagged_features.html)

**Epidemic count forecasts** — Assess interval predictions across forecast horizons.

- [Bracher et al. · Evaluating epidemic forecast intervals](https://pubmed.ncbi.nlm.nih.gov/33577550/)

## Anomaly detection

**Record review** — ThinkRare illustrates clinical criteria for selecting charts. It is a rule-based study, separate from unsupervised outlier detection. Evaluate missed cases as well as positive flags.

- [scikit-learn · Novelty and outlier detection](https://scikit-learn.org/stable/modules/outlier_detection.html)
- [ThinkRare · A rule-based example of rare disease case finding](https://pubmed.ncbi.nlm.nih.gov/40856103/)

**Sustained episodes** — Specify event matching and timing tolerances before calculating performance.

- [Tatbul et al. · Precision and recall for time series](https://mlanthology.org/neurips/2018/tatbul2018neurips-precision/)

**Population shifts** — Separate clinical dataset shift from surveillance of excess infection counts. Check for changes in testing or reporting before interpreting alerts.

- [Systematic review · Temporal dataset shift in clinical medicine](https://pubmed.ncbi.nlm.nih.gov/34470057/)
- [Noufaily et al. · Outbreak detection in weekly surveillance counts](https://pubmed.ncbi.nlm.nih.gov/22941770/)

## Exploratory analysis

**Clustering** — Examine sensitivity to resampling and the distance measure before interpreting subgroups.

- [Stability-based validation of clustering solutions](https://pubmed.ncbi.nlm.nih.gov/15130251/)
- [scikit-learn · Clustering and evaluation](https://scikit-learn.org/stable/modules/clustering.html)

**Dimension reduction** — Check loadings, explained variation and stability.

- [Jolliffe & Cadima · Principal component analysis](https://pubmed.ncbi.nlm.nih.gov/26953178/)

## Image analysis

**Detection and segmentation** — Select evaluation metrics according to the annotation, task and intended use.

- [Maier-Hein et al. · Metrics Reloaded](https://pubmed.ncbi.nlm.nih.gov/38347141/)

## Causal inference

**Study protocol** — Define the causal contrast, eligibility, assignment and follow-up.

- [Hernán & Robins · Causal Inference: What If](https://miguelhernan.org/s/hernanrobins_WhatIf_2jan25.pdf)
- [Target trial emulation · Design and time zero](https://pubmed.ncbi.nlm.nih.gov/34090982/)

**Trial analysis** — Distinguish assignment from adherence. Account for the randomisation unit.

- [Hernán & Robins · Per-protocol analyses of pragmatic trials](https://pubmed.ncbi.nlm.nih.gov/28976864/)
- [Design and analysis of trials with few randomised clusters](https://pubmed.ncbi.nlm.nih.gov/27780907/)

**Heterogeneous effects** — Evaluate treatment-effect variation separately from risk prediction.

- [Evaluating heterogeneous treatment effects in clinical data](https://pubmed.ncbi.nlm.nih.gov/37203150/)

**Longitudinal exposure** — Consider time-dependent confounding and treatment feedback.

- [Methods for dealing with time-dependent confounding](https://pubmed.ncbi.nlm.nih.gov/23208861/)

**Policy rollout** — Check adoption timing, comparison groups and parallel trends.

- [Difference-in-differences with staggered adoption in public health](https://pubmed.ncbi.nlm.nih.gov/38277791/)

**Eligibility cutoff** — Examine the assignment rule and the local contrast near the cutoff.

- [Regression discontinuity designs in medicine and public health](https://pubmed.ncbi.nlm.nih.gov/25579639/)

**Instrumental variable** — Justify relevance, exchangeability and exclusion. Specify any assumptions needed for a local effect.

- [A gentle introduction to instrumental variables](https://pubmed.ncbi.nlm.nih.gov/35810980/)

## Additional data and model contexts

**Multimodal and tabular data** — Compare with simpler approaches for the specific inputs available.

- [Acosta et al. · Multimodal biomedical AI](https://pubmed.ncbi.nlm.nih.gov/36109635/)
- [Hollmann et al. · Tabular foundation models](https://pmc.ncbi.nlm.nih.gov/articles/PMC11711098/)

**DNA sequences** — Check whether the pretraining context and task match the new application.

- [Nucleotide Transformer · human genomics](https://www.nature.com/articles/s41592-024-02523-z)

**Microbiome abundance profiles** — Review compositional assumptions and model inputs. MGM2 is a preprint.

- [Compositional analysis of the microbiome](https://pubmed.ncbi.nlm.nih.gov/27255738/)
- [MGM · earlier microbiome foundation model](https://pubmed.ncbi.nlm.nih.gov/41580987/)
- [MGM2 · preprint linked by the model authors](https://doi.org/10.64898/2026.07.20.739063)

**Single-cell expression** — Separate donors when assessing transfer to new individuals.

- [Geneformer · transfer learning in network biology](https://www.nature.com/articles/s41586-023-06139-9)
