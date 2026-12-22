
import { LoaderCircle } from "lucide-react";

import ProgressBar from "@/components/ui/ProgressBar";

import {
  calculateMatchPercentage,
} from "@/lib/diagnosis-api";

import type {
  KandidatKerusakan,
} from "@/types/diagnosis";

interface CandidatesCardProps {
  items: KandidatKerusakan[];
  loading?: boolean;
  error?: string | null;
  limit?: number;
  symptomCount: number;
}

export default function CandidatesCard({
  items,
  loading = false,
  error = null,
  limit = 3,
  symptomCount,
}: CandidatesCardProps) {
  const candidates = [...items]
    .sort((a, b) => b.skor - a.skor)
    .slice(0, limit);

  return (
    <section className="rounded-2xl border border-line bg-card p-6 shadow-sm">
      <h3 className="text-lg font-bold text-ink">
        Kemungkinan Kerusakan
      </h3>

      <p className="mt-1 text-xs leading-relaxed text-body">
        Diperbarui berdasarkan jawabanmu.
      </p>

      {loading ? (
        <div className="mt-5 flex items-center gap-3">
          <LoaderCircle
            size={20}
            className="animate-spin text-brand"
          />

          <p className="text-sm text-body">
            Menganalisis gejala...
          </p>
        </div>
      ) : error ? (
        <p className="mt-5 text-sm text-red-600">
          {error}
        </p>
      ) : candidates.length === 0 ? (
        <p className="mt-5 text-sm leading-relaxed text-body">
          Belum ada kemungkinan kerusakan
          yang teridentifikasi dari jawabanmu.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {candidates.map((candidate) => {
            const percentage =
              calculateMatchPercentage(
                candidate.skor,
                symptomCount
              );

            return (
              <div key={candidate.id}>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-ink">
                    {candidate.nama}
                  </p>

                  <span className="shrink-0 text-sm font-bold text-brand-dark">
                    {percentage}%
                  </span>
                </div>

                <ProgressBar
                  value={percentage}
                  label={`Kecocokan ${candidate.nama}`}
                />

                <p className="mt-2 text-xs text-body">
                  {candidate.gejalaCocok.length} gejala pendukung
                </p>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-body">
        Persentase menunjukkan tingkat kecocokan
        gejala, bukan kepastian kerusakan.
      </p>
    </section>
  );
}
