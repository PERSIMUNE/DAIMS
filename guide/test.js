function provisional(p){
 return p.hold && p.stage==="provisional" && p.options.length>=2 && p.options.every(o=>o.keys.length)
   && p.tools.some(t=>t.stage==="preparation") && p.tools.every(t=>t.stage==="preparation" || (t.stage==="conditional" && t.why.startsWith("After ")));
}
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
  if (!p.hold) assert(p.tools.length); else assert(provisional(p));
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
  const result=check(full);
  assert(!r.questions(full).some(q=>(q.optional&&q.k!=="inputs")||["priority","support"].includes(q.k)));
  for(const field of ["priority","support","otherPriorities"])assert(!(field in full)&&!(field in result.decisions));
  assert(!/Unsure|None yet|\u2014/i.test(JSON.stringify(result.answers)));
}
const retired=["labels","reference","imaging","spanContext","spanLabels","fixed","observed","instrument","update","future","horizon","assay","trace","absent"];
for(const [,state] of Object.values(r.examples)){
  const p=check(state);
  assert(!r.questions(state).some(q=>retired.includes(q.k)));
  assert.deepEqual(check({...state,...Object.fromEntries(retired.map(k=>[k,"none"]))}),p);
}
assert(check(sample("visits")).answers.length===4);
assert(check(sample("visits")).options.some(o=>o.text.includes("counting window")));
assert(!r.report({ goal: "forecast" }));
assert.equal(r.report({ ...sample("clinic"), follow: "no" }),null);
assert(!check({ ...sample("clinic"), labels: "none" }).hold);
assert(check(sample("scan")).options.some(o=>o.text.includes("reviewed annotations")));
assert(
  check({ ...sample("beds"), unitSplit: "site", series: "panel" }).steps.some((x) => x[1].includes("sites")),
);
assert(!r.report({ ...sample("clinic"), target: "survival" }));
assert(r.report({ ...sample("combined"), inputs: ["signal"] }));
for (const target in r.targets) {
  for (let mask = 1; mask < (1 << Object.keys(r.modes).length); mask++) {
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
      p.options.some(o=>o.text.includes("fusion")),
      inputs.length > 1 || inputs.includes("multimodal"),
    );
  }
}
for (const series of ["one", "panel"])
  for (const sampling of ["regular", "irregular"])
    for (const horizon of ["one", "many"])
      for (const season of ["yes", "no"])
        for (const future of ["known", "past", "none"])
          for (const kind of ["counts", "sparse", "real"]) {
            const p = check({ ...sample("beds"), series, sampling, horizon, season, future, kind });
            assert(!("horizon" in p.decisions || "future" in p.decisions));
            assert(p.options.some(o=>o.text.includes("time order")));
          }

for (const series of ["one", "panel"]) {
  const irregular = { ...sample("beds"), series, sampling: "irregular" };
  for (const horizon of [undefined, "invalid"]) assert.deepEqual(r.report({...irregular,horizon}),r.report(irregular));
  const plan = r.report(irregular);
  assert(!plan.hold && plan.sources.includes("visits"));
  assert(!plan.decisions.season);
  assert(!plan.tools.some((t) => ["chronos-forecasting", "timesfm"].includes(t.name)));
  assert(!r.report({ ...irregular, sampling: undefined }));
  assert(!r.report({ ...irregular, series: "irregular" }));
  if (series === "panel") assert(!r.report({ ...irregular, unitSplit: "site" }).hold);
}
for (const unit of ["row", "point", "episode", "shift"])
  for (const truth of ["normal", "both", "mixed"])
    for (const action of ["batch", "live"]) {
      const p = check({ ...sample("monitor"), unit, truth, action, inputs: ["table"] });
      assert.equal(p.decisions.truth === undefined, unit === "shift");
      assert.equal(
        p.options.some(o=>o.text.includes("episode boundaries")),
        unit === "episode",
      );
    }
for (const explore of ["groups", "map"])
  check({ goal: "patterns", explore, inputs: ["table"], unitSplit: "new", state: "start" });
for (const annotations of ["mask", "box", "point"])
  check({ ...sample("scan"), annotations });
assert(!r.report({goal:"effect",design:"unsure"}));
for(const [focus,tool] of Object.entries({local:"shap",importance:"relianceTool",curves:"responseTool",saliency:"captum"})){
 const result=check({...sample("attribution"),focus});
 assert.equal(result.tools[0].name,r.catalog[tool][0]);
 const [method,source]=({local:["LIME","limePaper"],importance:["joint reliance","groupPerm"],curves:["accumulated local effects","alePaper"],saliency:["Grad-CAM","gradCam"]})[focus];
 assert(result.options.some(o=>o.text.includes(method)&&o.keys.includes(source)));
 if(focus==="local") assert(result.tools.some(t=>t.name==="LIME"&&t.language==="Python"));
 assert(result.options.every(o=>o.keys.length));
 assert(!result.hold && result.answers.length===2);
}
for(const output of ["risk","class","ordinal","value","count","survival"])
 for(const validation of ["held","external"])
  for(const fixed of ["yes","no"])
   for(const observed of ["yes","no"]){
     const p=check({...sample("validation"),output,riskType:"survival",validation,fixed,observed});
     assert(!p.hold);
     if(p.hold)assert(provisional(p));
     else assert.equal(p.title,validation==="held"?"Internal holdout evaluation":"External validation");
   }
assert(!check({...sample("validation"),update:"recalibrate"}).options.some(o=>o.name==="Evaluate updating separately"));
for(const spanLabels of ["gold","weak"])
 for(const spanContext of ["entity","context"]){
   const p=check({...sample("extract"),spanLabels,spanContext});
   assert(!p.hold && p.options.some(o=>o.text.includes("labelled text spans")));
   assert(!p.tools.some(t=>t.name==="MONAI"));
   assert(!p.decisions.imaging);
 }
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
const menuKeys = [...elements.cases.innerHTML.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(menuKeys,["clinic","admissions","flunet","relapse","phenotype","monitor","scan","extract","effects","validation","attribution"]);
assert.deepEqual([...elements.cases.innerHTML.matchAll(/<optgroup label="([^"]+)"/g)].map(m=>m[1]),["Examples with DAIMS Checklist","Other study examples"]);
assert(elements.cases.innerHTML.includes("Mortality risk in different hospitals"));
assert(html.indexOf('id="footnotes"')<html.indexOf('<details class="scope">'));
assert(check(sample("validation")).steps.some(([,text])=>text.includes("independent data from the intended setting or period")));
for (const [key, expected] of [["admissions", "Multinomial logistic regression"], ["flunet", "Last-observation forecast"]]) {
  click({ case: key });
  const demo = require("./public-reports.json")[key];
  assert.match(demo.code,/^[PFN]{24}$/);
  assert.equal(vm.runInNewContext("codeNow()", context), demo.code);
  assert.equal(vm.runInNewContext("activeProfile().rows", context), key === "admissions" ? 101766 : 365);
  assert.equal(vm.runInNewContext("last.title", context), expected);
  if (key === "admissions") {
    const conflicting = r.report({...sample(key), unitSplit: "new"}, demo.code, demo.profile);
    assert(provisional(conflicting));
  } else {
    assert.equal(r.report({...sample(key), season: "yes"}, demo.code, demo.profile).title, "Last-observation forecast");
  }
}
const menuStates = menuKeys.map(sample);
assert.deepEqual(new Set(menuStates.map((s) => s.goal)), new Set(Object.keys(r.goals)));
assert.deepEqual(new Set(menuStates.filter((s) => s.goal === "predict").map((s) => s.target)), new Set(["binary","class","survival"]));
assert(html.includes("<summary>Relevant references</summary>"));
for (const [label, url] of Object.values(r.refs)) {
  assert(!label.includes(" · ") && /\b(?:19|20)\d{2}[.;]/.test(label), url);
  assert(label.endsWith("."), url);
}
for (const k in r.examples) {
  click({ case: k });
  assert(elements.results.innerHTML.includes(r.report(sample(k)).options[0].name));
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
    !/With limited data|may end too early|Refine the plan|or locate a finding/i.test(
      result + elements.fields.innerHTML,
    ),
  );
  assert(!/undefined|\u2014/.test(result + elements.fields.innerHTML));
  assert(!result.includes("Assess sample size requirements before tuning"));
  assert(!result.includes("Methodological notes"));
  assert(!elements.sources.innerHTML.includes("Published example"));
  for (const q of r.questions(sample(k))) assert(!elements.sources.innerHTML.includes(q.label));
  assert(!elements.sources.innerHTML.includes("<p>"));
  for(const row of vm.runInNewContext("planView(last).options",context)){
    assert(result.includes(row.name));
    assert(!result.includes("<details><summary>"+row.name+"</summary>"));
    assert(row.keys.length>0,row.name);
  }
  for (const row of vm.runInNewContext("last.options",context)) {
    assert(result.replace(/<[^>]+>/g,"").includes(row.text),row.name);
    for (const id of row.keys) assert(r.refs[id]);
  }
  assert(!result.includes("Unique record identifiers"));
  assert(!result.includes("Blood culture example"));
  assert(!result.includes("Published use"));
  if (["clinic", "repeat"].includes(k)) {
    assert(result.includes("Compare logistic regression with random forests"));
    assert(result.includes("scikit-learn ↗"));
  }
  if (["clinic", "beds", "admissions", "flunet"].includes(k)) {
    assertCompact(elements.linkbox.innerHTML);
    assert(!elements.linkbox.innerHTML.includes("data-proposal"));
    assert(!result.includes("How the checklist affects this plan"));
    assert(!result.includes('class="finding"'));
    if(k==="clinic") assert(result.includes("missing predictor values before imputation") && !result.includes("DAIMS check 22"));
    if(k==="beds" || k==="flunet") assert(!result.includes("DAIMS check 2"));
    if(k==="admissions") assert(result.includes("DAIMS check 2"));
  }
  if (k === "beds") {
    for (const marker of ['id="leads"','id="timeUnit"','Forecast horizon(s)','Select unit','<select id="horizon"']) assert(!html.includes(marker));
    assert.equal((elements.fields.innerHTML.match(/data-question="horizon"/g)||[]).length,0);
    assert(result.includes('<strong>Forecasting models</strong><br>Use the last observation'));
    assert(!result.includes("Monday"));
  }
  if (k === "culture") {
    const main = result.split("<details")[0];
    assert(!main.includes("Logistic regression"));
    assert(main.includes("Recommended approaches"));
    assert(result.includes("<summary>Analysis options</summary>"));
    assert(result.includes("<strong>Candidate models</strong><br>Compare logistic regression"));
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
assert(elements.fields.innerHTML.includes("outcome scale"));
assert(!/ECG|electrocardiogram/i.test(elements.fields.innerHTML));
elements.fields.onchange({ target: { id: "target", value: "binary" } });
assert(elements.fields.innerHTML.includes("follow"));
elements.fields.onchange({ target: { id: "target", value: "continuous" } });
assert(!elements.fields.innerHTML.includes('id="follow"'));
console.log("Simulated interface and file actions passed");


for(const unitSplit of [undefined,"other","site","later"]){
 const single={...sample("beds"),unitSplit};
 assert(!r.questions(single).some(q=>q.k==="unitSplit"));
 const p=check(single);
 assert(!p.hold && p.tools.length && !("unitSplit" in p.decisions));
 assert(p.options.some(o=>o.text.includes("later observations of the same series")));
}
assert(
  check(sample("beds")).options.some(o=>o.name==="Validation design"&&o.text.includes("time order")),
);
for (const k of Object.keys(r.examples)) {
  assert(!r.questions(sample(k)).some(q=>["state","rare"].includes(q.k)));
}
assert(check(sample("clinic")).options.some(o=>o.name==="Validation design"));
console.log(count, "total test cases including stop conditions and final decisions");
const names = (s) => check(s).tools.map((t) => t.name);
for(const [mode,tool] of Object.entries({table:"MAIT",signal:"tsfresh",text:"Sentence Transformers",image:"MONAI",omics:"SummarizedExperiment",multiomics:"mixOmics",multimodal:"PyTorch"})){
 const plan={...sample("clinic"),inputs:[mode]};
 assert(names(plan).includes(tool),mode);
 assert(!names({...plan,target:"continuous"}).includes("mixOmics"));
}
{
 const multimodal=(target,compete)=>check({...sample("clinic"),inputs:["multimodal"],target,compete}).options;
 const models=opts=>opts.flatMap(o=>(o.models||[]).map(m=>m.label));
 const binary=multimodal("binary");
 assert(binary.some(o=>o.keys.includes("modalityMissing")));
 for(const name of ["wav2vec 2.0","MedFuse","MedSigLIP","MedGemma"]) assert(models(binary).includes(name));
 assert(!models(multimodal("continuous")).includes("MedFuse"));
 assert(models(multimodal("survival","no")).includes("MCAT"));
 assert(!models(multimodal("survival","yes")).includes("MCAT"));
 assert(!models(check(sample("clinic")).options).includes("wav2vec 2.0"));
}
for (const design of ["trial", "observed"])
  for (const endpoint of ["time", "binary", "value"])
    for (const estimand of design === "trial" ? ["average", "subgroup"] : ["average", "subgroup", "treated"])
      for (const random of ["person", "group"]) {
        const s = { ...sample("effects"), design, endpoint, estimand, random };
        const kits = names(s);
        assert.equal(kits.includes("grf"), estimand === "subgroup");
        assert.equal(
          kits.includes("DoubleML"),
          design === "observed" && estimand !== "subgroup" && endpoint !== "time",
        );
        assert.equal(
          kits.includes("tmle"),
          design === "observed" && estimand === "average" && endpoint !== "time",
        );
      }
assert(check(sample("effects")).options.some(o=>o.text.includes("treatment overlap")));
for (const target of Object.keys(r.targets)) {
  const a = names({ ...sample("clinic"), target, compete: "no" });
  assert.equal(a.includes("MAIT"), ["binary", "continuous", "survival"].includes(target));
  assert(!a.includes("ExplaineR"));
}
assert(!names(sample("combined")).includes("MAIT"));
for(const sampling of ["regular","irregular"]){
 const p=check({...sample("rhythm"),sampling});
 assert(p.options.some(o=>o.text.includes("time windows")));
 assert.deepEqual(p,check({...sample("rhythm"),sampling,trace:"eeg",absent:"no"}));
}
click({ case: "effects" });
assert(elements.results.innerHTML.includes("EconML"));
click({ case: "clinic" });
assert(elements.results.innerHTML.includes("ranger"));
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
assert(!r.catalog.groupPy && !r.catalog.chronological);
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
assert(names(sample("beds")).includes("chronos-forecasting"));
assert(!names({ ...sample("beds"), sampling: "irregular" }).includes("timesfm"));
assert(names(sample("bp")).includes("scikit-learn"));
assert(names(sample("notes")).includes("quanteda"));
assert(!names({ ...sample("scan"), annotations: "box" }).includes("MedSAM"));
click({ case: "clinic" });
  assertCompact(elements.linkbox.innerHTML);
click({}, "reset");
assert.equal(elements.study.hidden, true);
assert(!html.includes("Google Scholar") && !html.includes("linkSource"));
assert.equal((elements.results.innerHTML.match(/data-goal=/g) || []).length, 9);
assert.equal(Object.keys(r.examples)[0], "clinic");
for(const k of ["genetics","gut"])assert(names(sample(k)).includes("SummarizedExperiment"));
console.log(count, "cases plus checklist and AI controls passed");
mapTest();
async function checkImport() {
  const read = context.readReport,
    buf = (k) => fixture(k + "-report.xlsx");
  const load = async (data) =>
    elements.upload.onchange({
      target: { files: [{ name: "sample.xlsx", size: data.length, arrayBuffer: async () => data }] },
    });
  await assert.rejects(read(buf("legacy")));
  for (const k of ["starter", "repeated", "reviewed"]) {
    const summary = await read(buf(k));
    assert.equal(summary.code, (await read(fixture(k+"-assisted.xlsx"))).code);
    assert.equal(summary.target, "two_levels");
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

  assert(!elements.fields.innerHTML.includes("recruitment"));
  assert(elements.fields.innerHTML.includes("Confirm repeated observations"));
  click({ accept: "repeat" });
  assert(elements.fields.innerHTML.includes("Include the checked table"));
  click({ accept: "table" });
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

  assert(!elements.fields.innerHTML.includes("recruitment"));
  click({ accept: "table" });
  click({ accept: "repeat" });

  await load(Buffer.alloc(42));
  assert(elements.notice.textContent.includes("unsuccessful"));
  assertCompact(elements.linkbox.innerHTML);
  click({ unlink: "yes" });
  assert.equal(elements.linkbox.innerHTML,"");
  click({}, "reset");
  await load(buf("legacy"));
  assert(elements.notice.textContent.includes("Older reports are unsupported"));
  assert(!elements.openMap.hidden);
  assert(!elements.linkbox.innerHTML.includes("reportMap"));
  assert(!elements.linkbox.innerHTML.includes("data-proposal="));
  click({ goal: "predict" });
  assert(!elements.fields.innerHTML.includes("Confirm binary"));
  console.log("Report imports, confirmation, removal, invalid file and older export rejection passed");
}
checkImport().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
async function profileChecks() {
  for (const [file, status, screen] of [["advisory","P","CA"], ["mixed","F","FA"], ["scale","P","CA"], ["missing","U","CP"]]) {
    const report = await context.readReport(fixture("lab-" + file + ".xlsx"));
    assert.equal(report.code[19], status);
    assert.equal(report.screens.slice(8,10), screen);
  }
  for (const [name, code] of [["reviewed", "P"], ["unreviewed", "F"]]) {
    const file = await context.readReport(fixture("all-checks/" + name + "-report.xlsx"));
    assert.equal(file.code, name==="reviewed"?code.repeat(24):"FFFFFFFFFFFFUUUFFFFFUUFU");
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
      const clinic = await context.readReport(fixture("clinic-corrected.xlsx"));
      assert.deepEqual(JSON.parse(JSON.stringify(clinic.profile)), profiles.infection);
      assert.equal(clinic.code,vm.runInNewContext("demoDecisions.infection",context));
      assert.equal(clinic.screens,vm.runInNewContext("demoScreens.infection",context));
      assert.match(clinic.code,/^[PFN]{24}$/);
    }
    if (k === "ward") {
      assert.deepEqual(r.profileRoutes(file.profile), {patterns:["describe"],forecast:["one"]});
      assert.equal(file.profile.minHours,24);
      assert.equal(file.profile.maxHours,24);
      const plan = r.report(s,file.code,file.profile);
      assert(!plan.hold && plan.title==="Last-observation forecast" && plan.tools.length);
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
  await assert.rejects(context.readReport(fixture("legacy-report.xlsx")));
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
    assert.equal(file.code[10],"U");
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
    if(stage==="starter") assert.equal(summary.screens[12],"C");
    if(stage==="repeated") assert.equal(summary.screens[14],"C");
    assert.equal(minimal.profile, null);
    const c = r.report(sample("clinic"), summary.code, summary.profile).checklist;
    const enhanced = summary.screens.endsWith("CA");
    if (enhanced && stage !== "reviewed")
      assert.equal(summary.code,vm.runInNewContext("demoDecisions."+stage,context));
    const expected={starter:"PPPPPPPPPFPFPNPNNNUUPUUP",repeated:"PUPFPPPPPPPPPNPNNNUPPNUP",reviewed:"PPPPPPPPPPPPPNPNNNUPPNUP"}[stage];
    assert.equal(summary.code,enhanced?expected:expected.slice(0,19)+"U"+expected.slice(20,23)+"U");
    assert.deepEqual(c.na, stage === "starter" ? [14,16,17,18] : [14,16,17,18,22]);
    assert(!c.actions.some((x) => x[0] === 16));
    assert.equal(c.unknown.length,summary.code.split("U").length-1);
    assert.equal(c.passed + c.failed.length + c.na.length + c.unknown.length,24);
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
    const preview = await context.readReport(fixture(stage + "-preview.xlsx"));
    assert.match(preview.code, /^[PFN]{24}$/);
    assert.deepEqual(get("imported"), JSON.parse(JSON.stringify(preview)));
    const state = sample(stage === "repeated" ? "repeat" : "clinic");
    vm.runInNewContext("state=" + JSON.stringify(state) + ";draw()", env);
    const plan = r.report(state, preview.code, preview.profile);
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
  assert(provisional(onlyOne));
  const single = r.report(sample("clinic"), flags, { ...z, smallestClass: 1, largestClass: 11, class1: 1, class2: 11 });
  assert(provisional(single));
  assert(r.report({ ...sample("clinic"), target: "ordinal" }, flags, z).hold);
  const namesOf = (k) => r.report(sample(k)).options.map((t) => t.name);
  assert(namesOf("combined").includes("Candidate models"));
  assert(namesOf("clinic").includes("Candidate models"));
  assert(namesOf("bp").includes("Candidate models"));
  assert(!namesOf("clinic").includes("Subgroup assessment"));
  assert(namesOf("scan").includes("Semantic segmentation"));
  assert(!namesOf("effects").includes("Model assumptions"));
  const toolsFor = (k) => r.report(sample(k)).tools.map((t) => t.name);
  assert(!toolsFor("repeat").includes("GroupKFold"));
  assert(!toolsFor("repeat").includes("group_vfold_cv"));
  assert(!toolsFor("clinic").includes("GroupKFold"));
  assert(!toolsFor("beds").includes("TimeSeriesSplit"));
  const gaps = { ...z, gaps: 4, minHours: 5, maxHours: 9, medianHours: 6 };
  assert(!r.report(sample("beds"), flags, gaps).tools.some((t) => t.name === "TimeSeriesSplit"));
  const noCats = r.report(sample("clinic"), flags, { ...z, numeric: 2, categorical: 0 });
  assert(!noCats.options.some((row) => row.text.includes("unseen categories")));
}
const conflict = r.report(sample("clinic"), r.presets.repeated, baseProfile.repeated);
assert(provisional(conflict) && conflict.steps[0][1].includes("identifiers repeat"));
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
  assert(provisional(p));
}
const undecided = r.report({ ...sample("clinic"), target: "survival", compete: "unknown" });
assert.equal(undecided,null);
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
  const p=check({...sample("effects"),design});
  assert(!p.hold && p.options.some(o=>o.text.includes(design==="trial"?"randomised assignment":"treatment overlap")));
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
    assert.equal((svg.match(/>Yes<\/text>/g)||[]).length,9);
    assert.equal((svg.match(/>No<\/text>/g)||[]).length,9);
    assert.equal((svg.match(/marker-end=/g)||[]).length,19);
    assert.deepEqual([...svg.matchAll(/data-question-goal="(.*?)"/g)].map(m=>m[1]),Object.keys(r.goals));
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
    assert.equal((svg.match(/data-branch=/g)||[]).length, 39);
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
  assert(!elements.fields.innerHTML.includes("All cases"));
  assert(!elements.fields.innerHTML.includes("training sample"));


  click({ mode: "table" });
  answer("unitSplit", "repeat");
  assert.equal(inspect("last.answers.length"), 5);
  assert(inspect("!last.decisions.priority && !last.decisions.recruitment"));
  assert(!/data-question="priority"|id="support"|\(optional\)/.test(elements.fields.innerHTML));
  answer("unitSplit", "site");
  assert(inspect('last.options.some(o=>o.text.includes("entire sites"))'));
  assert.equal(inspect('selections(state,"unitSplit").length'), 1);
  assert(!inspect("last.hold"));
  assert(!inspect("state.rare||state.support||state.state"));
  assert.equal(inspect("last.answers.length"), 5);
  answer("unitSplit", "new");
  assert(!inspect('selections(state,"unitSplit").includes("repeat")'));
  assert(!inspect('selections(state,"unitSplit").includes("site")'));
  click({ mode: "signal" });
  assert(inspect('state.inputs.length===1 && state.inputs[0]==="signal"'));
  click({ mode: "multimodal" });
  assert(inspect('state.inputs.length===1 && state.inputs[0]==="multimodal" && !state.sampling'));
  assert.equal(Object.keys(r.modes).length,7);
  const multi=check({...sample("clinic"),inputs:Object.keys(r.modes),sampling:"irregular",unitSplit:"later"});
  assert(multi.options.some(o=>o.text.includes("fallback")));
  click({}, "reset");
  click({ goal: "predict" });
  assert(!elements.fields.innerHTML.includes('data-goal="vision"'));
  click({ goal: "vision" });
  elements.fields.onchange({ target: { id: "annotations", value: "mask" } });
  assert(!elements.fields.innerHTML.includes("Which imaging methods"));
  assert(elements.fields.innerHTML.includes("unitSplit"));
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
    assert.equal((elements.diagram.innerHTML.match(/data-leaf=/g) || []).length, 30);
    assert(!elements.diagram.innerHTML.includes("undefined"));
    for (const k of Object.keys(q.choices).filter(v=>v!=="unsure"))
      assert(elements.diagram.innerHTML.includes('data-branch="' + g + '" data-leaf="' + k + '"'));

    click({ branch: g });
    assert.equal(inspect("state.goal"), g);
    click({ map: "open" });
    for (const key of Object.keys(q.choices).filter(v=>v!=="unsure")) {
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
  assert.equal(leaves, 30);
  const linkedSummary = r.report(
    { goal: "patterns", explore: "describe" },
    r.presets.repeated,
    require("./profiles.json").repeated,
  );
  assert(linkedSummary.implications.some(([name]) => name.includes("repeated identifier")));
  assert(!JSON.stringify(linkedSummary.implications).includes("training fold"));
  assert.equal((elements.diagram.innerHTML.match(/data-branch=/g) || []).length, 39);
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
    ["follow", "yes"],
  ])
    elements.fields.onchange({ target: { id, value } });
  assert(elements.fields.innerHTML.includes("unitSplit"));
  assert(!elements.fields.innerHTML.includes("Selection process unclear"));
  click({}, "reset");
  window.innerWidth = 1000;
  assert(html.includes("import your DAIMS checklist"));
  assert(html.includes("data:image/svg+xml;base64,"));
  assert(!html.includes("/*MAP_"));
  for (const [design, ref] of Object.entries({
    trial: "causalTrial",
    observed: "targetPaper",
  })) {
    const plan=check({goal:"effect",design,estimand:"average",endpoint:"binary",random:"person",overlap:"yes",instrument:"yes",rollout:"same",threshold:"sharp",feedback:"yes"});
    assert(plan.sources.includes(ref));
    assert(plan.options.some(o=>o.text.includes("time zero")));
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

for(const recruitment of ["limited","consecutive","unknown"]){
 const p=check({...sample("culture"),recruitment});
 assert(!p.hold && !("recruitment" in p.decisions));
 assert(p.options.some(o=>o.keys.includes("sampleRisk")));
}
const eventProfile = { ...baseProfile.reviewed, eventRows: 2, censoredRows: 8, unknownEvents: 2 };
const unresolvedEvents = r.report(sample("relapse"), "", eventProfile);
assert(provisional(unresolvedEvents));
assert(!r.report(sample("phenotype"), "", baseProfile.repeated).hold);
assert(!r.report({ ...sample("scan"), unitSplit: "repeat" }, "", baseProfile.repeated).hold);
assert(
  !r.report({ ...sample("clinic"), target: "continuous", recruitment: "limited" }).decisions.recruitment,
);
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
  const [full, singleVisit]=contrastCase(sample("clinic"),"follow","yes","single");
  assert(!full.hold && !singleVisit.hold);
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
  const [all, treated] = contrastCase(sample("effects"), "estimand", "average", "treated");
  assert.notEqual(all.title,treated.title);
  const forecast=check(sample("beds"));
  assert(forecast.options.some(o=>o.name==="Forecasting models"&&o.text.includes("seasonal naïve")));
  for(const k of ["clinic","beds"]){
    const planned=check(sample(k));
    for(const support of ["limited","reviewed"])assert.deepEqual(check({...sample(k),priority:"risk",support}),planned);
  }
  console.log("Paired comparisons and retired question checks passed");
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
assert(r.literature.contrasts["design.observed"].papers.includes("causalML"));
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
   assert(provisional(p), target);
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
 ["nnU-Net","scan","cells"],["CausalML","effects","beds"],["chronos-forecasting","beds","clinic"]]){
 const option=r.report(sample(yesCase)).tools.find(t=>t.name===id);
 assert(option?.reading?.url,id);
 assert(!names(sample(noCase)).includes(id),id);
}
assert(!names({...sample("beds"),sampling:"irregular"}).includes("chronos-forecasting"));
assert(!names({...sample("scan"),annotations:"box"}).includes("nnU-Net"));
// Model development and evaluation have different purposes.
for(const [target,output,phrase] of [["binary","risk","calibration"],["continuous","value","measurement scale"],["ordinal","ordinal","distance"],["count","count","exposure"],["class","class","class-specific"],["survival","survival","censoring"]]){
  const dev=check({...sample("clinic"),target,compete:"no"});
  const val=check({...sample("validation"),output,riskType:"event"});
  assert(dev.options[0].name==="Candidate models");
  assert(val.options[0].text.includes(phrase));
  assert(val.options[0].text.includes("without refitting"));
  assert(val.tools.some(t=>t.language==="R"));
  assert(val.tools.some(t=>t.language==="Python"));
  assert(!val.tools.some(t=>t.name==="statsmodels"));
  for (const p of [dev,val]) {
    assert(p.options.length<=4&&p.options.every(o=>o.keys.length));
    assert(!p.options.some(o=>/Brier score|RMSE|recalibration|threshold triggers|net benefit/.test(o.text)));
  }
}
assert.deepEqual(names(sample("validation")),["scikit-learn","yardstick","riskRegression"]);
assert(check({...sample("validation"),recruitment:"limited"}).options.some(o=>o.text.includes("outcome-dependent sampling")));
assert(check(sample("phenotype")).options.some(o=>o.text.includes("Gower")));
console.log("Scoped models, fixed-model evaluation, sampling and clustering checks passed");
click({case:"beds"});
assert(!elements.fields.innerHTML.includes("horizon"));
assert(elements.results.innerHTML.includes("forecast origin"));
click({case:"beds"});
assert(!elements.fields.innerHTML.includes("What should the evaluation represent?"));
assert(elements.results.innerHTML.includes("Relevant software tools"));
const switchSeries=value=>elements.fields.onchange({target:{id:"series",value}});
switchSeries("panel");
assert(elements.fields.innerHTML.includes("New sites"));
assert(elements.results.hidden);
for(const value of ["site","repeat"]){
 click({question:"unitSplit",value});
 assert(elements.results.innerHTML.includes("Relevant software tools"));
 assert(elements.results.innerHTML.includes("Confirm how series are distinguished"));
}
switchSeries("one");
assert(!elements.fields.innerHTML.includes("New sites"));
assert(elements.results.innerHTML.includes("Relevant software tools"));
assert(!elements.results.innerHTML.includes("Confirm how series are distinguished"));
console.log("Single-series and transfer evaluation paths passed");


for(const [demo,phrase] of [["clinic","reference standard"],["repeat","follow-up time"],["beds","forecast origin"],["effects","time zero"]]){
 const state=sample(demo), p=check(state);
 assert(!p.hold && p.options.some(o=>o.text.includes(phrase)&&o.keys.length),demo);
 assert.deepEqual(check({...state,quality:"both",protocol:"no"}),p);
 click({case:demo});
 assert(!/Are the outcome definition|Does the protocol define/.test(elements.fields.innerHTML));
 assert(elements.results.innerHTML.includes(phrase),demo);
}
console.log("Integrated methodological prerequisites passed");

{
 const {class2,...z}=baseProfile.reviewed;
 const single={...z,classes:1,class1:12,smallestClass:12,largestClass:12};
 const v=r.report(sample("validation"),r.presets.starter,single);
 assert(provisional(v) && v.steps.some(x=>x[1].includes("AUROC cannot")));
 assert(!v.options.some(o=>o.text.includes("Report the area")));
 for(const [target,compete,id] of [["ordinal","no","ordinalForest"],["count","no","countBoost"],["survival","no","surv"],["survival","yes","riskForest"]]){
  const p=check({...sample("clinic"),target,compete});
  assert(p.options.some(o=>o.name==="Candidate models"&&o.keys.includes(r.literature.tools[id][1])));
  assert(p.tools.some(t=>t.name===r.catalog[id][0]));
 }
}
console.log("Outcome-specific ML methods and evaluation safeguards passed");

// Core recommendations remain available without selecting a representation.
{
 const {inputs,...design}=sample("clinic");
 const basic=check(design);
 assert(!basic.decisions.inputs);
 for(const type of Object.keys(r.modes)){
   const enhanced=check({...design,inputs:[type]});
   assert.equal(enhanced.title,basic.title);
   assert.deepEqual(enhanced.options.find(x=>x.name==="Validation design"),basic.options.find(x=>x.name==="Validation design"));
   assert(!enhanced.decisions.sampling);
   assert.notEqual(enhanced.options[0].text,basic.options[0].text);
 }
 assert.equal(r.report({goal:"evaluate",validation:"reused",output:"risk"}),null);
 for(const explore of ["describe","relations","groups","map"])assert.equal(check({goal:"patterns",explore}).answers.length,2);
 const shift=check({goal:"detect",unit:"shift"});
 assert(shift.options.some(o=>o.text.includes("chronological order")));
 for(const unit of ["point","episode"]){
   const qs=r.questions({goal:"detect",unit});
   assert(!qs.some(q=>q.k==="inputs"));
   assert(!qs.find(q=>q.k==="unitSplit").choices.new);
 }
}

// Verify recommendations and language coverage on every complete path.
{
 const counts={core:0,tailored:0};
 const advice=new Set();
 function enumerate(state){
   const q=r.questions(state).find(item=>!item.optional&&!state[item.k]);
   if(q){for(const key of Object.keys(q.choices))enumerate({...state,[q.k]:key});return;}
   counts.core++;
   const p=r.report(state);
   if(state.goal==="forecast"&&!p.hold){
     const applicable=state.sampling==="regular"&&["real","counts"].includes(state.kind);
     for(const name of ["chronos-forecasting","timesfm"])assert.equal(p.tools.some(t=>t.name===name),applicable);
     for(const slug of ["amazon/chronos-2","google/timesfm-2.5-200m-pytorch"])assert.equal(p.options.some(o=>o.models?.some(m=>m.url==="https://huggingface.co/"+slug)),applicable);
     if(applicable&&state.kind==="counts")assert(p.options.some(o=>o.text.includes("non-negative")));
   }
   const modes=r.questions(state).some(q=>q.k==="inputs")?Object.keys(r.modes):[];
   const enhanced=modes.map(k=>r.report({...state,inputs:[k]}));
   counts.tailored+=enhanced.length||1;
   for(const result of [p,...enhanced]){
     assert(result && result.options.every(o=>o.keys.length && o.keys.every(k=>r.refs[k])));
     const text=result.options.map(row=>row.text).join(" ");
     assert(!/hospital|patient|clinic visit|blood culture|admissions|influenza|sepsis/i.test(text),text);
     if(result.decisions.unitSplit!=="site")assert(!/\bsites?\b/i.test(text),text);
     assert(!advice.has(text),JSON.stringify(state));
     advice.add(text);
     assert(!result.hold,JSON.stringify(state));
     assert(result.options.length>=1&&result.options.length<=3);
     assert(result.tools.length>=2&&result.tools.length<=4);
     assert.equal(new Set(result.tools.map(t=>t.name)).size,result.tools.length);
     assert(result.tools.every(t=>!t.name.includes(" · ")&&!["TimeSeriesSplit","GroupKFold","scikit-learn metrics"].includes(t.name)));
   }
 }
 enumerate({});
 assert.deepEqual(counts,{core:141,tailored:333});
}

// Answer labels must describe the study without introducing another dataset.
{
 const weekly=check(sample("flunet"));
 assert.deepEqual(weekly.answers.slice(1).map(a=>a[1]),["One time series","At regular intervals","Event count"]);
 for(const [,state] of Object.values(r.examples))
   for(const q of r.questions(state))
     for(const label of Object.values(q.choices))assert(!/such as|for example| · /i.test(label),label);
}

for (const n of [13, 15]) {
  const code = Array(24).fill("P");
  code[n - 1] = "U";
  const plan = r.report({goal:"detect", unit:"shift"}, code.join(""));
  assert(plan.warnings.some(w => w.includes("anomalies of interest")));
  assert(plan.checklist.actions.some(a => a[0] === n));
}
