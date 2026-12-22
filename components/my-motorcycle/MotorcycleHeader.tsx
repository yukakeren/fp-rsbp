
import { Bike } from "lucide-react";

export default function MotorcycleHeader() {
  return (
    <section className="space-y-3">
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-peach/60 px-4 py-2 text-sm font-semibold text-brand-dark">
        <Bike className="h-4 w-4" />
        Personal Motorcycle Care
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        My Motorcycle
      </h1>

      <p className="max-w-3xl text-sm leading-relaxed text-body sm:text-base">
        Kelola profil motormu, pantau jadwal
        perawatan, dan simpan riwayat servis
        dalam satu tempat agar perawatan
        kendaraan lebih terencana.
      </p>
    </section>
  );
}
