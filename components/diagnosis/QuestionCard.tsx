
import {
  Check,
  X,
  HelpCircle,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import Button from "@/components/ui/Button";
import type { Jawaban } from "@/types/diagnosis";

interface QuestionCardProps {
  index: number;
  total: number;
  kategori: string;
  pertanyaan: string;
  petunjuk?: string;
  jawaban?: Jawaban;
  percent: number;
  isLast: boolean;
  nextLoading?: boolean;
  onAnswer: (jawaban: Jawaban) => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function QuestionCard({
  index,
  total,
  kategori,
  pertanyaan,
  petunjuk,
  jawaban,
  percent,
  isLast,
  nextLoading = false,
  onAnswer,
  onPrev,
  onNext,
}: QuestionCardProps) {
  return (
    <section
      className="
        rounded-[28px] border-2 border-brand
        bg-card p-6 sm:p-8
      "
    >
      {/* Informasi pertanyaan */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="
            rounded-full bg-peach px-4 py-2
            text-xs font-bold uppercase
            tracking-wide text-brand-dark
          "
        >
          Pertanyaan {index + 1} dari {total} • {kategori}
        </span>

        <span className="text-sm font-semibold text-body">
          {percent}% Selesai
        </span>
      </div>

      {/* Pertanyaan utama */}
      <h2
        className="
          mt-8 text-2xl font-bold leading-snug
          text-ink sm:text-3xl
        "
      >
        {pertanyaan}
      </h2>

      {/* Petunjuk pertanyaan */}
      <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">
        {petunjuk ||
          "Pilih jawaban yang paling sesuai dengan kondisi motormu saat ini."}
      </p>

      {/* Pilihan jawaban */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Button
          variant={jawaban === "ya" ? "primary" : "outline"}
          onClick={() => onAnswer("ya")}
          aria-pressed={jawaban === "ya"}
          className="min-h-12"
        >
          <Check size={20} />
          Ya
        </Button>

        <Button
          variant={jawaban === "tidak" ? "primary" : "outline"}
          onClick={() => onAnswer("tidak")}
          aria-pressed={jawaban === "tidak"}
          className="min-h-12"
        >
          <X size={20} />
          Tidak
        </Button>

        <Button
          variant={
            jawaban === "tidak_yakin" ? "primary" : "soft"
          }
          onClick={() => onAnswer("tidak_yakin")}
          aria-pressed={jawaban === "tidak_yakin"}
          className="min-h-12"
        >
          <HelpCircle size={20} />
          Tidak Yakin
        </Button>
      </div>

      {/* Navigasi pertanyaan */}
      <div
        className="
          mt-8 flex flex-wrap items-center
          justify-between gap-3
          border-t border-line pt-5
        "
      >
        <Button
          variant="ghost"
          onClick={onPrev}
          disabled={index === 0}
          className="px-0"
        >
          <ArrowLeft size={17} />
          Sebelumnya
        </Button>

        <Button
          variant="primary"
          onClick={onNext}
          disabled={!jawaban || nextLoading}
        >
          {nextLoading ? "Menganalisis..." : isLast ? "Lihat Hasil" : "Selanjutnya"}
          <ArrowRight size={17} />
        </Button>
      </div>
    </section>
  );
}
