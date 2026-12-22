
import { Info } from "lucide-react";

interface SeverityBadgeProps {
  value: string | null;
}

export default function SeverityBadge({
  value,
}: SeverityBadgeProps) {
  const status = value?.trim().toLowerCase();

  let label = "Status tidak tersedia";
  let style = "bg-sand text-body";

  switch (status) {
    case "ringan":
      label = "Ringan";
      style = "bg-green-100 text-green-700";
      break;

    case "sedang":
      label = "Sedang";
      style = "bg-amber-100 text-amber-700";
      break;

    case "berat":
      label = "Berat";
      style = "bg-red-100 text-red-700";
      break;

    case "belum_dinilai_mekanik":
      label = "Belum dinilai mekanik";
      style = "bg-sand text-body";
      break;

    default:
      if (value?.trim()) {
        label = value.replace(/_/g, " ");
      }
      break;
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-3 py-1.5
        text-xs font-semibold
        ${style}
      `}
    >
      <Info size={14} />
      {label}
    </span>
  );
}
