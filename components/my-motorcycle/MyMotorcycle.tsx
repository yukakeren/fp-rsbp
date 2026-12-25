
"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Bike,
  CalendarClock,
  ClipboardList,
  Gauge,
  LoaderCircle,
  Plus,
  RefreshCw,
} from "lucide-react";

import MotorcycleHeader from "./MotorcycleHeader";
import MotorcycleProfile from "./MotorcycleProfile";
import MotorcycleStats from "./MotorcycleStats";
import EditProfileModal from "./EditProfileModal";
import MaintenanceReminder from "./MaintenanceReminder";
import MaintenancePriority from "./MaintenancePriority";
import MaintenanceRiskAlert from "./MaintenanceRiskAlert";
import MaintenanceHistory from "./MaintenanceHistory";
import ComponentConnections from "./ComponentConnections";
import AddMaintenanceModal from "./AddMaintenanceModal";

import {
  fetchMaintenance,
} from "@/lib/maintenance-api";

import {
  calculateAllMaintenance,
  getNextMaintenance,
} from "@/lib/maintenance-utils";

import {
  getMotorcycleProfile,
  saveMotorcycleProfile,
  getMaintenanceHistory,
  getMaintenanceConfirmations,
  saveMaintenanceConfirmation,
  removeMaintenanceConfirmation,
  addMaintenanceHistory,
  removeMaintenanceHistory,
} from "@/lib/motorcycle-storage";

import type {
  MotorcycleProfile as Profile,
  MaintenanceData,
  MaintenanceHistory as HistoryItem,
  MaintenanceConfirmation,
} from "@/types/maintenance";

export default function MyMotorcycle() {
  const [ready, setReady] =
    useState(false);

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [maintenance, setMaintenance] =
    useState<MaintenanceData | null>(null);

  const [history, setHistory] =
    useState<HistoryItem[]>([]);

  const [confirmations, setConfirmations] =
    useState<MaintenanceConfirmation[]>([]);

  const [showProfileModal, setShowProfileModal] =
    useState(false);

  const [showHistoryModal, setShowHistoryModal] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [storageError, setStorageError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  // ========================================
  // LOAD LOCAL DATA
  // ========================================

  useEffect(() => {
    const savedProfile =
      getMotorcycleProfile();

    setProfile(savedProfile);

    if (savedProfile) {
      setHistory(
        getMaintenanceHistory(
          savedProfile.id
        )
      );

      setConfirmations(
        getMaintenanceConfirmations(
          savedProfile.id
        )
      );
    }

    setReady(true);
  }, []);

  const motorId = profile?.motorId;

  // ========================================
  // LOAD MAINTENANCE FROM NEO4J
  // ========================================

  useEffect(() => {
    if (!motorId) return;

    const controller =
      new AbortController();

    setLoading(true);
    setError("");
    setMaintenance(null);

    fetchMaintenance(
      motorId,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setMaintenance(data);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil jadwal perawatan."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [motorId, retry]);

  // ========================================
  // MOTORCYCLE PROFILE
  // ========================================

  function handleSaveProfile(
    updatedProfile: Profile
  ) {
    saveMotorcycleProfile(updatedProfile);

    if (
      profile?.motorId !==
      updatedProfile.motorId
    ) {
      setMaintenance(null);
      setLoading(true);
      setError("");
    }

    setProfile(updatedProfile);

    setHistory(
      getMaintenanceHistory(
        updatedProfile.id
      )
    );

    setConfirmations(
      getMaintenanceConfirmations(
        updatedProfile.id
      )
    );

    setStorageError("");
    setShowProfileModal(false);
  }

  const currentMaintenance =
    maintenance?.motor.id === profile?.motorId
      ? maintenance
      : null;

  // ========================================
  // MAINTENANCE CONFIRMATION
  // ========================================

  function handleConfirmSchedule(
    scheduleId: string
  ) {
    if (!profile || !currentMaintenance) {
      return;
    }

    const schedule =
      currentMaintenance.jadwal.find(
        (item) => item.id === scheduleId
      );

    if (
      !schedule ||
      schedule.intervalKm === null ||
      schedule.intervalKm <= 0
    ) {
      return;
    }

    const confirmation: MaintenanceConfirmation = {
      profileId: profile.id,
      jadwalId: schedule.id,
      confirmedAt: new Date().toISOString(),
      intervalKm: schedule.intervalKm,
      intervalBulan: schedule.intervalBulan,
    };

    try {
      saveMaintenanceConfirmation(
        confirmation
      );

      setConfirmations(
        getMaintenanceConfirmations(
          profile.id
        )
      );

      setStorageError("");
    } catch {
      setStorageError(
        "Pengingat gagal disimpan. Silakan coba kembali."
      );
    }
  }

  function handleRevokeSchedule(
    scheduleId: string
  ) {
    if (!profile) return;

    try {
      removeMaintenanceConfirmation(
        profile.id,
        scheduleId
      );

      setConfirmations(
        getMaintenanceConfirmations(
          profile.id
        )
      );

      setStorageError("");
    } catch {
      setStorageError(
        "Pengingat gagal dinonaktifkan."
      );
    }
  }

  // ========================================
  // MAINTENANCE HISTORY
  // ========================================

  function handleAddHistory(
    item: HistoryItem
  ) {
    if (
      !profile ||
      item.profileId !== profile.id
    ) {
      throw new Error(
        "Profil kendaraan tidak sesuai."
      );
    }

    addMaintenanceHistory(item);

    setHistory(
      getMaintenanceHistory(
        profile.id
      )
    );

    setStorageError("");
    setShowHistoryModal(false);
  }

  function handleDeleteHistory(
    id: string
  ) {
    if (!profile) return;

    const existing = history.find(
      (item) =>
        item.id === id &&
        item.profileId === profile.id
    );

    if (!existing) return;

    try {
      removeMaintenanceHistory(id);

      setHistory(
        getMaintenanceHistory(
          profile.id
        )
      );

      setStorageError("");
    } catch {
      setStorageError(
        "Riwayat servis gagal dihapus."
      );
    }
  }

  // ========================================
  // MAINTENANCE CALCULATION
  // ========================================

  const minimumOdometer = Math.max(
    profile?.odometer ?? 0,
    ...history.map(
      (item) => item.odometer
    )
  );

  const maintenanceResults =
    profile && currentMaintenance
      ? calculateAllMaintenance(
          profile,
          currentMaintenance.jadwal,
          history,
          confirmations
        )
      : [];

  const nextMaintenance =
    getNextMaintenance(
      maintenanceResults
    );

  const canAddHistory = Boolean(
    currentMaintenance &&
    currentMaintenance.jadwal.length > 0 &&
    !loading &&
    !error
  );

  const features = [
    {
      title: "Motorcycle Profile",
      description:
        "Simpan identitas dan kilometer kendaraanmu.",
      icon: Gauge,
    },
    {
      title: "Maintenance Reminder",
      description:
        "Pantau jadwal perawatan sesuai model kendaraan.",
      icon: CalendarClock,
    },
    {
      title: "Maintenance History",
      description:
        "Catat aktivitas servis dan pengeluaran perawatan.",
      icon: ClipboardList,
    },
  ];

  // ========================================
  // PAGE RENDER
  // ========================================

  return (
    <div className="space-y-8">
      <MotorcycleHeader />

      {!ready ? (
        <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-line bg-card">
          <div className="flex items-center gap-3 text-body">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand" />
            Memuat profil motor...
          </div>
        </div>
      ) : !profile ? (
        <>
          {/* EMPTY PROFILE */}

          <section className="rounded-3xl border border-line bg-card px-6 py-12 shadow-sm sm:py-16">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-peach">
                <Bike className="h-12 w-12 text-brand-dark" />
              </div>

              <h2 className="text-2xl font-bold text-ink">
                Belum Ada Profil Motor
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">
                Tambahkan motor milikmu
                untuk mengetahui jadwal
                perawatan dan mencatat
                riwayat servis secara
                lebih teratur.
              </p>

              <button
                type="button"
                onClick={() =>
                  setShowProfileModal(true)
                }
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-dark"
              >
                <Plus className="h-5 w-5" />
                Tambah Profil Motor
              </button>
            </div>
          </section>

          {/* FEATURE OVERVIEW */}

          <section className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-line bg-card p-6"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-peach">
                    <Icon className="h-6 w-6 text-brand-dark" />
                  </div>

                  <h3 className="font-bold text-ink">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-body">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </section>
        </>
      ) : (
        <>
          {/* PROFILE AND STATISTICS */}

          <div className="grid gap-5 xl:grid-cols-[1.15fr_1.85fr]">
            <MotorcycleProfile
              profile={profile}
              modelName={
                currentMaintenance?.motor.model ??
                profile.motorId
              }
              onEdit={() =>
                setShowProfileModal(true)
              }
            />

            <MotorcycleStats
              profile={profile}
              history={history}
              nextMaintenance={
                nextMaintenance
              }
            />
          </div>

          {/* API LOADING */}

          {loading && (
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-6 text-body">
              <LoaderCircle className="h-5 w-5 animate-spin text-brand" />
              Mengambil jadwal perawatan...
            </div>
          )}

          {/* API ERROR */}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-semibold text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetry(
                    (value) => value + 1
                  )
                }
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-700"
              >
                <RefreshCw className="h-4 w-4" />
                Coba Lagi
              </button>
            </div>
          )}

          {/* STORAGE ERROR */}

          {storageError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {storageError}
            </div>
          )}

          {/* MAINTENANCE ALERT AND REMINDER */}

          {currentMaintenance &&
            !loading &&
            !error && (
              <>
                <MaintenanceRiskAlert
                  results={
                    maintenanceResults
                  }
                />

                <MaintenanceReminder
                  results={
                    maintenanceResults
                  }
                  onConfirm={
                    handleConfirmSchedule
                  }
                  onRevoke={
                    handleRevokeSchedule
                  }
                />

                <MaintenancePriority
                  key={profile.id + ":" + profile.motorId}
                  profile={profile}
                  results={maintenanceResults}
                  history={history}
                />
              </>
            )}

          {/* Q05 — keterkaitan kerusakan, independen dari jadwal servis */}
          <ComponentConnections
            key={profile.motorId}
            motorId={profile.motorId}
            modelName={currentMaintenance?.motor.model ?? profile.motorId}
          />

          {/* MAINTENANCE HISTORY */}

          <MaintenanceHistory
            history={history}
            canAdd={canAddHistory}
            onAdd={() =>
              setShowHistoryModal(true)
            }
            onDelete={handleDeleteHistory}
          />
        </>
      )}

      {/* PROFILE MODAL */}

      {showProfileModal && (
        <EditProfileModal
          profile={profile}
          minimumOdometer={
            minimumOdometer
          }
          onClose={() =>
            setShowProfileModal(false)
          }
          onSave={handleSaveProfile}
        />
      )}

      {/* HISTORY MODAL */}

      {showHistoryModal &&
        profile &&
        currentMaintenance && (
          <AddMaintenanceModal
            profile={profile}
            schedules={
              currentMaintenance.jadwal
            }
            history={history}
            onClose={() =>
              setShowHistoryModal(false)
            }
            onSave={handleAddHistory}
          />
        )}
    </div>
  );
}
