"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Boxes, Info, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { runInsight } from "@/lib/insights-api";
import { filterPriority, formatPartPrice, parsePriorityRows, rankPriority, type PartPriority } from "@/lib/parts-priority";

const limits = [5, 8, 10, 20, 50, 100];

export default function PartsPriority() {
  const [limit, setLimit] = useState(8);
  const [retry, setRetry] = useState(0);
  const [term, setTerm] = useState("");
  const [result, setResult] = useState<{ rows: PartPriority[]; limit: number; retry: number } | null>(null);
  const [failure, setFailure] = useState<{ message: string; limit: number; retry: number } | null>(null);
  const activeResult = result?.limit === limit && result.retry === retry ? result : null;
  const activeError = failure?.limit === limit && failure.retry === retry ? failure.message : null;
  const loading = !activeResult && !activeError;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await runInsight({ queryId: "Q04", params: { limit } });
        if (!response.success) throw new Error(response.message);
        const section = response.data.find(s => s.id === "Q04");
        if (response.queryId !== "Q04" || !section) throw new Error("Bagian hasil Q04 tidak ditemukan.");
        const rows = parsePriorityRows(section.rows);
        if (!cancelled) setResult({ rows, limit, retry });
      } catch (err) {
        if (!cancelled) setFailure({ message: err instanceof Error ? err.message : "Gagal memuat prioritas suku cadang.", limit, retry });
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [limit, retry]);

  const ranked = useMemo(() => rankPriority(activeResult?.rows ?? []), [activeResult]);
  const filtered = useMemo(() => filterPriority(ranked, term), [ranked, term]);
  const unique = new Set(ranked.map(r => r.nomorPart)).size;
  const maxModel = ranked.length ? Math.max(...ranked.map(r => r.jumlahModel)) : 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-brand-dark">
            <Boxes size={15} /> Perencanaan Suku Cadang
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Prioritas Suku Cadang</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-body">Identifikasi part dengan cakupan model dan keterkaitan gejala tertinggi sebagai acuan perencanaan bengkel.</p>
        </div>
        <Link href="/insights" className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sand"><ArrowLeft size={17} /> Kembali ke Insights</Link>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[["Hasil kueri", ranked.length, "Kombinasi part–kerusakan"], ["Nomor part unik", unique, "Dalam hasil yang dimuat"], ["Cakupan model tertinggi", maxModel, "Pada hasil yang dimuat"]].map(([label, value, description]) => (
          <div key={label} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
            <p className="text-sm text-body">{label}</p>
            <p className="mt-2 text-3xl font-bold text-ink">{activeResult ? value : "—"}</p>
            <p className="mt-1 text-xs text-body">{description}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-ink">Daftar Prioritas Part</h2>
            <p className="mt-1 text-sm text-body">Model terbanyak, gejala terbanyak, lalu bobot maksimum (Q04).</p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
            <label className="min-w-40 flex-1 text-xs font-medium text-body">
              Cari dalam hasil
              <span className="mt-1 flex items-center gap-2 rounded-xl border border-line bg-cream px-3 py-2.5"><Search size={16} className="shrink-0" /><input value={term} onChange={e => setTerm(e.target.value)} placeholder="Part atau kerusakan" className="w-full min-w-0 bg-transparent text-sm text-ink outline-none" /></span>
            </label>
            <label className="text-xs font-medium text-body">Batas hasil
              <select value={limit} onChange={e => {setResult(null); setFailure(null); setLimit(Number(e.target.value));}} className="mt-1 block rounded-xl border border-line bg-cream px-3 py-2.5 text-sm text-ink">
                {limits.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button type="button" disabled={loading} onClick={() => {setResult(null); setFailure(null); setRetry(n => n + 1);}} aria-label="Muat ulang hasil Q04" className="rounded-xl border border-line bg-cream p-3 text-brand-dark hover:bg-sand disabled:opacity-50"><RefreshCw size={17}/></button>
          </div>
        </div>
        {loading ? (
          <div role="status" className="flex min-h-40 items-center justify-center gap-2 text-sm text-body"><LoaderCircle size={22} className="animate-spin text-brand"/> Memuat hasil Q04...</div>
        ) : activeError ? (
          <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700"><p>{activeError}</p><button type="button" onClick={() => {setResult(null); setFailure(null); setRetry(n => n + 1);}} className="mt-3 font-semibold underline">Coba lagi</button></div>
        ) : (
          <>
            <p className="text-xs text-body" aria-live="polite">Menampilkan {filtered.length} dari {ranked.length} hasil kueri (batas {limit}).</p>
            {filtered.length === 0 ? <div className="rounded-xl bg-cream p-6 text-center text-sm text-body">{ranked.length ? "Tidak ada hasil pencarian yang cocok." : "Belum ada hasil dari query Q04."}</div> : (
              <div tabIndex={0} aria-label="Daftar part yang dapat digulir" className="max-h-[640px] space-y-3 overflow-y-auto overscroll-contain pr-1">
                {filtered.map(row => (
                  <article key={row.position} className="grid gap-4 rounded-xl border border-line bg-cream p-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.8fr)] md:items-center">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-peach text-sm font-bold text-brand-dark" aria-label={`Prioritas ${row.rank}`}>{row.rank}</div>
                      <div className="min-w-0">
                        <h3 className="break-words font-semibold text-ink">{row.sukuCadang}</h3>
                        <p className="mt-1 break-all text-xs text-body">{row.nomorPart}</p>
                        <p className="mt-2 break-words text-sm text-body">{row.kerusakan}</p>
                      </div>
                    </div>
                    <dl className="grid grid-cols-3 gap-2 text-center text-xs text-body">
                      <div><dt>Model</dt><dd className="mt-1 text-lg font-bold text-ink">{row.jumlahModel}</dd></div>
                      <div><dt>Gejala</dt><dd className="mt-1 text-lg font-bold text-ink">{row.jumlahGejala}</dd></div>
                      <div><dt>Bobot maks.</dt><dd className="mt-1 text-lg font-bold text-ink">{row.bobotMaks === null ? "—" : row.bobotMaks.toLocaleString("id-ID", {maximumFractionDigits: 6})}</dd></div>
                    </dl>
                    <div className="border-t border-line pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0 md:text-right">
                      <p className="text-xs text-body">Harga referensi</p><p className="mt-1 font-bold text-ink">{formatPartPrice(row.harga)}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
      <aside className="flex items-start gap-3 rounded-xl border border-line bg-sand p-4 text-sm leading-relaxed text-body">
        <Info size={19} className="mt-0.5 shrink-0 text-brand-dark" />
        <div>
          <p className="font-semibold text-ink">Cara membaca prioritas</p>
          <p className="mt-1">Satu part dapat muncul untuk beberapa kerusakan. Urutan mengikuti hasil Q04 asli; nilai ketiga indikator yang sama memperoleh peringkat yang sama. Bobot bukan persentase peluang kerusakan. Harga adalah referensi, bukan harga atau stok aktual. Gunakan hasil ini sebagai indikator cakupan graph, bukan prediksi permintaan atau jumlah pembelian.</p>
        </div>
      </aside>
    </div>
  );
}
