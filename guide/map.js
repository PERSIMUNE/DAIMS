// Follow No to the next objective and Yes to its selectable tasks.
const mapQuestions = {
  patterns:["Explore inputs|or find patterns?","Exploratory analysis"],
  explain:["Explain a model’s|predictions?","Model interpretation"],
  predict:["Predict an|outcome?","Outcome prediction"],
  forecast:["Forecast a|time series?","Forecasting"],
  detect:["Detect unusual|values or shifts?","Anomaly detection"],
  vision:["Locate findings|in images?","Image localisation"],
  nlp:["Extract information|from text?","Text extraction"],
  effect:["Estimate a|treatment effect?","Causal machine learning"],
  evaluate:["Evaluate an|existing model?","Model evaluation"]
};
function diagram(routes = {}) {
  const title = "What is the primary objective of your study?";
  const blue = "#0775aa",
    pink = "#bf005c",
    ink = "#11527b",
    wire = "#2184b3";
  let a = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1456 988" width="1456" height="988" role="group" aria-label="' +
      title +
      '" font-family="Arial, sans-serif"><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="' +
      wire +
      '" d="M0 0L6 3L0 6Z"/></marker></defs><rect width="1456" height="988" fill="white"/>',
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
  function diamond(x, y, w, h, t, goal) {
    const suggested = Object.hasOwn(routes, goal);
    a.push('<g data-question-goal="' + goal + '"' +
      (suggested ? ' data-highlighted="true" aria-label="'+t.replaceAll("|"," ")+' Potentially relevant based on dataset profile"' : '') + '>');
    a.push(
      '<path fill="' + (suggested ? "#b9edc9" : pink) + '"' +
        (suggested ? ' stroke="'+ink+'" stroke-width="2"' : '') +
        ' d="M' +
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
    textAt(x, y, t, 14, suggested ? ink : "white", 700);
    a.push("</g>");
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
      box(x, y, w-4, h-4, "#b9edc9", 3);
      textAt(x, y, label, key ? 14 : 17, ink, 700);
    } else {
      box(x, y, w, h, style);
      textAt(x, y, label, key ? 14 : 17, "white", key ? 500 : 700);
    }
    a.push("</g>");
  }
  box(728, 28, 548, 46, pink, 23);
  textAt(728, 28, title, 19, "white", 700);
  path("M728 51V62H290V78");
  const short = {
    explain: {local:"Individual prediction",importance:"Feature importance",curves:"Prediction curves",saliency:"Image attribution"},
    evaluate: {external:"Independent external sample",held:"Untouched test sample"},
    effect: {
      trial: "Randomised trial",
      observed: "Baseline treatment comparison",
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
    nlp: {
      entities: "Named entity recognition",
      relations: "Relation extraction",
      attributes: "Attribute extraction",
    },
    patterns: {
      describe: "Distributions and missing data",
      relations: "Relationships between variables",
      groups: "Cluster analysis",
      map: "Dimensionality reduction",
    },
  };
  const ordered=Object.keys(goals);
  ordered.forEach((g,i)=>{
    const x=i<4?290+276*i:152+276*(i-4), y=i<4?142:650;
    const [question,label]=mapQuestions[g];
    diamond(x,y,214,128,question,g);
    if(i===3){
      path("M1225 142H1280V556H152V586");
      tag(1252,129,"No");
    }else if(i===ordered.length-1){
      path("M1363 650H1404V687");
      tag(1384,637,"No");
      textAt(1404,712,"Outside|this guide",14,ink,700);
    }else{
      path("M"+(x+107)+" "+y+"h62");
      tag(x+138,y-12,"No");
    }
    path("M"+x+" "+(y+64)+"v34");
    tag(x+23,y+85,"Yes");
    choice(x,y+124,250,52,g,null,label,blue);
    Object.entries(short[g]).forEach(([key,task],j)=>choice(x,y+175+41*j,246,36,g,key,task,ink));
  });
  return a.join("") + "</svg>";
}
function drawDiagram() {
  const routes = profileRoutes(activeProfile());
  $("diagram").innerHTML = diagram(routes);
  $("mapHint").innerHTML = Object.keys(routes).length
    ? '<span class="legendDot" aria-hidden="true"></span>Highlighted branches indicate potentially relevant analyses based on your dataset'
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
