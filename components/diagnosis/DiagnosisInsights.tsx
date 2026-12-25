"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import InsightResults from "@/components/insights/InsightResults";
import ComponentConnections from "@/components/my-motorcycle/ComponentConnections";
import MaintenancePriority from "@/components/my-motorcycle/MaintenancePriority";
import Button from "@/components/ui/Button";
import { runInsight } from "@/lib/insights-api";
import { fetchMaintenance } from "@/lib/maintenance-api";
import { calculateAllMaintenance } from "@/lib/maintenance-utils";
import {
  getMotorcycleProfile,
  getMaintenanceHistory,
  getMaintenanceConfirmations,
} from "@/lib/motorcycle-storage";
import type { Motor } from "@/types/diagnosis";
import type { InsightSection } from "@/types/insights";

type RepairQuery = "Q02" | "Q03";
type QueryState = { key: string; sections: InsightSection[]; error?: string };

function RepairQueryResult({ queryId, motorId, symptomKey, parameter }: {
  queryId: RepairQuery;
  motorId: string;
  symptomKey: string;
  parameter: string;
}) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<QueryState | null>(null);
  const key = JSON.stringify([motorId, symptomKey, parameter, retry]);
  const enabled = Boolean(symptomKey && parameter);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const request = {
          motorId,
          symptomIds: symptomKey.split(","),
          ...(queryId === "Q02" ? { budget: Number(parameter) } : { city: parameter }),
        };
        const result = await runInsight({ queryId, params: request }, controller.signal);
        if (!result.success) throw new Error(result.message);
        if (!controller.signal.aborted) setState({ key, sections: result.data });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState({
          key,
          sections: [],
          error: error instanceof Error ? error.message : "Analisis gagal dimuat.",
        });
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, key, motorId, parameter, queryId, symptomKey]);

  if (!enabled) return null;
  const current = state?.key === key ? state : null;
  if (!current) {
    return <p role="status" className="text-sm text-body">Memuat {queryId === "Q02" ? "opsi sesuai anggaran" : "estimasi bengkel"}…</p>;
  }
  if (current.error) {
    return (
      <div role="alert" className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <p>{current.error}</p>
        <Button variant="outline" onClick={() => setRetry((value) => value + 1)}>Coba lagi</Button>
      </div>
    );
  }
  return <InsightResults sections={current.sections} />;
}

type MaintenanceContext =
  | { profile: null }
  | {
      profile: NonNullable<ReturnType<typeof getMotorcycleProfile>>;
      history: ReturnType<typeof getMaintenanceHistory>;
      results: ReturnType<typeof calculateAllMaintenance>;
    };

function DiagnosisMaintenance({ motorId }: { motorId: string }) {
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{ attempt: number; context?: MaintenanceContext; error?: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load(): Promise<MaintenanceContext> {
      const profile = getMotorcycleProfile();
      if (profile?.motorId !== motorId) return { profile: null };

      const { jadwal } = await fetchMaintenance(motorId, controller.signal);
      const history = getMaintenanceHistory(profile.id);
      const confirmations = getMaintenanceConfirmations(profile.id);
      return { profile, history, results: calculateAllMaintenance(profile, jadwal, history, confirmations) };
    }

    load()
      .then((context) => {
        if (!controller.signal.aborted) setState({ attempt: retry, context });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          attempt: retry,
          error: error instanceof Error ? error.message : "Jadwal perawatan gagal dimuat.",
        });
      });

    return () => controller.abort();
  }, [motorId, retry]);

  const current = state?.attempt === retry ? state : null;
  if (!current) return <p role="status" className="text-sm text-body">Memuat profil perawatan…</p>;
  if (current.error) {
    return (
      <div role="alert" className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <p>{current.error}</p>
        <Button variant="outline" onClick={() => setRetry((value) => value + 1)}>Coba lagi</Button>
      </div>
    );
  }

  const context = current.context;
  if (!context?.profile) {
    return (
      <section className="space-y-2 rounded-2xl border border-line bg-card p-5">
        <h2 className="text-xl font-bold text-ink">Prioritas Perawatan</h2>
        <p className="text-sm text-body">Tambahkan profil untuk model motor yang sedang didiagnosis agar prioritas perawatan bisa dihitung dari odometer dan riwayat servis.</p>
        <Link href="/my-motorcycle" className="inline-block text-sm font-semibold text-brand-dark underline">
          Buka Profil Motor
        </Link>
      </section>
    );
  }

  return <MaintenancePriority profile={context.profile} history={context.history} results={context.results} />;
}

const fieldClass = "mt-2 w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm text-ink";

export default function DiagnosisInsights({ motor, symptomIds }: { motor: Motor; symptomIds: string[] }) {
  const [budgetInput, setBudgetInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const budget = Number(budgetInput);
  const validBudget = budgetInput !== "" && Number.isInteger(budget) && budget >= 0 && budget <= 1_000_000_000;
  const symptomKey = symptomIds.join(",");

  return (
    <>
      {symptomKey && (
        <section className="space-y-4" aria-label="Biaya perbaikan dan bengkel">
          <div className="space-y-4 rounded-2xl border border-line bg-card p-5">
            <div>
              <h2 className="text-xl font-bold text-ink">Biaya Perbaikan dan Bengkel</h2>
              <p className="mt-1 text-sm text-body">
                Isi anggaran atau kota untuk melihat estimasi simulasi berdasarkan gejala yang kamu pilih.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="font-semibold text-ink">
                Anggaran perbaikan (Rp)
                <input className={fieldClass} type="number" min={0} max={1_000_000_000} step={1}
                  value={budgetInput} onChange={(event) => setBudgetInput(event.target.value)}
                  aria-invalid={budgetInput !== "" && !validBudget} />
              </label>
              <label className="font-semibold text-ink">
                Kota bengkel
                <input className={fieldClass} type="text" maxLength={100}
                  value={cityInput} onChange={(event) => setCityInput(event.target.value)} />
              </label>
            </div>
            {budgetInput !== "" && !validBudget && (
              <p className="text-sm text-red-700">Masukkan anggaran dalam rupiah bulat antara 0 dan 1 miliar.</p>
            )}
          </div>
          <RepairQueryResult queryId="Q02" motorId={motor.id} symptomKey={symptomKey} parameter={validBudget ? String(budget) : ""} />
          <RepairQueryResult queryId="Q03" motorId={motor.id} symptomKey={symptomKey} parameter={cityInput.trim().toLowerCase()} />
        </section>
      )}
      <ComponentConnections motorId={motor.id} modelName={motor.model} showDiagnosisLink={false} />
      <DiagnosisMaintenance motorId={motor.id} />
    </>
  );
}
