
"use client";

import Link from "next/link";

import {
  ClipboardList,
  Plus,
  Calculator,
  MapPin,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

import type {
  DiagnosisSession,
} from "@/types/diagnosis-session";

interface DiagnosisOverviewProps {
  session: DiagnosisSession;
  onNewDiagnosis: () => void;
  onViewResult: () => void;
}

export default function DiagnosisOverview({
  session,
  onNewDiagnosis,
  onViewResult,
}: DiagnosisOverviewProps) {
  const params = new URLSearchParams({
    motor: session.motorId,
    fault: session.faultId,
  }).toString();

  const hasFullResult =
    typeof session.symptomCount === "number" &&
    Array.isArray(session.candidates) &&
    session.candidates.length > 0;

  const diagnosisDate = new Intl.DateTimeFormat(
    "id-ID",
    {
      dateStyle: "long",
      timeStyle: "short",
    }
  ).format(new Date(session.diagnosedAt));

  return (
    <div className="space-y-8">

      {/* Header */}
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Diagnosis Motor
        </h1>

        <p className="mt-3 text-base leading-relaxed text-body">
          Kenali gejala dan temukan kemungkinan
          kerusakan pada motormu.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">

        {/* Diagnosis terakhir */}
        <section className="rounded-2xl border border-line bg-card p-6 lg:p-8">

          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sand text-brand-dark">
              <ClipboardList size={32} />
            </div>

            <div>
              <p className="text-sm text-body">
                Diagnosis Terakhir
              </p>

              <h2 className="mt-1 text-xl font-bold text-ink">
                {session.motorName}
              </h2>
            </div>
          </div>

          <div className="my-6 border-t border-line" />

          <div className="flex items-center gap-2 text-xs text-body">
            <CalendarDays size={15} />
            {diagnosisDate}
          </div>

          <p className="mt-5 text-sm text-body">
            Kemungkinan kerusakan utama
          </p>

          <h3 className="mt-2 text-2xl font-bold leading-snug text-ink">
            {session.faultName}
          </h3>

          {hasFullResult && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-cream p-4">
                <p className="text-xs text-body">
                  Gejala terkonfirmasi
                </p>

                <p className="mt-1 text-2xl font-bold text-ink">
                  {session.symptomCount}
                </p>
              </div>

              <div className="rounded-xl bg-cream p-4">
                <p className="text-xs text-body">
                  Kandidat kerusakan
                </p>

                <p className="mt-1 text-2xl font-bold text-ink">
                  {session.candidates?.length}
                </p>
              </div>
            </div>
          )}

          <p className="mt-5 text-sm leading-relaxed text-body">
            Hasil diagnosis terakhir masih tersimpan
            dan dapat digunakan untuk melihat estimasi
            biaya serta rekomendasi bengkel.
          </p>

          <div className="mt-6 space-y-3">

            {hasFullResult ? (
              <button
                type="button"
                onClick={onViewResult}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-dark"
              >
                Lihat Hasil Diagnosis
                <ArrowRight size={17} />
              </button>
            ) : (
              <p className="rounded-xl bg-cream p-4 text-xs leading-relaxed text-body">
                Diagnosis ini disimpan menggunakan
                format sebelumnya. Lakukan diagnosis
                baru untuk menyimpan hasil lengkap.
              </p>
            )}

            <button
              type="button"
              onClick={onNewDiagnosis}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-semibold text-brand-dark transition-colors hover:bg-peach"
            >
              <Plus size={18} />
              Mulai Diagnosis Baru
            </button>
          </div>
        </section>

        {/* Kolom kanan */}
        <aside className="space-y-6">

          <section className="rounded-2xl border border-line bg-card p-6">
            <h2 className="text-lg font-bold text-ink">
              Langkah Selanjutnya
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-body">
              Temukan solusi yang sesuai dengan
              hasil diagnosis motormu.
            </p>

            <div className="mt-5 space-y-3">

              <Link
                href={`/cost-estimation?${params}`}
                className="flex items-center gap-3 rounded-xl border border-line bg-cream p-4 transition-colors hover:bg-sand"
              >
                <span className="rounded-xl bg-sand p-3 text-brand-dark">
                  <Calculator size={22} />
                </span>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink">
                    Estimasi Biaya
                  </p>

                  <p className="mt-1 text-xs text-body">
                    Perkirakan biaya perbaikan
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className="text-brand-dark"
                />
              </Link>

              <Link
                href={`/bengkel?${params}`}
                className="flex items-center gap-3 rounded-xl border border-line bg-cream p-4 transition-colors hover:bg-sand"
              >
                <span className="rounded-xl bg-sand p-3 text-brand-dark">
                  <MapPin size={22} />
                </span>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink">
                    Cari Bengkel
                  </p>

                  <p className="mt-1 text-xs text-body">
                    Temukan bengkel yang sesuai
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className="text-brand-dark"
                />
              </Link>

            </div>
          </section>

          <section className="rounded-2xl border border-line bg-sand p-6">
            <h3 className="font-bold text-ink">
              Ingin memeriksa gejala lain?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-body">
              Kamu dapat melakukan diagnosis baru
              kapan saja. Hasil sebelumnya tetap
              tersimpan sampai diagnosis baru
              menghasilkan kandidat kerusakan.
            </p>
          </section>

        </aside>
      </div>
    </div>
  );
}
