import { Bike, CalendarCheck, BellRing } from "lucide-react";
import Container from "@/components/ui/Container";

const items = [
  { icon: Bike, title: "Profil Motor", desc: "Simpan model, kilometer tempuh, dan riwayat servis motormu." },
  { icon: CalendarCheck, title: "Pengingat Perawatan", desc: "Dapatkan pengingat untuk komponen yang mendekati batas umur pakai." },
  { icon: BellRing, title: "Peringatan Risiko Kerusakan", desc: "Kenali tanda aus sejak dini sebelum jadi kerusakan mahal." },
];

export default function SupportStrip() {
  return (
    <section>
      <Container className="grid gap-5 pt-10 md:grid-cols-3">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-4 rounded-2xl bg-sand p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-brand">
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
