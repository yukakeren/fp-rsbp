
import type {
  MaintenanceData,
  MaintenanceResponse,
} from "@/types/maintenance";

export async function fetchMaintenance(
  motorId: string,
  signal?: AbortSignal
): Promise<MaintenanceData> {
  const params = new URLSearchParams({
    motor: motorId,
  });

  const response = await fetch(
    `/api/maintenance?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
      signal,
    }
  );

  const result: MaintenanceResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Gagal mengambil jadwal perawatan."
    );
  }

  return result.data;
}

export function formatKilometer(
  value: number | null
): string {
  if (value === null) {
    return "Belum tersedia";
  }

  return `${value.toLocaleString("id-ID")} km`;
}

export function formatMaintenanceCost(
  value: number | null
): string {
  if (value === null) {
    return "Belum dicatat";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getVerificationLabel(
  status: string | null
): string {
  switch (status) {
    case "terverifikasi_referensi":
      return "Referensi buku pedoman";

    case "rekomendasi_teknis":
      return "Rekomendasi teknis";

    case "referensi_tersedia_perlu_validasi_model":
      return "Referensi sementara";

    default:
      return "Belum terverifikasi";
  }
}
