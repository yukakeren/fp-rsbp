"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { saveDiagnosisSession } from "@/lib/diagnosis-session";

import {
  Bike,
  Calculator,
  MapPin,
  FileText,
  ArrowLeft,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";
import ResultStats from "./ResultStats";
import FaultAccordion from "./FaultAccordion";
import RiskAlert from "./RiskAlert";
import SymptomPatternCard from "./SymptomPatternCard";
import DiagnosisInsights from "./DiagnosisInsights";

import {
  fetchDiagnosisDetail,
  calculateMatchPercentage,
} from "@/lib/diagnosis-api";

import type {
  Motor,
  KandidatKerusakan,
  KerusakanDetail,
} from "@/types/diagnosis";

interface ResultSummaryProps {
  motor: Motor;
  symptomCount: number;
  symptomIds?: string[];
  items: KandidatKerusakan[];
  loading?: boolean;
  error?: string | null;
  onRestart: () => void;
  onBack: () => void;
  readOnly?: boolean;
}

interface DetailState {
  key: string;
  data: Record<string, KerusakanDetail>;
  errors: Record<string, string>;
}

export default function ResultSummary({
  motor,
  symptomCount,
  symptomIds,
  items,
  loading = false,
  error = null,
  onRestart,
  onBack,
  readOnly = false,
}: ResultSummaryProps) {
  const [detailState, setDetailState] =
    useState<DetailState | null>(null);

  const [retry, setRetry] = useState(0);

  const candidates = [...items].sort(
    (a, b) => b.skor - a.skor
  );

  const ready = !loading && !error;
  const topFaultId = candidates[0]?.id;
  const topFaultName = candidates[0]?.nama;

  // Simpan hasil diagnosis baru yang berhasil.
  useEffect(() => {
    if (
      readOnly ||
      !ready ||
      !topFaultId ||
      !topFaultName
    ) {
      return;
    }

    const sortedCandidates = [...items].sort(
      (a, b) => b.skor - a.skor
    );

    saveDiagnosisSession({
      motorId: motor.id,
      motorName: motor.model,
      faultId: topFaultId,
      faultName: topFaultName,
      diagnosedAt: new Date().toISOString(),
      symptomCount,
      symptomIds,
      candidates: sortedCandidates,
    });
  }, [
    readOnly,
    ready,
    motor.id,
    motor.model,
    topFaultId,
    topFaultName,
    symptomCount,
    symptomIds,
    items,
  ]);

  const faultKey = [
    ...new Set(items.map((item) => item.id)),
  ]
    .sort()
    .join(",");

  const requestKey =
    `${motor.id}:${faultKey}:${retry}`;

  // Mengambil detail seluruh kandidat kerusakan
  useEffect(() => {
    if (!ready || !faultKey) return;

    const controller = new AbortController();

    async function loadDetails() {
      const faultIds = faultKey.split(",");

      const results = await Promise.allSettled(
        faultIds.map((id) =>
          fetchDiagnosisDetail(
            motor.id,
            id,
            controller.signal
          )
        )
      );

      if (controller.signal.aborted) return;

      const data: Record<string, KerusakanDetail> = {};
      const errors: Record<string, string> = {};

      results.forEach((result, index) => {
        const id = faultIds[index];

        if (result.status === "fulfilled") {
          data[id] = result.value;
        } else {
          errors[id] =
            result.reason instanceof Error
              ? result.reason.message
              : "Gagal memuat detail kerusakan.";
        }
      });

      setDetailState({
        key: requestKey,
        data,
        errors,
      });
    }

    loadDetails();

    return () => {
      controller.abort();
    };
  }, [
    motor.id,
    faultKey,
    ready,
    requestKey,
  ]);

  const currentDetails =
    detailState?.key === requestKey
      ? detailState
      : null;

  const details = currentDetails?.data ?? {};
  const detailErrors = currentDetails?.errors ?? {};

  const detailLoading =
    ready &&
    faultKey.length > 0 &&
    currentDetails === null;

  const hasDetailError =
    Object.keys(detailErrors).length > 0;

  // Unduh laporan diagnosis
  function handleDownload() {
    const report = [
      "MOTORCARE - LAPORAN DIAGNOSIS",
      "",
      `Motor: ${motor.model}`,
      `Tahun: ${motor.tahun}`,
      `Kapasitas mesin: ${motor.cc} cc`,
      `Gejala terkonfirmasi: ${symptomCount}`,
      `Jumlah kandidat: ${candidates.length}`,
      "",
      ...candidates.flatMap((candidate, index) => {
        const detail = details[candidate.id];

        return [
          `${index + 1}. ${candidate.nama}`,
          `Tingkat kecocokan: ${calculateMatchPercentage(
            candidate.skor,
            symptomCount
          )}%`,
          `Status keparahan: ${
            candidate.statusKeparahan?.replace(/_/g, " ")
            ?? "Belum tersedia"
          }`,
          "",
          "Gejala pendukung:",
          ...candidate.gejalaCocok.map(
            (gejala) =>
              `- ${gejala.nama} (${gejala.bobot.toFixed(2)})`
          ),
          "",
          ...(detail
            ? [
                "Komponen terdampak:",
                ...(
                  detail.komponen.length
                    ? detail.komponen.map(
                        (item) => `- ${item.nama}`
                      )
                    : ["Belum tercatat."]
                ),
                "",
                "Rekomendasi perbaikan:",
                ...(
                  detail.tindakan.length
                    ? detail.tindakan.map(
                        (item) =>
                          `- ${item.nama} | Durasi: ${
                            item.durasi !== null
                              ? `${item.durasi} menit`
                              : "Belum tersedia"
                          }`
                      )
                    : ["Belum tercatat."]
                ),
                "",
                "Suku cadang kompatibel:",
                ...(
                  detail.sukuCadang.length
                    ? detail.sukuCadang.map(
                        (part) =>
                          `- ${part.nama} | Part: ${
                            part.nomorPart ?? "-"
                          } | Estimasi harga: ${
                            part.hargaEstimasi !== null
                              ? `${part.hargaEstimasi} ${part.mataUang ?? ""}`
                              : "Belum tersedia"
                          } | Mode: ${
                            part.mode ?? "-"
                          } | Jumlah: ${
                            part.jumlah ?? "-"
                          } | Tindakan: ${part.tindakanNama}`
                      )
                    : ["Belum tercatat."]
                ),
                "",
                "Potensi kerusakan lanjutan (Knowledge Graph):",
                ...(
                  detail.risiko.length
                    ? [...detail.risiko]
                        .sort((a, b) => a.jumlahHop - b.jumlahHop || a.nama.localeCompare(b.nama))
                        .flatMap((risk, riskIndex) => [
                          `  ${riskIndex + 1}. ${risk.nama} | Hop ${risk.jumlahHop} | ${risk.jumlahHop === 1 ? "Dampak langsung" : "Dampak tidak langsung"}`,
                          `     Jalur: ${risk.jalur.join(" -> ")}`,
                          ...risk.jalur.slice(1).flatMap((node, index) => [
                            `     Tahap ${index + 1}: ${risk.jalur[index]} -> ${node}`,
                            `       Kondisi: ${risk.kondisi[index] ?? "Belum tersedia."}`,
                            `       Sumber: ${risk.sumber[index] ?? "Belum tersedia."}`,
                          ]),
                          `     Bukti hubungan terakhir: ${risk.bukti ?? "Belum tersedia."}`,
                          "",
                        ])
                    : ["Belum ditemukan relasi kerusakan lanjutan pada Knowledge Graph. Hal ini tidak berarti motor bebas dari risiko lainnya."]
                ),
              ]
            : ["Detail kerusakan belum berhasil dimuat."]),
          "",
          "--------------------------------",
          "",
        ];
      }),
      "Catatan:",
      "Skor kecocokan bukan probabilitas kerusakan.",
      "Risiko ditelusuri hingga tiga hop dan bersifat kondisional, bukan kepastian, probabilitas statistik, atau penilaian keparahan.",
      ...(hasDetailError ? ["Sebagian detail gagal dimuat; laporan mungkin belum lengkap."] : []),
      "Harga suku cadang bersifat indikatif.",
      "Part alternatif tidak harus dibeli seluruhnya.",
      "Hasil bukan pengganti pemeriksaan mekanik.",
    ].join("\n");

    const blob = new Blob([report], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `MotorCare-Diagnosis-${motor.id}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Hasil Diagnosis Motormu
          </h1>

          <p className="mt-2 text-base leading-relaxed text-body">
            Berikut kemungkinan kerusakan yang
            teridentifikasi berdasarkan jawabanmu.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4 shadow-sm">
          <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-sand">
            <Bike
              size={32}
              className="text-brand-dark"
            />
          </div>

          <div>
            <p className="font-bold text-ink">
              {motor.model}
            </p>

            <p className="mt-1 text-xs text-body">
              {motor.tahun} • {motor.cc} cc
            </p>
          </div>
        </div>
      </header>

      {/* LOADING */}
      {loading && (
        <section
          role="status"
          className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-card p-8"
        >
          <LoaderCircle
            size={36}
            className="animate-spin text-brand"
          />

          <p className="text-sm text-body">
            Sedang menganalisis hasil diagnosis...
          </p>
        </section>
      )}

      {/* ERROR */}
      {!loading && error && (
        <section className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6">
          <AlertCircle
            size={22}
            className="shrink-0 text-red-600"
          />

          <div>
            <h2 className="font-bold text-red-700">
              Gagal Memuat Hasil Diagnosis
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>
          </div>
        </section>
      )}

      {ready && (
        <>
          {/* EMPAT KARTU STATISTIK */}
          <ResultStats
            symptomCount={symptomCount}
            items={candidates}
          />

          {/* DAFTAR KERUSAKAN */}
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-ink">
              Kemungkinan Kerusakan
            </h2>

            {candidates.length > 0 ? (
              candidates.map((candidate, index) => (
                <FaultAccordion
                  key={`${motor.id}-${candidate.id}`}
                  candidate={candidate}
                  rank={index + 1}
                  symptomCount={symptomCount}
                  detail={details[candidate.id]}
                  detailLoading={detailLoading}
                  detailError={
                    detailErrors[candidate.id]
                  }
                />
              ))
            ) : (
              <div className="rounded-2xl border border-line bg-card p-6">
                <h3 className="font-bold text-ink">
                  Belum Ditemukan Kandidat Kerusakan
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-body">
                  Gejala yang dikonfirmasi belum
                  menghasilkan kecocokan pada
                  Knowledge Graph. Hal ini tidak
                  berarti motor bebas dari kerusakan.
                </p>
              </div>
            )}

            <p className="text-xs leading-relaxed text-body">
              Persentase menunjukkan tingkat kecocokan
              berdasarkan gejala yang kamu konfirmasi,
              bukan kepastian terjadinya kerusakan.
            </p>

            {hasDetailError && (
              <Button
                variant="outline"
                onClick={() =>
                  setRetry((value) => value + 1)
                }
              >
                Muat Ulang Detail
              </Button>
            )}
          </section>

          {/* Q06 — pasangan gejala hanya informasi pendukung */}
          {candidates.length > 0 && (
            <SymptomPatternCard
              key={`${motor.id}:${faultKey}`}
              candidates={candidates}
            />
          )}

          {/* RISIKO KERUSAKAN LANJUTAN */}
          {candidates.length > 0 && (
            <RiskAlert
              candidates={candidates}
              symptomCount={symptomCount}
              details={details}
              detailErrors={detailErrors}
              loading={detailLoading}
              incomplete={hasDetailError}
            />
          )}

          <DiagnosisInsights
            key={motor.id}
            motor={motor}
            symptomIds={symptomIds ?? [...new Set(items.flatMap(
              (item) => (item.gejalaCocok ?? []).map((symptom) => symptom.id)
            ))]}
          />

          {/* TOMBOL FITUR LANJUTAN */}
          <div className="flex flex-wrap items-center gap-3">
            {candidates.length > 0 && (
              <Link
                href={`/cost-estimation?motor=${encodeURIComponent(motor.id)}&fault=${encodeURIComponent(candidates[0].id)}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <Calculator size={17} />
                Lihat Estimasi Biaya
              </Link>
            )}


            {candidates.length > 0 && (
              <Link
                href={`/bengkel?motor=${encodeURIComponent(motor.id)}&fault=${encodeURIComponent(candidates[0].id)}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-peach"
              >
                <MapPin size={17} />
                Cari Bengkel
              </Link>
            )}

            <Button
              variant="soft"
              disabled={detailLoading}
              onClick={handleDownload}
            >
              <FileText size={17} />
              Unduh Laporan Diagnosis
            </Button>
          </div>
        </>
      )}

      {/* NAVIGASI */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <Button
          variant="ghost"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          {readOnly
          ? "Kembali ke Diagnosis Terakhir"
          : "Kembali ke Pertanyaan"}
        </Button>

        <Button
          variant="outline"
          onClick={onRestart}
        >
          <RotateCcw size={17} />
          {readOnly
          ? "Mulai Diagnosis Baru"
          : "Diagnosis Ulang"}
        </Button>
      </div>
    </div>
  );
}
