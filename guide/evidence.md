# DAIMS study guide evidence map

Reviewed 19 December 2026. See the [selection and verification notes](references.md) and [answer-level registry](literature.json). Each numbered footnote follows the current answer. A study illustrating a use case appears separately from methodological sources.

For example, the follow-up question concerns whether event status is known. A patient observed without readmission for only 10 days has unknown 30-day status. Vock and colleagues discuss handling censoring. Pausing an ordinary binary analysis for review is a DAIMS design decision.

## Questions and checklist items

Source identifiers refer to the passages below. An implementation entry describes a DAIMS convention or practical check.

| Field | Decision | Evidence before selection |
| --- | --- | --- |
| goal | Choose by the quantity or output sought. A causal contrast requires assumptions beyond predictive accuracy. The six menu headings are an interface choice. | development, causalML |
| target | Choose the model family by the outcome scale and observation process. Comparisons are candidates for evaluation. | development, rs |
| follow | An event-free record censored before the horizon does not establish a negative outcome. Review censoring and event times before using a binary model. | censor |
| compete | An event that prevents the outcome changes how absolute risk is estimated. Distinguish competing events from loss to follow-up. | competingValidation |
| labels | Supervised evaluation requires reference outcomes. Selective verification can bias accuracy estimates. A pause is a guide safeguard. | bv, clinical, sepsis |
| recruitment | Outcome-based sampling affects estimates of absolute risk. Check the sampling design before estimating risks. | sampleRisk, spectrum |
| rare | Assess performance at the intended prevalence. Precision and recall evidence here concerns binary classification. Rebalancing may impair calibration. | rarePR, imbalance |
| inputs | Match the representation to the measurements. Evaluate the contribution of each source before combining inputs. | fusion, development |
| imaging | Document acquisition and site variation. Choose task-specific metrics and evaluate transfer across patients and sites. The imaging checklist concerns reporting. Radiomics standards apply to extracted image features. | claim, image, radiomics |
| assay | A sequence model consumes nucleotide strings. Called variants require a different representation. Sequencing technology alone does not determine the model. | sequencing, variantData, ntpaper |
| trace | Account for signal processing and prevent leakage between recordings from the same person. The leakage study concerns electroencephalography. | sig, eegPaper |
| sampling | Check whether measurement timing reflects the underlying condition. Visit-process evidence applies to longitudinal clinical data. | visits, gaps |
| absent | Evaluate the combinations of sources expected when the method is applied. | fusion |
| priority | Evaluate probabilities, ranking or attribution according to intended use. Net benefit requires a specified action and thresholds. Attribution does not identify a causal effect. | calibration, curve, interpret |
| quality | Define the prediction time. Exclude results available only afterwards. The decision to pause is a safeguard. | leakage, sepsis |
| unitSplit | Group dependent observations and test transfer to later periods or other sites when that matches intended use. | identity, split, external |
| support | Assess size for the intended model and precision. No universal threshold justifies selecting a model. Clinical regression calculations do not establish forecasting sample size. | size, tidy |
| state | Prespecify performance criteria, separate tuning from evaluation and quantify uncertainty. Passing a criterion does not establish utility. | clinical, external, tidy |
| series | Distinguish local forecasts from models fitted across series. A single series cannot evaluate transfer to other series. | series, rolling |
| horizon | Backtest at each intended time ahead. Evidence on multi-step strategies includes nonclinical benchmarks. | rolling, forecastScore |
| season | When a cycle repeats, compare a seasonal reference with the last observation. Choose periods using development data. | seasonBase |
| future | At each forecast origin use only then-available values. Reconstruct the information available at that date in evaluation. | fp |
| kind | Match the error measure to the forecast. Distinguish counts from separate occurrence and positive magnitude models. Intermittent-demand evidence comes from inventory forecasting. | count, forecastScore |
| unit | Choose the unit before evaluation. Record-level screening, episode detection and population changes have different error definitions. | anomaly, episodes, shiftReview |
| truth | Verified examples from both classes permit supervised comparison. Normal-only examples support novelty detection. Unlabelled outlier scores need independent review. | anomaly, novelty, iso |
| action | Evaluate temporal alerts in arrival order, with an explicit event-matching rule. Retrospective review requires an audit sample. A flag is not a diagnosis. | episodes, labAnomaly |
| explore | Separate descriptive summaries, clustering and projection. Assess stability before treating a cluster as reproducible. | exploration, clusters, clusterStability, pcaReview |
| annotations | Use masks for segmentation, boxes for object detection and points for landmarks. A whole-image label alone cannot measure localisation error. | image, claim |
| design | Choose an identification strategy from the assignment process. The designs can overlap and require separate assumptions. | targetPaper, adoption, thresholdStudy, iv |
| protocol | Align eligibility, treatment assignment and follow-up. For observational studies specify the target trial and report deviations. | targetPaper, trialDesign, targetReport |
| estimand | Distinguish population averages, effects among treated people and conditional effects. Subgroup effects require prespecification and assessment of heterogeneity. | doubleML, path, benefit |
| endpoint | Use the planned outcome scale. For censored event times specify a horizon, contrast and censoring assumptions. Missing fixed-time outcomes require a missing-data analysis. | targetPaper, rmst, imm |
| overlap | Check whether comparison groups exist for relevant covariate patterns. Balance diagnostics cannot establish absence of unmeasured confounding. | positive, causalML, dag |
| random | Preserve assignment groups and account for clustering. Assignment and per-protocol effects answer different questions. | causalTrial, cl |
| feedback | When earlier treatment changes later confounders, consider longitudinal g-methods under sequential exchangeability, consistency and positivity. | msm, g |
| rollout | For staggered implementation consider cohort-time effects. Check comparators, anticipation and parallel trends. | adoption |
| threshold | Distinguish deterministic assignment from a discontinuity in uptake. Check continuity, manipulation and bandwidth sensitivity. | thresholdStudy, rd |
| instrument | Justify relevance, independence and exclusion. A local effect also requires assumptions including monotonicity. Software cannot verify these conditions. | iv, local |
| 1 | One row per observation is a guide convention. Longitudinal data may require several rows per patient. Check what each row represents. | Implementation |
| 2 | Establish whether the identifier refers to a person or a visit. Repetition can be valid. Group observations by patient for new-patient evaluation. | identity |
| 3 | Inspect decoding and preservation of text. Excluding Unicode is a compatibility convention with no general methodological justification. | Implementation |
| 4 | Verify whether exact copies are errors. Prevent duplicated samples from crossing evaluation partitions. | kahn |
| 5 | First-column placement is a DAIMS layout convention. No model selection or performance inference follows. | Implementation |
| 6 | The outcome column position is a DAIMS layout convention. | Implementation |
| 7 | Check numeric syntax separately from the decimal separator in item 17. Punctuation rules depend on the input format. | Implementation |
| 8 | Check that recorded missing values are distinguished from measured values. | kahn |
| 9 | Check capture and completeness before deciding whether to exclude an observation or field. | kahn |
| 10 | Verify definitions and units across sources before pooling. | dataQuality, kahn |
| 11 | Compare finite values with declared bounds. Missing bounds leave this assessment unresolved. Thresholds depend on the measurement and population. | kahn |
| 12 | Reconcile observed codes with the dictionary. Avoid information leakage when learning an encoding. | kahn |
| 13 | Check sparse levels and model stability. Pooling categories requires substantive justification. | Implementation |
| 14 | Screen continuous pairs with variation and at least three paired observations. This minimum permits calculation beyond a two-point line and says little about precision. The absolute correlation cutoff of 0.999 is a DAIMS rule. Do not remove confounders on that basis alone. | Implementation |
| 15 | Distinguish measurement errors from genuine clinical extremes. An outlier score alone is insufficient reason for exclusion. | kahn |
| 16 | Verify date parsing and event order. Check that results were available at the time of prediction. | kahn, leakage |
| 17 | A decimal point is a parser convention. The scientific concern is faithful numeric conversion. | Implementation |
| 18 | Check translation accuracy and population coverage. English and Latin script requirements are local conventions. | Implementation |
| 19 | Record coding systems and versions. Confirm definitions before comparing sources. | kahn |
| 20 | Compare specified units and category letter case. A string match cannot establish equivalence of measurements. | Implementation |
| 21 | Check finite numeric conversion and declared chronological constraints. Numeric bounds belong to item 11. | kahn |
| 22 | Testing decisions can carry information about patient state. Assess transfer between care settings. | care |
| 23 | Exclude unavailable or leaking predictors. Preserve identifiers needed for grouping separately. | leakage |
| 24 | Review disclosure risk and data permissions. A checklist cannot establish anonymity or legal compliance. | Implementation |

## Analysis and validation options

- Count highlighting requires an explicit count scale and observed nonnegative integers. The count model reference (count, section 2) addresses the support of the response distribution. The metadata requirement is a DAIMS convention.
- Forecast highlighting requires at least three distinct observation times with varying values within one series, usable timestamps and no unresolved ties. This is a display rule. It cannot establish adequate history for validation. See [rolling-origin evaluation](https://otexts.com/fpp3/tscv.html) for the distinction between training history and forecast evaluation.
- Survival highlighting requires nonnegative varying durations and a separate binary event indicator with an observed event. The researcher must establish the time origin and censoring mechanism. These are conservative display criteria, not general eligibility rules for survival analysis.
- The report suggests candidate prediction tasks from outcome metadata. Confirmation supplies intent. Category counts refer to rows, which may include multiple observations per patient. No prevalence cutoff selects a model.
- The one-row category check follows directly from disjoint partitioning. The pause is a local design choice for training and evaluation on the linked sample.
- The external validation paper by Riley and colleagues discusses subgroup assessment under “Checking subgroups and algorithmic fairness”. The interpretation of disparities depends on use, consequences and uncertainty.
- The software links for GroupKFold, group_vfold_cv and TimeSeriesSplit describe split construction. Users must confirm the grouping unit, time scale and forecast horizon.

## Published examples

| Answer | Illustration | Source |
| --- | --- | --- |
| quality.yes | A dengue study restricted time-varying predictors to measurements through day 3 of fever. | dengue |
| target.survival | In stage I testicular cancer, the investigators modelled both relapse status and time to relapse. | relapseStudy |
| inputs.micro | Researchers used gut microbial abundances before transplantation to predict acute graft-versus-host disease. | transplant |
| target.binary | Researchers used routine biochemical measurements to predict whether a blood culture would be positive. | cultureStudy |

## Passage index

The location identifies the part of the article or textbook used. Each statement is a paraphrase. The guide uses short descriptive labels.

| Source key | Publication | Location | Supported point |
| --- | --- | --- | --- |
| `nnunet` | [nnU-Net](https://arxiv.org/pdf/1809.10486) | Methods, sections 2.2–2.4 | Image preprocessing and configuration of two- and three-dimensional segmentation networks. |
| `scanpy` | [Scanpy](https://doi.org/10.1186/s13059-017-1382-0) | Implementation and examples | Preprocessing, clustering and visualisation of single-cell data. |
| `seurat` | [Seurat](https://doi.org/10.1016/j.cell.2019.05.031) | Results, reference assembly and Fig. 2 | Anchor-based alignment in Seurat v3 and evaluation of preserved biological structure. |
| `fairlearn` | [Fairlearn](https://jmlr.org/papers/volume24/23-0389/23-0389.pdf) | MetricFrame class, p. 2 | Disaggregated evaluation by group. |
| `darts` | [Darts](https://jmlr.org/papers/volume23/21-1177/21-1177.pdf) | pp. 3–4 | Common interfaces for forecasting and historical backtesting. |
| `causalml` | [CausalML](https://arxiv.org/pdf/2002.11631) | Package features, pp. 1–2 | Meta-learners for conditional treatment effects. |
| `mlr3` | [mlr3](https://doi.org/10.21105/joss.01903) | Core components, p. 2 | Learning tasks, learners, resampling and performance measures. |
| `optuna` | [Optuna](https://arxiv.org/pdf/1907.10902) | Design and implementation, sampling and pruning | Search over hyperparameters and early termination of unpromising trials. |
| `rudin` | [Rudin](https://pmc.ncbi.nlm.nih.gov/articles/PMC9122117/) | Accuracy and interpretability discussion | Test the performance difference instead of assuming complex models are more accurate. This is a perspective. |
| `pipeline` | [Common pitfalls and recommended practices](https://scikit-learn.org/stable/common_pitfalls.html) | Technical documentation | Data leakage during preprocessing. |
| `scaling` | [Importance of feature scaling](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_scaling_importance.html) | Technical documentation | Effects of rescaling on tree and distance models. |
| `encoding` | [OneHotEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html) | Technical documentation | Handling unknown categories. |
| `adoption` | [Difference-in-differences for health policy and practice](https://pmc.ncbi.nlm.nih.gov/articles/PMC13358929/) | Staggered treatment timing, recommendation 3 | Use appropriate comparison groups when adoption dates differ. Estimate group and period contrasts. |
| `anomaly` | [Chandola et al. · Anomaly detection survey](https://doi.org/10.1145/1541880.1541882) | Section 2, anomaly types and data labels | The survey distinguishes point, contextual and collective anomalies and separates learning settings by label availability. |
| `bal` | [Austin · Balance diagnostics after matching](https://doi.org/10.1002/sim.3697) | Standardised differences for continuous variables | Balance measures compare measured covariates after matching. |
| `batch` | [Leek et al. · Batch effects in high-throughput assays](https://doi.org/10.1038/nrg2825) | Confounding of batch and biology | Technical variation can track biological groups. The examples concern high-throughput assays. |
| `benefit` | [Heesen et al. · Evaluating treatment effect heterogeneity](https://doi.org/10.1093/aje/kwag294) | Internal validation | Individual treatment contrasts are unobserved. Assess variation in estimated benefit and calibration separately. |
| `bv` | [Recognising bias in diagnostic tests, part 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC6693499/) | Disease verification | Partial and differential verification introduce distinct biases. |
| `calSurv` | [Austin et al. · Calibration curves for survival models](https://doi.org/10.1002/sim.8570) | Calibration curves in the empirical example | The curves compare predicted and observed risk at a time horizon. They evaluate a model. |
| `calibration` | [Van Calster et al. · Calibration of risk estimates](https://pubmed.ncbi.nlm.nih.gov/31842878/) | Main text on moderate calibration | Observed proportions should agree with predicted probabilities for comparable risks. |
| `care` | [Agniel et al. · Bias from healthcare processes in medical records](https://doi.org/10.1136/bmj.k1479) | Test ordering and patient health | Clinical testing frequency carried information about health status. |
| `causalML` | [Feuerriegel et al. · Causal machine learning for treatment outcomes](https://doi.org/10.1038/s41591-024-02902-1) | Identification assumptions and overlap diagram | Estimating causal contrasts from observational data requires assumptions about treatment assignment, consistency and overlap. |
| `causalTrial` | [Hernán & Robins · Per-protocol analyses of pragmatic trials](https://pubmed.ncbi.nlm.nih.gov/28976864/) | Opening discussion and comparison of analyses | Assignment and adherence define different treatment effects. The article distinguishes their data requirements. |
| `censor` | [Vock et al. (2016) · Prediction with incomplete follow-up](https://pubmed.ncbi.nlm.nih.gov/26992568/) | Sections 1.2, 1.3 and 7 | Early censoring can leave event status unknown. The authors examine weighting to address that uncertainty. |
| `chest` | [Cohen et al. · TorchXRayVision](https://proceedings.mlr.press/v172/cohen22a.html) | Model preprocessing and benchmarks | TorchXRayVision standardises inputs to chest radiograph models. |
| `chestshift` | [Zech et al. · Generalisation of pneumonia detection across hospitals](https://doi.org/10.1371/journal.pmed.1002683) | External hospital comparisons | Chest radiograph performance differed across hospitals. Local acquisition context matters. |
| `cl` | [CONSORT extension to cluster randomised trials](https://www.bmj.com/content/328/7441/702) | Methodological issues in cluster randomised trials | Within-cluster dependence affects trial precision and analysis. |
| `claim` | [CLAIM 2024 · Medical imaging study reporting](https://pmc.ncbi.nlm.nih.gov/articles/PMC11304031/) | Items 13 and 20 | Describe acquisition and the unit used to separate partitions. |
| `clinical` | [Collins et al. · Evaluating clinical prediction models](https://pubmed.ncbi.nlm.nih.gov/38191193/) | Internal and internal-external validation | The article distinguishes evaluation designs and describes holding out clusters. Verification coverage is a separate issue. |
| `clusterStability` | [Stability-based validation of clustering solutions](https://pubmed.ncbi.nlm.nih.gov/15130251/) | Stability measure and classification risk | The proposed measure evaluates reproducibility of group assignments in a second sample. |
| `clusters` | [Xu and Wunsch · Clustering in biomedical research](https://doi.org/10.1109/RBME.2010.2083647) | Review of hierarchical and partitioning algorithms | The review explains different ways to group biomedical observations. It gives no universal choice of algorithm. |
| `competingValidation` | [Validation with competing risks](https://www.bmj.com/content/377/bmj-2021-069249) | Glossary and calibration example | Absolute risk at a time horizon is cumulative incidence in the presence of competing events. |
| `composition` | [Microbiome datasets are compositional](https://doi.org/10.3389/fmicb.2017.02224) | Figure 1 | Relative counts can correspond to different absolute amounts. |
| `count` | [Zeileis et al. · Count regression and hurdle models](https://doi.org/10.18637/jss.v027.i08) | Hurdle models and applications | A hurdle separates zero from positive counts and uses a truncated model for the latter. |
| `cultureStudy` | [Zargari Marandi et al. · Blood culture positivity](https://doi.org/10.1038/s41598-025-01821-6) | Results, Table 1 | There were 144,398 observations from 54,188 patients. Observation and patient counts differ. |
| `curve` | [Vickers and Elkin · Decision curve analysis](https://doi.org/10.1177/0272989X06295361) | Equation 1 and threshold probability | Net benefit weighs errors according to a decision threshold. |
| `dag` | [Textor et al. · dagitty and causal diagrams](https://doi.org/10.1093/ije/dyw341) | Minimal adjustment sets | A causal diagram can identify adjustment sets under the represented assumptions. |
| `dataQuality` | [Schwabe et al. · Medical dataset quality dimensions](https://pubmed.ncbi.nlm.nih.gov/39097662/) | Discussion of data quality dimensions | Timeliness and completeness are dimensions of medical data quality. |
| `dengue` | [Zargari Marandi et al. · Plasma leakage in suspected dengue](https://doi.org/10.1371/journal.pntd.0010758) | Methods, dynamic features | Only measurements through day 3 of fever were included as dynamic predictors. |
| `density` | [Ester et al. · Density-based clustering](https://cdn.aaai.org/KDD/1996/KDD96-037.pdf) | Definitions 2 to 6 | A radius and minimum neighbourhood size define density reachability and clusters. |
| `development` | [Efthimiou et al. · Developing clinical prediction models](https://doi.org/10.1136/bmj-2023-078276) | Outcome definition and model development steps | The authors pair binary outcomes with logistic regression and continuous outcomes with linear regression. These are starting models. |
| `donor` | [Zimmerman et al. · Pseudoreplication in single-cell studies](https://doi.org/10.1038/s41467-021-21038-1) | Figure 1, intra-individual correlation | Cells from one donor share variation. The study addresses pseudoreplication in inference. |
| `doubleML` | [Chernozhukov et al. · Double machine learning for treatment effects](https://academic.oup.com/ectj/article/21/1/C1/5056401) | Treatment effects under unconfoundedness | The authors distinguish averages in the full and treated populations. |
| `econ` | [Wager and Athey · Causal forests](https://doi.org/10.1080/01621459.2017.1319839) | Causal forest construction and honest estimation | Separating subgroup construction from effect estimation addresses adaptive estimation bias. |
| `eegPaper` | [Data leakage in electroencephalography studies](https://pubmed.ncbi.nlm.nih.gov/38765672/) | Comparison of subject and segment splits | Segments from a participant can carry identifiable information into both partitions. |
| `episodes` | [Tatbul et al. · Precision and recall for time series](https://mlanthology.org/neurips/2018/tatbul2018neurips-precision/) | Range overlap and positional weighting | Scoring intervals can account for overlap and where detection occurs within an event. |
| `exploration` | [Huebner et al. · Initial data analysis](https://doi.org/10.1016/j.jtcvs.2015.09.085) | Main text on initial analysis | Screening and describing data precede modelling. A specific choice of display is an implementation decision. |
| `external` | [Riley et al. · External validation of clinical prediction models](https://pubmed.ncbi.nlm.nih.gov/38224968/) | Step 1, population and setting | Validation data should reflect the intended use population and setting. |
| `forecastScore` | [Bracher et al. · Evaluating epidemic forecast intervals](https://pubmed.ncbi.nlm.nih.gov/33577550/) | Weighted interval score and section 2.3 | The score evaluates probabilistic forecast intervals and can be aggregated across forecasts. |
| `forestTrial` | [Van Vogt et al. · Causal forests in a randomised trial](https://doi.org/10.1186/s12874-025-02489-2) | Methods, Causal forest | Describes conditional average treatment effects and implementation with the grf package in R. |
| `fp` | [Forecasting, Principles and Practice · Textbook](https://otexts.com/fpp3/forecasting-regression.html) | Ex-ante versus ex-post forecasts | Forecasts issued prospectively can use only information then available. |
| `fusion` | [Acosta et al. · Multimodal biomedical artificial intelligence](https://pubmed.ncbi.nlm.nih.gov/36109635/) | Discussion of incomplete multimodal observations | Sources can have different sampling schedules and availability. |
| `g` | [Handling time varying confounding](https://www.bmj.com/content/359/bmj.j4587) | Worked example and g-estimation | Earlier treatment may influence a later confounder. |
| `gaps` | [Che et al. · Recurrent models with missing observations](https://doi.org/10.1038/s41598-018-24271-9) | Masking vector and time intervals | The model represents observed values and elapsed time since measurement. |
| `genoqc` | [Anderson et al. · Genotype quality control](https://doi.org/10.1038/nprot.2010.116) | Sample quality control and missing genotype rates | Genotyping missingness is an explicit quality check in association studies. |
| `gr` | [McGrath et al. · Parametric g-formula in R](https://doi.org/10.1016/j.patter.2020.100008) | Data structure and intervention specification | The R package gfoRmula uses longitudinal covariate histories under specified interventions. |
| `identity` | [Chaibub Neto et al. · Identity confounding in repeated measurements](https://pmc.ncbi.nlm.nih.gov/articles/PMC6789029/) | Comparison of record-wise and subject-wise splits | A model can recognise individuals when the same person appears on both sides of evaluation. |
| `image` | [Maier-Hein et al. · Metrics Reloaded](https://pubmed.ncbi.nlm.nih.gov/38347141/) | Problem fingerprint and task-specific recommendations | Object detection and segmentation require different definitions of success. Landmark methods need separate evidence. |
| `imbalance` | [Effects of class balancing on logistic risk prediction](https://pmc.ncbi.nlm.nih.gov/articles/PMC9382395/) | Figure 2 and results for logistic models | Rebalancing distorted calibrated probabilities in the examples. Effects can vary with model and procedure. |
| `imm` | [SPIRIT 2025 explanation and elaboration](https://www.bmj.com/content/389/bmj-2024-081660) | Items 27c and 27d | Specify missingness assumptions, analytical handling and sensitivity analyses for trials. |
| `interpret` | [Janzing et al. · Causal interpretation of feature relevance](https://proceedings.mlr.press/v108/janzing20a.html) | Observational and interventional conditional distributions | Different definitions of absent features yield different interpretations of relevance. |
| `iso` | [Liu et al. · Isolation Forest](https://doi.org/10.1109/ICDM.2008.17) | Figure 1 and path length | Random partitions tend to isolate unusual observations in fewer steps. |
| `iv` | [Reading and conducting instrumental variable studies](https://pmc.ncbi.nlm.nih.gov/articles/PMC11472180/) | What is an instrumental variable? | Relevance, independence and exclusion are distinct assumptions. |
| `kahn` | [Kahn et al. · Conformance, completeness and plausibility](https://pubmed.ncbi.nlm.nih.gov/27713905/) | Data quality categories | Conformance, completeness and plausibility provide a framework for reviewing structured records. |
| `labAnomaly` | [Spies et al. · Anomaly detection in laboratory medicine](https://pubmed.ncbi.nlm.nih.gov/36610428/) | Examples of laboratory errors | Anomalies can indicate suspect laboratory results requiring review. |
| `leakage` | [Davis et al. · Label leakage and time of prediction](https://pubmed.ncbi.nlm.nih.gov/37669138/) | Timing-based leakage | A predictor generated after the prediction time gives the model unavailable information. |
| `local` | [Imbens and Angrist · Local average treatment effects](https://doi.org/10.2307/2951620) | Monotonicity and local average effects | Identification for people whose treatment responds to an instrument requires additional assumptions including monotonicity. |
| `masks` | [Ronneberger et al. · U-Net](https://doi.org/10.1007/978-3-319-24574-4_28) | Network architecture and pixel outputs | U-Net assigns labels at the pixel level. |
| `match` | [Ho et al. · MatchIt](https://doi.org/10.18637/jss.v042.i08) | Section 2.3 | Averaging predicted contrasts over treated participants targets their average effect. |
| `microbe` | [Wirbel et al. · Microbiome prediction across studies](https://doi.org/10.1186/s13059-021-02306-1) | Cross-study portability and control augmentation | Performance across cohorts was examined using the SIAMCAT software. |
| `mne` | [Gramfort et al. · MNE-Python](https://doi.org/10.3389/fnins.2013.00267) | Epochs and experimental conditions | MNE-Python organises repeated epochs within a subject. |
| `msm` | [Robins et al. · Marginal structural models](https://doi.org/10.1097/00001648-200009000-00011) | Figure 1 and time-dependent exposures | Time-varying confounders affected by earlier treatment complicate conventional adjustment. |
| `multiclassReading` | [Multinomial clinical prediction models · Development and validation](https://pubmed.ncbi.nlm.nih.gov/39067542/) | Section 3.2.4 and Box 1 | Multinomial logistic regression estimates category probabilities for a multicategory endpoint. |
| `nk` | [Makowski et al. · NeuroKit2](https://doi.org/10.3758/s13428-020-01516-y) | Electrocardiogram processing workflow | The toolkit implements cardiac signal processing. Choice of leads is a separate acquisition question. |
| `novelty` | [FRaC · Anomaly detection with normal or unlabelled observations](https://pmc.ncbi.nlm.nih.gov/articles/PMC3359096/) | Learning task definitions | Distinguishes a normal reference sample from a mixture of unlabelled observations. |
| `ntpaper` | [Nucleotide Transformer · Human genomics](https://www.nature.com/articles/s41592-024-02523-z) | Results, Figure 1 | The models use nucleotide sequences and were evaluated on genomic prediction tasks. |
| `ord` | [McCullagh · Ordinal regression](https://doi.org/10.1111/j.2517-6161.1980.tb01109.x) | Regression models for ordered categories | Cumulative probabilities use the order of the response categories. |
| `ordinalReading` | [Ordinal outcomes · Calibration and proportional odds](https://pubmed.ncbi.nlm.nih.gov/34897756/) | Calibration intercepts and slopes per outcome and model definitions | Proportional odds imposes shared effects across thresholds. Check how predicted category risks agree with observations. |
| `path` | [The PATH statement · Treatment effect heterogeneity](https://pmc.ncbi.nlm.nih.gov/articles/PMC7531587/) | Risk modeling versus effect modeling | Distinguishes baseline risk stratification from modelling treatment interactions. |
| `pcaReview` | [Jolliffe & Cadima · Principal component analysis](https://pubmed.ncbi.nlm.nih.gov/26953178/) | Section 2, covariance decomposition | Principal components are linear combinations ordered by explained variance. |
| `positive` | [Westreich and Cole · Positivity in practice](https://doi.org/10.1093/aje/kwp436) | Main text and example of an empty stratum | An exposure contrast lacks empirical support where one treatment is absent. |
| `probast` | [PROBAST+AI · Appraisal of prediction studies](https://pubmed.ncbi.nlm.nih.gov/40127903/) | Assessment domains and glossary | Outcome measurement and data leakage enter appraisal. The tool does not specify when DAIMS must stop. |
| `radiomics` | [Zwanenburg et al. · Standardisation of radiomic features](https://doi.org/10.1148/radiol.2020191145) | Standardisation phases and validation dataset | The study assesses reproducibility of computed imaging features under specified processing conditions. |
| `rarePR` | [Saito & Rehmsmeier · Precision and recall with imbalanced classes](https://pubmed.ncbi.nlm.nih.gov/25738806/) | Precision and recall plots and simulation | Precision changes with class prevalence. This analysis concerns binary classification. |
| `rd` | [Calonico et al. · rdrobust](https://doi.org/10.32614/RJ-2015-004) | Sharp and fuzzy designs in rdrobust | The software estimates local contrasts at a cutoff under distinct assignment rules. |
| `relapseStudy` | [Wagner et al. · Relapse after stage I testicular cancer](https://doi.org/10.1111/andr.70195) | Methods 2.1 and 2.2 | The authors modelled relapse status and time to relapse separately. They describe MAIT and a survival forest in scikit-survival. |
| `rlm` | [Lin · Regression adjustment in randomised experiments](https://doi.org/10.1214/12-AOAS583) | Regression adjustment and interactions | Randomised group means can be compared with regression adjustment. |
| `rmst` | [Royston and Parmar · Restricted mean survival time](https://doi.org/10.1186/1471-2288-13-152) | Restricted mean survival time | Area under a survival curve up to a common time gives the restricted mean. |
| `rolling` | [Tashman · Out-of-sample forecast evaluation](https://doi.org/10.1016/S0169-2070(00)00065-0) | Section 3, fixed and rolling origins | Moving the forecast origin permits repeated evaluation at a chosen lead time. |
| `rs` | [Cox · Regression models and life tables](https://doi.org/10.1111/j.2517-6161.1972.tb00899.x) | Hazard model and conditional likelihood | Cox models relative hazards from event times and risk sets. Check proportional hazards when using constant effects. |
| `sampleRisk` | [Staus et al. · Sampling and absolute risk of hospital-acquired infections](https://pubmed.ncbi.nlm.nih.gov/36134385/) | Sampling designs and cumulative incidence example | Estimating absolute infection risk depends on how the sample represents the source cohort. |
| `seasonBase` | [Hyndman and Athanasopoulos · Forecast baselines](https://otexts.com/fpp3/simple-methods.html) | Naïve and seasonal naïve methods | Compare the last value with the last observation from the corresponding season. |
| `sepsis` | [Machine learning for sepsis prediction · Systematic review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7067741/) | Methods and Discussion | Inconsistent onset definitions limited pooling across studies. |
| `sepsisWindows` | [Systematic review of real-time sepsis prediction](https://doi.org/10.1038/s41746-025-01587-1) | Results, Figure 2 | Evaluation differed across partial and full observation windows in real-time prediction. |
| `sequencing` | [Rehm et al. · Clinical sequencing standards](https://pmc.ncbi.nlm.nih.gov/articles/PMC4098820/) | Sections A.1 to A.3 | Targeted panels, exomes and genomes cover different regions. Used for representation only. |
| `series` | [Montero-Manso and Hyndman · Local and global forecasts](https://doi.org/10.1016/j.ijforecast.2021.03.004) | Introduction, global approach | One function can be shared across series or fitted separately to each. |
| `shapley` | [Lundberg and Lee · Additive feature attribution](https://proceedings.neurips.cc/paper/2017/file/8a20a8621978632d76c43dfd28b67767-Paper.pdf) | Additive attribution methods and uniqueness result | Feature contributions are defined relative to a reference value. |
| `shiftReview` | [Systematic review · Temporal dataset shift in clinical medicine](https://pubmed.ncbi.nlm.nih.gov/34470057/) | Table 2 and assessment of shift | The review describes changes in calibration or discrimination and strategies to address them. |
| `sig` | [Widmann et al. · Digital filtering of electrophysiological signals](https://doi.org/10.1016/j.jneumeth.2014.08.002) | Discussion of high-pass filter design | Filter settings can distort electrophysiological waveforms. |
| `size` | [Riley et al. · Planning sample size](https://pubmed.ncbi.nlm.nih.gov/32188600/) | Steps for binary, continuous and event-time outcomes | Sample size depends on the outcome, model parameters and precision or shrinkage criteria. |
| `spatialData` | [Righelli et al. · SpatialExperiment](https://doi.org/10.1093/bioinformatics/btac299) | Spatial coordinates and spatialCoords | SpatialExperiment retains the coordinates of measured tissue locations. |
| `spectrum` | [Case-control sampling in diagnostic accuracy studies](https://pubmed.ncbi.nlm.nih.gov/15961549/) | Discussion of two-gate designs and disease spectrum | Selecting participants through separate pathways can change the disease spectrum and estimated accuracy. |
| `split` | [Roberts et al. · Cross-validation with dependent data](https://doi.org/10.1111/ecog.02881) | Discussion of blocked cross-validation | Dependence can require grouping observations for evaluation. The examples come from ecology. |
| `stains` | [Tellez et al. · Stain normalisation in computational pathology](https://doi.org/10.1016/j.media.2019.101544) | Comparison of stain normalisation and augmentation | Stain variation was evaluated in pathology image classification. |
| `targetPaper` | [Hernán and Robins · Target trial emulation](https://pubmed.ncbi.nlm.nih.gov/26994063/) | Table 1 and Defining time zero | The example specifies eligibility, strategies, time origin and a five-year risk contrast. |
| `targetReport` | [TARGET · Reporting observational target trial emulations](https://pubmed.ncbi.nlm.nih.gov/40903028/) | Checklist, eligibility and participant selection | The reporting statement requests eligibility and treatment assignment details for an emulated trial. |
| `textPaper` | [Alsentzer et al. · Clinical text embeddings](https://aclanthology.org/W19-1909/) | Clinical note corpora and pretraining | The authors construct contextual representations from clinical notes. |
| `tfidf` | [Salton and Buckley · Term weighting for text retrieval](https://doi.org/10.1016/0306-4573(88)90021-0) | Discussion of term frequency and inverse document frequency | Weighting terms is one way to represent documents. The setting is information retrieval. |
| `thresholdStudy` | [Regression discontinuity designs in healthcare research](https://doi.org/10.1136/bmj.i1216) | Fuzzy design illustration | Uptake can change incompletely at a threshold. |
| `tidy` | [Cawley and Talbot · Model selection and evaluation bias](https://jmlr.org/papers/v11/cawley10a.html) | Nested cross-validation discussion | Reusing tuning results for evaluation can produce optimistic estimates. |
| `transplant` | [Zargari Marandi et al. · Gut microbiome before transplantation](https://doi.org/10.3390/cells11244089) | Results 3.1 and 3.3, Figure 2 | Pre-transplant microbial abundances were evaluated for prediction of subsequent acute graft-versus-host disease. |
| `trialDesign` | [Target trial emulation · Design and time zero](https://pubmed.ncbi.nlm.nih.gov/34090982/) | Time zero and eligibility example | Eligibility, treatment initiation and follow-up start need alignment. |
| `ts` | [Hyndman and Khandakar · Automatic forecasting in the forecast package](https://doi.org/10.18637/jss.v027.i03) | Seasonal model specification | The forecast package implements seasonal time-series models. |
| `umap` | [McInnes et al. · UMAP](https://doi.org/10.21105/joss.00861) | Software description | UMAP is a dimension reduction option. Its plots alone cannot establish subgroups. |
| `variantData` | [Obenchain et al. · VariantAnnotation](https://doi.org/10.1093/bioinformatics/btu168) | VariantAnnotation data structures and expand function | The package represents variant call records in R. These differ from raw nucleotide strings. |
| `visits` | [Mixed-effects models with informative visiting](https://pmc.ncbi.nlm.nih.gov/articles/PMC6919310/) | Characteristics of the observation process | Visit timing can depend on the longitudinal outcome. |
| `w` | [Austin and Stuart · Inverse probability of treatment weighting](https://doi.org/10.1002/sim.6607) | Weights for the effect among treated participants | The treated group retains unit weights while controls receive odds weights for this target. |
