import Link from "next/link";
import { Wrench } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/beranda" className="inline-flex shrink-0 items-center gap-2.5 rounded-md" aria-label="MotorCare, ke beranda">
      <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
        <Wrench size={19} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight text-ink">MotorCare</span>
    </Link>
  );
}
