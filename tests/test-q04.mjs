import assert from "node:assert/strict";
import { parsePriorityRows, rankPriority, filterPriority, formatPartPrice } from "../lib/parts-priority.ts";
const rows = parsePriorityRows([
  {sukuCadang:"V-belt",nomorPart:"P1",kerusakan:"A",jumlahModel:3,jumlahGejala:4,bobotMaks:0.8,harga:129500},
  {sukuCadang:"V-belt",nomorPart:"P1",kerusakan:"B",jumlahModel:3,jumlahGejala:4,bobotMaks:0.8,harga:129500},
  {sukuCadang:"Roller",nomorPart:"P2",kerusakan:"C",jumlahModel:2,jumlahGejala:5,bobotMaks:0.9,harga:null},
  {sukuCadang:"Aki",nomorPart:"P3",kerusakan:"D",jumlahModel:1,jumlahGejala:0,bobotMaks:null,harga:0},
]);
const ranked = rankPriority(rows);
assert.deepEqual(ranked.map(r=>r.rank), [1,1,3,4]);
assert.deepEqual(ranked.map(r=>r.kerusakan), ["A","B","C","D"]);
assert.equal(new Set(ranked.map(r=>r.nomorPart)).size,3);
assert.equal(filterPriority(ranked," roller ")[0].rank,3);
assert.equal(filterPriority(ranked,"P1").length,2);
assert.equal(filterPriority(ranked,"absent").length,0);
assert.equal(formatPartPrice(null),"Belum tersedia");
assert.match(formatPartPrice(0),/0/);
assert.deepEqual(rankPriority([]),[]);
assert.throws(()=>parsePriorityRows([{...rows[0],jumlahModel:-1}]));
assert.throws(()=>parsePriorityRows([{...rows[0],harga:undefined}]));
console.log("PASS Q04: hasil asli, ranking seri, part berulang, pencarian, harga kosong, dan validasi.");
