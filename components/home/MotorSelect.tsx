"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bike, ChevronDown } from "lucide-react";

type Motor = { id: string; model: string; tipe?: string };

/* Mengambil daftar motor dari /api/motors. Bentuk respons dibaca secara
   longgar (array langsung, atau { data } / { motors }) karena kontraknya
   belum dipastikan. Sesuaikan bila bentuk aslinya berbeda. */
function parseMotors(json: unknown): Motor[] {
  const raw = Array.isArray(json)
    ? json
    : ((json as { data?: unknown; motors?: unknown })?.data ??
       (json as { motors?: unknown })?.motors ??
       []);
  return Array.isArray(raw) ? (raw as Motor[]) : [];
}

export default function MotorSelect() {
  const [motors, setMotors] = useState<Motor[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [selected, setSelected] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/motors")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((json) => {
        if (cancelled) return;
        setMotors(parseMotors(json));
        setStatus("ok");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const href = selected ? `/diagnosis?motor=${encodeURIComponent(selected)}` : "/diagnosis";
  const placeholder =
    status === "loading" ? "Memuat model motor..." : "Pilih model motormu...";

  return (
    <div>
      <div className="flex max-w-xl items-center gap-2 rounded-full border border-line bg-white p-1.5 pl-4 shadow-sm">
        <Bike size={18} className="shrink-0 text-body" aria-hidden="true" />
        <div className="relative flex-1">
          <select
            aria-label="Pilih model motor"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="w-full appearance-none bg-transparent py-2 pr-8 text-sm text-ink outline-none"
          >
            <option value="">{placeholder}</option>
            {motors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.model}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-body"
            aria-hidden="true"
          />
        </div>
        <Link
          href={href}
          aria-label="Mulai diagnosis"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowRight size={18} />
        </Link>
      </div>
      {status === "error" && (
        <p className="mt-2 pl-4 text-xs text-brand-dark">
          Daftar motor belum bisa dimuat. Kamu tetap bisa lanjut ke diagnosis.
        </p>
      )}
    </div>
  );
}
