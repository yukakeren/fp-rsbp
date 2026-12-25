import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { InsightRow } from "@/types/insights";

type FaultNode = { properties: { id: string; nama: string } };
type RiskRelationship = {
  type: string;
  properties: {
    jumlahHop: number;
    jalur: string[];
    kondisi: (string | null)[];
    sumber: (string | null)[];
  };
};

export default function FailureRiskGraph({ rows }: { rows: InsightRow[] }) {
  const [active, setActive] = useState(0);
  const edges = rows as {
    awal: FaultNode;
    dampak: FaultNode;
    vRelationship: RiskRelationship;
  }[];
  const { awal, dampak, vRelationship } = edges[active];
  const { jalur, kondisi, sumber } = vRelationship.properties;

  return (
    <div className="space-y-4">
      <p className="text-sm text-body">
        Relasi virtual <code className="font-semibold text-brand-dark">{vRelationship.type}</code>.
        Pilih dampak untuk melihat jalur dan kondisi tiap hop.
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center rounded-xl border border-line bg-sand p-3 sm:p-5">
        <div className="flex items-center">
          <div className="flex-1 rounded-lg border border-line bg-card p-3 text-sm">
            <p className="text-xs font-semibold text-brand-dark">Kerusakan awal · {awal.properties.id}</p>
            <p className="mt-1 font-bold text-ink">{awal.properties.nama}</p>
          </div>
          <span aria-hidden="true" className="h-px w-3 bg-brand-dark sm:w-6" />
        </div>
        <ul>
          {edges.map(({ dampak, vRelationship }, index) => (
            <li key={index} className="relative grid grid-cols-[3.5rem_minmax(0,1fr)] items-center py-1.5 before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-brand-dark first:before:top-1/2 last:before:bottom-1/2 only:before:hidden sm:grid-cols-[6rem_minmax(0,1fr)]">
              <span className="relative text-brand-dark">
                <span className="absolute inset-x-0 bottom-3 text-center text-xs font-semibold">{vRelationship.properties.jumlahHop} hop</span>
                <span className="flex w-full items-center" aria-hidden="true">
                  <span className="h-px flex-1 bg-current" />
                  <ArrowRight className="-ml-px" size={14} />
                </span>
              </span>
              <button
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
                className={`rounded-lg border p-2.5 text-left text-sm text-ink sm:p-3 ${active === index ? "border-brand-dark bg-card ring-1 ring-brand-dark" : "border-line bg-card hover:border-brand-dark"}`}
              >
                <span className="block text-xs font-semibold text-brand-dark">{dampak.properties.id}</span>
                <span className="block font-bold">{dampak.properties.nama}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-live="polite" className="rounded-lg border border-line p-4">
        <h4 className="text-sm font-bold text-ink">Jalur menuju {dampak.properties.nama}</h4>
        <p className="mt-1 text-sm text-body">{jalur.join(" → ")}</p>
        <ol className="mt-3 space-y-2 text-sm text-body">
          {kondisi.map((catatan, index) => {
            const url = sumber[index];
            return (
              <li key={index}>
                <strong>Hop {index + 1}</strong>{" · "}{catatan ?? "Kondisi belum tercatat."}
                {url && /^https?:\/\//i.test(url) && (
                  <>{" · "}<a className="font-semibold text-brand-dark underline" href={url} target="_blank" rel="noreferrer">Sumber</a></>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
