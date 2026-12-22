
import {
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  LocateFixed,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";

import type {
  WorkshopFilterState,
  WorkshopServiceOption,
  UserLocation,
} from "@/types/workshop";

interface WorkshopFiltersProps {
  filters: WorkshopFilterState;
  comparison?: boolean;
  services: WorkshopServiceOption[];
  cities: string[];
  motorId: string;

  location: UserLocation | null;
  locating: boolean;
  locationError: string | null;

  onMotorChange: (id: string) => void;
  onChange: (filters: WorkshopFilterState) => void;
  onReset: () => void;
  onRequestLocation: () => void;
  onClearLocation: () => void;
}

const selectClass =
  "w-full min-w-0 rounded-full border border-line bg-cream px-3 py-2.5 text-xs text-ink outline-none transition focus:border-brand sm:text-sm disabled:cursor-not-allowed disabled:opacity-50";

export default function WorkshopFilters({
  filters,
  comparison = false,
  services,
  cities,
  motorId,
  location,
  locating,
  locationError,
  onMotorChange,
  onChange,
  onReset,
  onRequestLocation,
  onClearLocation,
}: WorkshopFiltersProps) {
  function updateFilter<K extends keyof WorkshopFilterState>(
    key: K,
    value: WorkshopFilterState[K]
  ) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  return (
    <section className="rounded-[26px] border border-line bg-card p-5 shadow-sm">

      {/* Filter Header */}
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal
          size={20}
          className="text-brand"
        />

        <h2 className="font-bold text-ink">
          Filter Bengkel
        </h2>
      </div>

      {/* User Location */}
      <div className="mb-4 rounded-2xl bg-sand p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card">
            <MapPin
              size={20}
              className="text-brand"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">
              Lokasi Anda
            </p>

            <p
              aria-live="polite"
              className="mt-0.5 text-xs text-body"
            >
              {locating
                ? "Sedang mendapatkan lokasi..."
                : location
                ? "Lokasi berhasil didapatkan"
                : "Lokasi belum diaktifkan"}
            </p>
          </div>

          {location && (
            <button
              type="button"
              onClick={onClearLocation}
              title="Hapus lokasi"
              aria-label="Hapus lokasi pengguna"
              className="rounded-full p-2 text-body transition hover:bg-card"
            >
              <X size={16} />
            </button>
          )}
        <button
          type="button"
          onClick={onRequestLocation}
          disabled={locating}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-3 py-2 text-xs font-semibold text-ink transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {locating ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <LocateFixed size={17} />
          )}

          {locating
            ? "Mendapatkan Lokasi..."
            : location
            ? "Perbarui Lokasi Saya"
            : "Gunakan Lokasi Saya"}
        </button>
        </div>

        {locationError && (
          <p
            role="alert"
            className="mt-3 text-xs leading-relaxed text-red-700"
          >
            {locationError}
          </p>
        )}

        <p className="mt-3 text-xs leading-relaxed text-body">
          Lokasi digunakan untuk menghitung jarak
          bengkel dan tidak disimpan ke database.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-body"
        />

        <input
          type="search"
          aria-label="Cari bengkel"
          value={filters.search}
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          placeholder="Cari nama atau alamat bengkel"
          className="w-full rounded-full border border-line bg-cream py-3 pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-body/70 focus:border-brand"
        />
      </div>

      {/* Main Filters */}
      <div className="mt-4 grid grid-cols-2 gap-3">

        {/* Motor */}
        {!comparison && <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            Model Motor
          </span>

          <select
            value={motorId}
            onChange={(event) =>
              onMotorChange(event.target.value)
            }
            className={selectClass}
          >
            <option value="M01">
              Honda BeAT eSP
            </option>

            <option value="M02">
              Honda Scoopy eSP
            </option>

            <option value="M03">
              Honda Vario 125
            </option>
          </select>
        </label>}

        {/* City */}
        <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            Kota
          </span>

          <select
            value={filters.city}
            onChange={(event) =>
              updateFilter("city", event.target.value)
            }
            className={selectClass}
          >
            <option value="">Semua Kota</option>

            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        {/* Services */}
        {!comparison && <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            Layanan
          </span>

          <select
            value={filters.serviceId}
            onChange={(event) =>
              updateFilter(
                "serviceId",
                event.target.value
              )
            }
            className={selectClass}
          >
            <option value="">
              Semua Layanan
            </option>

            {services.map((service) => (
              <option
                key={service.id}
                value={service.id}
              >
                {service.nama}
              </option>
            ))}
          </select>
        </label>}

        {/* Budget */}
        <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            {comparison ? "Anggaran Total" : "Anggaran Jasa"}
          </span>

          <select
            value={filters.maxBudget}
            onChange={(event) =>
              updateFilter(
                "maxBudget",
                Number(event.target.value)
              )
            }
            className={selectClass}
          >
            <option value={0}>
              Semua Anggaran
            </option>

            <option value={50000}>
              Maks. Rp50.000
            </option>

            <option value={100000}>
              Maks. Rp100.000
            </option>

            <option value={150000}>
              Maks. Rp150.000
            </option>

            <option value={250000}>
              Maks. Rp250.000
            </option>

            <option value={500000}>
              Maks. Rp500.000
            </option>
            {comparison && <option value={750000}>Maks. Rp750.000</option>}
            {comparison && <option value={1000000}>Maks. Rp1.000.000</option>}
          </select>
        </label>

        {/* Radius */}
        <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            Radius Pencarian
          </span>

          <select
            value={filters.radiusKm}
            disabled={!location}
            onChange={(event) =>
              updateFilter(
                "radiusKm",
                Number(event.target.value)
              )
            }
            className={selectClass}
          >
            <option value={0}>{location ? "Semua Jarak" : "Aktifkan lokasi dahulu"}</option>
            <option value={3}>Dalam 3 km</option>
            <option value={5}>Dalam 5 km</option>
            <option value={10}>Dalam 10 km</option>
            <option value={15}>Dalam 15 km</option>
          </select>
        </label>

        {/* Sorting */}
        <label className="min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-body">
            Urutkan
          </span>

          <select
            value={filters.sortBy}
            onChange={(event) =>
              updateFilter(
                "sortBy",
                event.target
                  .value as WorkshopFilterState["sortBy"]
              )
            }
            className={selectClass}
          >
            <option value="name">
              Nama Bengkel
            </option>

            <option
              value="distance"
              disabled={!location}
            >
              Jarak Terdekat
            </option>

            <option value="price">
              {comparison ? "Total Termurah" : "Jasa Termurah"}
            </option>
          </select>
        </label>
      </div>

      {/* Footer */}
      <div className="mt-4 border-t border-line pt-3">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 text-sm font-medium text-brand-dark transition hover:text-brand"
          >
            <RotateCcw size={14} />
            Reset Filter
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-body">
          {!location
            ? "Aktifkan lokasi untuk menggunakan filter radius dan jarak terdekat."
            : "Jarak dihitung secara garis lurus, bukan berdasarkan rute perjalanan."}
        </p>

        <p className="mt-1 text-xs leading-relaxed text-body">
          {comparison ? "Anggaran berdasarkan estimasi tindakan dan part yang dipilih; sesuai cakupan biaya tercatat." : "Anggaran berdasarkan estimasi jasa, belum termasuk harga suku cadang."}
        </p>
      </div>
    </section>
  );
}
