
import { Lightbulb } from "lucide-react";

export default function TipCard() {
  return (
    <aside className="flex items-start gap-4 rounded-2xl border border-line bg-sand p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-peach">
        <Lightbulb
          size={22}
          className="text-brand-dark"
        />
      </div>

      <div>
        <h3 className="font-bold text-ink">
          Tips Diagnosis
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-body">
          Jawab setiap pertanyaan sesuai kondisi
          motormu. Jika kamu ragu atau belum pernah
          mengalami gejala tersebut, pilih
          &quot;Tidak Yakin&quot; agar hasil diagnosis
          tidak didasarkan pada tebakan.
        </p>
      </div>
    </aside>
  );
}
