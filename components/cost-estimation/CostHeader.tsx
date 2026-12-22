
import { Bike } from "lucide-react";

import type {
  CostMotor,
  CostFault,
} from "@/types/cost-estimation";

interface CostHeaderProps {
  motor: CostMotor;
  fault: CostFault;
}

export default function CostHeader({
  motor,
  fault,
}: CostHeaderProps) {
  return (
    <header className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Estimasi Biaya Perbaikan
        </h1>

        <p className="mt-2 text-base leading-relaxed text-body">
          Ketahui perkiraan biaya perbaikan motormu
          sebelum mengunjungi bengkel.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-sand">
          <Bike
            size={30}
            className="text-brand-dark"
          />
        </div>

        <div>
          <p className="font-bold text-ink">
            {motor.model}
          </p>

          <p className="mt-1 text-xs text-body">
            {motor.tahun} • {motor.cc} cc
          </p>

          <p className="mt-1 text-xs text-body">
            Diagnosis: {fault.nama}
          </p>
        </div>
      </div>
    </header>
  );
}