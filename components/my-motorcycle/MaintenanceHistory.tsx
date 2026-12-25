
"use client";

import {
  ClipboardList,
  Plus,
  Trash2,
} from "lucide-react";

import {
  formatMaintenanceCost,
  formatKilometer,
} from "@/lib/maintenance-api";

import type {
  MaintenanceHistory as HistoryItem,
} from "@/types/maintenance";

interface Props {
  history: HistoryItem[];
  canAdd: boolean;
  onAdd: () => void;
  onDelete: (id: string) => void;
}

function formatDate(value: string) {
  return new Date(
    `${value.slice(0, 10)}T00:00:00`
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAction(value: string) {
  switch (value) {
    case "penggantian":
      return "Penggantian";

    case "pemeriksaan":
      return "Pemeriksaan";

    default:
      return value;
  }
}

export default function MaintenanceHistory({
  history,
  canAdd,
  onAdd,
  onDelete,
}: Props) {
  const sortedHistory = [...history].sort(
    (a, b) =>
      b.tanggal.localeCompare(a.tanggal) ||
      b.odometer - a.odometer
  );

  function handleDelete(item: HistoryItem) {
    const accepted = window.confirm(
      `Hapus riwayat ${formatAction(
        item.jenisPerawatan
      )} ${item.namaKomponen}?\n\n` +
      "Jadwal perawatan akan dihitung ulang setelah riwayat dihapus."
    );

    if (accepted) {
      onDelete(item.id);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">
            Maintenance History
          </h2>

          <p className="mt-1 text-sm text-body">
            Riwayat perawatan dan servis motor.
          </p>
        </div>

        <button
          type="button"
          disabled={!canAdd}
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Tambah Riwayat
        </button>
      </div>

      {sortedHistory.length === 0 ? (
        <div className="rounded-3xl border border-line bg-card px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-peach">
            <ClipboardList className="h-8 w-8 text-brand-dark" />
          </div>

          <h3 className="mt-4 text-lg font-bold text-ink">
            Belum Ada Riwayat Servis
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-body">
            Tambahkan riwayat perawatan
            kendaraan untuk membantu
            menghitung jadwal servis
            berikutnya.
          </p>

          <button
            type="button"
            disabled={!canAdd}
            onClick={onAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-brand px-5 py-3 text-sm font-semibold text-brand-dark hover:bg-peach disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Catat Servis Pertama
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-line bg-peach/50">
                <tr>
                  <th className="px-5 py-4 font-semibold text-ink">
                    Tanggal
                  </th>

                  <th className="px-5 py-4 font-semibold text-ink">
                    Bengkel
                  </th>

                  <th className="px-5 py-4 font-semibold text-ink">
                    Perawatan
                  </th>

                  <th className="px-5 py-4 font-semibold text-ink">
                    Odometer
                  </th>

                  <th className="px-5 py-4 font-semibold text-ink">
                    Biaya Servis
                  </th>

                  <th className="px-5 py-4 text-center font-semibold text-ink">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {sortedHistory.map((item) => (
                  <tr
                    key={item.id}
                    className="align-top transition hover:bg-cream/60"
                  >
                    <td className="whitespace-nowrap px-5 py-5 font-medium text-ink">
                      {formatDate(item.tanggal)}
                    </td>

                    <td className="px-5 py-5 text-body">
                      {item.namaBengkel ||
                        "Tidak dicatat"}
                    </td>

                    <td className="px-5 py-5">
                      <p className="font-semibold text-ink">
                        {item.namaKomponen}
                      </p>

                      <span className="mt-2 inline-flex rounded-full bg-peach px-3 py-1 text-xs font-medium text-brand-dark">
                        {formatAction(
                          item.jenisPerawatan
                        )}
                      </span>

                      {item.catatan && (
                        <p className="mt-2 max-w-xs whitespace-pre-wrap break-words text-xs leading-relaxed text-body">
                          {item.catatan}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-5 text-body">
                      {formatKilometer(
                        item.odometer
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-5 font-semibold text-ink">
                      {formatMaintenanceCost(
                        item.biaya
                      )}
                    </td>

                    <td className="px-5 py-5 text-center">
                      <button
                        type="button"
                        title="Hapus riwayat"
                        aria-label={`Hapus riwayat ${item.namaKomponen}`}
                        onClick={() =>
                          handleDelete(item)
                        }
                        className="inline-flex rounded-lg p-2 text-body transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-line px-5 py-4 text-xs text-body">
            Menampilkan {sortedHistory.length}{" "}
            riwayat perawatan
          </div>
        </div>
      )}
    </section>
  );
}
