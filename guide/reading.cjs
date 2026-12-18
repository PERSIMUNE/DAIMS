// Run node guide/reading.cjs > DAIMS-evidence-map.html to build a standalone index.
const { catalog, refs, literature } = require("./rules");
const { papers, tools, rules } = literature;
const all = { ...refs, ...papers };
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const href = (t, u) =>
  '<a href="' + escape(u) + '" target="_blank" rel="noopener noreferrer">' + escape(t) + "</a>";
const used = new Set();
function citation(k) {
  const [title, url] = all[k];
  used.add(url);
  return "<li>" + href(title, url) + "</li>";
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
    (keys.length ? "" : "DAIMS convention") +
    "</td></tr>"
  );
}
const groups = ["Study questions", "Specific decisions", "Checklist", "Software and models"];
const data = [];
for (const [id, [topic, why, keys]] of Object.entries(rules)) {
  const [name, value] = id.split(".");
  const n = name === "check" ? 2 : value ? 1 : 0;
  const note = n === 2 ? "Check " + value : n === 1 ? rules[name][0] : "Study question";
  data.push(row(n, escape(topic), why, keys, note));
}
for (const [id, [scope, key]] of Object.entries(tools).sort(([a], [b]) =>
  catalog[a][0].localeCompare(catalog[b][0]),
)) {
  const [name, lang, path, why] = catalog[id];
  data.push(row(3, href(name, "https://" + path), why, [key], lang + " · " + scope, scope));
}
const opts = (values) =>
  values.map((v, i) => '<option value="' + i + '">' + escape(v) + "</option>").join("");
const scopes = [...new Set(Object.values(tools).map(([v]) => v))].sort();
console.log(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DAIMS | Evidence map</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#163047;background:#f4f8fa;font:16px/1.5 system-ui,sans-serif}
header{background:#103450;color:white;border-bottom:5px solid #26988e}
main,header div{max-width:1210px;margin:auto;padding:26px 4%}header p{max-width:850px;margin:6px 0}
h1{font-size:clamp(28px,4vw,40px);margin:7px 0;letter-spacing:-.03em}
header b,small{display:block;color:#a6e6db;letter-spacing:.09em;font-size:12px;text-transform:uppercase}
small{color:#326a68;margin-bottom:6px;font-size:11px}
details{margin:0 0 18px;max-width:920px}summary{cursor:pointer;color:#16665c;font-weight:650}
nav{display:flex;flex-wrap:wrap;gap:12px;align-items:end}label{flex:1;min-width:170px;font-size:14px;font-weight:600}label:first-child{flex:1.55}
input,select,button{display:block;padding:10px;width:100%;margin-top:4px;border:1px solid #aebfc8;border-radius:6px;background:white;font:16px system-ui;color:#163047}button{width:auto;cursor:pointer;background:#155e58;color:white}
table{width:100%;background:white;border-collapse:collapse;table-layout:fixed}td,th{padding:16px;text-align:left;vertical-align:top;border-bottom:1px solid #d5e0e6;overflow-wrap:anywhere}
th{width:24%}thead th{background:#e2eeef;font-size:14px;position:sticky;top:0}thead th:nth-child(2){width:41%}a{color:#075b86;text-underline-offset:3px}ul{list-style:none;padding:0;margin:0}li+li{margin-top:8px}tbody tr:hover{background:#f4fafa}#count{color:#476171;font-size:14px}
@media(max-width:720px){thead{display:none}tr:not([hidden]),td,th{display:block;width:100%;border:0}tr{border-bottom:1px solid #abc}td{padding-top:0}}
@media print{nav,details,#count{display:none}tr{break-inside:avoid}header,body{background:white;color:black}thead th{position:static}body{font-size:10pt}a{color:#14374e}}
</style>
<header><div><b>DAIMS · Clinical machine learning</b><h1>Evidence map</h1>
<p>${used.size} distinct research links across ${data.length} entries. Select a study question, decision, checklist item or software tool to review the supporting literature.</p></div></header>
<main><details><summary>How to interpret the sources</summary>
<p>This targeted literature search covers the DAIMS study guide as reviewed on 18 December 2026. Each link uses a short descriptive label. Open the paper for bibliographic details. The first column links to software resources where applicable.</p>
<p>A software paper describes the tool. A model family paper may cover a different checkpoint. A method paper supports the underlying analysis. A parent software paper covers a broader project. Preprints and technical reports are labelled separately. The guide does not rank packages or claim that a paper validates a particular recommendation.</p>
<p>Study questions give the rationale shared across answers. Specific decisions give additional sources for individual branches. Checklist entries explain what a finding can change. Column order, parsing conventions, the checklist score and the order of questions are DAIMS design choices. This is a targeted evidence map, not a systematic review or an independent validation of DAIMS.</p></details>
<nav><label>Search<input type="search" id="search" placeholder="Try MAIT, censoring or a paper author"></label><label>Section<select id="section"><option value="">All sections</option>${opts(groups)}</select></label>
<label>Software evidence<select id="scope"><option value="">All evidence types</option>${opts(scopes)}</select></label><button id="clear" type="button">Reset</button></nav>
<p id="count" aria-live="polite">${data.length} entries</p>
<table><thead><tr><th>Topic or tool</th><th>What the evidence informs</th><th>Research papers</th></tr></thead><tbody>${data.join("\n")}</tbody></table>
<script>
const scopes=${JSON.stringify(scopes)},q=document.querySelector("#search"),g=document.querySelector("#section"),s=document.querySelector("#scope");
function filter(){
 let n=0;const words=q.value.trim().toLowerCase().split(/\\s+/);
 for(const r of document.querySelectorAll("tbody tr")){
 const t=r.textContent.toLowerCase()+" "+Array.from(r.querySelectorAll("a"),a=>a.href.toLowerCase()).join(" ");
 r.hidden=!!((g.value&&r.dataset.group!==g.value)||(s.value&&r.dataset.scope!==scopes[s.value])||!words.every(w=>t.includes(w)));
 if(!r.hidden)n++;
 }
 document.querySelector("#count").textContent=n===0?"No matching entries. Try a shorter search or reset the filters.":n+(n===1?" entry":" entries");
}
q.oninput=filter;g.onchange=()=>{if(g.value!=="3")s.value="";filter()};s.onchange=()=>{if(s.value)g.value="3";filter()};document.querySelector("#clear").onclick=()=>{q.value=g.value=s.value="";filter();q.focus()};
</script></main></html>`);
