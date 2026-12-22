
export interface MaintenanceMotor {
  id: string;
  model: string;
  kodeModel: string;
  tahun: string;
  tipe: string;
  cc: number;
}

export interface MaintenanceComponent {
  id: string;
  nama: string;
}

export interface MaintenanceSchedule {
  id: string;
  nama: string;
  jenisPerawatan: string;

  komponen: MaintenanceComponent;

  intervalKm: number | null;
  intervalAwalKm: number | null;
  intervalBulan: number | null;
  intervalAwalBulan: number | null;

  siklusKm: number | null;
  offsetSiklusKm: number[];

  tahunReferensi: number | null;
  kodeModelReferensi: string | null;
  kodeModelTarget: string | null;
  rentangTahunTarget: string | null;

  statusVerifikasi: string | null;
  statusValidasiCakupan: string | null;
  modePenggunaan: string | null;

  perluKonfirmasi: boolean;
  bolehDigunakanOtomatis: boolean;

  sumberUrl: string | null;
  sumberPendukungUrl: string | null;
  halamanReferensi: string | null;

  catatan: string | null;
}

export interface MaintenanceData {
  motor: MaintenanceMotor;
  jadwal: MaintenanceSchedule[];
}

export interface MaintenanceResponse {
  success: boolean;
  total: number;
  data: MaintenanceData;
  message?: string;
}

export interface MotorcycleProfile {
  id: string;
  motorId: string;
  tahunProduksi: number;
  nomorPolisi: string;
  odometer: number;
  tanggalMulaiPenggunaan: string | null;
  updatedAt: string;
}

export interface MaintenanceConfirmation {
  profileId: string;
  jadwalId: string;
  confirmedAt: string;
  intervalKm: number | null;
  intervalBulan: number | null;
}

export interface MaintenanceHistory {
  id: string;
  profileId: string;
  tanggal: string;
  odometer: number;
  namaBengkel: string;
  komponenId: string;
  namaKomponen: string;
  jenisPerawatan: string;
  biaya: number | null;
  catatan: string;
}

export type MaintenanceStatus =
  | "belum_jatuh_tempo"
  | "mendekati_jadwal"
  | "jatuh_tempo"
  | "perlu_konfirmasi"
  | "belum_ada_riwayat"
  | "data_tidak_lengkap";
