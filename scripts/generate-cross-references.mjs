import { readFile, mkdir, writeFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

const source = "https://a.openbible.info/data/cross-references.zip";
const osis = "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split(" ");
const usfm = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
const bookMap = new Map(osis.map((b, i) => [b, usfm[i]]));
function convert(ref) {
  return ref.split("-").map(part => {
    const m = /^([A-Za-z0-9]+)\.(\d+)\.(\d+)$/.exec(part);
    if (!m || !bookMap.has(m[1])) throw Error("Unknown reference: " + part);
    return bookMap.get(m[1]) + "." + m[2] + "." + m[3];
  }).join("-");
}
async function getZip() {
  if (process.argv[2]) return readFile(process.argv[2]);
  const response = await fetch(source, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw Error("Cross-reference download: " + response.status);
  return Buffer.from(await response.arrayBuffer());
}
function extract(zip) {
  if (zip.length > 10_000_000) throw Error("Unexpected archive size");
  let end = zip.length - 22;
  while (end >= Math.max(0, zip.length - 65557) && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || zip.readUInt32LE(end) !== 0x06054b50) throw Error("Invalid ZIP");
  let entry = zip.readUInt32LE(end + 16);
  const count = zip.readUInt16LE(end + 10);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(entry) !== 0x02014b50) throw Error("Invalid ZIP entry");
    const nameLen = zip.readUInt16LE(entry + 28);
    const name = zip.toString("utf8", entry + 46, entry + 46 + nameLen);
    if (name === "cross_references.txt") {
      const method = zip.readUInt16LE(entry + 10);
      const size = zip.readUInt32LE(entry + 20);
      const expanded = zip.readUInt32LE(entry + 24);
      const local = zip.readUInt32LE(entry + 42);
      if (expanded > 20_000_000 || zip.readUInt32LE(local) !== 0x04034b50) throw Error("Invalid ZIP file");
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const bytes = zip.subarray(start, start + size);
      const result = method === 8 ? inflateRawSync(bytes, {maxOutputLength: 20_000_000}) : method === 0 ? bytes : null;
      if (!result || result.length !== expanded) throw Error("Invalid ZIP data");
      return result.toString("utf8");
    }
    entry += 46 + nameLen + zip.readUInt16LE(entry + 30) + zip.readUInt16LE(entry + 32);
  }
  throw Error("Cross-reference file missing");
}
const lines = extract(await getZip()).split(/\r?\n/);
const header = lines.shift();
if (!header?.startsWith("From Verse\tTo Verse\tVotes")) throw Error("Unexpected source format");
const chapters = new Map();
const books = new Set();
let total = 0;
for (const line of lines) {
  if (!line.trim()) continue;
  const [from, to, votes] = line.split("\t");
  const [book, chapter, verse] = convert(from).split(".");
  const target = convert(to);
  const key = book + "." + chapter;
  if (!chapters.has(key)) chapters.set(key, {});
  const chapterData = chapters.get(key);
  (chapterData[verse] ??= []).push([target, Number(votes) || 0]);
  books.add(book);
  total++;
}
if (books.size !== 66 || chapters.size < 1100 || total < 300000) throw Error("Incomplete dataset: " + books.size + " books, " + total + " references");
const dir = "public/cross-references";
await mkdir(dir, {recursive: true});
for (const [key, chapter] of chapters) {
  const result = Object.fromEntries(Object.entries(chapter).map(([verse, refs]) => [verse, [...new Set(refs.sort((a,b)=>b[1]-a[1]).map(r=>r[0]))]]));
  await writeFile(dir + "/" + key + ".json", JSON.stringify(result));
}
await writeFile(dir + "/source.json", JSON.stringify({source, attribution:"OpenBible.info (CC BY), primarily Treasury of Scripture Knowledge", header, books:books.size, chapters:chapters.size, references:total}));
console.log("Cross-references generated: " + books.size + " books, " + chapters.size + " chapters, " + total + " entries");
