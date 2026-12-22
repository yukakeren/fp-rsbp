
import type {
  CostAction,
  CostWorkshop,
  CostEstimationData,
  CostEstimationResponse,
  RepairOption,
} from "@/types/cost-estimation";

export async function fetchCostEstimation(
  motorId: string,
  faultId: string,
  signal?: AbortSignal
): Promise<CostEstimationData> {
  const params = new URLSearchParams({
    motorId,
    faultId,
  });

  const response = await fetch(
    `/api/cost-estimation?${params.toString()}`,
    {
      cache: "no-store",
      signal,
    }
  );

  const result: CostEstimationResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Gagal mengambil estimasi biaya."
    );
  }

  return result.data;
}

export function formatRupiah(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

export function createRepairOptions(
  action: CostAction,
  workshop: CostWorkshop
): RepairOption[] {
  const labor = workshop.biayaJasa;

  const coverage = (
    workshop.cakupan ?? ""
  ).toLowerCase();

  const separateParts =
    coverage.includes("part terpisah");

  const alternatives = action.sukuCadang.filter(
    (part) => part.mode === "alternatif"
  );

  const unsupportedMode = action.sukuCadang.some(
    (part) => part.mode !== "alternatif"
  );

  // Jangan menjumlahkan part jika cakupan tarif
  // belum jelas atau mode kebutuhan tidak didukung.
  if (
    action.jumlahKebutuhan > 0 &&
    (
      !separateParts ||
      unsupportedMode ||
      alternatives.length === 0
    )
  ) {
    return [
      {
        id: "partial-service",
        nama: "Estimasi Biaya Jasa",
        deskripsi: action.nama,
        part: null,
        biayaPart: null,
        biayaJasa: labor,
        total: null,
        catatan:
          "Total perbaikan belum dapat dihitung. " +
          "Cakupan jasa atau kebutuhan part " +
          "masih perlu dikonfirmasi.",
      },
    ];
  }

  // Tindakan tanpa kebutuhan part tercatat
  if (action.jumlahKebutuhan === 0) {
    return [
      {
        id: "service-only",
        nama: "Estimasi Layanan",
        deskripsi: action.nama,
        part: null,
        biayaPart: 0,
        biayaJasa: labor,
        total: labor,
        catatan:
          "Estimasi hanya untuk cakupan jasa " +
          "yang tercatat. Biaya tambahan " +
          "belum diperhitungkan.",
      },
    ];
  }

  // Setiap part alternatif menjadi pilihan terpisah
  return alternatives
    .map((part): RepairOption => {
      const validPrice =
        part.harga !== null &&
        Number.isFinite(part.harga) &&
        part.harga >= 0 &&
        part.mataUang === "IDR";

      const validQuantity =
        part.jumlah !== null &&
        Number.isFinite(part.jumlah) &&
        part.jumlah > 0;

      const partCost =
        validPrice && validQuantity
          ? part.harga! * part.jumlah!
          : null;

      return {
        id: part.id,
        nama: part.nama,
        deskripsi: [
          part.merek,
          part.nomorPart
            ? `Part #${part.nomorPart}`
            : null,
        ]
          .filter(Boolean)
          .join(" • "),
        part,
        biayaPart: partCost,
        biayaJasa: labor,
        total:
          partCost !== null
            ? labor + partCost
            : null,
        catatan:
          partCost !== null
            ? "Suku cadang kompatibel berdasarkan database."
            : "Harga atau jumlah kebutuhan belum lengkap.",
      };
    })
    .sort(
      (a, b) =>
        (a.total ?? Infinity) -
        (b.total ?? Infinity)
    );
}