
import { Bike, ArrowRight } from "lucide-react";
import type { Motor } from "@/types/diagnosis";
import { motorDetail } from "./SelectedMotorCard";

interface MotorPickerProps {
  motors: Motor[];
  onSelect: (motor: Motor) => void;
}

export default function MotorPicker({
  motors,
  onSelect,
}: MotorPickerProps) {
  return (
    <section
      className="
        rounded-2xl border border-line
        bg-card p-6 sm:p-8
      "
    >
      <h2 className="text-2xl font-bold text-ink">
        Pilih Model Motormu
      </h2>

      <p className="mt-2 text-sm text-body">
        Pilih model motor yang ingin kamu diagnosis
        untuk mendapatkan hasil yang sesuai.
      </p>

      {motors.length === 0 ? (
        <p className="mt-6 text-sm text-body">
          Belum ada data motor yang tersedia.
        </p>
      ) : (
        <div
          className="
            mt-6 grid grid-cols-1 gap-5
            sm:grid-cols-2 lg:grid-cols-3
          "
        >
          {motors.map((motor) => (
            <button
              key={motor.id}
              type="button"
              onClick={() => onSelect(motor)}
              className="
                group flex flex-col
                rounded-2xl border border-line
                bg-cream p-5 text-left
                transition-all duration-200
                hover:-translate-y-1
                hover:border-brand
                hover:shadow-md
                focus-visible:outline-2
                focus-visible:outline-brand
              "
            >
              {/* Ilustrasi motor */}
              <div
                className="
                  flex h-36 w-full
                  items-center justify-center
                  rounded-xl bg-sand
                "
              >
                <Bike
                  size={72}
                  strokeWidth={1.4}
                  className="text-brand-dark"
                />
              </div>

              {/* Informasi motor */}
              <h3 className="mt-4 text-lg font-bold text-ink">
                {motor.model}
              </h3>

              <p className="mt-1 text-sm text-body">
                {motorDetail(motor)}
              </p>

              {/* Tombol pilih */}
              <div
                className="
                  mt-5 flex w-full items-center
                  justify-center gap-2
                  rounded-full bg-brand
                  px-4 py-3 text-sm font-semibold
                  text-ink
                  transition-colors
                  group-hover:bg-brand-dark
                "
              >
                Pilih Motor
                <ArrowRight size={16} />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
