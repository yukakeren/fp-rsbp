
"use client";

import {
  useEffect,
  useState,
} from "react";

import type { FormEvent } from "react";

import {
  Bike,
  X,
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  MotorcycleProfile,
} from "@/types/maintenance";

interface MotorOption {
  id: string;
  model: string;
  tahun: string;
}

interface Props {
  profile: MotorcycleProfile | null;
  minimumOdometer?: number;
  onClose: () => void;
  onSave: (profile: MotorcycleProfile) => void;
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

export default function EditProfileModal({
  profile,
  minimumOdometer = 0,
  onClose,
  onSave,
}: Props) {
  const [motors, setMotors] =
    useState<MotorOption[]>([]);

  const [motorId, setMotorId] = useState(
    profile?.motorId ?? ""
  );

  const [year, setYear] = useState(
    profile
      ? String(profile.tahunProduksi)
      : ""
  );

  const [plate, setPlate] = useState(
    profile?.nomorPolisi ?? ""
  );

  const [odometer, setOdometer] = useState(
    profile ? String(profile.odometer) : ""
  );

  const [startDate, setStartDate] = useState(
    profile?.tanggalMulaiPenggunaan ?? ""
  );

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadMotors() {
      try {
        const response = await fetch(
          "/api/motors",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success ||
          !Array.isArray(result.data)
        ) {
          throw new Error(
            "Gagal mengambil daftar motor."
          );
        }

        if (!controller.signal.aborted) {
          setMotors(result.data);
        }
      } catch (err: unknown) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal mengambil daftar motor."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMotors();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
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

  const selectedMotor = motors.find(
    (motor) => motor.id === motorId
  );

  const years = (() => {
    if (!selectedMotor) return [];

    const matches =
      selectedMotor.tahun.match(/\d{4}/g);

    if (!matches?.length) return [];

    const start = Number(matches[0]);
    const end = Number(
      matches[matches.length - 1]
    );

    if (end < start || end - start > 100) {
      return [];
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  })();

  const identityChanged =
    profile !== null &&
    (
      profile.motorId !== motorId ||
      profile.tahunProduksi !== Number(year)
    );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!selectedMotor) {
      setError("Silakan pilih model motor.");
      return;
    }

    const productionYear = Number(year);
    const currentOdometer = Number(odometer);

    if (!years.includes(productionYear)) {
      setError(
        "Tahun produksi tidak sesuai dengan model motor."
      );
      return;
    }

    if (
      odometer.trim() === "" ||
      !Number.isSafeInteger(currentOdometer) ||
      currentOdometer < 0
    ) {
      setError(
        "Masukkan kilometer kendaraan yang valid."
      );
      return;
    }

    if (
      profile &&
      !identityChanged &&
      currentOdometer < minimumOdometer
    ) {
      setError(
        "Odometer tidak boleh lebih rendah dari catatan kendaraan sebelumnya."
      );
      return;
    }

    if (
      startDate &&
      (
        startDate > getToday() ||
        Number(startDate.slice(0, 4)) <
          productionYear
      )
    ) {
      setError(
        "Tanggal mulai penggunaan tidak valid."
      );
      return;
    }

    if (identityChanged) {
      const accepted = window.confirm(
        "Perubahan model atau tahun produksi akan membuat profil baru. Riwayat dan konfirmasi profil lama tidak akan digunakan. Lanjutkan?"
      );

      if (!accepted) return;
    }

    const updatedProfile: MotorcycleProfile = {
      id:
        profile && !identityChanged
          ? profile.id
          : crypto.randomUUID(),

      motorId,
      tahunProduksi: productionYear,
      nomorPolisi: plate.trim().toUpperCase(),
      odometer: currentOdometer,
      tanggalMulaiPenggunaan:
        startDate || null,
      updatedAt: new Date().toISOString(),
    };

    try {
      onSave(updatedProfile);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan profil."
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
        aria-labelledby="profile-modal-title"
        className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-line bg-card p-6 shadow-xl sm:p-8"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-peach">
              <Bike className="h-6 w-6 text-brand-dark" />
            </div>

            <div>
              <h2
                id="profile-modal-title"
                className="text-xl font-extrabold text-ink"
              >
                {profile
                  ? "Edit Profil Motor"
                  : "Tambah Profil Motor"}
              </h2>

              <p className="mt-1 text-sm text-body">
                Lengkapi informasi kendaraanmu.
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

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-body">
            <LoaderCircle className="h-5 w-5 animate-spin text-brand" />
            Memuat pilihan motor...
          </div>
        ) : (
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
                Model Motor *
              </span>

              <select
                required
                value={motorId}
                onChange={(event) => {
                  setMotorId(event.target.value);
                  setYear("");
                }}
                className={inputClass}
              >
                <option value="">
                  Pilih model motor
                </option>

                {motors.map((motor) => (
                  <option
                    key={motor.id}
                    value={motor.id}
                  >
                    {motor.model} ({motor.tahun})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-semibold text-ink">
                  Tahun Produksi *
                </span>

                <select
                  required
                  disabled={!motorId}
                  value={year}
                  onChange={(event) =>
                    setYear(event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">
                    Pilih tahun
                  </option>

                  {years.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-semibold text-ink">
                  Nomor Polisi
                </span>

                <input
                  type="text"
                  maxLength={20}
                  placeholder="L 1234 AB"
                  value={plate}
                  onChange={(event) =>
                    setPlate(
                      event.target.value.toUpperCase()
                    )
                  }
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-ink">
                Odometer Saat Ini (km) *
              </span>

              <input
                required
                type="number"
                min={0}
                step={1}
                placeholder="Contoh: 18500"
                value={odometer}
                onChange={(event) =>
                  setOdometer(event.target.value)
                }
                className={inputClass}
              />

              <span className="block text-xs text-body">
                Masukkan angka kilometer yang
                tertera pada speedometer motor.
              </span>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-ink">
                Tanggal Mulai Penggunaan
              </span>

              <input
                type="date"
                max={getToday()}
                value={startDate}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
                className={inputClass}
              />

              <span className="block text-xs text-body">
                Opsional. Isi jika mengetahui
                tanggal kendaraan mulai digunakan.
              </span>
            </label>

            <p className="text-xs text-body">
              * Wajib diisi. Profil disimpan
              pada browser ini.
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
                disabled={motors.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                Simpan Profil
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
