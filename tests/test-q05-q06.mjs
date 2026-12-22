// Run from project root: node tests/test-q05-q06.mjs (Node 22.13+)
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";

const source = readFileSync(new URL("../lib/insight-feature-data.ts", import.meta.url), "utf8");
const data = await import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(source)).toString("base64"));
const {selectInsightRows,parseComponentConnections,parseSymptomPatterns,formatInsightWeight,isConfirmedSymptom}=data;

const parts = {
  Aki: "Aki lemah atau rusak",
  Busi: "Busi lemah atau mati",
  Injektor: "Injektor kotor atau tersumbat",
  "Kampas ganda": "Kampas ganda habis",
  "Roller CVT": "Roller CVT aus atau berubah bentuk",
  "V-belt": "V-belt aus atau retak",
};
const models = [
  ["Honda BeAT eSP", Object.keys(parts)],
  ["Honda Scoopy eSP", Object.keys(parts).filter(p=>p!=="Busi")],
  ["Honda Vario 125", Object.keys(parts).filter(p=>p!=="Kampas ganda")],
];
const rows = models.flatMap(([model, list]) => list.map(p=>({
  tipeMotor:model, komponen:p, namaKerusakan:[parts[p]], nilaiCentrality:1
})));
const success = (id, rows) => ({success:true,queryId:id,data:[{id,title:id,rows}]});
assert.deepEqual(models.map(([m]) => parseComponentConnections(selectInsightRows(success("Q05",rows.filter(r=>r.tipeMotor===m)), "Q05")).length), [6,5,5]);
assert.equal(rows.length,16);
assert.ok(parseComponentConnections(rows).every(r=>r.nilaiCentrality===1));
const changed = parseComponentConnections([{...rows[0], nilaiCentrality:2, namaKerusakan:["A","B"]}, rows[1]]);
assert.equal(changed[0].nilaiCentrality,2);
assert.deepEqual(parseComponentConnections([]),[]);
assert.throws(()=>parseComponentConnections([{...rows[0],nilaiCentrality:"1"}]));
assert.throws(()=>selectInsightRows(success("Q06",[]),"Q05"));
assert.throws(()=>selectInsightRows({success:false,message:"API gagal"},"Q05"),/API gagal/);

// Q06 fixture for data handling only; not a claim about actual Neo4j results.
const pair = {
  kerusakan:"Kandidat contoh",
  gejalaPertama:"Gejala A", bobotCFGejalaPertama:0.8,
  gejalaKedua:"Gejala B", bobotCFGejalaKedua:0.6,
  rataRataCF:0.7,
};
const [parsed]=parseSymptomPatterns(selectInsightRows(success("Q06",[pair]),"Q06"));
assert.equal(parsed.rataRataCF,0.7);
assert.equal(formatInsightWeight(parsed.rataRataCF),"0,70");
assert.equal(formatInsightWeight(0),"0,00");
assert.equal(formatInsightWeight(null),"Belum tersedia");
assert.equal(parseSymptomPatterns([{...pair,rataRataCF:null}])[0].rataRataCF,null);
assert.deepEqual(parseSymptomPatterns([]),[]);
assert.throws(()=>parseSymptomPatterns([{...pair,bobotCFGejalaKedua:"0.6"}]));
assert.equal(isConfirmedSymptom("Gejala A",[{nama:" gejala  a "}]),true);
assert.equal(isConfirmedSymptom("Gejala B",[{nama:"Gejala A"}]),false);

console.log("PASS Q05/Q06: 16 baris referensi Q05, data kosong, bobot, kasus API error, dan gejala terkonfirmasi.");
