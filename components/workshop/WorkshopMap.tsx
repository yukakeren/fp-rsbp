
import {
  MapPin,
  ExternalLink,
  Navigation,
} from "lucide-react";

import {
  getMapEmbedUrl,
  getWorkshopCoordinates,
  getWorkshopDisplayName,
  formatDistance,
} from "@/lib/workshop-api";

import type {
  Workshop,
} from "@/types/workshop";

interface WorkshopMapProps {
  workshop: Workshop;
}

export default function WorkshopMap({
  workshop,
}: WorkshopMapProps) {
  const displayName =
    getWorkshopDisplayName(workshop);

  const mapUrl =
    getMapEmbedUrl(workshop);

  const coordinates =
    getWorkshopCoordinates(workshop);

  const googleMapsUrl =
    "https://www.google.com/maps/search/?api=1" +
    "&query=" +
    encodeURIComponent(coordinates);

  const hasCoordinates =
    workshop.latitude !== null &&
    workshop.longitude !== null &&
    Number.isFinite(workshop.latitude) &&
    Number.isFinite(workshop.longitude);

  const hasDistance =
    workshop.jarakKm !== null &&
    Number.isFinite(workshop.jarakKm);

  return (
    <section className="overflow-hidden rounded-[28px] border border-line bg-card p-4 shadow-sm">

      {/* Map Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin
            size={19}
            className="text-brand"
          />

          <h2 className="font-bold text-ink">
            Peta Lokasi Bengkel
          </h2>
        </div>

        {hasDistance && (
          <span className="flex items-center gap-1.5 rounded-full bg-peach px-3 py-1.5 text-xs font-semibold text-brand-dark">
            <Navigation size={13} />

            {formatDistance(workshop.jarakKm)}
          </span>
        )}
      </div>

      {/* Google Maps Embed */}
      <div className="overflow-hidden rounded-[20px] border border-line bg-sand">
        <iframe
          key={workshop.id}
          title={`Peta lokasi ${displayName}`}
          src={mapUrl}
          className="h-[340px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer"
          allowFullScreen
        />
      </div>

      {/* Location Information */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">
            {displayName}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-body">
            {workshop.alamat}, {workshop.kota}
          </p>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-dark hover:underline"
        >
          Buka Maps

          <ExternalLink size={13} />
        </a>
      </div>

      {/* Coordinate Status */}
      <div className="mt-3 rounded-xl bg-cream px-3 py-2">
        <p className="text-xs leading-relaxed text-body"> 
        </p>
      </div>
    </section>
  );
}
