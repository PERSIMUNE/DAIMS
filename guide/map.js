// The flowchart uses the same objective and task keys as the questionnaire.
const titles = {
  effect: "Causal inference",
  forecast: "Forecasting",
  detect: "Anomaly detection",
  predict: "Outcome prediction",
  patterns: "Exploratory analysis",
  vision: "Image localisation|and segmentation",
};
const objectives = [
  ["effect", "Estimate a|causal effect?"],
  ["forecast", "Forecast a|time series?"],
  ["detect", "Detect an|anomaly?"],
  ["vision", "Locate or outline|an image finding?"],
  ["predict", "Predict an|outcome?"],
  ["patterns", "Explore the|data?"],
];
function diagram(routes = {}) {
  const title = "What is the primary objective of this analysis?";
  const blue = "#1176a7",
    pink = "#ad0057",
    ink = "#123852",
    wire = "#2184b3";
  let a = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1480 604" width="1480" height="604" role="group" aria-label="' +
      title +
      '" font-family="Arial, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="' +
      wire +
      '" d="M0 0L6 3L0 6Z"/></marker></defs><rect width="1480" height="604" fill="white"/>',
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
    const suggested = Object.hasOwn(routes, goal) && (!key || routes[goal].includes(key));
    a.push(
      '<g class="route" tabindex="0" role="button" aria-label="' +
        label.replaceAll("|", " ") + (suggested ? ", suggested by dataset profile" : "") +
        '" data-branch="' +
        goal +
        '"' +
        (key ? ' data-leaf="' + key + '"' : "") +
        (suggested ? ' data-suggested="true"' : "") +
        ">",
    );
    if (suggested) {
      box(x, y, w, h, ink);
      box(x, y, w-4, h-4, "#ffe196", 3);
      a.push('<path fill="'+ink+'" d="M'+(x-w/2+15)+' '+(y-7)+'l7 7-7 7-7-7Z"/>');
      textAt(x+8, y, label, key==="describe" ? 13 : key ? 14 : 17, ink, 700);
    } else {
      box(x, y, w, h, style);
      textAt(x, y, label, key ? 14 : 17, "white", key ? 500 : 700);
    }
    a.push("</g>");
  }
  box(740, 28, 570, 46, pink, 23);
  textAt(740, 28, title, 19, "white", 700);
  path("M740 51V64H122V79");
  const xs = [122, 364, 606, 848, 1090, 1332];
  const short = {
    effect: {
      trial: "Randomised trial",
      observed: "Baseline treatment comparison",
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
      class: "Unordered categories",
      ordinal: "Ordered categories",
      continuous: "Continuous",
      count: "Count",
    },
    vision: {
      mask: "Segmentation",
      box: "Object detection",
      point: "Point localisation",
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
    effect: "Specify the intervention|and comparison.",
    predict: "For a whole-image label,|choose the outcome type.",
    vision: "Use masks for regions, boxes|for objects or points for landmarks.",
    forecast: "Specify when measurements|are taken and how far ahead|to forecast.",
    detect: "Specify which observations|represent normal variation.",
    patterns: "Check whether patterns vary|across patients or sites.",
  };
  objectives.forEach(([g, q], i) => {
    const x = xs[i];
    diamond(x, 139, 196, 118, q);
    if (i < objectives.length - 1) path("M" + (x + 98) + " 139H" + (xs[i + 1] - 98));
    else {
      path("M1430 139H1435V184");
      textAt(1435, 207, "Outside|this guide", 13, ink, 600);
    }
    tag(x + (i === objectives.length - 1 ? 115 : 120), 125, "No");
    path("M" + x + " 198V231");
    tag(x + (i === objectives.length - 1 ? -25 : 25), 213, "Yes");
    choice(x, 255, 230, 46, g, null, titles[g], blue);
    const keys = Object.keys(short[g]);
    keys.forEach((k, j) => choice(x, 311 + j * 40, 224, 36, g, k, short[g][k], ink));
    textAt(x, 569, notes[g], 14, ink, 500);
  });
  return a.join("") + "</svg>";
}
function drawDiagram() {
  const routes = profileRoutes(activeProfile());
  $("diagram").innerHTML = diagram(routes);
  $("mapHint").textContent = Object.keys(routes).length
    ? "◆ Highlighted branches indicate potentially relevant analyses based on your dataset. All branches remain available."
    : state.goal
    ? "Select a task to start a new plan, or open the guide to keep your answers."
    : "Select an objective or task to start the guide.";
}
function mapView(open) {
  $("guideView").hidden = open;
  $("mapView").hidden = !open;
  if (open) {
    drawDiagram();
    $("mapHeading").focus();
    const panel=$("diagram");
    const first=panel.querySelector?.('[data-suggested="true"]');
    panel.scrollLeft=0;
    if(first && panel.scrollWidth>panel.clientWidth){
      const offset=first.getBoundingClientRect().left-panel.getBoundingClientRect().left;
      panel.scrollLeft=Math.max(0,offset-16);
    }
  } else ($("openMap").hidden ? $("reportMap") : $("openMap")).focus();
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
  state = startObjective(initial);
  example = "";

  draw();
  mapView(false);
  const next = questions(state).find((q) => !state[q.k] && !q.optional);
  if (next) focusField(next.k);
  else {
    $("results").focus({ preventScroll: true });
    $("results").scrollIntoView({ block: "start" });
  }
}
