const assert = require("node:assert/strict"),
  fs = require("fs"),
  vm = require("vm"),
  r = require("./rules");
let count = 0;
function check(s) {
  const p = r.report(s);
  assert(p, JSON.stringify(s));
  assert(p.illustration);
  for (const q of r.questions(s)) assert(r.tips[q.k], q.k);
  for (const [key] of Object.entries(p.decisions)) {
    if (r.tips[key])
      assert(
        p.decisionReading.some((row) => row.id === key),
        key,
      );
  }
  for (const t of p.tools) {
    if (t.reading) {
      assert(t.reading.label && t.reading.scope);
      assert.equal(new URL(t.reading.url).protocol, "https:");
    }
    assert(t.name && t.why && t.language);
    assert.equal(new URL(t.url).protocol, "https:");
  }
  if (!p.hold) assert(p.tools.length);
  assert(p.title && p.steps.length);
  assert(!JSON.stringify(p).includes("undefined"));
  for (const [a, b] of p.steps) assert(a && b);
  assert(p.sources.length > 0);
  assert.deepEqual(
    p.sources,
    p.evidence.flatMap((g) => g.keys),
  );
  for (const k of p.sources) assert(r.refs[k]);
  count++;
  return p;
}
assert.deepEqual(Object.keys(r.literature.tools).sort(), Object.keys(r.catalog).sort());
for (const key of Object.keys(r.catalog)) {
  const { reading, url } = r.softwareOption(key);
  assert.equal(new URL(url).protocol, "https:");
  const entry = r.literature.tools[key];
  if (entry) assert.equal(reading.url, r.refs[entry[1]][1]);
  else assert.equal(reading, null);
}
for (const key of [...Object.keys(r.tips), ...r.checks.map((_, i) => "check." + (i + 1))])
  assert(r.literature.rules[key], key);
for (const [id, [topic, reason, keys]] of Object.entries(r.literature.rules)) {
  assert(topic && reason && (keys.length || id.startsWith("check.")), id);
  for (const key of keys) assert(new URL((r.literature.papers[key] || r.refs[key])[1]).protocol === "https:");
}
const sample = (k) => ({ ...r.examples[k][1] });
for (const k in r.examples) {
  const full = sample(k);
  check(full);
  const core = { ...full };
  const skipped = r.questions(full).filter((o) => o.optional);
  for (const { k } of skipped) delete core[k];
  const result = check(core);
  for (const { k, label } of skipped) {
    assert(!(k in result.decisions));
    assert(!result.answers.some(([text]) => text === label));
  }
  assert(!/Unsure|None yet|\u2014/i.test(JSON.stringify(result.answers)));
}
assert(r.report({ goal: "predict", target: "binary", follow: "yes", labels: "none" }).hold);
assert(!r.report({ goal: "forecast" }));
assert(check({ ...sample("clinic"), follow: "no" }).hold);
assert(check({ ...sample("clinic"), labels: "none" }).hold);
assert(check({ ...sample("scan"), annotations: "none" }).hold);
assert(
  check({ ...sample("beds"), unitSplit: "site", series: "panel" }).steps.some((x) => x[1].includes("sites")),
);
assert(!r.report({ ...sample("clinic"), target: "survival" }));
assert(!r.report({ ...sample("combined"), inputs: ["signal"] }));
for (const target in r.targets) {
  for (let mask = 1; mask < 128; mask++) {
    let inputs = Object.keys(r.modes).filter((_, i) => mask & (1 << i));
    let p = check({
      ...sample("clinic"),
      inputs,
      imaging: "ct",
      assay: "genome",
      target,
      compete: "no",
      sampling: "regular",
      trace: "ecg",
      absent: "yes",
    });
    assert.equal(
      p.steps.some((x) => x[0] === "Test multimodal value"),
      inputs.length > 1,
    );
  }
}
for (const series of ["one", "panel"])
  for (const sampling of ["regular", "irregular"])
    for (const horizon of ["one", "many"])
      for (const season of ["yes", "no", "unknown"])
        for (const future of ["known", "past", "none"])
          for (const kind of ["counts", "sparse", "real"]) {
            const p = check({ ...sample("beds"), series, sampling, horizon, season, future, kind });
            assert(p.steps.some((x) => x[0] === "Backtest chronologically"));
          }

for (const series of ["one", "panel"]) {
  const irregular = { ...sample("beds"), series, sampling: "irregular" };
  const plan = r.report(irregular);
  assert(!plan.hold && plan.sources.includes("visits"));
  assert(!plan.decisions.season);
  assert(!plan.tools.some((t) => ["Chronos", "TimesFM"].includes(t.name)));
  assert(!r.report({ ...irregular, sampling: undefined }));
  assert(!r.report({ ...irregular, series: "irregular" }));
  assert(!r.report({ ...irregular, horizon: "long" }));
  if (series === "panel") assert(!r.report({ ...irregular, unitSplit: "site" }).hold);
}
for (const unit of ["row", "point", "episode", "shift"])
  for (const truth of ["normal", "both", "mixed"])
    for (const action of ["batch", "live"]) {
      const p = check({ ...sample("monitor"), unit, truth, action, inputs: ["table"] });
      assert.equal(p.decisions.truth === undefined, unit === "shift");
      assert.equal(
        p.steps.some((x) => x[0] === "Define event matching"),
        unit === "episode",
      );
    }
for (const explore of ["groups", "map", "density"])
  check({ goal: "patterns", explore, inputs: ["table"], unitSplit: "new", state: "start" });
for (const annotations of ["mask", "box", "point", "label", "none"])
  check({ ...sample("scan"), annotations });
for (const design of ["trial", "observed", "unknown"])
  assert(check({ goal: "effect", design, protocol: "no" }).hold);
console.log(count, "complete scenarios passed");
const fixture = (name) => fs.readFileSync(require("node:path").join(process.argv[2], name));
const html = fixture("DAIMS-guide.html").toString();
const importer = fs
  .readFileSync("import.js", "utf8")
  .replace("DAIMS_EXPECTED_ITEMS", fs.readFileSync("items.json", "utf8"));
assert.equal(
  html,
  fs
    .readFileSync("screen.html", "utf8")
    .replace("__LOGO__", fs.readFileSync("../DAIMSlogo.svg").toString("base64"))
    .replace("/*MAP_CSS*/", fs.readFileSync("map.css", "utf8"))
    .replace("/*MAP_JS*/", fs.readFileSync("map.js", "utf8"))
    .replace("/*RULES*/", fs.readFileSync("rules.js", "utf8"))
    .replace("/*PAPER_DATA*/ null", fs.readFileSync("literature.json", "utf8"))
    .replace("/*IMPORT*/", importer)
    .replace("/*PUBLIC_REPORTS*/", fs.readFileSync("public-reports.json", "utf8"))
    .replace("/*DEMOS*/", fs.readFileSync("profiles.json", "utf8")),
);
const elements = {},
  events = {},
  files = [];
const element = () => ({
  innerHTML: "",
  focus() {},
  scrollIntoView() {},
  remove() {},
  click() {
    files.push(this.download);
  },
});
const window = { innerWidth: 1000 };
const document = {
  getElementById: (id) => (elements[id] ??= element()),
  addEventListener: (k, fn) => (events[k] = fn),
  createElement: element,
  body: { appendChild() {} },
};
const context = { window, document, URL, Blob, TextDecoder, DecompressionStream, setTimeout: (f) => f() };
vm.runInNewContext(html.split("<script>")[1].split("</script>")[0], context);
function click(dataset, id = "") {
  events.click({ target: { closest: () => ({ dataset, id }) } });
}
assert.equal((elements.cases.innerHTML.match(/includes DAIMS checklist/g) || []).length, 4);
const menuKeys = [...elements.cases.innerHTML.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(menuKeys).size, 16);
assert.equal(menuKeys.length, 16);
assert.deepEqual(menuKeys.slice(0, 4), ["clinic", "beds", "admissions", "flunet"]);
for (const [key, expected] of [["admissions", "Multinomial logistic regression"], ["flunet", "Last-observation forecast"]]) {
  click({ case: key });
  const demo = require("./public-reports.json")[key];
  assert.equal(vm.runInNewContext("codeNow()", context), demo.code);
  assert.equal(vm.runInNewContext("activeProfile().rows", context), key === "admissions" ? 101766 : 365);
  assert.equal(vm.runInNewContext("last.title", context), expected);
  if (key === "admissions") {
    const conflicting = r.report({...sample(key), unitSplit: "new"}, demo.code, demo.profile);
    assert(conflicting.hold && !conflicting.tools.length);
  } else {
    assert.equal(r.report({...sample(key), season: "yes"}, demo.code, demo.profile).title, "Seasonal naïve forecast");
  }
}
const menuStates = menuKeys.map(sample);
assert.deepEqual(new Set(menuStates.map((s) => s.goal)), new Set(Object.keys(r.goals)));
assert.deepEqual(new Set(menuStates.filter((s) => s.goal === "predict").map((s) => s.target)), new Set(Object.keys(r.targets)));
assert(html.includes("<summary>Relevant references</summary>"));
for (const [label, url] of Object.values(r.refs)) {
  assert(!label.includes(" · ") && /\b(?:19|20)\d{2}[.;]/.test(label), url);
  assert(label.endsWith("."), url);
}
for (const k in r.examples) {
  click({ case: k });
  assert(elements.results.innerHTML.includes(r.report(sample(k)).title));
  const result = elements.results.innerHTML;
  assert(!result.includes('class="path"'));
  assert(!/Why does this matter|Compare branches|data-contrast|compareTopic/.test(html));
  const cites = [...elements.fields.innerHTML.matchAll(/id="cite-([^"]+)-(\d+)" href="#note-(\d+)"/g)];
  const numbers = [...new Set(cites.map((m) => Number(m[2])))];
  assert(numbers.length > 0);
  assert.deepEqual(numbers, numbers.map((_, i) => i + 1));
  assert.equal((elements.fields.innerHTML.match(/<span class="questionEnd">\S+\?<sup class="cite">\[/g) || []).length,
    new Set(cites.map((m) => m[1])).size);
  for (const [, key, n, target] of cites) {
    assert.equal(n, target, key);
    assert(elements.sources.innerHTML.includes('id="note-' + n + '"'));
    assert(elements.sources.innerHTML.includes('-' + n + '">↑ Back to question'));
  }
  const urls = [...elements.sources.innerHTML.matchAll(/href="(https:[^"]+)"/g)].map(m => m[1]);
  assert.equal(urls.length, new Set(urls).size);
  for (const item of r.report(sample(k)).answerReasons)
    for (const source of item.papers) assert(elements.sources.innerHTML.includes(source.url), item.id);
  for (const t of r.report(sample(k)).tools) {
    assert(result.includes(t.url), t.name);
    if (t.reading && t.reading.url !== r.refs.relapseStudy[1]) assert((result + elements.sources.innerHTML).includes(t.reading.url), t.name);
  }
  assert(
    !/With limited data|may end too early|Refine the plan|Molecular and omics data|or locate a finding/i.test(
      result + elements.fields.innerHTML,
    ),
  );
  assert(!/undefined|\u2014/.test(result + elements.fields.innerHTML));
  assert(!result.includes("Assess sample size requirements before tuning"));
  assert(!result.includes("Methodological notes"));
  assert(!elements.sources.innerHTML.includes("Published example"));
  for (const q of r.questions(sample(k))) assert(!elements.sources.innerHTML.includes(q.label));
  assert(!elements.sources.innerHTML.includes("<p>"));
  for (const row of r.report(sample(k)).options) {
    assert(result.includes(row.name));
    for (const id of row.keys) assert(r.refs[id]);
  }
  assert(!result.includes("Unique record identifiers"));
  assert(!result.includes("Blood culture example"));
  assert(!result.includes("Published use"));
  if (["clinic", "repeat"].includes(k)) {
    assert(!result.includes("gradient-boosted trees"));
    assert(!result.includes("ranger ↗"));
  }
  if (["clinic", "beds", "admissions", "flunet"].includes(k)) {
    assertCompact(elements.linkbox.innerHTML);
    assert(!elements.linkbox.innerHTML.includes("data-proposal"));
  }
  if (k === "beds") {
    assert(result.includes("<strong>Baseline forecast</strong><br>Seasonal naïve forecast.</p>"));
    assert(!result.includes("Monday"));
  }
  if (k === "culture") {
    const main = result.split("<details")[0];
    assert(!main.includes("Logistic regression"));
    assert(main.includes("Suggested approaches and software tools"));
    assert(result.includes("<summary>Analysis options</summary>"));
    assert(result.includes("<strong>Baseline model</strong><br>Logistic regression."));
    assert(result.includes("<summary>Relevant software tools ("));
    assert(!/Suggested starting point|Models and software/.test(result));
    assert(!main.includes("Partition before preprocessing"));
    assert(!result.includes("Partition before preprocessing"));
    assert(!r.report(sample(k)).warnings.length);
  }
  click({ save: "json" });
  click({ save: "md" });
}
assert.equal(files.length, Object.keys(r.examples).length * 2);
click({}, "reset");
click({ goal: "predict" });
assert(elements.results.hidden);
assert(elements.fields.innerHTML.includes("blood culture"));
assert(!/ECG|electrocardiogram/i.test(elements.fields.innerHTML));
elements.fields.onchange({ target: { id: "target", value: "binary" } });
assert(elements.fields.innerHTML.includes("follow"));
elements.fields.onchange({ target: { id: "target", value: "continuous" } });
assert(!elements.fields.innerHTML.includes('id="follow"'));
console.log("Simulated interface and file actions passed");

assert(check({ ...sample("beds"), quality: "no" }).hold);
assert(check({ ...sample("beds"), unitSplit: "other" }).hold);
assert(
  check({ ...sample("beds"), support: "limited" }).steps.every((a) => a[0] !== "Test a nonlinear forecast"),
);
for (const k of Object.keys(r.examples)) {
  if (k === "effects") continue;
  for (const state of ["start", "pass", "fail"]) {
    const p = check({ ...sample(k), state });
    assert.equal(
      p.steps.at(-1)[0],
      { start: "Before comparisons", pass: "Confirm independently", fail: "Reassess or stop" }[state],
    );
  }
}
console.log(count, "total test cases including stop conditions and final decisions");
const names = (s) => check(s).tools.map((t) => t.name);
for (const design of ["trial", "observed"])
  for (const endpoint of ["time", "binary", "value"])
    for (const estimand of design === "trial" ? ["average", "subgroup"] : ["average", "subgroup", "treated"])
      for (const random of ["person", "group"]) {
        const s = { ...sample("effects"), design, endpoint, estimand, random };
        const kits = names(s);
        assert.equal(kits.includes("grf"), estimand === "subgroup" && endpoint !== "time");
        assert.equal(
          kits.includes("DoubleML"),
          design === "observed" && estimand !== "subgroup" && endpoint !== "time",
        );
        assert.equal(
          kits.includes("tmle"),
          design === "observed" && estimand === "average" && endpoint !== "time",
        );
      }
for (const [design, field, values] of [
  ["iv", "instrument", ["yes", "no"]],
  ["rd", "threshold", ["sharp", "fuzzy", "no"]],
  ["did", "rollout", ["same", "staggered", "no"]],
  ["long", "feedback", ["yes", "no", "unknown"]],
]) {
  for (const v of values)
    assert.equal(
      check({ goal: "effect", design, protocol: "yes", [field]: v }).hold,
      design !== "long" && v === "no",
    );
}
for (const overlap of ["poor", "missing", "unknown"]) assert(check({ ...sample("effects"), overlap }).hold);
for (const target of Object.keys(r.targets)) {
  const a = names({ ...sample("clinic"), target, compete: "no" });
  assert.equal(a.includes("MAIT"), ["binary", "continuous", "survival"].includes(target));
  assert.equal(a.includes("ExplaineR"), ["binary", "continuous", "class"].includes(target));
}
assert(!names(sample("combined")).includes("MAIT"));
for (const trace of ["ecg", "eeg", "vitals", "other"])
  for (const sampling of ["regular", "irregular"]) {
    const k = names({ ...sample("rhythm"), trace, sampling });
    assert.equal(k.includes("NeuroKit2"), trace === "ecg" && sampling === "regular");
    assert.equal(k.includes("MNE-Python"), trace === "eeg" && sampling === "regular");
  }
click({ case: "effects" });
assert(elements.results.innerHTML.includes("EconML"));
click({ case: "rhythm" });
assert(elements.results.innerHTML.includes("ExplaineR"));
const cards = [
  { dataset: { language: "R" } },
  { dataset: { language: "Python / R" } },
  { dataset: { language: "Python" } },
];
document.querySelectorAll = (q) => (q === "[data-language]" ? cards : []);
click({ lang: "R" });
assert.deepEqual(
  cards.map((x) => x.hidden),
  [false, false, true],
);
click({ lang: "Python" });
assert.deepEqual(
  cards.map((x) => x.hidden),
  [true, false, false],
);
click({ lang: "All" });
assert(cards.every((x) => !x.hidden));
console.log(count, "cases passed including causal designs, language filters and software eligibility");
assert.equal(Object.keys(r.examples)[0], "clinic");
assert.equal(Object.keys(r.catalog).length, 95);
assert.deepEqual(Object.keys(r.catalog).sort(),Object.keys(r.literature.tools).sort());
const baseline = r.report(sample("clinic"));
for (let i = 0; i < 24; i++) {
  const code = "P".repeat(i) + "F" + "P".repeat(23 - i);
  const p = r.report(sample("clinic"), code);
  assert.equal(p.title, baseline.title);
  assert.equal(p.checklist.passed, 23);
  assert.equal(p.checklist.actions[0][0], i + 1);
  if ([4, 5].includes(i)) assert.deepEqual(p.tools, baseline.tools);
}
function assertCompact(box) {
  assert(box.includes("connected") && box.includes('data-unlink="yes"'));
  assert(!/<details|\/24|Check \d|Dataset profile|missing predictor|repeated identifier|relevant findings|partial coverage|Failed checklist/i.test(box));
}
const starter = r.report(sample("clinic"), r.presets.starter, require("./profiles.json").starter);
assert.deepEqual(starter.checklist.failed, [8, 10, 12]);
assert.equal(starter.checklist.unknown.length, 9);
assert(starter.tools.some((t) => t.name === "mice"));
assert(starter.decisionReading.some((r) => r.id === "check.8"));
assert(starter.decisionReading.some((r) => r.id === "target.binary"));
assert(!starter.decisionReading.some((r) => r.id === "target.count"));
assert(starter.tools.some((t) => t.name === "MAIT" && t.reading.scope === "Published use" && t.reading.url === r.refs.relapseStudy[1]));
assert(!r.report(sample("clinic"), r.presets.reviewed).tools.some((t) => t.name === "mice"));
assert.equal(r.report(sample("clinic"), "bad").checklist, null);
assert(names({...sample("beds"),support:"reviewed"}).includes("TimesFM"));
assert(!names({ ...sample("beds"), sampling: "irregular" }).includes("Chronos"));
assert(names(sample("bp")).includes("TabPFN"));
assert(names(sample("notes")).includes("BioBERT"));
assert(!names({ ...sample("scan"), annotations: "box" }).includes("MedSAM"));
click({ case: "clinic" });
  assertCompact(elements.linkbox.innerHTML);
click({}, "reset");
assert.equal(elements.study.hidden, true);
assert(!html.includes("Google Scholar") && !html.includes("linkSource"));
assert.equal((elements.results.innerHTML.match(/data-goal=/g) || []).length, 6);
assert.equal(Object.keys(r.examples)[0], "clinic");
for (const [k, m] of [
  ["genetics", "Nucleotide Transformer"],
  ["gut", "MGM2"],
  ["cells", "Geneformer"],
  ["notes", "MedGemma"],
])
  assert(names(sample(k)).some((x) => x.startsWith(m)));
console.log(count, "cases plus checklist and AI controls passed");
mapTest();
async function checkImport() {
  const read = context.readReport,
    buf = (k) => fixture(k + "-report.xlsx");
  const load = async (data) =>
    elements.upload.onchange({
      target: { files: [{ name: "sample.xlsx", size: data.length, arrayBuffer: async () => data }] },
    });
  for (const k of ["starter", "repeated", "legacy", "reviewed"]) {
    const summary = await read(buf(k));
    assert.equal(summary.code, r.presets[k === "legacy" ? "starter" : k]);
    assert.equal(summary.target, k === "legacy" ? "unknown" : "two_levels");
    if (k === "repeated") assert.equal(summary.ids, "repeated");
  }
  await assert.rejects(read(Buffer.alloc(100)));
  await assert.rejects(read(buf("starter").subarray(0, 2000)));
  await load(buf("repeated"));
  assertCompact(elements.linkbox.innerHTML);
  assert(elements.linkbox.innerHTML.includes('data-proposal="binary"'));
  assert.equal((elements.results.innerHTML.match(/class="suggestedAim"/g)||[]).length,2);
  click({map:"open"});
  assert(elements.diagram.innerHTML.includes('data-leaf="binary" data-suggested="true"'));
  click({branch:"predict"});
  assert.equal(vm.runInNewContext("state.target",context),"binary");
  click({unlink:"yes"});
  assert(!vm.runInNewContext("state.target",context));
  click({},"reset");
  await load(buf("repeated"));
  click({proposal:"binary"});
  assert(elements.fields.innerHTML.includes('id="follow"'));
  assert.equal(vm.runInNewContext("JSON.stringify(state)",context),'{"goal":"predict","target":"binary"}');
  await load(buf("repeated"));
  assert(!elements.linkbox.innerHTML.includes("p01"));
  click({ goal: "predict" });
  assert(elements.fields.innerHTML.includes("Suggested from two observed"));
  assert.equal(vm.runInNewContext("state.target",context),"binary");
  choose("target","survival");
  assert(!elements.fields.innerHTML.includes("Suggested from two observed"));
  assert.equal(vm.runInNewContext("state.target",context),"survival");
  choose("target","binary");
  assert(elements.fields.innerHTML.includes('id="follow"'));
  function choose(id, value) {
    elements.fields.onchange({ target: { id, value } });
  }
  choose("follow", "yes");
  choose("labels", "all");
  choose("recruitment", "other");
  assert(elements.fields.innerHTML.includes("Include the checked table"));
  click({ accept: "table" });
  choose("priority", "risk");
  choose("quality", "yes");
  assert(elements.fields.innerHTML.includes("Confirm repeated observations"));
  click({ accept: "repeat" });
  choose("support", "limited");
  choose("state", "start");
  assertCompact(elements.linkbox.innerHTML);
  click({ map: "open" });
  assert.equal(elements.guideView.hidden, true);
  click({ map: "close" });
  assertCompact(elements.linkbox.innerHTML);
  click({ map: "open" });
  click({ branch: "predict", leaf: "binary" });
  assertCompact(elements.linkbox.innerHTML);
  assert(elements.fields.innerHTML.includes("follow"));
  choose("follow", "yes");
  choose("labels", "all");
  choose("recruitment", "other");
  click({ accept: "table" });
  choose("priority", "risk");
  choose("quality", "yes");
  click({ accept: "repeat" });
  choose("support", "limited");
  choose("state", "start");
  await load(Buffer.alloc(42));
  assert(elements.notice.textContent.includes("unsuccessful"));
  assertCompact(elements.linkbox.innerHTML);
  click({ unlink: "yes" });
  assert.equal(elements.linkbox.innerHTML,"");
  click({}, "reset");
  await load(buf("legacy"));
  assert(!elements.openMap.hidden);
  assert(!elements.linkbox.innerHTML.includes("reportMap"));
  assert(!elements.linkbox.innerHTML.includes("data-proposal="));
  click({ goal: "predict" });
  assert(!elements.fields.innerHTML.includes("Confirm binary"));
  console.log("Report imports, confirmation, removal, invalid files and original exports passed");
}
checkImport().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
async function profileChecks() {
  for (const [name, code] of [["reviewed", "P"], ["unreviewed", "F"]]) {
    const file = await context.readReport(fixture("all-checks/" + name + "-report.xlsx"));
    assert.equal(file.code, code.repeat(24));
    assert.equal(file.profile.rows, 100);
  }
  const profiles = JSON.parse(fs.readFileSync("profiles.json", "utf8"));
  for (const k of Object.keys(profiles)) {
    const file = await context.readReport(fixture(k + "-report.xlsx"));
    assert.deepEqual(JSON.parse(JSON.stringify(file.profile)), profiles[k]);
    const s = k === "ward" ? sample("beds") : k === "repeated" ? sample("repeat") : sample("clinic");
    if (k === "infection") {
      assert.deepEqual(r.profileRoutes(file.profile).predict, ["binary"]);
      assert.equal(file.profile.missingCells,88);
      if(file.screens.endsWith("CA")){
        assert.equal(file.code,vm.runInNewContext("demoDecisions.infection",context));
        assert.equal(file.screens,vm.runInNewContext("demoScreens.infection",context));
      }
    }
    if (k === "ward") {
      assert.deepEqual(r.profileRoutes(file.profile), {patterns:["describe"],forecast:["one"]});
      assert.equal(file.profile.minHours,24);
      assert.equal(file.profile.maxHours,24);
      const plan = r.report(s,file.code,file.profile);
      assert(!plan.hold && plan.title==="Seasonal naïve forecast" && plan.tools.length);
      if(file.screens.endsWith("CA")){
        assert.equal(file.code,vm.runInNewContext("demoDecisions.ward",context));
        assert.equal(file.screens,vm.runInNewContext("demoScreens.ward",context));
      }
    }
    const p = r.report(s, file.code, file.profile);
    const el = {},
      doc = { ...document, addEventListener: () => {}, getElementById: (id) => (el[id] ??= element()) };
    const js = html
      .split("<script>")[1]
      .split("</script>")[0]
      .replaceAll("__STATUS_ONLY__", file.code)
      .replaceAll("__REPORT_HINTS__", file.target + "," + file.ids)
      .replaceAll("__PROFILE_DATA__", JSON.stringify(profiles[k]));
    const env = {
      window,
      document: doc,
      URL,
      Blob,
      TextDecoder,
      DecompressionStream,
      setTimeout: (f) => f(),
    };
    vm.runInNewContext(js, env);
    assertCompact(el.linkbox.innerHTML);
    vm.runInNewContext("state=" + JSON.stringify(s) + ";draw()", env);
    assertCompact(el.linkbox.innerHTML);
    assert.deepEqual(
      JSON.parse(vm.runInNewContext("JSON.stringify(last.implications)", env)),
      p.implications,
    );
  }
  const old = await context.readReport(fixture("legacy-report.xlsx"));
  assert.equal(old.profile, null);
  assert(!r.validateProfile({ ...profiles.starter, rows: -42 }));
  assert(!r.validateProfile({ ...profiles.starter, class1: 1 }));
  const a = r.report(sample("clinic"), r.presets.starter, profiles.starter),
    b = r.report(sample("repeat"), r.presets.repeated, profiles.repeated);
  assert.equal(a.title, b.title);
  assert.equal(a.checklist.passed, b.checklist.passed);
  assert(a.implications.some((x) => x[0].includes("Check 8")));
  assert(b.implications.some((x) => x[0].includes("repeated identifier")));
  const more = r.report(sample("repeat"), r.presets.repeated, {...profiles.repeated, repeatedIDs: 3});
  assert(more.implications.some(([label]) => label.includes("3 repeated identifiers")));
  assert(!/GroupKFold|group_vfold_cv|under Models|Check for duplicate|Checks 2, 4/.test(JSON.stringify([a.implications,b.implications,more.implications])));
  assert.equal(r.report(sample("clinic"), "P".repeat(24), profiles.starter).title, a.title);
  console.log("Automatic handoff and Excel profiles match for all five fixtures");
}
profileChecks().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
async function assisted() {
  for (const endpoint of ["count", "survival"]) {
    const file = await context.readReport(fixture(endpoint + ".xlsx"));
    assert.deepEqual(r.profileRoutes(file.profile).predict,[endpoint]);
    assert.equal(file.code[10],"F");
  }
  for (const stage of ["starter", "reviewed", "repeated"]) {
    const summary = await context.readReport(fixture(stage + "-assisted.xlsx"));
    const minimal = await context.readReport(fixture(stage + "-minimal.xlsx"));
    assert.equal(minimal.code, summary.code);
    assert.equal(minimal.screens,summary.screens);
    if(stage!=="reviewed"){
      const demo=vm.runInNewContext("demoScreens."+stage,context);
      assert.equal(demo.replace(/(.)./g,"$1"),summary.screens.replace(/(.)./g,"$1"));
      if(summary.screens.endsWith("CA")) assert.equal(demo,summary.screens);
    }
    assert.match(summary.screens,/^(?:NN|UN|[FC][AP]){9}$/);
    if(stage==="starter") assert.equal(summary.screens[12],"F");
    if(stage==="repeated") assert.equal(summary.screens[14],"C");
    assert.equal(minimal.profile, null);
    const c = r.report(sample("clinic"), summary.code, summary.profile).checklist;
    const enhanced = summary.screens.endsWith("CA");
    if (enhanced && stage !== "reviewed")
      assert.equal(summary.code,vm.runInNewContext("demoDecisions."+stage,context));
    assert.equal(c.passed, (stage === "reviewed" ? 14 : 11) + (stage === "starter" ? (enhanced ? 3 : 2) : (enhanced ? 4 : 2)));
    assert.deepEqual(c.na, stage === "starter" ? [14,16,17,18] : [14,16,17,18,22]);
    assert.equal(c.review.length, 0);
    assert(!c.actions.some((x) => x[0] === 16));
    assert.equal(c.unknown.length,0);
    assert.equal(c.passed + c.failed.length + c.na.length,24);
    const el = {},
      doc = { ...document, addEventListener: () => {}, getElementById: (id) => (el[id] ??= element()) };
    const env = {
      window,
      document: doc,
      URL,
      Blob,
      TextDecoder,
      DecompressionStream,
      setTimeout: (f) => f(),
    };
    const js = fixture(stage + "-live.html")
      .toString()
      .split("<script>")[1]
      .split("</script>")[0];
    vm.runInNewContext(js, env);
    assertCompact(el.linkbox.innerHTML);
    assert(!el.linkbox.innerHTML.includes("Private review note"));
    const get = (expr) => JSON.parse(vm.runInNewContext("JSON.stringify(" + expr + ")", env));
    assert.deepEqual(get("imported"), JSON.parse(JSON.stringify(summary)));
    const state = sample(stage === "repeated" ? "repeat" : "clinic");
    vm.runInNewContext("state=" + JSON.stringify(state) + ";draw()", env);
    const plan = r.report(state, summary.code, summary.profile);
    assert.deepEqual(get("last.implications"), plan.implications);
    assert.deepEqual(get("last.checklist.actions"), plan.checklist.actions);
  }
  console.log("Streamlit and Excel agree for three clinic examples. Minimal reports passed.");
}
assisted().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

const baseProfile = JSON.parse(fs.readFileSync("profiles.json", "utf8"));
{
  const z = baseProfile.starter,
    flags = r.presets.starter;
  assert.deepEqual(r.profileRoutes(null),{});
  assert.deepEqual(r.profileRoutes(z),{patterns:["describe"],predict:["binary"]});
  assert(!r.profileRoutes(baseProfile.repeated).forecast);
  assert(!r.profileRoutes({...baseProfile.repeated,gaps:4,minHours:5,maxHours:9,medianHours:6}).forecast);
  assert.deepEqual(r.profileRoutes({...baseProfile.repeated,seriesPoints:4,spanDays:7}).forecast,[]);
  assert(!r.profileRoutes({...z,outcomes:0}).predict);
  assert(!r.profileRoutes({...z,smallestClass:1,largestClass:11,class1:1,class2:11}).predict);
  assert(!r.profileRoutes({...z,missingCells:24,mostMissing:12}).predict);
  assert.deepEqual(r.profileRoutes({...z,classes:3,smallestClass:4,largestClass:4,class1:4,class2:4,class3:4}).predict,["class","ordinal"]);
  const suggest = r.possibleTargets;
  assert.deepEqual(suggest(null), []);
  assert.deepEqual(suggest(z), ["binary"]);
  assert.deepEqual(suggest({ ...z, classes: 3 }), ["class", "ordinal"]);
  assert.deepEqual(suggest({ ...z, outcomes: 0 }), []);
  assert.deepEqual(suggest({ ...z, missingOutcomes: z.rows }), []);
  assert.deepEqual(suggest({ outcomes: 1, rows: 100, numericOutcome: 1 }), []);
  assert.deepEqual(suggest({ outcomes: 1, rows: 100, numericOutcome: 1, eventRows: 5, negativeLevels: 0, numericLevels: 10, invalidNumeric: 0 }), ["survival"]);
  const onlyOne = r.report(sample("repeat"), flags, {
    ...z,
    uniqueIDs: 1,
    repeatedIDs: 1,
    minRows: 12,
    medianRows: 12,
    maxRows: 12,
  });
  assert(onlyOne.hold && !onlyOne.tools.length);
  const single = r.report(sample("clinic"), flags, { ...z, smallestClass: 1, largestClass: 11, class1: 1, class2: 11 });
  assert(single.hold && !single.tools.length && !single.options.length);
  assert(r.report({ ...sample("clinic"), target: "ordinal" }, flags, z).hold);
  const namesOf = (k) => r.report(sample(k)).options.map((t) => t.name);
  assert(namesOf("rhythm").includes("Individual explanations"));
  assert(!namesOf("clinic").includes("Model comparison"));
  assert(namesOf("bp").includes("Model comparison"));
  assert(namesOf("clinic").includes("Subgroup assessment"));
  assert(namesOf("scan").includes("Segmentation architecture"));
  assert(!namesOf("effects").includes("Model assumptions"));
  const toolsFor = (k) => r.report(sample(k)).tools.map((t) => t.name);
  assert(toolsFor("repeat").includes("GroupKFold"));
  assert(toolsFor("repeat").includes("group_vfold_cv"));
  assert(!toolsFor("clinic").includes("GroupKFold"));
  assert(toolsFor("beds").includes("TimeSeriesSplit"));
  const gaps = { ...z, gaps: 4, minHours: 5, maxHours: 9, medianHours: 6 };
  assert(!r.report(sample("beds"), flags, gaps).tools.some((t) => t.name === "TimeSeriesSplit"));
  const noCats = r.report(sample("clinic"), flags, { ...z, numeric: 2, categorical: 0 });
  assert(!noCats.options.some((row) => row.text.includes("one-hot")));
}
const conflict = r.report(sample("clinic"), r.presets.repeated, baseProfile.repeated);
assert(conflict.hold && !conflict.tools.length && conflict.steps[0][1].includes("identifiers repeat"));
assert(!r.report(sample("repeat"), r.presets.repeated, baseProfile.repeated).hold);
for (const n of [0, 1, 3]) {
  const z = {
    ...baseProfile.starter,
    classes: n,
    missingOutcomes: n ? 0 : 12,
    class1: n === 1 ? 12 : 4,
    class2: 4,
    class3: 4,
  };
  const p = r.report(sample("clinic"), r.presets.starter, z);
  assert(p.hold && !p.tools.length);
}
const undecided = r.report({ ...sample("clinic"), target: "survival", compete: "unknown" });
assert(undecided.hold && !undecided.tools.length);
assert(
  !r
    .report(
      { ...sample("clinic"), target: "survival", compete: "no" },
      r.presets.starter,
      baseProfile.starter,
    )
    .implications.some((x) => x[0].includes("classes")),
);

assert.equal(check(sample("relapse")).title, "Competing-risk assessment");
for (const design of ["trial", "observed"]) {
  const p = check({ ...sample("effects"), design, random: "person", endpoint: "missing" });
  assert.equal(p.title, "Address missing outcomes");
  assert(p.hold);
}

// The map is a view of the existing rules, including paths that stop early.
function mapTest() {
  click({}, "reset");
  click({ map: "open" });
  const inspect = (expression) => vm.runInNewContext(expression, context);
  assert(!elements.diagram.innerHTML.includes("data-suggested"));
    assert(!elements.diagram.innerHTML.includes("data-highlighted"));
  for (const [demo,goal,leaf] of [["clinic","predict","binary"],["beds","forecast","one"],["admissions","predict","class"],["flunet","forecast","one"]]) {
    click({case:demo});
    assert(elements.openMap.hidden);
    assert(elements.linkbox.innerHTML.includes("View potentially relevant analyses"));
    click({map:"open"});
    const svg=elements.diagram.innerHTML;
    assert.equal((svg.match(/#b9edc9/g)||[]).length,demo==="admissions"?7:6);
    for(const g of ["patterns",goal])assert(svg.includes('data-question-goal="'+g+'" data-highlighted="true"'));
    assert.equal((svg.match(/data-highlighted="true"/g)||[]).length,2);
    assert(!/◆|#ffe196|Specify the intervention|For a whole-image label|Check whether patterns vary/.test(svg));
    assert(elements.mapHint.innerHTML.includes('class="legendDot"'));
    assert.equal(elements.mapHint.innerHTML.replace(/<[^>]+>/g,""),"Highlighted branches indicate potentially relevant analyses based on your dataset");
    assert.equal((svg.match(/data-suggested="true"/g)||[]).length,demo==="admissions"?5:4);
    for(const g of ["patterns",goal])assert(svg.includes('data-branch="'+g+'" data-suggested="true"'));
    assert(svg.includes('data-leaf="describe" data-suggested="true"'));
    assert(svg.includes('data-leaf="'+leaf+'" data-suggested="true"'));
    assert.equal((svg.match(/data-branch=/g)||[]).length,32);
    click({branch:goal,leaf});
    assert.equal(inspect(goal==="forecast"?"state.series":"state.target"),leaf);
    assertCompact(elements.linkbox.innerHTML);
    click({map:"open"});
    click({branch:"vision",leaf:"mask"});
    assert.equal(inspect("state.annotations"),"mask");
    assertCompact(elements.linkbox.innerHTML);
    click({},"reset");
    click({map:"open"});
    assert(!elements.diagram.innerHTML.includes("data-suggested"));
    assert(!elements.diagram.innerHTML.includes("data-highlighted"));
  }
  assert(!/simpleFlow|Yes \/ No flowchart|data-flow=/.test(html));
  assert(!elements.diagram.innerHTML.includes('data-leaf="unknown"'));
  assert(!elements.diagram.innerHTML.includes('data-leaf="none"'));
  for (const [goal, removed, tip] of [
    ["effect", "unknown", "who received"],
    ["vision", "none", "annotation protocol"],
  ]) {
    assert(!Object.hasOwn(r.questions({ goal })[1].choices, removed));
    assert.equal(r.report({ goal }), null);
    click({ branch: goal });
    assert(!elements.fields.innerHTML.includes('value="' + removed + '"'));
    assert(elements.fields.innerHTML.includes(tip));
    click({}, "reset");
    click({ map: "open" });
  }
  click({ branch: "predict", leaf: "binary" });
  const answer = (question, value) => click({ question, value });
  answer("follow", "yes");
  assert(elements.fields.innerHTML.includes("All cases"));
  assert(!elements.fields.innerHTML.includes("training sample"));
  answer("labels", "all");
  click({ mode: "table" });
  answer("quality", "yes");
  answer("unitSplit", "repeat");
  assert.equal(inspect("last.answers.length"), 7);
  assert(!inspect("last.decisions.priority || last.decisions.recruitment"));
  for (const key of ["risk", "rank", "transparent"]) answer("priority", key);
  answer("unitSplit", "site");
  assert.equal(inspect('selections(state,"priority").length'), 3);
  assert.equal(inspect('selections(state,"unitSplit").length'), 2);
  assert(!inspect("last.hold"));
  assert(!inspect("state.rare||state.support||state.state"));
  assert.equal(inspect("last.answers.length"), 8);
  answer("unitSplit", "new");
  assert(!inspect('selections(state,"unitSplit").includes("repeat")'));
  assert(inspect('selections(state,"unitSplit").includes("site")'));
  assert(
    r.report(
      { ...sample("clinic"), unitSplit: "site", otherSettings: ["new"] },
      "",
      require("./profiles.json").repeated,
    ).hold,
  );
  assert(names({ ...sample("rhythm"), trace: "vitals", sampling: "irregular" }).includes("PyHealth"));
  assert(!names(sample("scan")).includes("TorchXRayVision"));
  for (const imaging of Object.keys(r.questions(sample("scan")).find((q) => q.k === "imaging").choices)) {
    const study = { ...sample("scan"), imaging };
    const p = check(study);
    assert.equal(names(study).includes("TorchXRayVision"), imaging === "chest");
    assert.equal(names(study).includes("OpenSlide"), imaging === "slide");
    assert(p.steps.some(([k]) => k === r.questions(study).find((q) => q.k === "imaging").choices[imaging]));
  }
  assert(!names({ ...sample("scan"), imaging: "chest", annotations: "box" }).includes("TorchXRayVision"));
  assert(
    names({ ...sample("clinic"), inputs: ["image"], imaging: "ct", otherImaging: ["chest"] }).includes(
      "TorchXRayVision",
    ),
  );
  const v = { ...sample("genetics"), inputs: ["variants"] };
  assert(names(v).includes("VariantAnnotation"));
  assert(!names(v).some((t) => t.includes("Nucleotide Transformer")));
  assert(!r.report({ ...sample("genetics"), assay: "array" }));
  assert(names({ ...v, inputs: ["variants", "bulk"], absent: "no" }).includes("MultiAssayExperiment"));
  for (const key of ["variants", "bulk", "methyl", "protein", "metabolite", "spatial"])
    check({ ...v, inputs: [key] });
  assert(!r.report({ ...sample("scan"), imaging: undefined }));
  assert(!r.report({ ...v, assay: undefined }));
  assert(!r.visible({ ...sample("scan"), goal: "predict", inputs: ["table"] }).imaging);
  click({}, "reset");
  click({ goal: "predict" });
  assert(!elements.fields.innerHTML.includes('data-goal="vision"'));
  click({ goal: "vision" });
  elements.fields.onchange({ target: { id: "annotations", value: "mask" } });
  answer("imaging", "ct");
  answer("imaging", "pet");
  assert.equal(inspect('selections(state,"imaging").length'), 2);
  assert(!elements.fields.innerHTML.includes('value="label"'));
  assert(r.report({ ...sample("scan"), annotations: "label" }).hold);
  assert(!elements.diagram.innerHTML.includes('data-leaf="label"'));
  assert(elements.diagram.innerHTML.includes('data-branch="vision" data-leaf="mask"'));
  click({}, "reset");
  click({ map: "open" });
  assert.equal(elements.mapView.hidden, false);
  assert.equal(elements.guideView.hidden, true);
  assert.equal((elements.diagram.innerHTML.match(/<svg /g) || []).length, 1);
  let leaves = 0;
  for (const g of Object.keys(r.goals)) {
    const q = r.questions({ goal: g })[1];
    assert.equal((elements.diagram.innerHTML.match(/data-leaf=/g) || []).length, 26);
    assert(!elements.diagram.innerHTML.includes("undefined"));
    for (const k of Object.keys(q.choices))
      assert(elements.diagram.innerHTML.includes('data-branch="' + g + '" data-leaf="' + k + '"'));

    click({ branch: g });
    assert.equal(inspect("state.goal"), g);
    click({ map: "open" });
    for (const key of Object.keys(q.choices)) {
      click({ branch: g, leaf: key });
      assert.equal(inspect("state." + q.k), key);
      if (g === "patterns" && ["describe", "relations"].includes(key)) {
        assert(!elements.results.hidden);
        assert(!elements.fields.innerHTML.includes("internal validation"));
        assert(elements.results.innerHTML.includes("ggplot2"));
        assert.equal(check({ goal: g, explore: key }).answers.length, 2);
      }
      assert.equal(elements.mapView.hidden, true);
      assert.equal(elements.guideView.hidden, false);
      assert.equal(elements.study.hidden, false);
      assert(elements.fields.innerHTML.length > 0);
      assert.equal(inspect("state.goal"), g);
      click({}, "reset");
      click({ map: "open" });
      assert.equal(elements.guideView.hidden, true);
      leaves++;
    }
  }
  assert.equal(leaves, 26);
  const linkedSummary = r.report(
    { goal: "patterns", explore: "describe" },
    r.presets.repeated,
    require("./profiles.json").repeated,
  );
  assert(linkedSummary.implications.some(([name]) => name.includes("repeated identifier")));
  assert(!JSON.stringify(linkedSummary.implications).includes("training fold"));
  assert.equal((elements.diagram.innerHTML.match(/data-branch=/g) || []).length, 32);
  assert(!html.includes("data-aim="));

  click({ branch: "predict", leaf: "survival" });
  assert(elements.fields.innerHTML.includes("compete"));
  assert(!elements.fields.innerHTML.includes("Are verified outcomes available?"));
  assert(!/data-map="all"|mapPreview|Use this branch in the guide|Compare how each choice/.test(html));
  assert(!elements.diagram.innerHTML.includes("Review|aim"));
  click({ map: "open" });
  click({ branch: "predict", leaf: "binary" });
  assert(elements.fields.innerHTML.includes("follow"));
  assert(!elements.fields.innerHTML.includes("Are verified outcomes available?"));
  for (const [, s] of Object.values(r.examples)) {
    const q = r.questions(s)[1];
    click({ map: "open" });
    click({ branch: s.goal, leaf: s[q.k] });
    assert.equal(inspect("state.goal"), s.goal);
    assert.equal(inspect("state." + q.k), s[q.k]);
    click({ map: "open" });
    click({ map: "close" });
    assert.equal(inspect("state." + q.k), s[q.k]);
  }
  click({}, "reset");
  assert(!html.includes("Background for this path"));
  assert(!/View guidance|Research prototype|Imported reports are read in your browser|0\.10\.0/.test(html));
  assert(html.includes("Scope and limitations"));
  window.innerWidth = 390;
  click({ goal: "predict" });
  for (const [id, value] of [
    ["target", "binary"],
    ["follow", "no"],
  ])
    elements.fields.onchange({ target: { id, value } });
  assert(!elements.results.hidden);
  assert(elements.results.innerHTML.includes("Resolve incomplete follow-up"));
  click({}, "reset");
  window.innerWidth = 1000;
  assert(html.includes("import your DAIMS report if available"));
  assert(html.includes("data:image/svg+xml;base64,"));
  assert(!html.includes("/*MAP_"));
  for (const [design, ref] of Object.entries({
    trial: "causalTrial",
    observed: "targetPaper",
    did: "adoption",
    iv: "iv",
    long: "msm",
    rd: "thresholdStudy",
  })) {
    assert(r.report({ goal: "effect", design, protocol: "no" }).sources.includes(ref));
  }
  for (const [target, key] of Object.entries({
    class: "multiclassReading",
    ordinal: "ordinalReading",
    count: "count",
    survival: "rs",
    continuous: "development",
  })) {
    assert(r.report({ ...sample("clinic"), target, compete: "no" }).sources.includes(key));
  }
  click({ case: "culture" });
  assert(elements.sources.innerHTML.includes(r.refs.cultureStudy[1]));
  click({ case: "rareReview" });
  assert(elements.sources.innerHTML.includes(r.refs.labAnomaly[1]));
  click({}, "reset");
  console.log(leaves, "map branches and", Object.keys(r.examples).length, "example paths covered");
}

for (const [recruitment, reference] of [
  ["caseControl", "sampleRisk"],
  ["consecutive", "spectrum"],
  ["other", "sampleRisk"],
]) {
  const p = check({ ...sample("culture"), recruitment });
  assert(p.sources.includes(reference));
  assert.equal(
    p.warnings.some((w) => w.includes("case fraction")),
    recruitment === "caseControl",
  );
  assert.equal(
    p.steps.some(([a]) => a === "Account for case selection"),
    recruitment === "caseControl",
  );
}
const eventProfile = { ...baseProfile.reviewed, eventRows: 2, censoredRows: 8, unknownEvents: 2 };
const unresolvedEvents = r.report(sample("relapse"), "", eventProfile);
assert(unresolvedEvents.hold && !unresolvedEvents.tools.length && !unresolvedEvents.options.length);
assert(!r.report(sample("phenotype"), "", baseProfile.repeated).hold);
assert(!r.report({ ...sample("scan"), unitSplit: "repeat" }, "", baseProfile.repeated).hold);
assert(
  !r.report({ ...sample("clinic"), target: "continuous", recruitment: "caseControl" }).decisions.recruitment,
);
const held = check({ ...sample("effects"), overlap: "poor" });
assert(held.hold && !held.tools.length);

// Compare outcomes, not just the presence of a citation.
function contrastCase(base, key, left, right) {
  const a = r.report({ ...base, [key]: left }),
    b = r.report({ ...base, [key]: right });
  for (const [p, value, other] of [
    [a, left, right],
    [b, right, left],
  ]) {
    const item = p.answerReasons.find((x) => x.id === key + "." + value);
    assert(item?.action && item.why && item.papers.length, key + "." + value);
    assert(!p.answerReasons.some((x) => x.id === key + "." + other));
  }
  return [a, b];
}
{
  const [full, early] = contrastCase(sample("clinic"), "follow", "yes", "no");
  assert(!full.hold && early.hold && !early.tools.length);
  assert(early.answerReasons.find((x) => x.id === "follow.no").papers[0].url.includes("26992568"));
  const [competing, ordinary] = contrastCase(sample("relapse"), "compete", "yes", "no");
  assert(
    competing.tools.some((t) => t.name === "cmprsk") && !ordinary.tools.some((t) => t.name === "cmprsk"),
  );
  const [single, repeat] = contrastCase(sample("clinic"), "unitSplit", "new", "repeat");
  assert.equal(single.title, repeat.title);
  assert.notDeepEqual(single.steps, repeat.steps);
  const [normal, both] = contrastCase(sample("monitor"), "truth", "normal", "both");
  assert.equal(normal.title, "Novelty detection");
  assert.equal(both.title, "Supervised anomaly detection");
  const [mask, box] = contrastCase(sample("scan"), "annotations", "mask", "box");
  assert.equal(mask.title, "Semantic segmentation");
  assert.equal(box.title, "Object detection");
  const [ok, limited] = contrastCase(sample("effects"), "overlap", "yes", "poor");
  assert(!ok.hold && limited.hold);
  const [pos, neg] = contrastCase(sample("beds"), "season", "yes", "no");
  assert.equal(pos.title, "Seasonal naïve forecast");
  assert.equal(neg.title, "Last-observation forecast");
  for (const plan of [pos, neg]) {
    assert.equal(plan.steps.find(([key]) => key === "Specify a reference forecast")[1], plan.title);
  }
  const [prior, after] = contrastCase(sample("clinic"), "state", "start", "pass");
  assert.equal(prior.title, after.title);
  assert.notDeepEqual(prior.steps, after.steps);
  console.log("Eight paired answer comparisons passed");
}

for (const [id, [key, text, target]] of Object.entries(r.literature.examples)) {
  const [k, value] = id.split(".");
  const q = { k, choices: { [value]: value } };
  const entry = r.contrast(q, value, { goal: "predict", target: target || "survival" });
  assert.equal(entry.example.url, r.refs[key][1]);
  assert.equal(entry.example.text, text);
  assert(!entry.papers.some((p) => p.url === entry.example.url));
  if (target) assert.equal(r.contrast(q, value, { goal: "forecast" }).example, null);
}
assert(!r.literature.contrasts["endpoint.binary"].papers.includes("causalTrial"));
assert(!r.literature.contrasts["estimand.subgroup"].papers.includes("rmst"));
assert(r.literature.contrasts["estimand.subgroup"].papers.includes("benefit"));
assert(r.literature.contrasts["overlap.poor"].papers.includes("causalML"));
assert.equal(r.softwareOption("grf").reading.url, r.refs.forestTrial[1]);

// Test checklist logic independently of any preset labels or text.
{
  const flags = (...ids) => Array.from({ length: 24 }, (_, i) => ids.includes(i + 1) ? "F" : "P").join("");
  const profile = require("./profiles.json");
  const clinic = sample("clinic");
  const hasImputation = (p) => p.tools.some((t) => t.name === "mice");
  const legacy = r.report(clinic, flags(8));
  assert(!hasImputation(legacy));
  assert(!JSON.stringify(legacy.implications).includes("predictor value"));
  assert(!hasImputation(r.report(clinic, flags(8), profile.reviewed)));
  assert(!r.report(clinic, flags(5, 6), profile.reviewed).implications.length);
  assert(!r.report(clinic, flags(), profile.reviewed).warnings.length);
  const two = { ...profile.starter, missingCells: 2, mostMissing: 2 };
  const counted = r.report(clinic, flags(12), two);
  assert(hasImputation(counted));
  assert(counted.implications[0][0] === "2 missing predictor values");
  assert(counted.implications[1][0].startsWith("Check 12"));
  assert(!JSON.stringify(counted.implications).includes("Check 8"));
  assert(starter.implications[0][0] === "Check 8 · 1 missing predictor value");
  for (const k of ["effects", "beds", "phenotype"]) {
    const p = r.report(sample(k), flags(8, 22), two);
    assert(!hasImputation(p));
    assert(!JSON.stringify(p.implications).includes("imputer"));
  }
  assert(!JSON.stringify(r.report(clinic, flags(4)).implications).includes("patient"));
}

{
 const z=baseProfile.starter;
 const {classes,smallestClass,largestClass,class1,class2,...raw}=z;
 const measure={...raw,numericOutcome:1,numericLevels:6,invalidNumeric:0,countCompatible:0};
 const duration={...measure,eventRows:5,censoredRows:7,unknownEvents:0,negativeLevels:0};
 assert.deepEqual(r.profileRoutes(duration).predict,["survival"]);
 for(const invalid of [{negativeLevels:1},{missingOutcomes:1},{unknownEvents:1,censoredRows:6}]){
   const bad={...duration,...invalid};
   assert(!r.profileRoutes(bad).predict);
   assert(r.report(sample("relapse"),r.presets.starter,bad).hold);
 }
 const count={...measure,countCompatible:1,declaredCount:1};
 const incompatible=(profile,target)=>{
   const p=r.report({...sample("clinic"),target},r.presets.starter,profile);
   assert(p.hold && !p.tools.length && !p.options.length, target);
 };
 incompatible(z,"continuous");
 incompatible(z,"count");
 incompatible(measure,"binary");
 incompatible(measure,"count");
 incompatible(count,"continuous");
 incompatible({...measure,numericLevels:1},"continuous");
 incompatible({...measure,invalidNumeric:1},"continuous");
 incompatible({...z,missingCells:24,mostMissing:12},"binary");
 incompatible({...z,caseConflicts:1},"binary");
 assert.deepEqual(r.profileRoutes(measure).predict,["continuous"]);
 assert.deepEqual(r.profileRoutes(count).predict,["count"]);
 assert(!r.report({...sample("clinic"),target:"count"},r.presets.starter,count).hold);
 assert(!r.profileRoutes({...measure,numericLevels:1}).predict);
 assert(!r.profileRoutes({...z,caseConflicts:1}).predict);
 assert(!r.profileRoutes({...z,seriesPoints:2,spanDays:2}).forecast);
 assert(!r.profileRoutes({...z,seriesPoints:5,spanDays:2,timeTies:1}).forecast);
 assert(r.report(sample("beds"),r.presets.starter,{...z,seriesPoints:1,spanDays:1}).hold);
}

for(const [id,yesCase,noCase] of [
 ["nnU-Net","scan","cells"],["Scanpy","cells","scan"],["Seurat","cells","scan"],
 ["CausalML","effects","beds"],["Darts","beds","clinic"],["Fairlearn","bp","clinic"],
 ["mlr3","bp","clinic"],["Optuna","bp","clinic"]]){
 const option=r.report(sample(yesCase)).tools.find(t=>t.name===id);
 assert(option?.reading?.url,id);
 assert(!names(sample(noCase)).includes(id),id);
}
assert(!names({...sample("beds"),sampling:"irregular"}).includes("Darts"));
assert(!names({...sample("scan"),annotations:"box"}).includes("nnU-Net"));
