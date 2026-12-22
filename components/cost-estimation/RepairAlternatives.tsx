import {
  Circle,
  CircleCheck,
  Package,
} from "lucide-react";

import {
  formatRupiah,
} from "@/lib/cost-estimation-api";

import type {
  RepairOption,
} from "@/types/cost-estimation";

interface RepairAlternativesProps {
  options: RepairOption[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function RepairAlternatives({
  options,
  selectedId,
  onSelect,
}: RepairAlternativesProps) {
  // Jika hanya ada satu opsi, rincian biaya sudah menampilkan opsi tersebut.
  if (options.length <= 1) return null;

  const validTotals = options
    .map((item) => item.total)
    .filter(
      (value): value is number => value !== null
    );

  const lowestTotal =
    validTotals.length > 0
      ? Math.min(...validTotals)
      : null;

  const highestTotal =
    validTotals.length > 0
      ? Math.max(...validTotals)
      : null;

  return (
    <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
      <h2 className="mb-2 text-xl font-bold text-ink">
        {options.every(option => option.part)
          ? "Pilihan Suku Cadang"
          : "Alternatif Perbaikan"}
      </h2>

      <p className="mb-4 text-sm text-body">
        Bandingkan pilihan untuk tindakan dan bengkel yang sedang dipilih.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {options.map((option) => {
          const selected = option.id === selectedId;

          const cheapest =
            option.total !== null &&
            option.total === lowestTotal;

          const savings =
            option.total !== null &&
            highestTotal !== null
              ? highestTotal - option.total
              : 0;

          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(option.id)}
              className={`
                rounded-xl border-2 bg-cream/40
                p-4 text-left transition-colors
                ${
                  selected
                    ? "border-brand"
                    : "border-line hover:border-brand"
                }
              `}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`
                    rounded-full px-3 py-1
                    text-xs font-semibold text-ink
                    ${
                      cheapest && options.length > 1
                        ? "bg-brand"
                        : "bg-sand"
                    }
                  `}
                >
                  {cheapest && options.length > 1
                    ? "Pilihan Hemat"
                    : option.part
                      ? "Kompatibel"
                      : "Layanan"}
                </span>

                {selected ? (
                  <CircleCheck
                    size={20}
                    className="text-brand"
                  />
                ) : (
                  <Circle
                    size={20}
                    className="text-body"
                  />
                )}
              </div>

              <h3 className="mt-4 text-lg font-bold text-ink">
                {option.nama}
              </h3>

              <p className="mt-2 text-2xl font-extrabold text-ink">
                {option.total !== null
                  ? formatRupiah(option.total)
                  : "Belum lengkap"}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-body">
                {option.deskripsi ||
                  "Pilihan perbaikan tersedia"}
              </p>

              <div className="mt-4 space-y-2 border-t border-line pt-4">
                {option.part && (
                  <div className="flex items-center gap-2 text-sm text-body">
                    <Package size={16} />

                    <span>
                      Kompatibel dengan model motor
                    </span>
                  </div>
                )}

                {savings > 0 && (
                  <p className="text-sm font-medium text-leaf">
                    Hemat {formatRupiah(savings)} dibanding
                    pilihan termahal.
                  </p>
                )}

                <p className="text-xs leading-relaxed text-body">
                  {option.catatan}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}