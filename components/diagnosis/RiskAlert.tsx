"use client";

import { TriangleAlert, ArrowDown, LoaderCircle, GitBranch, ExternalLink, ChevronDown, Network, Info, AlertCircle } from "lucide-react";
import type { KerusakanDetail, KandidatKerusakan } from "@/types/diagnosis";
import { calculateMatchPercentage } from "@/lib/diagnosis-api";

interface RiskAlertProps {
  candidates: KandidatKerusakan[];
  symptomCount: number;
  details: Record<string, KerusakanDetail>;
  detailErrors?: Record<string, string>;
  loading?: boolean;
  incomplete?: boolean;
}

function isValidSource(url: string | null | undefined): url is string {
  if (!url) return false;
  try { return ["http:", "https:"].includes(new URL(url).protocol); }
  catch { return false; }
}

export default function RiskAlert({ candidates, symptomCount, details, detailErrors = {}, loading = false, incomplete = false }: RiskAlertProps) {
  const groups = candidates.map((candidate, index) => ({
    id: candidate.id,
    nama: candidate.nama,
    rank: index + 1,
    percentage: calculateMatchPercentage(candidate.skor, symptomCount),
    detailAvailable: Boolean(details[candidate.id]),
    error: detailErrors[candidate.id],
    risks: [...(details[candidate.id]?.risiko ?? [])].sort((a, b) => a.jumlahHop - b.jumlahHop || a.nama.localeCompare(b.nama)),
  }));
  const risks = groups.flatMap(group => group.risks);
  const totalRisks = new Set(risks.map(risk => risk.id)).size;
  const maxHop = Math.max(0, ...risks.map(risk => risk.jumlahHop));
  const withRisk = groups.filter(group => group.risks.length > 0).length;
  const loaded = groups.filter(group => group.detailAvailable).length;
  const partial = loading || incomplete || loaded !== groups.length;
  if (!groups.length) return null;

  return (
    <section className="rounded-[26px] bg-sand p-4 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EBA044]"><TriangleAlert size={24} className="text-ink" /></div>
        <div><h2 className="text-lg font-bold text-ink">Potensi Kerusakan Lanjutan</h2><p className="mt-1 text-sm leading-relaxed text-body">Ketahui potensi dampak setiap kandidat berdasarkan Knowledge Graph, diurutkan sesuai hasil diagnosis.</p></div>
      </div>
      {loading && <div role="status" className="mt-4 flex items-center gap-2 text-sm text-body"><LoaderCircle size={16} className="animate-spin" /> Menganalisis hubungan kerusakan...</div>}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-4"><TriangleAlert size={20} className="text-brand-dark" /><p className="mt-2 text-xs text-body">Kandidat dengan relasi risiko</p><p className="mt-1 text-2xl font-bold text-brand-dark">{loaded ? `${withRisk}/${groups.length}` : "—"}</p></div>
        <div className="rounded-2xl border border-line bg-card p-4"><GitBranch size={20} className="text-brand-dark" /><p className="mt-2 text-xs text-body">Potensi dampak unik</p><p className="mt-1 text-2xl font-bold text-brand-dark">{loaded ? totalRisks : "—"}</p></div>
        <div className="rounded-2xl border border-line bg-card p-4"><Network size={20} className="text-brand-dark" /><p className="mt-2 text-xs text-body">Kedalaman maksimum</p><p className="mt-1 text-2xl font-bold text-ink">{loaded ? `${maxHop} hop` : "—"}</p></div>
      </div>
      {partial && <p className="mt-2 text-xs text-body">Ringkasan sementara: {loaded} dari {groups.length} detail berhasil dimuat.</p>}
      <div className="mt-5 space-y-4">
        {groups.map(group => (
          <div key={group.id} className={`rounded-2xl border bg-card p-4 sm:p-5 ${group.rank === 1 ? "border-[#EBA044]" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-body">Peringkat {group.rank}</span>{group.rank === 1 && <span className="rounded-full bg-[#FDE3C8] px-2.5 py-1 text-xs font-semibold text-brand-dark">Kandidat utama</span>}</div>
                <h3 className="mt-2 font-bold text-ink">{group.nama}</h3>
                {group.detailAvailable && <p className="mt-1 text-xs text-body">{group.risks.length} jalur potensi dampak</p>}
              </div>
              <div className="shrink-0 text-right"><p className="text-xl font-bold text-brand-dark">{group.percentage}%</p><p className="text-xs text-body">Tingkat kecocokan</p></div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-[#F47B20]" style={{ width: `${Math.max(0, Math.min(100, group.percentage))}%` }} /></div>
            {!group.detailAvailable ? (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-sand/40 p-3">
                {loading ? <LoaderCircle size={17} className="shrink-0 animate-spin" /> : group.error ? <AlertCircle size={17} className="shrink-0 text-red-600" /> : <Info size={17} className="shrink-0 text-body" />}
                <p className="text-sm text-body">{loading ? "Sedang memuat informasi risiko..." : group.error ? "Detail risiko gagal dimuat. Gunakan tombol Muat Ulang Detail." : "Informasi risiko belum tersedia."}</p>
              </div>
            ) : group.risks.length === 0 ? (
              <div className="mt-4 rounded-xl border border-line bg-sand/40 p-3"><p className="text-sm font-semibold text-ink">Belum ditemukan relasi risiko</p><p className="mt-1 text-xs leading-relaxed text-body">Knowledge Graph belum mencatat hubungan kerusakan lanjutan untuk kandidat ini. Hal ini tidak berarti motor bebas dari risiko lainnya.</p></div>
            ) : (
              <div className="mt-4 space-y-3">
                {group.risks.map((risk, riskIndex) => (
                  <details key={`${group.id}-${risk.id}-${riskIndex}`} className="group rounded-xl border border-line bg-sand/40">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl p-4 hover:bg-sand [&::-webkit-details-marker]:hidden">
                      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#FDE3C8] px-2.5 py-1 text-xs font-semibold text-brand-dark">Hop {risk.jumlahHop}</span><span className="text-xs text-body">{risk.jumlahHop === 1 ? "Dampak langsung" : "Dampak tidak langsung"}</span></div><h4 className="mt-2 text-sm font-bold text-ink">{risk.nama}</h4></div>
                      <ChevronDown size={18} className="shrink-0 text-body transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="border-t border-line p-4">
                      <p className="mb-3 text-xs font-semibold text-body">Jalur potensi kerusakan</p>
                      {risk.jalur.map((node, index) => {
                        const source = risk.sumber[index - 1];
                        const condition = risk.kondisi[index - 1];
                        return <div key={`${node}-${index}`}>
                          {index > 0 && <div className="my-2 ml-4 border-l-2 border-dashed border-[#EBA044] pl-4"><ArrowDown size={16} className="mb-2 text-brand-dark" /><p className="text-xs font-semibold text-ink">Kondisi pemicu</p><p className="mt-1 text-xs leading-relaxed text-body">{condition || "Kondisi pemicu belum tersedia."}</p>{isValidSource(source) ? <a href={source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex max-w-full items-center gap-1 break-all text-xs font-medium text-brand-dark hover:underline">Referensi: {new URL(source).hostname.replace(/^www\./, "")} <ExternalLink size={12} className="shrink-0" /></a> : <p className="mt-2 text-xs text-body">Referensi belum tersedia.</p>}</div>}
                          <div className={`rounded-xl border p-3 ${index === 0 ? "border-line bg-card" : "border-[#EBA044]/40 bg-[#FDE3C8]/40"}`}><p className="text-xs text-body">{index === 0 ? "Kerusakan awal" : `Tahap ${index}`}</p><p className="mt-1 text-sm font-semibold text-ink">{node}</p></div>
                        </div>;
                      })}
                      {risk.bukti && <div className="mt-4 rounded-xl border border-line bg-card p-3"><p className="text-xs font-semibold text-ink">Bukti hubungan terakhir</p><p className="mt-1 text-xs leading-relaxed text-body">{risk.bukti}</p></div>}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {incomplete && <div className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-card p-3"><AlertCircle size={18} className="shrink-0 text-brand-dark" /><p className="text-sm text-body">Sebagian detail risiko gagal dimuat. Ringkasan mungkin belum lengkap.</p></div>}
      <div className="mt-5 flex items-start gap-3 border-t border-line pt-4"><Info size={17} className="shrink-0 text-body" /><p className="text-xs leading-relaxed text-body">Risiko ditelusuri hingga tiga hop dan bersifat kondisional, bukan kepastian, probabilitas statistik, atau penilaian keparahan. Tingkat kecocokan menunjukkan kesesuaian gejala, bukan probabilitas kerusakan. Pemeriksaan mekanik tetap diperlukan.</p></div>
    </section>
  );
}
