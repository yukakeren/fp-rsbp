
import { Suspense } from "react";
import type { Metadata } from "next";
import { LoaderCircle } from "lucide-react";

import DiagnosisWizard from "@/components/diagnosis/DiagnosisWizard";

export const metadata: Metadata = {
  title: "Diagnosis Motor | MotorCare",
  description:
    "Identifikasi kemungkinan kerusakan motor berdasarkan gejala menggunakan Knowledge Graph MotorCare.",
};

export default function DiagnosisPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div
        className="
          mx-auto w-full max-w-[1440px]
          px-4 py-8 sm:px-6 lg:px-8
          lg:py-10
        "
      >
        <Suspense
          fallback={
            <div
              role="status"
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-4
                rounded-2xl border border-line
                bg-card p-8
              "
            >
              <LoaderCircle
                size={36}
                className="animate-spin text-brand"
              />

              <p className="text-sm text-body">
                Memuat halaman diagnosis...
              </p>
            </div>
          }
        >
          <DiagnosisWizard />
        </Suspense>
      </div>
    </main>
  );
}
