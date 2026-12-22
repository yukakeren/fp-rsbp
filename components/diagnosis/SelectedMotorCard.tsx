
import { Bike, ArrowLeftRight } from "lucide-react";
import Button from "@/components/ui/Button";
import type { Motor } from "@/types/diagnosis";

interface SelectedMotorCardProps {
  motor: Motor;
  onChangeMotor: () => void;
}

export function motorDetail(motor: Motor): string {
  return `${motor.tahun} • ${motor.cc} cc • ${
    motor.tipe === "matic" ? "Matic" : motor.tipe
  }`;
}

export default function SelectedMotorCard({
  motor,
  onChangeMotor,
}: SelectedMotorCardProps) {
  return (
    <section
      className="
        flex flex-col gap-5
        rounded-2xl border border-line
        bg-card p-5
        sm:flex-row sm:items-center
      "
    >
      {/* Ilustrasi motor */}
      <div
        className="
          flex h-24 w-32 shrink-0
          items-center justify-center
          rounded-xl bg-sand
        "
      >
        <Bike
          size={56}
          strokeWidth={1.5}
          className="text-brand-dark"
        />
      </div>

      {/* Informasi motor */}
      <div className="min-w-0 flex-1">
        <p
          className="
            text-xs font-bold uppercase
            tracking-wider text-brand-dark
          "
        >
          Motor Terpilih
        </p>

        <h2 className="mt-1 text-xl font-bold text-ink">
          {motor.model}
        </h2>

        <p className="mt-1 text-sm text-body">
          {motorDetail(motor)}
        </p>
      </div>

      {/* Tombol ganti motor */}
      <Button
        variant="outline"
        onClick={onChangeMotor}
        className="shrink-0 whitespace-nowrap"
      >
        <ArrowLeftRight size={16} />
        Ganti Motor
      </Button>
    </section>
  );
}
