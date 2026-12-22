
import { Check } from "lucide-react";

interface StepperProps {
  currentStep: 1 | 2 | 3;
}

const steps = [
  {
    number: 1,
    title: "Pilih Motor",
  },
  {
    number: 2,
    title: "Identifikasi Gejala",
  },
  {
    number: 3,
    title: "Hasil Diagnosis",
  },
] as const;

export default function Stepper({
  currentStep,
}: StepperProps) {
  return (
    <nav
      aria-label="Tahapan diagnosis"
      className="
        grid grid-cols-1 gap-4
        rounded-2xl border border-line
        bg-card p-5
        sm:grid-cols-3 sm:gap-6
      "
    >
      {steps.map((step) => {
        const completed = step.number < currentStep;
        const active = step.number === currentStep;

        return (
          <div
            key={step.number}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-3"
          >
            <div
              className={`
                flex h-11 w-11 shrink-0
                items-center justify-center
                rounded-full text-sm font-bold
                ${
                  completed
                    ? "bg-brand text-white"
                    : active
                      ? "bg-brand text-white"
                      : "bg-sand text-body"
                }
              `}
            >
              {completed ? (
                <Check size={21} strokeWidth={2.5} />
              ) : (
                step.number
              )}
            </div>

            <div>
              <p
                className={`
                  text-xs font-semibold
                  ${active ? "text-brand-dark" : "text-body"}
                `}
              >
                Tahap {step.number}
                {active && " • Aktif"}
              </p>

              <p
                className={`
                  mt-1 text-sm font-bold
                  ${
                    active || completed
                      ? "text-ink"
                      : "text-body"
                  }
                `}
              >
                {step.title}
              </p>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
