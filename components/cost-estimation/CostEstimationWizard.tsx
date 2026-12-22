"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle, LoaderCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import CostHeader from "./CostHeader";
import CostBreakdown from "./CostBreakdown";
import BudgetCard from "./BudgetCard";
import RepairAlternatives from "./RepairAlternatives";
import CostSummary from "./CostSummary";
import DiagnosisCandidateSelector from "./DiagnosisCandidateSelector";
import BudgetRecommendations from "./BudgetRecommendations";
import { fetchCostEstimation, createRepairOptions, formatRupiah } from "@/lib/cost-estimation-api";
import { useDiagnosisContext } from "@/lib/use-diagnosis-context";
import {
  getCostCandidates,
  buildBudgetRecommendations,
  type CostCandidate,
  type CandidateCostResult,
  type BudgetRecommendation,
} from "@/lib/budget-recommendations";

interface Selection {
  faultId: string;
  actionId: string;
  workshopId: string;
  optionId: string;
}

function emptySelection(faultId: string): Selection {
  return { faultId, actionId: "", workshopId: "", optionId: "" };
}

export default function CostEstimationWizard() {
  const searchParams = useSearchParams();
  const { ready, motorId, faultId, session, source } = useDiagnosisContext(
    searchParams.get("motor") ?? "", searchParams.get("fault") ?? ""
  );
  if (!ready) return (
    <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-3">
      <LoaderCircle size={32} className="animate-spin text-brand" />
      <p className="text-sm text-body">Memuat konteks diagnosis...</p>
    </div>
  );
  if (!motorId || !faultId) return (
    <section className="rounded-[28px] border border-line bg-card p-8">
      <h1 className="text-2xl font-bold text-ink">Estimasi Biaya Perbaikan</h1>
      <p className="mt-3 text-body">Lakukan diagnosis terlebih dahulu untuk mendapatkan estimasi biaya yang sesuai dengan kondisi motormu.</p>
      <Link href="/diagnosis" className="mt-5 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink">Mulai Diagnosis</Link>
    </section>
  );
  const candidates = getCostCandidates(session, motorId, faultId);
  const candidateKey = JSON.stringify(candidates);
  return (
    <CostWorkspace
      key={JSON.stringify([motorId, faultId, session?.diagnosedAt, candidateKey])}
      motorId={motorId} initialFaultId={faultId} candidateKey={candidateKey}
      fromSession={source === "session"}
    />
  );
}

function CostWorkspace({ motorId, initialFaultId, candidateKey, fromSession }: {
  motorId: string;
  initialFaultId: string;
  candidateKey: string;
  fromSession: boolean;
}) {
  const candidates = JSON.parse(candidateKey) as CostCandidate[];
  const [selection, setSelection] = useState(() => emptySelection(initialFaultId));
  const [budget, setBudget] = useState(200000);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState<{ retry: number; results: CandidateCostResult[] } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const requested = JSON.parse(candidateKey) as CostCandidate[];
    async function loadData() {
      const results = await Promise.all(requested.map(async candidate => {
        try {
          const data = await fetchCostEstimation(motorId, candidate.id, controller.signal);
          return {
            candidate: { ...candidate, nama: data.kerusakan.nama },
            data,
            error: null,
          };
        } catch (error) {
          return {
            candidate, data: null,
            error: error instanceof Error ? error.message : "Gagal mengambil estimasi biaya.",
          };
        }
      }));
      if (!controller.signal.aborted) setLoaded({ retry, results });
    }
    void loadData();
    return () => controller.abort();
  }, [motorId, candidateKey, retry]);

  const results = loaded?.retry === retry ? loaded.results : null;
  const displayCandidates = results?.map(item => item.candidate) ?? candidates;
  const selected = results?.find(item => item.candidate.id === selection.faultId);
  const data = selected?.data;
  const headerMotor = data?.motor ?? results?.find(item => item.data)?.data?.motor;
  const selectedCandidate = displayCandidates.find(item => item.id === selection.faultId);
  const action = data?.tindakan.find(item => item.id === selection.actionId) ?? data?.tindakan[0];
  const workshop = action?.bengkel.find(item => item.id === selection.workshopId) ?? action?.bengkel[0];
  const options = action && workshop ? createRepairOptions(action, workshop) : [];
  const selectedOption = options.find(item => item.id === selection.optionId) ?? options[0];
  const maximumEstimate = buildBudgetRecommendations(results ?? []).reduce(
    (largest, row) => {
      const total = row.option.total;
      return total !== null && Number.isFinite(total) ? Math.max(largest, total) : largest;
    }, 0
  );

  function selectRecommendation(row: BudgetRecommendation) {
    setSelection({
      faultId: row.candidate.id,
      actionId: row.action.id,
      workshopId: row.workshop.id,
      optionId: row.option.id,
    });
    document.getElementById("cost-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-w-0 space-y-5">
      {fromSession && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-sand px-5 py-4">
          <p className="text-sm font-semibold text-ink">Berdasarkan Diagnosis Terakhir</p>
          <Link href="/diagnosis" className="text-sm font-semibold text-brand-dark hover:underline">Diagnosis Ulang</Link>
        </div>
      )}
      {headerMotor && selectedCandidate ? (
        <CostHeader motor={headerMotor} fault={data?.kerusakan ?? { id: selectedCandidate.id, nama: selectedCandidate.nama }} />
      ) : (
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Estimasi Biaya Perbaikan</h1>
      )}
      <DiagnosisCandidateSelector candidates={displayCandidates} selectedId={selection.faultId}
        onSelect={id => setSelection(old => old.faultId === id ? old : emptySelection(id))} />
      <div id="cost-detail" className="scroll-mt-28 space-y-5">
        {!results ? (
          <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-[28px] border border-line bg-card">
            <LoaderCircle size={36} className="animate-spin text-brand" />
            <p className="text-sm text-body">Menghitung estimasi biaya perbaikan...</p>
          </div>
        ) : data ? (
          <>
            <section className="grid gap-4 rounded-2xl border border-line bg-card px-5 py-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="repair-action" className="text-sm font-semibold text-ink">Tindakan Perbaikan</label>
                <select id="repair-action" value={action?.id ?? ""} disabled={!data.tindakan.length}
                  onChange={event => setSelection(old => ({ ...old, actionId: event.target.value, workshopId: "", optionId: "" }))}
                  className="mt-2 w-full rounded-xl border border-line bg-cream p-3 text-sm text-ink outline-none focus:border-brand">
                  {!data.tindakan.length && <option value="">Tindakan belum tersedia</option>}
                  {data.tindakan.map(item => <option key={item.id} value={item.id}>{item.nama}</option>)}
                </select>
              </div>
              <div className="min-w-0">
                <label htmlFor="repair-workshop" className="text-sm font-semibold text-ink">Pilihan Bengkel</label>
                <select id="repair-workshop" value={workshop?.id ?? ""} disabled={!action?.bengkel.length}
                  onChange={event => setSelection(old => ({ ...old, workshopId: event.target.value, optionId: "" }))}
                  className="mt-2 w-full rounded-xl border border-line bg-cream p-3 text-sm text-ink outline-none focus:border-brand">
                  {!action?.bengkel.length && <option value="">Bengkel belum tersedia</option>}
                  {action?.bengkel.map(item => <option key={item.id} value={item.id}>{item.nama} — {formatRupiah(item.biayaJasa)}</option>)}
                </select>
                <p className="mt-2 text-xs text-body">Tarif jasa berdasarkan simulasi database.</p>
              </div>
            </section>
            <BudgetCard budget={budget} total={selectedOption?.total ?? null}
              maximumEstimate={maximumEstimate} onChange={setBudget} />
            <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              {action && workshop && selectedOption ? (
                <>
                  <CostBreakdown action={action} workshop={workshop} option={selectedOption} />
                  <CostSummary action={action} workshop={workshop} option={selectedOption}
                    motorId={data.motor.id} faultId={data.kerusakan.id} />
                </>
              ) : (
                <section className="rounded-2xl border border-line bg-card p-6 lg:col-span-2">
                  <h2 className="font-bold text-ink">Estimasi Belum Tersedia</h2>
                  <p className="mt-2 text-sm text-body">Belum ada data tarif bengkel untuk tindakan ini.</p>
                </section>
              )}
            </div>
            {action && workshop && selectedOption && (
              <RepairAlternatives options={options} selectedId={selectedOption.id}
                onSelect={id => setSelection(old => ({ ...old, optionId: id }))} />
            )}
          </>
        ) : (
          <div className="space-y-5">
            <BudgetCard budget={budget} total={null} maximumEstimate={maximumEstimate} onChange={setBudget} />
            <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <AlertCircle size={24} className="text-red-600" />
              <h2 className="mt-3 font-bold text-red-700">Estimasi Belum Berhasil Dimuat</h2>
              <p className="mt-2 text-sm text-red-600">{selected?.error ?? "Data tidak tersedia."}</p>
              <Button variant="outline" className="mt-4" onClick={() => setRetry(value => value + 1)}>Coba Lagi</Button>
            </section>
          </div>
        )}
      </div>
      <BudgetRecommendations results={results ?? []} budget={budget} loading={!results}
        onSelect={selectRecommendation} />
      {results?.some(item => item.error) && (
        <button type="button" onClick={() => setRetry(value => value + 1)}
          className="rounded-full border border-brand px-5 py-2 text-sm font-semibold text-ink">
          Muat ulang data kandidat
        </button>
      )}
      <div className="border-t border-line pt-5">
        <Link href={`/diagnosis?motor=${encodeURIComponent(motorId)}`}
          className="inline-flex items-center gap-2 rounded-full border border-brand px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-peach">
          <ArrowLeft size={17} /> Kembali ke Diagnosis
        </Link>
      </div>
    </div>
  );
}
