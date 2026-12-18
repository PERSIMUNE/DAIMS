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
      '<h3>Explore a study design</h3><p>Select an aim or a branch. Answers determine the next question. Some paths pause for clarification.</p><div class="examplebox">For example, choose <b>Outcome prediction → Time to event</b> to see why competing events matter.</div>',
    );
  } else {
    html.push(
      '<div class="eyebrow">' + mapNames[active] + '</div><p class="mapExample">' + hints[active] + "</p>",
    );
    if (route.length > 1) html.push('<p class="crumbs">' + route.slice(1).join(" → ") + "</p>");
    if (pending) {
      html.push(
        "<h3>" +
          pending.label +
          '</h3><div class="fork">' +
          Object.entries(pending.choices)
            .map(
              ([v, t]) =>
                '<button data-answer="' +
                v +
                '" aria-pressed="' +
                (pending.k === "inputs" && !!draft.inputs?.includes(v)) +
                '">' +
                t +
                "</button>",
            )
            .join("") +
          "</div>",
      );
      if (pending.k === "inputs" && draft.inputs?.length)
        html.push('<button data-map="next" class="primary">Continue with selected inputs</button>');
      if (tips[pending.k]) html.push('<p class="guidehelp">' + tips[pending.k] + "</p>");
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
    if (d.branch) {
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
