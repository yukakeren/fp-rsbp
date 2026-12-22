import Link from "next/link";

export default function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="MotorCare, ke beranda">
      <svg viewBox="0 0 128 128" className="h-10 w-10" aria-hidden="true">
        <rect width="128" height="128" rx="30" fill="#F47B20" />
        <circle cx="62" cy="68" r="35" fill="none" stroke="#fff" strokeWidth="10" />
        <circle cx="62" cy="68" r="25" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".75" />
        <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".9">
          <line x1="62" y1="68" x2="86" y2="68" />
          <line x1="62" y1="68" x2="79" y2="85" />
          <line x1="62" y1="68" x2="62" y2="92" />
          <line x1="62" y1="68" x2="45" y2="85" />
          <line x1="62" y1="68" x2="38" y2="68" />
          <line x1="62" y1="68" x2="45" y2="51" />
          <line x1="62" y1="68" x2="62" y2="44" />
          <line x1="62" y1="68" x2="79" y2="51" />
        </g>
        <circle cx="62" cy="68" r="8" fill="#fff" />
        <circle cx="62" cy="68" r="3.5" fill="#F47B20" />
        <circle cx="98" cy="30" r="17" fill="#FFF1E0" />
        <path d="M98 21v18M89 30h18" stroke="#F47B20" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block text-xl font-extrabold tracking-tight ${inverted ? "text-white" : "text-ink"}`}>
          Motor<span className="text-brand">Care</span>
        </span>
        <span className={`mt-1 block text-[10px] ${inverted ? "text-white/60" : "text-body"}`}>
          Rawat motor, lebih pintar
        </span>
      </span>
    </Link>
  );
}
