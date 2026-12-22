
import { Suspense } from "react";
import type { Metadata } from "next";

import {
  LoaderCircle,
} from "lucide-react";

import WorkshopFinder from
  "@/components/workshop/WorkshopFinder";

export const metadata: Metadata = {
  title: "Cari Bengkel | MotorCare",
  description:
    "Temukan bengkel dan estimasi biaya jasa berdasarkan kebutuhan perawatan motormu.",
};

export default function WorkshopPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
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
                Memuat halaman bengkel...
              </p>
            </div>
          }
        >
          <WorkshopFinder />
        </Suspense>
      </div>
    </main>
  );
}