
import {
  formatRupiah,
} from "@/lib/cost-estimation-api";

import type {
  CostAction,
  CostWorkshop,
  RepairOption,
} from "@/types/cost-estimation";

interface CostBreakdownProps {
  action: CostAction;
  workshop: CostWorkshop;
  option: RepairOption;
}

export default function CostBreakdown({
  action,
  workshop,
  option,
}: CostBreakdownProps) {
  return (
    <section className="h-full min-w-0 rounded-2xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">
          Rincian Biaya Perbaikan
        </h2>

        <span className="rounded-full bg-sand px-4 py-1.5 text-xs font-medium text-ink">
          {option.part
            ? "Suku Cadang Kompatibel"
            : "Biaya Jasa"}
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[460px] text-left">
          <thead>
            <tr className="border-b border-line text-xs font-medium uppercase text-body">
              <th className="pb-3">
                Item / Layanan
              </th>

              <th className="px-3 pb-3 text-center">
                Qty
              </th>

              <th className="px-3 pb-3 text-right">
                Harga Satuan
              </th>

              <th className="pb-3 text-right">
                Subtotal
              </th>
            </tr>
          </thead>

          <tbody>
            {option.part && (
              <tr className="border-b border-line">
                <td className="py-3 pr-3">
                  <p className="font-semibold text-ink">
                    {option.part.nama}
                  </p>

                  <p className="mt-1 text-xs text-body">
                    {option.part.merek || ""}
                  </p>

                  <p className="mt-1 text-xs text-body">
                    Part #{" "}
                    {option.part.nomorPart ||
                      "Belum tersedia"}
                  </p>
                </td>

                <td className="px-3 py-3 text-center text-sm text-body">
                  {option.part.jumlah ?? "-"}
                </td>

                <td className="px-3 py-3 text-right text-sm text-ink">
                  {option.part.harga !== null &&
                  option.part.mataUang === "IDR"
                    ? formatRupiah(option.part.harga)
                    : "-"}
                </td>

                <td className="py-3 text-right font-semibold text-ink">
                  {option.biayaPart !== null
                    ? formatRupiah(option.biayaPart)
                    : "-"}
                </td>
              </tr>
            )}

            <tr className="border-b border-line">
              <td className="py-3 pr-3">
                <p className="font-semibold text-ink">
                  {action.nama}
                </p>

                <p className="mt-1 text-xs text-body">
                  {workshop.nama}
                </p>

                <p className="mt-1 text-xs text-body">
                  {action.durasi !== null
                    ? `Durasi standar ${action.durasi} menit`
                    : "Durasi belum tersedia"}
                </p>
              </td>

              <td className="px-3 py-3 text-center text-sm text-body">
                1
              </td>

              <td className="px-3 py-3 text-right text-sm text-ink">
                {formatRupiah(option.biayaJasa)}
              </td>

              <td className="py-3 text-right font-semibold text-ink">
                {formatRupiah(option.biayaJasa)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <h3 className="text-lg font-bold text-ink">
          {option.total !== null
            ? "Total Estimasi Biaya"
            : "Biaya Jasa Tercatat"}
        </h3>

        <div>
          <p className="text-2xl font-extrabold text-ink">
            {formatRupiah(
              option.total ?? option.biayaJasa
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-1 text-xs leading-relaxed text-body">
        {workshop.cakupan && (
          <p>
            Cakupan biaya: {workshop.cakupan}
          </p>
        )}

        <p>{option.catatan}</p>

        <p>
          Harga merupakan estimasi berdasarkan data
          referensi dan simulasi, bukan penawaran
          resmi bengkel.
        </p>
      </div>
    </section>
  );
}