// Only the parsed aggregate fields used by the guide are embedded.
const fs = require("node:fs"), path = require("node:path");
const assert = require("node:assert/strict");
global.validateProfile = require("../guide/rules").validateProfile;
global.DAIMS_EXPECTED_ITEMS = require("../guide/items.json");
const read = require("../guide/import");
(async () => {
  const snapshots = {};
  for (const [key, file] of [["admissions","UCI-readmissions"], ["flunet","FluNet-Denmark"]]) {
    const {profile, code, screens} = await read(fs.readFileSync(path.join(process.argv[2], "DAIMS-"+file+".xlsx")));
    snapshots[key] = {profile, code, screens};
  }
  const dest = "guide/public-reports.json";
  if (process.argv.includes("--write")) fs.writeFileSync(dest, JSON.stringify(snapshots,null,2)+"\n");
  else assert.deepEqual(snapshots, JSON.parse(fs.readFileSync(dest)));
})();
