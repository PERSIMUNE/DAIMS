// The map is a read-only index of the guide. Never infer investigator answers
// from the sample states used to enumerate conditional questions.
const paths = {
  predict: {
    binary: ["Two outcome|categories?", "Binary outcome", "Logistic regression"],
    survival: ["Time until|an event?", "Time to event", "Survival analysis"],
    class: ["3+ unordered|categories?", "Nominal outcome", "Multinomial logistic|regression"],
    ordinal: ["3+ ordered|categories?", "Ordinal outcome", "Ordinal logistic|regression"],
    continuous: ["Continuous|measurement?", "Continuous outcome", "Linear regression"],
    count: ["Number of|events?", "Count outcome", "Poisson regression"],
  },
  forecast: {
    one: ["One target|time series?", "One time series", "Daily admissions to one hospital"],
    panel: ["Several target|time series?", "Multiple time series", "Daily admissions for each hospital"],
  },
  detect: {
    row: ["Individual|record?", "Record anomaly", "Compare with a reference|population"],
    point: ["Single time|point?", "Point anomaly", "Compare with the|expected measurement"],
    episode: ["Time interval?", "Anomalous episode", "Define onset and duration"],
    shift: ["Distribution|change?", "Distribution shift", "Monitor a population or device"],
  },
  patterns: {
    map: ["Reduce the|dimensions?", "Dimensionality reduction", "Principal component analysis"],
    density: ["Identify dense|regions?", "Density-based clustering", "Vary the neighbourhood radius"],
    groups: [
      "Group similar|observations?",
      "Cluster analysis",
      "Compare hierarchical clustering and k-means",
    ],
  },
  vision: {
    mask: ["Pixel or voxel|masks?", "Segmentation", "Assess overlap and boundary errors"],
    box: ["Bounding|boxes?", "Object detection", "Match detections to reference boxes"],
    point: ["Point|annotations?", "Point localisation", "Measure distance to reference points"],
    label: ["Image labels|only?", "Image classification", "Use the outcome prediction branch"],
  },
  effect: {
    trial: ["Randomised|assignment?", "Randomised trial", "Identify the unit of|randomisation"],
    observed: ["Baseline|comparison?", "Observational study", "Assess confounding|and overlap"],
    long: ["Time-varying|treatment?", "Treatment strategies", "Assess time-varying|confounding"],
    did: [
      "Compare policy|changes?",
      "Difference-in-differences",
      "Assess parallel trends|and adoption dates",
    ],
    rd: ["Eligibility|cutoff?", "Regression discontinuity", "Check treatment uptake|at the cutoff"],
    iv: ["Instrumental|variable?", "Instrumental variables", "Justify identification|assumptions"],
  },
};
const flowText = {
  predict: [
    "What outcome will you predict?",
    "Outcome and timing|verified?",
    "Resolve missing labels, censoring|or predictors measured too late.",
    [
      ["Tabular predictors", "Encode categories and fit|imputation within training folds."],
      ["Time series", "Check sampling intervals.|Use only pre-prediction data."],
      ["Images or clinical text", "Compare extracted features with|pretrained representations."],
      ["Molecular data", "Account for related samples,|measurement platform and batch."],
    ],
    "Compare a reference model with alternatives on the same validation data. Combine input types available at prediction time.",
    "Prespecified criteria|met?",
    "Review errors and data quality.|Reassess any revised model.",
    "Evaluate on independent data.|Report calibration and uncertainty.",
  ],
  forecast: [
    "How many separate time series will you forecast?",
    "Forecast times and|targets defined?",
    "Define the forecast origin, horizon|and target measurement window.",
    [
      [
        "Fixed observation intervals",
        "Compare against the last observation.|For seasonal data, also compare the same point in the previous cycle.",
      ],
      [
        "Unequal observation intervals",
        "Model elapsed time and visit timing.|Distinguish missing measurements from zeros.",
      ],
    ],
    "Evaluate each horizon at successive forecast origins. For multiple time series, report errors separately and overall.",
    "Error within the|prespecified limit?",
    "Inspect bias by horizon and changes|in observation frequency.",
    "Evaluate on later periods and|report prediction interval coverage.",
  ],
  detect: [
    "What is the primary unit of anomaly detection?",
    "Reference examples|available?",
    "Use exploratory screening and|obtain independent adjudication.",
    [
      ["Verified anomalies and controls", "Compare supervised detection with|a prespecified screening rule."],
      [
        "Verified normal observations only",
        "Fit a novelty detector and obtain|an independent evaluation sample.",
      ],
    ],
    "For surveillance, examine changes in testing and reporting. Define how alerts will be adjudicated.",
    "Alert burden|acceptable?",
    "Review false alarms, missed events|and the detection threshold.",
    "Assess sensitivity and delays|in independent observations.",
  ],
  patterns: [
    "What structure will you investigate?",
    "Similarity or scale|justified?",
    "Review measurement scales, missing|values and distance assumptions.",
    [
      ["Clustering", "Compare assignments across resamples.|Check for site and batch effects."],
      ["Dimensionality reduction", "Evaluate variance or neighbourhood|preservation as appropriate."],
    ],
    "Repeat the analysis across plausible preprocessing choices and parameter settings.",
    "Structure stable?",
    "Report instability and avoid|naming clinical phenotypes.",
    "Seek replication in independent|observations.",
  ],
  vision: [
    "Which annotation is available for the primary task?",
    "Labels match the|intended task?",
    "Obtain suitable reference annotations|or redefine the target.",
    [
      [
        "Lesion localisation or segmentation",
        "Evaluate independent patients and|quantify uncertainty across readers.",
      ],
      [
        "Whole-image classification",
        "Use the outcome prediction branch.|Image labels cannot verify boundaries.",
      ],
    ],
    "Keep images from each patient together. Prespecify the matching rule and the clinical relevance of errors.",
    "Prespecified criteria|met?",
    "Investigate errors by scanner,|site and lesion characteristics.",
    "Evaluate on independent images|from the intended population.",
  ],
  effect: [
    "Which design or identification strategy is primary?",
    "Causal contrast and|time zero defined?",
    "Define eligibility, treatment strategies,|comparator and follow-up.",
    [
      [
        "Randomised comparisons",
        "Respect the allocation unit and specify|how to handle treatment deviations.",
      ],
      [
        "Observational and quasi-experimental designs",
        "Justify the assumptions required by|the selected identification strategy.",
      ],
    ],
    "Specify the population, outcome, effect scale and analysis period. Assess selection and missing data.",
    "Identification assumptions|defensible?",
    "Reconsider the design or restrict|interpretation to associations.",
    "Estimate effects with uncertainty|and conduct sensitivity analyses.",
  ],
};
function diagram(g) {
  const [title, gate, stop, inputs, action, decision, fail, pass] = flowText[g];
  const blue = "#1176a7",
    pink = "#ad0057",
    ink = "#123852",
    wire = "#2184b3";
  let a = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 754" width="1260" height="754" role="group" aria-label="' +
      title +
      '" font-family="Arial, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="' +
      wire +
      '" d="M0 0L6 3L0 6Z"/></marker></defs><rect width="1260" height="754" fill="white"/>',
  ];
  function textAt(x, y, str, size = 15, color = "white", weight = 500) {
    const lines = str.split("|");
    lines.forEach((v, i) =>
      a.push(
        '<text x="' +
          x +
          '" y="' +
          (y + (i - (lines.length - 1) / 2) * (size + 3) + size * 0.34) +
          '" fill="' +
          color +
          '" font-weight="' +
          weight +
          '" font-size="' +
          size +
          '" text-anchor="middle">' +
          v +
          "</text>",
      ),
    );
  }
  function path(d, head = true) {
    a.push(
      '<path d="' +
        d +
        '" stroke="' +
        wire +
        '" stroke-width="2" fill="none" ' +
        (head ? 'marker-end="url(#arrow)"' : "") +
        "/>",
    );
  }
  function box(x, y, w, h, c, r = 5) {
    a.push(
      '<rect x="' +
        (x - w / 2) +
        '" y="' +
        (y - h / 2) +
        '" width="' +
        w +
        '" height="' +
        h +
        '" rx="' +
        r +
        '" fill="' +
        c +
        '"/>',
    );
  }
  function diamond(x, y, w, h, t) {
    a.push(
      '<path fill="' +
        pink +
        '" d="M' +
        x +
        " " +
        (y - h / 2) +
        "l" +
        w / 2 +
        " " +
        h / 2 +
        " -" +
        w / 2 +
        " " +
        h / 2 +
        " -" +
        w / 2 +
        " -" +
        h / 2 +
        'Z"/>',
    );
    textAt(x, y, t, 14, "white", 700);
  }
  function tag(x, y, t) {
    textAt(x, y, t, 14, ink, 700);
  }
  const prediction = g === "predict";
  const entries = prediction
    ? ["survival", "binary", "ordinal", "class", "count", "continuous"].map((key) => [key, paths[g][key]])
    : Object.entries(paths[g]);
  const step = 1200 / entries.length;
  box(630, 24, 630, 40, pink, 20);
  textAt(630, 24, title, 18, "white", 700);
  const first = step / 2;
  if (prediction) {
    a[0] = a[0].replaceAll("754", "864");
    path("M630 44V56H100V72");
    diamond(100, 124, 170, 102, "Time until|an event?");
    path("M185 124H415");
    tag(300, 112, "No");
    diamond(500, 124, 170, 102, "Categorical|outcome?");
    path("M585 124H815");
    tag(700, 112, "No");
    diamond(900, 124, 170, 102, "Event count?");
    path("M985 124H1015");
    tag(1000, 111, "No");
    diamond(1100, 124, 170, 102, "Continuous|value?");
    path("M1185 124H1220V185");
    tag(1204, 110, "No");
    textAt(1219, 210, "Review|target", 13, ink, 600);
    for (const x of [100, 900, 1100]) {
      path("M" + x + " 175V321");
      tag(x + 22, 199, "Yes");
    }
    path("M500 175V188H300V202");
    tag(402, 175, "Yes");
    diamond(300, 249, 170, 92, "Two|categories?");
    path("M385 249H415");
    tag(400, 237, "No");
    diamond(500, 249, 170, 92, "Ordered|categories?");
    path("M585 249H700V321");
    tag(646, 237, "No");
    for (const x of [300, 500]) {
      path("M" + x + " 295V321");
      tag(x + 22, 307, "Yes");
    }
    a.push('<g transform="translate(0 110)">');
  } else path("M630 44V58M" + first + " 58H" + (1200 - first), false);
  entries.forEach(([key, [q, label, model]], i) => {
    const x = first + i * step;
    if (!prediction) {
      path("M" + x + " 58V71");
      diamond(x, 123, 164, 102, q);
      path("M" + x + " 174V211");
      tag(x + 22, 192, "Yes");
    }
    a.push(
      '<g class="route" tabindex="0" role="button" aria-label="' +
        label +
        ' · View criteria" data-branch="' +
        g +
        '" data-leaf="' +
        key +
        '">',
    );
    box(x, 251, Math.min(step - 10, 352), 78, blue);
    textAt(x, 231, label, 14, "white", 700);
    textAt(x, 263, model, 14);
    a.push("</g>");
    path("M" + x + " 290V307", false);
  });
  path("M" + first + " 307H" + (1200 - first), false);
  path("M630 307V322");
  diamond(630, 371, 318, 96, gate);
  path("M789 371H889");
  tag(839, 357, "No");
  box(1065, 371, 350, 68, "#f9e6ef");
  textAt(1065, 371, stop, 15, ink);
  path("M630 419V441", false);
  tag(653, 429, "Yes");
  const span = 1240 / inputs.length;
  path("M" + (10 + span / 2) + " 441H" + (1250 - span / 2), false);
  inputs.forEach(([label, body], i) => {
    const x = 10 + span * (i + 0.5);
    path("M" + x + " 441V462");
    box(x, 504, span - 13, 82, "#e3f3fa");
    textAt(x, 483, label, 16, ink, 700);
    textAt(x, 520, body, 15, ink);
    path("M" + x + " 545V561", false);
  });
  path("M" + (10 + span / 2) + " 561H" + (1250 - span / 2), false);
  path("M630 561V576");
  box(630, 600, 1180, 46, ink);
  textAt(630, 600, action, 16, "white", 600);
  path("M630 623V642");
  diamond(630, 694, 350, 102, decision);
  path("M455 694H375");
  tag(413, 681, "No");
  path("M805 694H885");
  tag(844, 681, "Yes");
  box(195, 694, 358, 74, "#f9e6ef");
  textAt(195, 694, fail, 16, ink);
  box(1065, 694, 358, 74, blue);
  textAt(1065, 694, pass, 16);
  if (prediction) a.push("</g>");
  return a.join("") + "</svg>";
}
function drawDiagram(g) {
  $("branches").innerHTML = Object.entries(limbs)
    .map(
      ([k, [name]]) =>
        '<button class="limb" data-aim="' + k + '" aria-pressed="' + (k === g) + '">' + name + "</button>",
    )
    .join("");
  $("diagram").innerHTML = diagram(g);
  $("mapPreview").hidden = true;
}
function mapView(open) {
  $("guideView").hidden = !open;
  $("mapView").hidden = !open;
  if (open) {
    drawDiagram(state.goal || "predict");
    $("mapHeading").focus();
  } else $("openMap").focus();
}

const limbs = Object.fromEntries(
  Object.entries(paths).map(([g, entries], i) => [
    g,
    [
      [
        "Outcome prediction",
        "Forecasting",
        "Anomaly detection",
        "Exploratory analysis",
        "Image analysis",
        "Causal inference",
      ][i],
      flowText[g][0],
      Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, v.slice(1)])),
    ],
  ]),
);
// Each consequence explains the choice itself. Shared later criteria have
// their own node, even when several answers lead to it.
const effects = {
  compete: {
    yes: "For absolute risk, estimate cumulative incidence with competing risks.",
    no: "Consider standard survival analysis with censoring.",
    unknown: "Review which events preclude the endpoint.",
  },
  follow: {
    yes: "A fixed-time binary analysis may be feasible.",
    no: "Review censoring and time-to-event data.",
    unknown: "Verify outcome ascertainment first.",
  },
  labels: {
    all: "Plan independent evaluation.",
    some: "Check verification and selection bias.",
    none: "Obtain reference outcomes first.",
  },
  recruitment: {
    consecutive: "Check referral and testing patterns.",
    caseControl: "Account for sampling before estimating absolute risk.",
    other: "Confirm the sampling frame.",
  },
  rare: {
    yes: "Check precision and recall at realistic prevalence.",
    no: "Check counts in each split.",
    unknown: "Estimate class frequencies.",
  },
  inputs: {
    table: "Verify coding and units.",
    signal: "Check signal type and timing.",
    text: "Exclude later notes.",
    image: "Group images by patient.",
    dna: "Group related sequences.",
    micro: "Check composition and batch effects.",
    cells: "Group by donor.",
  },
  trace: {
    ecg: "Check leads and artefacts.",
    eeg: "Check electrode references and epochs.",
    vitals: "Check timing of visits.",
    other: "Define signal windows.",
  },
  sampling: { regular: "Verify the sampling frequency.", irregular: "Account for elapsed time." },
  absent: {
    yes: "Evaluate missing combinations.",
    no: "Verify availability in practice.",
    unknown: "Plan a fallback for missing inputs.",
  },
  priority: {
    risk: "Check calibration or error on the original scale.",
    rank: "Measure the fraction of cases detected at a fixed review capacity.",
    transparent: "Check explanation stability.",
  },
  quality: {
    yes: "Exclude predictors unavailable at prediction time.",
    no: "Resolve definitions and timing first.",
  },
  unitSplit: {
    new: "Check independent units.",
    repeat: "Keep each patient in one partition.",
    later: "Test on later observations.",
    site: "Hold out entire sites.",
    other: "A single time series cannot establish performance in other patients or hospitals.",
  },
  support: {
    limited: "Limit complexity and assess feasibility.",
    reviewed: "Compare prespecified candidates.",
    unknown: "Assess sample size requirements.",
  },
  state: {
    start: "Set performance criteria.",
    pass: "Seek independent evaluation.",
    fail: "Review errors before revising.",
  },
  horizon: {
    one: "Evaluate the same time ahead at each forecast origin.",
    many: "Evaluate errors at each horizon.",
  },
  season: {
    yes: "Use a seasonal reference.",
    no: "Compare with the last observation.",
    unknown: "Assess seasonality using training data.",
  },
  future: {
    known: "Use only values known at the forecast date.",
    past: "Construct past-only features.",
    none: "Use the series history.",
  },
  kind: {
    real: "Report mean absolute error in the original measurement units.",
    counts: "Consider count models.",
    sparse: "Compare models for event occurrence and positive counts.",
  },
  truth: {
    both: "Supervised detection",
    normal: "Novelty detection",
    mixed: "Outlier or residual screening",
  },
  action: { batch: "Estimate chart review burden.", live: "Replay in time order and measure delay." },
  protocol: { yes: "Define the causal contrast.", no: "Write the protocol before estimation." },
  estimand: {
    average: "Estimate a population contrast.",
    treated: "Target the treated population.",
    subgroup: "Assess treatment effect heterogeneity.",
  },
  endpoint: {
    binary: "Compare risks.",
    value: "Compare means.",
    time: "Define time-specific contrasts.",
    missing: "Resolve incomplete outcomes.",
  },
  overlap: {
    yes: "Consider adjustment for confounders.",
    missing: "Reassess identification.",
    poor: "Reconsider the target population.",
    unknown: "Assess overlap before estimation.",
  },
  random: { person: "Analyse by assignment.", group: "Account for cluster assignment." },
  feedback: {
    yes: "Consider longitudinal causal methods.",
    no: "Justify the adjustment strategy.",
    unknown: "Check the order of treatment and covariates.",
  },
  rollout: {
    same: "Assess parallel trends.",
    staggered: "Estimate cohort-by-time effects.",
    no: "Find credible comparisons first.",
  },
  threshold: {
    sharp: "Sharp regression discontinuity",
    fuzzy: "Fuzzy regression discontinuity",
    no: "Verify a change in treatment uptake.",
  },
  instrument: { yes: "Assess instrument strength.", no: "Reconsider identification." },
};
const conditional = {
  trace: "Time series",
  season: "Fixed observation intervals",
  sampling: "Time series",
  absent: "Multiple input types",
  follow: "Binary outcome",
  compete: "Time to event",
  recruitment: "Binary outcome",
  rare: "Binary or nominal outcomes",
  truth: "Records, readings and episodes",
  random: "Randomised studies",
  overlap: "Observational comparisons",
  feedback: "Time-varying treatment",
  rollout: "Policy changes",
  threshold: "Cutoff designs",
  instrument: "Instrumental variables",
  endpoint: "Trials and observational comparisons",
};
let draft = {};
function criteriaFor(selection) {
  const nodes = new Map();
  for (const goal of Object.keys(goals)) {
    if (selection.goal && selection.goal !== goal) continue;
    const second = questions({ goal })[1];
    for (const key of Object.keys(second.choices)) {
      if (selection[second.k] && selection[second.k] !== key) continue;
      // This state reveals follow-up criteria, including conditional inputs.
      // Terminal branches are pruned by the guide's own question generator.
      const path = { goal, [second.k]: key, protocol: "yes", inputs: ["signal", "table"] };
      for (const q of questions(path).slice(2)) {
        const id = q.k;
        if (!nodes.has(id)) nodes.set(id, { ...q, aims: new Set(), only: goal === "effect" ? key : null });
        const entry = nodes.get(id);
        if (entry.choices !== q.choices && (id === "unitSplit" || id === "estimand")) {
          if (id === "unitSplit" && !!entry.choices.other !== !!q.choices.other) {
            entry.choices = {
              ...entry.choices,
              ...q.choices,
              later: "Later observations from the same patients or sites",
              other: "Generalisation from one time series to other time series",
            };
            entry.combined = true;
          }
          if (id === "estimand" && entry.only !== key) {
            entry.choices = {
              ...entry.choices,
              ...q.choices,
              average: "Average effect of assignment or treatment",
              treated: "Among those treated in an observational study",
            };
            entry.combined = true;
          }
        }
        entry.aims.add(limbs[goal][0]);
      }
    }
  }
  return [...nodes.values()];
}
function showCriteria(d) {
  const g = d.branch;
  draft = g ? { goal: g } : {};
  const second = g ? questions(draft)[1] : null;
  if (d.leaf) {
    if (!second || !Object.hasOwn(second.choices, d.leaf)) return;
    draft[second.k] = d.leaf;
  }
  const nodes = criteriaFor(draft);
  document.querySelectorAll("#diagram .route").forEach((button) => {
    const item = button.dataset;
    button.setAttribute("aria-current", String(item.branch === g && item.leaf === d.leaf));
  });
  const title = g ? limbs[g][0] + (d.leaf ? " · " + limbs[g][2][d.leaf][0] : "") : "All decision criteria";
  const panel = $("mapPreview");
  const terminal = g && !nodes.length ? report(draft) : null;
  panel.innerHTML =
    '<div class="row between"><h2>' +
    title +
    '</h2><button data-map="top">↑ Back to top</button></div>' +
    (g
      ? '<div class="row"><button class="primary" data-map="apply">Use this branch in the guide →</button>' +
        (state.goal ? "<span>Replaces your current answers.</span>" : "") +
        (imported ? "<span>Your linked report stays attached.</span>" : "") +
        "</div>"
      : "") +
    (terminal
      ? '<p class="reviewNote">' + terminal.steps[0][1] + "</p>"
      : '<p class="sub">Compare how each choice affects the analysis.</p>') +
    '<div class="criteria">' +
    nodes
      .map((q) => {
        const note =
          d.leaf && conditional[q.k] && !["trace", "sampling", "absent"].includes(q.k)
            ? ""
            : q.combined
              ? q.k === "estimand"
                ? "Trials and observational comparisons"
                : "For one time series, only later periods are testable"
              : q.k === "estimand"
                ? q.only === "trial"
                  ? "Randomised studies"
                  : "Observational comparisons"
                : q.k === "unitSplit"
                  ? q.choices.other
                    ? "One time series"
                    : "Evaluation setting"
                  : conditional[q.k] || (!g ? [...q.aims].join(" · ") : "");
        return (
          '<article class="' +
          (d.leaf && q === nodes[0] && Object.keys(q.choices).length <= 3 ? "mainFork" : "decision") +
          '" data-criterion="' +
          q.k +
          '">' +
          (note ? "<small>" + note + "</small>" : "") +
          "<h3>" +
          q.label +
          '</h3><div class="forks">' +
          Object.entries(q.choices)
            .map(
              ([key, label]) =>
                "<div><strong>" + label + "</strong><span>" + effects[q.k][key] + "</span></div>",
            )
            .join("") +
          "</div></article>"
        );
      })
      .join("") +
    "</div>" +
    (nodes.length > 3 ? '<button data-map="top">↑ Back to top</button>' : "");
  panel.hidden = false;
  panel.focus({ preventScroll: true });
  panel.scrollIntoView({ block: "start" });
}
function mapClick(d) {
  if (d.aim) {
    drawDiagram(d.aim);
    $("diagram").focus({ preventScroll: true });
    return;
  }
  if (d.map === "open" || d.map === "close") return mapView(d.map === "open");
  if (d.map === "top") {
    $("mapHeading").focus();
    $("mapHeading").scrollIntoView({ block: "start" });
    return;
  }
  if (d.map === "apply" && draft.goal) {
    state = { ...draft };
    example = "";
    if (!imported) source = "";
    mapView(false);
    draw();
    const next = questions(state).find((q) => !state[q.k] && !Object.hasOwn(defaults, q.k));
    if (next) focusField(next.k);
    else {
      $("results").focus();
      $("results").scrollIntoView({ block: "start" });
    }
    return;
  }
  if (d.branch || d.map === "all") showCriteria(d);
}
