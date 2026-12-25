
import { Suspense } from "react";
import type { Metadata } from "next";
import { LoaderCircle } from "lucide-react";

import CostEstimationWizard from
  "@/components/cost-estimation/CostEstimationWizard";

export const metadata: Metadata = {
  title: "Estimasi Biaya | MotorCare",
  description:
    "Ketahui estimasi biaya perbaikan motor berdasarkan hasil diagnosis dan suku cadang kompatibel.",
};

export default function CostEstimationPage() {
  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 lg:py-12">
        <Suspense
          fallback={
            <div
              role="status"
              className="flex min-h-64 flex-col items-center justify-center gap-3"
            >
              <LoaderCircle
                size={32}
                className="animate-spin text-brand"
              />

              <p className="text-sm text-body">
                Memuat halaman estimasi biaya...
              </p>
            </div>
          }
        >
          <CostEstimationWizard />
        </Suspense>
      </div>
    </div>
  );
}