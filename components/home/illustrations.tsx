/* Ilustrasi datar sederhana sebagai pengganti sementara gambar dari Stitch.
   Ganti dengan <Image> dari /public/images bila aset aslinya sudah ada. */

export function ScooterArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label="Ilustrasi sepeda motor matic">
      <ellipse cx="205" cy="270" rx="170" ry="10" fill="#e8cfae" opacity=".6" />
      {/* roda */}
      {[90, 320].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="225" r="40" fill="#2b2420" />
          <circle cx={cx} cy="225" r="26" fill="#fff8ef" />
          <circle cx={cx} cy="225" r="8" fill="#f47b20" />
        </g>
      ))}
      {/* knalpot */}
      <rect x="62" y="203" width="80" height="11" rx="5.5" fill="#8a7b6c" />
      {/* bodi belakang */}
      <path d="M60 190 C60 140 110 120 170 122 L215 125 L215 170 L195 205 L110 205 C80 205 60 200 60 190 Z" fill="#f47b20" />
      {/* jok */}
      <path d="M85 118 C110 98 190 98 215 112 L215 128 L85 132 Z" fill="#fff8ef" stroke="#f5dec3" strokeWidth="2" />
      {/* lantai */}
      <rect x="190" y="198" width="100" height="14" rx="7" fill="#f6d9b8" />
      {/* tameng depan */}
      <path d="M255 70 C290 70 305 95 300 140 L292 205 L258 205 L262 150 C262 120 255 95 255 70 Z" fill="#f47b20" />
      <line x1="300" y1="120" x2="320" y2="225" stroke="#2b2420" strokeWidth="7" strokeLinecap="round" />
      {/* stang */}
      <path d="M258 66 L302 56" stroke="#2b2420" strokeWidth="6" strokeLinecap="round" />
      <circle cx="294" cy="102" r="9" fill="#fff1e0" />
    </svg>
  );
}

const box = "h-28 w-28";

export function ClipboardArt() {
  return (
    <svg viewBox="0 0 120 120" className={box} aria-hidden="true">
      <rect x="28" y="22" width="64" height="82" rx="10" fill="#fff8ef" stroke="#f5dec3" strokeWidth="3" />
      <rect x="44" y="14" width="32" height="16" rx="6" fill="#f47b20" />
      <g stroke="#f47b20" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M40 54l5 5 9-10" />
        <path d="M40 78l5 5 9-10" />
      </g>
      <g stroke="#e8cfae" strokeWidth="4" strokeLinecap="round">
        <line x1="62" y1="54" x2="80" y2="54" />
        <line x1="62" y1="78" x2="80" y2="78" />
      </g>
    </svg>
  );
}

export function GearArt() {
  return (
    <svg viewBox="0 0 120 120" className={box} aria-hidden="true">
      <circle cx="60" cy="60" r="34" fill="none" stroke="#f47b20" strokeWidth="14" strokeDasharray="9.4 9.4" />
      <circle cx="60" cy="60" r="30" fill="#f47b20" />
      <circle cx="60" cy="60" r="12" fill="#fff8ef" />
    </svg>
  );
}

export function CostArt() {
  return (
    <svg viewBox="0 0 120 120" className={box} aria-hidden="true">
      <rect x="26" y="18" width="56" height="84" rx="8" fill="#fff8ef" stroke="#f5dec3" strokeWidth="3" />
      <g stroke="#e8cfae" strokeWidth="4" strokeLinecap="round">
        <line x1="38" y1="40" x2="70" y2="40" />
        <line x1="38" y1="56" x2="70" y2="56" />
        <line x1="38" y1="72" x2="56" y2="72" />
      </g>
      <circle cx="84" cy="80" r="20" fill="#f47b20" />
      <text x="84" y="87" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">Rp</text>
    </svg>
  );
}

export function HelmetArt() {
  return (
    <svg viewBox="0 0 120 120" className={box} aria-hidden="true">
      <path d="M20 72 A40 40 0 0 1 100 72 L100 86 L20 86 Z" fill="#f47b20" />
      <rect x="52" y="56" width="48" height="18" rx="9" fill="#fff1e0" />
      <rect x="20" y="84" width="80" height="10" rx="5" fill="#d9650f" />
      <circle cx="40" cy="64" r="6" fill="#fff8ef" opacity=".8" />
    </svg>
  );
}
