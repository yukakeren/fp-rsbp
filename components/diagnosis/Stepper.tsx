import { Check } from "lucide-react";

const steps = ["Pilih motor", "Gejala", "Hasil"] as const;

export default function Stepper({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Tahapan diagnosis">
      <ol className="grid grid-cols-3 gap-3 sm:gap-6">
        {steps.map((title, index) => {
          const step = index + 1;
          const active = step === currentStep;
          const completed = step < currentStep;
          return (
            <li
              key={title}
              aria-current={active ? "step" : undefined}
              className={`flex items-center gap-2 border-b-2 pb-3 text-xs font-semibold sm:gap-3 sm:text-sm ${
                active ? "border-brand text-brand-dark" : "border-line text-body"
              }`}
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs ${
                active ? "bg-brand text-white" : completed ? "bg-peach text-brand-dark" : "bg-sand"
              }`} aria-hidden="true">
                {completed ? <Check size={14} /> : step}
              </span>
              <span>{title}</span>
              {completed && <span className="sr-only">selesai</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
