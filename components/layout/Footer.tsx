import Link from "next/link";
import { Camera, Play, Mail } from "lucide-react";
import Logo from "./Logo";
import Container from "@/components/ui/Container";

const quick = [
  { href: "/", label: "Beranda" },
  { href: "/diagnosis", label: "Diagnosis" },
  { href: "/bengkel", label: "Bengkel" },
  { href: "/tentang", label: "Tentang" },
];
const services = [
  { href: "/diagnosis", label: "Diagnosis Gejala" },
  { href: "/diagnosis", label: "Estimasi Biaya" },
  { href: "/bengkel", label: "Cari Bengkel" },
  { href: "/profil", label: "Pengingat Perawatan" },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t-[3px] border-brand bg-ink text-white/80">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo inverted />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            Teman perawatan motormu: diagnosis gejala, suku cadang yang sesuai,
            dan rekomendasi bengkel.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Tautan Cepat</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quick.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Layanan</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Kontak</h3>
          {/* Alamat email contoh: ganti dengan kontak tim yang sebenarnya */}
          <p className="mt-4 text-sm">halo@motorcare.id</p>
          <div className="mt-4 flex gap-3">
            {[Camera, Play, Mail].map((Icon, i) => (
              <span
                key={i}
                className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white"
                aria-hidden="true"
              >
                <Icon size={18} />
              </span>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs sm:flex-row sm:justify-between">
          <p>© 2026 MotorCare. Hak cipta dilindungi.</p>  
          <p>Rawat motor, lebih pintar</p>
        </Container>
      </div>
    </footer>
  );
}
