
"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Wrench,
  Package,
  Clock,
  LoaderCircle,
} from "lucide-react";

import ProgressBar from "@/components/ui/ProgressBar";
import SeverityBadge from "./SeverityBadge";

import type {
  KandidatKerusakan,
  KerusakanDetail,
} from "@/types/diagnosis";

import {
  calculateMatchPercentage,
} from "@/lib/diagnosis-api";

interface FaultAccordionProps {
  candidate: KandidatKerusakan;
  rank: number;
  symptomCount: number;
  detail?: KerusakanDetail;
  detailLoading?: boolean;
  detailError?: string;
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function FaultAccordion({
  candidate,
  rank,
  symptomCount,
  detail,
  detailLoading = false,
  detailError,
}: FaultAccordionProps) {
  const [expanded, setExpanded] = useState(rank === 1);

    const percentage = calculateMatchPercentage(
    candidate.skor,
    symptomCount
    );

  return (
    <article
      className={`
        rounded-[26px] border bg-card
        transition-colors
        ${
          expanded
            ? "border-2 border-brand"
            : "border-line shadow-sm"
        }
      `}
    >
      {/* Header kerusakan */}
      <div className="flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <SeverityBadge
              value={candidate.statusKeparahan}
            />

            {detail &&
              detail.komponen.length > 0 && (
                <span className="text-xs font-medium text-body">
                  Komponen:{" "}
                  {detail.komponen
                    .map((item) => item.nama)
                    .join(", ")}
                </span>
              )}
          </div>

          <h3 className="mt-3 text-xl font-bold text-ink sm:text-2xl">
            {rank}. {candidate.nama}
          </h3>

          <p className="mt-1 text-xs text-body">
            {candidate.gejalaCocok.length} gejala pendukung
          </p>
        </div>

        {/* Skor dan tombol detail */}
        <div className="flex flex-wrap items-center gap-5">
          <div className="w-36">
            <p className="text-right text-xl font-bold text-ink">
              {percentage}%
            </p>

            <ProgressBar
              value={percentage}
              label={`Kecocokan ${candidate.nama}`}
              className="mt-2"
            />

            <p className="mt-1 text-right text-xs text-body">
              Tingkat kecocokan
            </p>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className={`
              inline-flex items-center gap-2
              rounded-full border border-line
              px-4 py-2 text-xs font-semibold
              text-ink transition-colors
              ${
                expanded
                  ? "bg-sand"
                  : "bg-cream hover:bg-sand"
              }
            `}
          >
            {expanded
              ? "Tutup Detail"
              : "Lihat Detail"}

            {expanded ? (
              <ChevronUp size={15} />
            ) : (
              <ChevronDown size={15} />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-6 pb-6 sm:px-7 sm:pb-7">

          {detailLoading && (
            <div
              role="status"
              className="flex items-center gap-3 border-t border-line py-5"
            >
              <LoaderCircle
                size={20}
                className="animate-spin text-brand"
              />

              <p className="text-sm text-body">
                Memuat detail dari Knowledge Graph...
              </p>
            </div>
          )}

          {detailError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">
                {detailError}
              </p>
            </div>
          )}

          <div className="grid gap-7 border-t border-line pt-6 lg:grid-cols-[1.4fr_1fr]">

            {/* KOLOM KIRI */}
            <div className="space-y-5">

              {/* Informasi kerusakan */}
              <section>
                <h4 className="font-bold text-ink">
                  Apa yang Terjadi?
                </h4>

                <p className="mt-2 text-sm leading-relaxed text-body">
                  Gejala yang kamu konfirmasi memiliki
                  kecocokan dengan kandidat kerusakan{" "}
                  {candidate.nama.toLowerCase()}.
                  Pemeriksaan mekanik diperlukan untuk
                  memastikan kondisi sebenarnya.
                </p>

                {detail?.bukti && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-ink">
                      Bukti Pendukung
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-body">
                      {detail.bukti}
                    </p>
                  </div>
                )}
              </section>

              {/* Komponen terdampak */}
              {detail &&
                detail.komponen.length > 0 && (
                  <section>
                    <h4 className="text-sm font-bold text-ink">
                      Komponen Terdampak
                    </h4>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {detail.komponen.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-full bg-sand px-3 py-1.5 text-xs font-medium text-ink"
                        >
                          {item.nama}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

              <div className="grid items-start gap-4 md:grid-cols-2">

                {/* Gejala pendukung */}
                <section className="rounded-2xl border border-line bg-cream p-4">
                  <h4 className="font-semibold text-ink">
                    Gejala Pendukung
                  </h4>

                  <ul className="mt-3 space-y-3">
                    {candidate.gejalaCocok.map(
                      (gejala) => (
                        <li
                          key={gejala.id}
                          className="flex items-start gap-2"
                        >
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-leaf"
                          />

                          <span className="flex-1 text-sm leading-relaxed text-body">
                            {gejala.nama}
                          </span>

                          <span className="text-xs font-semibold text-brand-dark">
                            {gejala.bobot.toFixed(2)}
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                </section>

                {/* Rekomendasi perbaikan */}
                <section className="rounded-2xl border border-line bg-cream p-4">
                  <div className="flex items-center gap-2">
                    <Wrench
                      size={17}
                      className="text-brand-dark"
                    />

                    <h4 className="font-semibold text-ink">
                      Rekomendasi Perbaikan
                    </h4>
                  </div>

                  {detail?.tindakan.length ? (
                    <div className="mt-3 space-y-4">
                      {detail.tindakan.map((item) => (
                        <div
                          key={item.id}
                          className="border-b border-line pb-3 last:border-0 last:pb-0"
                        >
                          <p className="text-sm font-semibold text-ink">
                            {item.nama}
                          </p>

                          <div className="mt-2 flex items-start gap-2 text-xs text-body">
                            <Clock
                              size={14}
                              className="shrink-0"
                            />

                            <span>
                              {item.durasi !== null
                                ? `Durasi standar: ${item.durasi} menit`
                                : "Durasi belum tersedia"}
                            </span>
                          </div>

                          {item.cakupanDurasi && (
                            <p className="mt-1 text-xs text-body">
                              {item.cakupanDurasi}
                            </p>
                          )}

                          {item.statusDurasi && (
                            <p className="mt-1 text-xs text-body">
                              {item.statusDurasi.replace(
                                /_/g,
                                " "
                              )}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-body">
                      {detailLoading
                        ? "Memuat tindakan perbaikan..."
                        : detail
                          ? "Belum ada tindakan perbaikan yang tercatat."
                          : "Detail tindakan belum berhasil dimuat."}
                    </p>
                  )}
                </section>
              </div>
            </div>

            {/* KOLOM KANAN */}
            <section>
              <h4 className="font-bold text-ink">
                Suku Cadang Kompatibel
              </h4>

              <div className="mt-3 space-y-3">
                {detail?.sukuCadang.length ? (
                  detail.sukuCadang.map((part) => (
                    <article
                      key={`${part.id}-${part.tindakanId}`}
                      className="rounded-2xl border border-line bg-cream p-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sand">
                          <Package
                            size={28}
                            className="text-brand-dark"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-ink">
                            {part.nama}
                          </p>

                          {part.merek && (
                            <p className="mt-1 text-xs text-body">
                              {part.merek}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-body">
                            Part #{" "}
                            {part.nomorPart ||
                              "Belum tersedia"}
                          </p>

                          <p className="mt-2 font-bold text-ink">
                            {part.hargaEstimasi !== null &&
                            part.mataUang === "IDR"
                              ? formatRupiah(
                                  part.hargaEstimasi
                                )
                              : part.hargaEstimasi !== null
                                ? `${part.hargaEstimasi.toLocaleString("id-ID")} ${part.mataUang ?? ""}`
                                : "Harga belum tersedia"}
                          </p>

                          <p className="mt-1 text-xs text-body">
                            Harga estimasi
                            {part.statusHarga
                              ? ` • ${part.statusHarga.replace(/_/g, " ")}`
                              : ""}
                          </p>

                          <p className="mt-2 text-xs text-body">
                            Jumlah:{" "}
                            {part.jumlah ?? "Belum tersedia"}
                          </p>

                          <p className="mt-1 text-xs text-body">
                            Tindakan: {part.tindakanNama}
                          </p>

                          {part.mode && (
                            <span className="mt-2 inline-flex rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">
                              {part.mode.replace(/_/g, " ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-2xl border border-line bg-cream p-5">
                    <p className="text-sm leading-relaxed text-body">
                      {detailLoading
                        ? "Memuat suku cadang..."
                        : detail
                          ? "Belum ada suku cadang kompatibel yang tercatat untuk tindakan dan model motor ini."
                          : "Detail suku cadang belum berhasil dimuat."}
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-body">
                Harga bersifat indikatif. Suku cadang
                dengan mode alternatif merupakan pilihan
                dan tidak harus dibeli seluruhnya.
              </p>
            </section>
          </div>
        </div>
      )}
    </article>
  );
}
