// Narrow reader for DAIMS Excel exports. No workbook content is inserted as HTML.
const expectedItems = DAIMS_EXPECTED_ITEMS;
async function readReport(buffer) {
  const bad = () => {
    throw Error("Choose a DAIMS checklist export (.xlsx) with all 24 original items and valid statuses.");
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
      const address = /\br="([A-G])(\d+)"/.exec(attrs);
      if (!address || !content) continue;
      let [, col, r] = address;
      if (+r > 500) bad();
      if (!rows.has(+r)) rows.set(+r, {});
      let row = rows.get(+r);
      if (Object.hasOwn(row, col)) bad();
      if (/<f\b/.test(content)) {
        if (col === "E") continue;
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
  const rows = await sheet(1),
    h = rows.get(1);
  if (
    h?.A !== "#" ||
    h.B !== "Mark if true" ||
    h.C !== "Automatically checked" ||
    h.D !== "Item" ||
    h.E !== "Notification"
  )
    bad();
  const norm = (x) => String(x).replace(/\s+/g, " ").trim().toLowerCase();
  let code = Array(24).fill(""),
    ids = "unknown",
    target = "unknown";
  for (const [idx, r] of rows) {
    if (idx === 1) continue;
    const n = Number(r.A);
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 24 ||
      code[n - 1] ||
      norm(r.D) !== norm(expectedItems[n - 1]) ||
      r.C !== (n <= 15 && r.B!=="Unknown" ? "Yes" : "No") ||
      !(n<=15 ? ["Pass","Fail","Unknown","Not applicable"] : ["Pass","Fail","Unknown"]).includes(r.B)
    )
      bad();
    code[n - 1] = r.B[0];
    if (n === 2 && r.B === "Fail" && r.E?.startsWith("Some IDs are duplicated.")) ids = "repeated";
  }
  if (code.includes("")) bad();
  if (entries.has("xl/worksheets/sheet2.xml")) {
    const t = await sheet(2);
    if (t.get(1)?.A === "DAIMS guide" && t.get(1).B === "1") {
      if (t.get(2)?.A === "Outcome hint" && ["two_levels", "many_levels", "numeric"].includes(t.get(2).B))
        target = t.get(2).B;
      if (t.get(3)?.A === "Identifier hint" && ["distinct", "repeated"].includes(t.get(3).B))
        ids = t.get(3).B;
    }
  }
  // Keep only fixed decision and screen codes. Discard text and comments.
  let screens = "";
  const index = entries.has("xl/worksheets/sheet4.xml") ? 4 : 2;
  if (entries.has("xl/worksheets/sheet" + index + ".xml")) {
    const t = await sheet(index);
    if (t.get(1)?.D === "Evidence") {
      if (t.size !== 10 || t.get(1)?.E !== "Reviewer comment") bad();
      const hasScreens = t.get(1).F === "Screen result";
      if (hasScreens && t.get(1).G !== "Coverage") bad();
      const status = new Map([["Flagged","F"],["No flag detected","C"],["Not assessed","U"],["Not applicable","N"]]);
      const coverage = new Map([["Rule applied","A"],["Partial","P"],["None","N"]]);
      const codes = new Map([
        ["Pass", "P"],
        ["Fail", "F"],
        ["Review required", "R"],
        ["Unknown", "U"],
        ["Not applicable", "N"],
      ]);
      for (let n = 16; n <= 24; n++) {
        const row = t.get(n - 14),
          value = codes.get(row?.B);
        if (!value || Number(row.A) !== n || code[n - 1] !== ("RN".includes(value) ? "U" : value)) bad();
        if (hasScreens) {
          const result = status.get(row.F), scope = coverage.get(row.G);
          if (!result || !scope || (scope==="N") !== (result==="U" || result==="N")) bad();
          screens += result + scope;
        }
        code[n - 1] = value;
      }
    }
  }
  let profile = null;
  if (entries.has("xl/worksheets/sheet3.xml")) {
    const t = await sheet(3);
    if (t.get(1)?.A === "DAIMS profile" && t.get(1).B === "1") {
      const raw = Object.create(null);
      for (const [idx, r] of t) {
        if (idx === 1) continue;
        if (!r.A || !r.B || Object.hasOwn(raw, r.A)) bad();
        raw[r.A] = Number(r.B);
      }
      profile = validateProfile(raw);
      if (!profile) bad();
    }
  }
  return { code: code.join(""), ids, target, profile, screens };
}
if (typeof module !== "undefined") module.exports = readReport;
