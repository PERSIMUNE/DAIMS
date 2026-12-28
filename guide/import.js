// Narrow reader for DAIMS Excel exports. No workbook content is inserted as HTML.
const expectedItems = DAIMS_EXPECTED_ITEMS;
// Exact v1.1.0 titles for reports generated before the wording update.
const priorTitles = [
  "Each analysed column has an entry in the data dictionary",
  "The observation key is complete and unique across rows",
  "Headers and values contain no detected replacement characters or unexpected controls",
  "No duplicate rows or columns after normalisation",
  "Declared identifiers map to data columns and are separate from predictors",
  "Declared outcomes map to data columns and are separate from predictors",
  "Continuous values follow supported numeric syntax after any declared grouping is resolved",
  "Missing markers are consistent within each field, apart from documented reasons",
  "Each row has a non-identifier value and each analysed column has data",
  "Analysed columns are listed and dictionary entries specify units",
  "Continuous values meet the declared numeric ranges",
  "Observed non-identifier categories occur in the dictionary lists",
  "Sparse categories are absent or their handling is justified",
  "Detected dependencies among predictors are resolved or justified",
  "Extreme measurements are absent or verified against the source",
  "Observed dates match the declared formats",
  "Numeric separators follow a consistent, unambiguous convention within each field",
  "Text matches declared language or script expectations where assessable",
  "Observed codes match the supplied approved lists",
  "No conflicting units or case variants of categorical labels detected",
  "Continuous entries parse as finite numbers and declared date sequences are chronological",
  "Detected missing entries use declared reason labels",
  "Predictor timing is documented where required and potential leakage is addressed",
  "Enabled checks found no unresolved identifying information"
];
async function readReport(buffer) {
  const bad = () => {
    throw Error("Choose a new DAIMS Checklist export with 24 items and a References sheet.");
  };
  const bytes = new Uint8Array(buffer),
    dv = new DataView(bytes.buffer);
  const u16 = (i) => dv.getUint16(i, true),
    u32 = (i) => dv.getUint32(i, true);
  if (bytes.length > 8388608 || bytes.length < 22) bad();
  let i = bytes.length - 22;
  while (i >= 0 && i >= bytes.length - 65557 && u32(i) !== 0x06054b50) i--;
  if (i < 0 || u32(i) !== 0x06054b50 || u16(i + 10) > 200) bad();
  const decode = (b) => new TextDecoder().decode(b);
  const entries = new Map();
  let pos = u32(i + 16);
  for (let j = 0; j < u16(i + 10); j++) {
    if (u32(pos) !== 0x02014b50) bad();
    let n = u16(pos + 28),
      name = decode(bytes.subarray(pos + 46, pos + 46 + n));
    if (entries.has(name)) bad();
    entries.set(name, pos);
    pos += 46 + n + u16(pos + 30) + u16(pos + 32);
  }
  async function xml(name) {
    const n = entries.get(name);
    if (n === undefined) bad();
    const a = u32(n + 42),
      size = u32(n + 24),
      method = u16(n + 10),
      len = u32(n + 20);
    if (u32(a) !== 0x04034b50 || size > 4194304 || u16(n + 8) & 1) bad();
    let start = a + 30 + u16(a + 26) + u16(a + 28),
      part = bytes.subarray(start, start + len);
    if (method === 8) {
      if (typeof DecompressionStream === "undefined")
        throw Error("Please use a current browser with ZIP decompression support.");
      let reader = new Blob([part]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      part = new Uint8Array(size);
      let offset = 0;
      while (true) {
        let { done, value } = await reader.read();
        if (done) break;
        if (offset + value.length > size) {
          await reader.cancel();
          bad();
        }
        part.set(value, offset);
        offset += value.length;
      }
      if (offset !== size) bad();
    } else if (method !== 0 || part.length !== size) bad();
    let crc = -1;
    for (const b of part) {
      crc ^= b;
      for (let t = 0; t < 8; t++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    if (~crc >>> 0 !== u32(n + 16)) bad();
    const s = decode(part);
    if (/<!DOCTYPE|<!ENTITY/i.test(s)) bad();
    return s;
  }
  const unesc = (v) =>
    v
      .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, u) =>
        String.fromCodePoint(u[0] === "x" ? parseInt(u.slice(1), 16) : +u),
      )
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&apos;", "'")
      .replaceAll("&quot;", '"')
      .replaceAll("&amp;", "&");
  const textOf = (x) =>
    Array.from(x.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), (m) => unesc(m[1])).join("");
  const strings = entries.has("xl/sharedStrings.xml")
    ? Array.from((await xml("xl/sharedStrings.xml")).matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g), (m) =>
        textOf(m[1]),
      )
    : [];
  async function sheet(num) {
    const tab = await xml("xl/worksheets/sheet" + num + ".xml"),
      rows = new Map();
    for (const [, attrs, content] of tab.matchAll(/<c\s+([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const address = /\br="([A-H])(\d+)"/.exec(attrs);
      if (!address || !content) continue;
      let [, col, r] = address;
      if (+r > 500) bad();
      if (!rows.has(+r)) rows.set(+r, {});
      let row = rows.get(+r);
      if (Object.hasOwn(row, col)) bad();
      if (/<f\b/.test(content)) {
        bad();
      }
      let raw = /<v>([^<]*)<\/v>/.exec(content)?.[1] || "";
      row[col] =
        (/\bt="s"/.test(attrs)
          ? strings[+raw]
          : /\bt="inlineStr"/.test(attrs)
            ? textOf(content)
            : unesc(raw)
        )?.trim() || "";
    }
    return rows;
  }
  const workbook = await xml("xl/workbook.xml");
  const names = Array.from(workbook.matchAll(/<sheet\s+[^>]*?\bname="([^"]+)"/g), m => m[1]);
  if (names.join("|") !== "DAIMS Checklist|References") bad();
  const rows = await sheet(1);
  const payload = rows.get(30);
  if (payload?.A !== "DAIMS-guide-v1" || !payload.B) bad();
  rows.delete(30);
  if (rows.get(4)?.B !== "Checklist item") bad();
  // Accept complete reports made before the wording of checks 13, 20 and 23 changed.
  const earlierItems = expectedItems.slice();
  earlierItems[12] = "Infrequent categories are absent or their treatment is justified";
  earlierItems[19] = "Each variable has a consistent definition, unit of measurement and labelling convention across sources and time periods";
  earlierItems[22] = "Predictors are relevant to the research question and available at the time of prediction. Exclude personal identifiers and variables that disclose the outcome";
  const previewItems = expectedItems.slice();
  for (const [n, title] of Object.entries({
    "1": "Each dataset column is listed in the data dictionary and each listed column is present",
    "2": "The declared observation key is complete and unique. Linked identifiers agree across sources",
    "10": "The dictionary records variable types and units, including unitless measurements",
    "11": "Continuous measurements have declared bounds and fall within those bounds",
    "12": "Categorical measurements use labels listed in the data dictionary",
    "13": "Each observed category accounts for at least 5% of the recorded values in its variable",
    "14": "No unexpected linear dependency or absolute correlation above 0.999 is detected among eligible numerical predictors",
    "15": "No values fall more than three interquartile ranges below the first or above the third quartile in eligible variables",
    "16": "Dates recorded as text follow the format specified in the dictionary",
    "17": "Numeric text uses consistent decimal and thousands separators",
    "18": "Eligible text matches the specified language or writing system",
    "19": "Observed codes match the supplied lists of approved codes",
    "20": "Measurements have units and the recorded units, transformation labels and capitalisation agree with the dictionary",
    "21": "Numerical measurements are finite and dates follow the specified order",
    "22": "Reasons for missing values are coded to preserve potentially informative missingness",
    "23": "No predictor is flagged as potentially irrelevant or as a source of outcome information. Prediction timing is documented when an outcome is present",
    "24": "The enabled checks detect no potential personal identifiers"
})) previewItems[Number(n)-1] = title;
  const currentItems = rows.get(5)?.B === previewItems[0] ? previewItems : rows.get(5)?.B === priorTitles[0] ? priorTitles :
    rows.get(17)?.B === earlierItems[12] ? earlierItems : expectedItems;
  const screenCodes = {
    "Issue detected": "FA",
    "Issue detected during partial screening": "FP",
    "No issue detected": "CA",
    "Partial coverage": "CP",
    "Not assessed": "UN",
    "N/A": "NN",
    "Not applicable": "NN"
};
  const header = rows.get(4);
  if (header.A !== "No." || header.C !== "Result" || header.D !== "Findings" || header.E !== "Recommended action" || header.F !== "Rationale" || header.G !== "References") bad();
  const codes = Array(24).fill(""), flags = Array(9).fill("");
  let ids = "unknown", target = "unknown", profile = null;
  for (const [i, row] of rows) {
    if (i <= 4) continue;
    const n = Number(row.A);
    if (currentItems === previewItems && row.C === "N/A") row.C = "Not applicable";
    if (currentItems === previewItems && [13,14,15].includes(n)) {
      if (row.C === "Flag") row.C = "Fail";
      if (row.C === "Clear") row.C = "Pass";
      if (n === 13 && row.B === "Category frequencies below the selected threshold") row.B = previewItems[12];
    }
    const lines=(row.D||"").split(/\r?\n/);
    const pending=lines[0]==="Evidence needed", manual=lines[0]==="Documented decision";
    // Check 20 was renamed when companion unit columns were added.
    const previousUnitTitle = n === 20 && row.B ===
      "No conflicting unit suffixes or case variants of categorical labels detected";
    if (!Number.isInteger(n) || n < 1 || n > 24 || codes[n-1] ||
        (!previousUnitTitle && row.B !== currentItems[n-1]) || (pending ? !!row.C : !["Pass","Fail","Not applicable"].includes(row.C)) ||
        (manual && (row.C==="Not applicable" || !row.H?.trim()))) bad();
    codes[n-1] = pending ? "U" : row.C[0];
    if (n >= 16) {
      const compactPass = currentItems === previewItems && row.C === "Pass" && (row.D === "—" || row.D?.startsWith("Advisory ("));
      const first=compactPass ? "No issue detected" : lines[pending||manual?1:0]?.trim();
      // Early lab exports used the advisory itself in place of the status line.
      const unitAdvice = n === 20 && row.C === "Pass" && !manual &&
        (first === "No conflicting unit labels detected" ||
         first === "Unit consistency check passed" || first?.startsWith("Advisory ("));
      if (!unitAdvice && !Object.hasOwn(screenCodes,first)) bad();
      const flag = unitAdvice ? "CA" : screenCodes[first];
      if ((row.C === "Not applicable") !== (flag === "NN") ||
          (!manual && row.C === "Pass" && flag !== "CA") ||
          (!manual && row.C === "Fail" && !["FA","FP"].includes(flag)) ||
          (pending && flag==="CA")) bad();
      flags[n-16] = flag;
    }
  }
  if (codes.includes("") || flags.includes("")) bad();
  const refs = await sheet(2);
  if (refs.get(2)?.B !== "Reference") bad();
  const raw = JSON.parse(payload.B);
  if (raw !== null) {
    if (typeof raw !== "object" || Array.isArray(raw)) bad();
    profile = validateProfile(raw);
    if (!profile || Object.keys(raw).length !== Object.keys(profile).length) bad();
    target = profile.numericOutcome ? "numeric" : profile.classes === 2 ? "two_levels" :
        profile.classes > 2 ? "many_levels" : "unknown";
    ids = profile.repeatedIDs ? "repeated" : profile.uniqueIDs ? "distinct" : "unknown";
  }
  return {code: codes.join(""), ids, target, profile, screens: flags.join("")};
}
if (typeof module !== "undefined") module.exports = readReport;
