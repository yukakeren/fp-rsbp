
import {
  Navigation,
  MapPin,
  Clock3,
  Phone,
  Wrench,
  Info,
  ExternalLink,
} from "lucide-react";

import {
  formatRupiah,
  formatDistance,
  getDirectionsUrl,
  getWorkshopDisplayName,
} from "@/lib/workshop-api";

import type {
  Workshop,
  WorkshopService,
} from "@/types/workshop";

import type { RepairOption } from "@/types/cost-estimation";
import { getComparableTotal } from "@/lib/workshop-comparison";

interface WorkshopDetailProps {
  workshop: Workshop;
  services: WorkshopService[];
  comparison?: boolean;
  estimate?: RepairOption | null;
}

function WorkshopIllustration() {
  return (
    <svg
      viewBox="0 0 600 210"
      className="h-32 w-full sm:h-36"
      role="img"
      aria-label="Ilustrasi bengkel sepeda motor"
    >
      {/* Background */}
      <rect
        width="600"
        height="210"
        rx="20"
        fill="var(--color-sand)"
      />

      <circle
        cx="520"
        cy="42"
        r="24"
        fill="var(--color-peach)"
      />

      {/* Ground */}
      <path
        d="M0 183 H600 V210 H0 Z"
        fill="var(--color-line)"
      />

      {/* Workshop Building */}
      <rect
        x="100"
        y="65"
        width="400"
        height="118"
        rx="5"
        fill="var(--color-card)"
      />

      {/* Roof */}
      <path
        d="M80 65 L300 15 L520 65 Z"
        fill="var(--color-brand)"
      />

      {/* Sign */}
      <rect
        x="215"
        y="38"
        width="170"
        height="30"
        rx="7"
        fill="var(--color-card)"
      />

      <text
        x="300"
        y="58"
        textAnchor="middle"
        fontSize="14"
        fontWeight="bold"
        fill="var(--color-ink)"
      >
        MOTOR WORKSHOP
      </text>

      {/* Garage Door */}
      <rect
        x="125"
        y="88"
        width="235"
        height="95"
        rx="4"
        fill="var(--color-body)"
      />

      <rect
        x="135"
        y="98"
        width="215"
        height="85"
        fill="var(--color-control)"
      />

      {/* Windows */}
      <rect
        x="390"
        y="90"
        width="85"
        height="45"
        rx="5"
        fill="var(--color-peach)"
      />

      <path
        d="M432 90 V135 M390 112 H475"
        stroke="var(--color-body)"
        strokeWidth="3"
      />

      {/* Motorcycle Wheels */}
      <circle
        cx="180"
        cy="166"
        r="19"
        fill="var(--color-ink)"
      />

      <circle
        cx="180"
        cy="166"
        r="8"
        fill="var(--color-control)"
      />

      <circle
        cx="285"
        cy="166"
        r="19"
        fill="var(--color-ink)"
      />

      <circle
        cx="285"
        cy="166"
        r="8"
        fill="var(--color-control)"
      />

      {/* Motorcycle Body */}
      <path
        d="M180 151 L210 126 L251 129 L270 150 L285 151 L275 165 L212 165 Z"
        fill="var(--color-brand)"
      />

      <rect
        x="207"
        y="118"
        width="49"
        height="11"
        rx="5"
        fill="var(--color-ink)"
      />

      <path
        d="M271 148 L260 113 L275 108"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Tool Cabinet */}
      <rect
        x="398"
        y="145"
        width="65"
        height="38"
        rx="4"
        fill="var(--color-brand)"
      />

      <path
        d="M408 157 H453 M408 170 H453"
        stroke="var(--color-card)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function WorkshopDetail({
  workshop,
  services,
  comparison = false,
  estimate = null,
}: WorkshopDetailProps) {
  const displayName =
    getWorkshopDisplayName(workshop);

  const hasDistance =
    workshop.jarakKm !== null &&
    Number.isFinite(workshop.jarakKm);

  const membershipPending =
    workshop.statusKeanggotaanAhass ===
    "perlu_konfirmasi";

  return (
    <section className="rounded-[26px] border border-line bg-card p-5 shadow-sm">

      <div className="overflow-hidden rounded-[20px] bg-sand">
        <WorkshopIllustration />
      </div>
      <p className="mb-3 mt-1.5 text-center text-[11px] text-body">
        Ilustrasi bengkel
      </p>

      {/* Workshop Identity */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="min-w-0 flex-1 text-xl font-extrabold leading-snug text-ink">
          {displayName}
        </h2>

        {workshop.jaringan === "AHASS" && (
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              membershipPending
                ? "bg-sand text-body"
                : "bg-leaf/10 text-leaf"
            }`}
          >
            {membershipPending
              ? "AHASS · Perlu Konfirmasi"
              : "AHASS Honda"}
          </span>
        )}
      </div>

      {/* Address */}
      <div className="mt-3 flex items-start gap-2">
        <MapPin
          size={17}
          className="mt-0.5 shrink-0 text-brand"
        />

        <p className="text-sm leading-relaxed text-body">
          {workshop.alamat}, {workshop.kota}
        </p>
      </div>

      {/* Distance */}
      {hasDistance && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-peach px-3 py-2.5">
          <Navigation
            size={17}
            className="text-brand-dark"
          />

          <span className="text-sm font-semibold text-brand-dark">
            {formatDistance(workshop.jarakKm)}
            {" "}dari lokasi Anda
          </span>
        </div>
      )}

      {/* Workshop Information */}
      <div className="mt-4 grid grid-cols-2 gap-4 border-y border-line py-4">

        <div>
          <div className="flex items-center gap-1.5 text-xs text-body">
            <Clock3
              size={15}
              className="text-brand"
            />

            Jam Operasional
          </div>

          <p className="mt-1 text-sm font-medium text-ink">
            Belum terkonfirmasi
          </p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-body">
            <Phone
              size={15}
              className="text-brand"
            />

            Kontak Bengkel
          </div>

          <p className="mt-1 text-sm font-medium text-ink">
            Belum tersedia
          </p>
        </div>
      </div>

      {comparison ? (
        <div className="mt-4 space-y-3">
          <h3 className="font-bold text-ink">Rincian Estimasi Perbaikan</h3>
          <p className="text-sm font-semibold text-ink">{services[0]?.nama ?? "Tindakan belum tersedia"}</p>
          <div className="space-y-3 rounded-xl border border-line bg-cream p-3">
            {estimate?.part ? (
              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{estimate.part.nama} · {estimate.part.nomorPart ?? estimate.part.id}</p>
                  <p className="text-xs text-body">Jumlah: {estimate.part.jumlah ?? "Belum tersedia"}</p>
                </div>
                <p className="shrink-0 font-semibold text-ink">{estimate.biayaPart === null ? "Belum lengkap" : formatRupiah(estimate.biayaPart)}</p>
              </div>
            ) : estimate?.id !== "service-only" && (
              <p className="text-sm text-body">Kebutuhan atau biaya part belum lengkap untuk pilihan ini.</p>
            )}
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-body">Estimasi jasa</span>
              <span className="font-semibold text-ink">{services[0]?.biayaJasa != null ? formatRupiah(services[0].biayaJasa) : "Belum tersedia"}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <span className="text-sm font-semibold text-ink">{estimate?.id === "service-only" ? "Total jasa tercatat" : "Total Estimasi"}</span>
              <span className="text-2xl font-extrabold text-ink">{getComparableTotal(estimate) === null ? "Belum lengkap" : formatRupiah(getComparableTotal(estimate)!)}</span>
            </div>
          </div>
          {services[0]?.cakupan && <p className="text-xs leading-relaxed text-body">Cakupan biaya: {services[0].cakupan}</p>}
          <p className="text-xs leading-relaxed text-body">{estimate?.catatan ?? "Estimasi untuk pilihan part ini belum tersedia di bengkel tersebut."}</p>
        </div>
      ) : (
      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench
              size={18}
              className="text-brand"
            />

            <h3 className="font-bold text-ink">
              Referensi Layanan
            </h3>
          </div>

          <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-body">
            {services.length} layanan
          </span>
        </div>

        {services.length > 0 ? (
          <div className="mt-3 max-h-[240px] space-y-2 overflow-y-auto pr-1">
            {services.map((service) => (
              <div
                key={service.id}
                className="rounded-xl border border-line bg-cream p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 text-sm font-semibold text-ink">
                    {service.nama}
                  </p>

                  <p className="shrink-0 text-sm font-bold text-brand-dark">
                    {service.biayaJasa !== null
                      ? formatRupiah(
                          service.biayaJasa
                        )
                      : "Belum tersedia"}
                  </p>
                </div>

                {service.cakupan && (
                  <p className="mt-1 text-xs leading-relaxed text-body">
                    {service.cakupan}
                  </p>
                )}

                {service.durasi !== null && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-body">
                    <Clock3 size={13} />

                    Durasi referensi:{" "}
                    {service.durasi} menit
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl bg-cream p-4 text-sm text-body">
            Tidak ada layanan yang sesuai
            dengan filter saat ini.
          </p>
        )}
      </div>

      )}

      {/* Information Disclaimer */}
      <div className="mt-4 flex items-start gap-2 rounded-xl bg-sand p-3">
        <Info
          size={17}
          className="mt-0.5 shrink-0 text-brand-dark"
        />

        <p className="text-xs leading-relaxed text-body">
          Biaya jasa merupakan estimasi simulasi,
          bukan tarif resmi bengkel. {comparison && "Harga part adalah referensi, bukan harga atau stok aktual. "}Ketersediaan
          layanan dan status operasional perlu
          dikonfirmasi sebelum melakukan servis.
        </p>
      </div>

      {/* Directions Button */}
      <a
        href={getDirectionsUrl(workshop)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
      >
        <Navigation size={17} />

        Petunjuk Arah

        <ExternalLink size={14} />
      </a>

      {/* Data Source */}
      {workshop.sumberUrl && (
        <a
          href={workshop.sumberUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-1.5 text-xs text-body hover:text-brand-dark hover:underline"
        >
          Lihat sumber data bengkel

          <ExternalLink size={12} />
        </a>
      )}
    </section>
  );
}
