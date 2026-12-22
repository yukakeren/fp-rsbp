
import {
  CalendarClock,
} from "lucide-react";

import MaintenanceCard from "./MaintenanceCard";

import type {
  MaintenanceResult,
} from "@/lib/maintenance-utils";

interface Props {
  results: MaintenanceResult[];
  onConfirm: (scheduleId: string) => void;
  onRevoke: (scheduleId: string) => void;
}

export default function MaintenanceReminder({
  results,
  onConfirm,
  onRevoke,
}: Props) {
  const confirmedCount = results.filter(
    (item) => item.confirmed
  ).length;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">
            Maintenance Reminder
          </h2>

          <p className="mt-1 text-sm text-body">
            Pantau jadwal perawatan berdasarkan
            kilometer penggunaan kendaraanmu.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium text-body">
          <CalendarClock className="h-4 w-4 text-brand-dark" />

          {confirmedCount} dari {results.length}{" "}
          pengingat aktif
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-line bg-card p-8 text-center text-sm text-body">
          Jadwal perawatan belum tersedia
          untuk model kendaraan ini.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((result) => (
            <MaintenanceCard
              key={result.schedule.id}
              result={result}
              onConfirm={onConfirm}
              onRevoke={onRevoke}
            />
          ))}
        </div>
      )}
    </section>
  );
}
