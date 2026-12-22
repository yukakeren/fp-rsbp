
import Link from "next/link";
import { Bike } from "lucide-react";

import type {
  MotorcycleProfile,
} from "@/types/maintenance";

import { MotorcycleIcon } from "./illustrations";

interface MotorProfileCardProps {
  profile: MotorcycleProfile | null;
  modelName: string;
}

export default function MotorProfileCard({
  profile,
  modelName,
}: MotorProfileCardProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-line bg-card p-6 lg:p-8">
      <h2 className="mb-4 text-2xl font-bold text-ink">
        Motor Saya
      </h2>

      {profile ? (
        <>
          {/* Area ilustrasi */}
          <div className="flex h-32 items-center justify-center rounded-xl bg-sand">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-card p-1.5">
              <MotorcycleIcon />
            </span>
          </div>

          {/* Informasi motor */}
          <h3 className="mt-4 font-semibold text-ink">
            {modelName}
          </h3>

          <p className="mt-1 text-sm text-body">
            Tahun {profile.tahunProduksi}
          </p>

          <div className="my-4 border-t border-line" />

          {/* Odometer */}
          <p className="text-xs text-body">
            Odometer saat ini
          </p>

          <p className="mt-1 text-2xl font-bold text-ink">
            {profile.odometer.toLocaleString("id-ID")} km
          </p>

          <Link
            href="/my-motorcycle"
            className="mt-4 text-sm font-semibold text-brand-dark underline"
          >
            Lihat Profil Motor →
          </Link>
        </>
      ) : (
        <>
          {/* Empty state */}
          <div className="flex flex-1 items-center gap-4 rounded-xl border border-dashed border-line bg-cream p-5">
            <span className="shrink-0 rounded-full bg-sand p-4 text-brand-dark">
              <Bike size={28} />
            </span>

            <div>
              <p className="font-semibold text-ink">
                Belum ada profil motor.
              </p>

              <p className="mt-1 text-sm text-body">
                Tambahkan data motor matic Honda
                milikmu untuk mendapatkan pengingat
                servis yang sesuai.
              </p>
            </div>
          </div>

          <Link
            href="/my-motorcycle"
            className="mt-6 self-start rounded-full bg-brand px-5 py-3 text-sm font-semibold text-ink"
          >
            Tambahkan Motor
          </Link>
        </>
      )}
    </section>
  );
}
