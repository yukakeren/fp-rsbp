
import {
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";

import type {
  MaintenanceResult,
} from "@/lib/maintenance-utils";

interface Props {
  results: MaintenanceResult[];
}

export default function MaintenanceRiskAlert({
  results,
}: Props) {
  const overdue = results.filter(
    (item) =>
      item.status === "jatuh_tempo"
  );

  const approaching = results.filter(
    (item) =>
      item.status === "mendekati_jadwal"
  );

  const incomplete = results.filter(
    (item) =>
      item.status === "perlu_konfirmasi" ||
      item.status === "belum_ada_riwayat" ||
      item.status === "data_tidak_lengkap"
  );

  if (!results.length) {
    return null;
  }

  if (
    overdue.length === 0 &&
    approaching.length === 0
  ) {
    if (incomplete.length > 0) {
      return (
        <section className="flex items-start gap-4 rounded-2xl border border-line bg-card p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-peach">
            <Info className="h-6 w-6 text-brand-dark" />
          </div>

          <div>
            <h2 className="font-bold text-ink">
              Lengkapi Pengingat Perawatan
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-body">
              Aktifkan referensi dan lengkapi
              riwayat servis agar jadwal
              perawatan dapat dihitung.
            </p>
          </div>
        </section>
      );
    }

    return (
      <section className="flex items-start gap-4 rounded-2xl border border-green-200 bg-green-50 p-5">
        <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-green-700" />

        <div>
          <h2 className="font-bold text-green-800">
            Belum Ada Jadwal Kilometer Jatuh Tempo
          </h2>

          <p className="mt-1 text-sm text-green-700">
            Jadwal yang dihitung masih berada
            dalam interval kilometer perawatan.
          </p>
        </div>
      </section>
    );
  }

  const hasOverdue = overdue.length > 0;

  return (
    <section
      className={`rounded-2xl border p-5 sm:p-6 ${
        hasOverdue
          ? "border-red-200 bg-red-50"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            hasOverdue
              ? "bg-red-100 text-red-600"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            className={`text-lg font-extrabold ${
              hasOverdue
                ? "text-red-800"
                : "text-amber-800"
            }`}
          >
            Maintenance Risk Alert
          </h2>

          <div className="mt-3 space-y-2">
            {overdue.map((item) => (
              <p
                key={item.schedule.id}
                className="text-sm leading-relaxed text-red-800"
              >
                <strong>
                  {item.schedule.nama}
                </strong>

                {item.remainingKm === 0
                  ? " telah mencapai jadwal perawatan."
                  : ` telah melewati interval sebesar ${Math.abs(
                      item.remainingKm ?? 0
                    ).toLocaleString("id-ID")} km.`}
              </p>
            ))}

            {approaching.map((item) => (
              <p
                key={item.schedule.id}
                className="text-sm leading-relaxed text-amber-800"
              >
                <strong>
                  {item.schedule.nama}
                </strong>

                {` mendekati jadwal perawatan dalam ${(item.remainingKm ?? 0).toLocaleString(
                  "id-ID"
                )} km.`}
              </p>
            ))}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-body">
            Jadwalkan pemeriksaan atau
            perawatan sesuai jenis jadwal.
            Status ini tidak menunjukkan
            kepastian kerusakan komponen.
          </p>
        </div>
      </div>
    </section>
  );
}
