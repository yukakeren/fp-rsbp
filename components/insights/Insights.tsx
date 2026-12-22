'use client';
import { useState } from 'react';
import { runInsight } from '@/lib/insights-api';
import type { InsightId, InsightSection } from '@/types/insights';
import { Q01_FAILURE_RISK } from '@/lib/insights/q01-failure-risk';
import { Q02_REPAIR_BUDGET } from '@/lib/insights/q02-repair-budget';
import { Q03_CHEAPEST_WORKSHOP } from '@/lib/insights/q03-cheapest-workshop';
import { Q04_PARTS_PRIORITY } from '@/lib/insights/q04-parts-priority';
import { Q05_DEGREE_CENTRALITY } from '@/lib/insights/q05-degree-centrality';
import { Q06_SYMPTOM_PATTERN } from '@/lib/insights/q06-symptom-pattern';
import { Q07_DIAGNOSIS,Q07_FOLLOW_UP } from '@/lib/insights/q07-diagnosis';
import { Q08_MAINTENANCE_PRIORITY } from '@/lib/insights/q08-maintenance-priority';
import InsightResults from "./InsightResults";
const queries = [
 ['Q01','Ata','Failure Risk','Apa potensi dampak lanjutan dari kerusakan tertentu?',Q01_FAILURE_RISK,'Jalur bersyarat, bukan kepastian atau probabilitas.'],
 ['Q02','Ata','Repair Budget','Alternatif perbaikan apa yang sesuai anggaran berdasarkan gejala?',Q02_REPAIR_BUDGET,'Tarif jasa sintetis; harga bukan penawaran aktual.'],
 ['Q03','Nugi','Cheapest Workshop','Bengkel mana yang memiliki estimasi biaya terendah untuk kandidat kerusakan teratas?',Q03_CHEAPEST_WORKSHOP,'Estimasi simulasi, bukan tarif resmi bengkel.'],
 ['Q04','Nugi','Parts Priority','Part mana yang diprioritaskan berdasarkan cakupan model dan gejala?',Q04_PARTS_PRIORITY,'Indikator cakupan graph, bukan frekuensi penjualan atau kerusakan aktual.'],
 ['Q05','Ara','Degree Centrality','Komponen mana yang paling banyak terhubung dengan kerusakan pada tiap model?',Q05_DEGREE_CENTRALITY,'Degree dihitung pada hubungan kerusakan–komponen per model.'],
 ['Q06','Ara','Symptom Pattern','Pasangan gejala mana yang memiliki rata-rata bobot tertinggi untuk tiap kerusakan?',Q06_SYMPTOM_PATTERN,'Rata-rata bobot bukan probabilitas atau bukti kejadian bersama.'],
 ['Q07','Fira','Diagnosis & Follow-up','Berdasarkan gejala yang dipilih, kerusakan yang paling mungkin dan gejala apa yang perlu ditanyakan berikutnya?',Q07_DIAGNOSIS+'\n\n// Q07B\n'+Q07_FOLLOW_UP,'Skor kecocokan bukan probabilitas; hubungan yang tidak tercatat bukan bukti ketiadaan gejala.'],
 ['Q08','Fira','Maintenance Priority','Komponen mana yang paling perlu dirawat atau diganti lebih dulu, beserta tindakan dan estimasi biaya part-nya?',Q08_MAINTENANCE_PRIORITY,'Interval kilometer reguler saja. KM 0 pada contoh adalah baseline simulasi. Harga alternatif tidak dijumlahkan; biaya jasa tidak termasuk.']
] as const;
const defaults=[14250,8000,0,16000,11700,16050];
const field='w-full rounded-xl border border-[#e8d5c3] bg-white p-3 text-sm';

export default function Insights(){
 const [selected,setSelected]=useState<InsightId>('Q01'); const [motor,setMotor]=useState('M01'); const [fault,setFault]=useState('K01'); const [symptoms,setSymptoms]=useState('G05, G10'); const [budget,setBudget]=useState('250000'); const [city,setCity]=useState('Surabaya'); const [limit,setLimit]=useState('8'); const [odo,setOdo]=useState('18500'); const [history,setHistory]=useState(defaults.map(String)); const [confirmed,setConfirmed]=useState<boolean[]>(Array(6).fill(false)); const [rows,setRows]=useState<InsightSection[]>([]); const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const [ran,setRan]=useState(false);
 const q=queries.find(x=>x[0]===selected)!; const motorNeeded=['Q02','Q03','Q05','Q07','Q08'].includes(selected); const symptomNeeded=['Q02','Q03','Q07'].includes(selected);
 async function run(){setBusy(true);setError('');setRows([]);setRan(false);try{const params:Record<string,unknown>={}; if(motorNeeded)params.motorId=motor||null; if(selected==='Q01'||selected==='Q06')params.faultId=fault.trim()||null; if(symptomNeeded)params.symptomIds=symptoms.toUpperCase().split(/[\s,]+/).filter(Boolean); if(selected==='Q02')params.budget=Number(budget); if(selected==='Q03')params.city=city; if(selected==='Q04')params.limit=Number(limit); if(selected==='Q08'){params.odometer=Number(odo); const ids=history.map((_,i)=>`JP-${motor}-0${i+1}`); params.history=history.flatMap((v,i)=>v.trim()===''?[]:[{jadwalId:ids[i],km:Number(v)}]);params.confirmedScheduleIds=ids.filter((_,i)=>confirmed[i]);} const result=await runInsight({queryId:selected,params});if(!result.success)throw new Error(result.message);setRows(result.data);setRan(true);}catch(e){setError(e instanceof Error?e.message:'Gagal menjalankan kueri');}finally{setBusy(false);}}
 return <main className="min-h-screen bg-[#FBF3E6] text-[#2D2A26] px-4 py-10"><div className="mx-auto max-w-7xl space-y-8"><header className="rounded-3xl bg-[#FDE3C8] p-8"><p className="text-sm font-bold tracking-widest text-[#8C4B2E]">KNOWLEDGE GRAPH ANALYTICS</p><h1 className="mt-3 text-4xl font-bold">Explore Knowledge, Discover Insights.</h1><p className="mt-3 text-[#8C4B2E]">8 vital queries · 4 anggota · Neo4j</p></header><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{queries.map(x=><button disabled={busy} key={x[0]} onClick={()=>{setSelected(x[0]);setMotor('M01');setFault(x[0]==='Q06'?'':'K01');setRows([]);setRan(false);setError('');}} className={`rounded-2xl border p-4 text-left ${selected===x[0]?'border-[#F47B20] bg-[#FFF0E0]':'border-[#e8d5c3] bg-white'}`}><p className="text-xs font-bold text-[#8C4B2E]">{x[0]} · {x[1]}</p><p className="mt-2 font-bold">{x[2]}</p></button>)}</div><section className="rounded-3xl bg-white p-6 space-y-4"><h2 className="text-2xl font-bold">{q[0]} — {q[2]}</h2><p>{q[3]}</p><p className="text-sm text-stone-600">{q[5]}</p><fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">{motorNeeded&&<label>Model motor<select className={field} value={motor} onChange={e=>{setMotor(e.target.value);setHistory(Array(6).fill(''));setConfirmed(Array(6).fill(false));}}>{selected==='Q05'&&<option value="">Semua model</option>}<option value="M01">M01 — BeAT eSP</option><option value="M02">M02 — Scoopy eSP</option><option value="M03">M03 — Vario 125</option></select></label>}{(selected==='Q01'||selected==='Q06')&&<label>ID kerusakan (K01–K23)<input className={field} value={fault} onChange={e=>setFault(e.target.value.toUpperCase())} placeholder="Kosong = semua (Q06)"/></label>}{symptomNeeded&&<label>ID gejala (pisahkan koma)<input className={field} value={symptoms} onChange={e=>setSymptoms(e.target.value)}/></label>}{selected==='Q02'&&<label>Anggaran (Rp)<input className={field} type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)}/></label>}{selected==='Q03'&&<label>Kota<input className={field} value={city} onChange={e=>setCity(e.target.value)}/></label>}{selected==='Q04'&&<label>Jumlah hasil<input className={field} type="number" min="1" max="100" value={limit} onChange={e=>setLimit(e.target.value)}/></label>}{selected==='Q08'&&<div className="sm:col-span-2 space-y-3"><label>Odometer (km)<input className={field} type="number" min="0" value={odo} onChange={e=>setOdo(e.target.value)}/></label><button type="button" className="rounded-lg border p-2" onClick={()=>{setMotor('M01');setOdo('18500');setHistory(defaults.map(String));setConfirmed(Array(6).fill(true));}}>Muat skenario simulasi M01 (jadwal dikonfirmasi untuk demo)</button><p className="text-sm">Isi KM servis terakhir dan centang hanya jadwal yang sudah dikonfirmasi. Kosong berarti belum ada riwayat.</p>{['Oli mesin','Pemeriksaan V-belt','Penggantian V-belt','Kampas rem depan','Roller CVT','Filter udara'].map((name,i)=><div key={name} className="grid gap-2 sm:grid-cols-3 items-center"><span>{name} · JP-{motor}-0{i+1}</span><input aria-label={`KM ${name}`} className={field} type="number" min="0" value={history[i]} onChange={e=>setHistory(old=>old.map((v,j)=>j===i?e.target.value:v))}/><label><input type="checkbox" checked={confirmed[i]} onChange={e=>setConfirmed(old=>old.map((v,j)=>j===i?e.target.checked:v))}/> Konfirmasi jadwal</label></div>)}</div>}</fieldset><button disabled={busy} onClick={run} className="rounded-xl bg-[#F47B20] px-6 py-3 font-bold text-white disabled:opacity-50">{busy?'Menjalankan…':'Run Query'}</button><details><summary className="cursor-pointer font-semibold">Lihat kode Cypher</summary><pre className="mt-3 overflow-auto rounded-xl bg-stone-900 p-4 text-xs text-white">{q[4]}</pre></details>{error&&<p role="alert" className="text-red-700">{error}</p>}</section>{ran && (
  <section className="space-y-5">
    <div>
      <p className="text-sm font-semibold text-[#8C4B2E]">
        QUERY RESULTS
      </p>

      <h2 className="mt-1 text-2xl font-bold">
        Hasil Analisis — {q[0]}
      </h2>

      <p className="mt-2 text-sm text-stone-600">
        {q[3]}
      </p>
    </div>

    <InsightResults sections={rows} />

    <div className="rounded-xl border border-[#e8d5c3] bg-[#FFF0E0] p-4">
      <p className="text-sm font-semibold text-[#8C4B2E]">
        Catatan Interpretasi
      </p>

      <p className="mt-1 text-sm text-stone-600">
        {q[5]}
      </p>
    </div>
  </section>
)}</div></main>;
}