
"use client";

import {
  Droplets,
  Disc3,
  Cog,
  Wind,
  Wrench,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

import {
  formatKilometer,
  getVerificationLabel,
} from "@/lib/maintenance-api";

import {
  getStatusLabel,
  getStatusColor,
  getProgressColor,
} from "@/lib/maintenance-utils";

import type {
  MaintenanceResult,
} from "@/lib/maintenance-utils";

interface Props {
  result: MaintenanceResult;
  onConfirm: (scheduleId: string) => void;
  onRevoke: (scheduleId: string) => void;
}

function getComponentIcon(id: string) {
  switch (id) {
    case "C26":
      return Droplets;

    case "C27":
      return Disc3;

    case "C01":
    case "C02":
      return Cog;

    case "C28":
      return Wind;

    default:
      return Wrench;
  }
}

export default function MaintenanceCard({
  result,
  onConfirm,
  onRevoke,
}: Props) {
  const { schedule } = result;

  const Icon = getComponentIcon(
    schedule.komponen.id
  );

  const progress =
    result.progress === null
      ? null
      : Math.min(
          100,
          Math.max(0, result.progress)
        );

  const remaining = result.remainingKm;

  function handleConfirm() {
    const accepted = window.confirm(
      `Aktifkan pengingat ${schedule.nama}?\n\n` +
      `Interval referensi: ${formatKilometer(
        schedule.intervalKm
      )}.\n\n` +
      "Pastikan referensi ini sesuai dengan " +
      "buku pedoman, generasi, dan varian " +
      "kendaraanmu atau rekomendasi mekanik. " +
      "Pengingat saat ini dihitung berdasarkan kilometer."
    );

    if (accepted) {
      onConfirm(schedule.id);
    }
  }

  return (
    <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-peach">
          <Icon className="h-6 w-6 text-brand-dark" />
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
            result.status
          )}`}
        >
          {getStatusLabel(result.status)}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-extrabold text-ink">
        {schedule.komponen.nama}
      </h3>

      <p className="mt-1 text-sm text-body">
        {schedule.nama}
      </p>

      <div className="mt-5">
        <p className="text-xs font-medium text-body">
          Interval Referensi
        </p>

        <p className="mt-1 text-2xl font-extrabold text-ink">
          {formatKilometer(
            schedule.intervalKm
          )}
        </p>
      </div>

      {progress !== null ? (
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-body">
              Penggunaan sejak servis
            </span>

            <span className="font-bold text-ink">
              {formatKilometer(result.usedKm)}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={schedule.nama}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="h-2.5 overflow-hidden rounded-full bg-sand"
          >
            <div
              className={`h-full rounded-full transition-all ${getProgressColor(
                result.status
              )}`}
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="flex justify-between gap-2 text-xs">
            <span className="text-body">
              {result.progress?.toFixed(0)}%
            </span>

            <span
              className={`font-semibold ${
                result.status === "jatuh_tempo"
                  ? "text-red-600"
                  : result.status ===
                      "mendekati_jadwal"
                    ? "text-amber-700"
                    : "text-leaf"
              }`}
            >
              {remaining !== null &&
                (
                  remaining < 0
                    ? `Lewat ${formatKilometer(
                        Math.abs(remaining)
                      )}`
                    : remaining === 0
                      ? "Jatuh tempo"
                      : `Sisa ${formatKilometer(
                          remaining
                        )}`
                )}
            </span>
          </div>

          <div className="rounded-xl bg-cream p-3">
            <p className="text-xs text-body">
              Target odometer berikutnya
            </p>

            <p className="mt-1 text-sm font-bold text-ink">
              {formatKilometer(
                result.nextDueKm
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl bg-cream p-3">
          <p className="text-xs leading-relaxed text-body">
            {result.status ===
            "perlu_konfirmasi"
              ? "Konfirmasi kesesuaian referensi untuk mengaktifkan pengingat."
              : result.status ===
                  "belum_ada_riwayat"
                ? "Tambahkan riwayat servis komponen ini untuk menghitung jadwal berikutnya."
                : "Data belum mencukupi untuk menghitung jadwal perawatan."}
          </p>
        </div>
      )}

      <div className="mt-auto pt-5">
        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-xs font-medium text-brand-dark">
            {getVerificationLabel(
              schedule.statusVerifikasi
            )}

            {schedule.tahunReferensi
              ? ` · ${schedule.tahunReferensi}`
              : ""}
          </p>

          {schedule.intervalBulan !== null && (
            <p className="text-xs text-body">
              Referensi waktu:{" "}
              {schedule.intervalBulan} bulan
              (belum dihitung)
            </p>
          )}

          {schedule.sumberUrl && (
            <a
              href={schedule.sumberUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-dark hover:underline"
            >
              Lihat Referensi
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {schedule.catatan && (
            <details className="text-xs text-body">
              <summary className="cursor-pointer font-medium">
                Catatan perawatan
              </summary>

              <p className="mt-2 leading-relaxed">
                {schedule.catatan}
              </p>
            </details>
          )}
        </div>

        {!result.confirmed ? (
          <button
            type="button"
            disabled={
              schedule.intervalKm === null ||
              schedule.intervalKm <= 0
            }
            onClick={handleConfirm}
            className="mt-4 w-full rounded-xl border border-brand px-4 py-2.5 text-sm font-semibold text-brand-dark transition hover:bg-peach disabled:opacity-50"
          >
            Aktifkan Pengingat
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-leaf">
              <CheckCircle2 className="h-4 w-4" />
              Pengingat aktif
            </span>

            <button
              type="button"
              onClick={() =>
                onRevoke(schedule.id)
              }
              className="text-xs text-body hover:text-red-600"
            >
              Nonaktifkan
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
