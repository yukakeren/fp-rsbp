import { createRepairOptions } from "@/lib/cost-estimation-api";
import type { CostAction, CostPart, CostWorkshop, RepairOption } from "@/types/cost-estimation";
import type { Workshop, WorkshopService } from "@/types/workshop";

export interface RawWorkshopService extends WorkshopService {
  jumlahKebutuhan: number;
  sukuCadang: CostPart[];
  cakupanDurasi: string | null;
  cakupanBiaya: string | null;
}

export interface WorkshopWithRawServices extends Omit<Workshop, "layanan"> {
  layanan: RawWorkshopService[];
}

function estimateService(
  workshop: WorkshopWithRawServices,
  service: RawWorkshopService
): RepairOption[] {
  // Tarif tidak diketahui bukan berarti gratis.
  if (service.biayaJasa === null ||
      !Number.isFinite(service.biayaJasa) ||
      service.biayaJasa < 0 ||
      !Number.isFinite(service.jumlahKebutuhan) ||
      service.jumlahKebutuhan < 0) {
    return [];
  }

  const costWorkshop: CostWorkshop = {
    id: workshop.id,
    nama: workshop.nama,
    alamat: workshop.alamat,
    kota: workshop.kota,
    biayaJasa: service.biayaJasa,
    cakupan: service.cakupan,
    jenisTarif: service.jenisTarif,
    statusLayanan: service.statusLayanan,
  };

  const action: CostAction = {
    id: service.id,
    nama: service.nama,
    durasi: service.durasi,
    cakupanDurasi: service.cakupanDurasi,
    cakupanBiaya: service.cakupanBiaya,
    jumlahKebutuhan: service.jumlahKebutuhan,
    sukuCadang: service.sukuCadang,
    bengkel: [costWorkshop],
  };

  // Gunakan aturan yang sama seperti Q02: satu part alternatif,
  // cek IDR, kuantitas, cakupan biaya, serta total yang belum lengkap.
  return createRepairOptions(action, costWorkshop);
}

export function enrichWorkshopEstimates(raw: WorkshopWithRawServices): Workshop {
  return {
    ...raw,
    layanan: raw.layanan.map(service => ({
      id: service.id,
      nama: service.nama,
      biayaJasa: service.biayaJasa,
      cakupan: service.cakupan,
      jenisTarif: service.jenisTarif,
      statusLayanan: service.statusLayanan,
      durasi: service.durasi,
      estimasi: estimateService(raw, service),
    })),
  };
}
