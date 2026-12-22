import fs from "node:fs";
import assert from "node:assert/strict";
import {stripTypeScriptTypes} from "node:module";
const load = async path => import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(fs.readFileSync(new URL(path,import.meta.url),"utf8"))).toString("base64"));
const {readQ07,reconcileRanking,getNextFollowUp,prioritizeNextQuestion}=await load("../lib/adaptive-diagnosis.ts");
const {buildMaintenancePriorityRequest,readPriorityPrices,sortMaintenancePriority,formatPartRange}=await load("../lib/maintenance-priority.ts");

const success=(queryId,sections)=>({success:true,queryId,data:sections});
const fixture=success("Q07",[
 {id:"Q07A",rows:[{idKerusakan:"K02",skorKecocokan:1.7},{idKerusakan:"K01",skorKecocokan:0.6}]},
 {id:"Q07B",rows:["G07","G18","G15","G19"].map(id=>({idGejala:id,gejalaPembeda:id,kandidatTerkait:1,kandidatTidakTerkait:1}))}
]);
const q7=readQ07(fixture);
const base=[{id:"K01",skor:0.6,gejalaCocok:[{id:"G05",bobot:0.6}]},{id:"K02",skor:1.7000000000000002,gejalaCocok:[{id:"G05",bobot:0.8},{id:"G10",bobot:0.9}]}];
const ranked=reconcileRanking(base,q7.ranking);
assert.deepEqual(ranked.map(r=>r.id),["K02","K01"]);
assert.equal(ranked[0].skor,1.7);
assert.equal(ranked[0].gejalaCocok.length,2);
assert.throws(()=>reconcileRanking(base,[{idKerusakan:"K02",skorKecocokan:5},{idKerusakan:"K01",skorKecocokan:0.6}]));
assert.throws(()=>readQ07(success("Q07",[{id:"Q07A",rows:[]}])));
const questions=["G05","G10","G11","G18","G15","G19"].map(id=>({id}));
// G07 absent from enabled questions; do not re-ask answered G18.
const s=getNextFollowUp(questions,1,{G05:"ya",G10:"ya",G18:"tidak_yakin"},q7.followUps);
assert.equal(s.idGejala,"G15");
assert.deepEqual(prioritizeNextQuestion(questions,1,s.idGejala),["G05","G10","G15","G11","G18","G19"]);
assert.equal(getNextFollowUp(questions,5,{},q7.followUps),null);
assert.equal(getNextFollowUp(questions,0,{G18:"tidak",G15:"tidak_yakin",G19:"ya"},q7.followUps),null);
assert.deepEqual(prioritizeNextQuestion(questions,3,"G05"),questions.map(q=>q.id));
assert.equal(new Set(prioritizeNextQuestion(questions,1,"G19")).size,questions.length);

const profile={id:"profile1",motorId:"M01",odometer:18500,nomorPolisi:"private"};
const result=(id,component,jenisPerawatan,progress,remainingKm,confirmed=true)=>({schedule:{id,komponen:{id:component},jenisPerawatan},progress,remainingKm,confirmed});
const results=[
 result("JP-M01-01","C26","penggantian",106.25,-250),
 result("JP-M01-02","C01","pemeriksaan",131.25,-2500),
 result("JP-M01-03","C01","penggantian",null,null,false),
 result("JP-M01-05","C02","pemeriksaan",85,1200),
];
const h=(komponenId,jenisPerawatan,odometer,profileId="profile1")=>({komponenId,jenisPerawatan,odometer,profileId});
const history=[h("C26","penggantian",14250),h("C01","pemeriksaan",8000),h("C01","penggantian",1000),h("C02","penggantian",11700),h("C02","pemeriksaan",20000),h("C02","pemeriksaan",18000,"different")];
const request=buildMaintenancePriorityRequest(profile,results,history);
assert.deepEqual(request,{
 motorId:"M01",odometer:18500,
 history:[{jadwalId:"JP-M01-01",km:14250},{jadwalId:"JP-M01-02",km:8000},{jadwalId:"JP-M01-03",km:1000},{jadwalId:"JP-M01-05",km:11700}],
 confirmedScheduleIds:["JP-M01-01","JP-M01-02","JP-M01-05"]
});
assert.equal("nomorPolisi" in request,false);
assert.equal(buildMaintenancePriorityRequest(profile,results,[]).history.length,0);
assert.deepEqual(sortMaintenancePriority(results).map(r=>r.schedule.id),["JP-M01-02","JP-M01-01","JP-M01-05","JP-M01-03"]);
const q8=readPriorityPrices(success("Q08",[{id:"Q08",rows:[
 {idJadwal:"JP-M01-01",alternatifPart:[],estimasiMinimum:null,estimasiMaksimum:null},
 {idJadwal:"JP-M01-02",alternatifPart:[{namaPart:"V-belt",nomorPart:"23100K44V01",hargaSatuan:129500,jumlah:1,subtotal:129500}],estimasiMinimum:129500,estimasiMaksimum:129500},
 {idJadwal:"JP-M01-05",alternatifPart:["A","B","C"].map(n=>({namaPart:"Roller",nomorPart:n,hargaSatuan:62000,jumlah:1,subtotal:62000})),estimasiMinimum:62000,estimasiMaksimum:62000}
]}]));
assert.equal(formatPartRange(q8[0]),"Belum tersedia");
assert.equal(formatPartRange(q8[1]),"Rp 129.500");
assert.equal(formatPartRange(q8[2]),"Rp 62.000");
assert.equal(formatPartRange(undefined),"Belum tersedia");
assert.equal(q8[2].alternatifPart.length,3);
assert.equal(formatPartRange({...q8[2],estimasiMinimum:50000,estimasiMaksimum:62000}),"Rp 50.000–Rp 62.000");
assert.throws(()=>readPriorityPrices({success:false,message:"Gagal"}),/Gagal/);
console.log("PASS Q07/Q08: ranking, prioritas pertanyaan, riwayat, konfirmasi, urutan servis, part alternatif, dan data kosong.");
