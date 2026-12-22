import Container from "@/components/ui/Container";
import MotorSelect from "./MotorSelect";
import { ScooterArt } from "./illustrations";

export default function Hero() {
  return (
    <section>
      <Container className="grid items-center gap-10 py-10 md:py-16 lg:grid-cols-2">
        <div>
          <span className="inline-block rounded-full bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-dark">
            Diagnosis motor pintar
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Motormu,
            <br />
            Prioritas Kami
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed">
            Diagnosis masalah motormu, temukan solusi yang tepat, dan jaga
            performanya tetap prima.
          </p>
          <div className="mt-8">
            <MotorSelect />
          </div>
          <p className="mt-3 pl-4 font-hand text-2xl text-body">
            ↳ Dari gejala hingga solusi
          </p>
        </div>

        <div className="rounded-[2rem] bg-sand p-4 sm:p-6">
          <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-card">
            <ScooterArt className="w-[88%]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
