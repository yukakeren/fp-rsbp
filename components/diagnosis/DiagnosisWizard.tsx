
"use client";

import { useEffect, useState } from "react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import Stepper from "./Stepper";
import MotorPicker from "./MotorPicker";
import SymptomFlow from "./SymptomFlow";
import DiagnosisOverview from "./DiagnosisOverview";
import ResultSummary from "./ResultSummary";

import Button from "@/components/ui/Button";

import {
  fetchMotors,
  fetchSymptoms,
} from "@/lib/diagnosis-api";

import {
  getDiagnosisSession,
} from "@/lib/diagnosis-session";

import type {
  Motor,
  Gejala,
} from "@/types/diagnosis";

import type {
  DiagnosisSession,
} from "@/types/diagnosis-session";

export default function DiagnosisWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const motorId = searchParams.get("motor");
  const mode = searchParams.get("mode");

  const [motors, setMotors] = useState<Motor[]>([]);
  const [symptoms, setSymptoms] = useState<Gejala[]>([]);

  const [session, setSession] =
    useState<DiagnosisSession | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [retry, setRetry] = useState(0);

  // Memuat data motor dan gejala
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [motorData, symptomData] =
          await Promise.all([
            fetchMotors(),
            fetchSymptoms(),
          ]);

        if (!cancelled) {
          setMotors(motorData);
          setSymptoms(symptomData);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat data diagnosis."
          );

          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  // Membaca diagnosis aktif setiap perubahan navigasi
  useEffect(() => {
    function syncSession() {
      setSession(getDiagnosisSession());
    }

    syncSession();

    window.addEventListener(
      "pageshow",
      syncSession
    );

    return () => {
      window.removeEventListener(
        "pageshow",
        syncSession
      );
    };
  }, [motorId, mode]);

  const selectedMotor = motors.find(
    (motor) => motor.id === motorId
  );

  const savedMotor = motors.find(
    (motor) => motor.id === session?.motorId
  );

  // Membuka proses diagnosis baru
  function handleNewDiagnosis() {
    setSession(getDiagnosisSession());

    router.push("/diagnosis?mode=new", {
      scroll: false,
    });
  }

  // Membuka hasil diagnosis sebelumnya
  function handleViewResult() {
    setSession(getDiagnosisSession());

    router.push("/diagnosis?mode=result", {
      scroll: false,
    });
  }

  // Memilih motor untuk diagnosis baru
  function handleSelectMotor(motor: Motor) {
    router.push(
      `/diagnosis?mode=new&motor=${encodeURIComponent(motor.id)}`,
      {
        scroll: false,
      }
    );
  }

  // Kembali ke pemilihan motor
  function handleChangeMotor() {
    setSession(getDiagnosisSession());

    router.push("/diagnosis?mode=new", {
      scroll: false,
    });
  }

  // Kembali ke halaman utama diagnosis
  function handleBackToOverview() {
    setSession(getDiagnosisSession());

    router.push("/diagnosis", {
      scroll: false,
    });
  }

  function handleRetry() {
    setLoading(true);
    setError(null);

    setRetry((previous) => previous + 1);
  }

  // Loading
  if (loading) {
    return (
      <section
        role="status"
        className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-card p-8"
      >
        <LoaderCircle
          size={36}
          className="animate-spin text-brand"
        />

        <p className="text-sm font-medium text-body">
          Memuat data diagnosis MotorCare...
        </p>
      </section>
    );
  }

  // Error
  if (error) {
    return (
      <section className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-card p-8 text-center">

        <AlertCircle
          size={36}
          className="text-red-500"
        />

        <h2 className="text-xl font-bold text-ink">
          Gagal Memuat Data
        </h2>

        <p className="text-sm text-body">
          {error}
        </p>

        <Button onClick={handleRetry}>
          Coba Lagi
        </Button>
      </section>
    );
  }

  // Membuka kembali hasil diagnosis tersimpan
  if (mode === "result") {
    if (
      session &&
      savedMotor &&
      typeof session.symptomCount === "number" &&
      Array.isArray(session.candidates) &&
      session.candidates.length > 0
    ) {
      return (
        <div className="space-y-6">
          <Stepper currentStep={3} />

          <ResultSummary
            motor={savedMotor}
            symptomCount={session.symptomCount}
            symptomIds={Array.isArray(session.symptomIds) ? session.symptomIds : undefined}
            items={session.candidates}
            onRestart={handleNewDiagnosis}
            onBack={handleBackToOverview}
            readOnly
          />
        </div>
      );
    }

    return (
      <section className="rounded-2xl border border-line bg-card p-6">
        <h2 className="text-xl font-bold text-ink">
          Hasil Lengkap Belum Tersedia
        </h2>

        <p className="mt-2 text-sm text-body">
          Silakan kembali atau lakukan diagnosis baru.
        </p>

        <Button
          variant="outline"
          className="mt-5"
          onClick={handleBackToOverview}
        >
          Kembali
        </Button>
      </section>
    );
  }

  // Overview untuk pengguna yang sudah diagnosis
  if (session && !motorId && mode !== "new") {
    return (
      <DiagnosisOverview
        session={session}
        onNewDiagnosis={handleNewDiagnosis}
        onViewResult={handleViewResult}
      />
    );
  }

  // Tahap pemilihan motor
  if (!selectedMotor) {
    return (
      <div className="space-y-6">

        {session && (
          <Button
            variant="ghost"
            onClick={handleBackToOverview}
          >
            <ArrowLeft size={17} />
            Kembali ke Diagnosis Terakhir
          </Button>
        )}

        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {session ? "Diagnosis baru" : "Diagnosis motor"}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-body">
            Pilih model dan jawab pertanyaan tentang gejala yang kamu alami.
          </p>
        </header>

        <Stepper currentStep={1} />

        {motorId && (
          <div className="rounded-xl border border-line bg-sand p-4">
            <p className="text-sm text-body">
              Model motor yang dipilih tidak
              ditemukan. Silakan pilih kembali
              model motor yang tersedia.
            </p>
          </div>
        )}

        {motors.length > 0 ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <MotorPicker motors={motors} onSelect={handleSelectMotor} />
            <aside className="rounded-xl border border-line bg-sand p-5">
              <h2 className="font-bold text-ink">Sebelum mulai</h2>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Pilih model yang sesuai dengan motormu. Jika ragu tentang suatu gejala, pilih <strong>Tidak yakin</strong>.
              </p>
              {session && (
                <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-body">
                  Hasil sebelumnya tersimpan sampai diagnosis baru menghasilkan kandidat kerusakan.
                </p>
              )}
            </aside>
          </div>
        ) : (
          <section className="rounded-2xl border border-line bg-card p-6">
            <p className="text-sm text-body">
              Data motor belum tersedia.
            </p>

            <Button
              variant="outline"
              onClick={handleRetry}
              className="mt-4"
            >
              Muat Ulang
            </Button>
          </section>
        )}
      </div>
    );
  }

  // Tahap identifikasi gejala dan hasil
  return (
    <div className="space-y-6">

      {session && (
        <Button
          variant="ghost"
          onClick={handleBackToOverview}
        >
          <ArrowLeft size={17} />
          Kembali ke Diagnosis Terakhir
        </Button>
      )}

      <SymptomFlow
        key={selectedMotor.id}
        motor={selectedMotor}
        symptoms={symptoms}
        onChangeMotor={handleChangeMotor}
      />
    </div>
  );
}
