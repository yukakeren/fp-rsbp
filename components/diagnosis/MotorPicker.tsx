import { ArrowRight, Bike } from "lucide-react";
import type { Motor } from "@/types/diagnosis";
import { motorDetail } from "./SelectedMotorCard";

interface MotorPickerProps {
  motors: Motor[];
  onSelect: (motor: Motor) => void;
}

export default function MotorPicker({ motors, onSelect }: MotorPickerProps) {
  return (
    <section aria-labelledby="motor-picker-heading" className="rounded-xl border border-line bg-card">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <h2 id="motor-picker-heading" className="text-lg font-bold text-ink">Pilih model motor</h2>
      </div>
      <ul className="divide-y divide-line">
        {motors.map((motor) => (
          <li key={motor.id}>
            <button
              type="button"
              onClick={() => onSelect(motor)}
              className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-sand focus-visible:outline-offset-[-2px] sm:px-6"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-sand text-brand-dark group-hover:bg-peach">
                <Bike size={23} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{motor.model}</span>
                <span className="mt-1 block text-sm text-body">{motorDetail(motor)}</span>
              </span>
              <ArrowRight className="shrink-0 text-brand-dark" size={19} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
