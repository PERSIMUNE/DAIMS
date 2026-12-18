// The map uses the same question generator and report as the guided view.
// Preview choices remain separate until the investigator applies a path.
const mapNames = {
  predict: "Outcome prediction",
  forecast: "Forecasting",
  detect: "Anomaly detection",
  patterns: "Exploratory analysis",
  vision: "Image analysis",
  effect: "Causal inference",
};
const mapLabels = {
  target: {
    binary: "Binary",
    class: "Multiclass",
    ordinal: "Ordinal",
    continuous: "Continuous",
    count: "Counts",
    survival: "Time to event",
  },
  series: { one: "One series", panel: "Multiple series", irregular: "Irregular timing" },
  unit: { row: "Patient record", point: "Time point", episode: "Episode", shift: "Population shift" },
  explore: { groups: "Subgroups", map: "Dimension reduction", density: "Density clusters" },
  annotations: { mask: "Masks", box: "Boxes", point: "Points", label: "Image labels", none: "Unlabelled" },
  design: {
    trial: "Randomised",
    observed: "Observational",
    long: "Time-varying",
    did: "Policy rollout",
    rd: "Cutoff",
    iv: "Instrument",
    unknown: "Unclear",
  },
};
let draft = {},
  mapHistory = [],
  choosingModes = false;
function mapNext() {
  return questions(draft).find((q) => !draft[q.k] || (q.k === "inputs" && choosingModes));
}
function mapView(open) {
  $("guideView").hidden = open;
  $("mapView").hidden = !open;
  if (open) {
    draft = JSON.parse(JSON.stringify(state));
    mapHistory = [];
    choosingModes = false;
    mapDraw();
    $("mapHeading").focus();
  } else $("openMap").focus();
}
function destination(k, v) {
  const candidate = visible({ ...draft, [k]: v });
  const next = questions(candidate).find((q) => !candidate[q.k]);
  if (next) return next.label;
  const plan = report(candidate, imported?.code || "", imported?.profile || null);
  return (plan.hold ? "Review · " : "Method · ") + plan.title;
}
function mapDraw() {
  const active = draft.goal;
  $("branches").innerHTML = Object.entries(goals)
    .map(([g, label], i) => {
      const second = questions({ goal: g })[1];
      const links = Object.entries(second.choices)
        .map(
          ([v, title]) =>
            '<button title="' +
            title +
            '" aria-label="' +
            mapNames[g] +
            " · " +
            title +
            '" aria-pressed="' +
            (active === g && draft[second.k] === v) +
            '" data-branch="' +
            g +
            '" data-leaf="' +
            v +
            '">' +
            (mapLabels[second.k]?.[v] || title) +
            "</button>",
        )
        .join("");
      return (
        '<div class="limb"><button class="parent" aria-pressed="' +
        (g === active) +
        '" data-branch="' +
        g +
        '" title="' +
        label +
        '"><span>0' +
        (i + 1) +
        "</span>" +
        mapNames[g] +
        '</button><div class="leaves">' +
        links +
        "</div></div>"
      );
    })
    .join("");
  const pending = mapNext();
  const route = questions(draft)
    .filter((q) => draft[q.k])
    .map((q) =>
      [draft[q.k]]
        .flat()
        .map((x) => q.choices[x])
        .join(" + "),
    );
  const html = [];
  if (!active) {
    html.push(
      '<div class="eyebrow">Worked example</div><h3>Will a blood culture grow a pathogen?</h3><p>Choose outcome prediction and a binary outcome. The first decision concerns follow-up.</p><button class="primary" data-branch="predict" data-leaf="binary">Explore this path →</button>',
    );
  } else {
    html.push('<div class="eyebrow">' + mapNames[active] + "</div>");
    if (route.length === 1) html.push('<p class="mapExample">' + hints[active] + "</p>");
    const answered = questions(draft).filter((q) => draft[q.k]);
    if (route.length > 1)
      html.push(
        '<div class="crumbs">' +
          route
            .slice(1)
            .map(
              (text, i) =>
                '<button data-revise="' +
                answered[i + 1].k +
                '" title="Change this answer">' +
                text +
                "</button>",
            )
            .join(" → ") +
          "</div>",
      );
    if (pending) {
      html.push(
        "<h3>" +
          pending.label +
          '</h3><div class="' +
          (pending.k === "inputs" ? "fork" : "treeChoices") +
          '">' +
          Object.entries(pending.choices)
            .map(([v, t]) =>
              pending.k === "inputs"
                ? '<button data-answer="' +
                  v +
                  '" aria-pressed="' +
                  !!draft.inputs?.includes(v) +
                  '">' +
                  t +
                  "</button>"
                : '<button data-answer="' +
                  v +
                  '"><strong>' +
                  t +
                  '</strong><span aria-hidden="true">→</span><span>' +
                  destination(pending.k, v) +
                  "</span></button>",
            )
            .join("") +
          "</div>",
      );
      if (pending.k === "inputs" && draft.inputs?.length)
        html.push('<button data-map="next" class="primary">Continue with selected inputs</button>');
      const tip = questionTip(draft, pending.k);
      if (tip) html.push('<p class="guidehelp">' + tip + "</p>");
    } else {
      const preview = report(draft, imported?.code || "", imported?.profile || null);
      html.push(
        '<div class="eyebrow">' +
          (preview.hold ? "Review required" : "Suggested starting point") +
          "</div><h3>" +
          preview.title +
          "</h3><p>" +
          preview.steps[0][1] +
          "</p>",
      );
    }
    html.push(
      '<div class="row mapActions">' +
        (mapHistory.length ? '<button data-map="back">Back</button>' : "") +
        '<button class="primary" data-map="apply">' +
        (pending ? "Continue in guide" : "View full plan") +
        '</button></div><p class="guidehelp">' +
        (imported ? "Your linked report stays attached. " : "") +
        (state.goal ? "Applying this path replaces the current answers." : "") +
        "</p>",
    );
  }
  $("mapPreview").innerHTML = html.join("");
}
function mapClick(d) {
  if (d.map === "open" || d.map === "close") {
    mapView(d.map === "open");
    return;
  }
  if (d.map === "apply") {
    state = draft;
    example = "";
    if (!imported) source = "";
    mapView(false);
    draw();
    const next = questions(state).find((q) => !state[q.k]);
    if (next) focusField(next.k);
    else {
      $("results").focus();
      $("results").scrollIntoView({ block: "start" });
    }
    return;
  }
  if (d.map === "back") {
    if (!mapHistory.length) return;
    ({ draft, choosingModes } = mapHistory.pop());
  } else {
    mapHistory.push({ draft: { ...draft }, choosingModes });
    if (d.revise) {
      const previous = {};
      for (const q of questions(draft)) {
        if (q.k === d.revise) break;
        previous[q.k] = draft[q.k];
      }
      draft = previous;
      choosingModes = false;
    } else if (d.branch) {
      draft = { goal: d.branch };
      choosingModes = false;
      if (d.leaf) draft[questions(draft)[1].k] = d.leaf;
    } else if (d.map === "next") {
      choosingModes = false;
    } else {
      const k = mapNext().k;
      if (k === "inputs") {
        const values = new Set(draft.inputs || []);
        if (values.has(d.answer)) values.delete(d.answer);
        else values.add(d.answer);
        if (values.size) draft.inputs = [...values];
        else delete draft.inputs;
        choosingModes = true;
      } else draft[k] = d.answer;
      draft = visible(draft);
    }
  }
  mapDraw();
  const panel = $("mapPreview");
  panel.scrollTop = 0;
  panel.focus({ preventScroll: true });
  if (window.innerWidth <= 900) panel.scrollIntoView({ block: "start" });
}
