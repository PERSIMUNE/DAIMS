// The flowchart uses the same objective and task keys as the questionnaire.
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
  ["patterns", "Explore the|data?"],
];
function diagram() {
  const title = "What is the primary objective of this analysis?";
  const blue = "#1176a7",
    pink = "#ad0057",
    ink = "#123852",
    wire = "#2184b3";
  let a = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 622" width="1260" height="622" role="group" aria-label="' +
      title +
      '" font-family="Arial, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="' +
      wire +
      '" d="M0 0L6 3L0 6Z"/></marker></defs><rect width="1260" height="622" fill="white"/>',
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
    effect: {
      trial: "Randomised trial",
      observed: "Baseline treatment",
      long: "Time-varying treatment",
      did: "Difference-in-differences",
      rd: "Regression discontinuity",
      iv: "Instrumental variables",
    },
    forecast: { one: "One time series", panel: "Multiple time series" },
    detect: {
      row: "Record anomaly",
      point: "Point anomaly",
      episode: "Anomalous episode",
      shift: "Distribution shift",
    },
    predict: {
      binary: "Binary",
      survival: "Time to event",
      class: "Nominal",
      ordinal: "Ordinal",
      continuous: "Continuous",
      count: "Count",
    },
    vision: {
      mask: "Segmentation",
      box: "Object detection",
      point: "Point localisation",
      label: "Image classification",
    },
    patterns: {
      describe: "Distributions and missing data",
      relations: "Relationships between variables",
      groups: "Cluster analysis",
      density: "Density-based clustering",
      map: "Dimensionality reduction",
    },
  };
  const notes = {
    effect: "Define the causal contrast,|time zero and assumptions.",
    forecast: "Specify observation intervals|and forecast horizons.",
    detect: "Define the reference period|and review procedure.",
    patterns: "Check whether patterns vary|across patients or sites.",
  };
  objectives.forEach(([g, q], i) => {
    const x = xs[i];
    diamond(x, 139, 196, 118, q);
    if (i < 4) path("M" + (x + 98) + " 139H" + (xs[i + 1] - 98));
    else {
      path("M1188 139H1220V178");
      textAt(1211, 202, "Outside|this guide", 13, ink, 600);
    }
    tag(x + 120, 125, "No");
    path("M" + x + " 198V231");
    tag(x + 25, 213, "Yes");
    choice(x, 255, 230, 46, g, null, titles[g], blue);
    const keys = Object.keys(short[g]);
    if (g === "predict") {
      textAt(x, 296, "Patient or case", 14, ink, 700);
      keys.forEach((k, j) =>
        choice(x + (j % 2 ? 57 : -57), 328 + 46 * Math.floor(j / 2), 110, 42, g, k, short.predict[k], ink),
      );
      textAt(x, 461, "Image-based tasks", 14, ink, 700);
      Object.keys(short.vision).forEach((k, j) =>
        choice(x, 491 + j * 34, 224, 31, "vision", k, short.vision[k], ink),
      );
    } else {
      keys.forEach((k, j) => choice(x, 316 + j * 41, 224, 37, g, k, short[g][k], ink));
      textAt(x, 570, notes[g], 14, ink, 500);
    }
  });
  return a.join("") + "</svg>";
}
function drawDiagram() {
  $("diagram").innerHTML = diagram();
  $("mapHint").textContent = state.goal
    ? "Select a task to start a new plan, or open the guide to keep your answers."
    : "Select an objective or task to start the guide.";
}
function mapView(open) {
  $("guideView").hidden = open;
  $("mapView").hidden = !open;
  if (open) {
    drawDiagram();
    $("mapHeading").focus();
  } else $("openMap").focus();
}

function mapClick({ map, branch, leaf }) {
  if (map === "open" || map === "close") return mapView(map === "open");
  if (!Object.hasOwn(goals, branch)) return;
  const initial = { goal: branch };
  const q = questions(initial)[1];
  if (leaf) {
    if (!Object.hasOwn(q.choices, leaf)) return;
    initial[q.k] = leaf;
  }
  state = branch === "vision" && leaf === "label" ? { goal: "predict", inputs: ["image"] } : initial;
  example = "";
  if (!imported) source = "";
  draw();
  mapView(false);
  const next = questions(state).find((q) => !state[q.k] && !Object.hasOwn(defaults, q.k));
  if (next) focusField(next.k);
  else {
    $("results").focus({ preventScroll: true });
    $("results").scrollIntoView({ block: "start" });
  }
}
