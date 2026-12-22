
import type {
  MotorcycleProfile,
  MaintenanceHistory,
  MaintenanceConfirmation,
} from "@/types/maintenance";

const STORAGE_KEYS = {
  profile: "motorcare_motorcycle_profile",
  history: "motorcare_maintenance_history",
  confirmations: "motorcare_maintenance_confirmations",
};

function readStorage<T>(
  key: string,
  fallback: T
): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const value = window.localStorage.getItem(key);

    if (!value) {
      return fallback;
    }

    return JSON.parse(value) as T;
  } catch (error) {
    console.error("Storage read error:", error);
    return fallback;
  }
}

function writeStorage<T>(
  key: string,
  value: T
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      key,
      JSON.stringify(value)
    );
  } catch (error) {
    console.error("Storage write error:", error);

    throw new Error(
      "Data gagal disimpan pada browser."
    );
  }
}

// ========================================
// MOTORCYCLE PROFILE
// ========================================

export function getMotorcycleProfile():
  MotorcycleProfile | null {
  return readStorage<MotorcycleProfile | null>(
    STORAGE_KEYS.profile,
    null
  );
}

export function saveMotorcycleProfile(
  profile: MotorcycleProfile
): void {
  writeStorage(STORAGE_KEYS.profile, profile);
}

export function removeMotorcycleProfile(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(
    STORAGE_KEYS.profile
  );
}

// ========================================
// MAINTENANCE HISTORY
// ========================================

export function getMaintenanceHistory(
  profileId?: string
): MaintenanceHistory[] {
  const history = readStorage<MaintenanceHistory[]>(
    STORAGE_KEYS.history,
    []
  );

  if (!Array.isArray(history)) {
    return [];
  }

  if (!profileId) {
    return history;
  }

  return history.filter(
    (item) => item.profileId === profileId
  );
}

export function saveMaintenanceHistory(
  history: MaintenanceHistory[]
): void {
  writeStorage(STORAGE_KEYS.history, history);
}

export function addMaintenanceHistory(
  item: MaintenanceHistory
): void {
  const history = getMaintenanceHistory();

  saveMaintenanceHistory([
    item,
    ...history.filter(
      (existing) => existing.id !== item.id
    ),
  ]);
}

export function removeMaintenanceHistory(
  id: string
): void {
  const history = getMaintenanceHistory();

  saveMaintenanceHistory(
    history.filter((item) => item.id !== id)
  );
}

// ========================================
// MAINTENANCE CONFIRMATION
// ========================================

export function getMaintenanceConfirmations(
  profileId?: string
): MaintenanceConfirmation[] {
  const confirmations = readStorage<
    MaintenanceConfirmation[]
  >(
    STORAGE_KEYS.confirmations,
    []
  );

  if (!Array.isArray(confirmations)) {
    return [];
  }

  if (!profileId) {
    return confirmations;
  }

  return confirmations.filter(
    (item) => item.profileId === profileId
  );
}

export function saveMaintenanceConfirmation(
  confirmation: MaintenanceConfirmation
): void {
  const confirmations =
    getMaintenanceConfirmations();

  const updated = confirmations.filter(
    (item) =>
      !(
        item.profileId === confirmation.profileId &&
        item.jadwalId === confirmation.jadwalId
      )
  );

  writeStorage(STORAGE_KEYS.confirmations, [
    ...updated,
    confirmation,
  ]);
}

export function removeMaintenanceConfirmation(
  profileId: string,
  jadwalId: string
): void {
  const confirmations =
    getMaintenanceConfirmations();

  writeStorage(
    STORAGE_KEYS.confirmations,
    confirmations.filter(
      (item) =>
        !(
          item.profileId === profileId &&
          item.jadwalId === jadwalId
        )
    )
  );
}

// ========================================
// CLEAR MOTORCYCLE DATA
// ========================================

export function clearMotorcycleData(): void {
  if (typeof window === "undefined") {
    return;
  }

  Object.values(STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });
}