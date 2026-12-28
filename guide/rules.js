"use strict";

const goals = {
  patterns:"Explore model inputs and discover patterns",
  predict:"Predict an outcome",
  forecast:"Forecast future values in a time series",
  detect:"Detect unusual observations or changes",
  vision:"Locate or delineate findings in images",
  nlp:"Extract structured information from text",
  effect:"Estimate treatment effects using causal machine learning",
  evaluate:"Evaluate an existing prediction model",
  explain:"Explain the predictions of a fitted model",
};
const modes = {
  table: "Tabular data",
  signal: "Time series and physiological signals",
  text: "Clinical text",
  image: "Medical images",
  omics: "Single-omics data",
  multiomics: "Multi-omics data",
  multimodal: "Multimodal data",
};
const targets = {
  binary: [
    "Binary outcome",
    "Logistic regression",
    "Compare penalised logistic regression with gradient-boosted trees if the data support tuning.",
  ],
  class: [
    "Three or more unordered categories",
    "Multinomial logistic regression",
    "Compare regularised multinomial regression with multiclass boosting.",
  ],
  ordinal: [
    "Three or more ordered categories",
    "Ordinal logistic regression",
    "Consider partial proportional odds or multinomial regression if needed.",
  ],
  continuous: [
    "Continuous measurement",
    "Linear regression",
    "Check nonlinearity and residuals. Compare splines or a generalised additive model before boosted regression trees.",
  ],
  count: [
    "Event count",
    "Poisson regression",
    "Consider negative binomial regression for overdispersion.",
  ],
  survival: [
    "Time to event",
    "Survival analysis",
    "Define time zero, event, censoring and horizon. Consider Cox or flexible survival models.",
  ],
};
const causalDesigns = {
  observed: "Observational comparison of treatment at baseline",
  trial: "Randomised assignment",
};
function causalQuestions(s, ask) {
  ask("design","How is treatment assigned at baseline?",causalDesigns);
  if (Object.hasOwn(causalDesigns,s.design)) {
    ask("estimand", "Which causal effect will you estimate?", {
      average: s.design === "trial" ? "Average effect of assignment" : "Average treatment effect",
      ...(s.design === "observed" ? { treated: "Average effect among those treated" } : {}),
      subgroup: "Conditional average treatment effects",
    });
    ask("endpoint", "What is the outcome for this comparison?", {
      binary: "Binary at a fixed horizon, fully observed",
      value: "Continuous, fully observed",
      time: "Time to event, possibly censored",
    });
  }
}
const catalog = {
  pure:["PURE","Python","github.com/princeton-nlp/PURE","Train separate entity and relation models using annotated text."],
  context:["medspaCy","Python","github.com/medspacy/medspacy","Apply ConText rules to identify attributes such as negation and uncertainty."],
  contextual:["Transformers","Python","huggingface.co/docs/transformers/tasks/sequence_classification","Train a classifier on text with the target mentions marked."],
  tokenNER:["Transformers","Python","huggingface.co/docs/transformers/tasks/token_classification","Fine-tune a token classifier to identify labelled entities in text."],
  innsight:["innsight","R","search.r-project.org/CRAN/refmans/innsight/html/IntegratedGradient.html","Apply integrated gradients to compatible neural networks using a reference input."],
  hurdle:["statsmodels","Python","www.statsmodels.org/stable/generated/statsmodels.discrete.truncated_model.HurdleCountModel.html","Model zero and positive counts with a hurdle model and time-based predictors."],
  pscl:["pscl","R","search.r-project.org/CRAN/refmans/pscl/html/hurdle.html","Fit a hurdle model for occurrence and positive counts."],
  ordinalForest: ["ordinalForest", "R", "cran.r-project.org/web/packages/ordinalForest/index.html", "Estimate ordered class probabilities with an ordinal forest."],
  countBoost: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html", "Use Poisson loss for counts over comparable exposure periods."],
  riskForest: ["randomForestSRC", "R", "www.randomforestsrc.org/articles/competing.html", "Estimate event-specific cumulative incidence with a competing risks forest."],
  relianceTool: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/permutation_importance.html", "Measure the change in a chosen score after shuffling a feature in held-out data."],
  responseTool: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/partial_dependence.html", "Plot partial dependence and individual conditional expectation curves for supported estimators."],
  captum: ["Captum", "Python", "captum.ai/api/", "Use integrated gradients for pixel attribution or LayerGradCam for convolutional feature maps in PyTorch."],
  novelty: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/outlier_detection.html", "Fit a one-class support vector machine and score unseen observations."],
  evaluationMetrics: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/model_evaluation.html", "Calculate performance measures from held-out predictions. Choose metrics for the outcome and decision context."],
  entities: ["spaCy", "Python", "spacy.io/api/entityrecognizer/", "Train a named entity recogniser for non-overlapping text spans."],
  regressionGLM: ["stats · glm", "R", "stat.ethz.ch/R-manual/R-devel/library/stats/html/glm.html", "Fit a generalised linear model with the link and distribution appropriate to the outcome."],
  nnunet: ["nnU-Net", "Python", "github.com/MIC-DKFZ/nnUNet", "Train a segmentation baseline from paired medical images and reference masks."],
  scanpy: ["Scanpy", "Python", "github.com/scverse/scanpy", "Process single-cell expression matrices and explore cell clusters."],
  seurat: ["Seurat", "R", "github.com/satijalab/seurat", "Integrate comparable single-cell datasets using anchors. Check that biological differences are preserved."],
  fairlearn: ["Fairlearn", "Python", "github.com/fairlearn/fairlearn", "Compare performance by prespecified patient groups when group labels are available."],
  darts: ["Darts", "Python", "github.com/unit8co/darts", "Compare forecasts by backtesting at successive forecast origins."],
  causalml: ["CausalML", "Python", "github.com/uber/causalml", "Compare meta-learners for variation in treatment effects under the stated identification assumptions."],
  mlr3: ["mlr3", "R", "github.com/mlr-org/mlr3", "Benchmark supervised models using common resampling splits."],
  optuna: ["Optuna", "Python", "github.com/optuna/optuna", "Tune hyperparameters within development folds. Keep evaluation data separate."],
  seaborn: ["seaborn", "Python", "seaborn.pydata.org/", "Visualise distributions, group differences and relationships."],
  ggplot: ["ggplot2", "R", "ggplot2.tidyverse.org/", "Plot distributions and compare variables across groups."],
  slides: ["OpenSlide", "Python", "openslide.org/", "Read supported whole-slide image formats at multiple resolutions."],
  variantData: ["VariantAnnotation", "R", "bioconductor.org/packages/release/bioc/html/VariantAnnotation.html", "For variant call format files. Check the reference assembly and sample identifiers."],
  sbert: ["Sentence Transformers", "Python", "sbert.net/", "Encode sentences or passages as features for a prediction model. Choose an encoder suited to the language and domain."],
  tsf: ["tsfresh", "Python", "tsfresh.readthedocs.io/en/latest/", "Extract summary features from time windows for each case."],
  assays: ["MultiAssayExperiment", "R", "bioconductor.org/packages/release/bioc/html/MultiAssayExperiment.html", "Match samples to participants across molecular layers."],
  diablo: ["mixOmics", "R", "mixomics.org/mixdiablo/", "Use DIABLO for classification with matched samples across omics layers."],
  blocks: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/compose.html", "Use a ColumnTransformer to preprocess aligned feature blocks separately before combining them."],
  assayData: ["SummarizedExperiment", "R", "bioconductor.org/packages/release/bioc/html/SummarizedExperiment.html", "Organise assay matrices with feature and sample metadata."],
  spatialData: ["SpatialExperiment", "R", "bioconductor.org/packages/release/bioc/html/SpatialExperiment.html", "Store spatial expression data, coordinates and associated images."],
  multipleData: ["MultiAssayExperiment", "R", "bioconductor.org/packages/release/bioc/html/MultiAssayExperiment.html", "Link measurements across assays using a sample-to-participant map."],
  chest: ["TorchXRayVision", "Python", "github.com/mlmed/torchxrayvision", "For chest radiographs only. Check view, labelling conventions and the source of pretrained weights before comparing classifiers or segmentation models."],
  records: ["PyHealth", "Python", "pyhealth.readthedocs.io/en/latest/", "For longitudinal electronic health records organised by patient and visit. Compare sequence models with a baseline using only information recorded by the prediction time."],
  moment: ["momentfm", "Python", "github.com/moment-timeseries-foundation-model/moment", "Extract features from regularly sampled time windows with a pretrained encoder."],
  chronos: ["chronos-forecasting", "Python", "github.com/amazon-science/chronos-forecasting", "Generate point or quantile forecasts with Chronos-2."],
  timesfm: ["timesfm", "Python", "github.com/google-research/timesfm", "Generate forecasts with TimesFM 2.5 for the chosen horizon."],
  medsam: ["MedSAM", "Python", "github.com/bowang-lab/MedSAM", "Prompted medical image segmentation. Evaluate prompt quality and availability."],
  bert: ["BioBERT", "Python", "github.com/dmis-lab/biobert", "Biomedical text encoder. Check transfer from biomedical publications to local clinical language."],
  impute: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/impute.html", "Fit a predictor imputer within the resampling pipeline after identifying missing markers."],
  mice: ["mice", "R", "amices.org/mice/", "Explore multiple imputation for incomplete tabular predictors within training folds."],
  glmnet: ["glmnet", "R", "glmnet.stanford.edu/", "Fit penalised generalised linear models."],
  ranger: ["ranger", "R", "search.r-project.org/CRAN/refmans/ranger/html/ranger.html", "Fit random forests for classification or regression on feature tables."],
  xgb: ["XGBoost", "Python / R", "github.com/dmlc/xgboost", "Evaluate boosted trees with a suitable objective."],
  lgb: ["LightGBM", "Python / R", "github.com/lightgbm-org/LightGBM", "Compare gradient boosting with controlled tree complexity."],
  cat: ["CatBoost", "Python / R", "github.com/catboost/catboost", "Compare boosting with categorical predictors."],
  imb: ["imbalanced-learn", "Python", "imbalanced-learn.org/stable/", "Test sampling strategies within training folds."],
  life: ["lifelines", "Python", "lifelines.readthedocs.io/en/latest/", "Estimate survival curves and fit Cox models."],
  pt: ["PyTorch", "Python", "pytorch.org/", "Build and evaluate neural models."],
  keras: ["Keras", "Python", "keras.io/", "Prototype and compare neural networks."],
  tabpfn: ["TabPFN", "Python", "github.com/PriorLabs/TabPFN", "Optional tabular comparator for supported classification or regression tasks. Review model limits, licence, pretraining overlap and local data requirements."],
  biostr: ["Biostrings", "R", "bioconductor.org/packages/release/bioc/html/Biostrings.html", "Represent and manipulate biological sequences and calculate sequence features."],
  hf: ["Transformers", "Python", "huggingface.co/docs/transformers/tasks/sequence_classification", "Fine-tune a locally approved language model for text classification. Check language and domain coverage."],
  tfidf: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/feature_extraction.html", "Fit a term frequency–inverse document frequency vocabulary within each training fold."],
  scipy: ["SciPy", "Python", "docs.scipy.org/doc/scipy/reference/signal.html", "Filter regularly sampled waveforms and extract spectral features."],
  mait: ["MAIT", "Python", "github.com/PERSIMUNE/MAIT", "Compare and interpret models for tabular binary, continuous or survival outcomes."],
  exp: ["ExplaineR", "R", "github.com/PERSIMUNE/explainer", "Explain individual predictions from compatible classification or regression models using SHAP."],
  lime: ["LIME", "Python", "lime-ml.readthedocs.io/en/latest/lime.html", "Fit a simple model near one case and check how closely it reproduces the original predictions."],
  shap: ["SHAP", "Python", "shap.readthedocs.io/en/latest/", "Estimate feature contributions relative to a reference distribution."],
  sk: ["scikit-learn", "Python", "scikit-learn.org/stable/supervised_learning.html", "Compare regularised regression, random forests and gradient boosting."],
  tidy: ["tidymodels", "R", "www.tidymodels.org/", "Combine preprocessing, fitting and resampling in reproducible workflows."],
  sm: ["statsmodels", "Python", "www.statsmodels.org/stable/generated/statsmodels.genmod.generalized_linear_model.GLM.html", "Fit Poisson or negative binomial models for counts."],
  glm: ["stats · glm", "R", "stat.ethz.ch/R-manual/R-devel/library/stats/html/glm.html", "Fit a Poisson model with a log exposure offset where needed."],
  ord: ["ordinal", "R", "cran.r-project.org/web/packages/ordinal/index.html", "Fit cumulative link models for ordered classes."],
  ordered: ["statsmodels", "Python", "www.statsmodels.org/stable/generated/statsmodels.miscmodels.ordinal_model.OrderedModel.html", "Model ordered outcomes with a logistic or probit link."],
  surv: ["scikit-survival", "Python", "scikit-survival.readthedocs.io/en/stable/", "Compare Cox models and survival forests with censoring-aware metrics."],
  rs: ["survival", "R", "cran.r-project.org/web/packages/survival/index.html", "Fit survival curves and Cox models. Check censoring and proportional hazards."],
  cr: ["cmprsk", "R", "cran.r-project.org/web/packages/cmprsk/index.html", "Estimate cumulative incidence or fit a Fine–Gray model for competing risks."],
  rr: ["riskRegression", "R", "search.r-project.org/CRAN/refmans/riskRegression/html/ate.html", "Estimate standardised treatment risks under stated identification assumptions."],
  ts: ["StatsForecast", "Python", "nixtlaverse.nixtla.io/statsforecast/", "Fit benchmark forecasts on regularly spaced observations."],
  fable: ["fable", "R", "fable.tidyverts.org/", "Compare naïve, seasonal naïve and exponential smoothing forecasts."],
  time: ["sktime", "Python", "www.sktime.net/", "Work with time-series transformations, classification and forecasting. Check the estimator’s sampling requirements."],
  nk: ["NeuroKit2", "Python", "neuropsychology.github.io/NeuroKit/", "Process physiological signals such as electrocardiograms and extract features such as heart rate variability."],
  mne: ["MNE-Python", "Python", "mne.tools/stable/", "Preprocess electroencephalography or magnetoencephalography recordings and extract epochs and spectral features."],
  sig: ["signal", "R", "cran.r-project.org/web/packages/signal/index.html", "Design filters and process sampled signals. Check phase and boundary effects."],
  text: ["quanteda", "R", "quanteda.io/", "Tokenise clinical text and construct document-feature matrices."],
  bio: ["Biopython SeqIO", "Python", "biopython.org/wiki/SeqIO", "Parse sequence files before extracting features."],
  mon: ["MONAI", "Python", "github.com/Project-MONAI/MONAI", "Build medical imaging pipelines for preprocessing and segmentation."],
  tv: ["Torchvision", "Python", "docs.pytorch.org/vision/stable/models.html", "Adapt a Faster R-CNN detector to the target images and bounding boxes."],
  pyod: ["PyOD", "Python", "pyod.readthedocs.io/en/latest/", "Compare outlier scores on feature vectors. Construct time-window features first for temporal data."],
  iso: ["isotree", "R", "cran.r-project.org/web/packages/isotree/index.html", "Use isolation forests to score unusual feature combinations."],
  river: ["River", "Python", "riverml.xyz/latest/api/drift/ADWIN/", "Monitor a stream for changes in its mean using ADWIN."],
  cp: ["changepoint", "R", "cran.r-project.org/web/packages/changepoint/index.html", "Compare retrospective changes in mean or variance in ordered data."],
  cluster: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/clustering.html", "Compare k-means, hierarchical or density-based groups."],
  rcl: ["cluster", "R", "cran.r-project.org/web/packages/cluster/index.html", "Use daisy for mixed data distances and pam for medoid clustering."],
  db: ["dbscan", "R", "cran.r-project.org/web/packages/dbscan/index.html", "Explore density-based clusters and noise."],
  pca: ["scikit-learn", "Python", "scikit-learn.org/stable/modules/decomposition.html", "Fit principal component analysis and transform held-out numeric observations."],
  rp: ["stats", "R", "stat.ethz.ch/R-manual/R-devel/library/stats/html/prcomp.html", "Inspect principal component loadings and variance explained."],
  dag: ["DAGitty", "Web / R", "dagitty.net/", "Draw a causal graph and inspect candidate adjustment sets conditional on its assumptions. Use variable concepts only."],
  dowhy: ["DoWhy", "Python", "www.pywhy.org/dowhy/v0.13/user_guide/index.html", "Specify a graph, examine identification and challenge assumptions with refutation analyses."],
  dml: ["DoubleML", "Python / R", "docs.doubleml.org/stable/guide/models.html", "Estimate average or treated-population effects for a binary treatment with cross-fitting."],
  w: ["WeightIt", "R", "ngreifer.github.io/WeightIt/", "Construct balancing weights for an explicit estimand."],
  bal: ["cobalt", "R", "cran.r-project.org/web/packages/cobalt/index.html", "Inspect balance before and after weighting or matching."],
  match: ["MatchIt", "R", "cran.r-project.org/web/packages/MatchIt/index.html", "Construct matched samples and document changes to the target population."],
  tmle: ["tmle", "R", "cran.r-project.org/web/packages/tmle/index.html", "Target a marginal contrast for a binary treatment with an appropriate outcome specification."],
  grf: ["grf", "R", "grf-labs.github.io/grf/reference/causal_forest.html", "Estimate conditional average effects with causal forests."],
  econ: ["EconML", "Python", "www.pywhy.org/EconML/spec/estimation/forest.html", "Estimate effect heterogeneity with causal forests. Check the model’s treatment and outcome assumptions."],
  dr: ["EconML · DRLearner", "Python", "www.pywhy.org/EconML/spec/estimation/dr.html", "Combine nuisance models with a final conditional treatment-effect model."],
  meta: ["EconML · meta-learners", "Python", "www.pywhy.org/EconML/spec/estimation/metalearners.html", "Compare S-, T- and X-learners for suitable outcomes."],
  gf: ["pygformula", "Python", "pygformula.readthedocs.io/en/latest/", "Simulate longitudinal outcomes under alternative intervention strategies."],
  gr: ["gfoRmula", "R", "cran.r-project.org/web/packages/gfoRmula/index.html", "Implement a parametric longitudinal g-formula with time-varying covariates."],
  did: ["did", "R", "bcallaway11.github.io/did/", "Estimate group-time treatment effects with multiple periods and adoption cohorts."],
  fix: ["PyFixest", "Python", "pyfixest.org/tutorials/difference-in-differences.html", "Compare difference-in-differences and event-study estimators. Check comparison groups."],
  rd: ["rdrobust", "Python / R", "rdpackages.github.io/", "Estimate local discontinuities with bandwidth selection and robust bias-corrected inference."],
  iv: ["ivreg", "R", "zeileis.github.io/ivreg/", "Fit linear instrumental variable regression and inspect diagnostics."],
  iivm: ["DoubleMLIIVM", "Python", "docs.doubleml.org/dev/api/generated/doubleml.irm.DoubleMLIIVM.html", "Estimate a local effect with a binary instrument and binary treatment using cross-fitting."],
  rlm: ["stats", "R", "stat.ethz.ch/R-manual/R-devel/library/stats/html/lm.html", "Estimate group differences with prespecified covariate adjustment."],
  yardstick: ["yardstick", "R", "yardstick.tidymodels.org/reference/index.html", "Evaluate class, probability or numeric predictions."],
  score: ["riskRegression", "R", "search.r-project.org/CRAN/refmans/riskRegression/html/Score.html", "Evaluate predicted risks under censoring and competing events."],
  survScore: ["scikit-survival", "Python", "scikit-survival.readthedocs.io/en/stable/user_guide/evaluating-survival-models.html", "Evaluate survival predictions under right censoring."],
  iml: ["iml", "R", "giuseppec.github.io/iml/reference/index.html", "Investigate feature contributions, importance and prediction curves."],
  grfTime: ["grf", "R", "grf-labs.github.io/grf/reference/causal_survival_forest.html", "Estimate conditional effects on restricted mean survival or survival probability under right censoring."],
  e1071: ["e1071", "R", "search.r-project.org/CRAN/refmans/e1071/html/svm.html", "Train a one-class support vector machine on verified normal examples."],
  poisson: ["parsnip", "R", "parsnip.tidymodels.org/reference/poisson_reg.html", "Specify Poisson regression for event counts."],
  keypoint: ["Torchvision", "Python", "docs.pytorch.org/vision/stable/models/keypoint_rcnn.html", "Adapt Keypoint R-CNN to labelled landmarks in two-dimensional images."],
  mgcv: ["mgcv", "R", "search.r-project.org/CRAN/refmans/mgcv/html/gam.html", "Fit smooth effects of elapsed time using an outcome-appropriate family."],
  trialPy: ["statsmodels", "Python", "www.statsmodels.org/stable/generated/statsmodels.genmod.generalized_linear_model.GLM.html", "Estimate an assigned-group contrast with a suitable outcome model."],
};
const assist = {
  notes: [
    "Extract information from notes",
    "MedGemma 1.5 instruction-tuned model with four billion parameters",
    "Compare structured extraction against a rules baseline on synthetic or approved local text. Score field accuracy, negation, missing information and unsupported claims against independent annotations. Review access terms and language coverage.",
    "huggingface.co/google/medgemma-1.5-4b-it",
  ],
  dna: [
    "Represent deoxyribonucleic acid sequences",
    "Nucleotide Transformer v2",
    "For nucleotide strings, compare representations with a simple sequence baseline on held-out groups. A variant table or gene name alone is not a sequence.",
    "huggingface.co/InstaDeepAI/nucleotide-transformer-v2-500m-multi-species",
  ],
  micro: [
    "Represent microbial communities",
    "MGM2",
    "Consider for compatible community abundance tables with matching taxonomic or sequence information. Check feature coverage and study-level transfer. The earlier microbiome model publication does not validate this newer model.",
    "huggingface.co/LudensZhang/MGM2",
  ],
  cells: [
    "Represent single-cell transcriptomes",
    "Geneformer",
    "For compatible single-cell gene expression data, compare with principal component analysis and simple reference annotations. Separate donors across splits. Do not treat bulk expression as single-cell input.",
    "huggingface.co/ctheodoris/Geneformer",
  ],
};
Object.assign(catalog, {
  nt: ["Nucleotide Transformer v2 · 500M", "Model card", assist.dna[3], assist.dna[2]],
  mgm: ["MGM2 · research candidate", "Model card", assist.micro[3], assist.micro[2]],
  geneformer: ["Geneformer", "Model card", assist.cells[3], assist.cells[2]],
  medgemma: [
    "MedGemma 1.5 · instruction-tuned model with four billion parameters",
    "Model card",
    assist.notes[3],
    assist.notes[2],
  ],
});

// Node reads the same registry that study_guide.py embeds for offline use.
const literature =
  typeof module !== "undefined" && module.exports ? require("./literature.json") : /*PAPER_DATA*/ null;

const refs = literature.papers;
function paper(key) {
  const [label, url] = refs[key];
  return { label, url };
}
function softwareOption(id) {
  const [name, language, path, why] = catalog[id];
  const citation = literature.tools[id];
  return { name, language, url: "https://" + path, why, reading: citation ? { scope: citation[0], ...paper(citation[1]) } : null };
}
// Explain individual choices. Other answers or a profile conflict can block a plan.
function contrast(q, value, state = {}) {
  const id = q.k + "." + value;
  const entry = literature.contrasts[id];
  const [study, text, target] = literature.examples[id] || [];
  if (!entry || !Object.hasOwn(q.choices, value)) return null;
  return {
    id,
    question: q.label,
    answer: q.choices[value],
    scope: entry.scope,
    action: entry.action,
    why: entry.why,
    papers: entry.papers.map(paper),
    example: study && (!target || (state.goal === "predict" && state.target === target)) ? { text, ...paper(study) } : null,
  };
}
function selectedReasons(v) {
  return questions(v).flatMap((q) =>
    (q.k === "inputs" ? v.inputs || [] : selections(v, q.k))
      .map((value) => contrast(q, value, v))
      .filter(Boolean),
  );
}
function decisionReading(v, checklist) {
  const ids = new Set();
  for (const { k } of questions(v)) {
    if (!v[k]) continue;
    ids.add(k);
    const values = k === "inputs" ? v.inputs : selections(v, k);
    for (const value of values) {
      const option = k + "." + value;
      if (Object.hasOwn(literature.rules, option)) ids.add(option);
    }
  }
  for (const [number] of checklist?.actions || []) ids.add("check." + number);
  return [...ids].map((id) => {
    const [topic, reason, keys] = literature.rules[id];
    return { id, topic, reason, papers: keys.map(paper) };
  });
}

function toolList(s,p){
  if(p.hold)return [];
  const ids=[], use=(...values)=>ids.push(...values);
  const t=s.target, mode=s.inputs?.[0];
  switch(s.goal){
    case "evaluate":
      if(s.output==="survival")use(...(s.riskType==="incidence"?["score","rs"]:["survScore","score"]));
      else {
        use("evaluationMetrics","yardstick");
        if(s.output==="risk")use("score");
      }
      break;
    case "predict":
      if(["binary","continuous","class"].includes(t)){
        if(mode==="table" && t!=="class")use("mait");
        use("sk");
        if(t==="continuous"||!["text","multiomics"].includes(mode))use("ranger");
        if(!mode)use("tidy");
      }else if(t==="ordinal"){use("ordinalForest","ordered");if(!mode||mode==="table")use("ord");}
      else if(t==="count"){use("countBoost","poisson");if(!mode||mode==="table")use("sm");}
      else if(s.compete==="yes")use("riskForest","cr");
      else {
        use("surv","rs");
        if(mode==="table")use("mait");
      }
      const classification=["binary","class"].includes(t);
      if(mode==="signal")use("tsf","moment");
      if(mode==="text"){
        use("text","sbert");
        if(classification)use("hf");
      }
      if(mode==="image")use("mon");
      if(mode==="omics"||mode==="multiomics"){
        use(mode==="omics"?"assayData":"assays");
        if(classification||["continuous","count"].includes(t)||(t==="survival"&&s.compete==="no"))use("glmnet");
        if(mode==="multiomics"&&classification)use("diablo");
      }
      if(mode==="multimodal"){
        if(!ids.includes("sk")&&!ids.includes("countBoost"))use("blocks");
        use("pt");
      }
      break;
    case "forecast":
      if(s.kind==="sparse")use("hurdle","pscl");
      else if(s.sampling==="irregular")use("mgcv","sm");
      else {
        use("fable",s.kind==="counts"?"poisson":"ts","chronos","timesfm");
      }
      break;
    case "detect":
      if(s.unit==="shift")use("river","cp");
      else if(s.truth==="normal")use("novelty","e1071");
      else if(s.truth==="both")use("sk","tidy");
      else use("pyod","iso");
      if(["episode","point"].includes(s.unit))use("moment");
      break;
    case "patterns":
      if(descriptive(s))use("seaborn","ggplot");
      else if(s.explore==="map")use("pca","rp");
      else use("cluster","db","rcl");
      break;
    case "effect":
      if(s.endpoint==="time"){
        if(s.estimand==="subgroup")use("grfTime");
        use("rs","rr");
        if(s.design==="observed")use("w");
      }else if(s.estimand==="subgroup")use("grf","econ","causalml");
      else if(s.design==="trial")use("trialPy","rlm");
      else use("dml","w","bal",s.estimand==="treated"?"match":"tmle");
      break;
    case "nlp":
      if(s.textTask==="entities")use("entities","tokenNER");
      else if(s.textTask==="relations")use("pure","contextual");
      else use("context","contextual");
      break;
    case "vision":
      if(s.annotations==="mask")use("mon","nnunet");
      else if(s.annotations==="box")use("tv","mon");
      else use("keypoint","pt");
      break;
    case "explain":
      if(s.focus==="local")use("shap","lime","exp","iml");
      if(s.focus==="importance")use("relianceTool","iml");
      if(s.focus==="curves")use("responseTool","iml");
      if(s.focus==="saliency")use("captum","innsight");
      break;
  }
  return ids.map(id=>{
    const item=softwareOption(id);
    if(id==="moment"&&s.goal==="detect")item.why="Compare reconstruction errors across time windows to identify unusual observations.";
    if(id==="contextual")item.why=s.textTask==="relations"?"Classify the relation between two marked mentions using their context.":"Classify the attribute of a marked mention using its surrounding text.";
    if(id==="mon" && s.goal==="predict")item.why="Prepare medical images and extract features for prediction.";
    if(id==="mon" && s.annotations==="box")item.why="Prepare medical images and train lesion detectors.";
    if(id==="sk" && mode==="multimodal")item.why="Combine separately processed feature blocks with ColumnTransformer and fit a predictor.";
    if(id==="pt" && mode==="multimodal")item.why="Train a separate encoder for each modality and combine their outputs.";
    if(id==="pt" && s.annotations==="point")item.why="Train a model to predict landmark heatmaps.";
    if(id==="sm" && s.goal==="forecast")item.why="Fit regression benchmarks using elapsed time and predictors known at each forecast origin.";
    if(id==="iml")item.why={local:"Estimate Shapley values or fit a local surrogate model with LocalModel.",importance:"Permute individual features or groups of related features with FeatureImp.",curves:"Plot accumulated local effects, partial dependence or individual prediction curves with FeatureEffect."}[s.focus];
    if(id==="sk" && s.goal==="detect")item.why="Train a classifier on verified normal and anomalous examples.";
    if(id==="evaluationMetrics" || id==="yardstick")item.why={
      risk:id==="evaluationMetrics"?"Assess discrimination and plot probability calibration.":"Assess discrimination and overall probability error.",
      class:"Assess multiclass predictions and performance by class.",
      ordinal:"Assess agreement for ordered categories using weighted kappa when appropriate.",
      value:"Summarise errors in continuous predictions.",
      count:id==="evaluationMetrics"?"Assess count errors or Poisson deviance for positive predicted means.":"Summarise differences between observed and predicted counts."
    }[s.output];
    if(id==="score" && s.output==="risk")item.why="Assess binary risk predictions and plot calibration.";
    if(id==="rlm" && s.endpoint==="binary")item.why="Estimate an absolute risk difference using a linear probability model with appropriate uncertainty estimates.";
    if(id==="rs" && s.riskType==="incidence")item.why="Estimate observed cumulative incidence for comparison with predicted risks.";
    return item;
  });
}

const tips = {
  focus:"Choose the model output to explain. For an image location checked against expert annotations, select the localisation objective instead.",
  goal: "Select one objective per plan. For multiple objectives, repeat the guide for each.",
  output:"Use the original output scale. A risk probability differs from a diagnostic classification at a chosen threshold.",
  validation:"Use data that played no part in training, tuning or model selection.",
  riskType:"Use the event definition, competing events and horizon of the original model.",
  target:"Choose the outcome scale. For a single class label, categories must be mutually exclusive.",
  follow: "If follow-up ends before outcome status is known, consider time-to-event prediction when event and censoring times are available.",
  compete: "A competing event prevents the endpoint. Loss to follow-up leaves event status uncertain.",
  inputs:
    "Single-omics covers one molecular layer, such as metagenomics. Multi-omics combines molecular layers. Choose multimodal for different data types, such as clinical variables and omics, even when stored separately. Exclude the outcome.",
  sampling:
    "A regular series can have missing observations.",
  unitSplit:
    "Choose the setting in which the model will be used.",
  series: "Count the separate sequences of target values. Many predictors can still correspond to one series.",
  kind: "Choose the last option only if you will predict event occurrence and positive counts separately.",
  unit: "An unusual observation can warrant review. It cannot establish a diagnosis.",
  truth:
    "Verified examples have been independently reviewed. An unlabelled archive may include missed events or undiagnosed cases.",
  explore:
    "Choose the main aim of the exploration.",
  annotations:
    "Define the annotation protocol for the target region or point. For one label per image, choose outcome prediction.",
  textTask:"For one label per document, choose outcome prediction.",
  design: "If the design is uncertain, first establish who received the treatment or exposure, when and why.",
  estimand:
    "Decide whether the contrast concerns everyone eligible, those treated or subgroups defined before treatment.",
  endpoint:
    "Distinguish a fixed-time outcome from the time until an event.",
};
const intervals = {
  regular: "At regular intervals",
  irregular: "At irregular intervals",
};
function descriptive(s) {
  return s.goal === "patterns" && ["describe", "relations"].includes(s.explore);
}
// Share outcome definitions and evaluation advice across development and validation.
const evaluationTarget={risk:"binary",value:"continuous",class:"class",ordinal:"ordinal",count:"count",survival:"survival"};
const metricSources={
  binary:["performance","external"], class:["multiclassReading","scoring"],
  ordinal:["ordinalReading","scoring"], continuous:["external","accuracy"],
  count:["count","countScores"], survival:["calSurv","timeScores"]
};
function aimQuestions(s,ask){
  if(s.goal==="explain"){
    ask("focus","What do you want to understand about the fitted model?",{
      local:"Which features contributed to one prediction?",
      importance:"Which features does the model rely on for predictive performance?",
      curves:"How do predictions vary with a feature across cases?",
      saliency:"Which image regions contribute to a model score?"
    });
  }else if(s.goal==="evaluate"){
    ask("validation","Which data were kept separate from model development?",{
      external:"An independent sample from another setting or period",held:"An untouched test sample from the development study"
    });
    if(!s.validation)return;
    ask("output","What does the existing model predict?",{
      risk:"Probability of a binary outcome",class:"Three or more unordered categories",ordinal:"Three or more ordered categories",value:"Continuous value",count:"Event count",survival:"Survival or risk by a specified time"
    });
    if(s.output==="survival")ask("riskType","What does the published probability describe?",{survival:"Event-free survival",event:"Risk of the endpoint by that time without competing events",incidence:"Cumulative incidence with competing events"});
  }
}
function questions(s) {
  let q = [];
  function ask(k, label, choices) {
    q.push({ k, label, choices });
  }
  const yes = { yes: "Yes", no: "No" };
  ask("goal", "What is the primary objective of your study?", goals);
  if (!s.goal) return q;
  if (s.goal==="explain" || s.goal==="evaluate"){aimQuestions(s,ask);return q;}
  if (s.goal === "effect") {
    causalQuestions(s, ask);
    return q;
  }
  if (s.goal === "predict") {
    ask(
      "target",
      "What outcome will you predict?",
      Object.fromEntries(Object.entries(targets).map(([k, v]) => [k, v[0]])),
    );
    if (s.target === "binary")
      ask(
        "follow",
        "How is the binary outcome assessed?",
        {
          yes: "At a fixed time with adequate follow-up",
          single: "At a single assessment against a reference standard",
        },
      );
    if (s.target === "survival") ask("compete", "Can another event prevent the event of interest?", yes);
  }
  if (s.goal === "forecast") {
    ask("series", "How many time series are available for development and evaluation?", {
      one: "One time series",
      panel: "Multiple time series",
    });
    ask("sampling", "When are observations recorded?", intervals);
    ask("kind", "What will you forecast for each interval?", {
      real: "Continuous values",
      counts: "Event count",
      sparse: "Whether any event occurs and, if so, the number of events",
    });
  }
  if (s.goal === "detect") {
    ask("unit", "What could be anomalous?", {
      row: "An individual record",
      point: "A single time point",
      episode: "An episode spanning multiple time points",
      shift: "Change in the distribution of observations over time",
    });
    if (s.unit !== "shift")
      ask("truth", "Which data can you use to identify anomalies?", {
        both: "Verified normal and anomalous examples",
        normal: "Verified normal examples only",
        mixed: "Unlabelled observations only",
      });
  }
  if (s.goal === "patterns")
    ask("explore", "What is the primary objective of the exploratory analysis?", {
      describe: "Describe distributions and missing data",
      relations: "Explore relationships without a prespecified contrast",
      groups: "Identify subgroups by similarity between observations",
      map: "Reduce the number of dimensions while preserving structure",
    });
  if (s.goal==="patterns" || (s.goal==="detect" && s.unit==="shift")) return q;
  if (s.goal === "vision")
    ask("annotations", "What should the model locate in each image?", {
      mask: "Regions defined by pixel or voxel masks",
      box: "Objects defined by bounding boxes",
      point: "Landmarks defined by points",
    });
  if (s.goal==="nlp"){
    ask("textTask","What should the model extract from the text?",{
      entities:"Entities and their types",
      relations:"Relationships between entities",
      attributes:"Attributes of individual entities"
    });
    return q;
  }
  // One series permits only within-series temporal evaluation.
  if(s.goal==="forecast" && s.series==="one")return q;
  ask(
    "unitSplit",
    s.goal==="forecast" ? "Which forecasts are the primary evaluation target?" : "What is the primary validation setting?",
    s.goal === "forecast"
        ? {
            later: "Later observations in the same time series",
            repeat: "New independent series",
            site: "New sites",
          }
        : {
            ...(s.goal==="detect" && s.unit!=="row" ? {repeat:"New independent series"} : {
              new: "New cases with one observation each",
              repeat: "New cases with repeated observations",
            }),
            later: "Later observations from the same source",
            site: "A different site",
          },
  );
  if(s.goal==="predict")q.push({k:"inputs",label:"Which data will you use as predictors?",choices:modes,optional:true});
  return q;
}
const baseCase = {
  goal: "predict",
  target: "binary",
  follow: "yes",
  inputs: ["table"],
  unitSplit: "new",

};
const examples = {
  clinic: [
    "Clinic visits · 3,000 simulated adults",
    {
      goal: "predict",
      target: "binary",
      follow: "single",
      inputs: ["table"],
      unitSplit: "new",

    },
  ],
  culture: ["Blood culture positivity", { ...baseCase, follow:"single" }],
  rareReview: [
    "Rare disease chart review",
    {
      goal: "detect",
      unit: "row",
      truth: "mixed",
      unitSplit: "new",

    },
  ],
  repeat: ["Repeat visits", { ...baseCase, unitSplit: "repeat" }],
  attribution:["Explaining an individual risk prediction",{goal:"explain",focus:"local"}],
  extract:["Medication names in discharge notes",{goal:"nlp",textTask:"entities"}],
  validation:["Mortality risk in different hospitals",{goal:"evaluate",output:"risk",validation:"external",}],
  bp: ["Blood pressure", { ...baseCase, target: "continuous" }],
  relapse: [
    "Time to relapse before death",
    { ...baseCase, target: "survival", compete: "yes" },
  ],
  visits: ["Admission counts", { ...baseCase, target: "count" }],
  severity: ["Severity grades", { ...baseCase, target: "ordinal" }],
  phenotype: [
    "Patient subgroups",
    { goal: "patterns", explore: "groups" },
  ],
  notes: [
    "Clinical notes",
    { ...baseCase, inputs: ["text"] },
  ],
  rhythm: [
    "Electrocardiogram classes",
    {
      goal: "predict",
      target: "class",
      inputs: ["signal"],
      unitSplit: "repeat",

    },
  ],
  admissions: [
    "Hospital readmissions · United States, 1999–2008",
    { ...baseCase, target: "class",  unitSplit: "repeat" },
  ],
  flunet: [
    "Weekly influenza detections · Denmark, 2018–2024",
    {
      goal: "forecast", series: "one", sampling: "regular",
      kind: "counts",
      unitSplit: "later",
    },
  ],
  beds: [
    "Daily ward occupancy · 7-day forecast",
    {
      goal: "forecast",
      series: "one",
      sampling: "regular",
      kind: "counts",
      unitSplit: "later",

    },
  ],
  monitor: [
    "Sensor alerts",
    { goal: "detect", unit: "episode", truth: "normal", unitSplit: "repeat",  },
  ],
  scan: [
    "Image segmentation",
    {
      goal: "vision",
      annotations: "mask",
      unitSplit: "site",

    },
  ],
  combined: [
    "Multimodal risk",
    {
      goal: "predict",
      target: "survival",
      compete: "yes",
      inputs: ["multimodal"],
      unitSplit: "site",


    },
  ],
  genetics: [
    "Genomic features",
    { ...baseCase, inputs: ["omics"], unitSplit: "site" },
  ],
  gut: ["Microbial abundance profiles", { ...baseCase, inputs: ["omics"], unitSplit: "site" }],
  cells: [
    "Dimension reduction for single-cell RNA features",
    { goal: "patterns", explore: "map" },
  ],
  effects: [
    "Treatment effects",
    {
      goal: "effect",
      design: "observed",
      estimand: "subgroup",
      endpoint: "binary",
      },
  ],
};
// Define the analysis task separately from its representation in the guide.
function design(s){
  const warnings=[];
  const ready=title=>({title,steps:[],warnings,hold:false});
  switch(s.goal){
    case "predict":
      if(s.target==="survival"){
        if(s.compete==="yes")return ready("Competing-risk assessment");
      }
      return ready(targets[s.target][1]);
    case "evaluate":
      return ready(s.validation==="external"?"External validation":"Internal holdout evaluation");
    case "patterns":
      return ready({groups:"Cluster analysis",map:"Dimension reduction",describe:"Distributions and missing data",relations:"Relationships between variables"}[s.explore]);
    case "explain":
      return ready({local:"Individual feature attribution",importance:"Permutation importance",curves:"Prediction curves",saliency:"Image attribution"}[s.focus]);
    case "forecast":
      return ready(s.sampling==="regular"?"Last-observation forecast":"Define forecast times first");
    case "nlp":
      return ready({entities:"Named entity recognition",relations:"Relation extraction",attributes:"Attribute extraction"}[s.textTask]);
    case "vision":
      return ready({mask:"Semantic segmentation",box:"Object detection",point:"Point localisation"}[s.annotations]);
    case "detect":
      if(s.unit==="shift")return ready("Distribution shift monitoring");
      return ready({normal:"Novelty detection",both:"Supervised anomaly detection",mixed:s.unit==="row"?"Outlier screening":"Unsupervised anomaly detection"}[s.truth]);
    case "effect":
      if(s.endpoint==="time")return ready("Time-specific causal contrasts");
      if(s.estimand==="subgroup")return ready("Heterogeneous treatment effects");
      if(s.design==="trial")return ready("Intention-to-treat comparison");
      return ready(s.estimand==="treated"?"Average effect among treated participants":"Average effect in the eligible population");
  }
}
function plan(s){
  const result=report(s);
  if(!result)return null;
  const {title,steps,warnings,hold}=result;
  return {title,steps,warnings,hold};
}
function selections(s, key) {
  if(key==="unitSplit" && s.goal==="detect" && s.unit==="shift")return ["later"];
  if(key==="unitSplit" && s.goal==="forecast" && s.series==="one")return ["later"];
  return [s[key]].filter(Boolean);
}
function visible(s) {
  const out = {};
  for (const { k, choices } of questions(s)) {
    if (k === "inputs") {
      const a = Object.keys(choices).filter((v) => s.inputs?.includes(v));
      if (a.length) out.inputs = a.length>1 ? ["multimodal"] : a;
    } else if (Object.hasOwn(choices, s[k])) {
      out[k] = s[k];
    }
  }
  return out;
}
const checks = [
  [
    "Dictionary coverage",
    "Map every input column to the dictionary and verify its role before deriving features.",
  ],
  [
    "Observation keys",
    "Check missing or repeated identifiers. Distinguish the identifier for each observation from the one linking related observations.",
  ],
  [
    "Character encoding",
    "Verify that importing the data preserves characters and category labels, including non-English text.",
  ],
  [
    "Duplicates",
    "Resolve duplicate rows or columns and keep copies out of separate training and test partitions.",
  ],
  ["Identifier roles", "Verify case and observation identifiers. Exclude identifiers from predictors and keep related observations together when appropriate."],
  [
    "Outcome roles",
    "Confirm the outcome role and exclude outcomes from predictors. Column order alone does not affect algorithm choice.",
  ],
  [
    "Numeric formatting",
    "Check decimal marks, grouping characters and import rules before converting measurements.",
  ],
  [
    "Missing-value codes",
    "Investigate missing markers by variable. Distinguish missing predictors from missing outcomes. If imputing predictors, learn the imputation within training folds.",
  ],
  [
    "Entirely missing records or variables",
    "Confirm whether an empty field or record reflects a failed import. Do not invent values for a wholly absent measurement.",
  ],
  [
    "Definitions and units",
    "Reconcile the variable definitions and units across sites before combining observations or scaling inputs.",
  ],
  [
    "Numeric ranges",
    "Check whether bounds are missing or values fall outside them. Verify units and limits against the source.",
  ],
  [
    "Category dictionary",
    "Resolve unlisted labels. Plan for unseen levels at validation and fit encoders on training data.",
  ],
  [
    "Rare categories",
    "Check the threshold in the report (default 5%). Inspect counts by outcome within training folds and preserve meaningful rare subgroups. The cutoff alone cannot justify pooling.",
  ],
  [
    "Correlated continuous variables",
    "Inspect flagged pairs (absolute Pearson correlation above 0.999) and any rank deficiency among continuous predictors. Check for duplicate or derived measurements. Lower pairwise correlations cannot rule out multicollinearity.",
  ],
  [
    "Extreme values",
    "The three-IQR outer fences identify observations for review. Check units and source records before exclusion. Rare true measurements can be clinically important.",
  ],
  ["Dates and times", "Verify time zones, event order and availability at the analysis cutoff."],
  ["Decimal notation", "Declare decimal and grouping separators per field. Resolve ambiguous numbers at source before interpreting dependent checks."],
  [
    "Language",
    "Confirm whether the study requires translation. A non-Latin script or a language other than English can be valid. Preserve the source text where permitted.",
  ],
  ["Terminology", "Document coding systems, mappings and versions."],
  [
    "Units and category labels",
    "Compare unit suffixes and linked unit columns with the dictionary. Compare label capitalisation with the dictionary and across records.",
  ],
  ["Numeric values and date order", "Verify finite values and chronological order against the source."],
  [
    "Reasons for missing values",
    "Distinguish not requested, not available and not applicable. Check whether the observation process changes by site.",
  ],
  [
    "Predictor relevance and timing",
    "Exclude variables unrelated to the research question. For prediction, confirm availability at the intended prediction time.",
  ],
  [
    "Sensitive information",
    "Review identifiers, free text and permissions before any external processing. A checklist cannot certify de-identification.",
  ],
];
const presets = {
  repeated: "PFPFPFPPPPPPPPPUUUUUUUUU",
  starter: "PPPPPPPFPFPFPPPUUUUUUUUU",
  reviewed: "PPPPPPPPPPPPPPPUUUUUUUUU",
};
function checklist(code, s) {
  if (!/^[PFUN]{15}[PFURN]{9}$/.test(code)) return null;
  const result = { passed: 0, failed: [], unknown: [], review: [], na: [], actions: [] };
  for (let i = 0; i < 24; i++) {
    const n = i + 1,
      c = code[i];
    if (c === "P") {
      result.passed++;
      continue;
    }
    if (c === "N") {
      result.na.push(n);
      continue;
    }
    (c === "F" ? result.failed : c === "R" ? result.review : result.unknown).push(n);
    if (
      c === "U" &&
      ![24, 23, 22].includes(n) &&
      !(s.goal === "detect" && [13, 15].includes(n)) &&
      !(
        n === 16 &&
        (s.goal === "forecast" ||
          s.target === "survival" ||
          selections(s, "unitSplit").includes("later") ||
          s.goal === "effect")
      )
    )
      continue;
    let [label, body] = checks[i];
    if (n === 13 && s.goal === "detect")
      body = "Retain rare categories during review. Pooling them may hide the events of interest.";
    if (n === 15 && s.goal === "detect")
      body =
        "These extremes may be the events you want to detect. Keep them for adjudication and separate sensor artefacts from genuine events.";
    if (n === 2 && s.goal === "forecast")
      body = "Verify the series identifier and timestamp together. Repeated series identifiers can be expected when observations span multiple time points.";
    if (n === 16 && s.goal === "forecast")
      body += " Construct lags using only information available at each forecast origin.";
    if (n === 14 && s.goal === "effect")
      body =
        "Do not drop a confounder solely because of correlation. Check the causal graph and the stability of the estimator.";
    if (n === 8 && s.goal === "effect")
      body += " Review missingness assumptions for both treatment and outcome before causal estimation.";
    result.actions.push([
      n,
      label,
      c === "U" ? "Unreviewed" : c === "R" ? "Incomplete" : "Flagged",
      body,
    ]);
  }
  return result;
}
function validateProfile(p) {
  if (!p || typeof p !== "object") return null;
  const fields =
    "rows predictors outcomes numeric categorical dates missingCells mostMissing uniqueIDs missingIDs repeatedIDs minRows medianRows maxRows missingOutcomes classes smallestClass largestClass numericOutcome numericLevels negativeLevels invalidNumeric countCompatible declaredCount caseConflicts seriesPoints unusableDates spanDays timeTies gaps minHours medianHours maxHours eventRows censoredRows unknownEvents".split(
      " ",
    );
  const z = {};
  for (const [k, v] of Object.entries(p)) {
    if (!fields.includes(k) && !/^class([1-9]|[12][0-9]|30)$/.test(k)) continue;
    if (!Number.isFinite(v) || v < 0 || v > Number.MAX_SAFE_INTEGER) return null;
    if (
      !["medianRows", "spanDays", "minHours", "medianHours", "maxHours"].includes(k) &&
      !Number.isInteger(v)
    )
      return null;
    z[k] = v;
  }
  const n = z.rows;
  if (
    !n ||
    z.numeric + z.categorical + z.dates !== z.predictors ||
    !(z.missingCells <= n * z.predictors) ||
    !(z.mostMissing <= n) ||
    z.missingOutcomes > n ||
    z.uniqueIDs + z.missingIDs > n ||
    z.repeatedIDs > z.uniqueIDs
  )
    return null;
  if (
    "classes" in z &&
    z.classes <= 30 &&
    Array.from({ length: z.classes }, (_, i) => z["class" + (i + 1)]).reduce((a, b) => a + b, 0) !==
      n - z.missingOutcomes
  )
    return null;
  for (const key of ["numericOutcome","declaredCount","caseConflicts","countCompatible"])
    if (key in z && ![0,1].includes(z[key])) return null;
  if (z.negativeLevels>z.numericLevels || z.numericLevels>n-z.missingOutcomes || z.invalidNumeric>n-z.missingOutcomes ||
      z.numericLevels+z.invalidNumeric>n-z.missingOutcomes || z.seriesPoints>n ||
      (z.numericOutcome && "classes" in z)) return null;
  if ("eventRows" in z && z.eventRows + z.censoredRows + z.unknownEvents !== n) return null;
  return z;
}
function observations(z) {
  if (!z) return [];
  const lines = [
    z.rows +
      " rows · " +
      z.predictors +
      " matched predictors (" +
      z.numeric +
      " continuous, " +
      z.categorical +
      " categorical, " +
      z.dates +
      " date/time) · " +
      z.outcomes +
      " outcome columns",
  ];
  if ("uniqueIDs" in z)
    lines.push(
      z.uniqueIDs +
        " distinct identifiers · " +
        z.repeatedIDs +
        " repeated identifiers · " +
        z.missingIDs +
        " rows without an identifier" +
        (z.uniqueIDs
          ? " · rows per identifier " + z.minRows + "–" + z.maxRows + " (median " + z.medianRows + ")"
          : ""),
    );
  const pct = (n, d) => (d ? ((100 * n) / d).toFixed(1) + "%" : "not estimable");
  if (z.predictors)
    lines.push(
      z.missingCells +
        " missing predictor cells (" +
        pct(z.missingCells, z.rows * z.predictors) +
        ") · highest missingness in one predictor " +
        pct(z.mostMissing, z.rows),
    );
  if (z.classes === 2 && z.smallestClass !== undefined && z.missingOutcomes !== undefined)
    lines.push(
      "The smaller class accounts for " +
        pct(z.smallestClass, z.rows - z.missingOutcomes) +
        " of labelled rows. Confirm which class defines the event.",
    );
  if ("missingOutcomes" in z)
    lines.push(z.missingOutcomes + " missing outcomes (" + pct(z.missingOutcomes, z.rows) + ")");
  if (z.classes)
    lines.push(
      z.classes +
        " observed classes · " +
        (z.classes > 30
          ? "smallest " + z.smallestClass + ", largest " + z.largestClass
          : "counts " + Array.from({ length: z.classes }, (_, j) => z["class" + (j + 1)]).join(", ")),
    );
  if ("unusableDates" in z)
    lines.push(
      ("spanDays" in z ? z.spanDays + " days covered · " : "") +
        z.unusableDates +
        " unusable timestamps" +
        ("timeTies" in z ? " · " + z.timeTies + " tied times for the same identifier" : ""),
    );
  if (z.gaps)
    lines.push(
      z.gaps +
        " positive intervals within identifiers · " +
        z.minHours +
        "–" +
        z.maxHours +
        " hours (median " +
        z.medianHours +
        ")",
    );
  if ("eventRows" in z)
    lines.push(
      z.eventRows +
        " event rows · " +
        z.censoredRows +
        " censored rows · " +
        z.unknownEvents +
        " missing or invalid event codes",
    );
  return lines;
}
// Only report observed findings. Check 8 concerns coding, while the
// optional profile separately counts missing values among predictors.
function implications(s, z, c) {
  if (!c) return [];
  const lines = [];
  const failed = (n) => c.failed.includes(n);
  const split = selections(s, "unitSplit");
  const count = (n, term) => n + " " + term + (n === 1 ? "" : "s");
  const heading = (ids, text) => {
    const flags = ids.filter(failed);
    return flags.length ? (flags.length === 1 ? "Check " : "Checks ") + flags.join(", ") + " · " + text : text;
  };

  if (z?.repeatedIDs) {
    const title = count(z.repeatedIDs, "repeated identifier");
    lines.push([heading([2], title), ""]);
  }
  if (z?.missingIDs) lines.push([count(z.missingIDs,"missing identifier"), "Resolve missing identifiers before grouping records."]);

  if (z?.missingCells) {
    const name = count(z.missingCells, "missing predictor value");
    lines.push([heading([8], name), ""]);
  } else if (failed(8)) {
    lines.push(["Check 8 · Missing-value codes", "Check that missing values are coded consistently."]);
  }
  if (failed(22)) lines.push(["Check 22 · Undocumented missingness reasons", ""]);
  if (z?.missingOutcomes && z.missingOutcomes < z.rows && ["predict","effect"].includes(s.goal))
    lines.push([count(z.missingOutcomes, "missing outcome"), "Determine which records have an observed outcome."]);

  if (failed(10) || failed(11) || failed(12)) {
    const fields = [failed(10) && "variable definitions or units", failed(11) && "numeric ranges", failed(12) && "category codes"].filter(Boolean);
    const list = fields.length > 1 ? fields.slice(0, -1).join(", ") + " and " + fields.at(-1) : fields[0];
    lines.push([heading([10, 11, 12], "Data dictionary"), "Review " + list + "."]);
  }
  if (s.goal === "forecast" || split.includes("later") || s.target === "survival" || s.endpoint === "time") {
    if (failed(16) || z?.unusableDates)
      lines.push([heading([16], "Dates and times"), "Verify dates used to order observations or calculate follow-up."]);
    if (s.goal === "forecast" && s.sampling === "regular" && z?.gaps && z.maxHours !== z.minHours)
      lines.push(["Unequal recorded intervals", "If these times define the series, check for missing intervals or use the irregular observation option before fitting a regular-grid model."]);
  }
  if (failed(24)) lines.push(["Check 24 · Sensitive information", "Resolve access restrictions before sharing data."]);
  return lines;
}

// The displayed sources come from the same answer records as the footnotes.
function evidenceFor(v, p) {
  const groups = [], seen = new Set();
  function add(topic, ids) {
    const keys = [...new Set(ids)].filter((id) => !seen.has(id));
    for (const id of keys) {
      if (!Object.hasOwn(refs, id)) throw Error("Unknown citation " + id);
      seen.add(id);
    }
    if (keys.length) groups.push({ topic, keys });
  }
  add("References", p.answerReasons.flatMap((a) => [
    ...literature.contrasts[a.id].papers,
    ...(a.example ? [literature.examples[a.id][0]] : []),
  ]));
  if (v.goal === "effect" && ["observed", "long"].includes(v.design)) add("Reporting", ["targetReport"]);
  add("Analysis options",[...(p.methodKeys||[]),...p.options.flatMap(row=>row.keys)]);
  if (p.profile?.repeatedIDs) add("Repeated measurements", ["identity"]);
  if (p.profile || p.checklist) add("Data quality", ["dataQuality"]);
  return groups;
}
// Only the investigator can confirm the endpoint and intended population.
// These shortcuts set a goal and target, never verification or validation answers.
function possibleTargets(z) {
  if (!z || z.outcomes !== 1 || z.rows === z.missingOutcomes) return [];
  const choices = [];
  if ("eventRows" in z)
    return z.eventRows>0 && !z.unknownEvents && !z.missingOutcomes && z.negativeLevels===0 && !z.declaredCount && z.numericOutcome && z.numericLevels>1 && !z.invalidNumeric ? ["survival"] : [];
  if (z.caseConflicts) return [];
  if (z.classes === 2) choices.push("binary");
  if (z.classes > 2) choices.push("class", "ordinal");
  if (z.numericOutcome && z.numericLevels>1 && z.invalidNumeric===0) {
    if (z.declaredCount && z.countCompatible) choices.push("count");
    else if (!z.declaredCount) choices.push("continuous");
  }
  return choices;
}

// These are candidate routes, not evidence that a study is feasible.
// A checklist total or a repeated identifier alone cannot identify a task.
function profileRoutes(profile) {
  const z = validateProfile(profile);
  const routes = {};
  if (!z) return routes;
  const inputs = z.predictors > 0 && z.missingCells < z.rows * z.predictors;
  const observed = z.outcomes === 1 && z.missingOutcomes < z.rows;
  if (inputs || observed || z.missingCells > 0) routes.patterns = ["describe"];
  if (inputs && observed && z.rows - z.missingOutcomes > 1 &&
      !(z.classes && z.smallestClass === 1) &&
      !(z.uniqueIDs === 1 && z.missingIDs === 0)) {
    const targets = possibleTargets(z);
    if (targets.length) routes.predict = targets;
  }
  // Intervals are calculated from an explicitly specified time field.
  // Neither the number of series nor the forecast horizon follows from IDs.
  if (z.seriesPoints >= 3 && z.spanDays > 0 && !z.unusableDates && !z.timeTies && !z.missingIDs && (z.numeric > 0 || (observed && z.numericOutcome)))
    routes.forecast = z.uniqueIDs === 1 && z.numeric + Number(!!z.numericOutcome) === 1 ? ["one"] : [];
  return routes;
}

// The guide, Markdown and JSON share these recommendations.
// Only show models with a matching task. Links belong to the analysis, separate from software.
function pretrainedOption(s){
  const mode=s.inputs?.[0], classify=["binary","class"].includes(s.target);
  const links={
    TabPFN:"huggingface.co/Prior-Labs/TabPFN-v2-"+(classify?"clf":"reg"), TabICLv2:"huggingface.co/jingang/TabICL",
    MedGemma:assist.notes[3], BioBERT:"huggingface.co/dmis-lab/biobert-base-cased-v1.2", MedSAM:"huggingface.co/wanglab/medsam-vit-base",
    MedSigLIP:"huggingface.co/google/medsiglip-448",
    "wav2vec 2.0":"huggingface.co/facebook/wav2vec2-base",
    MedFuse:"github.com/nyuad-cai/MedFuse", MCAT:"github.com/mahmoodlab/MCAT",
    "Chronos-2":"huggingface.co/amazon/chronos-2", "TimesFM 2.5":"huggingface.co/google/timesfm-2.5-200m-pytorch",
    MOMENT:"huggingface.co/AutonLab/MOMENT-1-large",
    Geneformer:assist.cells[3], "Nucleotide Transformer":assist.dna[3],
    "Bio+ClinicalBERT":"huggingface.co/emilyalsentzer/Bio_ClinicalBERT"
  };
  function choice(name,text,...keys){
    const models=Object.entries(links).filter(([label])=>text.includes(label)).map(([label,url])=>({label,url:"https://"+url}));
    return {name,text,keys,models};
  }
  if(s.goal==="predict"){
    if(mode==="table" && (classify||s.target==="continuous"))
      return choice("Tabular foundation models","Compare TabPFN or TabICLv2 with the baseline models on the same splits. "+(classify?"Check the model’s dataset size and class limits.":"Check the model’s dataset size limits.")+" Use only training cases as labelled examples.","tabpfn","tabicl");
    if(mode==="text" && classify)
      return choice("Pretrained language models","Consider fine-tuning Bio+ClinicalBERT for English clinical notes. For a generative alternative, test MedGemma with predefined labels and record invalid responses.","textPaper","medgemmaReport");
    if(mode==="signal")
      return choice("Pretrained time-series encoder","For regularly sampled signals, compare MOMENT embeddings with summary features from the same observation windows.","momentStudy");
    if(mode==="image")
      return choice("Pretrained image encoder","For supported two-dimensional images, compare MedSigLIP embeddings with features from a conventional image encoder.","medgemmaReport");
    if(mode==="multimodal"){
      const examples=["For speech recordings, combine wav2vec 2.0 features with clinical variables."];
      const papers=["wav2vec"];
      if(classify){
        examples.push("For paired images and text, consider MedSigLIP embeddings or classification with MedGemma.");
        papers.push("medgemmaReport");
      }
      if(s.target==="binary"){
        examples.push("MedFuse combines clinical time series with chest radiographs.");
        papers.push("medFuse");
      }
      if(s.target==="survival" && s.compete==="no"){
        examples.push("For survival prediction from whole-slide images and genomic features, consider MCAT.");
        papers.push("mcat");
      }
      return choice("Multimodal examples",examples.join(" "),...papers);
    }
    if(mode==="omics"||mode==="multiomics")
      return choice("Pretrained molecular representations","Consider Nucleotide Transformer embeddings for DNA sequences or Geneformer embeddings for human single-cell gene expression. Neither applies to a generic abundance table.","ntpaper","genePaper");
  }
  if(s.goal==="forecast"&&s.sampling==="regular"&&["real","counts"].includes(s.kind)){
    const count=s.kind==="counts";
    return choice("Time-series foundation models",
      "Compare Chronos-2 or TimesFM 2.5 with the benchmarks at the same forecast origins and horizons. "+
      (count?"Check that forecasts are non-negative. If count probabilities are needed, use a model that assigns probabilities to whole counts.":"Check that the chosen model supports the forecast horizon."),
      "chronosTwo","timesPaper",...(count?["count","countBenchmark"]:[]));
  }
  if(s.goal==="detect"&&["point","episode"].includes(s.unit))
    return choice("Pretrained time-series model","For regularly sampled series, consider reconstruction error from MOMENT as an anomaly score. For real-time alerts, use only data available at the alert time.","momentStudy");
  if(s.goal==="vision"&&s.annotations==="mask")
    return choice("Prompted segmentation","Consider MedSAM if bounding boxes will be available in practice. Test with realistic prompts independent of the reference masks.","segmentPaper");
  if(s.goal==="nlp"){
    const task={entities:"entity spans and types",relations:"relations between marked mentions",attributes:"attributes of marked mentions"}[s.textTask];
    return choice("Pretrained language models",(s.textTask==="attributes"?"":"Consider fine-tuning BioBERT for biomedical text. ")+"For generative extraction, prompt MedGemma for "+task+". Check for omissions and unsupported outputs.",...(s.textTask==="attributes"?[]:["bioEncoder"]),"extractLLM","medgemmaReport");
  }
}
function analysisOptions(p){
  if(p.hold)return [];
  const s=p.decisions, rows=[], z=p.profile, mode=s.inputs?.[0];
  const add=(name,text,...keys)=>rows.push({name,text,keys:[...new Set(keys)]});
  const main=(text,...keys)=>add(p.title,text,...p.methodKeys,...keys);
  const split={
    new:"Use a separate test sample with one observation per independent case.",
    repeat:"Keep all observations from each independent case together when splitting the data.",
    later:"Train on earlier observations and test on later ones. Exclude future information.",
    site:"Hold out entire sites and check for overlap between training and test samples."
  };
  function validation(){
    const repeat=s.unitSplit==="repeat" && (p.checklist?.failed.includes(2)||p.checklist?.unknown.includes(2)) && z?.repeatedIDs;
    const instruction=s.goal==="detect"&&s.unit!=="row"&&s.unitSplit==="repeat"
      ?"Reserve complete series for testing and keep related series together."
      :split[s.unitSplit];
    add("Validation design",instruction+((mode==="signal"||s.goal==="detect"&&s.unit!=="row")&&s.unitSplit==="later"?" Keep overlapping windows on the same side of the time split.":"")+(repeat?" Verify that repeated identifiers represent distinct observations (DAIMS check 2).":""),"split","identity");
  }
  if(s.goal==="evaluate"){
    const detail={
      risk:"Assess discrimination and calibration of predicted probabilities. Account for outcome-dependent sampling when assessing calibration.",
      class:"Assess predictions across classes and examine class-specific errors.",
      ordinal:"Consider the distance between predicted and observed categories.",
      value:"Assess prediction errors on the measurement scale.",
      count:"Compare predicted and observed counts over equivalent exposure periods.",
      survival:{survival:"Compare predicted and observed event-free survival at the same horizon, accounting for censoring.",event:"Assess event risk at the specified horizon, accounting for censoring.",incidence:"Assess cumulative incidence at the specified horizon, accounting for competing events and censoring."}[s.riskType]
    }[s.output];
    const sample=s.validation==="external"
      ?"Use independent data from the intended setting or period."
      :"Use the test sample reserved before model fitting and selection.";
    main(sample+" Apply the original preprocessing and model without refitting. "+detail,...metricSources[evaluationTarget[s.output]],...(s.riskType==="incidence"?["competingValidation"]:[]),...(s.output==="risk"?["weighted"]:[]));
  }else if(s.goal==="predict"){
    const methods={
      binary:["Compare logistic regression with random forests or gradient boosting.","tidy"],
      class:["Compare multinomial logistic regression with multiclass forests or gradient boosting.","multiclassReading"],
      continuous:["Compare linear regression with random forests or gradient boosting.","tidy"],
      count:["Compare Poisson regression with gradient boosting using Poisson loss. Define the counting window and account for exposure.","poissonBoost"],
      ordinal:["Compare ordinal logistic regression with an ordinal forest.","ordinalForest"],
      survival:s.compete==="yes"?["Consider Fine–Gray regression or a competing risks forest for cumulative incidence.","riskForest"]:["Compare Cox regression with a random survival forest, accounting for censoring.","survivalForest"]
    };
    const [method,source]=methods[s.target];
    const input={
      table:"Encode categorical predictors and fit any scaling or imputation within training folds.",
      signal:"Estimate trends or variability in time windows preceding prediction. Use spectral features only when sampling supports them.",
      text:"Compare TF–IDF with sentence embeddings from text available at prediction time. For English text, consider a Sentence-BERT model and check its suitability for clinical language.",
      image:"Use features from a convolutional image encoder such as DenseNet trained independently of the test set.",
      omics:"Check batch effects and select features within training folds. Consider regularisation when features outnumber samples.",
      multiomics:"Align samples across layers. Compare models using individual layers with a model combining separately normalised features."+(["binary","class"].includes(s.target)?" For matched samples, consider DIABLO for joint classification.":""),
      multimodal:"Link records by case and time. Process each modality separately. Compare feature fusion or combined predictions with each modality alone. Test a fallback model if a source may be missing."
    };
    const missing=mode==="table" && p.checklist && z?.missingCells>0;
    const prep=mode?" "+input[mode]:"";
    const note=missing?" Review missing predictor values"+(p.checklist.failed.includes(8)?" (DAIMS check 8)":(p.checklist.failed.includes(22)||p.checklist.unknown.includes(22))?" and their reasons (DAIMS check 22)":"")+" before imputation.":"";
    add("Candidate models",method+prep+note,...p.methodKeys,source,...(mode?literature.contrasts["inputs."+mode].papers:[]),...(mode==="signal"?["visits"]:[]),...(mode==="multiomics"&&["binary","class"].includes(s.target)?["diabloStudy"]:[]));
    validation();
    if(s.target==="binary"){
      const row=rows[rows.length-1];
      row.text+=" "+(s.follow==="single"?"Use an independent reference standard at assessment.":"Verify outcome status at the specified follow-up time.");
      row.keys.push(s.follow==="single"?"spectrum":"censor");
      row.text+=" If selection depended on the outcome, account for sampling before interpreting absolute probabilities.";
      row.keys.push("sampleRisk");
    }
  }else if(s.goal==="forecast"){
    const regular=s.sampling==="regular", count=s.kind!=="real";
    const method={real:regular?"Consider exponential smoothing or boosted trees with lagged features.":"Consider smooth regression on elapsed time and available past observations.",counts:"Consider Poisson regression with exposure adjustment where needed.",sparse:"Consider separate models for event occurrence and positive counts."}[s.kind];
    add("Forecasting models",(regular?"Use the last observation as a benchmark. If cycles recur, include a seasonal naïve forecast. ":"Define forecast times and distinguish observation gaps from zero values. ")+method,...p.methodKeys,count?"count":"series","rolling");
    const target=s.series==="one"?"Test on later observations of the same series.":{later:"Test on later observations within each series.",repeat:"Reserve complete series for testing and keep related series together.",site:"Hold out all series from the test sites."}[s.unitSplit];
    const linked=p.checklist?.failed.includes(2)&&z?.repeatedIDs;
    add("Validation design",target+" Preserve time order at each forecast origin."+(linked?" Check timestamps within repeated identifiers (DAIMS check 2).":""),"rolling","split");
  }else if(s.goal==="patterns"){
    if(s.explore==="groups")main("Consider k-means or hierarchical clustering for numeric features, medoids with Gower dissimilarity for mixed features, or density-based clustering for irregular groups. Check stability across resamples.","clusterStability");
    if(s.explore==="map")main("Consider principal component analysis or nonlinear embeddings. Check whether the structure persists across samples. Visual separation alone cannot establish subgroups.","pcaReview","umap");
    if(s.explore==="describe")main("Summarise feature distributions and missingness for the intended unit of analysis, accounting for repeated measurements.","exploration");
    if(s.explore==="relations")main("Explore relationships using plots and association measures suited to the variables. Avoid causal interpretations.","exploration");
  }else if(s.goal==="detect"){
    if(s.unit==="shift")main("Compare a fixed reference period with later data in chronological order. Consider adaptive monitoring for mean shifts or retrospective change-point detection.","shiftReview");
    else {
      const method={both:"Consider a classifier trained on verified normal and anomalous examples.",normal:"Consider a one-class support vector machine trained on verified normal examples.",mixed:"Consider isolation forests for unlabelled observations. Verify flagged cases independently."}[s.truth];
      main(method+" "+{row:"Use comparable features across records.",point:"Derive features using only observations available at the time of detection.",episode:"Define episode boundaries and evaluate alerts against verified episodes."}[s.unit],s.unit==="row"?"anomaly":"episodes");
      validation();
    }
  }else if(s.goal==="nlp"){
    main({
      entities:"Train a named entity recognition model on labelled text spans. Evaluate both the boundaries and the type of each entity.",
      relations:"Classify pairs of entity mentions using their context. Include pairs with no relation and preserve direction when it matters.",
      attributes:"Use context rules or a classifier to assign attributes to each entity mention. Distinguish an unspecified attribute from a negative one."
    }[s.textTask]);
    add("Validation design","Keep related documents in the same partition. "+{
      entities:"Compare predicted spans with independently annotated text.",
      relations:"If the model also identifies entities, evaluate the complete extraction process.",
      attributes:"Check that each predicted attribute is assigned to the correct mention."
    }[s.textTask],"split",...p.methodKeys);
  }else if(s.goal==="vision"){
      main({mask:"Consider U-Net or nnU-Net with reviewed annotations for each mask.",box:"Consider a detector such as Faster R-CNN trained on reviewed bounding boxes.",point:"Consider landmark heatmap regression or Keypoint R-CNN with reviewed point annotations."}[s.annotations],"claim");
      validation();
  }else if(s.goal==="effect"){
    const trial=s.design==="trial",het=s.estimand==="subgroup",att=s.estimand==="treated";
    const target=het?"conditional effects by baseline characteristics":att?"the average effect among treated participants":trial?"the average effect of assignment":"the average effect in the eligible population";
    const method=s.endpoint==="time"?(het?"Consider causal survival forests for right-censored outcomes.":"Compare standardised survival or restricted mean survival at a common horizon, accounting for censoring."):het?"Consider causal forests or doubly robust learners.":trial?"Compare assigned groups with prespecified baseline adjustment.":"Consider cross-fitted doubly robust estimation.";
    main("Estimate "+target+". "+method+(s.endpoint==="binary"?" Define the risk contrast at a fixed horizon.":s.endpoint==="value"?" Express differences on the outcome scale.":""),het?"benefit":"causalML");
    add("Study design",trial?"Define time zero and preserve randomised assignment and any clustering.":"Align eligibility and treatment at time zero. Justify confounder adjustment and check treatment overlap before estimation.",...(trial?["causalTrial","clusterTrial"]:["targetPaper","positive"]));
  }else if(s.goal==="explain"){
    main({local:"SHAP estimates feature contributions relative to a reference distribution on a specified output scale. LIME fits a simpler model near the case. Check how closely it reproduces predictions there.",importance:"Measure the change in performance after permuting a feature in held-out data. If correlated features mask individual importance, permute them together to assess joint reliance.",curves:"Compare partial dependence with individual conditional expectation curves to see how responses vary across cases. For correlated predictors, consider accumulated local effects to reduce extrapolation.",saliency:"Integrated gradients attribute a score to pixels relative to a baseline image. For convolutional networks, Grad-CAM highlights regions associated with the selected score. Check whether the map changes when model weights are randomised."}[s.focus]+" These explanations describe model behaviour and do not establish causation.","interpret");
  }
  const extra=pretrainedOption(s);
  if(extra)rows.splice(1,0,extra);
  if(mode==="text" && s.goal==="predict")rows[0].models=[{label:"Sentence-BERT",url:"https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2"}];
  return rows;
}

// A design hold permits preparation. It never authorises fitting or evaluation.
function provisionalPlan(p) {
  const s=p.decisions;
  p.stage="provisional";
  const add=(name,text,...keys)=>p.options.push({name,text,keys});
  const tool=(id,why)=>p.tools.push({...softwareOption(id),why,stage:"preparation"});
  if(s.goal==="evaluate" && p.title==="Reconcile the study design and dataset"){
    const categorical=["risk","class","ordinal"].includes(s.output);
    add("Reference data",categorical?"Tabulate observed and missing outcomes by source. Compare the recorded labels with the model’s original categories.":"Compare the recorded outcome, units and follow-up with the original model specification.","external");
    add("Evaluation","After resolving the discrepancy, apply the unchanged model to independent records. Report only measures supported by the observed outcomes.","external","performance");
    tool("ggplot",categorical?"Plot the number of records in each outcome category by source.":"Visualise outcome completeness across sources.");
    return;
  }
  add("Data review","Compare the selected study units and variables with the linked checklist and source records.","dataQuality");
  add("Next step","Correct the mapping or revise the study design. Rerun the checklist if the data change.","dataQuality");
  tool("ggplot","Visualise record counts and missingness by source or study unit.");
}

function report(s, code = "", profile = null) {
  let v = visible(s);
  v = visible(v);
  const q = questions(v);
  if (q.some((o) => !o.optional && !v[o.k])) return null;
  const p = design(v);
  const z = validateProfile(profile);
  if (!p.hold && z) {
    const issues = [];
    if (selections(v, "unitSplit").includes("new") && z.repeatedIDs > 0) {
      issues.push(
        "You selected one row per case, but identifiers repeat. Check for duplicates or confirm that these are distinct observations.",
      );
    }
    if(v.goal==="evaluate" && (z.missingOutcomes===z.rows && z.outcomes===1))
      issues.push("The linked outcome is entirely missing. Verify the reference outcomes or disconnect the workbook if evaluation labels are stored separately.");
    if(v.goal==="evaluate" && z.outcomes!==1)
      issues.push("Identify the reference outcome for this model or disconnect the workbook if the evaluation data are stored separately.");
    if(v.goal==="evaluate" && z.outcomes===1 && z.missingOutcomes<z.rows){
      if(z.caseConflicts)issues.push("Check whether differences in letter case represent distinct outcome categories.");
      if(v.output==="risk" && "classes" in z && z.classes!==2)
        issues.push(z.classes===1?"Only one outcome class is observed. AUROC cannot be estimated. Check coding and obtain evaluation data with both classes before assessing discrimination.":"The model predicts a binary outcome. Verify how the observed categories map to the two target classes.");
      if(["class","ordinal"].includes(v.output) && z.classes<3)
        issues.push("Fewer than three outcome categories are observed. Check the original category definitions and identify which classes cannot be evaluated.");
      if(z.invalidNumeric>0)issues.push("Verify nonnumeric or nonfinite outcome values before evaluating the model.");
      if(["class","ordinal","risk"].includes(v.output)&&z.numericOutcome)
        issues.push("The dictionary indicates a numeric outcome. Verify the original category definitions and coding.");
      if(v.output==="count" && ("classes" in z || z.countCompatible===0))
        issues.push("Verify that the observed outcomes are nonnegative integer counts and that exposure units match the original model.");
      if(v.output==="value" && ("classes" in z || z.declaredCount))
        issues.push("Confirm the continuous outcome scale against the original model and linked dictionary.");
      if(v.output==="survival" && ("classes" in z || z.negativeLevels>0 || z.unknownEvents || z.missingOutcomes))
        issues.push("Verify follow-up times and event codes before assessing time-specific predictions.");
    }
    if(v.goal==="predict") {
      const categorical=["binary","class","ordinal"].includes(v.target);
      const numeric=["continuous","count"].includes(v.target);
      if (v.inputs?.includes("table") && (z.predictors===0 || z.missingCells===z.rows*z.predictors))
        issues.push("The linked table has no observed predictors. Verify the input roles or remove the table from this plan.");
      if (z.outcomes!==1)
        issues.push("Identify one outcome for this plan or disconnect the report if the outcome is stored separately.");
      if (z.caseConflicts) issues.push("Outcome labels differ only by case. Verify category coding before selecting a model.");
      if ((categorical && z.numericOutcome) || (numeric && "classes" in z))
        issues.push("The outcome type conflicts with the linked dictionary. Verify the outcome or update its coding.");
      if (z.numericOutcome && (z.numericLevels<2 || z.invalidNumeric>0))
        issues.push("Verify that the outcome contains distinct finite numeric values.");
      if (v.target==="count" && z.countCompatible!==1)
        issues.push("Count regression requires verified nonnegative integer counts. Check the outcome and regenerate the profile.");
      if (v.target==="continuous" && z.declaredCount)
        issues.push("The dictionary specifies counts. Confirm the outcome scale before modelling.");
      if (v.target==="survival" && (z.negativeLevels>0 || z.declaredCount || z.missingOutcomes || z.unknownEvents))
        issues.push("Verify nonnegative follow-up durations and a known event or censoring status for each included observation.");
      if (v.target==="survival" && z.outcomes===1 && "classes" in z)
        issues.push("An event label alone is insufficient. Supply follow-up times and an event indicator or disconnect this report.");
    }
    if (v.goal==="forecast" && "seriesPoints" in z &&
        (z.seriesPoints<3 || !z.spanDays || z.timeTies || z.unusableDates || z.missingIDs))
      issues.push("Verify the time index, grouping and repeated measurements before planning a forecast.");
    if (v.goal === "predict" && z.outcomes === 1 && z.missingOutcomes === z.rows) {
      issues.push(
        "The linked outcome has no observed values. Verify missing codes and the outcome role. Obtain observed outcomes for development or evaluation, or unlink the report if labels are stored separately.",
      );
    }
    if (v.goal!=="forecast" && selections(v,"unitSplit").includes("repeat") && z.uniqueIDs===1 && z.missingIDs===0) {
      issues.push("The report contains one identifier. Confirm the grouping variable before testing on new cases.");
    }
    if (v.goal === "predict" && ["class","ordinal"].includes(v.target) && z.classes === 2) {
      issues.push("Only two categories are observed. Confirm whether other categories are missing or choose binary prediction if these are the two intended outcomes.");
    }
    if (v.goal === "predict" && ["binary","class","ordinal"].includes(v.target) && z.classes >= 2 && z.smallestClass === 1) {
      issues.push("One category has just one labelled row. Separate training and evaluation samples cannot both contain that category. Check the coding and obtain more labelled cases or an independent evaluation sample.");
    }
    if ((v.target === "survival" || v.output==="survival") && z.eventRows === 0) {
      issues.push(
        "No events were recorded with code 1. Check the event definition, coding, follow-up and censoring before fitting a model for this endpoint.",
      );
    }
    if (
      v.goal === "predict" &&
      z.missingOutcomes !== z.rows &&
      ["binary", "class", "ordinal"].includes(v.target) &&
      (z.classes < 2 || (v.target === "binary" && z.classes > 2))
    ) {
      issues.push(
        "The linked outcome has " +
          z.classes +
          " observed categories. Verify the target, missing labels and any prespecified recoding. Update the linked report or remove it if the analytic sample differs.",
      );
    }
    if (issues.length) {
      p.hold = true;
      p.title = "Reconcile the study design and dataset";
      p.steps = issues.map((text) => ["Resolve this first", text]);
      p.warnings = [];
    }
  }
  const answers = q
    .filter((o) => v[o.k])
    .map((o) => [
      o.label,
      [v[o.k]]
        .flat()
        .map((x) => o.choices[x])
        .join(", "),
    ]);
  const final = {
    ...p,
    answers,

    decisions: v,
    tools: toolList(v, p),

  };

  final.checklist = checklist(code, v);
  if (z) final.profile = z;
  final.implications = final.hold ? [] : implications(v, z, final.checklist);
  if (final.checklist && !final.hold && z?.missingCells > 0 && v.goal === "predict" && v.inputs?.includes("table")) {
    final.tools.push(softwareOption("mice"));
  }
  if (!final.hold) {
    const settings=selections(v,"unitSplit");
    const grouped=settings.includes("repeat") || settings.includes("site");
    if (grouped && v.goal==="forecast" && v.series==="panel" && z?.uniqueIDs===1 && z.missingIDs===0)
      final.warnings.push("The report contains one identifier. Confirm how series are distinguished. Confirm that independent series are available for the selected evaluation.");
    const mait=final.tools.find(t=>t.name==="MAIT");
    if (mait && (grouped || settings.includes("later")))
      mait.why+=" Check support for the selected split.";
  }
  if (!final.hold && z && v.goal==="predict" && z.missingOutcomes>0) final.warnings.push("The linked outcome is missing for some observations. Assess whether selective verification could bias training or evaluation.");
  if (!final.hold && z && v.goal==="evaluate" && z.missingOutcomes) {
      final.warnings.push("Some outcomes are missing. Check which observations can contribute to the evaluation and assess potential selection bias.");
  }
  if (final.checklist && !final.hold) {
    const incomplete = [...final.checklist.review,...final.checklist.unknown];
    if (v.goal === "detect" && final.checklist.actions.some(([n]) => n === 13 || n === 15))
      final.warnings.push("Rare categories or extreme values may be the anomalies of interest. Verify them against source records before grouping or excluding them.");
    if (incomplete.includes(18) && (v.inputs?.includes("text") || v.goal==="nlp"))
      final.warnings.push("Language screening is incomplete (DAIMS check 18). Confirm the language before choosing text processing tools.");
    if (incomplete.includes(20) && (v.inputs?.includes("table") || v.goal==="evaluate"))
      final.warnings.push("Unit screening is incomplete (DAIMS check 20). Verify units and labels before pooling measurements.");
    if (final.checklist.review.includes(24))
      final.warnings.push("Identifier screening is incomplete (DAIMS check 24). Review identifiers and free text before sharing data.");
  }
  if(!final.hold){
    const branch=questions(v)[1].k;
    final.methodKeys=literature.contrasts[branch+"."+v[branch]].papers;
    if(v.goal==="evaluate")final.methodKeys=["external"];
    if(v.goal==="forecast")final.methodKeys=v.sampling==="irregular"?["visits","rolling"]:["seasonBase"];
    if(v.goal==="effect"&&v.design==="trial")final.methodKeys=["rlm","causalTrial"];
    if(v.goal==="effect"&&v.design==="observed")final.methodKeys=["targetPaper","w"];
    if(v.goal==="predict"&&v.compete==="yes")final.methodKeys=["competingValidation"];
    if(v.goal==="detect"&&v.truth==="normal")final.methodKeys=["novelty"];
    if(v.goal==="effect"&&v.endpoint==="time")final.methodKeys=["rmst","competingValidation"];
    else if(v.goal==="effect"&&v.estimand==="subgroup")final.methodKeys=["benefit","path"];
  }
  final.options=analysisOptions(final);
  if(final.hold) provisionalPlan(final);
  else final.steps=final.options.map(({name,text})=>[name,text]);
  final.illustration=final.steps[0][1];
  final.answerReasons = selectedReasons(v);
  final.decisionReading = decisionReading(v, final.checklist);
  final.evidence = evidenceFor(v, final);
  final.sources = [...new Set(final.evidence.flatMap((item) => item.keys))];
  return final;
}
if (typeof module !== "undefined")
  module.exports = {
    possibleTargets,
    profileRoutes,
    goals,
    targets,
    modes,
    questions,
    examples,
    plan,
    report,
    visible,
    refs,
    catalog,
    literature,
    softwareOption,
    contrast,
    tips,
    checks,
    presets,
    assist,
    validateProfile,
    observations,
  };
