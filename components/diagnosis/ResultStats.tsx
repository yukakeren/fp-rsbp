
import {
  ClipboardList,
  AlertCircle,
  Target,
  ShieldAlert,
} from "lucide-react";

import {
  calculateMatchPercentage,
} from "@/lib/diagnosis-api";

import type {
  KandidatKerusakan,
} from "@/types/diagnosis";

interface ResultStatsProps {
  symptomCount: number;
  items: KandidatKerusakan[];
}

export default function ResultStats({
  symptomCount,
  items,
}: ResultStatsProps) {
  const candidates = [...items].sort(
    (a, b) => b.skor - a.skor
  );

  const highest = candidates[0];

  const highestPercentage = highest
    ? calculateMatchPercentage(
        highest.skor,
        symptomCount
      )
    : 0;

  const stats = [
    {
      label: "Gejala Teridentifikasi",
      value: symptomCount.toString(),
      description: "Gejala terkonfirmasi",
      icon: ClipboardList,
      color: "text-brand-dark",
      background: "bg-peach",
    },
    {
      label: "Kemungkinan Kerusakan",
      value: candidates.length.toString(),
      description: "Kandidat kerusakan",
      icon: AlertCircle,
      color: "text-brand-dark",
      background: "bg-peach",
    },
    {
      label: "Kecocokan Tertinggi",
      value: highest?.nama ?? "Belum ditemukan",
      description: highest
        ? `${highestPercentage}% Kecocokan`
        : "Belum ada kecocokan",
      icon: Target,
      color: "text-leaf",
      background: "bg-[#E5EEDB]",
    },
    {
      label: "Status Keseluruhan",
      value: "Perlu Pemeriksaan",
      description: "Hasil diagnosis awal",
      icon: ShieldAlert,
      color: "text-amber-700",
      background: "bg-[#FCE8C8]",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.label}
            className="rounded-2xl border border-line bg-card p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.background}`}
              >
                <Icon
                  size={22}
                  className={stat.color}
                />
              </div>

              <p className="text-sm font-medium text-body">
                {stat.label}
              </p>
            </div>

            <h3 className="mt-4 text-xl font-bold leading-snug text-ink">
              {stat.value}
            </h3>

            <p
              className={`mt-2 text-sm font-medium ${stat.color}`}
            >
              {stat.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}
