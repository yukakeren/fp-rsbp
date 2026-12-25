import { MapPin, Navigation, ChevronRight } from "lucide-react";
import { formatRupiah, formatDistance, getLowestPrice, getWorkshopDisplayName } from "@/lib/workshop-api";
import { getComparableTotal } from "@/lib/workshop-comparison";
import type { Workshop, WorkshopService } from "@/types/workshop";
import type { RepairOption } from "@/types/cost-estimation";

interface WorkshopCardProps {
  workshop: Workshop;
  services: WorkshopService[];
  selected: boolean;
  onSelect: () => void;
  comparison?: boolean;
  estimate?: RepairOption | null;
  cheapest?: boolean;
}

export default function WorkshopCard({ workshop, services, selected, onSelect, comparison = false, estimate = null, cheapest = false }: WorkshopCardProps) {
  const total = comparison ? getComparableTotal(estimate) : getLowestPrice(services);
  const labor = estimate?.biayaJasa ?? services[0]?.biayaJasa ?? null;
  const pending = workshop.statusKeanggotaanAhass === "perlu_konfirmasi";
  return (
    <article className={`rounded-2xl border bg-card p-4 shadow-sm transition ${selected ? "border-brand ring-1 ring-brand" : "border-line hover:border-brand/50"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 font-bold leading-snug text-ink">{getWorkshopDisplayName(workshop)}</h3>
        {comparison && cheapest && <span title="Estimasi minimum dalam hasil pencarian, untuk pilihan tindakan dan part yang sama" className="rounded-full bg-leaf/10 px-3 py-1 text-xs font-semibold text-leaf">Termurah</span>}
        {!comparison && workshop.jaringan === "AHASS" && (
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pending ? "bg-sand text-body" : "bg-leaf/10 text-leaf"}`}>{pending ? "AHASS · Perlu Konfirmasi" : "AHASS Honda"}</span>
        )}
      </div>
      <div className="mt-1.5 flex items-start gap-2 text-xs text-body">
        <MapPin size={15} className="mt-0.5 shrink-0 text-brand" />
        <p>{workshop.alamat}, {workshop.kota}</p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        {comparison && workshop.jaringan === "AHASS" && <span className={pending ? "text-brand-dark" : "text-leaf"}>{pending ? "AHASS · Perlu Konfirmasi" : "AHASS Honda"}</span>}
        {workshop.jarakKm !== null && Number.isFinite(workshop.jarakKm) && (
          <span className="flex items-center gap-1 font-semibold text-brand-dark"><Navigation size={14} />{formatDistance(workshop.jarakKm)} dari lokasi Anda</span>
        )}
      </div>
      {!comparison && (
        <div className="mt-3 flex flex-wrap gap-2">
          {services.slice(0,2).map(s => <span key={s.id} className="rounded-full bg-sand px-3 py-1 text-xs text-body">{s.nama}</span>)}
          {services.length > 2 && <span className="rounded-full bg-sand px-3 py-1 text-xs text-body">+{services.length-2} layanan</span>}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-body">{comparison ? estimate?.total !== null && estimate?.part ? "Total estimasi · part + jasa" : estimate?.id === "service-only" ? "Estimasi jasa tercatat" : "Total estimasi" : "Estimasi Jasa"}</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-lg font-extrabold text-ink">{total === null ? "Belum lengkap" : `${!comparison && services.length > 1 ? "Mulai " : ""}${formatRupiah(total)}`}</p>
            {comparison && estimate?.id !== "service-only" && labor !== null && Number.isFinite(labor) && <span className="text-xs text-body">Jasa {formatRupiah(labor)}</span>}
          </div>
          <p className="mt-1 text-[11px] text-body">Tarif jasa simulasi</p>
        </div>
        <button type="button" aria-pressed={selected} onClick={onSelect}
          className={`flex shrink-0 items-center gap-1 rounded-full border border-brand px-4 py-2 text-xs font-semibold transition ${selected ? "bg-brand text-white hover:bg-brand-dark" : "text-brand-dark hover:bg-peach"}`}>
          Lihat Detail <ChevronRight size={14} />
        </button>
      </div>
    </article>
  );
}
