"use client";

import { useEffect, useMemo, useState } from "react";

import Stepper from "./Stepper";
import SelectedMotorCard from "./SelectedMotorCard";
import QuestionCard from "./QuestionCard";
import ProgressCard from "./ProgressCard";
import CandidatesCard from "./CandidatesCard";
import TipCard from "./TipCard";
import ResultSummary from "./ResultSummary";

import Button from "@/components/ui/Button";
import { postDiagnosis } from "@/lib/diagnosis-api";
import { runInsight } from "@/lib/insights-api";
import { readQ07, reconcileRanking, getNextFollowUp, prioritizeNextQuestion, type FollowUpSuggestion } from "@/lib/adaptive-diagnosis";

import type {
  Motor,
  Gejala,
  Jawaban,
  KandidatKerusakan,
} from "@/types/diagnosis";

interface SymptomFlowProps {
  motor: Motor;
  symptoms: Gejala[];
  onChangeMotor: () => void;
}

interface DiagnosisState {
  key: string;
  items: KandidatKerusakan[];
  error: string | null;
  followUps: FollowUpSuggestion[];
  insightError: string | null;
}

export default function SymptomFlow({
  motor,
  symptoms,
  onChangeMotor,
}: SymptomFlowProps) {
  // Mengatur tahapan diagnosis
  const [step, setStep] = useState<"gejala" | "hasil">(
    "gejala"
  );

  // Mengatur posisi pertanyaan
  const [index, setIndex] = useState(0);
  const [questionOrder, setQuestionOrder] = useState<string[]>([]);
  const [retry, setRetry] = useState(0);

  // Menyimpan jawaban pengguna
  const [answers, setAnswers] = useState<
    Record<string, Jawaban>
  >({});

  // Mengatur pilihan kode diagnostik MIL
  const [includeMIL, setIncludeMIL] = useState(false);

  // Menyimpan hasil diagnosis dari API
  const [result, setResult] =
    useState<DiagnosisState | null>(null);

  function handleChangeMotor() {
    onChangeMotor();
  }

  // Menentukan daftar pertanyaan
  const baseQuestions = useMemo(() => {
    const observed = symptoms.filter(
      (item) => item.kategori !== "Kode diagnostik"
    );

    const diagnostic = symptoms.filter(
      (item) => item.kategori === "Kode diagnostik"
    );

    return includeMIL
      ? [...observed, ...diagnostic]
      : observed;
  }, [symptoms, includeMIL]);

  const questions = useMemo(() => {
    const byId = new Map(baseQuestions.map(item => [item.id, item]));
    const ordered: Gejala[] = [];
    for (const id of questionOrder) {
      const item = byId.get(id);
      if (item) {
        ordered.push(item);
        byId.delete(id);
      }
    }
    return [...ordered, ...byId.values()];
  }, [baseQuestions, questionOrder]);

  const total = questions.length;
  const currentQuestion = questions[index];

  // Menghitung jumlah pertanyaan terjawab
  const answered = questions.filter(
    (item) => answers[item.id] !== undefined
  ).length;

  const percent =
    total > 0
      ? Math.round((answered / total) * 100)
      : 0;

  // Mengambil gejala dengan jawaban Ya
  const yesIds = useMemo(() => questions
    .filter((item) => answers[item.id] === "ya")
    .map((item) => item.id)
    .sort(), [answers, questions]);

  const symptomKey = yesIds.join(",");
  const requestKey = `${motor.id}:${symptomKey}:${retry}`;

  // Memanggil API Diagnosis secara dinamis
  useEffect(() => {
    if (!symptomKey) {
      return;
    }

    let cancelled = false;

    async function runDiagnosis() {
      try {
        const symptomIds = symptomKey.split(",");
        const [diagnosis, insight] = await Promise.allSettled([
          postDiagnosis(motor.id, symptomIds),
          runInsight({ queryId: "Q07", params: { motorId: motor.id, symptomIds } }),
        ]);

        if (diagnosis.status === "rejected") throw diagnosis.reason;
        let data = diagnosis.value;
        let followUps: FollowUpSuggestion[] = [];
        let insightError: string | null = null;

        try {
          if (insight.status === "rejected") throw insight.reason;
          const analysis = readQ07(insight.value);
          data = reconcileRanking(data, analysis.ranking);
          followUps = analysis.followUps;
        } catch (error) {
          insightError = error instanceof Error ? error.message : "Q07 belum tersedia.";
        }

        if (!cancelled) {
          setResult({
            key: requestKey,
            items: data,
            error: null,
            followUps,
            insightError,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setResult({
            key: requestKey,
            items: [],
            followUps: [],
            insightError: null,
            error:
              err instanceof Error
                ? err.message
                : "Terjadi kesalahan saat diagnosis.",
          });
        }
      }
    }

    runDiagnosis();

    return () => {
      cancelled = true;
    };
  }, [motor.id, symptomKey, requestKey]);

  // Memastikan hasil sesuai jawaban terbaru
  const currentResult =
    result?.key === requestKey && symptomKey
      ? result
      : null;

  const items = currentResult?.items ?? [];
  const error = currentResult?.error ?? null;

  const loading =
    symptomKey.length > 0 && currentResult === null;

  const nextSuggestion = getNextFollowUp(questions, index, answers, currentResult?.followUps ?? []);

  // Menyimpan jawaban pengguna
  function handleAnswer(answer: Jawaban) {
    if (!currentQuestion) return;

    if (
      answers[currentQuestion.id] !== answer &&
      (
        answer === "ya" ||
        answers[currentQuestion.id] === "ya"
      )
    ) {
      setResult(null);
    }

    setAnswers((previous) => ({
      ...previous,
      [currentQuestion.id]: answer,
    }));
  }

  // Kembali ke pertanyaan sebelumnya
  function handlePrevious() {
    setIndex((previous) =>
      Math.max(0, previous - 1)
    );
  }

  // Melanjutkan pertanyaan atau menampilkan hasil
  function handleNext() {
    if (
      !currentQuestion ||
      !answers[currentQuestion.id] ||
      loading
    ) {
      return;
    }

    if (index === total - 1) {
      setStep("hasil");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } else {
      if (nextSuggestion) {
        setQuestionOrder(prioritizeNextQuestion(questions, index, nextSuggestion.idGejala));
      }
      setIndex((previous) => previous + 1);
    }
  }

  // Mengulang diagnosis tanpa menghapus hasil sebelumnya
  function handleRestart() {
    setAnswers({});
    setQuestionOrder([]);
    setIndex(0);
    setIncludeMIL(false);
    setResult(null);
    setStep("gejala");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Kembali ke pertanyaan tanpa menghapus diagnosis aktif
  function handleBackToQuestions() {
    setStep("gejala");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Mengatur pilihan kode diagnostik MIL
  function handleMILChange(checked: boolean) {
    setIncludeMIL(checked);
    setQuestionOrder([]);
    setIndex(0);
    setStep("gejala");

    if (!checked) {
      const milIds = new Set(
        symptoms
          .filter(
            (item) =>
              item.kategori === "Kode diagnostik"
          )
          .map((item) => item.id)
      );

      const hasConfirmedMIL = Object.entries(
        answers
      ).some(
        ([id, answer]) =>
          milIds.has(id) && answer === "ya"
      );

      if (hasConfirmedMIL) {
        setResult(null);
      }

      setAnswers((previous) =>
        Object.fromEntries(
          Object.entries(previous).filter(
            ([id]) => !milIds.has(id)
          )
        )
      );
    }
  }

  // Kondisi ketika data gejala tidak tersedia
  if (!currentQuestion || total === 0) {
    return (
      <div className="space-y-6">
        <Stepper currentStep={2} />

        <section className="rounded-2xl border border-line bg-card p-6">
          <p className="text-body">
            Data gejala belum tersedia.
          </p>

          <Button
            variant="outline"
            onClick={handleChangeMotor}
            className="mt-4"
          >
            Kembali Pilih Motor
          </Button>
        </section>
      </div>
    );
  }

  // ==========================================
  // HALAMAN HASIL DIAGNOSIS
  // Layout full width sesuai desain Stitch
  // ==========================================

  if (step === "hasil") {
    return (
      <div className="space-y-6">
      <Stepper currentStep={3} />

      {error && <Button variant="outline" onClick={() => setRetry(old => old + 1)}>Coba Lagi Diagnosis</Button>}
      {currentResult?.insightError && !error && <p role="status" className="rounded-xl border border-line bg-sand p-3 text-sm text-body">Analisis Q07 belum tersedia. Hasil memakai ranking diagnosis dasar. <button type="button" className="font-semibold text-brand-dark underline" onClick={() => setRetry(old => old + 1)}>Coba lagi</button></p>}
      <ResultSummary
        motor={motor}
        symptomCount={yesIds.length}
        symptomIds={yesIds}
        items={items}
        loading={loading}
        error={error}
        onRestart={handleRestart}
        onBack={handleBackToQuestions}
      />
      </div>
    );
  }

  // ==========================================
  // HALAMAN TROUBLESHOOTING
  // Layout dua kolom
  // ==========================================

  return (
    <div className="space-y-6">

      {/* Header halaman Troubleshooting */}
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Identifikasi gejala
        </h1>

        <p className="mt-3 text-base leading-relaxed text-body">
          Jawab pertanyaan berikut untuk
          mengidentifikasi kemungkinan kerusakan
          pada motormu.
        </p>
      </header>

      {/* Stepper */}
      <Stepper currentStep={2} />

      {/* Layout utama */}
      <div
        className="
          grid items-start gap-6
          lg:grid-cols-[minmax(0,1fr)_20rem]
        "
      >

        {/* Kolom kiri */}
        <div className="min-w-0 space-y-6">

          {/* Informasi motor terpilih */}
          <SelectedMotorCard
            motor={motor}
            onChangeMotor={handleChangeMotor}
          />

          {/* Pertanyaan diagnosis */}
          <QuestionCard
            index={index}
            total={total}
            kategori={currentQuestion.kategori}
            pertanyaan={
              currentQuestion.kategori ===
              "Kode diagnostik"
                ? `Apakah motormu menunjukkan ${currentQuestion.nama}?`
                : `Apakah motormu mengalami gejala berikut: ${currentQuestion.nama}?`
            }
            petunjuk={currentQuestion.deskripsi}
            jawaban={answers[currentQuestion.id]}
            percent={percent}
            isLast={index === total - 1}
            onAnswer={handleAnswer}
            onPrev={handlePrevious}
            onNext={handleNext}
            nextLoading={loading}
          />

          {/* Pilihan kode diagnostik MIL */}
          <label
            className="
              flex cursor-pointer items-start gap-3
              rounded-xl border border-line
              bg-card p-4
            "
          >
            <input
              type="checkbox"
              checked={includeMIL}
              onChange={(event) =>
                handleMILChange(event.target.checked)
              }
              className="mt-1 h-4 w-4 accent-brand"
            />

            <div>
              <p className="text-sm font-semibold text-ink">
                Sertakan Kode Diagnostik MIL
              </p>

              <p className="mt-1 text-xs leading-relaxed text-body">
                Aktifkan jika kamu mengetahui kode
                indikator kerusakan pada motormu.
              </p>
            </div>
          </label>

          {/* Q07 — prioritas pertanyaan pembeda */}
          {index < total - 1 && (
            <section className="rounded-2xl border border-line bg-card px-5 py-4">
              <h3 className="font-semibold text-ink">Pertanyaan Lanjutan</h3>
              {loading ? (
                <p role="status" className="mt-2 text-sm text-body">Menentukan pertanyaan berikutnya berdasarkan jawaban terkonfirmasi...</p>
              ) : currentResult?.insightError || error ? (
                <div className="mt-2 space-y-2 text-sm text-body">
                  <p>Analisis adaptif belum tersedia. Kamu tetap bisa melanjutkan urutan biasa.</p>
                  <button type="button" onClick={() => setRetry(old => old + 1)} className="font-semibold text-brand-dark underline">Coba lagi</button>
                </div>
              ) : nextSuggestion ? (
                <>
                  <p className="mt-2 text-sm font-semibold text-ink">{nextSuggestion.gejalaPembeda}</p>
                  <p className="mt-1 text-xs leading-relaxed text-body">
                    Pertanyaan ini membedakan {nextSuggestion.kandidatTerkait} kandidat yang memiliki relasi gejala tersebut dan {nextSuggestion.kandidatTidakTerkait} kandidat tanpa relasi tercatat. Tidak ada relasi tercatat bukan bukti gejala tidak dialami.
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-body">Dilanjutkan dengan urutan pertanyaan biasa. {symptomKey ? "Belum ada pertanyaan pembeda lain yang dapat ditanyakan." : "Pertanyaan adaptif tersedia setelah ada gejala terkonfirmasi."}</p>
              )}
            </section>
          )}

          {/* Tips diagnosis */}
          <TipCard />
        </div>

        {/* Kolom kanan */}
        <aside className="space-y-6">

          {/* Progres diagnosis */}
          <ProgressCard
            answered={answered}
            total={total}
            percent={percent}
          />

          {/* Ranking kandidat kerusakan */}
          <CandidatesCard
            items={items}
            loading={loading}
            error={error}
            limit={3}
            symptomCount={yesIds.length}
          />
        </aside>
      </div>
    </div>
  );
}
