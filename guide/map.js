// The map is a read-only index of the guide. Never infer investigator answers
// from the sample states used to enumerate conditional questions.
const limbs = {
  predict: [
    "Outcome prediction",
    "What is the outcome?",
    {
      binary: ["Binary", "Logistic regression"],
      class: ["Unordered classes", "Multinomial regression"],
      ordinal: ["Ordered grades", "Ordinal regression"],
      continuous: ["Continuous value", "Linear regression"],
      count: ["Event count", "Poisson regression"],
      survival: ["Time to event", "Check competing events"],
    },
  ],
  forecast: [
    "Forecasting",
    "How is time recorded?",
    {
      one: ["One regular series", "Test on later periods"],
      panel: ["Multiple series", "Check transfer across series"],
      irregular: ["Irregular times", "Define prediction times"],
    },
  ],
  detect: [
    "Anomaly detection",
    "What might be unusual?",
    {
      row: ["Patient record", "Review unusual profiles"],
      point: ["Single reading", "Compare with recent history"],
      episode: ["Episode", "Match alert intervals"],
      shift: ["Population or device", "Monitor distribution shifts"],
    },
  ],
  patterns: [
    "Exploratory analysis",
    "What structure matters?",
    {
      groups: ["Patient subgroups", "Assess cluster stability"],
      map: ["Fewer dimensions", "Check retained structure"],
      density: ["Irregular groups", "Density-based clustering"],
    },
  ],
  vision: [
    "Image analysis",
    "What is annotated?",
    {
      mask: ["Masks", "Segmentation"],
      box: ["Bounding boxes", "Object detection"],
      point: ["Points", "Localisation"],
      label: ["Image labels only", "Review spatial labels", true],
      none: ["No annotations", "Plan annotation", true],
    },
  ],
  effect: [
    "Causal inference",
    "How was exposure assigned?",
    {
      trial: ["Randomised", "Check assignment unit"],
      observed: ["Observational", "Assess confounding"],
      long: ["Time-varying", "Check treatment feedback"],
      did: ["Policy rollout", "Compare changes over time"],
      rd: ["Cutoff", "Regression discontinuity"],
      iv: ["Instrument", "Check identifying assumptions"],
      unknown: ["Unclear", "Clarify assignment", true],
    },
  ],
};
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
    rank: "Measure yield at review capacity.",
    transparent: "Check explanation stability.",
  },
  quality: { yes: "Preserve the analysis cutoff.", no: "Resolve definitions and timing first." },
  unitSplit: {
    new: "Check independent units.",
    repeat: "Keep each patient in one partition.",
    later: "Test on later observations.",
    site: "Hold out entire sites.",
    other: "One series cannot test transfer to new series.",
  },
  support: {
    limited: "Limit complexity and assess feasibility.",
    reviewed: "Compare prespecified candidates.",
    unknown: "Plan the effective sample size.",
  },
  state: {
    start: "Set performance criteria.",
    pass: "Seek independent evaluation.",
    fail: "Review errors before revising.",
  },
  horizon: {
    one: "Evaluate one step ahead.",
    many: "Score each horizon.",
    long: "Assess long-range uncertainty.",
  },
  season: {
    yes: "Use a seasonal reference.",
    no: "Compare with the last observation.",
    unknown: "Check cycles in training data.",
  },
  future: {
    known: "Use only values known at the forecast date.",
    past: "Construct past-only features.",
    none: "Use the series history.",
  },
  kind: {
    real: "Evaluate continuous errors.",
    counts: "Consider count models.",
    sparse: "Check intermittent demand.",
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
    sharp: "Sharp discontinuity",
    fuzzy: "Fuzzy discontinuity",
    no: "Verify a change in treatment uptake.",
  },
  instrument: { yes: "Assess instrument strength.", no: "Reconsider identification." },
};
const conditional = {
  trace: "Time series only",
  sampling: "Time series only",
  absent: "Multiple input types",
  follow: "Binary outcome",
  compete: "Time to event",
  recruitment: "Binary outcome",
  rare: "Binary or multiclass",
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
              later: "Future observations in known units",
              other: "Transfer from a single series to unseen series",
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
// Navigation only. A route selects a goal and optionally an outcome.
// It never supplies facts about labels, recruitment or follow-up.
const aimSteps = [
  ["Estimate the effect of an intervention or exposure?", "effect"],
  ["Locate or outline structures in images?", "vision"],
  ["Forecast future values in a series?", "forecast"],
  ["Flag unusual records, episodes or shifts?", "detect"],
  ["Find subgroups or explore structure?", "patterns"],
  ["Predict an outcome for a patient or case?", "predict"],
];
const outcomeSteps = [
  ["Is the time until an event the outcome?", "survival"],
  ["Are there exactly two outcome categories?", "binary"],
  ["Are there three or more ordered categories?", "ordinal"],
  ["Are there three or more unordered categories?", "class"],
  ["Is the outcome a count of events?", "count"],
  ["Is it a continuous measurement?", "continuous"],
];
function flowLane(steps, outcome) {
  const prefix = outcome ? "outcome" : "aim";
  return (
    '<section class="flowLane"><h2><b>' +
    (outcome ? "2" : "1") +
    "</b>" +
    (outcome ? "For patient outcome prediction" : "What is the primary objective?") +
    "</h2>" +
    steps
      .map(([question, key], i) => {
        const title = outcome ? limbs.predict[2][key][0] : limbs[key][0];
        const route = outcome
          ? 'data-branch="predict" data-leaf="' + key + '"'
          : key === "predict"
            ? 'data-flow="outcome0"'
            : 'data-branch="' + key + '"';
        const note = outcome ? limbs.predict[2][key][1] : key === "predict" ? "Go to step 2" : limbs[key][1];
        return (
          '<div class="forkRow"><div class="flowQ" id="' +
          prefix +
          i +
          '" tabindex="-1">' +
          question +
          '</div><div class="yesLine">Yes</div><button class="flowEnd" ' +
          route +
          "><strong>" +
          title +
          "</strong><span>" +
          note +
          '</span></button><button class="noLine" data-flow="' +
          prefix +
          (i + 1) +
          '" aria-label="No to ' +
          question +
          ' Continue down">No ↓</button></div>'
        );
      })
      .join("") +
    '<p class="flowStop" tabindex="-1" id="' +
    prefix +
    steps.length +
    '">' +
    (outcome
      ? "Review the endpoint definition before choosing a model."
      : "Clarify the main objective or check whether it falls outside this guide.") +
    "</p></section>"
  );
}
function flowView(simple) {
  $("simpleFlow").hidden = !simple;
  $("overview").hidden = simple;
  $("simpleTab").setAttribute?.("aria-pressed", String(simple));
  $("overviewTab").setAttribute?.("aria-pressed", String(!simple));
  $("mapPreview").hidden = true;
  draft = {};
}
function drawFlow() {
  $("simpleFlow").innerHTML =
    '<p class="sub">Follow No down the page. Select a Yes branch to see the relevant decisions. If unsure, compare all branches.</p><div class="flowLanes">' +
    flowLane(aimSteps, false) +
    flowLane(outcomeSteps, true) +
    '</div><p class="flowNote">For example, predicting culture positivity is a binary task. Predicting time to infection relapse requires follow-up and censoring information.</p>';
}
function mapView(open) {
  $("guideView").hidden = open;
  $("mapView").hidden = !open;
  if (open) {
    drawFlow();
    flowView(true);
    $("branches").innerHTML = Object.entries(limbs)
      .map(
        ([g, [title, criterion, leaves]]) =>
          '<section class="limb"><button class="parent" data-branch="' +
          g +
          '">' +
          title +
          '</button><div class="criterion">' +
          criterion +
          '</div><div class="twigs">' +
          Object.entries(leaves)
            .map(
              ([key, [name, tip, hold]]) =>
                '<div class="twig"><button class="' +
                (hold ? "review" : "") +
                '" data-branch="' +
                g +
                '" data-leaf="' +
                key +
                '"><strong>' +
                name +
                "</strong><span>" +
                tip +
                "</span></button></div>",
            )
            .join("") +
          "</div></section>",
      )
      .join("");
    $("mapPreview").hidden = true;
    $("mapHeading").focus();
  } else $("openMap").focus();
}
function showCriteria(d) {
  const g = d.branch;
  draft = g ? { goal: g } : {};
  const second = g ? questions(draft)[1] : null;
  if (d.leaf) draft[second.k] = d.leaf;
  const nodes = criteriaFor(draft);
  document.querySelectorAll("#branches button").forEach((button) => {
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
      : '<p class="sub">Each fork shows how a choice affects the analysis.</p>') +
    '<div class="criteria">' +
    nodes
      .map((q) => {
        const note =
          d.leaf && conditional[q.k] && !["trace", "sampling", "absent"].includes(q.k)
            ? ""
            : q.combined
              ? q.k === "estimand"
                ? "Trials and observational comparisons"
                : "For one series, only later periods are testable"
              : q.k === "estimand"
                ? q.only === "trial"
                  ? "Randomised studies"
                  : "Observational comparisons"
                : q.k === "unitSplit"
                  ? q.choices.other
                    ? "One regular series"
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
  if (d.flow) {
    const target = $(d.flow);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest" });
    return;
  }
  if (d.map === "simple" || d.map === "overview") {
    flowView(d.map === "simple");
    return;
  }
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
