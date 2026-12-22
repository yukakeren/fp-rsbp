import type { RepairOption } from "@/types/cost-estimation";

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface WorkshopService {
  id: string;
  nama: string;
  biayaJasa: number | null;
  cakupan: string | null;
  jenisTarif: string | null;
  statusLayanan: string | null;
  durasi: number | null;

  // Q03: opsi biaya untuk tindakan ini, tidak dijumlahkan antar part alternatif.
  estimasi?: RepairOption[];
}

export interface Workshop {
  id: string;
  nama: string;
  jenis: string;
  jaringan: string | null;
  merek: string | null;
  alamat: string;
  kota: string;

  latitude: number | null;
  longitude: number | null;
  jarakKm: number | null;

  statusRating: string | null;
  statusOperasional: string | null;
  statusKoordinat: string | null;
  statusKeanggotaanAhass: string | null;
  sumberUrl: string | null;

  layanan: WorkshopService[];
}

export interface WorkshopResponse {
  success: boolean;
  total: number;
  data: Workshop[];
  message?: string;
}

export interface WorkshopFilterState {
  search: string;
  serviceId: string;
  city: string;
  maxBudget: number;
  radiusKm: number;
  sortBy: "name" | "price" | "distance";
}

export interface WorkshopServiceOption {
  id: string;
  nama: string;
}
