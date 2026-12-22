"use client";

import { useState } from "react";
import { Activity, LoaderCircle, RefreshCw } from "lucide-react";
import type { KandidatKerusakan } from "@/types/diagnosis";
import { formatInsightWeight, isConfirmedSymptom } from "@/lib/insight-feature-data";
import { useFeatureInsight } from "@/lib/use-feature-insight";

function SymptomTile({ name, weight, matched }: { name: string; weight: number | null; matched: boolean }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-cream p-3">
      <p className="break-words font-semibold text-ink">{name}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-ink">Bobot {formatInsightWeight(weight)}</span>
        {matched && <span className="rounded-full bg-leaf/10 px-2.5 py-1 text-xs font-semibold text-leaf">Terkonfirmasi pada hasil diagnosis</span>}
      </div>
    </div>
  );
}

export default function SymptomPatternCard({ candidates }: { candidates: KandidatKerusakan[] }) {
  const [selection, setSelection] = useState("");
  const candidate = candidates.find(item => item.id === selection) ?? candidates[0];
  const { rows, loading, error, retry } = useFeatureInsight("Q06", candidate?.id ?? "");
  if (!candidate) return null;
  return (
    <section className="space-y-4 rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5" aria-label="Pola gejala terkait">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-peach p-2 text-brand-dark"><Activity size={19} /></span>
            <h2 className="text-xl font-bold text-ink">Pola Gejala Terkait</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-body">Pasangan gejala dengan rata-rata bobot hubungan tertinggi yang tercatat untuk kandidat ini.</p>
        </div>
        <label className="w-full min-w-0 text-xs font-semibold text-body sm:w-72">
          Kandidat kerusakan
          <select value={candidate.id} onChange={event => setSelection(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-cream p-2.5 text-sm text-ink outline-none focus:border-brand">
            {candidates.map(item => <option key={item.id} value={item.id}>{item.nama}</option>)}
          </select>
        </label>
      </div>
      {loading ? (
        <p role="status" className="flex items-center gap-2 py-5 text-sm text-body"><LoaderCircle size={18} className="animate-spin text-brand" /> Memuat pola gejala...</p>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={retry} className="mt-3 inline-flex items-center gap-2 font-semibold"><RefreshCw size={15} /> Coba Lagi</button>
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-xl bg-cream p-4 text-sm text-body">Belum ada pasangan gejala yang tercatat untuk kandidat ini.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((pair, index) => (
            <div key={`${pair.kerusakan}:${index}`} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-stretch">
                <SymptomTile name={pair.gejalaPertama} weight={pair.bobotCFGejalaPertama} matched={isConfirmedSymptom(pair.gejalaPertama, candidate.gejalaCocok)} />
                <SymptomTile name={pair.gejalaKedua} weight={pair.bobotCFGejalaKedua} matched={isConfirmedSymptom(pair.gejalaKedua, candidate.gejalaCocok)} />
                <div className="flex min-w-[7rem] flex-col justify-center gap-1 rounded-xl border border-line bg-sand p-3">
                  <p className="text-xs text-body">Rata-rata bobot</p>
                  <p className="text-xl font-bold text-ink">{formatInsightWeight(pair.rataRataCF)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="border-t border-line pt-3 text-xs leading-relaxed text-body">Pola ini merupakan keterkaitan dalam Knowledge Graph, bukan bukti bahwa dua gejala selalu muncul bersamaan atau probabilitas kerusakan. Informasi ini tidak mengubah peringkat diagnosis.</p>
    </section>
  );
}
