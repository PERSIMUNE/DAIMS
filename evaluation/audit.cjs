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
for (const key of [...Object.keys(r.tips), ...r.checks.map((_, i) => String(i + 1))])
  assert.equal(fields.filter((x) => x === key).length, 1, key);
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
