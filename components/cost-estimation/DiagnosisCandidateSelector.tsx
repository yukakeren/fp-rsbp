import type { CostCandidate } from "@/lib/budget-recommendations";

export default function DiagnosisCandidateSelector({
  candidates, selectedId, onSelect,
}: {
  candidates: CostCandidate[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-card p-5">
      <h2 className="text-lg font-bold text-ink">Kandidat Hasil Diagnosis</h2>
      <p className="mt-1 text-sm text-body">
        Pilih kemungkinan kerusakan untuk melihat estimasi tindakan dan biaya.
      </p>
      <div className="mt-4 flex items-stretch gap-2.5 overflow-x-auto pb-1">
        {candidates.map(candidate => {
          const active = candidate.id === selectedId;
          return (
            <button
              type="button" key={candidate.id}
              aria-pressed={active}
              onClick={() => onSelect(candidate.id)}
              className={`flex min-w-[160px] flex-1 flex-col items-start rounded-xl border p-3 text-left transition-colors ${active ? "border-brand bg-peach ring-1 ring-inset ring-brand" : "border-line bg-cream hover:border-brand"}`}
            >
              {candidate.rank !== null && (
                <p className="text-xs font-semibold text-brand-dark">
                  Peringkat {candidate.rank}
                </p>
              )}
              <p className="mt-1 break-words text-sm font-bold text-ink">{candidate.nama}</p>
              {candidate.rank === 1 && (
                <p className="mt-auto pt-2 text-xs font-medium text-brand-dark">Kandidat utama</p>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
