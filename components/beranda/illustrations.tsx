
export function ScooterIllustration({
  hero = false,
}: {
  hero?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 440 210"
      className="mx-auto h-full w-full"
      role="img"
      aria-label={
        hero
          ? "Ilustrasi motor dan checklist diagnosis"
          : "Ilustrasi skuter matic"
      }
      fill="none"
    >
      {/* Background dekoratif */}
      {hero ? (
        <>
          <circle cx="367" cy="43" r="29" fill="#FDE3C8" />
          <circle cx="62" cy="70" r="19" fill="#FDE3C8" />
        </>
      ) : (
        <>
          <circle cx="220" cy="99" r="83" fill="#E8CDA8" />
          <circle cx="338" cy="43" r="24" fill="#FDE3C8" />
        </>
      )}

      {/* Alas ilustrasi */}
      <rect
        x={hero ? 25 : 85}
        y="184"
        width={hero ? 390 : 270}
        height="10"
        rx="3"
        fill="#E5C9A4"
      />

      {/* Ilustrasi motor */}
      <g
        transform={
          hero
            ? "translate(0 0)"
            : "translate(54 0)"
        }
      >
        {/* Roda belakang */}
        <circle cx="91" cy="155" r="30" fill="#292522" />
        <circle cx="91" cy="155" r="13" fill="#D3B99D" />

        {/* Roda depan */}
        <circle cx="241" cy="155" r="30" fill="#292522" />
        <circle cx="241" cy="155" r="13" fill="#D3B99D" />

        {/* Bodi utama motor */}
        <path
          d="M59 119 L96 85 H146 L183 133 H205 L218 79 Q251 72 258 100 L248 143 H111 Z"
          fill="#F47B20"
        />

        {/* Panel bawah motor */}
        <path
          d="M69 119 H160 L183 133 H205 L199 145 H111 Z"
          fill="#FFF8EF"
        />

        {/* Jok motor */}
        <rect
          x="93"
          y="72"
          width="58"
          height="15"
          rx="7"
          fill="#292522"
        />

        {/* Setang motor */}
        <path
          d="M222 82 L208 49 L228 42"
          stroke="#6B5B4D"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Lampu depan */}
        <rect
          x="216"
          y="42"
          width="31"
          height="17"
          rx="6"
          fill="#FFF8EF"
        />

        {/* Spakbor depan */}
        <path
          d="M213 139 Q241 118 266 142 L271 148 H213 Z"
          fill="#F47B20"
        />
      </g>

      {/* Checklist khusus Hero Banner */}
      {hero && (
        <g>
          <rect
            x="302"
            y="36"
            width="104"
            height="139"
            rx="10"
            fill="#CDB69D"
          />

          <rect
            x="309"
            y="43"
            width="90"
            height="125"
            rx="7"
            fill="#FFF8EF"
          />

          <rect
            x="331"
            y="28"
            width="46"
            height="20"
            rx="6"
            fill="#F47B20"
          />

          {[70, 105, 140].map((y, index) => (
            <g key={y}>
              <circle
                cx="327"
                cy={y}
                r="9"
                fill={
                  index === 2
                    ? "#F47B20"
                    : "#5E8C4A"
                }
              />

              {index !== 2 && (
                <path
                  d={`M323 ${y} l3 3 l5 -6`}
                  stroke="#FFF8EF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              <rect
                x="344"
                y={y - 3}
                width="40"
                height="6"
                rx="3"
                fill="#6B5B4D"
              />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

// ========================================
// IKON KHUSUS KARTU MOTOR SAYA
// ========================================

export function MotorcycleIcon() {
  return (
    <svg
      viewBox="0 0 100 80"
      className="h-full w-full"
      role="img"
      aria-label="Ilustrasi motor matic"
      fill="none"
    >
      {/* Roda belakang */}
      <circle cx="23" cy="58" r="13" fill="#292522" />
      <circle cx="23" cy="58" r="6" fill="#D3B99D" />

      {/* Roda depan */}
      <circle cx="78" cy="58" r="13" fill="#292522" />
      <circle cx="78" cy="58" r="6" fill="#D3B99D" />

      {/* Bodi motor */}
      <path
        d="M13 43 L30 28 H49 L64 49 L72 25 L85 30 L82 54 H33Z"
        fill="#F47B20"
      />

      {/* Jok motor */}
      <rect
        x="29"
        y="23"
        width="23"
        height="7"
        rx="3"
        fill="#292522"
      />

      {/* Setang motor */}
      <path
        d="M74 28 L68 14 L78 11"
        stroke="#6B5B4D"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
