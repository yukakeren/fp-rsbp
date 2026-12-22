
export interface Motor {
  id: string;
  model: string;
  tipe: string;
  cc: number;
  tahun: string;
}

export interface Gejala {
  id: string;
  nama: string;
  kategori: string;
  deskripsi?: string;
}

export type Jawaban =
  | "ya"
  | "tidak"
  | "tidak_yakin";

export interface GejalaCocok {
  id: string;
  nama: string;
  bobot: number;
}

export interface KandidatKerusakan {
  id: string;
  nama: string;
  statusKeparahan: string | null;
  skor: number;
  gejalaCocok: GejalaCocok[];
}

export interface ApiResponse<T> {
  success: boolean;
  total: number;
  data: T[];
  message?: string;
}

export interface DiagnosisRequest {
  motorId: string;
  symptomIds: string[];
}

export interface DiagnosisResponse
  extends ApiResponse<KandidatKerusakan> {
  motorId: string;
}

// Detail komponen terdampak
export interface KomponenDetail {
  id: string;
  nama: string;
  kategori: string | null;
}

// Detail tindakan perbaikan
export interface TindakanDetail {
  id: string;
  nama: string;
  durasi: number | null;
  statusDurasi: string | null;
  cakupanDurasi: string | null;
}

// Detail suku cadang kompatibel
export interface SukuCadangDetail {
  id: string;
  nama: string;
  merek: string | null;
  nomorPart: string | null;
  hargaEstimasi: number | null;
  hargaReferensi: number | null;
  mataUang: string | null;
  statusHarga: string | null;
  jumlah: number | null;
  mode: string | null;
  tindakanId: string;
  tindakanNama: string;
}

// Detail risiko kerusakan lanjutan
export interface RisikoDetail {
  id: string;
  nama: string;
  catatan: string | null;
  bukti: string | null;

  // Informasi penelusuran Knowledge Graph (Q01)
  jumlahHop: number;
  jalur: string[];
  kondisi: (string | null)[];
  sumber: (string | null)[];
}

// Detail lengkap kerusakan
export interface KerusakanDetail {
  id: string;
  nama: string;
  bukti: string | null;
  statusKeparahan: string | null;
  statusTindakan: string | null;
  komponen: KomponenDetail[];
  tindakan: TindakanDetail[];
  sukuCadang: SukuCadangDetail[];
  risiko: RisikoDetail[];
}

export interface DiagnosisDetailResponse {
  success: boolean;
  data: KerusakanDetail;
  message?: string;
}
