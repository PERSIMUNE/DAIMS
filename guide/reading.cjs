// Run node guide/reading.cjs > DAIMS-evidence-map.html to build a standalone index.
const { catalog, literature, questions, goals } = require("./rules");
const { papers, tools, rules } = literature;
// Include the passage index only in the separate evidence map.
const source = require("node:fs").readFileSync(require("node:path").join(__dirname, "evidence.md"), "utf8");
const passages = new Map(
  source.split("\n").filter((line) => line.startsWith("| \`")).map((line) => {
    const [, id, , location, point] = line.split("|").map((s) => s.trim());
    return [id.slice(1, -1), { location, point }];
  }),
);
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const href = (t, u) =>
  '<a href="' + escape(u) + '" target="_blank" rel="noopener noreferrer">' + escape(t) + "</a>";
const used = new Set();
function sourceLink(k) {
  const [title, url] = papers[k];
  const { location, point } = passages.get(k);
  used.add(url);
  return href(title, url) + "<details><summary>Supporting passage</summary><b>" +
    escape(location) + "</b><br>" + escape(point) + "</details>";
}
function citation(k) {
  return "<li>" + sourceLink(k) + "</li>";
}
function row(group, topic, why, keys, note, scope = "") {
  return (
    '<tr data-group="' +
    group +
    '" data-scope="' +
    escape(scope) +
    '"><th scope="row"><small>' +
    escape(note) +
    "</small>" +
    topic +
    "</th><td>" +
    escape(why) +
    "</td><td><ul>" +
    keys.map(citation).join("") +
    "</ul>" +
    (keys.length ? "" : group === 3 ? "Software link only" : "DAIMS implementation") +
    "</td></tr>"
  );
}
const groups = [
  "Study questions",
  "Additional reading",
  "Checklist",
  "Software and models",
  "Answer comparisons",
];
// Use real option labels, including conditional answers that share a rule.
const labels = new Map(),
  questionsByAnswer = new Map();
for (const goal of Object.keys(goals)) {
  for (const design of ["trial", "observed"]) {
    for (const target of ["binary", "survival"]) {
      for (const series of ["one", "panel"]) {
        for (const inputs of [["table"], ["signal"]]) {
          const state = {
            goal,
            annotations:"mask", textTask:"entities",
            recruitment:"consecutive",output:target==="binary"?"risk":"survival",validation:"external",
            design,
            series,
            target,
            inputs,
            unit: "row",
            sampling: "regular",
          };
          for (const q of questions(state))
            for (const [v, label] of Object.entries(q.choices)) {
              const id = q.k + "." + v;
              if (!literature.contrasts[id]) throw Error("Missing rationale " + id);
              if (!labels.has(id)) labels.set(id, new Set());
              labels.get(id).add(label);
              questionsByAnswer.set(id, q.label);
            }
        }
      }
    }
  }
}
const topics = Object.keys(rules).filter((k) => !k.includes("."));
const data = [];
for (const [id, entry] of Object.entries(literature.contrasts)) {
  const key = id.split(".")[0];
  const title = questionsByAnswer.get(id);
  const label = Array.from(labels.get(id) || []).join(" / ");
  if (!label) throw Error("No option for " + id);
  const example = literature.examples[id];
  const links = [...entry.papers, ...(example ? [example[0]] : [])].map(citation).join("");
  data.push(
    '<tr data-group="4" data-key="' +
      key +
      '"><th scope="row"><small>' +
      escape(title) +
      "</small>" +
      escape(label) +
      "</th><td><small>" +
      escape(entry.scope) +
      "</small><strong>" +
      escape(entry.action) +
      "</strong><br>" +
      escape(entry.why) +
      "</td><td><ul>" +
      links +
      "</ul></td></tr>",
  );
}
for (const [id, [topic, why, keys]] of Object.entries(rules)) {
  const [name, value] = id.split(".");
  const n = name === "check" ? 2 : value ? 1 : 0;
  const note = name === "analysis" ? "Analysis options" : n === 2 ? "Check " + value : n === 1 ? rules[name][0] : "Study question";
  data.push(row(n, escape(topic), why, keys, note));
}
for (const [id, info] of Object.entries(tools).sort(([a], [b]) =>
  catalog[a][0].localeCompare(catalog[b][0]),
)) {
  const [scope, key] = info || ["Software link only", null];
  const [name, lang, path, why] = catalog[id];
  data.push(row(3, href(name, "https://" + path), why, key ? [key] : [], lang + " · " + scope, scope));
}
const opts = (values) =>
  values.map((v, i) => '<option value="' + i + '">' + escape(v) + "</option>").join("");
const scopes = [...new Set(Object.values(tools).map((v) => v?.[0] || "Software link only"))].sort();
console.log(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DAIMS | Evidence map</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#163047;background:#f4f8fa;font:16px/1.5 system-ui,sans-serif}
header{background:#103450;color:white;border-bottom:5px solid #26988e}
main,header div{max-width:1210px;margin:auto;padding:26px 4%}header p{max-width:850px;margin:6px 0}
h1{font-size:clamp(28px,4vw,40px);margin:7px 0;letter-spacing:-.03em}
header b,small{display:block;color:#a6e6db;letter-spacing:.09em;font-size:12px;text-transform:uppercase}
small{color:#326a68;margin-bottom:6px;font-size:11px}tr[data-key] th small{text-transform:none;letter-spacing:0;font-size:13px;font-weight:500;margin-bottom:8px}
details{margin:0 0 18px;max-width:920px}summary{cursor:pointer;color:#16665c;font-weight:650}
nav{display:flex;flex-wrap:wrap;gap:12px;align-items:end}label{flex:1;min-width:170px;font-size:14px;font-weight:600}label:first-child{flex:1.55}
input,select,button{display:block;padding:10px;width:100%;margin-top:4px;border:1px solid #aebfc8;border-radius:6px;background:white;font:16px system-ui;color:#163047}button{width:auto;cursor:pointer;background:#155e58;color:white}
table{width:100%;background:white;border-collapse:collapse;table-layout:fixed}td,th{padding:16px;text-align:left;vertical-align:top;border-bottom:1px solid #d5e0e6;overflow-wrap:anywhere}
th{width:24%}thead th{background:#e2eeef;font-size:14px;position:sticky;top:0}thead th:nth-child(2){width:41%}a{color:#075b86;text-underline-offset:3px}ul{list-style:none;padding:0;margin:0}li+li{margin-top:8px}tbody tr:hover{background:#f4fafa}#count{color:#476171;font-size:14px}
@media(max-width:720px){thead{display:none}tr:not([hidden]),td,th{display:block;width:100%;border:0}tr{border-bottom:1px solid #abc}td{padding-top:0}}
@media print{nav,details,#count{display:none}tr{break-inside:avoid}header,body{background:white;color:black}thead th{position:static}body{font-size:10pt}a{color:#14374e}}
</style>
<header><div><b>DAIMS · Data-centric ML/AI Guide</b><h1>Evidence map</h1>
<p>${used.size} distinct sources across ${data.length} entries. Choose a question to compare how each answer affects the analysis and which papers support the reasoning.</p></div></header>
<main><details><summary>How to interpret the sources</summary>
<p>Updated 24 December 2026. Sources include research papers, preprints, standards and software documentation. They support specific methods or illustrate applications. DAIMS screening thresholds and scoring require separate validation.</p>
<p>Software links open project pages. A method paper supports the underlying approach. Published use identifies an application of the software.</p>
<p>Answer comparisons explain each choice in isolation. They do not override a pause or the assumptions required by other answers. Where several answers apply, their implications can coexist. A pause is a DAIMS safeguard. Supporting research explains the concern, while DAIMS determines how to respond. Checklist entries explain what a finding can change. Column order, parsing conventions, the checklist score and the order of questions are DAIMS design choices. The search was targeted. Each passage note paraphrases a source. The routing logic has not undergone independent validation.</p></details>
<nav><label>Compare answers<select id="topic"><option value="">All questions</option>${topics.map((k) => '<option value="' + k + '">' + escape(rules[k][0]) + "</option>").join("")}</select></label><label>Search<input type="search" id="search" placeholder="Try MAIT, censoring or a paper author"></label><label>Section<select id="section"><option value="">All sections</option>${opts(groups)}</select></label>
<label>Software evidence<select id="scope"><option value="">All evidence types</option>${opts(scopes)}</select></label><button id="clear" type="button">Reset</button></nav>
<p id="count" aria-live="polite">${data.length} entries</p>
<table><thead><tr><th>Answer or topic</th><th>What changes and why</th><th>Sources</th></tr></thead><tbody>${data.join("\n")}</tbody></table>
<script>
const topic=document.querySelector("#topic"),scopes=${JSON.stringify(scopes)},q=document.querySelector("#search"),g=document.querySelector("#section"),s=document.querySelector("#scope");
function filter(){
 let n=0;const words=q.value.trim().toLowerCase().split(/\\s+/);
 for(const r of document.querySelectorAll("tbody tr")){
 const t=r.textContent.toLowerCase()+" "+Array.from(r.querySelectorAll("a"),a=>a.href.toLowerCase()).join(" ");
 r.hidden=!!((topic.value&&r.dataset.key!==topic.value)||(g.value&&r.dataset.group!==g.value)||(s.value&&r.dataset.scope!==scopes[s.value])||!words.every(w=>t.includes(w)));
 if(!r.hidden)n++;
 }
 document.querySelector("#count").textContent=n===0?"No matching entries. Try a shorter search or reset the filters.":n+(n===1?" entry":" entries");
}
topic.onchange=()=>{g.value=topic.value?"4":"";s.value=q.value="";filter()};q.oninput=filter;g.onchange=()=>{topic.value="";if(g.value!=="3")s.value="";filter()};s.onchange=()=>{topic.value="";if(s.value)g.value="3";filter()};document.querySelector("#clear").onclick=()=>{topic.value=q.value=g.value=s.value="";filter();q.focus()};
</script></main></html>`);
