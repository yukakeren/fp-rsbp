
import Link from "next/link";
import { ClipboardList } from "lucide-react";

import type {
  DiagnosisSession,
} from "@/types/diagnosis-session";

interface LatestDiagnosisCardProps {
  session: DiagnosisSession | null;
}

export default function LatestDiagnosisCard({
  session,
}: LatestDiagnosisCardProps) {
  const params = session
    ? new URLSearchParams({
        motor: session.motorId,
        fault: session.faultId,
      }).toString()
    : "";

  return (
    <section className="flex flex-col rounded-2xl border border-line bg-card p-6 lg:p-8">
      <h2 className="mb-4 text-2xl font-bold text-ink">
        Diagnosis Terakhir
      </h2>

      {session ? (
        <>
          {/* Area ilustrasi */}
          <div className="flex h-32 items-center justify-center rounded-xl bg-sand">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-card text-brand-dark">
              <ClipboardList size={32} />
            </span>
          </div>

          {/* Informasi diagnosis */}
          <p className="mt-4 text-xs text-body">
            {session.motorName}
          </p>

          <h3 className="mt-1 font-semibold text-ink">
            {session.faultName}
          </h3>

          <p className="mb-5 mt-1 text-xs text-body">
            Kemungkinan kerusakan · sesi ini
          </p>

          {/* Navigasi estimasi biaya */}
          <Link
            href={`/cost-estimation?${params}`}
            className="mt-auto rounded-full bg-brand px-5 py-3 text-center text-sm font-semibold text-ink"
          >
            Lihat Estimasi Biaya
          </Link>

          {/* Navigasi bengkel */}
          <Link
            href={`/bengkel?${params}`}
            className="mt-3 text-center text-sm font-semibold text-brand-dark underline"
          >
            Cari Bengkel →
          </Link>
        </>
      ) : (
        <>
          {/* Empty state */}
          <div className="flex flex-1 items-center gap-4 rounded-xl border border-dashed border-line bg-cream p-5">
            <span className="shrink-0 rounded-full bg-sand p-4 text-brand-dark">
              <ClipboardList size={28} />
            </span>

            <div>
              <p className="font-semibold text-ink">
                Belum ada hasil diagnosis.
              </p>

              <p className="mt-1 text-sm text-body">
                Jawab beberapa pertanyaan gejala
                untuk mengetahui kemungkinan
                kendala pada motormu.
              </p>
            </div>
          </div>

          <Link
            href="/diagnosis"
            className="mt-6 self-start rounded-full border border-brand px-5 py-3 text-sm font-semibold text-ink"
          >
            Mulai Diagnosis
          </Link>
        </>
      )}
    </section>
  );
}
