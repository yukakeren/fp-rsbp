
import type { InsightSection } from "@/types/insights";
import FailureRiskGraph from "./FailureRiskGraph";

const labels: Record<string, string> = {
  kerusakanAwal: "Kerusakan Awal",
  potensiDampak: "Potensi Dampak",
  jumlahHop: "Jumlah Hop",
  jalur: "Jalur Kerusakan",
  kondisi: "Kondisi",
  sumber: "Referensi",
  kandidat: "Kandidat Kerusakan",
  nomorPart: "Nomor Part",
  gejalaCocok: "Gejala Cocok",
  estimasiMinimum: "Estimasi Minimum",
  estimasiMaksimum: "Estimasi Maksimum",
  estimasiTotal: "Estimasi Total",
  bengkel: "Nama Bengkel",
  kerusakan: "Kerusakan",
  tindakan: "Tindakan",
  partTermurah: "Biaya Part",
  jasa: "Biaya Jasa",
  jenisTarif: "Jenis Tarif",
  sukuCadang: "Suku Cadang",
  jumlahModel: "Jumlah Model",
  jumlahGejala: "Jumlah Gejala",
  bobotMaks: "Bobot Maksimum",
  harga: "Harga Referensi",
  tipeMotor: "Model Motor",
  komponen: "Komponen",
  namaKerusakan: "Daftar Kerusakan",
  nilaiCentrality: "Degree Centrality",
  gejalaPertama: "Gejala Pertama",
  gejalaKedua: "Gejala Kedua",
  bobotCFGejalaPertama: "Bobot Gejala 1",
  bobotCFGejalaKedua: "Bobot Gejala 2",
  rataRataCF: "Rata-rata Bobot",
  idKerusakan: "ID Kerusakan",
  kandidatKerusakan: "Kandidat Kerusakan",
  jumlahGejalaCocok: "Jumlah Gejala Cocok",
  skorKecocokan: "Skor Kecocokan",
  idGejala: "ID Gejala",
  gejalaPembeda: "Gejala Pembeda",
  kerusakanTerkait: "Kerusakan Terkait",
  kandidatTerkait: "Kandidat Terkait",
  kandidatTidakTerkait: "Kandidat Tidak Terkait",
  bobotMaksimum: "Bobot Maksimum",
  namaPart: "Nama Part",
  hargaSatuan: "Harga Satuan",
  jumlah: "Jumlah",
  subtotal: "Subtotal",
};

const moneyFields = new Set([
  "estimasiMinimum",
  "estimasiMaksimum",
  "estimasiTotal",
  "partTermurah",
  "jasa",
  "harga",
  "hargaSatuan",
  "subtotal",
]);

function rupiah(value: unknown) {
  if (typeof value !== "number") {
    return "Belum tersedia";
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function number(value: unknown) {
  return typeof value === "number"
    ? value.toLocaleString("id-ID", {
        maximumFractionDigits: 2,
      })
    : "—";
}

function Cell({
  value,
  field,
}: {
  value: unknown;
  field?: string;
}) {
  if (value == null) {
    return (
      <span className="text-stone-400">
        Belum tersedia
      </span>
    );
  }

  if (field && moneyFields.has(field)) {
    return (
      <span className="whitespace-nowrap font-semibold">
        {rupiah(value)}
      </span>
    );
  }

  if (Array.isArray(value)) {
    if (!value.length) {
      return <span className="text-stone-400">—</span>;
    }

    if (field === "jalur") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          {value.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-2"
            >
              {index > 0 && (
                <span className="text-brand-dark">→</span>
              )}

              <span className="rounded-lg bg-peach px-3 py-2">
                {String(item)}
              </span>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {value.map((item, index) => (
          <div key={index}>
            <Cell value={item} />
          </div>
        ))}
      </div>
    );
  }

  if (typeof value === "object") {
    return (
      <div className="space-y-1 rounded-lg bg-sand p-3">
        {Object.entries(value).map(([key, item]) => (
          <div key={key}>
            <span className="font-semibold">
              {labels[key] || key}:{" "}
            </span>
            <Cell value={item} field={key} />
          </div>
        ))}
      </div>
    );
  }

  if (
    typeof value === "string" &&
    /^https?:\/\//.test(value)
  ) {
    return (
      <a
        href={value}
        target="_blank"
        rel="noopener noreferrer"
        className="text-brand-dark underline"
      >
        Lihat referensi ↗
      </a>
    );
  }

  if (typeof value === "number") {
    return <>{number(value)}</>;
  }

  return <>{String(value)}</>;
}

function statusStyle(status: unknown) {
  switch (status) {
    case "Jatuh tempo":
      return "bg-red-100 text-red-700";
    case "Mendekati jadwal":
      return "bg-amber-100 text-amber-700";
    case "Belum jatuh tempo":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-stone-100 text-body";
  }
}

function MaintenanceResults({
  section,
}: {
  section: InsightSection;
}) {
  const rows = section.rows;

  const stats = [
    {
      label: "Jatuh tempo",
      style: "bg-red-50 text-red-700",
    },
    {
      label: "Mendekati jadwal",
      style: "bg-amber-50 text-amber-700",
    },
    {
      label: "Belum jatuh tempo",
      style: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Belum dapat dinilai",
      style: "bg-stone-100 text-body",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const count = rows.filter((row) =>
            stat.label === "Belum dapat dinilai"
              ? ![
                  "Jatuh tempo",
                  "Mendekati jadwal",
                  "Belum jatuh tempo",
                ].includes(String(row.statusPrioritas))
              : row.statusPrioritas === stat.label
          ).length;

          return (
            <div
              key={stat.label}
              className={`rounded-2xl p-5 ${stat.style}`}
            >
              <p className="text-3xl font-bold">{count}</p>
              <p className="mt-1 text-sm">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {rows.map((row, index) => {
        const progress =
          typeof row.progressPersen === "number"
            ? row.progressPersen
            : null;

        const remaining =
          typeof row.sisaKm === "number"
            ? row.sisaKm
            : null;

        const progressColor =
          progress === null
            ? "bg-stone-300"
            : progress >= 100
              ? "bg-red-500"
              : progress >= 80
                ? "bg-amber-500"
                : "bg-emerald-500";

        return (
          <article
            key={String(row.idJadwal || index)}
            className="rounded-2xl border border-line bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-brand-dark">
                  {progress !== null
                    ? `PRIORITAS ${index + 1}`
                    : "BELUM DINILAI"}
                  {" · "}
                  {String(row.idJadwal)}
                </p>

                <h4 className="mt-1 text-lg font-bold">
                  {String(row.tindakanPerawatan)}
                </h4>

                <p className="text-sm text-stone-500">
                  {String(row.modelMotor)}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(row.statusPrioritas)}`}
              >
                {String(row.statusPrioritas)}
              </span>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span>Progress perawatan</span>
                <strong>
                  {progress === null
                    ? "Belum tersedia"
                    : `${number(progress)}%`}
                </strong>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-stone-100"
                role="progressbar"
                aria-label="Progress perawatan"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  progress === null
                    ? undefined
                    : Math.min(100, Math.max(0, progress))
                }
              >
                <div
                  className={`h-full rounded-full ${progressColor}`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, progress ?? 0)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Metric
                label="Interval"
                value={`${number(row.intervalKm)} km`}
              />

              <Metric
                label="KM terakhir / baseline"
                value={`${number(row.kmServisTerakhir)} km`}
              />

              <Metric
                label="Jarak pemakaian"
                value={
                  row.jarakPemakaian == null
                    ? "—"
                    : `${number(row.jarakPemakaian)} km`
                }
              />

              <Metric
                label="Status kilometer"
                value={
                  remaining === null
                    ? "—"
                    : remaining < 0
                      ? `Terlambat ${number(Math.abs(remaining))} km`
                      : remaining === 0
                        ? "Jatuh tempo sekarang"
                        : `${number(remaining)} km lagi`
                }
              />
            </div>

            <div className="mt-4 rounded-xl bg-sand p-4">
              <p className="text-xs text-brand-dark">
                Estimasi biaya part
              </p>

              <p className="mt-1 text-lg font-bold">
                {row.estimasiMinimum === row.estimasiMaksimum
                  ? rupiah(row.estimasiMinimum)
                  : `${rupiah(row.estimasiMinimum)} – ${rupiah(row.estimasiMaksimum)}`}
              </p>

              <p className="mt-1 text-xs text-body">
                {String(row.keteranganBiaya)}
              </p>
            </div>

            <details className="mt-4 border-t border-line pt-3">
              <summary className="cursor-pointer text-sm font-semibold text-brand-dark">
                Lihat detail part dan referensi
              </summary>

              <div className="mt-3 space-y-3 text-sm">
                <Cell value={row.alternatifPart} />

                <Cell value={row.sumberJadwal} />
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-sand p-3">
      <p className="text-xs text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function ResultTable({
  section,
}: {
  section: InsightSection;
}) {
  const columns = [
    ...new Set(
      section.rows.flatMap((row) => Object.keys(row))
    ),
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-sand text-ink">
          <tr>
            <th className="px-4 py-3">No.</th>

            {columns.map((column) => (
              <th
                key={column}
                className="min-w-28 px-4 py-3 font-semibold"
              >
                {labels[column] || column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {section.rows.map((row, index) => (
            <tr
              key={index}
              className="border-b border-line align-top last:border-0 hover:bg-sand"
            >
              <td className="px-4 py-3 tabular-nums text-body">
                {index + 1}
              </td>

              {columns.map((column) => (
                <td key={column} className="px-4 py-3">
                  <Cell
                    value={row[column]}
                    field={column}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function InsightResults({
  sections,
}: {
  sections: InsightSection[];
}) {
  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <section
          key={section.id}
          className="rounded-xl border border-line bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold">
              {section.id === "Q01" ? "Q01.1" : section.id} — {section.title}
            </h3>

            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-brand-dark">
              {section.rows.length} hasil
            </span>
          </div>

          {!section.rows.length ? (
            <p className="rounded-xl bg-sand p-5 text-sm text-stone-500">
              Tidak ada hasil untuk parameter ini.
            </p>
          ) : section.id === "Q01.2" ? (
            <FailureRiskGraph rows={section.rows} />
          ) : section.id === "Q08" ? (
            <MaintenanceResults section={section} />
          ) : (
            <ResultTable section={section} />
          )}
        </section>
      ))}
    </div>
  );
}
