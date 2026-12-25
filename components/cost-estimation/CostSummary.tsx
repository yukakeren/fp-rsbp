import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatRupiah } from "@/lib/cost-estimation-api";
import type { CostAction, CostWorkshop, RepairOption } from "@/types/cost-estimation";

interface CostSummaryProps {
  action: CostAction;
  workshop: CostWorkshop;
  option: RepairOption;
  motorId: string;
  faultId: string;
}

export default function CostSummary({ action, workshop, option, motorId, faultId }: CostSummaryProps) {
  const params = new URLSearchParams({
    motor: motorId, fault: faultId, action: action.id, workshop: workshop.id, option: option.id,
  });
  return (
    <section className="flex h-full min-w-0 flex-col rounded-2xl border border-line bg-sand p-5 sm:p-6">
      <h2 className="text-xl font-bold text-ink">Ringkasan Perbaikan</h2>
      <div className="mt-4 rounded-xl bg-card/80 p-3">
        <p className="text-xs text-body">Bengkel Terpilih</p>
        <p className="mt-1 font-bold text-ink">{workshop.nama}</p>
        {workshop.alamat && <p className="mt-1 text-xs leading-relaxed text-body">{workshop.alamat}</p>}
      </div>
      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">
          {option.total === null ? "Total Estimasi" : option.part ? "Total Estimasi" : "Estimasi Jasa"}
        </p>
        <p className="text-2xl font-extrabold tracking-tight text-ink">
          {option.total !== null ? formatRupiah(option.total) : "Belum lengkap"}
        </p>
      </div>
      <Link href={`/bengkel?${params.toString()}`}
        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark">
        <MapPin size={17} /> Cari Bengkel
      </Link>
      <p className="mt-2 text-center text-xs leading-relaxed text-body">
        Konfirmasi biaya dan kebutuhan servis di bengkel.
      </p>
    </section>
  );
}
