
import {
  Bike,
  CalendarDays,
  Gauge,
  CreditCard,
  Pencil,
} from "lucide-react";

import type {
  MotorcycleProfile as Profile,
} from "@/types/maintenance";

interface Props {
  profile: Profile;
  modelName: string;
  onEdit: () => void;
}

export default function MotorcycleProfile({
  profile,
  modelName,
  onEdit,
}: Props) {
  return (
    <section className="h-full rounded-3xl border border-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">
          Motorcycle Profile
        </h2>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border border-brand px-3 py-2 text-sm font-semibold text-brand-dark transition hover:bg-peach"
        >
          <Pencil className="h-4 w-4" />
          Edit Profile
        </button>
      </div>

      <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row">
        <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl bg-peach">
          <Bike
            className="h-20 w-20 text-brand-dark"
            strokeWidth={1.3}
          />
        </div>

        <div className="w-full space-y-3">
          <h3 className="text-xl font-extrabold text-ink">
            {modelName}
          </h3>

          <div className="flex items-center gap-2 text-sm text-body">
            <CalendarDays className="h-4 w-4 text-brand-dark" />
            Tahun {profile.tahunProduksi}
          </div>

          <div className="flex items-center gap-2 text-sm text-body">
            <CreditCard className="h-4 w-4 text-brand-dark" />
            {profile.nomorPolisi ||
              "Nomor polisi belum diisi"}
          </div>

          <div className="flex items-center gap-2 text-sm text-body">
            <Gauge className="h-4 w-4 text-brand-dark" />
            {profile.odometer.toLocaleString(
              "id-ID"
            )}{" "}
            km
          </div>
        </div>
      </div>
    </section>
  );
}
