"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatRupiah } from "@/lib/cost-estimation-api";
import {
  buildBudgetRecommendations,
  groupBudgetRecommendations,
  type BudgetStatus,
  type BudgetRecommendation,
  type BudgetRecommendationGroup,
  type CandidateCostResult,
} from "@/lib/budget-recommendations";

const sections = [
  { id: "within", title: "Sesuai Anggaran", style: "text-green-700" },
  { id: "over", title: "Melebihi Anggaran", style: "text-amber-700" },
  { id: "incomplete", title: "Belum Lengkap", style: "text-body" },
] as const;

function Money({ total, budget, status, style }: {
  total: number | null; budget: number; status: BudgetStatus; style: string;
}) {
  const completeTotal = status !== "incomplete" && total !== null ? total : null;
  return (
    <div className="min-w-0">
      <p className="text-lg font-extrabold tracking-tight text-ink">
        {completeTotal !== null ? formatRupiah(completeTotal) : "Belum lengkap"}
      </p>
      <p className={`mt-1 text-xs font-semibold ${style}`}>
        {completeTotal === null ? "Perlu konfirmasi" : status === "within"
          ? `Sisa ${formatRupiah(budget - completeTotal)}`
          : `Kurang ${formatRupiah(completeTotal - budget)}`}
      </p>
    </div>
  );
}

function RecommendationCard({ group, budget, onSelect, style }: {
  group: BudgetRecommendationGroup;
  budget: number;
  onSelect: (row: BudgetRecommendation) => void;
  style: string;
}) {
  const { primary, rows, minimum, maximum, status } = group;
  const multi = rows.length > 1;
  const differentPrices = minimum !== null && maximum !== null && minimum !== maximum;
  const partCount = new Set(rows.flatMap(row => row.option.part ? [row.option.part.id] : [])).size;
  const partNames = new Set(rows.flatMap(row => row.option.part ? [row.option.part.nama] : []));
  const sameWorkshop = rows.every(row => row.workshop.id === primary.workshop.id);
  return (
    <article className="shrink-0 rounded-xl border border-line bg-cream/40">
      <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(135px,auto)] sm:items-center lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)_minmax(125px,auto)_auto] lg:gap-4">
        <div className="min-w-0 space-y-1 sm:col-start-1 sm:row-start-1">
          <p className="break-words text-xs font-medium text-brand-dark">
            {primary.candidate.rank !== null ? `Peringkat ${primary.candidate.rank} · ` : ""}{primary.candidate.nama}
          </p>
          <h4 className="break-words text-sm font-bold text-ink sm:text-base">{primary.action.nama}</h4>
          <p className="break-words text-xs leading-relaxed text-body">{primary.workshop.cakupan ?? "Cakupan perlu dikonfirmasi"}</p>
        </div>

        <div className="min-w-0 text-sm leading-relaxed sm:col-start-1 sm:row-start-2 lg:col-start-2 lg:row-start-1">
          <p className="break-words font-semibold text-ink">
            {multi
              ? partCount > 1 ? `${partNames.size === 1 ? `${primary.option.part?.nama} · ` : ""}${partCount} pilihan suku cadang` : `${rows.length} pilihan layanan`
              : primary.option.part
                ? `${primary.option.part.nama} · ${primary.option.part.nomorPart ?? "Nomor part belum tersedia"}`
                : "Jasa sesuai cakupan tercatat"}
          </p>
          <p className="mt-1 break-words text-xs text-body">
            {sameWorkshop ? primary.workshop.nama : `Bengkel opsi terendah: ${primary.workshop.nama}`}
          </p>
        </div>

        <div className="min-w-0 sm:col-start-2 sm:row-start-1 sm:text-right lg:col-start-3 lg:row-start-1">
          <p className="text-xs text-body">
            {differentPrices ? "Mulai dari" : primary.option.part ? "Estimasi part + jasa" : "Estimasi jasa"}
          </p>
          <Money total={minimum} budget={budget} status={status} style={style} />
          {differentPrices && maximum !== null && <p className="mt-1 text-xs text-body">Hingga {formatRupiah(maximum)}</p>}
          {differentPrices && <p className="mt-1 text-xs text-body">Status untuk opsi terendah</p>}
        </div>

        <button type="button" onClick={() => onSelect(primary)}
          className="self-start justify-self-start whitespace-nowrap rounded-full border border-brand px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-peach sm:col-start-2 sm:row-start-2 sm:justify-self-end lg:col-start-4 lg:row-start-1 lg:self-center">
          Lihat rincian
        </button>
      </div>

      {multi && (
        <details className="border-t border-line px-4">
          <summary className="flex cursor-pointer list-none items-center gap-2 py-2.5 text-xs font-semibold text-brand-dark [&::-webkit-details-marker]:hidden">
            <ChevronDown size={14} /> Bandingkan semua {rows.length} pilihan
          </summary>
          <div className={`space-y-2 pb-3 ${rows.length > 5 ? "max-h-[400px] overflow-y-auto pr-2" : ""}`}>
            {rows.map(row => (
              <div key={JSON.stringify([row.workshop.id, row.option.id])}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-card p-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-ink">
                    {row.option.part ? `${row.option.part.nama} · ${row.option.part.nomorPart ?? "Nomor part belum tersedia"}` : row.option.nama}
                  </p>
                  <p className="mt-1 text-xs text-body">{row.workshop.nama} · {row.workshop.cakupan ?? "Cakupan perlu dikonfirmasi"}</p>
                  <p className="mt-1 text-xs text-body">{row.option.catatan}</p>
                </div>
                <Money total={row.option.total} budget={budget} status={status} style={style} />
                <button type="button" onClick={() => onSelect(row)}
                  className="rounded-full border border-brand px-3 py-2 text-xs font-semibold text-ink hover:bg-peach">
                  Pilih opsi
                </button>
              </div>
            ))}
          </div>
        </details>
      )}
      {!multi && primary.option.total === null && (
        <p className="px-4 pb-3 text-xs text-body">{primary.option.catatan}</p>
      )}
    </article>
  );
}

export default function BudgetRecommendations({ results, budget, onSelect, loading }: {
  results: CandidateCostResult[];
  budget: number;
  onSelect: (row: BudgetRecommendation) => void;
  loading: boolean;
}) {
  const [active, setActive] = useState<BudgetStatus>("within");
  const entries = buildBudgetRecommendations(results);
  const groups = groupBudgetRecommendations(entries, budget);
  const section = sections.find(item => item.id === active)!;
  const visible = groups.filter(group => group.status === active);
  const unavailable = results.filter(item => !item.data ||
    !entries.some(row => row.candidate.id === item.candidate.id));
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Rekomendasi Berdasarkan Anggaran</h2>
        <span className="rounded-full bg-sand px-4 py-2 text-sm font-semibold text-ink">{formatRupiah(budget)}</span>
      </div>
      <p className="mt-2 text-sm text-body">Bandingkan pilihan tindakan berdasarkan anggaran tanpa mengubah peringkat diagnosis.</p>
      {loading ? (
        <p role="status" className="mt-4 text-sm text-body">Memuat alternatif biaya kandidat...</p>
      ) : (
        <>
          <div role="group" aria-label="Kategori rekomendasi anggaran" className="mt-4 flex flex-wrap gap-2">
            {sections.map(tab => {
              const matched = groups.filter(group => group.status === tab.id);
              return (
                <button key={tab.id} type="button" aria-pressed={active === tab.id}
                  onClick={() => setActive(tab.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${active === tab.id ? "border-brand bg-peach text-ink" : "border-line bg-card text-body hover:border-brand"}`}>
                  {tab.title} ({matched.length})
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-body">
            <span>{visible.length} tindakan · {visible.reduce((sum, group) => sum + group.rows.length, 0)} opsi biaya</span>
            {visible.length > 5 && <span>Gulir untuk melihat semua tindakan</span>}
          </div>
          {visible.length ? (
            <div key={active} role={visible.length > 5 ? "region" : undefined}
              aria-label={visible.length > 5 ? section.title : undefined}
              tabIndex={visible.length > 5 ? 0 : undefined}
              className={`mt-3 flex flex-col gap-2.5 ${visible.length > 5 ? "max-h-[650px] overflow-y-auto overscroll-y-contain pr-2" : ""}`}>
              {visible.map(group => <RecommendationCard key={group.id} group={group} budget={budget} onSelect={onSelect} style={section.style} />)}
            </div>
          ) : <p className="mt-3 rounded-xl bg-cream p-4 text-sm text-body">Tidak ada opsi dalam kategori ini.</p>}
        </>
      )}
      {!loading && unavailable.length > 0 && (
        <div className="mt-4 rounded-xl bg-sand p-4">
          <p className="text-sm font-semibold text-ink">Kandidat tanpa opsi biaya yang tersedia</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-body">
            {unavailable.map(item => <li key={item.candidate.id}>{item.candidate.nama}: {item.error ?? "Belum ada tarif jasa yang dapat digunakan."}</li>)}
          </ul>
        </div>
      )}
      <p className="mt-4 text-xs leading-relaxed text-body">
        Harga part berdasarkan snapshot referensi dan tarif jasa simulasi, bukan penawaran resmi. Pemeriksaan atau pembersihan bukan pengganti otomatis tindakan penggantian. Setiap opsi part dihitung terpisah.
      </p>
    </section>
  );
}
