"use strict";

const refs = {
  eda: [
    "National Institute of Standards and Technology · Exploratory data analysis",
    "https://www.itl.nist.gov/div898/handbook/eda/section1/eda11.htm",
  ],
  externalSize: [
    "Riley et al. · Planning the sample size for external validation",
    "https://pubmed.ncbi.nlm.nih.gov/38253388/",
  ],
  reproducibility: [
    "Kapoor and Narayanan · Leakage and reproducibility",
    "https://pubmed.ncbi.nlm.nih.gov/37720327/",
  ],
  designAlgorithm: [
    "Study design algorithm · Recognising primary clinical designs",
    "https://pubmed.ncbi.nlm.nih.gov/26247261/",
  ],
  aim: [
    "Ito et al. · Description, prediction and causal inference",
    "https://pubmed.ncbi.nlm.nih.gov/39899793/",
  ],
  development: [
    "Efthimiou et al. · Developing clinical prediction models",
    "https://doi.org/10.1136/bmj-2023-078276",
  ],
  dataQuality: [
    "Schwabe et al. · Medical dataset quality dimensions",
    "https://pubmed.ncbi.nlm.nih.gov/39097662/",
  ],
  kahn: [
    "Kahn et al. · Conformance, completeness and plausibility",
    "https://pubmed.ncbi.nlm.nih.gov/27713905/",
  ],
  diversity: [
    "STANDING Together · Health dataset transparency and bias",
    "https://pubmed.ncbi.nlm.nih.gov/39701919/",
  ],
  leakage: [
    "Davis et al. · Label leakage and time of prediction",
    "https://pubmed.ncbi.nlm.nih.gov/37669138/",
  ],
  tripod: ["TRIPOD+AI · Reporting clinical prediction studies", "https://pubmed.ncbi.nlm.nih.gov/38626948/"],
  probast: ["PROBAST+AI · Appraisal of prediction studies", "https://pubmed.ncbi.nlm.nih.gov/40127903/"],
  missing: [
    "De Mul et al. · Validation with missing predictors",
    "https://pubmed.ncbi.nlm.nih.gov/41577263/",
  ],
  calibration: [
    "Van Calster et al. · Calibration of risk estimates",
    "https://pubmed.ncbi.nlm.nih.gov/31842878/",
  ],
  utility: [
    "Decision curves · Net benefit at action thresholds",
    "https://pubmed.ncbi.nlm.nih.gov/33676020/",
  ],
  baseline: [
    "Christodoulou et al. · Logistic regression and machine learning comparisons",
    "https://pubmed.ncbi.nlm.nih.gov/30763612/",
  ],
  events: [
    "Riley et al. · Sample size for binary and time-to-event outcomes",
    "https://pubmed.ncbi.nlm.nih.gov/30357870/",
  ],
  imbalance: [
    "Effects of class balancing on logistic risk prediction",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC9382395/",
  ],
  clustered: [
    "TRIPOD-Cluster · Reporting prediction with clustered datasets",
    "https://pubmed.ncbi.nlm.nih.gov/36750236/",
  ],
  shapley: [
    "Lundberg and Lee · Additive feature attribution",
    "https://proceedings.neurips.cc/paper/2017/file/8a20a8621978632d76c43dfd28b67767-Paper.pdf",
  ],
  epiforge: ["EPIFORGE · Reporting epidemic forecasts", "https://pubmed.ncbi.nlm.nih.gov/34665805/"],
  labAnomaly: [
    "Spies et al. · Anomaly detection in laboratory medicine",
    "https://pubmed.ncbi.nlm.nih.gov/36610428/",
  ],
  claim: ["CLAIM · Reporting medical imaging studies", "https://pubmed.ncbi.nlm.nih.gov/38809149/"],
  unet: [
    "Isensee et al. · Self-configuring image segmentation",
    "https://www.nature.com/articles/s41592-020-01008-z",
  ],
  medsamPaper: [
    "Ma et al. · Prompted segmentation in medical images",
    "https://www.nature.com/articles/s41467-024-44824-z",
  ],
  timesPaper: ["Das et al. · Time series foundation model", "https://proceedings.mlr.press/v235/das24c.html"],
  chronosPaper: [
    "Ansari et al. · Chronos forecasting model",
    "https://openreview.net/pdf/1603ed6e85e2e89a1cf91078cfb925f8636e1caa.pdf",
  ],
  textPaper: ["Alsentzer et al. · Clinical text embeddings", "https://aclanthology.org/W19-1909/"],
  eegPaper: ["Data leakage in electroencephalography studies", "https://pubmed.ncbi.nlm.nih.gov/38765672/"],
  targetPaper: ["Hernán and Robins · Target trial emulation", "https://pubmed.ncbi.nlm.nih.gov/26994063/"],
  targetReport: [
    "TARGET · Reporting observational target trial emulations",
    "https://pubmed.ncbi.nlm.nih.gov/40903028/",
  ],
  forests: ["Causal forests in epidemiology", "https://pubmed.ncbi.nlm.nih.gov/38319713/"],
  doubleML: [
    "Chernozhukov et al. · Double machine learning for treatment effects",
    "https://academic.oup.com/ectj/article/21/1/C1/5056401",
  ],
  miClaim: ["MI-CLAIM · Clinical modelling documentation", "https://pubmed.ncbi.nlm.nih.gov/32908275/"],
  oxford: [
    "Oxford Centre for Evidence-Based Medicine · Recognising study designs",
    "https://www.cebm.ox.ac.uk/resources/ebm-tools/study-designs",
  ],
  nccmt: [
    "National Collaborating Centre for Methods and Tools · Classifying quantitative studies",
    "https://www.nccmt.ca/tools/study-design-algorithm",
  ],
  sampleRisk: [
    "Staus et al. · Sampling and absolute risk of hospital-acquired infections",
    "https://pubmed.ncbi.nlm.nih.gov/36134385/",
  ],
  spectrum: [
    "Case-control sampling in diagnostic accuracy studies",
    "https://pubmed.ncbi.nlm.nih.gov/15961549/",
  ],

  cultureStudy: [
    "Clinical example · Blood culture positivity using routine laboratory data",
    "https://pubmed.ncbi.nlm.nih.gov/43155007/",
  ],
  ordinalReading: [
    "Ordinal outcomes · Calibration and proportional odds",
    "https://pubmed.ncbi.nlm.nih.gov/34897756/",
  ],
  multiclassReading: [
    "Multinomial clinical prediction models · Development and validation",
    "https://pubmed.ncbi.nlm.nih.gov/39067542/",
  ],
  survivalReading: [
    "Brier scores with right-censored event times",
    "https://pubmed.ncbi.nlm.nih.gov/17240660/",
  ],
  continuousReading: [
    "Riley et al. · Sample size for a continuous outcome",
    "https://pubmed.ncbi.nlm.nih.gov/30347470/",
  ],
  countReading: [
    "University of California, Los Angeles · Negative binomial regression for overdispersed counts",
    "https://stats.oarc.ucla.edu/r/dae/negative-binomial-regression/",
  ],
  external: [
    "Riley et al. · External validation of clinical prediction models",
    "https://pubmed.ncbi.nlm.nih.gov/38224968/",
  ],
  rarePR: [
    "Saito & Rehmsmeier · Precision and recall with imbalanced classes",
    "https://pubmed.ncbi.nlm.nih.gov/25738806/",
  ],
  forecastScore: [
    "Bracher et al. · Evaluating epidemic forecast intervals",
    "https://pubmed.ncbi.nlm.nih.gov/33577550/",
  ],
  caseFinding: [
    "ThinkRare · A rule-based example of rare disease case finding",
    "https://pubmed.ncbi.nlm.nih.gov/40856103/",
  ],
  outbreak: [
    "Noufaily et al. · Outbreak detection in weekly surveillance counts",
    "https://pubmed.ncbi.nlm.nih.gov/22941770/",
  ],
  shiftReview: [
    "Systematic review · Temporal dataset shift in clinical medicine",
    "https://pubmed.ncbi.nlm.nih.gov/34470057/",
  ],
  clusterStability: [
    "Stability-based validation of clustering solutions",
    "https://pubmed.ncbi.nlm.nih.gov/15130251/",
  ],
  pcaReview: [
    "Jolliffe & Cadima · Principal component analysis",
    "https://pubmed.ncbi.nlm.nih.gov/26953178/",
  ],
  causalTrial: [
    "Hernán & Robins · Per-protocol analyses of pragmatic trials",
    "https://pubmed.ncbi.nlm.nih.gov/28976864/",
  ],
  smallTrials: [
    "Design and analysis of trials with few randomised clusters",
    "https://pubmed.ncbi.nlm.nih.gov/27780907/",
  ],
  gMethods: [
    "Methods for dealing with time-dependent confounding",
    "https://pubmed.ncbi.nlm.nih.gov/23208861/",
  ],
  policy: [
    "Difference-in-differences with staggered adoption in public health",
    "https://pubmed.ncbi.nlm.nih.gov/38277791/",
  ],
  cutoff: [
    "Regression discontinuity designs in medicine and public health",
    "https://pubmed.ncbi.nlm.nih.gov/25579639/",
  ],
  ivIntro: ["A gentle introduction to instrumental variables", "https://pubmed.ncbi.nlm.nih.gov/35810980/"],

  identity: [
    "Chaibub Neto et al. · Identity confounding in repeated measurements",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC6789029/",
  ],
  competingValidation: ["Validation with competing risks", "https://www.bmj.com/content/377/bmj-2021-069249"],
  grouped: [
    "scikit-learn · Grouped cross-validation",
    "https://scikit-learn.org/stable/modules/cross_validation.html#cross-validation-iterators-for-grouped-data",
  ],
  lags: [
    "scikit-learn · Lagged features for forecasting",
    "https://scikit-learn.org/1.8/auto_examples/applications/plot_time_series_lagged_features.html",
  ],
  competing: ["Predictive accuracy with competing risks", "https://pubmed.ncbi.nlm.nih.gov/21259311/"],
  clinical: [
    "Collins et al. · Evaluating clinical prediction models",
    "https://pubmed.ncbi.nlm.nih.gov/38191193/",
  ],
  size: ["Riley et al. · Planning sample size", "https://pubmed.ncbi.nlm.nih.gov/32188600/"],
  visits: [
    "Pullenayegum & Lim · Irregular observation times in longitudinal studies",
    "https://pubmed.ncbi.nlm.nih.gov/24855119/",
  ],
  forecast: ["Hyndman & Athanasopoulos · Time series cross-validation", "https://otexts.com/fpptr/tscv.html"],
  outlier: [
    "scikit-learn · Novelty and outlier detection",
    "https://scikit-learn.org/stable/modules/outlier_detection.html",
  ],
  episodes: [
    "Tatbul et al. · Precision and recall for time series",
    "https://mlanthology.org/neurips/2018/tatbul2018neurips-precision/",
  ],
  image: ["Maier-Hein et al. · Metrics Reloaded", "https://pubmed.ncbi.nlm.nih.gov/38347141/"],
  cluster: [
    "scikit-learn · Clustering and evaluation",
    "https://scikit-learn.org/stable/modules/clustering.html",
  ],
  fusion: [
    "Acosta et al. · Multimodal biomedical artificial intelligence",
    "https://pubmed.ncbi.nlm.nih.gov/36109635/",
  ],
  foundation: [
    "Hollmann et al. · Tabular foundation models",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC11711098/",
  ],
};
const goals = {
  predict: "Predict an outcome",
  forecast: "Forecast future values of a time series",
  detect: "Detect anomalies",
  patterns: "Explore the data",
  vision: "Locate or delineate findings in medical images",
  effect: "Estimate a causal effect",
};
const modes = {
  table: "Tabular data",
  signal: "Time series and physiological signals",
  text: "Clinical text",
  image: "Medical images",
  dna: "Deoxyribonucleic acid (DNA) sequences",
  micro: "Microbiome abundance profiles",
  cells: "Single-cell ribonucleic acid (RNA) expression",
  variants: "Genetic variants or genotypes",
  bulk: "Bulk ribonucleic acid (RNA) expression",
  methyl: "Epigenomics · DNA methylation",
  protein: "Proteomics · protein abundance",
  metabolite: "Metabolomics · metabolite abundance",
  spatial: "Spatial transcriptomics",
};
const omicsKeys = ["dna", "variants", "bulk", "cells", "methyl", "protein", "metabolite", "micro", "spatial"];
const imagingTypes = {
  chest: [
    "Chest radiography",
    "Check projection, portable acquisition and support devices as potential sources of bias.",
  ],
  radiograph: ["Other radiography", "Record the anatomical region, projection and laterality."],
  ct: [
    "Computed tomography",
    "Record slice thickness, reconstruction kernel and contrast phase. Keep slices from each patient together.",
  ],
  mr: [
    "Magnetic resonance imaging",
    "Document pulse sequences, field strength and acquisition planes. Check sensitivity to missing sequences.",
  ],
  us: [
    "Ultrasonography",
    "Record transducer and acquisition settings. Keep frames from one examination together.",
  ],
  pet: [
    "Positron emission tomography",
    "Document tracer, uptake time and reconstruction protocol before comparing sites.",
  ],
  slide: [
    "Digital histopathology · whole slides",
    "Keep tiles from a slide and slides from a patient together. Assess stain and scanner variation.",
  ],
  microscope: [
    "Microscopy",
    "Record magnification and staining. Group fields from the same specimen and patient.",
  ],
  retina: [
    "Ophthalmic imaging",
    "Record device and laterality. Keep both eyes of each participant in the same partition.",
  ],
  endoscopy: [
    "Endoscopy",
    "Keep video frames from an examination together and assess generalisation across devices.",
  ],
  other: [
    "Other imaging modality",
    "Record acquisition settings, spatial resolution and the unit of analysis.",
  ],
};
const assayTypes = {
  genome: [
    "Whole-genome sequencing",
    "Document the reference assembly and differences in genome coverage across cohorts.",
  ],
  exome: ["Whole-exome sequencing", "Record capture regions and differences in coverage between assays."],
  panel: [
    "Targeted sequencing",
    "Document panel versions and distinguish unmeasured loci from observed reference calls.",
  ],
  array: [
    "Genotyping array",
    "Check platform compatibility and distinguish directly measured from imputed genotypes.",
  ],
  other: [
    "Other or mixed genomic sources",
    "Record the source of each dataset and assess platform and cohort effects separately.",
  ],
};
const targets = {
  binary: [
    "Binary outcome",
    "Logistic regression",
    "Compare penalised logistic regression with gradient-boosted trees if the data support tuning.",
    "Check calibration plots, calibration slope and intercept, area under the receiver operating characteristic curve and precision–recall performance. At a prespecified threshold report sensitivity, specificity and predictive values.",
  ],
  class: [
    "Three or more unordered categories",
    "Multinomial logistic regression",
    "Compare regularised multinomial regression with multiclass boosting.",
    "Check class-specific calibration, the confusion matrix, the unweighted mean of class-specific F1 scores (harmonic means of precision and recall) and log loss. Report rare classes separately.",
  ],
  ordinal: [
    "Three or more ordered categories",
    "Ordinal logistic regression",
    "Check proportional odds. If untenable, compare a partial proportional odds model or multinomial regression.",
    "Assess calibration at each cumulative threshold and report how far predictions miss by category. Define the cost of large errors.",
  ],
  continuous: [
    "Continuous measurement",
    "Linear regression",
    "Check nonlinearity and residuals. Compare splines or a generalised additive model before boosted regression trees.",
    "Report mean absolute error in the original units, root mean squared error and observed versus predicted values.",
  ],
  count: [
    "Event count",
    "Poisson regression",
    "For unequal time at risk use a log exposure offset. Check overdispersion and compare negative binomial regression when justified.",
    "Assess count deviance, absolute errors and calibration by exposure. Separate event rates from total counts.",
  ],
  survival: [
    "Time to event",
    "Survival analysis",
    "Define time zero, event, censoring and horizon. Check proportional hazards before using Cox regression. Consider flexible parametric survival models if effects vary over time.",
    "Use censoring-aware calibration, area under the time-dependent receiver operating characteristic curve and Brier scores at prespecified horizons. Report the numbers still at risk.",
  ],
};
Object.assign(refs, {
  trialDesign: ["Target trial emulation · Design and time zero", "https://pubmed.ncbi.nlm.nih.gov/34090982/"],
  hetero: [
    "Evaluating heterogeneous treatment effects in clinical data",
    "https://pubmed.ncbi.nlm.nih.gov/37203150/",
  ],
  caution: [
    "Shapley additive explanations · Limits of causal interpretation",
    "https://shap.readthedocs.io/en/latest/example_notebooks/overviews/Be%20careful%20when%20interpreting%20predictive%20models%20in%20search%20of%20causal%20insights.html",
  ],
  whatif: [
    "Hernán & Robins · Causal Inference: What If",
    "https://miguelhernan.org/s/hernanrobins_WhatIf_2jan25.pdf",
  ],
});
const causalDesigns = {
  trial: "Randomised assignment",
  observed: "Observational comparison of treatment at baseline",
  long: "Time-varying treatment strategies",
  did: "Difference-in-differences analysis of policy adoption",
  rd: "Regression discontinuity at an eligibility threshold",
  iv: "Instrumental variable analysis",
};
function causalQuestions(s, ask) {
  // Previously saved answers can still trigger a pause without appearing in a new plan.
  ask(
    "design",
    "Which causal design or strategy will you use?",
    s.design === "unknown" ? { ...causalDesigns, unknown: "Assignment not established" } : causalDesigns,
  );
  if (!s.design || s.design === "unknown") return;
  ask(
    "protocol",
    "Does the protocol define eligibility, the start of follow-up, intervention, comparator and follow-up period?",
    {
      yes: "Yes, in a study protocol",
      no: "One or more elements are missing",
    },
  );
  if (s.protocol !== "yes") return;
  if (["trial", "observed"].includes(s.design)) {
    ask("estimand", "Which causal effect will you estimate?", {
      average: s.design === "trial" ? "Average effect of assignment" : "Average treatment effect",
      ...(s.design === "observed" ? { treated: "Average effect among those treated" } : {}),
      subgroup: "Conditional average treatment effects",
    });
    ask("endpoint", "What is the outcome for this comparison?", {
      binary: "Binary at a fixed horizon, fully observed",
      value: "Continuous, fully observed",
      time: "Time to event, possibly censored",
      missing: "Incomplete fixed-time outcome without event times",
    });
  }
  if (s.design === "observed")
    ask(
      "overlap",
      "Are key confounders measured before treatment and comparison groups sufficiently overlapping?",
      {
        yes: "Key confounders measured and adequate overlap",
        missing: "Important confounders unmeasured",
        poor: "Key confounders measured but poor overlap",
        unknown: "Confounding or overlap assessment incomplete",
      },
    );
  if (s.design === "trial")
    ask("random", "What is the unit of randomisation?", {
      person: "Individual participant",
      group: "Cluster, such as a hospital",
    });
  if (s.design === "long")
    ask(
      "feedback",
      "Can treatment affect a later variable that influences both subsequent treatment and the outcome?",
      {
        yes: "Yes, this is plausible",
        no: "No",
        unknown: "Not assessed",
      },
    );
  if (s.design === "did")
    ask("rollout", "When did adoption occur?", {
      same: "Same date with comparison sites",
      staggered: "Different dates across sites",
      no: "No credible comparison periods or sites",
    });
  if (s.design === "rd")
    ask("threshold", "Does crossing the cutoff determine treatment?", {
      sharp: "Yes, deterministically",
      fuzzy: "It changes the probability of treatment",
      no: "No clear change",
    });
  if (s.design === "iv")
    ask(
      "instrument",
      "Can you justify relevance, independence and exclusion, and monotonicity for a local effect?",
      { yes: "Plausible with a documented rationale", no: "One or more assumptions lack justification" },
    );
}
function causalPlan(s) {
  let steps = [],
    warnings = [],
    sources = ["whatif"],
    title = "",
    hold = false;
  const add = (a, b) => steps.push([a, b]);
  function done() {
    return { steps, warnings, sources, title, hold };
  }
  function pause(t, b) {
    title = t;
    hold = true;
    add("Resolve this first", b);
    return done();
  }
  const reading = {
    trial: "causalTrial",
    observed: "trialDesign",
    long: "gMethods",
    did: "policy",
    rd: "cutoff",
    iv: "ivIntro",
  }[s.design];
  if (reading) sources.unshift(reading);
  if (s.design === "trial" && s.random === "group") sources.unshift("smallTrials");
  if (s.design === "unknown")
    return pause(
      "Clarify assignment",
      "Identify who could receive each intervention and why. Prediction algorithms cannot recover an unidentified causal contrast.",
    );
  if (s.protocol !== "yes")
    return pause(
      "Write the study protocol",
      "Align eligibility, assignment and follow-up at time zero. Define treatment versions, target population, outcome window and effect scale. Specify intercurrent events and missing data.",
    );
  add(
    "Causal assumptions",
    "Document the assumptions required to identify the effect and assess sensitivity to their violation.",
  );
  if (s.design === "observed" || s.design === "trial") {
    const trial = s.design === "trial",
      het = s.estimand === "subgroup",
      att = s.estimand === "treated";
    if (!trial) {
      add(
        "Emulate a target trial",
        "Draw the assumed causal relationships. Choose a sufficient baseline adjustment set, avoiding colliders and post-treatment mediators for a total effect. Justify consistency, exchangeability and positivity. Assess interference.",
      );
      if (s.overlap !== "yes")
        return pause(
          "Reassess identification",
          {
            poor: "Plot treatment probabilities by group. Identify unsupported strata. Restricting the population or using overlap weights changes the target. Redefine it explicitly before estimation.",
            missing:
              "Seek additional data or a credible alternative design. Matching, causal forests and double machine learning cannot repair unmeasured confounding.",
            unknown:
              "Review confounding with subject experts. Examine treatment probabilities, covariate distributions, extreme weights and effective sample size before proceeding.",
          }[s.overlap],
        );
    } else {
      add(
        "Preserve randomisation",
        "Compare groups as assigned for the intention-to-treat effect. Account for randomisation strata and allocation probabilities. Review missing outcomes and deviations. A per-protocol analysis needs additional assumptions.",
      );
      if (s.random === "group")
        add(
          "Respect cluster assignment",
          "Define participant versus cluster weighting. Use cluster-aware inference and partition whole clusters for cross-fitting. With few clusters, seek a small-sample or randomisation-based analysis.",
        );
    }
    if (s.endpoint === "missing")
      return pause(
        "Address missing outcomes",
        "Describe which outcomes are missing and why. Specify the missing-data assumptions, plan a sensitivity analysis and seek appropriate methods before estimation. Missing fixed-time outcomes alone do not supply survival times.",
      );
    if (s.endpoint === "time") {
      title = "Time-specific causal contrasts";
      add(
        "Choose an interpretable scale",
        "Estimate a risk difference at a defined time or a difference in restricted mean survival time up to a common horizon. Check support at that horizon. Account for competing events when estimating absolute risks.",
      );
      add(
        "Address censoring",
        trial
          ? "Estimate arm-specific survival or cumulative incidence under defensible censoring assumptions."
          : "Consider standardised survival curves or inverse weighting for treatment and censoring. Specify censoring predictors and check weight stability.",
      );
      if (het || att)
        warnings.push(
          "A subgroup or treated-population survival contrast needs a tailored estimator. Do not feed censored outcomes to an ordinary regression learner.",
        );
    } else if (het) {
      title = "Heterogeneous treatment effects";
      sources.push("hetero");
      add(
        "Prespecify effect modifiers",
        "For a binary intervention, compare effects across baseline groups, for example ages under and over 65. A conditional average is not an observed treatment effect for one person.",
      );
      add(
        "Establish a reference",
        "Start with a prespecified treatment × modifier interaction and report absolute contrasts. Compare with a causal forest or a cross-fitted doubly robust learner. For continuous outcomes, an S-learner pools arms and a T-learner fits them separately. An X-learner can help with unequal arm sizes.",
      );
      add(
        "Validate heterogeneity",
        "Separate discovery and evaluation. Use held-out doubly robust scores or randomised contrasts to assess calibration of predicted effects by prespecified groups. Adjust for subgroup searches. Ordinary outcome prediction error cannot validate treatment effects.",
      );
    } else if (trial) {
      title = "Intention-to-treat comparison";
      add(
        "Estimate the assignment effect",
        "Start with the unadjusted arm contrast. Compare a prespecified covariate-adjusted standardisation analysis using baseline predictors. Keep the treatment probabilities implied by randomisation when using augmented weighting.",
      );
    } else {
      title = att ? "Average effect among treated participants" : "Average effect in the eligible population";
      add(
        "Define the contrast",
        att
          ? "Estimate the observed treated outcome minus the counterfactual untreated mean among those treated. Check control support for the treated population."
          : "Estimate the mean outcome under each intervention standardised to everyone eligible. Report the difference and the two means.",
      );
      add(
        "Construct a comparator",
        att
          ? "Consider matching or weighting for the average treatment effect among treated participants. Treated participants receive weight one and controls receive propensity odds. Document discarded participants and any change of target."
          : "Compare outcome standardisation with inverse probability weighting. Assess weighted standardised differences, extreme weights and effective sample size.",
      );
      add(
        "Assess whether machine learning is useful",
        "For a binary exposure, estimate propensity and outcome regressions in training folds. Evaluate an augmented inverse probability weighted score on held-out folds. Compare a cross-fitted DoubleML interactive regression model with the " +
          (att
            ? "average treatment effect on the treated (ATTE) score."
            : "average treatment effect (ATE) score. Targeted maximum likelihood estimation is an alternative for suitable outcomes.") +
          " Prespecify nuisance learners, such as penalised regression and boosted trees.",
      );
    }
    if (s.endpoint !== "time")
      add(
        "Report on the target scale",
        s.endpoint === "binary"
          ? "Show both estimated risks and their difference in percentage points at the chosen horizon. Report the uncertainty of the contrast."
          : "Show adjusted mean differences in the original measurement units, with uncertainty for the contrast.",
      );
  } else if (s.design === "long") {
    title = "Longitudinal treatment strategies";
    add(
      "Align decisions and measurements",
      "For example, compare starting treatment when a biomarker first crosses a threshold with starting at baseline. At each visit, order covariate measurement, treatment, censoring and outcome.",
    );
    if (s.feedback !== "no")
      warnings.push(
        "Adjusting for a treatment-affected confounder in an ordinary outcome regression can distort the total effect.",
      );
    add(
      "Compare g-methods",
      "Simulate each strategy with the parametric g-formula. Alternatively fit a marginal structural model using cumulative stabilised treatment and censoring weights. Assess sequential exchangeability, consistency and support at every visit.",
    );
    add(
      "Check diagnostics",
      "Compare simulated natural-course trajectories with observations. Inspect cumulative weights and effective sample sizes by visit. Quantify uncertainty at participant level and test sensitivity to model form.",
    );
  } else if (s.design === "did") {
    if (s.rollout === "no")
      return pause(
        "Identify a comparison trend",
        "Find comparable untreated periods or sites. Before-and-after changes alone may reflect background trends.",
      );
    title = "Difference-in-differences";
    add(
      "Define the counterfactual trend",
      "For a policy introduced in selected hospitals, compare before-to-after changes against credible comparison hospitals. Justify parallel untreated trends, no anticipation, stable composition and limited spillover.",
    );
    add(
      "Estimate policy effects",
      s.rollout === "staggered"
        ? "Estimate cohort-by-time effects using never-treated or appropriate not-yet-treated sites. Specify aggregation weights. Avoid naive two-way fixed effects when effects vary across cohorts and time."
        : "Contrast changes in mean outcomes across groups. Define the baseline and post-policy windows. Account for common shocks.",
    );
    add(
      "Assess credibility",
      "Plot event-time estimates with uncertainty and investigate placebo dates. Similar pre-trends cannot prove parallel trends. Cluster inference at the policy assignment level and assess the number of independent clusters.",
    );
  } else if (s.design === "rd") {
    if (s.threshold === "no")
      return pause(
        "Verify the first stage",
        "Without a change in treatment probability at the cutoff, the proposed discontinuity cannot identify a treatment effect.",
      );
    title = s.threshold === "sharp" ? "Sharp regression discontinuity" : "Fuzzy regression discontinuity";
    add(
      "Examine the cutoff",
      "Plot outcomes and treatment receipt against the running variable. Check score manipulation, baseline continuity and other policies changing at the same cutoff.",
    );
    add(
      "Estimate a local effect",
      "Fit local linear regressions on either side with robust bias-corrected intervals. Examine bandwidth sensitivity. " +
        (s.threshold === "sharp"
          ? "Interpret the contrast at the cutoff under continuity."
          : "Relate the outcome jump to the treatment jump. Justify exclusion and monotonicity and investigate weak identification."),
    );
  } else {
    if (s.instrument !== "yes")
      return pause(
        "Review instrument validity",
        "A strong first stage does not establish independence or exclusion. Draw possible pathways from the instrument to the outcome. Reconsider the design if important direct pathways remain.",
      );
    title = "Instrumental variable analysis";
    add(
      "Define the local effect",
      "For binary encouragement and treatment, specify the population whose uptake changes with encouragement. Assess interference. Under the instrument assumptions the contrast applies to compliers.",
    );
    add(
      "Estimate and challenge",
      "Compare the reduced-form outcome difference with the treatment uptake difference using the Wald ratio. Consider two-stage least squares for a linear contrast or a cross-fitted interactive instrumental variable model for a binary instrument and treatment. Report first-stage strength and weak-instrument-robust uncertainty.",
    );
  }
  add(
    "Plan inference",
    "Respect the independent sampling or assignment unit. Use estimator-appropriate uncertainty intervals. Prespecify sensitivity analyses for the weakest design assumptions and discuss transportability.",
  );
  return done();
}

const catalog = {
  seaborn: [
    "seaborn",
    "Python",
    "seaborn.pydata.org/",
    "Visualise distributions, group differences and relationships.",
  ],
  ggplot: [
    "ggplot2",
    "R",
    "ggplot2.tidyverse.org/",
    "Plot distributions and compare variables across groups.",
  ],
  slides: [
    "OpenSlide",
    "Python",
    "openslide.org/",
    "Read supported whole-slide image formats at multiple resolutions.",
  ],
  variantData: [
    "VariantAnnotation",
    "R",
    "bioconductor.org/packages/release/bioc/html/VariantAnnotation.html",
    "For variant call format files. Check the reference assembly and sample identifiers.",
  ],
  assayData: [
    "SummarizedExperiment",
    "R",
    "bioconductor.org/packages/release/bioc/html/SummarizedExperiment.html",
    "Organise assay matrices with feature and sample metadata.",
  ],
  spatialData: [
    "SpatialExperiment",
    "R",
    "bioconductor.org/packages/release/bioc/html/SpatialExperiment.html",
    "Store spatial expression data, coordinates and associated images.",
  ],
  multipleData: [
    "MultiAssayExperiment",
    "R",
    "bioconductor.org/packages/release/bioc/html/MultiAssayExperiment.html",
    "Link measurements across assays using a sample-to-participant map.",
  ],
  chest: [
    "TorchXRayVision",
    "Python",
    "github.com/mlmed/torchxrayvision",
    "For chest radiographs only. Check view, labelling conventions and the source of pretrained weights before comparing classifiers or segmentation models.",
  ],
  records: [
    "PyHealth",
    "Python",
    "pyhealth.readthedocs.io/en/latest/",
    "For longitudinal electronic health records organised by patient and visit. Compare sequence models with a baseline using only information recorded by the prediction time.",
  ],
  chronos: [
    "Chronos",
    "Python",
    "github.com/amazon-science/chronos-forecasting",
    "Pretrained time-series forecasting models. Check the chosen checkpoint and forecast horizon.",
  ],
  timesfm: [
    "TimesFM",
    "Python",
    "github.com/google-research/timesfm",
    "Consider a pretrained forecasting baseline and check supported inputs.",
  ],
  medsam: [
    "MedSAM",
    "Python",
    "github.com/bowang-lab/MedSAM",
    "Prompted medical image segmentation. Evaluate prompt quality and availability.",
  ],
  bert: [
    "BioBERT",
    "Python",
    "github.com/dmis-lab/biobert",
    "Biomedical text encoder. Check transfer from biomedical publications to local clinical language.",
  ],
  impute: [
    "scikit-learn imputation",
    "Python",
    "scikit-learn.org/stable/modules/impute.html",
    "Fit a predictor imputer within the resampling pipeline after identifying missing markers.",
  ],
  mice: [
    "mice",
    "R",
    "amices.org/mice/",
    "Consider multiple imputation under explicit missingness assumptions. Avoid leaking held-out outcomes.",
  ],
  glmnet: ["glmnet", "R", "glmnet.stanford.edu/", "Fit penalised generalised linear models."],
  ranger: [
    "ranger",
    "R",
    "cran.r-project.org/web/packages/ranger/index.html",
    "Compare random forests for classification or regression.",
  ],
  xgb: [
    "XGBoost",
    "Python / R",
    "github.com/dmlc/xgboost",
    "Evaluate boosted trees with a suitable objective.",
  ],
  lgb: [
    "LightGBM",
    "Python / R",
    "github.com/lightgbm-org/LightGBM",
    "Compare gradient boosting with controlled tree complexity.",
  ],
  cat: [
    "CatBoost",
    "Python / R",
    "github.com/catboost/catboost",
    "Compare boosting with categorical predictors.",
  ],
  imb: [
    "imbalanced-learn",
    "Python",
    "imbalanced-learn.org/stable/",
    "Test sampling strategies within training folds.",
  ],
  life: [
    "lifelines",
    "Python",
    "lifelines.readthedocs.io/en/latest/",
    "Estimate survival curves and fit Cox models.",
  ],
  pt: ["PyTorch", "Python", "pytorch.org/", "Build and evaluate neural models."],
  keras: ["Keras", "Python", "keras.io/", "Prototype and compare neural networks."],

  tabpfn: [
    "TabPFN",
    "Python",
    "github.com/PriorLabs/TabPFN",
    "Optional tabular comparator for supported classification or regression tasks. Review model limits, licence, pretraining overlap and local data requirements.",
  ],
  biostr: [
    "Biostrings",
    "R",
    "bioconductor.org/packages/release/bioc/html/Biostrings.html",
    "Represent and manipulate biological sequences and calculate sequence features.",
  ],
  hf: [
    "Transformers",
    "Python",
    "huggingface.co/docs/transformers/tasks/sequence_classification",
    "Fine-tune a locally approved language model for text classification. Check language and domain coverage.",
  ],
  tfidf: [
    "scikit-learn text features",
    "Python",
    "scikit-learn.org/stable/modules/feature_extraction.html",
    "Fit a term frequency–inverse document frequency vocabulary within each training fold.",
  ],
  scipy: [
    "SciPy signal",
    "Python",
    "docs.scipy.org/doc/scipy/reference/signal.html",
    "Filter sampled waveforms and estimate spectra. Verify that online features use no future data.",
  ],
  mait: [
    "MAIT",
    "Python",
    "github.com/PERSIMUNE/MAIT",
    "The Medical Artificial Intelligence Toolbox fits and interprets tabular binary classification, regression and survival models. Run analyses locally. Its binary workflow includes Shapley additive explanation plots for structured predictors. The public app prepares scripts and displays saved results.",
  ],
  exp: [
    "ExplaineR",
    "R",
    "github.com/PERSIMUNE/explainer",
    "Explore Shapley additive explanations for individual predictions and subgroups, including class-specific explanations for multiclass models. Use a compatible fitted model and feature table.",
  ],
  shap: [
    "SHAP (Shapley additive explanations)",
    "Python",
    "shap.readthedocs.io/en/latest/",
    "Explain a supported model output relative to a reference distribution. Verify whether the scale is probability, log odds or another score.",
  ],
  sk: [
    "scikit-learn",
    "Python",
    "scikit-learn.org/stable/supervised_learning.html",
    "Build preprocessing pipelines and compare regularised models and boosted trees.",
  ],
  tidy: [
    "tidymodels",
    "R",
    "www.tidymodels.org/",
    "Combine preprocessing, fitting and resampling in reproducible workflows.",
  ],
  sm: [
    "statsmodels",
    "Python",
    "www.statsmodels.org/stable/api.html",
    "Fit statistical regression or time-series reference models.",
  ],
  glm: [
    "stats · glm",
    "R",
    "stat.ethz.ch/R-manual/R-devel/library/stats/html/glm.html",
    "Fit a Poisson model with a log exposure offset where needed.",
  ],
  ord: [
    "ordinal",
    "R",
    "cran.r-project.org/web/packages/ordinal/index.html",
    "Fit cumulative link models for ordered classes.",
  ],
  ordered: [
    "OrderedModel",
    "Python",
    "www.statsmodels.org/stable/generated/statsmodels.miscmodels.ordinal_model.OrderedModel.html",
    "Model ordered outcomes with a logistic or probit link.",
  ],
  surv: [
    "scikit-survival",
    "Python",
    "scikit-survival.readthedocs.io/en/stable/",
    "Compare Cox models and survival forests with censoring-aware metrics.",
  ],
  rs: [
    "survival",
    "R",
    "cran.r-project.org/web/packages/survival/index.html",
    "Fit survival curves and Cox models. Check censoring and proportional hazards.",
  ],
  cr: [
    "cmprsk",
    "R",
    "cran.r-project.org/web/packages/cmprsk/index.html",
    "Estimate cumulative incidence or fit a Fine–Gray model for competing risks.",
  ],
  rr: [
    "riskRegression",
    "R",
    "cran.r-project.org/web/packages/riskRegression/index.html",
    "Estimate and assess time-specific risks, including competing risks.",
  ],
  ts: [
    "StatsForecast",
    "Python",
    "nixtlaverse.nixtla.io/statsforecast/",
    "Compare statistical forecasts such as seasonal naïve, AutoARIMA and exponential smoothing on a regular grid.",
  ],
  fable: [
    "fable",
    "R",
    "fable.tidyverts.org/",
    "Fit and compare benchmark, autoregressive integrated moving average and exponential smoothing forecasts.",
  ],
  time: [
    "sktime",
    "Python",
    "www.sktime.net/",
    "Work with time-series transformations, classification and forecasting. Check the estimator’s sampling requirements.",
  ],
  nk: [
    "NeuroKit2",
    "Python",
    "neuropsychology.github.io/NeuroKit/",
    "Process physiological signals such as electrocardiograms and extract features such as heart rate variability.",
  ],
  mne: [
    "MNE-Python",
    "Python",
    "mne.tools/stable/",
    "Preprocess electroencephalography or magnetoencephalography recordings and extract epochs and spectral features.",
  ],
  sig: [
    "signal",
    "R",
    "cran.r-project.org/web/packages/signal/index.html",
    "Design filters and process sampled signals. Check phase and boundary effects.",
  ],
  text: ["quanteda", "R", "quanteda.io/", "Tokenise clinical text and construct document-feature matrices."],
  bio: [
    "Biopython SeqIO",
    "Python",
    "biopython.org/wiki/SeqIO",
    "Parse sequence files before extracting features.",
  ],
  mon: [
    "MONAI (Medical Open Network for Artificial Intelligence)",
    "Python",
    "github.com/Project-MONAI/MONAI",
    "Build medical imaging pipelines for preprocessing and segmentation.",
  ],
  tv: [
    "Torchvision",
    "Python",
    "docs.pytorch.org/vision/stable/models.html",
    "Compare pretrained image encoders or detection models after adapting inputs and labels.",
  ],
  pyod: [
    "PyOD",
    "Python",
    "pyod.readthedocs.io/en/latest/",
    "Compare outlier scores on feature vectors. Construct time-window features first for temporal data.",
  ],
  iso: [
    "isotree",
    "R",
    "cran.r-project.org/web/packages/isotree/index.html",
    "Score observations with isolation forests. Select alert thresholds separately.",
  ],
  river: [
    "River · Adaptive Windowing (ADWIN)",
    "Python",
    "riverml.xyz/latest/api/drift/ADWIN/",
    "Monitor a scalar stream for changes in its mean. A distribution can shift without a mean change.",
  ],
  cp: [
    "changepoint",
    "R",
    "cran.r-project.org/web/packages/changepoint/index.html",
    "Compare retrospective changes in mean or variance in ordered data.",
  ],
  cluster: [
    "scikit-learn clustering",
    "Python",
    "scikit-learn.org/stable/modules/clustering.html",
    "Compare k-means, hierarchical or density-based groups.",
  ],
  rcl: [
    "cluster",
    "R",
    "cran.r-project.org/web/packages/cluster/index.html",
    "Use daisy for mixed data distances and pam for medoid clustering.",
  ],
  db: [
    "dbscan",
    "R",
    "cran.r-project.org/web/packages/dbscan/index.html",
    "Explore density-based clusters and noise.",
  ],
  pca: [
    "scikit-learn decomposition",
    "Python",
    "scikit-learn.org/stable/modules/decomposition.html",
    "Fit principal component analysis and transform held-out numeric observations.",
  ],
  rp: [
    "stats · prcomp",
    "R",
    "stat.ethz.ch/R-manual/R-devel/library/stats/html/prcomp.html",
    "Inspect principal component loadings and variance explained.",
  ],
  dag: [
    "DAGitty",
    "Web / R",
    "dagitty.net/",
    "Draw a causal graph and inspect candidate adjustment sets conditional on its assumptions. Use variable concepts only.",
  ],
  dowhy: [
    "DoWhy",
    "Python",
    "www.pywhy.org/dowhy/v0.13/user_guide/index.html",
    "Specify a graph, examine identification and challenge assumptions with refutation analyses.",
  ],
  dml: [
    "DoubleML",
    "Python / R",
    "docs.doubleml.org/stable/guide/models.html",
    "Use an interactive regression model for binary treatment, selecting the score for the population or for treated participants.",
  ],
  w: [
    "WeightIt",
    "R",
    "ngreifer.github.io/WeightIt/",
    "Construct balancing weights for an explicit estimand.",
  ],
  bal: [
    "cobalt",
    "R",
    "cran.r-project.org/web/packages/cobalt/index.html",
    "Inspect balance before and after weighting or matching.",
  ],
  match: [
    "MatchIt",
    "R",
    "cran.r-project.org/web/packages/MatchIt/index.html",
    "Construct matched samples and document changes to the target population.",
  ],
  tmle: [
    "tmle",
    "R",
    "cran.r-project.org/web/packages/tmle/index.html",
    "Target a marginal contrast for a binary treatment with an appropriate outcome specification.",
  ],
  grf: [
    "grf",
    "R",
    "grf-labs.github.io/grf/reference/causal_forest.html",
    "Fit causal forests for conditional average effects. Specify known randomisation probabilities in trials.",
  ],
  econ: [
    "EconML",
    "Python",
    "www.pywhy.org/EconML/spec/estimation/forest.html",
    "Estimate effect heterogeneity with causal forests. Check the model’s treatment and outcome assumptions.",
  ],
  dr: [
    "EconML · DRLearner",
    "Python",
    "www.pywhy.org/EconML/spec/estimation/dr.html",
    "Combine nuisance models with a final conditional treatment-effect model.",
  ],
  meta: [
    "EconML · meta-learners",
    "Python",
    "www.pywhy.org/EconML/spec/estimation/metalearners.html",
    "Compare S-, T- and X-learners for suitable outcomes.",
  ],
  gf: [
    "pygformula",
    "Python",
    "pygformula.readthedocs.io/en/latest/",
    "Simulate longitudinal outcomes under alternative intervention strategies.",
  ],
  gr: [
    "gfoRmula",
    "R",
    "cran.r-project.org/web/packages/gfoRmula/index.html",
    "Implement a parametric longitudinal g-formula with time-varying covariates.",
  ],
  did: [
    "did",
    "R",
    "bcallaway11.github.io/did/",
    "Estimate group-time treatment effects with multiple periods and adoption cohorts.",
  ],
  fix: [
    "PyFixest",
    "Python",
    "pyfixest.org/difference-in-differences.html",
    "Compare difference-in-differences and event-study estimators. Check comparison groups.",
  ],
  rd: [
    "rdrobust",
    "Python / R",
    "rdpackages.github.io/",
    "Estimate local discontinuities with bandwidth selection and robust bias-corrected inference.",
  ],
  iv: [
    "ivreg",
    "R",
    "zeileis.github.io/ivreg/",
    "Fit linear instrumental variable regression and inspect diagnostics.",
  ],
  iivm: [
    "DoubleMLIIVM",
    "Python",
    "docs.doubleml.org/dev/api/generated/doubleml.irm.DoubleMLIIVM.html",
    "Estimate a local effect with a binary instrument and binary treatment using cross-fitting.",
  ],
  rlm: [
    "stats · lm",
    "R",
    "stat.ethz.ch/R-manual/R-devel/library/stats/html/lm.html",
    "Fit linear arm contrasts. Use design-appropriate inference for clustering or stratification.",
  ],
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
Object.assign(refs, {
  ntpaper: ["Nucleotide Transformer · human genomics", "https://www.nature.com/articles/s41592-024-02523-z"],
  mgmpaper: ["MGM · earlier microbiome foundation model", "https://pubmed.ncbi.nlm.nih.gov/41580987/"],
  mgm2paper: ["MGM2 · preprint linked by the model authors", "https://doi.org/10.64898/2026.07.20.739063"],
  composition: ["Compositional analysis of the microbiome", "https://pubmed.ncbi.nlm.nih.gov/27255738/"],
  cellsref: [
    "Geneformer · transfer learning in network biology",
    "https://www.nature.com/articles/s41586-023-06139-9",
  ],
});

// Node reads the same registry that study_guide.py embeds for offline use.
const literature =
  typeof module !== "undefined" && module.exports ? require("./literature.json") : /*PAPER_DATA*/ null;

function paper(key) {
  const [label, url] = literature.papers[key] || refs[key];
  return { label, url };
}
function softwareOption(id) {
  const [name, language, path, why] = catalog[id];
  const [scope, key] = literature.tools[id];
  return { name, language, url: "https://" + path, why, reading: { scope, ...paper(key) } };
}
// Explain individual choices. Other answers or a profile conflict can block a plan.
function contrast(q, value) {
  const id = q.k + "." + value;
  const entry = literature.contrasts[id];
  if (!entry || !Object.hasOwn(q.choices, value)) return null;
  return {
    id,
    question: q.label,
    answer: q.choices[value],
    scope: entry.scope,
    action: entry.action,
    why: entry.why,
    papers: entry.papers.map(paper),
  };
}
function selectedReasons(v) {
  return questions(v).flatMap((q) =>
    (q.k === "inputs" ? v.inputs || [] : selections(v, q.k))
      .map((value) => contrast(q, value))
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

function toolList(s, p) {
  const ids = new Set(),
    use = (...items) => items.forEach((x) => ids.add(x));
  if (s.goal === "effect") {
    if (s.design === "observed" && !p.hold) use("dag", "dowhy");
    if (!p.hold) {
      if (s.endpoint === "time") use("rs", "rr");
      else if (s.estimand === "subgroup") {
        use("grf", "econ", "dr");
        if (s.endpoint === "value") use("meta");
      } else if (s.design === "observed") {
        use("dml", "w", "bal", s.estimand === "treated" ? "match" : "tmle");
      } else if (s.design === "trial") use("sm", "rlm");
      else use(...{ long: ["gf", "gr"], did: ["did", "fix"], rd: ["rd"], iv: ["iv", "iivm"] }[s.design]);
    }
  } else if (!p.hold) {
    if (s.goal === "predict") {
      const t = s.target,
        tab = s.inputs.includes("table");
      if (tab && (["binary", "continuous"].includes(t) || (t === "survival" && s.compete === "no")))
        use("mait");
      if ((tab || s.inputs.includes("signal")) && ["binary", "class", "continuous"].includes(t)) use("exp");
      if (["binary", "class", "continuous"].includes(t)) use("sk", "tidy", "shap");
      if (t === "ordinal") use("ord", "ordered");
      if (t === "count") use("sm", "glm");
      if (t === "survival") s.compete === "no" ? use("surv", "rs") : use("cr", "rr", "rs");
    }
    if (s.goal === "forecast") s.sampling === "irregular" ? use("sm", "time") : use("ts", "fable", "time");
    if (s.goal === "detect") {
      if (s.unit === "shift") use("river", "cp");
      else {
        if (s.unit !== "row") use("time");
        s.truth === "both" ? use("sk", "tidy") : use("pyod", "iso");
      }
    }
    if (descriptive(s)) use("seaborn", "ggplot");
    else if (s.goal === "patterns")
      s.explore === "map" ? use("pca", "rp") : use("cluster", s.explore === "density" ? "db" : "rcl");
    if (s.goal === "vision") use("mon", "tv");
    if (
      selections(s, "imaging").includes("chest") &&
      ((s.goal === "vision" && s.annotations === "mask") ||
        (s.goal === "predict" && s.inputs?.includes("image") && ["binary", "class"].includes(s.target)))
    )
      use("chest");
    if (selections(s, "imaging").includes("slide")) use("slides");
    if (s.inputs?.includes("variants")) use("variantData");
    if (s.inputs?.includes("spatial")) use("spatialData");
    if (s.inputs?.some((k) => ["cells", "bulk", "methyl", "protein", "metabolite", "micro"].includes(k)))
      use("assayData");
    if (omicsKeys.filter((k) => s.inputs?.includes(k)).length > 1) use("multipleData");
    if (s.goal === "predict" && s.trace === "vitals") use("records");
    if (s.inputs?.includes("signal")) {
      if (s.trace === "vitals" || s.sampling === "irregular") use("time");
      else {
        if (s.trace === "ecg") use("nk");
        if (s.trace === "eeg") use("mne");
        use("sig", "scipy", "time");
      }
    }
    if (s.inputs?.includes("text")) {
      use("text", "tfidf");
      if (["binary", "class"].includes(s.target)) use("hf");
    }
    if (p.sources.includes("foundation")) use("tabpfn");
    if (s.inputs?.includes("dna")) use("bio", "biostr");
    if (s.inputs?.includes("image")) use("tv", "mon");
  }
  return [...ids].map(softwareOption);
}

const tips = {
  imaging:
    "Select all that apply. For combined positron emission tomography and computed tomography, select both modalities.",
  assay:
    "High-throughput sequencing can yield nucleotide sequences or a table of called variants. Choose the data actually analysed under inputs.",

  goal: "Choose the primary question your study will answer.",
  target:
    "Binary (positive or negative blood culture), unordered categories (organism group), ordered categories (infection severity), continuous (temperature), count (admissions) or time to event (relapse).",
  follow:
    "For 30-day readmission, follow-up ending on day 10 without readmission leaves the 30-day outcome unknown. A single blood culture can be classified once the laboratory result is final.",
  compete:
    "Death before relapse prevents a subsequent relapse. Loss to follow-up leaves relapse status unknown.",
  labels:
    "For blood culture positivity, use the final laboratory result. A pending result does not count as negative.",
  recruitment:
    "For example, did you include all eligible blood cultures, or select positive cultures and a sample of negative cultures? Check the source protocol.",
  rare: "Consider the number of cases in each validation split, not just the overall percentage.",
  inputs:
    "Select the data available at the intended decision time. For example, include vital signs recorded before blood collection and exclude subsequent culture results.",
  trace: "Choose the signal or repeated measurement used as a predictor.",
  sampling:
    "A missed scheduled measurement creates a gap in a fixed schedule. Measurements triggered by symptoms may depend on the patient’s health.",
  absent: "A specialist centre may collect measurements unavailable at a smaller clinic.",
  priority:
    "For patient-level interpretation, compare the same model output and reference group across patients.",
  quality:
    "Check when each result became available. A lab result reported after prediction time is unavailable even if the sample was collected earlier.",
  unitSplit:
    "If patients contribute multiple visits, decide whether the model will be used for new patients or their later visits.",
  support:
    "Count independent patients, events and forecast windows. Many rows can come from very few participants.",
  state: "For example, define acceptable error or alert burden before looking at validation results.",
  series:
    "Count the separate sequences of values you want to predict. Several predictors for one hospital’s daily admissions still give one target time series.",
  horizon: "The forecast horizon is the time between making a prediction and the time it refers to.",
  season: "Daily admissions may have a weekly cycle. Check for recurrent patterns using training data only.",
  future: "Public holidays are known in advance. Tomorrow’s observed laboratory values are not.",
  kind: "Temperature is continuous. Admissions are counts. A rare procedure may have zero cases on most days.",
  unit: "An unusual combination of findings may warrant review for a rare condition. An outlier score cannot establish a diagnosis. For a named disease with verified labels, consider outcome prediction.",
  truth:
    "Verified examples have been independently reviewed. An unlabelled archive may include missed events or undiagnosed cases.",
  action: "A live sensor alert cannot use later measurements to decide whether to fire.",
  explore:
    "For example, examine missing test results, compare biomarker distributions or identify patient subgroups.",
  annotations:
    "A mask outlines a lesion, a box encloses it and a point marks its location. If images are unlabelled, define the annotation protocol before continuing.",
  design: "If the design is uncertain, first establish who received the treatment or exposure, when and why.",
  protocol:
    "For example, among adults discharged after pneumonia, compare offering follow-up calls with usual care on 30-day readmission.",
  estimand:
    "Decide whether the contrast concerns everyone eligible, those treated or subgroups defined before treatment.",
  endpoint:
    "Examples include 30-day readmission, a measured change in blood pressure or time to readmission with loss to follow-up.",
  overlap:
    "If all high-risk patients receive treatment, their untreated outcomes cannot be directly compared at that risk level.",
  random: "An entire ward may receive the same intervention even though outcomes are measured per patient.",
  feedback: "An earlier dose may change a laboratory result that guides the next dose.",
  rollout: "Different hospitals may introduce the same policy in different months.",
  threshold: "A risk score of 10 may mandate referral or only make referral more likely.",
  instrument:
    "An invitation may encourage attendance. If it also changes behaviour through another pathway, exclusion is doubtful.",
};
function illustrative(s, p) {
  if (p.title === "Address missing outcomes")
    return "A missing symptom score at six months provides no event time. Investigate how attendance differed across arms.";
  if (p.hold && s.target === "survival" && s.compete === "unknown")
    return "Death before infection relapse precludes a later relapse. Decide whether death is a competing event or part of a composite endpoint.";
  if (p.hold && s.goal === "predict" && s.target !== "binary" && s.labels === "none")
    return "Identify a reliable reference outcome before assessing predictive accuracy.";
  if (p.hold)
    return tips[
      s.goal === "effect"
        ? s.design === "observed" && s.overlap
          ? "overlap"
          : s.design === "iv"
            ? "instrument"
            : s.design === "rd"
              ? "threshold"
              : s.design === "did"
                ? "rollout"
                : "protocol"
        : s.goal === "vision"
          ? "annotations"
          : s.quality === "no"
            ? "quality"
            : s.goal === "forecast"
              ? "series"
              : s.labels === "none"
                ? "labels"
                : "follow"
    ];
  if (s.goal === "effect")
    return {
      observed:
        "Compare a follow-up programme with usual care after discharge. Define whether the target is all eligible patients, participants or groups defined by baseline risk.",
      trial: "Compare 30-day outcomes by assigned follow-up programme, regardless of attendance.",
      long: tips.feedback,
      did: tips.rollout,
      rd: tips.threshold,
      iv: tips.instrument,
    }[s.design];
  if (s.goal === "detect")
    return {
      row: "Review unusual combinations of symptoms and lab results. Check for coding errors and differences in testing before attributing a pattern to disease.",
      point: "Flag a sudden glucose spike for review against adjacent readings and device logs.",
      episode:
        "Flag a sustained drop in oxygen saturation. Check for sensor displacement and count each verified episode once.",
      shift:
        "A rise in weekly infection reports could reflect an outbreak, increased testing or a change in reporting. Compare counts with a seasonal baseline and check test volume before interpreting the alert.",
    }[s.unit];
  if (s.goal === "predict" && s.target === "binary" && s.trace === "ecg")
    return "Using a recording from each patient, predict whether atrial fibrillation is present. Verify labels against independent rhythm review.";
  if (s.goal === "predict" && s.target === "binary" && s.inputs.includes("text"))
    return "Use notes available when a blood culture is drawn to predict whether it will grow a pathogen. Exclude later addenda and culture results.";
  if (s.imaging && s.goal === "vision")
    return {
      mask: "Compare predicted regions with expert contours on images from independent patients.",
      box: "Compare predicted and reference bounding boxes for each finding.",
      point: "Measure the distance from each predicted location to its matched reference point.",
    }[s.annotations];
  if (s.imaging && s.goal === "predict")
    return (
      "Compare a model using " +
      selections(s, "imaging")
        .map((k) => imagingTypes[k][0].toLowerCase())
        .join(" and ") +
      " with an appropriate reference model. Evaluate on patients excluded from model development."
    );
  if (s.inputs?.includes("variants") && !s.inputs?.includes("dna"))
    return "Assess whether genotype features improve performance beyond clinical predictors in independent participants.";
  if (s.inputs?.some((k) => ["bulk", "protein", "methyl", "spatial", "metabolite"].includes(k)))
    return "Compare results across independent cohorts and assess whether assay batch explains the observed pattern.";
  if (s.inputs?.includes("micro"))
    return "Compare gut community profiles across independent cohorts. Check whether a model distinguishes the study site instead of the phenotype.";
  if (s.inputs?.includes("dna"))
    return "Compare sequence representations for a prespecified research label. Hold out related sequences together and group by donor when applicable.";
  if (s.goal === "patterns" && s.inputs?.includes("cells"))
    return "Explore cell groups across donors and check whether the structure replicates in a separate donor cohort.";
  if (s.goal === "predict" && s.trace === "ecg" && s.target === "class")
    return "Compare sinus rhythm, atrial fibrillation and other rhythms using electrocardiogram features. Explain the atrial fibrillation output for both patients on the same scale.";
  if (s.goal === "predict")
    return {
      binary:
        "At the time of blood collection, estimate the probability that the culture will grow a pathogen. Define how contaminants are classified and use only information available at collection.",
      class:
        "Predict the organism group from information available at blood collection. Prespecify how to handle mixed cultures.",
      ordinal:
        "Predict infection severity at 48 hours. Define mild, moderate and severe disease before training.",
      continuous:
        "Predict the highest temperature over the next 24 hours of infection. Report errors in degrees Celsius.",
      count: "Predict infection-related admissions per year, accounting for differences in observation time.",
      survival:
        s.compete === "no"
          ? "Estimate all-cause mortality by one year. Check when follow-up ends for each person."
          : "Estimate the risk of infection relapse within one year. Distinguish loss to follow-up from a competing event such as death.",
    }[s.target];
  return {
    forecast:
      s.kind === "real"
        ? "Forecast serum creatinine 48 hours after admission and define how to handle patients without a measurement in that window."
        : "Forecast the number of hospital admissions for influenza at a prespecified horizon using data available at the forecast date.",
    patterns:
      s.explore === "describe"
        ? "Among patients with sepsis, how are admission lactate values distributed, and how often is lactate missing at each hospital?"
        : s.explore === "relations"
          ? "Plot admission lactate against heart rate for patients with sepsis, using one measurement pair per patient."
          : tips.explore,
  }[s.goal];
}

const intervals = {
  regular: "At fixed intervals, such as every hour",
  irregular: "At unequal intervals, such as unscheduled clinic visits",
};
function descriptive(s) {
  return s.goal === "patterns" && ["describe", "relations"].includes(s.explore);
}
const refinements = new Set([
  "rare",
  "support",
  "state",
  "priority",
  "recruitment",
  "horizon",
  "future",
  "action",
  "absent",
]);
function questions(s) {
  let q = [];
  function ask(k, label, choices) {
    // Keep earlier example and saved-plan values readable without offering generic uncertainty.
    if (k !== "overlap" && choices.unknown && s[k] !== "unknown") {
      const { unknown, ...specified } = choices;
      choices = specified;
    }
    q.push({ k, label, choices, optional: refinements.has(k) });
  }
  const yes = { yes: "Yes", no: "No", unknown: "Not assessed" };
  ask("goal", "What is your main research question?", goals);
  if (!s.goal) return q;
  if (s.goal === "effect") {
    causalQuestions(s, ask);
    return q;
  }
  if (s.goal === "predict") {
    ask(
      "target",
      "What is the outcome?",
      Object.fromEntries(Object.entries(targets).map(([k, v]) => [k, v[0]])),
    );
    if (s.target === "binary")
      ask(
        "follow",
        "Is follow-up long enough to determine whether the event occurred by the specified time?",
        {
          yes: "Yes, or the outcome is measured at a single assessment",
          no: "No, some patients were last observed before that time without a recorded event",
          unknown: "Not assessed",
        },
      );
    if (s.target === "survival") ask("compete", "Can another event prevent the event of interest?", yes);
    if (s.target === "binary" && ["no", "unknown"].includes(s.follow)) return q;
    if (s.target === "survival" && s.compete === "unknown") return q;
    ask("labels", "For which cases has the outcome been verified?", {
      all: "All cases",
      some: "Some but not all cases",
      none: "No cases",
    });
    if (s.labels === "none") return q;
    if (s.target === "binary")
      ask("recruitment", "How were participants or records sampled?", {
        consecutive: "Selection independent of outcome status",
        caseControl: "Selection by outcome status, as in a case-control study",
        other: "Combination of outcome-based and other sampling schemes",
      });
    if (["binary", "class"].includes(s.target))
      ask("rare", "Will you evaluate performance for an infrequent outcome category separately?", yes);
  }
  if (s.goal === "forecast") {
    ask("series", "How many time series will you forecast?", {
      one: "One time series, such as daily admissions to one hospital",
      panel: "Multiple time series, such as daily admissions at each hospital",
    });
    ask("sampling", "When are observations recorded?", intervals);
    ask("horizon", "How many forecast horizons will you evaluate?", {
      one: "One horizon, such as 7 days ahead",
      many: "Multiple horizons, such as 1, 3 and 7 days ahead",
    });
    if (s.sampling !== "irregular")
      ask("season", "Do values follow a repeating calendar pattern, such as a weekly cycle?", yes);
    ask("future", "Which additional predictors will be available when you issue the forecast?", {
      known: "At least one predictor has known future values",
      past: "Only past measurements available",
      none: "No additional predictors",
    });
    ask("kind", "What will you forecast for each interval?", {
      real: "Continuous values",
      counts: "Number of events",
      sparse: "Whether any event occurs and, if so, the number of events",
    });
  }
  if (s.goal === "detect") {
    ask("unit", "What could be anomalous?", {
      row: "Individual record with an unusual combination of findings",
      point: "Time point · unexpected glucose reading",
      episode: "Episode · sustained fall in oxygen saturation",
      shift: "Change in the distribution of observations, such as an increase in infection reports",
    });
    if (s.unit !== "shift")
      ask("truth", "Which data can you use to identify anomalies?", {
        both: "Verified normal and anomalous examples",
        normal: "Verified normal examples only",
        mixed: "Unlabelled observations only",
      });
    ask("action", "How will flags be reviewed?", {
      batch: "Retrospective review",
      live: "As observations arrive",
    });
  }
  if (s.goal === "patterns")
    ask("explore", "What is the primary objective of the exploratory analysis?", {
      describe: "Describe distributions and missing data",
      relations: "Explore relationships between variables",
      groups: "Identify subgroups by similarity between observations",
      map: "Reduce the number of dimensions while preserving structure",
      density: "Identify dense regions separated by low-density regions",
    });
  if (descriptive(s)) return q;
  if (s.goal === "vision")
    ask("annotations", "What type of reference annotation defines the finding?", {
      mask: "Pixel or voxel masks",
      box: "Bounding boxes",
      point: "Point annotations",
      ...(s.annotations === "label" ? { label: "Image-level labels only" } : {}),
      ...(s.annotations === "none" ? { none: "Annotations pending" } : {}),
    });
  if (s.goal === "vision" && ["label", "none"].includes(s.annotations)) return q;
  if (["predict", "patterns"].includes(s.goal) || (s.goal === "detect" && s.unit === "row"))
    ask("inputs", "Which data will you analyse? Select all that apply.", modes);
  const usesInputs = q.some((o) => o.k === "inputs");
  if (s.goal === "vision" || (usesInputs && s.inputs?.includes("image")))
    ask(
      "imaging",
      "Which imaging methods were used? Select all that apply.",
      Object.fromEntries(Object.entries(imagingTypes).map(([k, v]) => [k, v[0]])),
    );
  if (usesInputs && s.inputs?.some((k) => ["dna", "variants"].includes(k)))
    ask(
      "assay",
      "What is the primary source of the genomic data?",
      Object.fromEntries(
        Object.entries(assayTypes)
          .filter(([k]) => k !== "array" || !s.inputs.includes("dna"))
          .map(([k, v]) => [k, v[0]]),
      ),
    );
  if (q.some((o) => o.k === "inputs") && s.inputs?.includes("signal")) {
    ask("trace", "Which time series are you analysing?", {
      ecg: "Electrocardiogram (ECG)",
      eeg: "Electroencephalogram (EEG)",
      vitals: "Repeated vital signs or lab values",
      other: "Other sampled signals",
    });
    ask("sampling", "When are observations recorded?", intervals);
  }
  if (q.some((o) => o.k === "inputs") && s.inputs?.length > 1)
    ask("absent", "Could a data source be missing when the method is applied?", yes);
  if (s.goal === "predict")
    ask("priority", "What should the prediction support? Select all that apply.", {
      risk: "Estimate an absolute risk or value",
      rank: "Prioritise cases for review",
      transparent: "Explain individual predictions",
    });
  if (["predict", "forecast"].includes(s.goal))
    ask(
      "quality",
      "Have you verified the outcome definition and the availability of each predictor at prediction time?",
      {
        yes: "Yes",
        no: "No",
      },
    );
  if (s.quality === "no") return q;
  ask(
    "unitSplit",
    s.series === "one"
      ? "What should the evaluation represent?"
      : "Which settings should the evaluation cover? Select all that apply.",
    s.goal === "forecast" && s.series === "one"
      ? {
          later: "Later observations in this time series",
          other: "Independent time series from other patients or sites",
        }
      : s.goal === "forecast"
        ? {
            later: "Later observations in the same time series",
            repeat: "New patients",
            site: "New hospitals",
          }
        : {
            new: "New independent patients or cases, one observation each",
            repeat: "New patients, repeated observations per patient",
            later: "Later observations from the same patients or sites",
            site: "A different hospital or site",
          },
  );
  if (s.unitSplit === "other" && s.series === "one") return q;
  if (
    (s.goal === "forecast" && s.sampling === "regular") ||
    (s.goal === "predict" &&
      s.inputs?.includes("table") &&
      ["binary", "class", "continuous"].includes(s.target))
  )
    ask("support", "Does the sample size assessment support comparing additional models?", {
      limited: "No, omit additional models",
      reviewed: "Yes, include additional models",
      unknown: "Not assessed",
    });
  ask("state", "Did internal validation meet the prespecified performance criteria?", {
    start: "Internal validation has not been performed",
    pass: "Met the prespecified criteria",
    fail: "Did not meet the prespecified criteria",
  });
  return q;
}
const baseCase = {
  goal: "predict",
  priority: "risk",
  quality: "yes",
  target: "binary",
  follow: "yes",
  labels: "all",
  inputs: ["table"],
  unitSplit: "new",
  support: "limited",
  state: "start",
};
const examples = {
  clinic: [
    "Clinic visits",
    {
      goal: "predict",
      priority: "risk",
      quality: "yes",
      target: "binary",
      follow: "yes",
      labels: "all",
      inputs: ["table"],
      unitSplit: "new",
      support: "limited",
      state: "start",
    },
  ],
  culture: ["Blood culture positivity", { ...baseCase, recruitment: "consecutive", support: undefined }],
  rareReview: [
    "Rare disease chart review",
    {
      goal: "detect",
      unit: "row",
      truth: "mixed",
      action: "batch",
      inputs: ["table"],
      unitSplit: "new",
      state: "start",
    },
  ],
  repeat: ["Repeat visits", { ...baseCase, unitSplit: "repeat" }],
  bp: ["Blood pressure", { ...baseCase, target: "continuous", support: "reviewed" }],
  relapse: [
    "Time to relapse before death",
    { ...baseCase, target: "survival", compete: "yes", support: "reviewed" },
  ],
  visits: ["Admission counts", { ...baseCase, target: "count", support: "reviewed" }],
  severity: ["Severity grades", { ...baseCase, target: "ordinal", support: "reviewed" }],
  phenotype: [
    "Patient subgroups",
    { goal: "patterns", explore: "groups", inputs: ["table"], unitSplit: "site", state: "start" },
  ],
  notes: [
    "Clinical notes",
    { ...baseCase, inputs: ["text"], rare: "yes", priority: "transparent", support: "reviewed" },
  ],
  rhythm: [
    "Electrocardiogram classes",
    {
      goal: "predict",
      target: "class",
      labels: "all",
      rare: "yes",
      inputs: ["signal", "table"],
      trace: "ecg",
      sampling: "regular",
      absent: "no",
      unitSplit: "repeat",
      priority: "transparent",
      quality: "yes",
      support: "reviewed",
      state: "start",
    },
  ],
  beds: [
    "Bed demand",
    {
      goal: "forecast",
      quality: "yes",
      series: "one",
      sampling: "regular",
      horizon: "many",
      season: "yes",
      future: "known",
      kind: "counts",
      unitSplit: "later",
      support: "reviewed",
      state: "start",
    },
  ],
  monitor: [
    "Sensor alerts",
    { goal: "detect", unit: "episode", truth: "normal", action: "live", unitSplit: "repeat", state: "start" },
  ],
  scan: [
    "Image masks",
    {
      goal: "vision",
      annotations: "mask",
      imaging: "ct",
      unitSplit: "site",
      support: "limited",
      state: "start",
    },
  ],
  combined: [
    "Multimodal risk",
    {
      goal: "predict",
      priority: "risk",
      quality: "yes",
      target: "survival",
      compete: "yes",
      labels: "all",
      inputs: ["table", "image", "text"],
      imaging: "ct",
      absent: "yes",
      unitSplit: "site",

      state: "start",
    },
  ],
  genetics: [
    "Deoxyribonucleic acid (DNA) sequences",
    { ...baseCase, inputs: ["dna"], assay: "genome", unitSplit: "site", support: "reviewed" },
  ],
  gut: ["Gut microbiome", { ...baseCase, inputs: ["micro"], unitSplit: "site", support: "reviewed" }],
  cells: [
    "Single-cell ribonucleic acid (RNA)",
    { goal: "patterns", explore: "groups", inputs: ["cells"], unitSplit: "repeat", state: "start" },
  ],
  effects: [
    "Treatment effects",
    {
      goal: "effect",
      design: "observed",
      protocol: "yes",
      estimand: "subgroup",
      endpoint: "binary",
      overlap: "yes",
    },
  ],
};
function plan(s) {
  let steps = [],
    warnings = [],
    sources = new Set(),
    hold = false,
    title = "";
  const add = (a, b) => steps.push([a, b]),
    warn = (t) => warnings.push(t),
    ref = (...a) => a.forEach((k) => sources.add(k));
  function finish() {
    return { title, steps, warnings, sources: [...sources], hold };
  }
  function stop(t, b) {
    title = t;
    hold = true;
    add("Resolve this first", b);
    return finish();
  }
  const g = s.goal;
  if (g === "effect") return causalPlan(s);
  if (descriptive(s)) {
    ref("eda", "dataQuality");
    title = s.explore === "describe" ? "Distributions and missing data" : "Relationships between variables";
    add(
      "Define the unit of analysis",
      "Count patients and visits separately. Decide whether each patient or each visit should contribute equally.",
    );
    if (s.explore === "describe") {
      add(
        "Summarise the data",
        "Report counts and percentages for categories. Plot numerical distributions and report their centre and spread in the original units.",
      );
      add(
        "Check missing data",
        "Report the number missing and the denominator for each variable. Compare missingness by site or time period and distinguish unmeasured values from zeros.",
      );
    } else {
      add(
        "Compare variables",
        "Use scatter plots for two measurements, box plots for measurements across groups and cross-tabulations for two categorical variables. Report how many observations contribute to each comparison.",
      );
      add(
        "Check interpretation",
        "Examine unusual values and differences by site or time. Account for repeated observations and avoid interpreting an exploratory association as a causal effect.",
      );
    }
    return finish();
  }
  if (s.quality === "no")
    return stop(
      "Resolve data definitions",
      "Check the data dictionary, units, duplicated observations, missing codes and time stamps against the study protocol. Document unresolved checklist items. A checklist score cannot establish that the target or timing is valid.",
    );
  if (g === "predict") {
    ref("clinical");
    if (selections(s, "unitSplit").some((key) => ["site", "later"].includes(key)) || s.state === "pass")
      ref("external");
    if (s.rare === "yes" && s.target === "binary") ref("rarePR");
    if (["binary", "survival"].includes(s.target)) ref("size");
    const specific = {
      ordinal: "ordinalReading",
      class: "multiclassReading",
      count: "countReading",
      continuous: "continuousReading",
      survival: "survivalReading",
    }[s.target];
    if (specific) ref(specific);
    if (s.labels === "none")
      return stop(
        "Obtain reference outcomes",
        "Plan how to measure or verify the outcome before developing or evaluating a prediction model.",
      );
    if (s.target === "binary" && s.follow !== "yes")
      return stop(
        "Resolve incomplete follow-up",
        "An event indicator alone does not establish a fixed-horizon outcome. Do not code a person lost to follow-up as event-free. Check dates, event status and censoring. Consider the time-to-event path if that information exists.",
      );
    if (s.target === "binary" && !s.recruitment && selections(s, "priority").includes("risk"))
      add(
        "Participant selection",
        "Check whether sampling depended on the outcome before estimating absolute risk.",
      );
    if (s.target === "binary" && s.recruitment) {
      if (s.recruitment === "caseControl") {
        warn(
          "Outcome-based sampling changes the case fraction. Do not interpret it as population prevalence or report uncorrected absolute risks, predictive values or net benefit.",
        );
        add(
          "Account for case selection",
          "Document the source population, selection probabilities and any matching. Use design-appropriate estimation. For simple case-control sampling, assess whether weighting or recalibration using reliable population information is justified. Evaluate calibration and clinical utility in a representative sample.",
        );
      } else if (s.recruitment === "other")
        add(
          "Participant selection",
          "Establish how participants entered the sample before interpreting absolute risks. Check selection, referral and testing patterns against the intended population.",
        );
      else
        add(
          "Check eligibility",
          "Compare included and excluded patients. Assess whether referral or testing criteria restrict the population to which predictions apply.",
        );
    }
    if (s.labels === "some")
      warn(
        "Compare labelled and unlabelled samples for selection bias. Reserve independently verified outcomes for evaluation.",
      );
    const [label, base, alt, metric] = targets[s.target];
    title = base;
    add(
      "Define the prediction",
      "Specify who is eligible, the index time, observation window and outcome horizon. Exclude predictors unavailable at the index time, including realised follow-up duration and retrospective codes.",
    );
    if (s.target === "survival" && s.compete !== "no") {
      ref("competing", "competingValidation");
      title = "Competing-risk assessment";
      add(
        "Clarify the estimand",
        s.compete === "yes"
          ? "For absolute risk, estimate cumulative incidence with Aalen–Johansen as a reference. Compare cause-specific models for all causes combined into cumulative incidence or a Fine–Gray model for the event of interest."
          : "Determine which events preclude the endpoint before fitting. For absolute risk with competing events, use cumulative incidence rather than one minus Kaplan–Meier.",
      );
      if (s.compete === "unknown")
        return stop(
          "Clarify competing events",
          "Specify the endpoint and any events that make it impossible before selecting an estimator or evaluation metric.",
        );
    } else add("Fit a reference model", base + ". " + alt);
    if (s.rare === "yes")
      add(
        "Preserve prevalence",
        "Keep the evaluation sample representative. Restrict class balancing to training folds. Account separately for the sampling design in evaluation. Check probability calibration after any prevalence change.",
      );
    add("Measure performance", metric);
    if (s.target === "binary" && selections(s, "priority").includes("risk"))
      add(
        "If risk will trigger action",
        "Specify the action and clinically plausible thresholds. On representative evaluation data, compare net benefit with acting on everyone, acting on no one and current practice. Report uncertainty and check calibration in prespecified groups.",
      );
    if (selections(s, "priority").includes("transparent")) {
      ref("caution");
      add(
        "Explain a prediction for two patients",
        "Use held-out cases, a common reference population and the same output scale. " +
          (s.target === "class"
            ? "Choose the same class for both patients. "
            : s.target === "survival"
              ? "Choose the same event, time horizon and risk definition for both patients. A hazard score is different from absolute risk. "
              : s.target === "ordinal"
                ? "Use the same cumulative probability threshold. "
                : s.target === "count"
                  ? "Compare rates at the same exposure. "
                  : "") +
          "Compare local contributions feature by feature. With Shapley additive explanations (SHAP), verify that the reference plus all contributions reconstructs the model output. Correlated variables may share attribution. Check stability across folds and plausible reference groups.",
      );
      if (s.target === "binary" || s.target === "class")
        add(
          "Illustrative comparison",
          "Suppose the reference probability is 20%. For patient A, the first feature adds 10 percentage points and all others add 5, giving 35%. For patient B, the same feature adds 2 and the rest subtract 4, giving 18%. Of the 17-point gap, 8 points come from the first feature and 9 from the others. Do not apply this arithmetic to log odds or infer a treatment effect.",
        );
      add(
        "Interpretation limits",
        "Feature contributions explain the fitted model. They do not establish why a patient experienced an outcome or what an intervention would change.",
      );
    }
    const priorities = {
      risk: "Evaluate the predictions on their original scale. Compare observed and predicted values across clinically relevant ranges and subgroups.",
      rank: "Define a review capacity and a priority criterion. Measure how many relevant cases are captured at that capacity and examine missed cases.",
      transparent:
        "Start with a sparse model or additive effects. Check coefficient or explanation stability across resamples. An association is not a causal explanation.",
    };
    if (s.priority)
      add(
        "Match the intended use",
        selections(s, "priority")
          .map((key) => priorities[key])
          .join(" "),
      );
  }
  if (g === "forecast") {
    ref("forecast");
    if (s.kind === "counts" || s.kind === "sparse") ref("forecastScore");
    title = s.season === "yes" ? "Seasonal naïve forecast" : "Last-observation forecast";
    if (s.series === "one" && s.unitSplit !== "later")
      return stop(
        "Check the evaluation target",
        "A single time series supports evaluation at later times. To test transfer to new patients or sites, obtain separate series from those units.",
      );
    if (s.sampling === "irregular") ref("visits");
    if (s.sampling === "irregular") {
      title = "Define forecast times first";
      add(
        "Respect irregular sampling",
        "Specify the forecast horizon in elapsed time and define the window for observing the outcome. Assess whether visit timing depends on disease severity. Compare the last available observation with a continuous-time state-space model suited to the outcome. Record gaps and measurement frequency. If aggregating to a grid, use past-only bins and distinguish no observation from zero.",
      );
    } else {
      add(
        "Specify a reference forecast",
        s.season === "yes"
          ? "Predict the value from the same phase of the last available cycle. For daily beds and a weekly cycle, use the most recent observed matching weekday. Also test the last value."
          : "Carry the last value forward. Inspect trends and possible cycles on training data before adding drift or seasonal terms.",
      );
      add(
        "Compare parsimonious alternatives",
        s.kind === "real"
          ? "Compare exponential smoothing and autoregressive integrated moving average models. Inspect residual autocorrelation. Add seasonal terms only if repeated cycles are available."
          : s.kind === "counts"
            ? "Compare a lagged Poisson model with negative binomial regression for overdispersion. Preserve non-negative expected counts."
            : "Use a two-part model for any event and the count conditional on at least one event. Assess probability calibration and count errors separately. For intermittent counts, compare overall count forecasts with a zero forecast and a Croston-type method.",
      );
    }
    if (s.sampling === "regular" && s.support === "reviewed") {
      ref("lags");
      add(
        "Test a nonlinear forecast",
        "Compare gradient boosting on past lags, shifted rolling summaries and calendar features against the same baseline origins. Choose the loss for the target scale. Tune depth and lag length on earlier windows only.",
      );
    }
    if (s.series === "panel")
      add(
        "Compare separate and pooled models",
        s.sampling === "irregular"
          ? "Compare individual and pooled models that account for elapsed time. Report errors for each time series and overall."
          : "Compare separate models for each time series with a shared lag-based model. Construct lags within each series. Report unit-level and pooled error so large units cannot hide poor transfer.",
      );
    if (s.sampling === "irregular" && s.kind !== "real")
      add(
        "Handle counts",
        "Use an exposure-aware count observation model and separate measurement gaps from zero events.",
      );
    if (s.future)
      add(
        "Construct predictors",
        {
          known:
            "Include only covariates actually known at the origin, such as calendar indicators. Archive the version available then.",
          past: "Lag predictors or forecast them within each training window. Never substitute their realised future values.",
          none: "Use only observations available at the forecast origin. Define lookback windows in elapsed time.",
        }[s.future],
      );
    add(
      "Backtest chronologically",
      ({
        one: "At each forecast origin, evaluate the same prespecified time ahead.",
        many:
          s.sampling === "irregular"
            ? "Evaluate each elapsed time separately using prespecified observation windows. Report how many outcomes were observed."
            : "Compare a separate model for each horizon with repeated one-step forecasts using predicted values for unavailable lags.",
      }[s.horizon] || "") +
        " Refit on expanding or sliding windows and score each horizon separately. Keep the final period untouched.",
    );
    add(
      "Quantify error",
      "Report mean absolute error and bias by horizon plus prediction interval coverage and width. Use scaled errors only with a non-zero training denominator. Avoid percentage errors around zero.",
    );
  }
  if (g === "detect") {
    if (s.unit === "shift") ref("shiftReview", "outbreak");
    else if (s.truth !== "both") ref("outlier");
    if (s.unit === "row" && s.inputs?.includes("table")) ref("caseFinding");
    if (s.truth === "both") ref("rarePR");
    if (s.unit === "shift") {
      title = "Distribution shift monitoring";
      add(
        "Establish a reference",
        "Freeze a representative reference window. Compare missingness, category frequencies and distributions by site and device. Check coding or unit changes first.",
      );
      add(
        "Monitor change",
        "Compare rolling quantiles or proportions with historical variation. For infection surveillance, compare weekly counts with a seasonal baseline and check changes in testing volume. For gradual shifts consider a cumulative sum chart. Calibrate thresholds on stable windows, accounting for repeated tests.",
      );
      add(
        "Audit alerts",
        "Replay known changes. Measure detection delay and false alarms per stable period. Check downstream performance when labels arrive. A shift alone does not demonstrate harm.",
      );
    } else {
      const temporal = s.unit !== "row";
      if (temporal) ref("forecast");
      if (s.unit === "episode") ref("episodes");
      if (s.unit === "row" && s.inputs?.includes("table")) {
        add(
          "Decide whether you need case finding",
          "An unusual combination of diagnoses or laboratory results can prompt a chart review. A rare disease may also resemble common conditions. For a named disease with confirmed cases and suitable controls, compare a supervised prediction model with explicit clinical criteria. Verify flags independently and sample unflagged records to assess missed cases.",
        );
      }
      title =
        s.truth === "both"
          ? "Supervised anomaly detection"
          : s.truth === "normal"
            ? "Novelty detection"
            : temporal
              ? "Residual-based screening"
              : "Outlier screening";
      add(
        "Define a flag",
        temporal
          ? "Define the reference period, expected cycles and a training-only baseline. Compare each value with a past-only forecast and scale residuals using a robust estimate of dispersion. Check zero dispersion separately."
          : "Start with explicit plausibility rules and robust deviations from training medians. Verify units and stratify by meaningful reference groups.",
      );
      add(
        "Choose a comparator",
        {
          both: "Compare a threshold rule with a penalised classifier using independently confirmed labels. Separate tuning and evaluation by unit or episode.",
          normal:
            "Fit a one-class support vector machine or novelty-mode Local Outlier Factor on verified normal examples only. Score unseen examples. Use a held-out normal set to estimate false alarms.",
          mixed:
            "Compare robust screening with Isolation Forest. Investigate contamination and masking. Treat the score as review priority, never a diagnosis.",
        }[s.truth],
      );
      if (s.unit === "episode")
        add(
          "Define event matching",
          "Specify minimum duration, allowed gaps and an onset tolerance. Merge adjacent flags, match alerts to adjudicated episodes once and report alert delay. Keep entire episodes together.",
        );
      add(
        "Audit the review queue",
        (s.truth === "both"
          ? "Measure precision, recall and false alerts at a prespecified review capacity."
          : "Review samples of both flagged and unflagged observations. Without verified positives, sensitivity cannot be estimated from the scores alone.") +
          (temporal
            ? " Count false alarms per monitored time unit and report exposure."
            : " Record the fraction sent for review."),
      );
    }
    if (s.action)
      add(
        "Choose the operating point",
        s.action === "live"
          ? "Replay the stream in arrival order. Freeze thresholds before testing and log delays, repeated alerts and drift."
          : "Choose a review budget on development data and audit a separate batch. Check flags with a domain expert before any exclusion.",
      );
  }
  if (g === "patterns") {
    if (s.explore === "map") ref("pcaReview");
    else ref("clusterStability", "cluster");
    title = { groups: "Cluster analysis", map: "Dimension reduction", density: "Density-based clustering" }[
      s.explore
    ];
    add(
      "Define similarity",
      "Choose the observational unit. Examine missingness and redundant variables. Scale continuous features and justify the distance. For mixed variables, consider Gower dissimilarity with medoids.",
    );
    add(
      "Compare structure",
      {
        groups:
          "For scaled numeric variables compare k-means with hierarchical clustering. Vary cluster count and initialisation. Investigate whether site or missingness drives membership.",
        map: "Start with principal component analysis for scaled numeric features. Check variance explained and loadings. Compare a nonlinear embedding across seeds and neighbourhood sizes. Visual separation alone cannot establish subgroups.",
        density:
          "Compare density-based spatial clustering of applications with noise (DBSCAN) across neighbourhood radii and minimum group sizes. Inspect the proportion labelled noise and sensitivity to feature scaling. Noise points are not necessarily errors.",
      }[s.explore],
    );
    add(
      "Check stability",
      s.explore === "map"
        ? "Check reconstruction error on held-out data when the method supports reconstruction. Compare neighbourhood preservation across resamples."
        : "Compare assignments on common observations across resamples with the adjusted Rand index. Use silhouette only with a suitable distance. Seek independent replication before naming phenotypes.",
    );
  }
  if (g === "vision") {
    ref("image");
    if (["none", "label"].includes(s.annotations))
      return stop(
        "Localisation labels needed",
        s.annotations === "label"
          ? "Image-level labels can support image classification. For direct assessment of localisation, obtain independently reviewed points, boxes or masks."
          : "Define an annotation guide, obtain repeated expert annotations on a subset and reserve independent cases for evaluation.",
      );
    const [name, base, metric] = {
      mask: [
        "Semantic segmentation",
        "Compare thresholding where meaningful with U-Net or nnU-Net. Use 3D context when volume spacing and memory permit.",
        "Report per-case Dice and a boundary distance in physical units. Prespecify handling of empty masks and small structures.",
      ],
      box: [
        "Object detection",
        "Compare a simple candidate generator with a detector such as a faster region-based convolutional neural network (Faster R-CNN). Define overlap and one-to-one matching rules.",
        "Report average precision at stated overlap thresholds and lesion sensitivity at fixed false positives per scan.",
      ],
      point: [
        "Point localisation",
        "Compare local maxima with heatmap regression. Specify a matching radius in physical units and match each point once.",
        "Report localisation error, sensitivity and false positives per image. Do not treat point labels as segmentation masks.",
      ],
    }[s.annotations];
    title = name;
    add(
      "Prepare images",
      "Split by patient before extracting patches. Standardise orientation and spacing, verify mask alignment where relevant and restrict augmentation to plausible training transformations.",
    );
    add("Compare methods", base);
    add(
      "Evaluate by patient",
      metric + " Examine disagreement between annotators and performance by scanner.",
    );
  }
  for (const key of selections(s, "imaging")) add(...imagingTypes[key]);
  if (s.assay) add(...assayTypes[s.assay]);
  if (omicsKeys.filter((k) => s.inputs?.includes(k)).length > 1)
    add(
      "Integrate molecular measurements",
      "Match assays by participant and collection time. Compare individual assays and combined models on the same held-out participants.",
    );
  if (s.inputs) {
    if (s.inputs.includes("signal") && s.sampling === "irregular" && s.trace === "vitals") ref("visits");
    if (s.inputs.includes("signal"))
      add(
        "Prepare the time series",
        s.sampling === "regular"
          ? {
              ecg: "Verify lead placement, sample rate and artefacts. Review detected R peaks before measuring intervals between successive R peaks and heart rate variability. Keep all recordings from one patient together for new-patient evaluation.",
              eeg: "Verify electrode labels, referencing, sample rate and artefacts. Define epochs around the event of interest and compare spectral band power with learned features. Avoid leakage between adjacent epochs.",
              vitals:
                "For hourly vital signs, compare past-only lags, trends, minima and variability. Distinguish a carried-forward value from a new measurement.",
              other:
                "Record sampling rate and units. Define window length and overlap. Verify filters and avoid using future samples for real-time predictions.",
            }[s.trace]
          : "Record elapsed time between observations and examine why intervals vary. Distinguish dropped samples from deliberately irregular measurements. Keep missingness distinct from a measured zero.",
      );
    for (const key of s.inputs) {
      const phrase = {
        table:
          "Check units and predictor availability. Fit imputation, category encoding and scaling on training data. Exclude patient IDs from predictors.",
        image:
          "Group scans by patient. Check acquisition protocol. Compare prespecified image measurements with embeddings from a pretrained ResNet or DenseNet. Apply plausible augmentation only during training.",
        text: "Remove identifiers and text added after the analysis cutoff. Compare word or character term frequency–inverse document frequency with contextual embeddings from a language-matched clinical transformer. Check for copied notes across splits.",
        signal:
          (s.sampling === "regular"
            ? "Define windows and sampling frequency. Compare amplitude, variability and frequency-band features with a temporal convolutional or recurrent encoder."
            : "Include time gaps and observation masks. Compare elapsed-time summaries with a time-aware recurrent encoder. Avoid interpolation across the prediction boundary.") +
          " Keep overlapping windows together.",
        variants:
          "Check allele orientation, missing genotypes and population structure. Keep related participants together. A genotype matrix is not a nucleotide sequence.",
        bulk: "Document whether entries are counts or normalised expression. Check sample and batch effects. Estimate data-dependent transformations within training folds.",
        methyl: "Record the measurement scale and platform. Assess tissue composition and batch effects.",
        protein:
          "Record the assay platform and units. Distinguish values below detection limits from missing assays.",
        metabolite:
          "Document measurement units, detection limits and analytical batches. Assess variation across collection sites.",
        spatial:
          "Preserve spatial coordinates. Keep sections and spots from each donor together when evaluating generalisation to new donors.",
        micro:
          "Confirm whether entries are counts or proportions and how taxa were defined. Account for compositional structure and zeros. Review study, sequencing platform and batch effects before pooling.",
        cells:
          "Review cell annotations, donor counts, tissue and batch. Partition by donor before learning transformations. Cells from the same donor do not constitute independent patients.",
        dna: "Check sequence quality, orientation and length. Compare normalised k-mer counts with a pretrained genomic encoder. Keep related sequences together and investigate batch effects.",
      }[key];
      add(key === "signal" ? "Extract temporal features" : modes[key] + " preparation", phrase);
    }
    if (
      s.inputs.includes("table") &&
      g === "predict" &&
      ["binary", "class", "continuous"].includes(s.target) &&
      s.support === "reviewed"
    ) {
      ref("foundation");
      add(
        "Optional tabular comparator",
        "For a supported classification or regression task, consider TabPFN. Verify model limits, licence, pretraining overlap and performance against the same baseline on identical splits.",
      );
    }
    if (s.inputs.length > 1) {
      ref("fusion");
      add(
        "Test multimodal value",
        "Evaluate each modality separately, then concatenate scaled features or embeddings." +
          (g === "predict"
            ? " Compare late fusion using out-of-fold predictions for the combiner."
            : " Compare results with and without each modality.") +
          (!s.absent
            ? " Check which modalities will be available at use time."
            : s.absent === "no"
              ? " Verify this availability assumption at deployment."
              : " Evaluate absent modalities explicitly and specify a fallback for each available combination."),
      );
    }
  }

  if (s.unitSplit) {
    if (g === "predict" && selections(s, "unitSplit").some((v) => ["repeat", "site"].includes(v)))
      ref("grouped");
    if (g === "predict" && selections(s, "unitSplit").includes("repeat")) ref("identity");
    const partitions = {
      new: "Verify the independent unit. Unique visit or recording identifiers do not establish unique patients. Use patient-level resampling for internal validation when predicting for new patients. Keep all derived samples from each person together.",
      repeat:
        "Keep all records from one patient in the same partition. Resample patients when estimating uncertainty. Define whether performance is per patient or per observation and how multiple predictions are combined.",
      later:
        "Use chronological splits. Allow only history available at the cutoff and remove training examples whose target window extends into evaluation.",
      site: "Reserve entire sites for evaluation. Check case mix, acquisition differences and patients appearing at multiple sites.",
    };
    const settings = selections(s, "unitSplit");
    const split =
      (settings.length > 1 ? "Report each evaluation separately. " : "") +
      settings.map((key) => partitions[key]).join(" ");
    add(
      "Partition before preprocessing",
      split +
        ((g === "forecast" || (g === "detect" && s.unit !== "row")) && !settings.includes("later")
          ? " Preserve time order within each partition."
          : "") +
        " Estimate all learned transformations within training folds.",
    );
  }
  if (s.state === "fail")
    add(
      "Reassess or stop",
      "Check label quality, leakage, data coverage and baseline errors. Prespecify any revisions. Reusing the test set for tuning invalidates an independent evaluation.",
    );
  else if (s.state === "pass")
    add(
      "Confirm independently",
      "Prespecify the full protocol, including thresholds. Evaluate on independent data, report uncertainty and assess relevant subgroups. Passing internal criteria does not establish clinical utility.",
    );
  else
    add(
      "Before comparisons",
      "Define acceptable error, uncertainty and subgroup performance in advance. Use development data for selection. Reserve an independent assessment when feasible.",
    );
  const order = (t) =>
    t.startsWith("Define the prediction") || t === "Clarify the estimand"
      ? 0
      : t.startsWith("Partition")
        ? 1
        : t.endsWith(" preparation") ||
            t === "Extract temporal features" ||
            t === "Prepare the time series" ||
            t === "Prepare images" ||
            t === "Construct predictors"
          ? 2
          : t.startsWith("Explain a prediction") || t === "Illustrative comparison"
            ? 5
            : t.startsWith("Measure performance") ||
                t.startsWith("Match the intended") ||
                t.startsWith("Quantify error")
              ? 5
              : t === "Reassess or stop" || t === "Confirm independently" || t === "Before comparisons"
                ? 6
                : 3;
  steps.sort((a, b) => order(a[0]) - order(b[0]));
  return finish();
}
const supplemental = { imaging: "otherImaging", priority: "otherPriorities", unitSplit: "otherSettings" };
function selections(s, key) {
  const extras = s[supplemental[key]];
  return [s[key], ...(Array.isArray(extras) ? extras : [])].filter(Boolean);
}
function visible(s) {
  const out = {};
  for (const { k, choices } of questions(s)) {
    if (k === "inputs") {
      const a = Object.keys(choices).filter((v) => s.inputs?.includes(v));
      if (a.length) out.inputs = a;
    } else if (Object.hasOwn(choices, s[k])) {
      out[k] = s[k];
      if (Object.hasOwn(supplemental, k) && !(k === "unitSplit" && choices.other)) {
        const values = selections(s, k);
        const extra = Object.keys(choices).filter(
          (v) =>
            v !== s[k] &&
            values.includes(v) &&
            !(v === "new" && values.includes("repeat")) &&
            !(v === "repeat" && s[k] === "new"),
        );
        if (extra.length) out[supplemental[k]] = extra;
      }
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
    "Patient identifiers",
    "Check for missing or repeated identifiers. For genuine repeat visits, group by patient when testing on new patients. A visit identifier alone may not identify repeat patients.",
  ],
  [
    "Character encoding",
    "Verify that importing the data preserves characters and category labels, including non-English text.",
  ],
  [
    "Duplicates",
    "Resolve duplicate rows or columns and keep copies out of separate training and test partitions.",
  ],
  ["Identifier layout", "Verify the identifier role. Moving the identifier column changes only the layout."],
  [
    "Outcome layout",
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
    "Review out-of-range values against source records and reference units before transforming them.",
  ],
  [
    "Category dictionary",
    "Resolve unlisted labels. Plan for unseen levels at validation and fit encoders on training data.",
  ],
  [
    "Rare categories",
    "Check level frequencies within training folds. Do not merge meaningful subgroups solely to raise a score.",
  ],
  [
    "Correlated predictors",
    "Investigate duplicated measurements or leakage. Consider regularisation and check the stability of explanations.",
  ],
  [
    "Extreme values",
    "Adjudicate flags before exclusion. Rare true measurements can be clinically important.",
  ],
  ["Dates and times", "Verify time zones, event order and availability at the analysis cutoff."],
  ["Decimal notation", "Check parsing with examples from each data source."],
  [
    "Language",
    "Check language coverage and validate translations. Preserve the source text where permitted.",
  ],
  ["Terminology", "Document coding systems, mappings and versions."],
  [
    "Consistency over time",
    "Check for definition changes across sites or eras and evaluate temporal or site transfer.",
  ],
  ["Data errors", "Resolve implausible records against the source and document corrections."],
  [
    "Informative missingness",
    "Distinguish not requested, not available and not applicable. Check whether the observation process changes by site.",
  ],
  [
    "Irrelevant fields",
    "Exclude identifiers and variables unavailable at prediction time. Keep grouping keys outside the model.",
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
function checklist(code, s, p) {
  if (!/^[PFU]{15}[PFURN]{9}$/.test(code)) return null;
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
    if (n === 15 && s.goal === "detect")
      body =
        "These extremes may be the events you want to detect. Keep them for adjudication and separate sensor artefacts from genuine events.";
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
      c === "U" ? "Unreviewed" : c === "R" ? "Review required" : "Flagged",
      body,
    ]);
  }
  if (!p.hold && result.failed.includes(8) && s.inputs?.includes("table") && s.goal === "predict") {
    for (const id of ["mice", "impute"]) {
      p.tools.push(softwareOption(id));
    }
  }
  return result;
}
function extend(s, p) {
  if (p.hold) return;
  const extra = [];
  function offer(name, detail, ...ids) {
    extra.push([name, detail]);
    for (const id of ids) {
      p.tools.push(softwareOption(id));
    }
  }
  if (s.goal === "forecast" && s.sampling === "regular" && s.support === "reviewed") {
    offer(
      "Optional forecasting foundation models",
      "Compare Chronos or TimesFM with the same naïve baseline over identical forecast origins and horizons. Verify supported context lengths and covariates, possible pretraining overlap and performance around shifts. For counts, examine negative predictions and interval coverage.",
      "chronos",
      "timesfm",
    );
  }
  if (s.goal === "vision" && s.annotations === "mask") {
    offer(
      "Optional prompted segmentation",
      "Compare MedSAM against the reference segmentation method if prompts can be supplied in practice. Document who supplies the bounding box and measure time per case. Boxes derived from held-out masks give an unrealistic advantage over an automated method.",
      "medsam",
    );
  }
  if (s.inputs?.includes("dna")) {
    p.sources.push("ntpaper");
    offer(
      "Language models for deoxyribonucleic acid sequences",
      assist.dna[2] +
        " Confirm the biological unit, label provenance and overlap with pretraining. Compare performance across independent cohorts.",
      "nt",
    );
  }
  if (s.inputs?.includes("micro")) {
    p.sources.push("composition", "mgmpaper", "mgm2paper");
    offer(
      "Microbiome profiles",
      assist.micro[2] +
        " Compare with a composition-aware baseline using the same held-out cohorts. Report unmapped taxa and evaluate sensitivity to zero handling. Raw metagenomic reads require a separate workflow.",
      "mgm",
    );
  }
  if (s.inputs?.includes("cells")) {
    p.sources.push("cellsref");
    offer(
      "Single-cell foundation model",
      assist.cells[2] + " Quantify stability across donors, tissues and batches.",
      "geneformer",
    );
  }
  if (s.inputs?.includes("text") && s.goal === "predict") {
    offer(
      "Optional language model comparison",
      "For example, extract a smoking history documented before the cutoff. Compare rules or term frequency–inverse document frequency with a domain-matched encoder. If testing a large language model, require a structured output, an evidence span and an unknown option. Check negation, dates and hallucinations against independent annotations. Keep identifiable notes in an approved environment.",
      "bert",
      "medgemma",
    );
  }
  if (
    s.goal === "predict" &&
    s.inputs.includes("table") &&
    ["binary", "class", "continuous"].includes(s.target)
  ) {
    offer(
      "Compare structured-data models",
      "Use a regularised linear or logistic baseline. If supported by the sample size, compare a tree ensemble on the same splits. Select one or two implementations in advance to limit tuning bias.",
      "glmnet",
      "ranger",
      ...(s.support === "reviewed" ? ["xgb", "lgb", "cat"] : []),
    );
    if (s.rare === "yes")
      offer(
        "Class imbalance",
        "Keep the original class distribution as the baseline. For probability estimation, routine class balancing can harm calibration. If justified, compare balancing inside training folds and reassess calibration at the target prevalence.",
        "imb",
      );
  }
  if (s.goal === "predict" && s.target === "survival" && s.compete === "no")
    offer(
      "Survival model diagnostics",
      "Compare a Kaplan–Meier reference with Cox regression. Check follow-up support and proportional hazards before interpreting coefficients.",
      "life",
    );
  if (
    s.inputs?.includes("image") ||
    (s.inputs?.includes("signal") && s.sampling === "regular") ||
    s.goal === "vision"
  )
    offer(
      "Optional neural network implementation",
      "If there are enough independent cases, compare a neural model with a simple baseline. Keep tuning inside the development sample and compare compute requirements.",
      "pt",
      "keras",
    );
  if (extra.length) p.steps.splice(-1, 0, ...extra);
}

function validateProfile(p) {
  if (!p || typeof p !== "object") return null;
  const fields =
    "rows predictors outcomes numeric categorical dates missingCells mostMissing uniqueIDs missingIDs repeatedIDs minRows medianRows maxRows missingOutcomes classes smallestClass largestClass numericOutcome unusableDates spanDays timeTies gaps minHours medianHours maxHours eventRows censoredRows unknownEvents".split(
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
function implications(s, z, c) {
  const lines = [],
    failed = (n) => c?.failed.includes(n);
  const add = (a, b) => lines.push([a, b]);
  if (descriptive(s)) {
    if (failed(2) || failed(4) || z?.repeatedIDs)
      add(
        "Repeated observations",
        "Distinguish repeated visits from duplicate records. Check whether patients with more visits contribute disproportionately to the summaries.",
      );
    if (failed(8) || failed(22) || z?.missingCells || z?.missingOutcomes)
      add(
        "Missing data",
        "Show the number of observations available for each summary or plot and compare missingness across groups.",
      );
    if (failed(10) || failed(11) || failed(12) || failed(15))
      add(
        "Values and units",
        "Check units, codes and extreme values before combining groups or summarising distributions.",
      );
    return lines;
  }
  if (failed(2) || failed(4) || z?.repeatedIDs) {
    const reason = [
      failed(2) ? "Check 2" : "",
      failed(4) ? "Check 4" : "",
      z?.repeatedIDs ? z.rows + " rows across " + z.uniqueIDs + " observed identifiers" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    add(
      reason,
      (selections(s, "unitSplit").includes("new") ? "Reconsider the one-row-per-case assumption. " : "") +
        (failed(4) ? "Inspect duplicate rows or columns before splitting. " : "") +
        "Confirm what an identifier represents. " +
        (selections(s, "unitSplit").includes("later") && !selections(s, "unitSplit").includes("repeat")
          ? "For future visits, split by time and use only earlier history."
          : "For new patients, keep all visits from each patient together."),
    );
  }
  if (failed(8) || failed(22) || z?.missingCells) {
    add(
      [
        failed(8) ? "Check 8" : "",
        failed(22) ? "Check 22" : "",
        z?.missingCells ? z.missingCells + " missing predictor cells" : "",
      ]
        .filter(Boolean)
        .join(" · "),
      s.goal === "effect"
        ? "Review the missingness mechanism for treatment, confounders and endpoints before estimating effects."
        : "Verify missing codes and why measurements are absent. If imputing predictors, fit the imputer inside each training fold.",
    );
  }
  if (z?.missingOutcomes)
    add(
      z.missingOutcomes + " missing outcomes",
      "Revisit outcome availability and selection bias. Do not treat unknown outcomes as observed negatives.",
    );
  if (z?.classes && s.goal === "predict" && ["class", "binary", "ordinal"].includes(s.target)) {
    add(
      "Outcome profile · " + z.classes + " observed classes",
      (s.target === "binary" && z.classes > 2
        ? "Resolve the conflict with the selected binary outcome. "
        : "") +
        "The smallest class has " +
        z.smallestClass +
        " rows before exclusions. Check class counts after grouping and splitting. Row counts do not establish adequate sample size.",
    );
  }
  if (z?.predictors && s.goal === "predict")
    add(
      "Model complexity · " + z.predictors + " predictor columns",
      (z.predictors >= z.rows
        ? "There are at least as many predictor columns as rows. Consider dimension reduction within training folds. "
        : "") +
        "Count candidate parameters after encoding categories, interactions and nonlinear effects. Plan sample size using independent units and outcome frequency. With many predictors, compare regularisation and fit feature selection inside training folds.",
    );
  if (failed(10) || failed(11) || failed(12))
    add(
      "Checks " + [10, 11, 12].filter(failed).join(", "),
      "Resolve flagged units, ranges or category definitions against the dictionary before transformation. Learn encodings within training folds.",
    );
  if (failed(16) || (z && "unusableDates" in z))
    add(
      (failed(16) ? "Check 16 · " : "") + "Timing",
      (z?.unusableDates ? "Resolve missing or unreadable timestamps first. " : "") +
        (z?.gaps && z.maxHours !== z.minHours
          ? "Observed gaps vary. Check whether a fixed time grid is justified. "
          : "") +
        "Verify measurement availability at the index time. For forecasting, validate in chronological order.",
    );
  if (z && "eventRows" in z && (s.target === "survival" || s.endpoint === "time"))
    add(
      "Event profile · " + z.eventRows + " event rows",
      "Confirm the event definition, time origin and censoring rules. Repeated rows may overcount events. Verify the number of independent events before assessing model complexity.",
    );
  if (failed(5) || failed(6))
    add(
      "Check " + [5, 6].filter(failed).join(" / "),
      "Verify identifier and outcome roles. Changing column order alone does not justify changing the method.",
    );
  if (failed(24))
    add(
      "Check 24 · Privacy",
      "Resolve sensitive fields and permissions before sharing data or using external services.",
    );
  return lines;
}

// Separate literature on methods, software examples, design aids and reporting.
function evidenceFor(v, p) {
  const groups = [],
    seen = new Set();
  function link(topic, ...ids) {
    const keys = [];
    for (const key of ids) {
      if (key && !seen.has(key)) {
        seen.add(key);
        keys.push(key);
      }
    }
    if (keys.length) groups.push({ topic, keys });
  }
  const is = (k) => v.inputs?.includes(k);
  const pred = v.goal === "predict",
    causal = v.goal === "effect";
  const hasMissing =
    p.profile?.missingCells ||
    p.profile?.missingOutcomes ||
    p.checklist?.failed.some((n) => [8, 9, 22].includes(n));
  if (p.hold || p.checklist || p.profile)
    link("Dataset review", "dataQuality", p.checklist && "kahn", hasMissing && pred && "missing");
  if (v.quality === "no" || pred) link("Timing and eligibility", "leakage");
  if (v.state === "fail" || v.quality === "no") link("Evaluation safeguards", "reproducibility");
  if (pred && (v.state === "pass" || selections(v, "unitSplit").includes("site")))
    link("Validation sample size", "externalSize");
  if (v.target === "binary" && !v.recruitment && selections(v, "priority").includes("risk"))
    link("Participant selection", "sampleRisk");
  if (v.recruitment)
    link("Participant selection", v.recruitment !== "consecutive" && "sampleRisk", "spectrum");
  if (
    selections(v, "unitSplit").includes("repeat") ||
    p.profile?.repeatedIDs ||
    p.checklist?.failed.includes(2)
  )
    link("Repeated measurements", "identity", "grouped");
  link(
    "Methods",
    ...p.sources.filter(
      (k) =>
        !["foundation", "ntpaper", "mgmpaper", "mgm2paper", "cellsref", "caseFinding", "caution"].includes(k),
    ),
    pred && "development",
    causal && "aim",
  );
  if (pred) {
    link(
      "Outcome and evaluation",
      ["binary", "survival"].includes(v.target) && "events",
      v.target === "binary" && "calibration",
      v.target === "binary" && v.rare === "yes" && "imbalance",
      v.target === "binary" && selections(v, "priority").includes("risk") && "utility",
      v.target === "binary" && !p.hold && "baseline",
    );
    if (!p.hold && selections(v, "priority").includes("transparent"))
      link("Interpretation", "shapley", "caution");
  }
  if (v.goal === "detect" && v.unit === "row") link("Record review", "labAnomaly");
  if (causal)
    link(
      "Causal assumptions and estimation",
      ["observed", "long"].includes(v.design) && "targetPaper",
      !p.hold && v.estimand === "subgroup" && v.endpoint !== "time" && "forests",
      !p.hold && v.design === "observed" && v.estimand !== "subgroup" && v.endpoint !== "time" && "doubleML",
    );
  link(
    "Input data",
    v.trace === "eeg" && "eegPaper",
    is("text") && "textPaper",
    selections(v, "unitSplit").includes("site") && "diversity",
  );
  if (!p.hold && v.goal === "forecast" && v.sampling === "regular" && v.support === "reviewed")
    link("Forecasting models", "chronosPaper", "timesPaper");
  if (!p.hold && v.annotations === "mask") link("Segmentation models", "unet", "medsamPaper");
  link("Examples and model papers", ...p.sources.filter((k) => k !== "caution"));
  if (causal || v.recruitment === "other") link("Study design aids", "oxford", "nccmt", "designAlgorithm");
  link(
    "Reporting and appraisal",
    pred && "tripod",
    pred && "probast",
    pred && selections(v, "unitSplit").includes("site") && "clustered",
    v.imaging && "claim",
    v.goal === "forecast" && v.kind !== "real" && "epiforge",
    ["observed", "long"].includes(v.design) && "targetReport",
    !descriptive(v) && ["detect", "patterns"].includes(v.goal) && "miClaim",
  );
  return groups;
}
function report(s, code = "", profile = null) {
  let v = visible(s);
  v = visible(v);
  const q = questions(v);
  if (q.some((o) => !v[o.k] && (!o.optional || Boolean(s[o.k])))) return null;
  const p = plan(v);
  const z = validateProfile(profile);
  let example;
  if (z?.repeatedIDs && v.goal === "predict" && !p.sources.includes("identity")) p.sources.push("identity");
  if (!p.hold && z) {
    const issues = [];
    if (selections(v, "unitSplit").includes("new") && z.repeatedIDs > 0) {
      issues.push(
        "The selected evaluation assumes one row per independent case, but identifiers repeat. Check duplicates and the meaning of the identifier. For multiple recordings per person and a new-patient target, select multiple rows per patient.",
      );
      example =
        "With six recordings per person, record-level splitting can put the same person in training and evaluation.";
    }
    if (v.goal === "predict" && z.outcomes === 1 && z.missingOutcomes === z.rows) {
      issues.push(
        "The linked outcome has no observed values. Verify missing codes and the outcome role. Obtain observed outcomes for development or evaluation, or unlink the report if labels are stored separately.",
      );
      example = "A blank outcome column cannot distinguish an unmeasured result from an observed value.";
    }
    if (v.target === "survival" && z.eventRows === 0) {
      issues.push(
        "No events were recorded with code 1. Check the event definition, coding, follow-up and censoring before fitting a model for this endpoint.",
      );
      example = z.unknownEvents
        ? "Unknown event codes cannot be counted as censoring."
        : "With all observations censored, there are no observed events from which to estimate predictor effects.";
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
      example =
        z.classes > 2
          ? "If three severity grades are collapsed into two, prespecify the threshold and verify the resulting labels."
          : "A training table containing only controls cannot support a conventional two-class comparison.";
    }
    if (v.target === "survival" && z.unknownEvents > 0 && z.eventRows > 0)
      p.warnings.push(
        "Resolve missing or unrecognised event codes before analysis. Document any exclusions and assess selection bias.",
      );
    if (issues.length) {
      // Remove references to inactive model candidates when profile checks override a plan.
      p.sources = p.sources.filter((k) => !["foundation", "fusion", "caution"].includes(k));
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
      (Object.hasOwn(supplemental, o.k) ? selections(v, o.k) : [v[o.k]])
        .flat()
        .map((x) => o.choices[x])
        .join(", "),
    ]);
  const final = {
    ...p,
    answers,

    decisions: v,
    tools: toolList(v, p),
    illustration: example || illustrative(v, p),
  };
  extend(v, final);
  final.checklist = checklist(code, v, final);
  if (z) final.profile = z;
  final.implications = implications(v, z, final.checklist);
  if (!final.hold && v.goal === "predict" && selections(v, "unitSplit").includes("new") && z?.uniqueIDs)
    final.warnings.unshift(
      "Confirm that identifiers refer to people rather than records. Unique record identifiers cannot rule out patient overlap.",
    );
  final.answerReasons = selectedReasons(v);
  final.decisionReading = decisionReading(v, final.checklist);
  final.evidence = evidenceFor(v, final);
  final.sources = [...new Set(final.evidence.flatMap((item) => item.keys))];
  return final;
}
if (typeof module !== "undefined")
  module.exports = {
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
