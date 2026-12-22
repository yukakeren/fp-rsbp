import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import { ClipboardArt, GearArt, CostArt, HelmetArt } from "./illustrations";

const features = [
  { href: "/diagnosis", title: "Diagnosis Gejala", desc: "Kenali kemungkinan masalah motor lewat pertanyaan gejala yang terarah.", art: <ClipboardArt /> },
  { href: "/diagnosis", title: "Perbaikan & Suku Cadang", desc: "Lihat tindakan perbaikan yang disarankan dan komponen yang kompatibel.", art: <GearArt /> },
  { href: "/diagnosis", title: "Estimasi Biaya", desc: "Perkirakan biaya perbaikan sebelum datang ke bengkel.", art: <CostArt /> },
  { href: "/bengkel", title: "Cari Bengkel", desc: "Temukan bengkel terdekat beserta layanan yang tersedia.", art: <HelmetArt /> },
];

export default function FeatureCards() {
  return (
    <section id="fitur">
      <Container className="pt-16">
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Jelajahi Fitur Kami
        </h2>
        <p className="mt-3 max-w-2xl text-lg">
          Semua yang kamu perlukan untuk memahami gejala, merencanakan perbaikan,
          dan merawat motormu.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <article key={f.title} className="flex flex-col rounded-2xl border border-line bg-card p-5">
              <div className="grid aspect-[4/3] place-items-center rounded-xl bg-sand/60">
                {f.art}
              </div>
              <h3 className="mt-5 text-xl font-bold text-ink">{f.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed">{f.desc}</p>
              <Link
                href={f.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark"
              >
                Selengkapnya <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
