import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { ScooterArt } from "./illustrations";

export default function CtaBanner() {
  return (
    <section>
      <Container className="pt-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-sand px-7 py-12 md:grid-cols-2 md:px-14 md:py-16">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              Jaga Motormu
              <br />
              Tetap Prima
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed">
              Mulai diagnosis motormu dan temukan solusi perawatan yang tepat.
            </p>
            <ButtonLink href="/diagnosis" className="mt-7">
              Mulai Diagnosis <ArrowRight size={16} aria-hidden="true" />
            </ButtonLink>
          </div>

          {/* Gambar motor: ganti dengan <Image> dari /public/images bila aset Stitch sudah ada */}
          <div className="mx-auto w-full max-w-md">
            <ScooterArt className="-scale-x-100 w-full" />
          </div>
        </div>
      </Container>
    </section>
  );
}
