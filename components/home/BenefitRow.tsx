import { ScanSearch, Settings, Banknote, ShieldCheck } from "lucide-react";
import Container from "@/components/ui/Container";

const items = [
  { icon: ScanSearch, title: "Diagnosis Cerdas", desc: "Temukan masalah motor dalam hitungan menit lewat pertanyaan ya/tidak yang terarah." },
  { icon: Settings, title: "Suku Cadang Sesuai", desc: "Rekomendasi suku cadang yang cocok dengan model motormu." },
  { icon: Banknote, title: "Estimasi Biaya Transparan", desc: "Lihat kisaran biaya suku cadang dan jasa sebelum datang ke bengkel." },
  { icon: ShieldCheck, title: "Bengkel Terpercaya", desc: "Terhubung dengan bengkel terdekat beserta layanan yang tersedia." },
];

export default function BenefitRow() {
  return (
    <section>
      <Container className="grid gap-5 py-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-line bg-card p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-sand text-brand-dark">
              <Icon size={20} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
