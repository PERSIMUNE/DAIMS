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
const titles = {
  effect: "Causal inference",
  forecast: "Forecasting",
  detect: "Anomaly detection",
  predict: "Prediction",
  patterns: "Exploratory analysis",
  vision: "Image-based prediction",
};
const objectives = [
  ["effect", "Estimate a|causal effect?"],
  ["forecast", "Forecast a|time series?"],
  ["detect", "Detect unusual|observations?"],
  ["predict", "Predict a|defined target?"],
  ["patterns", "Explore data|structure?"],
];
const limbs = Object.fromEntries(
  Object.entries(paths).map(([g, entries]) => [
    g,
    [
      titles[g],
      questions({ goal: g })[1].label,
      Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, v.slice(1)])),
    ],
  ]),
);
function diagram() {
  const title = "What is the primary objective of this analysis?";
  const blue = "#1176a7",
    pink = "#ad0057",
    ink = "#123852",
    wire = "#2184b3";
  let a = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 936" width="1260" height="936" role="group" aria-label="' +
      title +
      '" font-family="Arial, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="' +
      wire +
      '" d="M0 0L6 3L0 6Z"/></marker></defs><rect width="1260" height="936" fill="white"/>',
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
  function choice(x, y, w, h, goal, key, label, style) {
    a.push(
      '<g class="route" tabindex="0" role="button" aria-label="' +
        label.replaceAll("|", " ") +
        '" data-branch="' +
        goal +
        '"' +
        (key ? ' data-leaf="' + key + '"' : "") +
        ">",
    );
    box(x, y, w, h, style);
    textAt(x, y, label, key ? 14 : 17, "white", key ? 500 : 700);
    a.push("</g>");
  }
  box(630, 28, 570, 46, pink, 23);
  textAt(630, 28, title, 19, "white", 700);
  path("M630 51V64H122V79");
  const xs = [122, 364, 606, 848, 1090];
  const short = {
    predict: {
      binary: "Binary outcome",
      survival: "Time to event",
      ordinal: "Ordinal outcome",
      class: "Nominal outcome",
      count: "Event count",
      continuous: "Continuous outcome",
    },
    vision: {
      mask: "Segmentation",
      box: "Object detection",
      point: "Point localisation",
      label: "Image classification",
    },
    effect: { observed: "Baseline treatment", long: "Time-varying treatment" },
    forecast: { one: "One time series", panel: "Multiple time series" },
    patterns: {
      groups: "Cluster analysis",
      density: "Density-based clustering",
      map: "Dimensionality reduction",
    },
  };
  const notes = {
    effect: "Define the causal contrast,|time zero and assumptions.",
    forecast: "Specify observation intervals|and forecast horizons.",
    detect: "Define the reference period|and review procedure.",
    patterns: "Choose a similarity measure|or representation.",
  };
  objectives.forEach(([g, q], i) => {
    const x = xs[i];
    diamond(x, 139, 196, 118, q);
    if (i < 4) path("M" + (x + 98) + " 139H" + (xs[i + 1] - 98));
    else {
      path("M1188 139H1220V178");
      textAt(1219, 202, "Review|aim", 13, ink, 600);
    }
    tag(x + 120, 125, "No");
    path("M" + x + " 198V231");
    tag(x + 25, 213, "Yes");
    choice(x, 255, 230, 46, g, null, titles[g], blue);
    const keys = Object.keys(paths[g]);
    if (g === "predict") {
      textAt(x, 296, "Patient or case", 14, ink, 700);
      keys.forEach((k, j) =>
        choice(
          x + (j % 2 ? 57 : -57),
          328 + 46 * Math.floor(j / 2),
          110,
          42,
          g,
          k,
          {
            binary: "Binary",
            class: "Nominal",
            ordinal: "Ordinal",
            continuous: "Continuous",
            count: "Count",
            survival: "Time to event",
          }[k],
          ink,
        ),
      );
      textAt(x, 461, "Image-based tasks", 14, ink, 700);
      Object.keys(paths.vision).forEach((k, j) =>
        choice(x, 491 + j * 34, 224, 31, "vision", k, short.vision[k], ink),
      );
    } else {
      keys.forEach((k, j) => choice(x, 316 + j * 41, 224, 37, g, k, short[g]?.[k] || paths[g][k][1], ink));
      textAt(x, 570, notes[g], 14, ink, 500);
    }
    path("M" + x + " 608V626", false);
  });
  path("M122 626H1090", false);
  path("M630 626V647");
  box(630, 680, 1190, 64, "#e3f3fa");
  textAt(630, 668, "Identify relevant data sources and the unit of analysis", 17, ink, 700);
  textAt(
    630,
    694,
    "Clinical tables   ·   Time series   ·   Medical images   ·   Clinical text   ·   Molecular and omics data   ·   Combined sources",
    16,
    ink,
  );
  path("M630 712V731");
  box(630, 758, 1190, 52, "#126967");
  textAt(
    630,
    758,
    "Review individual DAIMS findings, missing data, repeated observations and timing where relevant.",
    17,
    "white",
    600,
  );
  path("M630 784V805");
  diamond(630, 862, 340, 112, "Design assumptions|supported?");
  path("M460 862H387");
  tag(425, 848, "No");
  box(210, 862, 350, 74, "#fae6ef");
  textAt(210, 862, "Resolve limitations or revise|the research question.", 16, ink);
  path("M800 862H873");
  tag(837, 848, "Yes");
  box(1050, 862, 350, 74, blue);
  textAt(1050, 862, "Compare candidate methods and|software. Plan evaluation and|sensitivity analyses.", 16);
  return a.join("") + "</svg>";
}
function drawDiagram() {
  $("diagram").innerHTML = diagram();
  $("mapPreview").hidden = true;
}
function mapView(open) {
  $("guideView").hidden = !open;
  $("mapView").hidden = !open;
  if (open) {
    drawDiagram();
    $("mapHeading").focus();
  } else $("openMap").focus();
}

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
  imaging: Object.fromEntries(Object.entries(imagingTypes).map(([k, v]) => [k, v[1]])),
  assay: Object.fromEntries(Object.entries(assayTypes).map(([k, v]) => [k, v[1]])),
  inputs: {
    variants: "Check allele orientation and relatedness.",
    bulk: "Record the expression scale and batch.",
    methyl: "Document measurement scale and tissue composition.",
    protein: "Check measurement units and detection limits.",
    metabolite: "Check assay batch and detection limits.",
    spatial: "Group spots by section and donor.",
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
  imaging: "Medical images",
  assay: "Genomic sequences or variants",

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
    if (
      selection.goal &&
      selection.goal !== goal &&
      !(selection.goal === "predict" && !selection.target && goal === "vision")
    )
      continue;
    const second = questions({ goal })[1];
    for (const key of Object.keys(second.choices)) {
      if (selection[second.k] && selection[second.k] !== key) continue;
      // This state reveals follow-up criteria, including conditional inputs.
      // Terminal branches are pruned by the guide's own question generator.
      const path = {
        goal,
        [second.k]: key,
        protocol: "yes",
        inputs: ["signal", "table", "image", "variants"],
      };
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
  const detail = d.leaf ? paths[g][d.leaf][2].replaceAll("|", " ") : "";
  const note =
    g === "predict" && d.leaf && d.leaf !== "survival" ? "Example reference model · " + detail : detail;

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
    (note && !terminal ? '<p class="guidehelp">' + note + "</p>" : "") +
    (terminal
      ? '<p class="reviewNote">' + terminal.steps[0][1] + "</p>"
      : '<p class="sub">Compare how each choice affects the analysis.</p>') +
    '<div class="criteria">' +
    nodes
      .map((q) => {
        const note =
          d.leaf &&
          conditional[q.k] &&
          !["trace", "sampling", "absent", "imaging", "assay", "season"].includes(q.k)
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
  if (d.map === "open" || d.map === "close") return mapView(d.map === "open");
  if (d.map === "top") {
    $("mapHeading").focus();
    $("mapHeading").scrollIntoView({ block: "start" });
    return;
  }
  if (d.map === "apply" && draft.goal) {
    state =
      draft.goal === "vision" && draft.annotations === "label"
        ? { goal: "predict", inputs: ["image"] }
        : { ...draft };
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
