"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useSearchParams } from "next/navigation";

import {
  AlertCircle,
  LoaderCircle,
  SearchX,
  MapPin,
} from "lucide-react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDiagnosisContext } from "@/lib/use-diagnosis-context";

import Button from "@/components/ui/Button";

import WorkshopHeader from "./WorkshopHeader";
import WorkshopFilters from "./WorkshopFilters";
import WorkshopCard from "./WorkshopCard";
import WorkshopMap from "./WorkshopMap";
import WorkshopDetail from "./WorkshopDetail";

import {
  fetchWorkshops,
  filterWorkshops,
  getMatchingServices,
  getServiceOptions,
  formatRupiah,
} from "@/lib/workshop-api";

import { filterComparisonWorkshops, getComparisonOptions, getComparisonEstimate, getComparableTotal, getMinimumComparison } from "@/lib/workshop-comparison";

import type {
  Workshop,
  WorkshopFilterState,
  UserLocation,
} from "@/types/workshop";

const defaultFilters: WorkshopFilterState = {
  search: "",
  serviceId: "",
  city: "",
  maxBudget: 0,
  radiusKm: 0,
  sortBy: "name",
};

interface LoadState {
  key: string;
  data: Workshop[];
  error: string | null;
}

interface WorkshopContentProps {
  initialMotor: string;
  faultId: string;
  initialAction: string;
  initialWorkshop: string;
  initialOption: string;
  contextLabel: string;
}

export default function WorkshopFinder() {
  const params = useSearchParams();
  const generalMode = params.get("mode") === "general";
  const { ready, session, motorId, faultId, validPair, motorName, faultName } = useDiagnosisContext(params.get("motor") ?? "", params.get("fault") ?? "", generalMode);
  const requestedMotor = params.get("motor") ?? "";
  const initialMotor = motorId || (["M01", "M02", "M03"].includes(requestedMotor) ? requestedMotor : "M01");
  const initialAction = !generalMode && validPair ? params.get("action") ?? "" : "";
  const initialOption = !generalMode && validPair ? params.get("option") ?? "" : "";
  const initialWorkshop = !generalMode && validPair ? params.get("workshop") ?? "" : "";
  if (!ready) return <div role="status" className="flex min-h-64 items-center justify-center gap-3"><LoaderCircle className="animate-spin text-brand" /> Memuat konteks pencarian bengkel...</div>;
  return (
    <div className="space-y-5">
      <WorkshopHeader />
      {!faultId && <div className="rounded-xl bg-sand px-4 py-3 text-sm text-body">
        <Link className="font-semibold text-brand-dark hover:underline" href={session ? `/bengkel?motor=${encodeURIComponent(session.motorId)}&fault=${encodeURIComponent(session.faultId)}` : "/diagnosis"}>
          {session ? "Gunakan Hasil Diagnosis" : "Mulai Diagnosis"}
        </Link> untuk membandingkan biaya per tindakan dan part.
      </div>}
      <WorkshopContent
        key={[initialMotor, faultId, initialAction, initialOption, initialWorkshop, generalMode].join(":")}
        initialMotor={initialMotor} faultId={faultId} initialAction={initialAction}
        initialOption={initialOption} initialWorkshop={initialWorkshop}
        contextLabel={faultId ? [
          motorName || (({ M01: "Honda BeAT eSP", M02: "Honda Scoopy eSP", M03: "Honda Vario 125" } as Record<string, string>)[initialMotor] ?? initialMotor),
          faultName || (session?.motorId === initialMotor ? session.candidates?.find(c => c.id === faultId)?.nama : "") || faultId,
        ].join(" — ") : ""}
      />

    </div>
  );
}

function WorkshopContent({
  initialMotor,
  faultId,
  initialAction,
  initialWorkshop,
  initialOption,
  contextLabel,
}: WorkshopContentProps) {

  const router = useRouter();

  const comparison = Boolean(faultId);
  const [actionChoice, setActionChoice] = useState(initialAction);
  const [optionChoice, setOptionChoice] = useState(initialOption);

  // Main state
  const [motorId, setMotorId] =
    useState(initialMotor);

  const [filters, setFilters] =
    useState<WorkshopFilterState>({
      ...defaultFilters,
      serviceId: "",
      sortBy: comparison ? "price" : "name",
    });

  const [selectedId, setSelectedId] =
    useState(initialWorkshop);

  const [state, setState] =
    useState<LoadState | null>(null);

  const [retry, setRetry] = useState(0);

  // Location state
  const [location, setLocation] =
    useState<UserLocation | null>(null);

  const [locating, setLocating] =
    useState(false);

  const [locationError, setLocationError] =
    useState<string | null>(null);

  const locationRequestRef = useRef(0);

  // Request identity
  const requestKey = [
    motorId,
    faultId,
    retry,
    location?.latitude ?? "",
    location?.longitude ?? "",
  ].join(":");

  // Fetch workshops from API
  useEffect(() => {
    const controller = new AbortController();

    async function loadWorkshops() {
      try {
        const data = await fetchWorkshops(
          motorId,
          faultId,
          controller.signal,
          location
        );

        if (controller.signal.aborted) {
          return;
        }

        setState({
          key: requestKey,
          data,
          error: null,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          key: requestKey,
          data: [],
          error:
            error instanceof Error
              ? error.message
              : "Gagal mengambil data bengkel.",
        });
      }
    }

    loadWorkshops();

    return () => controller.abort();
  }, [
    motorId,
    faultId,
    requestKey,
    location,
  ]);

  // Ignore location callbacks after unmount
  useEffect(() => {
    return () => {
      locationRequestRef.current += 1;
    };
  }, []);

  const current =
    state?.key === requestKey
      ? state
      : null;

  const workshops = useMemo(
    () => current?.data ?? [],
    [current]
  );

  const serviceOptions = useMemo(
    () => getServiceOptions(workshops),
    [workshops]
  );

  const cities = useMemo(
    () =>
      [
        ...new Set(
          workshops
            .map((item) => item.kota)
            .filter(Boolean)
        ),
      ].sort(),
    [workshops]
  );

  const actionId = comparison ? actionChoice || serviceOptions[0]?.id || "" : "";
  const actionValid = serviceOptions.some(action => action.id === actionId);
  const options = useMemo(() => getComparisonOptions(workshops, actionId), [workshops, actionId]);
  const optionId = optionChoice || options[0]?.id || "";
  const invalidOption = Boolean(optionChoice && !options.some(option => option.id === optionChoice));
  const scope = { actionId, optionId };
  const invalidScope = comparison && (!actionValid || invalidOption);
  const visibleWorkshops = comparison
    ? invalidScope ? [] : filterComparisonWorkshops(workshops, filters, scope)
    : filterWorkshops(workshops, filters);
  const minimum = comparison ? getMinimumComparison(visibleWorkshops, scope) : {minimum: null, count: 0};
  const selectedWorkshop = visibleWorkshops.find(item => item.id === selectedId) ?? visibleWorkshops[0];
  const selectedServices = selectedWorkshop
    ? comparison ? selectedWorkshop.layanan.filter(s => s.id === actionId) : getMatchingServices(selectedWorkshop, filters)
    : [];

  function handleActionChange(id: string) {
    setActionChoice(id);
    setOptionChoice("");
    setSelectedId("");
  }

  // Browser Geolocation
  function handleRequestLocation() {
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError(
        "Browser Anda tidak mendukung fitur lokasi."
      );

      return;
    }

    if (!window.isSecureContext) {
      setLocationError(
        "Fitur lokasi membutuhkan HTTPS atau localhost."
      );

      return;
    }

    const requestId =
      ++locationRequestRef.current;

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (
          requestId !==
          locationRequestRef.current
        ) {
          return;
        }

        const newLocation: UserLocation = {
          latitude:
            position.coords.latitude,
          longitude:
            position.coords.longitude,
        };

        setLocation(newLocation);
        setLocating(false);
        setLocationError(null);

        setFilters((previous) => ({
          ...previous,
          sortBy: comparison ? previous.sortBy : "distance",
        }));

        setSelectedId("");
      },

      (error) => {
        if (
          requestId !==
          locationRequestRef.current
        ) {
          return;
        }

        setLocating(false);

        switch (error.code) {
          case 1:
            setLocationError(
              "Izin lokasi ditolak. Aktifkan izin lokasi pada pengaturan browser untuk mencari bengkel terdekat."
            );
            break;

          case 2:
            setLocationError(
              "Lokasi tidak dapat ditemukan. Pastikan layanan lokasi perangkat aktif."
            );
            break;

          case 3:
            setLocationError(
              "Waktu pencarian lokasi habis. Silakan coba kembali."
            );
            break;

          default:
            setLocationError(
              "Gagal mendapatkan lokasi Anda."
            );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  // Remove user location
  function handleClearLocation() {
    locationRequestRef.current += 1;

    setLocation(null);
    setLocationError(null);
    setLocating(false);

    setFilters((previous) => ({
      ...previous,
      radiusKm: 0,
      sortBy:
        previous.sortBy === "distance"
          ? comparison ? "price" : "name"
          : previous.sortBy,
    }));

    setSelectedId("");
  }

  // Reset filters
  function handleReset() {
    setFilters({
      ...defaultFilters,
      sortBy: comparison ? "price" : location ? "distance" : "name",
    });

    setSelectedId("");
  }

  // Change motorcycle
  function handleMotorChange(id: string) {
    if (faultId && id !== motorId) {
      router.push(`/bengkel?mode=general&motor=${encodeURIComponent(id)}`);
      return;
    }
    setMotorId(id);

    setFilters((previous) => ({
      ...previous,
      serviceId: "",
    }));

    setSelectedId("");
  }

  // Change filters
  function handleFilterChange(
    nextFilters: WorkshopFilterState
  ) {
    setFilters(nextFilters);

    if (
      nextFilters.sortBy !== filters.sortBy ||
      nextFilters.radiusKm !== filters.radiusKm
    ) {
      setSelectedId("");
    }
  }

  // Select workshop
  function handleSelectWorkshop(id: string) {
    setSelectedId(id);

    if (window.innerWidth < 1024) {
      document
        .getElementById("workshop-detail")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }
  }

  return (
    <div className="space-y-6">

      {comparison && (
        <section className="space-y-4 rounded-2xl border border-line bg-card px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-bold text-ink">Bengkel Berdasarkan Diagnosis</h2>
              <p className="mt-1 text-sm text-body">{contextLabel}</p>
            </div>
            <Link href={`/bengkel?mode=general&motor=${encodeURIComponent(motorId)}`} className="text-sm font-semibold text-brand-dark hover:underline">Lihat Semua Layanan →</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-medium text-ink">
              Tindakan Perbaikan
              <select value={actionId} disabled={!current || !serviceOptions.length}
                onChange={e => handleActionChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm">
                {!actionValid && <option value={actionId}>{current ? "Tindakan belum tersedia — pilih kembali" : "Memuat tindakan..."}</option>}
                {serviceOptions.map(item => <option key={item.id} value={item.id}>{item.nama}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-sm font-medium text-ink">
              Suku Cadang Kompatibel
              <select value={optionId} disabled={!current || !options.length || !actionValid}
                onChange={e => { setOptionChoice(e.target.value); setSelectedId(""); }}
                className="mt-1.5 w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm">
                {(!options.length || invalidOption) && <option value={optionId}>Estimasi pilihan belum tersedia</option>}
                {options.map(option => <option key={option.id} value={option.id}>
                  {option.part ? `${option.part.nama} · ${option.part.nomorPart ?? option.part.id} — ${option.biayaPart === null ? "Harga belum tersedia" : formatRupiah(option.biayaPart)}` :
                    option.total === null ? "Kebutuhan / biaya part belum lengkap" : "Jasa saja — sesuai cakupan tercatat"}
                </option>)}
              </select>
            </label>
          </div>
          {current && !current.error && invalidScope && <p role="status" className="text-sm text-brand-dark">Tindakan atau part yang diminta belum tersedia. Pilih opsi lain jika tersedia; sistem tidak mengganti pilihan secara otomatis.</p>}
        </section>
      )}
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 lg:grid-cols-2">

        {/* Baris 1: Filter dan peta */}
        <div className="min-w-0 self-start lg:col-start-1 lg:row-start-1">

          <WorkshopFilters
            filters={filters}
            comparison={comparison}
            services={serviceOptions}
            cities={cities}
            motorId={motorId}
            location={location}
            locating={locating}
            locationError={locationError}
            onMotorChange={handleMotorChange}
            onChange={handleFilterChange}
            onReset={handleReset}
            onRequestLocation={handleRequestLocation}
            onClearLocation={handleClearLocation}
          />
        </div>

        {/* Loading */}
          {!current && (
            <section
              role="status"
              className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-[26px] border border-line bg-card p-6 lg:col-start-1 lg:row-start-3"
            >
              <LoaderCircle
                size={30}
                className="animate-spin text-brand"
              />

              <p className="text-sm text-body">
                {location
                  ? "Menghitung jarak bengkel..."
                  : "Memuat daftar bengkel..."}
              </p>
            </section>
          )}

          {/* Error */}
          {current?.error && (
            <section
              role="alert"
              className="rounded-[26px] border border-red-200 bg-red-50 p-5 lg:col-start-1 lg:row-start-3"
            >
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle size={20} />

                <p className="font-semibold">
                  Gagal Memuat Bengkel
                </p>
              </div>

              <p className="mt-2 text-sm text-red-700">
                {current.error}
              </p>

              <Button
                variant="outline"
                className="mt-4"
                onClick={() =>
                  setRetry((previous) => previous + 1)
                }
              >
                Coba Lagi
              </Button>
            </section>
          )}

          {/* Workshop List */}
          {current && !current.error && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 lg:col-start-1 lg:row-start-2">

                <p
                  aria-live="polite"
                  className="text-sm font-medium text-body"
                >
                  Menampilkan{" "}
                  <span className="font-bold text-ink">
                    {visibleWorkshops.length}
                  </span>
                  {" "}dari {workshops.length} bengkel
                </p>

                {comparison && minimum.minimum !== null && (
                  <span className="text-xs font-semibold text-leaf">{minimum.count} bengkel · minimum {formatRupiah(minimum.minimum)}</span>
                )}
                {location &&
                  filters.sortBy === "distance" && (
                    <span className="flex items-center gap-1 text-xs font-medium text-leaf">
                      <MapPin size={14} />
                      Terdekat
                    </span>
                  )}
              </div>

              {visibleWorkshops.length > 0 ? (
                <div className="min-w-0 lg:relative lg:col-start-1 lg:row-start-3 lg:min-h-0">
                <div
                  role="region"
                  aria-label="Daftar bengkel"
                  tabIndex={0}
                  className="max-h-[620px] space-y-3 overflow-y-auto overscroll-contain rounded-sm p-1 pr-2 lg:absolute lg:inset-0 lg:max-h-none"
                >
                  {visibleWorkshops.map((workshop) => (
                    <WorkshopCard
                      key={workshop.id}
                      workshop={workshop}
                      services={comparison ? workshop.layanan.filter(s => s.id === actionId) : getMatchingServices(workshop, filters)}
                      comparison={comparison}
                      estimate={comparison ? getComparisonEstimate(workshop, scope) : null}
                      cheapest={comparison && minimum.minimum !== null && getComparableTotal(getComparisonEstimate(workshop, scope)) === minimum.minimum}
                      selected={
                        selectedWorkshop?.id ===
                        workshop.id
                      }
                      onSelect={() =>
                        handleSelectWorkshop(
                          workshop.id
                        )
                      }
                    />
                  ))}
                </div>
                </div>
              ) : (
                <section className="flex flex-col items-center rounded-[26px] border border-line bg-card p-8 text-center lg:col-start-1 lg:row-start-3">
                  <SearchX
                    size={38}
                    className="text-brand"
                  />

                  <h3 className="mt-3 font-bold text-ink">
                    Bengkel Tidak Ditemukan
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-body">
                    {invalidScope ? "Pilih tindakan dan opsi biaya yang tersedia di bagian atas." : "Tidak ada bengkel yang sesuai dengan filter pencarian. Coba perluas radius atau sesuaikan anggaran."}
                  </p>

                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={handleReset}
                  >
                    Reset Filter
                  </Button>
                </section>
              )}
            </>
          )}
        {/* Baris 1 kanan: peta; pada mobile tampil setelah daftar. */}
        <div
          id="workshop-detail"
          className="min-w-0 self-start scroll-mt-24 lg:col-start-2 lg:row-start-1"
        >
          {selectedWorkshop ? (
            <WorkshopMap workshop={selectedWorkshop} />
          ) : (
            <section className="flex min-h-72 flex-col items-center justify-center rounded-[26px] border border-line bg-card p-6 text-center">
              <MapPin
                size={40}
                className="text-brand"
              />

              <h3 className="mt-3 font-bold text-ink">
                Lokasi Bengkel
              </h3>

              <p className="mt-2 text-sm text-body">
                Pilih bengkel untuk melihat peta
                dan informasi selengkapnya.
              </p>
            </section>
          )}
        </div>

        {/* Baris 3 kanan: tinggi detail menentukan tinggi area scroll kiri. */}
        {selectedWorkshop && (
          <div className="min-w-0 lg:col-start-2 lg:row-start-3 lg:flex lg:min-h-[24rem] lg:flex-col lg:[&>section]:flex-1">
            <WorkshopDetail
              workshop={selectedWorkshop}
              services={selectedServices}
              comparison={comparison}
              estimate={comparison ? getComparisonEstimate(selectedWorkshop, scope) : null}
            />
          </div>
        )}
      </div>
      {comparison && <Link href={`/cost-estimation?motor=${encodeURIComponent(motorId)}&fault=${encodeURIComponent(faultId)}`} className="inline-flex text-sm font-semibold text-brand-dark hover:underline">← Kembali ke Estimasi Biaya</Link>}
    </div>
  );
}
