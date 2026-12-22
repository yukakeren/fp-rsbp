import type { MotorcycleProfile, MaintenanceHistory } from "@/types/maintenance";
import type { MaintenanceResult } from "@/lib/maintenance-utils";
import type { InsightResponse } from "@/types/insights";

export interface MaintenancePriorityRequest {
  motorId: string;
  odometer: number;
  history: { jadwalId: string; km: number }[];
  confirmedScheduleIds: string[];
}

export interface PriorityPart {
  namaPart: string;
  nomorPart: string | null;
  hargaSatuan: number | null;
  jumlah: number | null;
  subtotal: number | null;
}

export interface PriorityPrice {
  idJadwal: string;
  alternatifPart: PriorityPart[];
  estimasiMinimum: number | null;
  estimasiMaksimum: number | null;
  keteranganBiaya: string | null;
}

// Send only what Q08 expects, not license plate, service shop, dates, notes.
// Select the latest valid service independently of confirmation status.
export function buildMaintenancePriorityRequest(profile: MotorcycleProfile,
  results: readonly MaintenanceResult[], history: readonly MaintenanceHistory[]): MaintenancePriorityRequest {
  const scheduleHistory = results.flatMap(({ schedule }) => {
    const eligible = history.filter(record => record.profileId === profile.id &&
      record.komponenId === schedule.komponen.id &&
      Number.isFinite(record.odometer) && record.odometer >= 0 && record.odometer <= profile.odometer &&
      (record.jenisPerawatan === schedule.jenisPerawatan ||
        (schedule.jenisPerawatan === "pemeriksaan" && record.jenisPerawatan === "penggantian")));
    if (!eligible.length) return [];
    return [{ jadwalId: schedule.id, km: Math.max(...eligible.map(record => record.odometer)) }];
  }).sort((a,b) => a.jadwalId.localeCompare(b.jadwalId));
  return {
    motorId: profile.motorId,
    odometer: profile.odometer,
    history: scheduleHistory,
    confirmedScheduleIds: results.filter(r => r.confirmed).map(r => r.schedule.id).sort(),
  };
}

function nonNegative(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

export function readPriorityPrices(response: InsightResponse): PriorityPrice[] {
  if (!response.success) throw new Error(response.message);
  const section = response.data.find(s => s.id === "Q08");
  if (response.queryId !== "Q08" || !section || !Array.isArray(section.rows)) throw new Error("Format hasil Q08 tidak sesuai.");
  return section.rows.map(row => {
    if (typeof row.idJadwal !== "string" || !Array.isArray(row.alternatifPart)) throw new Error("Data biaya Q08 tidak lengkap.");
    const alternatives = row.alternatifPart.map((part: unknown): PriorityPart => {
      if (!part || typeof part !== "object") throw new Error("Format part Q08 tidak valid.");
      const item = part as Record<string, unknown>;
      if (typeof item.namaPart !== "string") throw new Error("Nama part Q08 tidak tersedia.");
      const quantity = nonNegative(item.jumlah);
      return {
        namaPart: item.namaPart,
        nomorPart: typeof item.nomorPart === "string" ? item.nomorPart : null,
        hargaSatuan: nonNegative(item.hargaSatuan),
        jumlah: quantity !== null && quantity > 0 ? quantity : null,
        subtotal: nonNegative(item.subtotal),
      };
    });
    const min = nonNegative(row.estimasiMinimum);
    const max = nonNegative(row.estimasiMaksimum);
    const valid = alternatives.length > 0 && min !== null && max !== null && min <= max;
    return {
      idJadwal: row.idJadwal,
      alternatifPart: alternatives,
      estimasiMinimum: valid ? min : null,
      estimasiMaksimum: valid ? max : null,
      keteranganBiaya: typeof row.keteranganBiaya === "string" ? row.keteranganBiaya : null,
    };
  });
}

// Use the already-calculated reminder status/progress, including its
// explicit cycle milestones. Q08 uses regular km intervals only.
export function sortMaintenancePriority(results: readonly MaintenanceResult[]): MaintenanceResult[] {
  return [...results].sort((a,b) => {
    const progressA = a.progress !== null && Number.isFinite(a.progress) ? a.progress : -Infinity;
    const progressB = b.progress !== null && Number.isFinite(b.progress) ? b.progress : -Infinity;
    if (progressA !== progressB) return progressB - progressA;
    return (a.remainingKm ?? Infinity) - (b.remainingKm ?? Infinity) || a.schedule.id.localeCompare(b.schedule.id);
  });
}

export function formatPartRange(price: PriorityPrice | undefined): string {
  if (!price || price.estimasiMinimum === null || price.estimasiMaksimum === null) return "Belum tersedia";
  const format = (num: number) => `Rp ${num.toLocaleString("id-ID")}`;
  return price.estimasiMinimum === price.estimasiMaksimum ? format(price.estimasiMinimum) : `${format(price.estimasiMinimum)}–${format(price.estimasiMaksimum)}`;
}
