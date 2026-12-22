
import type {
  MotorcycleProfile,
  MaintenanceSchedule,
  MaintenanceHistory,
  MaintenanceConfirmation,
  MaintenanceStatus,
} from "@/types/maintenance";

export interface MaintenanceResult {
  schedule: MaintenanceSchedule;
  status: MaintenanceStatus;
  confirmed: boolean;
  intervalKm: number | null;
  usedKm: number | null;
  remainingKm: number | null;
  nextDueKm: number | null;
  progress: number | null;
  lastService: MaintenanceHistory | null;
}

export function getStatusLabel(
  status: MaintenanceStatus
): string {
  switch (status) {
    case "belum_jatuh_tempo":
      return "Belum Jatuh Tempo";

    case "mendekati_jadwal":
      return "Mendekati Jadwal";

    case "jatuh_tempo":
      return "Jatuh Tempo";

    case "perlu_konfirmasi":
      return "Perlu Konfirmasi";

    case "belum_ada_riwayat":
      return "Belum Ada Riwayat";

    default:
      return "Data Tidak Lengkap";
  }
}

export function getStatusColor(
  status: MaintenanceStatus
): string {
  switch (status) {
    case "belum_jatuh_tempo":
      return "bg-green-50 text-green-700";

    case "mendekati_jadwal":
      return "bg-amber-50 text-amber-700";

    case "jatuh_tempo":
      return "bg-red-50 text-red-700";

    case "perlu_konfirmasi":
      return "bg-orange-50 text-orange-700";

    default:
      return "bg-gray-100 text-gray-600";
  }
}

export function getProgressColor(
  status: MaintenanceStatus
): string {
  switch (status) {
    case "belum_jatuh_tempo":
      return "bg-leaf";

    case "mendekati_jadwal":
      return "bg-amber-500";

    case "jatuh_tempo":
      return "bg-red-500";

    default:
      return "bg-gray-300";
  }
}

function getLatestService(
  profile: MotorcycleProfile,
  schedule: MaintenanceSchedule,
  history: MaintenanceHistory[]
): MaintenanceHistory | null {
  return (
    history
      .filter((item) => {
        if (
          item.profileId !== profile.id ||
          item.komponenId !== schedule.komponen.id ||
          !Number.isFinite(item.odometer) ||
          item.odometer < 0 ||
          item.odometer > profile.odometer
        ) {
          return false;
        }

        // Penggantian juga dapat menjadi
        // acuan pemeriksaan komponen.
        if (
          schedule.jenisPerawatan ===
          "pemeriksaan"
        ) {
          return (
            item.jenisPerawatan === "pemeriksaan" ||
            item.jenisPerawatan === "penggantian"
          );
        }

        return (
          item.jenisPerawatan ===
          schedule.jenisPerawatan
        );
      })
      .sort(
        (a, b) =>
          b.odometer - a.odometer ||
          b.tanggal.localeCompare(a.tanggal)
      )[0] ?? null
  );
}

function getNextCycleMilestone(
  odometer: number,
  cycle: number,
  offsets: number[]
): number | null {
  if (!Number.isFinite(cycle) || cycle <= 0) {
    return null;
  }

  const validOffsets = offsets
    .filter(
      (offset) =>
        Number.isFinite(offset) &&
        offset > 0 &&
        offset <= cycle
    )
    .sort((a, b) => a - b);

  if (!validOffsets.length) {
    return null;
  }

  const cycleStart =
    Math.floor(odometer / cycle) * cycle;

  const nextOffset = validOffsets.find(
    (offset) =>
      cycleStart + offset > odometer
  );

  if (nextOffset !== undefined) {
    return cycleStart + nextOffset;
  }

  return (
    cycleStart + cycle + validOffsets[0]
  );
}

export function calculateMaintenance(
  profile: MotorcycleProfile,
  schedule: MaintenanceSchedule,
  history: MaintenanceHistory[],
  confirmations: MaintenanceConfirmation[]
): MaintenanceResult {
  const confirmation = confirmations.find(
    (item) =>
      item.profileId === profile.id &&
      item.jadwalId === schedule.id &&
      item.intervalKm === schedule.intervalKm &&
      item.intervalBulan === schedule.intervalBulan
  );

  const confirmed =
    Boolean(confirmation) ||
    (
      schedule.bolehDigunakanOtomatis &&
      !schedule.perluKonfirmasi
    );

  const interval = schedule.intervalKm;

  const result: MaintenanceResult = {
    schedule,
    confirmed,
    intervalKm: interval,
    status: "data_tidak_lengkap",
    usedKm: null,
    remainingKm: null,
    nextDueKm: null,
    progress: null,
    lastService: null,
  };

  if (!confirmed) {
    return {
      ...result,
      status: "perlu_konfirmasi",
    };
  }

  if (
    interval === null ||
    !Number.isFinite(interval) ||
    interval <= 0 ||
    !Number.isFinite(profile.odometer) ||
    profile.odometer < 0
  ) {
    return result;
  }

  const lastService = getLatestService(
    profile,
    schedule,
    history
  );

  if (!lastService) {
    return {
      ...result,
      status: "belum_ada_riwayat",
    };
  }

  const usedKm =
    profile.odometer - lastService.odometer;

  let nextDueKm =
    lastService.odometer + interval;

  // Jadwal V-belt dengan siklus eksplisit.
  if (
    schedule.siklusKm !== null &&
    schedule.offsetSiklusKm.length > 0
  ) {
    const milestone = getNextCycleMilestone(
      lastService.odometer,
      schedule.siklusKm,
      schedule.offsetSiklusKm
    );

    if (milestone !== null) {
      nextDueKm = milestone;
    }
  }

  const effectiveInterval =
    nextDueKm - lastService.odometer;

  if (effectiveInterval <= 0) {
    return result;
  }

  const remainingKm =
    nextDueKm - profile.odometer;

  const progress =
    (usedKm / effectiveInterval) * 100;

  let status: MaintenanceStatus =
    "belum_jatuh_tempo";

  if (progress >= 100) {
    status = "jatuh_tempo";
  } else if (progress >= 80) {
    status = "mendekati_jadwal";
  }

  return {
    ...result,
    status,
    lastService,
    usedKm,
    remainingKm,
    nextDueKm,
    progress,
  };
}

export function calculateAllMaintenance(
  profile: MotorcycleProfile,
  schedules: MaintenanceSchedule[],
  history: MaintenanceHistory[],
  confirmations: MaintenanceConfirmation[]
): MaintenanceResult[] {
  return schedules.map((schedule) =>
    calculateMaintenance(
      profile,
      schedule,
      history,
      confirmations
    )
  );
}

export function getNextMaintenance(
  results: MaintenanceResult[]
): {
  nama: string;
  description: string;
} | null {
  const available = results
    .filter(
      (item) => item.remainingKm !== null
    )
    .sort(
      (a, b) =>
        (a.remainingKm ?? Infinity) -
        (b.remainingKm ?? Infinity)
    );

  const next = available[0];

  if (!next || next.remainingKm === null) {
    return null;
  }

  const remaining = next.remainingKm;

  return {
    nama: next.schedule.nama,
    description:
      remaining < 0
        ? `Melebihi jadwal ${Math.abs(
            remaining
          ).toLocaleString("id-ID")} km`
        : remaining === 0
          ? "Jatuh tempo sekarang"
          : `Dalam ${remaining.toLocaleString(
              "id-ID"
            )} km`,
  };
}
