function provisional(p){
 return p.hold && p.stage==="provisional" && p.options.length>=2 && p.options.every(o=>o.keys.length)
   && p.tools.some(t=>t.stage==="preparation") && p.tools.every(t=>t.stage==="preparation" || (t.stage==="conditional" && t.why.startsWith("After ")));
}
// Fixed developer-defined contrast cases. Run with Node from the repository root.
const assert = require("node:assert/strict");
const baseline = process.argv.includes("--baseline");
const r = require("../guide/rules");
const z = require("../guide/profiles.json");
const input = (k) => ({ ...r.examples[k][1] });
const clean = z.reviewed;
const { class1, class2, classes, smallestClass, largestClass, ...continuous } = clean;
const events = { ...continuous, numericOutcome: 1, eventRows: 0, censoredRows: 12, unknownEvents: 0 };
const x = [];
function test(pair, description, k, change, profile, expected, code) {
  const answers = r.visible({ ...input(k), ...change });
  const report = r.report(answers, code || "", profile);
  assert(report, description);
  if (!baseline && report.hold) assert(provisional(report),description);
  const observed = report.hold ? "Review" : report.title;
  x.push({ pair, description, expected, observed, pass: expected === observed, answers, profile, code });
}
const log = "Logistic regression",
  stop = "Review";
test(1, "Culture result available", "culture", {}, null, log);
if(baseline) test(1, "Culture follow-up incomplete", "culture", { follow: "no" }, null, stop);
else {
  assert.equal(r.report({...input("culture"),follow:"no"}),null);
  test(1,"Culture results missing for all cases","culture",{}, {...clean,missingOutcomes:clean.rows,classes:0,class1:0,class2:0,smallestClass:0,largestClass:0},stop);
}
test(2, "Repeat visits treated as independent", "clinic", {}, z.repeated, stop, r.presets.repeated);
test(2, "Visits grouped by patient", "repeat", {}, z.repeated, log, r.presets.repeated);
test(3, "Temperature observed", "bp", {}, { ...continuous, numericOutcome: 1 }, "Linear regression");
test(
  3,
  "All temperatures missing",
  "bp",
  {},
  { ...continuous, numericOutcome: 1, missingOutcomes: 12 },
  stop,
);
test(
  4,
  "Relapse events recorded",
  "relapse",
  {},
  { ...events, eventRows: 3, censoredRows: 9 },
  "Competing-risk assessment",
);
test(4, "All relapse times censored", "relapse", {}, events, stop);
test(5, "Single ward series, future periods", "beds", {}, null, "Last-observation forecast");
test(5, "Multiple ward series, test on new sites", "beds", { series:"panel",unitSplit: "site" }, null, "Last-observation forecast");
test(6, "Unlabelled chart review", "rareReview", {}, null, "Outlier screening");
test(
  6,
  "Confirmed cases and controls",
  "rareReview",
  { truth: "both" },
  null,
  "Supervised anomaly detection",
);
test(7, "Sepsis subgroups", "phenotype", {}, null, baseline ? "Subgroup discovery" : "Cluster analysis");
test(
  7,
  "Sepsis subgroup stability with repeated visits",
  "phenotype",
  {},
  z.repeated,
  "Cluster analysis",
);
test(8, "Lung lesion masks", "scan", {}, null, "Semantic segmentation");
test(8, "Lesion bounding boxes", "scan", { annotations: "box" }, null, "Object detection");
test(9, "Antibiotic comparison, conditional effects", "effects", {}, null, "Heterogeneous treatment effects");
test(9, "Antibiotic comparison, treated participants", "effects", { estimand: "treated" }, null, "Average effect among treated participants");
test(
  10,
  "Valid event status",
  "relapse",
  {},
  { ...events, eventRows: 3, censoredRows: 9 },
  "Competing-risk assessment",
);
test(10, "All event codes unknown", "relapse", {}, { ...events, unknownEvents: 12, censoredRows: 0 }, stop);
test(11, "One identifier per scan", "scan", { unitSplit: "new" }, clean, "Semantic segmentation");
test(11, "Repeated scan identifiers assumed independent", "scan", { unitSplit: "new" }, z.repeated, stop);
test(12, "Count target with categorical outcome", "visits", {}, clean, stop);
test(12, "Count target without profile", "visits", {}, null, "Poisson regression");
const unique = new Map(x.map((t) => [JSON.stringify([t.answers, t.profile, t.code]), t.pass]));
const matches = x.filter((t) => t.pass).length;
const distinctMatches = [...unique.values()].filter(Boolean).length;
if (process.argv.includes("--json")) console.log(JSON.stringify(x, null, 2));
else
  console.log(
    matches +
      "/" +
      x.length +
      " runs and " +
      distinctMatches +
      "/" +
      unique.size +
      " distinct inputs matched expectations",
  );
assert.equal(x.length, 24);
assert.equal(unique.size, 23);
assert.equal(distinctMatches, baseline ? 18 : 23);
assert.equal(matches, baseline ? 19 : 24);
if (baseline)
  assert.deepEqual(
    x.filter((t) => !t.pass).map((t) => t.pair),
    [3, 4, 7, 10, 11],
  );
