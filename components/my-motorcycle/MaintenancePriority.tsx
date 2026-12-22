"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { runInsight } from "@/lib/insights-api";
import {
  buildMaintenancePriorityRequest, readPriorityPrices, sortMaintenancePriority, formatPartRange,
  type MaintenancePriorityRequest, type PriorityPrice,
} from "@/lib/maintenance-priority";
import { getStatusLabel, getStatusColor, type MaintenanceResult } from "@/lib/maintenance-utils";
import type { MotorcycleProfile, MaintenanceHistory } from "@/types/maintenance";

interface Props {
  profile: MotorcycleProfile;
  results: MaintenanceResult[];
  history: MaintenanceHistory[];
}

function describeRemaining(result: MaintenanceResult) {
  const remaining = result.remainingKm;
  if (remaining === null || !Number.isFinite(remaining)) return "Status berdasarkan data yang tersedia";
  if (remaining < 0) return `Lewat ${Math.abs(remaining).toLocaleString("id-ID")} km`;
  if (remaining === 0) return "Jatuh tempo sekarang";
  return `Sisa ${remaining.toLocaleString("id-ID")} km`;
}

export default function MaintenancePriority({ profile, results, history }: Props) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{ key: string; prices: PriorityPrice[]; error: string | null } | null>(null);
  const paramsKey = JSON.stringify(buildMaintenancePriorityRequest(profile, results, history));
  const key = `${paramsKey}:${retry}`;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const params = JSON.parse(paramsKey) as MaintenancePriorityRequest;
        const response = await runInsight({ queryId: "Q08", params: { ...params } });
        const prices = readPriorityPrices(response);
        if (!cancelled) setState({ key, prices, error: null });
      } catch (error) {
        if (!cancelled) setState({ key, prices: [], error: error instanceof Error ? error.message : "Gagal memuat biaya part." });
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [paramsKey, key]);

  const current = state?.key === key ? state : null;
  const prices = new Map<string, PriorityPrice>(current?.prices.map(price => [price.idJadwal, price] as const));
  const ordered = sortMaintenancePriority(results);
  const readyCount = ordered.filter(item => item.status === "jatuh_tempo" || item.status === "mendekati_jadwal").length;

  return (
    <section className="space-y-3" aria-label="Prioritas perawatan dan biaya part">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-ink sm:text-2xl">Prioritas Perawatan</h2>
          <p className="mt-1 text-sm text-body">Urutan berdasarkan jadwal perawatan dan riwayat servis, beserta perkiraan harga part.</p>
        </div>
        <span className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-body">{readyCount} jadwal mendekati / jatuh tempo</span>
      </div>
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5">
        {!current && <p role="status" className="mb-3 flex items-center gap-2 text-sm text-body"><LoaderCircle size={18} className="animate-spin text-brand" /> Memuat referensi harga part...</p>}
        {current?.error && (
          <div role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <p>Harga part belum berhasil dimuat: {current.error}</p>
            <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-2 inline-flex items-center gap-2 font-semibold"><RefreshCw size={14} /> Coba Lagi</button>
          </div>
        )}
        <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 rounded-lg bg-sand px-3 py-2 text-xs font-semibold text-ink sm:grid">
          <span>Komponen dan tindakan</span><span>Status perawatan</span><span>Referensi biaya part</span>
        </div>
        {ordered.length === 0 ? (
          <p className="rounded-xl bg-cream p-4 text-sm text-body">Jadwal perawatan belum tersedia.</p>
        ) : (
          <ul className="max-h-[560px] divide-y divide-line overflow-y-auto overscroll-contain">
            {ordered.map(item => {
              const price = prices.get(item.schedule.id);
              const hasPrice = price?.estimasiMinimum != null && price?.estimasiMaksimum != null;
              return (
                <li key={item.schedule.id} className="grid gap-3 px-2 py-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-start sm:gap-4 sm:px-3">
                  <div>
                    <p className="font-semibold text-ink">{item.schedule.komponen.nama}</p>
                    <p className="mt-1 text-xs text-body">{item.schedule.nama}</p>
                  </div>
                  <div>
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusColor(item.status)}`}>{getStatusLabel(item.status)}</span>
                    {item.remainingKm !== null && <p className="mt-1 text-xs text-body">{describeRemaining(item)}</p>}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-ink">{!current ? "Memuat..." : formatPartRange(price)}</p>
                    {hasPrice && <p className="mt-1 text-xs text-body">{item.schedule.jenisPerawatan === "pemeriksaan" ? "Jika penggantian diperlukan" : "Estimasi part penggantian"}</p>}
                    {price && price.alternatifPart.length > 0 && (
                      <details className="mt-2 text-xs text-body">
                        <summary className="cursor-pointer font-semibold text-brand-dark">Lihat alternatif part ({price.alternatifPart.length})</summary>
                        <ul className="mt-2 space-y-2 rounded-lg border border-line bg-cream p-2.5">
                          {price.alternatifPart.map((part, i) => (
                            <li key={`${part.nomorPart}:${i}`} className="break-words">
                              <p className="font-semibold text-ink">{part.namaPart} · {part.nomorPart ?? "Nomor belum tersedia"}</p>
                              <p>{part.jumlah === null ? "Jumlah belum tersedia" : `Jumlah ${part.jumlah}`} · {part.subtotal === null ? "Harga belum tersedia" : `Rp ${part.subtotal.toLocaleString("id-ID")}`}</p>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-body">Prioritas mengikuti status kilometer pada Maintenance Reminder, termasuk siklus jadwal jika tersedia. Harga part adalah referensi untuk satu alternatif yang kompatibel menurut database, bukan jumlah semua part atau tarif jasa. Pemeriksaan tidak otomatis memerlukan penggantian; konfirmasi kebutuhan aktual di bengkel.</p>
      </div>
    </section>
  );
}
