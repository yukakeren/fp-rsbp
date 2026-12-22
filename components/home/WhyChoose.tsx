import { Sparkles, ListChecks, Receipt, Store } from "lucide-react";
import Container from "@/components/ui/Container";

const items = [
  { icon: Sparkles, title: "Rekomendasi Cerdas", desc: "Saran perawatan yang disesuaikan dengan model motor dan kebiasaan berkendaramu." },
  { icon: ListChecks, title: "Diagnosis Mudah", desc: "Pertanyaan ya/tidak berbahasa sederhana yang bisa diikuti siapa saja." },
  { icon: Receipt, title: "Harga Transparan", desc: "Estimasi suku cadang dan jasa di depan, tanpa kejutan biaya tambahan." },
  { icon: Store, title: "Bengkel Terpercaya", desc: "Pilih bengkel berdasarkan layanan, biaya, dan ketersediaan suku cadang." },
];

export default function WhyChoose() {
  return (
    <section>
      <Container className="pt-20">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Kenapa Memilih MotorCare?
        </h2>
        <p className="mt-3 max-w-2xl text-lg">
          Dibuat untuk pengendara yang ingin jawaban jelas tanpa menebak-nebak di bengkel.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-line bg-card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-sand text-brand-dark">
                <Icon size={18} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
