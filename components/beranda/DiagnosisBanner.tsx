import { ArrowRight, ClipboardList } from "lucide-react";
import ButtonLink from "@/components/ui/ButtonLink";

export default function DiagnosisBanner() {
  return (
    <section className="flex flex-col items-start gap-5 rounded-xl border border-line bg-sand p-5 sm:flex-row sm:items-center sm:p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-card text-brand-dark">
        <ClipboardList size={22} aria-hidden="true" />
      </span>
      <div className="flex-1">
        <h2 className="text-lg font-bold text-ink">Periksa gejala motor</h2>
        <p className="mt-1 text-sm leading-relaxed text-body">Jawab beberapa pertanyaan untuk melihat kemungkinan kerusakan.</p>
      </div>
      <ButtonLink href="/diagnosis?mode=new">
        Mulai Diagnosis <ArrowRight size={17} aria-hidden="true" />
      </ButtonLink>
    </section>
  );
}
