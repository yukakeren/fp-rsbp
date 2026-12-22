import { PiggyBank, AlertCircle, CircleCheck } from "lucide-react";
import { formatRupiah } from "@/lib/cost-estimation-api";

interface BudgetCardProps {
  budget: number;
  total: number | null;
  maximumEstimate?: number;
  onChange: (budget: number) => void;
}

export default function BudgetCard({ budget, total, maximumEstimate = 0, onChange }: BudgetCardProps) {
  const minimum = 50000;
  const maximum = Math.max(5000000, Math.ceil(Math.max(total ?? 0, maximumEstimate) / 5000000) * 500000, budget);
  const difference = total !== null && Number.isFinite(total) ? budget - total : null;
  const state = difference === null ? "unknown" : difference >= 0 ? "within" : "over";
  const StatusIcon = state === "within" ? CircleCheck : state === "over" ? AlertCircle : PiggyBank;
  return (
    <section className="grid items-center gap-4 rounded-2xl border border-line bg-card p-5 lg:grid-cols-[minmax(180px,0.8fr)_minmax(0,1.7fr)_minmax(220px,1fr)] lg:gap-6">
      <div className="min-w-0">
        <h2 className="text-base font-bold text-ink">Anggaran Perbaikanmu</h2>
        <p className="mt-1 break-words text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{formatRupiah(budget)}</p>
      </div>
      <div className="min-w-0">
        <input type="range" aria-label="Anggaran perbaikan" min={minimum} max={maximum}
          step={5000} value={budget} onChange={event => onChange(Number(event.target.value))}
          className="h-2 w-full cursor-pointer accent-brand" />
        <div className="mt-2 flex justify-between gap-2 text-xs text-body">
          <span>{formatRupiah(minimum)}</span><span>{formatRupiah(maximum)}</span>
        </div>
      </div>
      <div aria-live="polite" className={`flex items-start gap-3 rounded-xl p-3 sm:p-4 ${state === "within" ? "bg-green-50 text-green-800" : state === "over" ? "bg-amber-50 text-amber-800" : "bg-sand text-ink"}`}>
        <StatusIcon size={19} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold">{state === "within" ? "Anggaran mencukupi" : state === "over" ? "Anggaran belum mencukupi" : "Estimasi belum lengkap"}</p>
          {difference !== null ? (
            <p className="mt-1 text-xs leading-relaxed">
              {difference >= 0 ? "Sisa untuk estimasi ini: " : "Kekurangan untuk estimasi ini: "}
              <strong>{formatRupiah(Math.abs(difference))}</strong>
            </p>
          ) : <p className="mt-1 text-xs">Kecukupan anggaran belum dapat dihitung.</p>}
        </div>
      </div>
    </section>
  );
}
