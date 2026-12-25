
"use client";

import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import {
  X,
  Wrench,
  Save,
  AlertCircle,
} from "lucide-react";

import type {
  MotorcycleProfile,
  MaintenanceSchedule,
  MaintenanceHistory,
} from "@/types/maintenance";

interface Props {
  profile: MotorcycleProfile;
  schedules: MaintenanceSchedule[];
  history: MaintenanceHistory[];
  onClose: () => void;
  onSave: (item: MaintenanceHistory) => void;
}

const inputClass =
  "w-full rounded-xl border border-line bg-cream px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

function getToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function AddMaintenanceModal({
  profile,
  schedules,
  history,
  onClose,
  onSave,
}: Props) {
  const [tanggal, setTanggal] =
    useState(getToday);

  const [namaBengkel, setNamaBengkel] =
    useState("");

  const [scheduleId, setScheduleId] =
    useState("");

  const [odometer, setOdometer] =
    useState(String(profile.odometer));

  const [biaya, setBiaya] =
    useState("");

  const [catatan, setCatatan] =
    useState("");

  const [error, setError] =
    useState("");

  const selectedSchedule = schedules.find(
    (item) => item.id === scheduleId
  );

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!selectedSchedule) {
      setError(
        "Silakan pilih jenis perawatan."
      );
      return;
    }

    if (
      !tanggal ||
      tanggal > getToday() ||
      Number(tanggal.slice(0, 4)) <
        profile.tahunProduksi
    ) {
      setError(
        "Tanggal servis tidak valid."
      );
      return;
    }

    if (
      profile.tanggalMulaiPenggunaan &&
      tanggal <
        profile.tanggalMulaiPenggunaan
    ) {
      setError(
        "Tanggal servis tidak boleh sebelum tanggal mulai penggunaan."
      );
      return;
    }

    const serviceOdometer =
      Number(odometer);

    if (
      odometer.trim() === "" ||
      !Number.isSafeInteger(
        serviceOdometer
      ) ||
      serviceOdometer < 0
    ) {
      setError(
        "Masukkan odometer servis yang valid."
      );
      return;
    }

    if (
      serviceOdometer >
      profile.odometer
    ) {
      setError(
        "Odometer servis tidak boleh melebihi odometer profil saat ini. Perbarui profil motor terlebih dahulu."
      );
      return;
    }

    const inconsistentHistory =
      history.some((item) => {
        if (
          item.tanggal < tanggal &&
          item.odometer > serviceOdometer
        ) {
          return true;
        }

        if (
          item.tanggal > tanggal &&
          item.odometer < serviceOdometer
        ) {
          return true;
        }

        return false;
      });

    if (inconsistentHistory) {
      setError(
        "Odometer tidak sesuai dengan urutan tanggal riwayat servis."
      );
      return;
    }

    const serviceCost =
      biaya.trim() === ""
        ? null
        : Number(biaya);

    if (
      serviceCost !== null &&
      (
        !Number.isSafeInteger(serviceCost) ||
        serviceCost < 0
      )
    ) {
      setError(
        "Masukkan biaya servis yang valid."
      );
      return;
    }

    const duplicate = history.some(
      (item) =>
        item.tanggal === tanggal &&
        item.odometer === serviceOdometer &&
        item.komponenId ===
          selectedSchedule.komponen.id &&
        item.jenisPerawatan ===
          selectedSchedule.jenisPerawatan
    );

    if (duplicate) {
      setError(
        "Riwayat perawatan yang sama sudah tercatat."
      );
      return;
    }

    const item: MaintenanceHistory = {
      id: crypto.randomUUID(),
      profileId: profile.id,
      tanggal,
      namaBengkel: namaBengkel.trim(),
      komponenId:
        selectedSchedule.komponen.id,
      namaKomponen:
        selectedSchedule.komponen.nama,
      jenisPerawatan:
        selectedSchedule.jenisPerawatan,
      odometer: serviceOdometer,
      biaya: serviceCost,
      catatan: catatan.trim(),
    };

    try {
      onSave(item);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan riwayat servis."
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="maintenance-modal-title"
        className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-line bg-card p-6 shadow-xl sm:p-8"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-peach">
              <Wrench className="h-6 w-6 text-brand-dark" />
            </div>

            <div>
              <h2
                id="maintenance-modal-title"
                className="text-xl font-extrabold text-ink"
              >
                Tambah Riwayat Servis
              </h2>

              <p className="mt-1 text-sm text-body">
                Catat perawatan kendaraanmu.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup form"
            onClick={onClose}
            className="rounded-lg p-2 text-body hover:bg-peach"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-ink">
              Tanggal Servis *
            </span>

            <input
              required
              type="date"
              max={getToday()}
              value={tanggal}
              onChange={(event) =>
                setTanggal(event.target.value)
              }
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-ink">
              Nama Bengkel
            </span>

            <input
              type="text"
              maxLength={150}
              placeholder="Contoh: AHASS Putra Merdeka Motor"
              value={namaBengkel}
              onChange={(event) =>
                setNamaBengkel(
                  event.target.value
                )
              }
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-ink">
              Jenis Perawatan *
            </span>

            <select
              required
              value={scheduleId}
              onChange={(event) =>
                setScheduleId(
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option value="">
                Pilih jenis perawatan
              </option>

              {schedules.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.nama}
                </option>
              ))}
            </select>
          </label>

          {selectedSchedule && (
            <div className="rounded-xl border border-line bg-peach/40 p-3">
              <p className="text-xs text-body">
                Komponen
              </p>

              <p className="mt-1 text-sm font-semibold text-ink">
                {selectedSchedule.komponen.nama}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-ink">
                Odometer Servis (km) *
              </span>

              <input
                required
                type="number"
                min={0}
                max={profile.odometer}
                step={1}
                value={odometer}
                onChange={(event) =>
                  setOdometer(
                    event.target.value
                  )
                }
                className={inputClass}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-ink">
                Biaya Perawatan (Rp)
              </span>

              <input
                type="number"
                min={0}
                step={1}
                placeholder="Contoh: 65000"
                value={biaya}
                onChange={(event) =>
                  setBiaya(
                    event.target.value
                  )
                }
                className={inputClass}
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-ink">
              Catatan Servis
            </span>

            <textarea
              rows={3}
              maxLength={500}
              placeholder="Catatan tambahan mengenai perawatan..."
              value={catatan}
              onChange={(event) =>
                setCatatan(
                  event.target.value
                )
              }
              className={`${inputClass} resize-none`}
            />
          </label>

          <p className="text-xs text-body">
            * Wajib diisi.
          </p>

          <div className="flex justify-end gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-body hover:bg-peach"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={schedules.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              Simpan Riwayat
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
