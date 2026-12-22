
export interface CostMotor {
  id: string;
  model: string;
  tahun: string;
  cc: number;
}

export interface CostFault {
  id: string;
  nama: string;
}

export interface CostWorkshop {
  id: string;
  nama: string;
  alamat: string | null;
  kota: string | null;
  biayaJasa: number;
  cakupan: string | null;
  jenisTarif: string | null;
  statusLayanan: string | null;
}

export interface CostPart {
  id: string;
  nama: string;
  merek: string | null;
  nomorPart: string | null;
  harga: number | null;
  mataUang: string | null;
  jumlah: number | null;
  mode: string | null;
  statusHarga: string | null;
}

export interface CostAction {
  id: string;
  nama: string;
  durasi: number | null;
  cakupanDurasi: string | null;
  cakupanBiaya: string | null;
  jumlahKebutuhan: number;
  bengkel: CostWorkshop[];
  sukuCadang: CostPart[];
}

export interface CostEstimationData {
  motor: CostMotor;
  kerusakan: CostFault;
  tindakan: CostAction[];
}

export interface CostEstimationResponse {
  success: boolean;
  data: CostEstimationData;
  message?: string;
}

export interface RepairOption {
  id: string;
  nama: string;
  deskripsi: string;
  part: CostPart | null;
  biayaPart: number | null;
  biayaJasa: number;
  total: number | null;
  catatan: string;
}
