
import {
  Gauge,
  Wrench,
  CalendarClock,
} from "lucide-react";

import type {
  MotorcycleProfile,
  MaintenanceHistory,
} from "@/types/maintenance";

interface Props {
  profile: MotorcycleProfile;
  history: MaintenanceHistory[];
  nextMaintenance?: {
    nama: string;
    description: string;
  } | null;
}

function formatDate(value: string) {
  return new Date(
    `${value.slice(0, 10)}T00:00:00`
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function MotorcycleStats({
  profile,
  history,
  nextMaintenance,
}: Props) {
  const latestHistory = [...history].sort(
    (a, b) =>
      b.tanggal.localeCompare(a.tanggal) ||
      b.odometer - a.odometer
  )[0];

  const stats = [
    {
      title: "Total Distance",
      value: `${profile.odometer.toLocaleString(
        "id-ID"
      )} km`,
      description: "Odometer kendaraan saat ini",
      icon: Gauge,
    },
    {
      title: "Last Maintenance",
      value: latestHistory
        ? formatDate(latestHistory.tanggal)
        : "Belum ada",
      description: latestHistory
        ? latestHistory.namaBengkel ||
          "Bengkel belum dicatat"
        : "Belum ada riwayat servis",
      icon: Wrench,
    },
    {
      title: "Next Maintenance",
      value:
        nextMaintenance?.nama ||
        "Belum ditentukan",
      description:
        nextMaintenance?.description ||
        "Jadwal perawatan belum diaktifkan",
      icon: CalendarClock,
    },
  ];

  return (
    <div className="grid h-full gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <section
            key={stat.title}
            className="flex min-w-0 flex-col rounded-3xl border border-line bg-card p-5 shadow-sm"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-peach">
              <Icon className="h-5 w-5 text-brand-dark" />
            </div>

            <p className="mt-4 text-sm font-medium text-body">
              {stat.title}
            </p>

            <h3 className="mt-2 break-words text-lg font-extrabold text-ink">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-body">
              {stat.description}
            </p>
          </section>
        );
      })}
    </div>
  );
}
