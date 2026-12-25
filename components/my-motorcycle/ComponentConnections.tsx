"use client";

import Link from "next/link";
import { Network, LoaderCircle, ChevronRight, RefreshCw } from "lucide-react";
import { useFeatureInsight } from "@/lib/use-feature-insight";

interface Props {
  motorId: string;
  modelName: string;
  showDiagnosisLink?: boolean;
}

export default function ComponentConnections({ motorId, modelName, showDiagnosisLink = true }: Props) {
  const { rows, loading, error, retry } = useFeatureInsight("Q05", motorId);
  const sameDegree = rows.length > 1 && rows.every(row => row.nilaiCentrality === rows[0].nilaiCentrality);
  return (
    <section className="space-y-3" aria-label="Peta kerusakan komponen">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-ink sm:text-2xl">Peta Kerusakan Komponen</h2>
          <p className="mt-1 text-sm text-body">Keterkaitan komponen dan jenis kerusakan pada {rows[0]?.tipeMotor ?? modelName}.</p>
        </div>
        {!loading && !error && (
          <span className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-body">
            {rows.length} komponen tercatat
          </span>
        )}
      </div>
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5">
        {loading ? (
          <p role="status" className="flex items-center gap-2 py-5 text-sm text-body"><LoaderCircle size={18} className="animate-spin text-brand" /> Memuat keterkaitan komponen...</p>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button type="button" onClick={retry} className="mt-3 inline-flex items-center gap-2 font-semibold"><RefreshCw size={15} /> Coba Lagi</button>
          </div>
        ) : rows.length === 0 ? (
          <p className="rounded-xl bg-cream p-4 text-sm text-body">Belum ada keterkaitan kerusakan yang tercatat untuk model ini.</p>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,2fr)_8rem] gap-3 rounded-lg bg-sand px-3 py-2 text-xs font-semibold text-ink sm:grid">
              <span>Komponen</span>
              <span>Kerusakan terkait</span>
              <span className="text-right">Jumlah terkait</span>
            </div>
            <ul className="max-h-[420px] divide-y divide-line overflow-y-auto overscroll-contain" aria-label="Daftar keterkaitan komponen">
              {rows.map((row, index) => (
                <li key={`${row.tipeMotor}:${row.komponen}:${index}`} className="grid gap-2 px-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_8rem] sm:items-start sm:gap-3 sm:px-3">
                  <div className="flex items-center gap-2 font-semibold text-ink">
                    <span className="rounded-lg bg-peach p-2 text-brand-dark"><Network size={16} /></span>
                    {row.komponen}
                  </div>
                  <div className="space-y-1 break-words text-sm text-body">
                    {row.namaKerusakan.length > 0 ? row.namaKerusakan.map((fault, i) => <p key={`${fault}:${i}`}>{fault}</p>) : <p>Belum tersedia</p>}
                  </div>
                  <span className="justify-self-start rounded-full bg-sand px-3 py-1 text-xs font-semibold text-ink sm:justify-self-end">
                    {row.nilaiCentrality} kerusakan
                  </span>
                </li>
              ))}
            </ul>
            {sameDegree && <p className="mt-3 text-xs text-body">Semua komponen dalam hasil ini memiliki jumlah keterkaitan yang sama.</p>}
          </>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="max-w-xl text-xs leading-relaxed text-body">Jumlah keterkaitan berasal dari Knowledge Graph, bukan peluang kerusakan, tingkat keausan, atau prioritas servis.</p>
          {showDiagnosisLink && (
            <Link href={`/diagnosis?motor=${encodeURIComponent(motorId)}`} className="inline-flex items-center gap-1 rounded-full border border-brand px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-peach">
              Mulai Diagnosis <ChevronRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
