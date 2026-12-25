
import { Suspense } from "react";
import type { Metadata } from "next";
import { LoaderCircle } from "lucide-react";

import DiagnosisWizard from "@/components/diagnosis/DiagnosisWizard";

export const metadata: Metadata = {
  title: "Diagnosis Motor | MotorCare",
  description:
    "Identifikasi kemungkinan kerusakan motor berdasarkan Knowledge Graph MotorCare.",
};

export default function DiagnosisPage() {
  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 lg:py-12">
        <Suspense
          fallback={
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-card p-8">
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
    </div>
  );
}
