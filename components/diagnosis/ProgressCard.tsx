
import ProgressBar from "@/components/ui/ProgressBar";

interface ProgressCardProps {
  answered: number;
  total: number;
  percent: number;
}

export default function ProgressCard({
  answered,
  total,
  percent,
}: ProgressCardProps) {
  const remaining = Math.max(0, total - answered);

  return (
    <section
      className="
        rounded-2xl border border-line
        bg-card p-5 sm:p-6
      "
    >
      {/* Judul kartu */}
      <h2 className="text-lg font-bold text-ink">
        Progres Diagnosis
      </h2>

      {/* Persentase penyelesaian */}
      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm font-medium text-body">
          Penyelesaian
        </span>

        <span className="text-sm font-bold text-ink">
          {percent}%
        </span>
      </div>

      {/* Progress bar */}
      <ProgressBar
        value={percent}
        label="Progres diagnosis"
        className="mt-3"
      />

      {/* Statistik pertanyaan */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div
          className="
            rounded-xl border border-line
            bg-cream p-4
          "
        >
          <p className="text-sm text-body">
            Terjawab
          </p>

          <p className="mt-1 text-2xl font-bold text-ink">
            {answered}
          </p>
        </div>

        <div
          className="
            rounded-xl border border-line
            bg-cream p-4
          "
        >
          <p className="text-sm text-body">
            Tersisa
          </p>

          <p className="mt-1 text-2xl font-bold text-ink">
            {remaining}
          </p>
        </div>
      </div>
    </section>
  );
}
