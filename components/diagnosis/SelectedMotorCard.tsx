import { Bike } from "lucide-react";
import Button from "@/components/ui/Button";
import type { Motor } from "@/types/diagnosis";

interface SelectedMotorCardProps {
  motor: Motor;
  onChangeMotor: () => void;
}

export function motorDetail(motor: Motor): string {
  return `${motor.tahun} • ${motor.cc} cc • ${motor.tipe === "matic" ? "Matic" : motor.tipe}`;
}

export default function SelectedMotorCard({ motor, onChangeMotor }: SelectedMotorCardProps) {
  return (
    <section aria-label="Motor terpilih" className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sand text-brand-dark">
        <Bike size={22} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{motor.model}</p>
        <p className="mt-0.5 text-xs text-body">{motorDetail(motor)}</p>
      </div>
      <Button variant="ghost" onClick={onChangeMotor} className="shrink-0">
        Ganti Motor
      </Button>
    </section>
  );
}
