// Coverage checks are mechanical. Methodological relevance requires review.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const r = require("../guide/rules");
const source = fs.readFileSync(path.join(__dirname, "../guide/evidence.md"), "utf8");
const fields = source
  .split("\n")
  .filter((line) => line.startsWith("| "))
  .map((line) => line.split("|")[1].trim());
for (const key of [...Object.keys(r.tips).map(k => r.literature.rules[k][0]), ...r.checks.map((_, i) => String(i + 1))])
  assert.equal(fields.filter((x) => x === key).length, 1, key);
for (const key of [...Object.keys(r.tips), ...r.checks.map((_, i) => "check." + (i + 1))]) {
  const [label, reason, refs] = r.literature.rules[key];
  const field = key.startsWith("check.") ? key.slice(6) : label;
  const row = source.split("\n").find(line => line.startsWith("| " + field + " |"));
  assert(row.includes(reason), key);
  for (const id of refs) {
    const n = Object.keys(r.refs).indexOf(id) + 1;
    assert(row.includes("[" + n + "](" + r.refs[id][1] + ")"), key + " " + id);
  }
}
for (const [label, url] of Object.values(r.refs)) {
  assert.equal(new URL(url).protocol, "https:", label);
  assert(source.includes("](" + url + ")"), label);
}
console.log(
  Object.keys(r.tips).length +
    " questions, " +
    r.checks.length +
    " checks and " +
    Object.keys(r.refs).length +
    " source links indexed",
);

// Exercise the standalone index and resolve every citation against the same
// catalogue used by the exported plans, including seldom selected branches.
const index = require("node:child_process").execFileSync(
  process.execPath,
  [path.join(__dirname, "../guide/reading.cjs")],
  { encoding: "utf8" },
);
const { rules, tools, papers, contrasts } = r.literature;
const urls = new Set();
for (const key of [
  ...Object.values(contrasts).flatMap((item) => item.papers),
  ...Object.values(rules).flatMap((item) => item[2]),
  ...Object.values(tools).filter(Boolean).map((item) => item[1]),
  ...Object.values(r.literature.examples).map((item) => item[0]),
]) {
  const [, url] = papers[key];
  assert.equal(new URL(url).protocol, "https:");
  assert(index.includes(url.replaceAll("&", "&amp;")), key);
  urls.add(url);
}
assert.equal(
  (index.match(/<tr data-group=/g) || []).length,
  Object.keys(rules).length + Object.keys(tools).length + Object.keys(contrasts).length,
);
console.log(
  urls.size,
  "distinct research links across",
  Object.keys(rules).length,
  "decision and checklist entries and",
  Object.keys(tools).length,
  "software entries",
);

for (const [id, entry] of Object.entries(contrasts)) {
  assert(entry.papers.length > 0, id);
  assert(!entry.papers.some((key) => Object.values(r.literature.examples).some(([e]) => key === e)), id);
}
console.log(Object.keys(contrasts).length, "answer-specific explanations with sources");

assert.deepEqual(urls, new Set(Object.values(r.refs).map(([, u]) => u)));
assert.equal(urls.size, Object.keys(r.refs).length);
for (const [key, [title, url]] of Object.entries(r.refs)) {
  const row = source.split("\n").find((line) => line.startsWith("| \`" + key + "\` |"));
  assert(row && row.includes("](" + url + ")") && row.split("|")[3].trim() && row.split("|")[4].trim(), title);
}
