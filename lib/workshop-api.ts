
import type {
  Workshop,
  WorkshopService,
  WorkshopResponse,
  WorkshopFilterState,
  WorkshopServiceOption,
  UserLocation,
} from "@/types/workshop";

export async function fetchWorkshops(
  motorId: string,
  faultId?: string,
  signal?: AbortSignal,
  location?: UserLocation | null
): Promise<Workshop[]> {
  const params = new URLSearchParams({
    motorId,
  });

  if (faultId) {
    params.set("faultId", faultId);
  }

  if (location) {
    params.set(
      "latitude",
      String(location.latitude)
    );

    params.set(
      "longitude",
      String(location.longitude)
    );
  }

  const response = await fetch(
    `/api/workshops?${params.toString()}`,
    {
      cache: "no-store",
      signal,
    }
  );

  const result: WorkshopResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Gagal mengambil data bengkel."
    );
  }

  return result.data;
}

export function formatRupiah(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

export function formatDistance(
  distance: number | null
): string {
  if (
    distance === null ||
    !Number.isFinite(distance) ||
    distance < 0
  ) {
    return "Jarak belum tersedia";
  }

  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }

  return `${distance.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} km`;
}

export function getWorkshopDisplayName(
  workshop: Workshop
): string {
  const name = workshop.nama.trim();

  if (
    workshop.jaringan === "AHASS" &&
    !name.toLowerCase().includes("ahass")
  ) {
    return `AHASS ${name}`;
  }

  return name;
}

export function getMatchingServices(
  workshop: Workshop,
  filters: WorkshopFilterState
): WorkshopService[] {
  return workshop.layanan.filter((service) => {
    const matchesService =
      !filters.serviceId ||
      service.id === filters.serviceId;

    const matchesBudget =
      filters.maxBudget === 0 ||
      (
        service.biayaJasa !== null &&
        Number.isFinite(service.biayaJasa) &&
        service.biayaJasa >= 0 &&
        service.biayaJasa <= filters.maxBudget
      );

    return matchesService && matchesBudget;
  });
}

export function getLowestPrice(
  services: WorkshopService[]
): number | null {
  const prices = services
    .map((service) => service.biayaJasa)
    .filter(
      (price): price is number =>
        price !== null &&
        Number.isFinite(price) &&
        price >= 0
    );

  return prices.length > 0
    ? Math.min(...prices)
    : null;
}

export function getServiceOptions(
  workshops: Workshop[]
): WorkshopServiceOption[] {
  const services = new Map<string, string>();

  workshops.forEach((workshop) => {
    workshop.layanan.forEach((service) => {
      services.set(service.id, service.nama);
    });
  });

  return Array.from(services.entries())
    .map(([id, nama]) => ({
      id,
      nama,
    }))
    .sort((a, b) =>
      a.nama.localeCompare(b.nama, "id")
    );
}

export function filterWorkshops(
  workshops: Workshop[],
  filters: WorkshopFilterState
): Workshop[] {
  const search = filters.search
    .trim()
    .toLowerCase();

  const filtered = workshops.filter((workshop) => {
    const searchableText = [
      workshop.nama,
      workshop.jaringan,
      workshop.merek,
      workshop.alamat,
      workshop.kota,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      !search ||
      searchableText.includes(search);

    const matchesCity =
      !filters.city ||
      workshop.kota === filters.city;

    const matchesRadius =
      !filters.radiusKm ||
      (
        workshop.jarakKm !== null &&
        Number.isFinite(workshop.jarakKm) &&
        workshop.jarakKm <= filters.radiusKm
      );

    const matchesServices =
      getMatchingServices(
        workshop,
        filters
      ).length > 0;

    return (
      matchesSearch &&
      matchesCity &&
      matchesRadius &&
      matchesServices
    );
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === "distance") {
      const distanceA =
        a.jarakKm ?? Number.POSITIVE_INFINITY;

      const distanceB =
        b.jarakKm ?? Number.POSITIVE_INFINITY;

      if (distanceA !== distanceB) {
        return distanceA - distanceB;
      }
    }

    if (filters.sortBy === "price") {
      const priceA =
        getLowestPrice(
          getMatchingServices(a, filters)
        ) ?? Number.POSITIVE_INFINITY;

      const priceB =
        getLowestPrice(
          getMatchingServices(b, filters)
        ) ?? Number.POSITIVE_INFINITY;

      if (priceA !== priceB) {
        return priceA - priceB;
      }
    }

    return a.nama.localeCompare(b.nama, "id");
  });
}

export function getWorkshopLocation(
  workshop: Workshop
): string {
  return [
    workshop.nama,
    workshop.alamat,
    workshop.kota,
    "Indonesia",
  ]
    .filter(Boolean)
    .join(", ");
}

export function getWorkshopCoordinates(
  workshop: Workshop
): string {
  if (
    workshop.latitude !== null &&
    workshop.longitude !== null &&
    Number.isFinite(workshop.latitude) &&
    Number.isFinite(workshop.longitude)
  ) {
    return `${workshop.latitude},${workshop.longitude}`;
  }

  return getWorkshopLocation(workshop);
}

export function getMapEmbedUrl(
  workshop: Workshop
): string {
  const location =
    getWorkshopCoordinates(workshop);

  return (
    "https://maps.google.com/maps?q=" +
    encodeURIComponent(location) +
    "&z=16&output=embed"
  );
}

export function getDirectionsUrl(
  workshop: Workshop
): string {
  const destination =
    getWorkshopCoordinates(workshop);

  return (
    "https://www.google.com/maps/dir/?api=1" +
    "&destination=" +
    encodeURIComponent(destination)
  );
}