'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { runInsight } from '@/lib/insights-api';
import type { InsightId, InsightSection } from '@/types/insights';
import { Q01_FAILURE_RISK, Q01_FAILURE_RISK_GRAPH } from '@/lib/insights/q01-failure-risk';
import { Q02_REPAIR_BUDGET, Q02_REPAIR_BUDGET_GRAPH } from '@/lib/insights/q02-repair-budget';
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
const demoHistory = ["14250", "8000", "0", "16000", "11700", "16050"];
const maintenanceItems = [
  "Oli mesin",
  "Pemeriksaan V-belt",
  "Penggantian V-belt",
  "Kampas rem depan",
  "Roller CVT",
  "Filter udara",
];
const field = "mt-1.5 min-h-11 w-full rounded-lg border border-control bg-card px-3 py-2 text-sm text-ink";
const label = "block text-sm font-semibold text-ink";

export default function Insights() {
  const [selected, setSelected] = useState<InsightId>("Q01");
  const [motor, setMotor] = useState("M01");
  const [fault, setFault] = useState("K01");
  const [showGraph, setShowGraph] = useState(false);
  const [symptoms, setSymptoms] = useState("G05, G10");
  const [budget, setBudget] = useState("250000");
  const [city, setCity] = useState("Surabaya");
  const [limit, setLimit] = useState("8");
  const [odometer, setOdometer] = useState("18500");
  const [history, setHistory] = useState(demoHistory);
  const [confirmed, setConfirmed] = useState<boolean[]>(Array(6).fill(false));
  const [sections, setSections] = useState<InsightSection[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  const query = queries.find(([id]) => id === selected)!;
  const [, , title, question, cypher, interpretation] = query;
  const graphCypher = selected === "Q01" ? Q01_FAILURE_RISK_GRAPH :
    selected === "Q02" ? Q02_REPAIR_BUDGET_GRAPH : null;
  const needsMotor = ["Q02", "Q03", "Q05", "Q07", "Q08"].includes(selected);
  const needsSymptoms = ["Q02", "Q03", "Q07"].includes(selected);
  const scheduleIds = maintenanceItems.map((_, index) => `JP-${motor}-0${index + 1}`);

  useEffect(() => {
    if (sections) resultHeading.current?.focus();
  }, [sections]);

  function selectQuery(id: InsightId) {
    setSelected(id);
    setMotor("M01");
    setFault(id === "Q06" ? "" : "K01");
    setShowGraph(false);
    setSections(null);
    setError("");
  }

  function changeMotor(value: string) {
    setMotor(value);
    setHistory(Array(6).fill(""));
    setConfirmed(Array(6).fill(false));
  }

  function loadDemo() {
    setMotor("M01");
    setOdometer("18500");
    setHistory(demoHistory);
    setConfirmed(Array(6).fill(true));
  }

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    setSections(null);

    try {
      const params: Record<string, unknown> = {};
      if (needsMotor) params.motorId = motor || null;
      if (selected === "Q01" || selected === "Q06") params.faultId = fault.trim() || null;
      if (graphCypher && showGraph) params.view = "graph";
      if (needsSymptoms) params.symptomIds = symptoms.toUpperCase().split(/[\s,]+/).filter(Boolean);
      if (selected === "Q02") params.budget = Number(budget);
      if (selected === "Q03") params.city = city;
      if (selected === "Q04") params.limit = Number(limit);
      if (selected === "Q08") {
        params.odometer = Number(odometer);
        params.history = history.flatMap((value, index) => value.trim() === "" ? [] : [
          { jadwalId: scheduleIds[index], km: Number(value) },
        ]);
        params.confirmedScheduleIds = scheduleIds.filter((_, index) => confirmed[index]);
      }

      const result = await runInsight({ queryId: selected, params });
      if (!result.success) throw new Error(result.message);
      setSections(result.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menjalankan kueri.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 px-5 py-8 md:px-8 lg:py-12">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">Knowledge Graph Insights</h1>
        <p className="mt-3 text-base leading-relaxed text-body">
          Jalankan kueri Neo4j MotorCare dengan parameter pilihanmu.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
        <div className="lg:hidden">
          <label htmlFor="insight-query" className={label}>Pilih kueri</label>
          <select id="insight-query" className={field} value={selected} disabled={busy}
            onChange={(event) => selectQuery(event.target.value as InsightId)}>
            {queries.map(([id, , name]) => <option key={id} value={id}>{id} — {name}</option>)}
          </select>
        </div>
        <nav aria-label="Daftar kueri" className="hidden min-w-0 rounded-xl border border-line bg-card lg:block">
          <h2 className="border-b border-line px-4 py-3 text-sm font-bold text-ink">Kueri tersedia</h2>
          <ul className="grid gap-1 p-2 sm:grid-cols-2 lg:grid-cols-1">
            {queries.map(([id, , name]) => (
              <li key={id}>
                <button
                  type="button"
                  disabled={busy}
                  aria-pressed={selected === id}
                  onClick={() => selectQuery(id)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:opacity-70 ${
                    selected === id ? "bg-peach font-semibold text-brand-dark" : "text-body hover:bg-sand"
                  }`}
                >
                  <span className="font-mono text-xs">{id}</span>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          <form onSubmit={run} className="overflow-hidden rounded-xl border border-line bg-card">
            <header className="border-b border-line px-5 py-5 sm:px-6">
              <h2 className="text-xl font-bold text-ink sm:text-2xl">{selected} — {title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-body">{question}</p>
            </header>

            <fieldset disabled={busy} className="grid min-w-0 gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
              {needsMotor && (
                <label className={label}>Model motor
                  <select className={field} value={motor} onChange={(event) => changeMotor(event.target.value)}>
                    {selected === "Q05" && <option value="">Semua model</option>}
                    <option value="M01">M01 — BeAT eSP</option>
                    <option value="M02">M02 — Scoopy eSP</option>
                    <option value="M03">M03 — Vario 125</option>
                  </select>
                </label>
              )}
              {(selected === "Q01" || selected === "Q06") && (
                <label className={label}>ID kerusakan
                  <input className={field} value={fault} required={selected === "Q01"}
                    onChange={(event) => setFault(event.target.value.toUpperCase())} placeholder="K01–K23" />
                  {selected === "Q06" && <span className="mt-1 block text-xs font-normal text-body">Kosongkan untuk semua kerusakan.</span>}
                </label>
              )}
              {needsSymptoms && (
                <label className={label}>ID gejala
                  <input className={field} value={symptoms} required onChange={(event) => setSymptoms(event.target.value)} />
                  <span className="mt-1 block text-xs font-normal text-body">Pisahkan ID dengan koma.</span>
                </label>
              )}
              {selected === "Q02" && (
                <label className={label}>Anggaran (Rp)
                  <input className={field} type="number" required min="0" max="1000000000" value={budget} onChange={(event) => setBudget(event.target.value)} />
                </label>
              )}
              {graphCypher && (
                <label className={label}>Versi kueri
                  <select className={field} value={showGraph ? "graph" : "table"} onChange={(event) => {
                    setShowGraph(event.target.value === "graph");
                    setSections(null);
                    setError("");
                  }}>
                    <option value="table">{selected}.1 — {selected === "Q01" ? "Tabel jalur kerusakan" : "Tabel alternatif perbaikan"}</option>
                    <option value="graph">{selected}.2 — Graf vRelationship</option>
                  </select>
                </label>
              )}
              {selected === "Q03" && (
                <label className={label}>Kota
                  <input className={field} required maxLength={100} value={city} onChange={(event) => setCity(event.target.value)} />
                </label>
              )}
              {selected === "Q04" && (
                <label className={label}>Jumlah hasil
                  <input className={field} type="number" required min="1" max="100" value={limit} onChange={(event) => setLimit(event.target.value)} />
                </label>
              )}
              {selected === "Q08" && (
                <>
                  <label className={label}>Odometer (km)
                    <input className={field} type="number" required min="0" max="10000000" value={odometer} onChange={(event) => setOdometer(event.target.value)} />
                  </label>
                  <section className="space-y-3 border-t border-line pt-4 sm:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-bold text-ink">Riwayat servis</h3>
                      <Button variant="outline" onClick={loadDemo}>Muat skenario simulasi M01</Button>
                    </div>
                    <p className="text-sm text-body">Kosongkan kilometer jika belum ada riwayat. Centang jadwal yang sudah dikonfirmasi.</p>
                    <ul className="divide-y divide-line">
                      {maintenanceItems.map((name, index) => (
                        <li key={name} className="grid items-center gap-2 py-3 sm:grid-cols-[1fr_7rem_9rem] sm:gap-3">
                          <span className="text-sm font-semibold text-ink">{name}</span>
                          <input aria-label={`KM ${name}`} placeholder="KM terakhir" className={`${field} mt-0`} type="number" min="0" max={odometer || undefined}
                            value={history[index]} onChange={(event) => setHistory((values) => values.map((value, i) => i === index ? event.target.value : value))} />
                          <label className="flex min-h-10 items-center gap-2 text-sm text-body">
                            <input type="checkbox" className="size-4 accent-brand" checked={confirmed[index]}
                              onChange={(event) => setConfirmed((values) => values.map((value, i) => i === index ? event.target.checked : value))} />
                            Konfirmasi jadwal
                          </label>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}
            </fieldset>

            <div className="border-t border-line bg-sand px-5 py-4 sm:px-6">
              <Button type="submit" disabled={busy}>
                {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                {busy ? "Menjalankan kueri…" : "Jalankan kueri"}
              </Button>
              {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
            </div>
          </form>

          <details className="rounded-lg border border-line bg-card px-4 py-3">
            <summary className="cursor-pointer rounded-sm text-sm font-semibold text-brand-dark">Lihat kode Cypher</summary>
            <pre className="mt-3 overflow-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-white">{showGraph ? (graphCypher ?? cypher) : cypher}</pre>
          </details>

          {sections && (
            <section aria-labelledby="insight-results-heading" className="space-y-4">
              <h2 id="insight-results-heading" ref={resultHeading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-ink">
                Hasil Analisis — {selected}
              </h2>
              <InsightResults sections={sections} />
              <aside className="rounded-lg border border-line bg-sand p-4">
                <h3 className="text-sm font-semibold text-ink">Catatan Interpretasi</h3>
                <p className="mt-1 text-sm leading-relaxed text-body">{interpretation}</p>
              </aside>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
